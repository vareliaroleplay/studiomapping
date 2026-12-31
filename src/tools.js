const COLORS={door:'#315a79',glass:'#5c9fbd',floor:'#687585',label:'#183c68'};
const vec=(v,d)=>[0,1,2].map(i=>Number.isFinite(Number(v?.[i]))?Number(v[i]):d);
export function normalize(list){
  const used=new Set();
  return list.filter(Boolean).map((o,i)=>{
    let id=Number(o.id)||i+1; while(used.has(id))id++; used.add(id);
    return {...o,id,name:String(o.name??`Object ${id}`),type:o.type||'box',modelId:o.modelId??19353,
      pos:vec(o.pos,0),rotation:vec(o.rotation,0),scale:vec(o.scale,1),color:o.color||COLORS[o.type]||'#8796a8',visible:o.visible!==false};
  });
}
export function makeArray(sources,{mode='line',count=3,spacing=4},startId){
  const n=Math.min(100,Math.max(1,Math.floor(count)||1)), cols=Math.ceil(Math.sqrt(n+1)), out=[];
  for(let k=1;k<=n;k++) for(const o of sources){
    let dx=k*spacing,dz=0,yaw=0;
    if(mode==='grid'){dx=(k%cols)*spacing;dz=Math.floor(k/cols)*spacing;}
    if(mode==='circle'){const a=k*2*Math.PI/(n+1);dx=Math.sin(a)*spacing;dz=Math.cos(a)*spacing-spacing;yaw=a*180/Math.PI;}
    out.push({...o,id:startId+out.length,name:`${o.name} #${k}`,locked:false,
      pos:[+(o.pos[0]+dx).toFixed(3),o.pos[1],+(o.pos[2]+dz).toFixed(3)],
      rotation:[o.rotation[0],+(o.rotation[1]+yaw).toFixed(2),o.rotation[2]]});
  }
  return out;
}
export function toPawn(items,{dynamic=false,world=-1,interior=-1,offset=[0,0,0]}={}){
  const f=n=>Number(n).toFixed(3);
  let needs=false;
  const lines=items.filter(o=>o.visible!==false).map(o=>{
    const [x,y,z]=o.pos,[rx,ry,rz]=o.rotation||[0,0,0];
    const args=[Number(o.modelId)||19353,f(x+offset[0]),f(-z+offset[1]),f(y+offset[2]),f(rx),f(-rz),f(ry)];
    if(dynamic)args.push(world,interior);
    let line=`${dynamic?'CreateDynamicObject':'CreateObject'}(${args.join(', ')}); // ${String(o.name).replace(/[\r\n]+/g,' ')}`;
    const q=v=>`"${String(v).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\r?\n/g,'\\n')}"`,fn=dynamic?'SetDynamicObjectMaterial':'SetObjectMaterial',extra=[];
    if(o.txd&&o.texture)extra.push(`${fn}(tmpobj, 0, ${Number(o.texModel)||-1}, ${q(o.txd)}, ${q(o.texture)}, 0);`);
    if(o.text){const head=dynamic?`0, ${q(o.text)}`:`${q(o.text)}, 0`;extra.push(`${fn}Text(tmpobj, ${head}, OBJECT_MATERIAL_SIZE_512x256, ${q(o.font||'Arial')}, ${o.fontSize||48}, 1, 0xFF${(o.textColor||'#ffffff').slice(1).toUpperCase()}, 0, 1);`);}
    if(extra.length){needs=true;line=['tmpobj = '+line,...extra].join('\n');}
    return line;
  });
  return ['// XSTUDGT 3DMPPING',...(needs?['new tmpobj;']:[]),dynamic?'// Butuh include <streamer>':'// Verifikasi Model ID sebelum dipakai',...lines].join('\n');
}
