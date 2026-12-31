export function inside(x,y,p){let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)r=!r}return r}
const dist=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};
export function removeLines(p,radius=20,model=-1){
  if(p.length<3)return[];
  const step=Math.max(2,radius)*Math.SQRT2,z=p.reduce((s,q)=>s+q.z,0)/p.length,out=[];
  const xs=p.map(q=>q.x),ys=p.map(q=>q.y);
  for(let x=Math.min(...xs)+step/2;x<Math.max(...xs)+step/2;x+=step)
    for(let y=Math.min(...ys)+step/2;y<Math.max(...ys)+step/2;y+=step){
      if(inside(x,y,p)||p.some((a,i)=>dist(x,y,a,p[(i+1)%p.length])<=radius))out.push(`RemoveBuildingForPlayer(playerid, ${model}, ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}, ${radius.toFixed(1)});`);
      if(out.length>=1000)return out;
    }
  return out;
}
export const parsePoints=t=>String(t).split(/\r?\n/).map(l=>l.split(',')).filter(a=>/^(titik|area)$/.test(a[0])&&a.length>=4).map(a=>({kind:a[0],x:+a[1],y:+a[2],z:+a[3],name:a[4]||a[0]})).filter(q=>[q.x,q.y,q.z].every(Number.isFinite));
