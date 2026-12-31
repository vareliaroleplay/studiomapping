import React,{useState} from 'react';
import {openGta} from './gta.js';
export default function GtaPanel({gta,setGta,onArea,onAdd,onClose}){
 const [msg,setMsg]=useState(gta?'Data GTA tersambung.':'Pilih folder GTA SA PC milikmu. File hanya dibaca di perangkat ini.'),[q,setQ]=useState(''),[pos,setPos]=useState({x:1553,y:-1675,radius:150,interior:0});
 const load=async e=>{try{setMsg('Membaca data…');const g=await openGta(e.target.files,setMsg);setGta(g);setMsg(`${g.ide.size} model, ${g.inst.length} penempatan map.`)}catch(err){setMsg(err.message)}};
 const hits=gta&&q?[...gta.ide.values()].filter(o=>o.model.includes(q.toLowerCase())||String(o.id)===q).slice(0,30):[];
 return <div className="gtapanel"><div><b>Data GTA</b><button onClick={onClose}>Tutup</button></div><p>{msg}</p>
  <label>Folder GTA <input type="file" webkitdirectory="" multiple onChange={load}/></label>
  <label>Atau pilih file (.img .ide .ipl) <input type="file" multiple onChange={load}/></label>
  {gta&&<>{Object.keys(pos).map(k=><label key={k}>{k}<input type="number" value={pos[k]} onChange={e=>setPos({...pos,[k]:Number(e.target.value)})}/></label>)}
  <button onClick={async()=>{setMsg('Memuat area…');setMsg(`${await onArea(pos)} object dimuat.`)}}>Muat area map</button>
  <input placeholder="Cari objek: nama atau ID" value={q} onChange={e=>setQ(e.target.value)}/>
  {hits.map(o=><button key={o.id} onClick={()=>onAdd(o)}>{o.id} {o.model}</button>)}</>}
 </div>}
