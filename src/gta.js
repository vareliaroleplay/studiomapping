// Pembaca aset GTA SA milik pengguna. Semua diproses di browser, tidak ada yang diunggah.
import * as THREE from 'three';
const str=(b,o,n)=>{let s='';for(let i=o;i<o+n&&b[i];i++)s+=String.fromCharCode(b[i]);return s.toLowerCase()};
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const read=async(f,o,n)=>new Uint8Array(await f.slice(o,o+n).arrayBuffer());
function*chunks(b,s=0,e=b.length){const d=view(b);while(s+12<=e){const type=d.getUint32(s,true),size=d.getUint32(s+4,true);if(!type&&!size)return;yield{type,s:s+12,e:Math.min(s+12+size,e)};s+=12+size}}
const find=(b,c,t)=>[...chunks(b,c.s,c.e)].filter(x=>x.type===t);

export function parseText(text,ide,inst){let sec='';for(const raw of text.split(/\r?\n/)){const l=raw.trim();if(!l||l[0]==='#')continue;const p=l.split(',').map(x=>x.trim());
 if(p.length===1){sec=l.toLowerCase()==='end'?'':l.toLowerCase();continue}
 if(['objs','tobj','anim','peds'].includes(sec))ide.set(+p[0],{id:+p[0],model:p[1].toLowerCase(),txd:p[2].toLowerCase()});
 else if(sec==='inst'&&p.length>=10)inst.push({id:+p[0],interior:+p[2]&255,p:p.slice(3,6).map(Number),q:p.slice(6,10).map(Number)})}}
export function parseBinaryIpl(b,inst){if(str(b,0,4)!=='bnry')return;const d=view(b),n=d.getUint32(4,true),at=d.getUint32(28,true),f=o=>d.getFloat32(o,true);
 for(let i=0;i<n;i++){const o=at+i*40;inst.push({p:[f(o),f(o+4),f(o+8)],q:[f(o+12),f(o+16),f(o+20),f(o+24)],id:d.getInt32(o+28,true),interior:d.getInt32(o+32,true)&255})}}

export async function openGta(fileList,log=()=>{}){const files=[...fileList],ide=new Map(),inst=[],dir=new Map();
 for(const f of files.filter(f=>/\.img$/i.test(f.name))){const h=await read(f,0,8);if(str(h,0,4)!=='ver2')continue;const n=view(h).getUint32(4,true),t=await read(f,8,n*32),d=view(t);
  for(let i=0;i<n;i++){const o=i*32,name=str(t,o+8,24);if(!dir.has(name))dir.set(name,{f,at:d.getUint32(o,true)*2048,size:d.getUint16(o+4,true)*2048})}log(`${f.name}: ${n} file`)}
 const get=async name=>{const e=dir.get(name);return e?read(e.f,e.at,e.size):null};
 for(const f of files.filter(f=>/\.(ide|ipl)$/i.test(f.name)))parseText(await f.text(),ide,inst);
 for(const name of dir.keys())if(name.endsWith('.ipl'))parseBinaryIpl(await get(name),inst);
 if(!dir.size||!ide.size)throw Error('Butuh gta3.img dan file .ide (pilih folder GTA San Andreas versi PC).');
 const txds=new Map(),models=new Map();
 const txd=name=>{if(!txds.has(name))txds.set(name,get(name+'.txd').then(b=>b?parseTxd(b):new Map()));return txds.get(name)};
 const model=(name,t)=>{const key=name+'|'+t;if(!models.has(key))models.set(key,(async()=>{const b=await get(name+'.dff');return b?parseDff(b,await txd(t)):null})().catch(()=>null));return models.get(key)};
 return{ide,inst,model,byName:n=>[...ide.values()].find(o=>o.model===n),byId:id=>{const o=ide.get(+id);return o?model(o.model,o.txd):Promise.resolve(null)}}}

// Area di sekitar titik (koordinat GTA). LOD dilewati.
export async function buildArea(gta,x,y,{radius=150,interior=0,limit=1500}={}){const root=new THREE.Group();root.rotation.x=-Math.PI/2;
 const near=gta.inst.map(i=>({i,o:gta.ide.get(i.id),d:Math.hypot(i.p[0]-x,i.p[1]-y)})).filter(n=>n.o&&n.i.interior===interior&&n.d<radius&&!n.o.model.startsWith('lod')).sort((a,b)=>a.d-b.d).slice(0,limit);
 for(const{i,o}of near){const m=await gta.model(o.model,o.txd);if(!m)continue;const c=m.clone();c.position.set(...i.p);c.quaternion.set(-i.q[0],-i.q[1],-i.q[2],i.q[3]);root.add(c)}
 return root}

export function parseDff(b,textures){const clump=[...chunks(b)].find(c=>c.type===0x10);if(!clump)return null;const group=new THREE.Group();
 for(const g of find(b,find(b,clump,0x1a)[0],0x0f)){const s=find(b,g,1)[0],d=view(b);let o=s.s;const u32=()=>{const v=d.getUint32(o,true);o+=4;return v},f32=()=>{const v=d.getFloat32(o,true);o+=4;return v};
  const flags=u32(),nt=u32(),nv=u32();u32();if(flags&0x01000000)continue;const sets=(flags>>16&255)||(flags&0x80?2:flags&4?1:0);
  let col=null;if(flags&8){col=new Uint8Array(b.slice(o,o+nv*4));o+=nv*4}
  const uv=new Float32Array(nv*2);for(let k=0;k<sets;k++)for(let i=0;i<nv*2;i++){const v=f32();if(!k)uv[i]=v}
  const faces=[];for(let i=0;i<nt;i++){const v1=d.getUint16(o,true),v0=d.getUint16(o+2,true),m=d.getUint16(o+4,true),v2=d.getUint16(o+6,true);o+=8;(faces[m]||=[]).push(v0,v1,v2)}
  o+=24;const pos=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)pos[i]=f32();
  const list=find(b,g,8)[0],ls=find(b,list,1)[0],count=d.getInt32(ls.s,true),defs=find(b,list,7),mats=[];let next=0;
  for(let i=0;i<count;i++){const ref=d.getInt32(ls.s+4+i*4,true);if(ref>=0){mats.push(mats[ref]);continue}const mc=defs[next++],ms=find(b,mc,1)[0],tc=find(b,mc,6)[0],ns=tc&&find(b,tc,2)[0],map=ns&&textures.get(str(b,ns.s,ns.e-ns.s));
   mats.push(new THREE.MeshBasicMaterial({map:map||null,color:map?0xffffff:new THREE.Color().setRGB(b[ms.s+4]/255,b[ms.s+5]/255,b[ms.s+6]/255,THREE.SRGBColorSpace),vertexColors:!!col,side:THREE.DoubleSide,alphaTest:.3}))}
  const geo=new THREE.BufferGeometry(),index=[];geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  if(col){const c=new Float32Array(nv*3),t=new THREE.Color();for(let i=0;i<nv;i++){t.setRGB(col[i*4]/255,col[i*4+1]/255,col[i*4+2]/255,THREE.SRGBColorSpace).toArray(c,i*3)}geo.setAttribute('color',new THREE.BufferAttribute(c,3))}
  faces.forEach((f,m)=>{geo.addGroup(index.length,f.length,m);for(const v of f)index.push(v)});geo.setIndex(index);group.add(new THREE.Mesh(geo,mats))}
 return group}

export function decodeDxt(src,w,h,type){const out=new Uint8Array(w*h*4),d=view(src);let o=0;const rgb=c=>[(c>>11)*255/31,(c>>5&63)*255/63,(c&31)*255/31,255];
 for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){let alpha=null;
  if(type===3){alpha=i=>(src[o0+(i>>1)]>>(i&1)*4&15)*17}
  if(type===5){const a=src[o],z=src[o+1],t=[a,z];for(let i=1;i<(a>z?7:5);i++)t.push(a>z?((7-i)*a+i*z)/7:((5-i)*a+i*z)/5);if(a<=z)t.push(0,255);let bits=0n;for(let i=0;i<6;i++)bits|=BigInt(src[o+2+i])<<BigInt(8*i);alpha=i=>t[Number(bits>>BigInt(3*i)&7n)]}
  const o0=o;if(type!==1)o+=8;const a=d.getUint16(o,true),b=d.getUint16(o+2,true),bits=d.getUint32(o+4,true);o+=8;const p=rgb(a),q=rgb(b),mix=(m,n)=>p.map((v,i)=>(v*m+q[i]*n)/(m+n));
  const pal=type!==1||a>b?[p,q,mix(2,1),mix(1,2)]:[p,q,mix(1,1),[0,0,0,0]];
  for(let i=0;i<16;i++){const px=x+(i&3),py=y+(i>>2);if(px>=w||py>=h)continue;const at=(py*w+px)*4;out.set(pal[bits>>>i*2&3],at);if(alpha)out[at+3]=alpha(i)}}
 return out}

export function parseTxd(b){const map=new Map(),top=[...chunks(b)].find(c=>c.type===0x16);if(!top)return map;
 for(const n of find(b,top,0x15)){const s=find(b,n,1)[0],t=b.subarray(s.s,s.e),d=view(t),name=str(t,8,32),raster=d.getUint32(72,true),w=d.getUint16(80,true),h=d.getUint16(82,true),depth=t[84];
  const four=str(t,76,4),dxt=four.startsWith('dxt')?+four[3]:d.getUint32(0,true)===8?t[87]:0;let o=88,pal=null;if(raster&0x2000){pal=t.subarray(o,o+1024);o+=1024}
  const data=t.subarray(o+4,o+4+d.getUint32(o,true));let px;
  if(dxt===1||dxt===3||dxt===5)px=decodeDxt(data,w,h,dxt);
  else{px=new Uint8Array(w*h*4);const dv=view(data),fmt=raster&0x0f00;
   for(let i=0;i<w*h;i++){let c;if(pal)c=pal.subarray(data[i]*4,data[i]*4+4);else if(depth===32)c=[data[i*4+2],data[i*4+1],data[i*4],fmt===0x600?255:data[i*4+3]];
    else{const v=dv.getUint16(i*2,true);c=fmt===0x200?[(v>>11)*8,(v>>5&63)*4,(v&31)*8,255]:fmt===0x300?[(v>>8&15)*17,(v>>4&15)*17,(v&15)*17,(v>>12)*17]:[(v>>10&31)*8,(v>>5&31)*8,(v&31)*8,fmt===0x100&&!(v&0x8000)?0:255]}
    px.set(c,i*4)}}
  const tex=new THREE.DataTexture(px,w,h);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;map.set(name,tex)}
 return map}
