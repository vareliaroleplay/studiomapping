import React,{useRef,useState} from 'react';
import {removeLines,parsePoints} from './area.js';
export default function Studio({points,setPoints,mapUrl,setMapUrl,onBuild,onClose,download}){
  const [view,setView]=useState([-3000,-3000,6000]),[kind,setKind]=useState('titik'),[z,setZ]=useState(13),[r,setR]=useState(20),[model,setModel]=useState(-1);
  const drag=useRef(null),area=points.filter(p=>p.kind==='area'),lines=removeLines(area,r,model),s=view[2];
  const at=e=>{const m=e.currentTarget.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)};
  const zoom=f=>setView(([x,y,w])=>{const n=Math.min(6000,Math.max(100,w*f));return[x+(w-n)/2,y+(w-n)/2,n]});
  const up=e=>{const d=drag.current;drag.current=null;if(!d||d.moved)return;const p=at(e);setPoints(l=>[...l,{kind,x:+p.x.toFixed(2),y:+(-p.y).toFixed(2),z,name:`${kind} ${l.length+1}`}])};
  const move=e=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<6)return;const k=d.view[2]/Math.min(e.currentTarget.clientWidth,e.currentTarget.clientHeight);d.moved=true;setView([d.view[0]-dx*k,d.view[1]-dy*k,d.view[2]])};
  const read=(e,fn)=>{const f=e.target.files?.[0];if(f)fn(f)};
  return <div className="studio">
    <div className="studiobar"><button onClick={onClose}>Tutup</button>
      <label className="btn">Muat peta<input hidden type="file" accept="image/*" onChange={e=>read(e,f=>setMapUrl(URL.createObjectURL(f)))}/></label>
      <label className="btn">Impor titik<input hidden type="file" accept=".txt" onChange={e=>read(e,async f=>{const n=parsePoints(await f.text());setPoints(l=>[...l,...n])})}/></label>
      <button onClick={()=>zoom(.6)}>Zoom +</button><button onClick={()=>zoom(1.6)}>Zoom −</button>
      <select value={kind} onChange={e=>setKind(e.target.value)}><option value="titik">Simpan titik</option><option value="area">Sudut area kosongkan</option></select>
      {[['Tinggi Z',z,setZ],['Radius',r,setR],['Model (-1 semua)',model,setModel]].map(([l,v,set])=><label key={l}>{l} <input type="number" value={v} onChange={e=>set(Number(e.target.value))}/></label>)}</div>
    <svg viewBox={`${view[0]} ${view[1]} ${s} ${s}`} onPointerDown={e=>drag.current={x:e.clientX,y:e.clientY,view}} onPointerMove={move} onPointerUp={up} onWheel={e=>zoom(e.deltaY>0?1.2:.8)}>
      <rect x="-3000" y="-3000" width="6000" height="6000" fill="#1b3045"/>
      {mapUrl&&<image href={mapUrl} x="-3000" y="-3000" width="6000" height="6000" preserveAspectRatio="none"/>}
      <polygon points={area.map(p=>`${p.x},${-p.y}`).join(' ')} fill="#ff6d7744" stroke="#ff6d77" strokeWidth={s/300}/>
      {points.map((p,i)=><g key={i}><circle cx={p.x} cy={-p.y} r={s/120} fill={p.kind==='area'?'#ff6d77':'#55d6a5'}/><text x={p.x+s/80} y={-p.y} fontSize={s/40} fill="#fff">{p.name}</text></g>)}
    </svg>
    <div className="studiolist">{points.map((p,i)=><div key={i}><input value={p.name} onChange={e=>setPoints(l=>l.map((q,j)=>j===i?{...q,name:e.target.value}:q))}/><code>{p.x}, {p.y}, {p.z}</code>
      <button onClick={()=>onBuild(p)}>Bangun di sini</button><button onClick={()=>setPoints(l=>l.filter((_,j)=>j!==i))}>Hapus</button></div>)}</div>
    <div className="studiobar"><button disabled={!points.length} onClick={()=>download(new Blob([points.map(p=>`${p.kind},${p.x},${p.y},${p.z},${p.name}`).join('\n')]),'titik.txt')}>Unduh titik</button>
      <button disabled={!lines.length} onClick={()=>download(new Blob(['// Taruh di OnPlayerConnect\n'+lines.join('\n')]),'kosongkan.pwn')}>Unduh script hapus bangunan ({lines.length})</button></div>
  </div>;
}
