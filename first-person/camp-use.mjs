import {V} from '../art/hunter/voxel.mjs';
import {abs,height,hypot,max,obstacleBetween} from './land.mjs';

// Point at the built fixture to open its existing page. J always opens
// the full site menu. Use the same level gates as the journey buttons.
const fixtures=[
 // level, x, z, centre height, horizontal and vertical grab radius
 [2,2.25,-.44,.95,.69,.59,'야외 조리대','food'],
 [3,-4.3,.49,.85,1.14,.86,'가죽과 제작','chest'],
 [4,4.95,.8,.68,.58,.71,'물통 · 수통 보급','food','refill'],
 [4,4,0,1.85,1.07,.62,'이정표 · 빠른 이동','trip'],
 [5,-.75,-2.53,1.34,.71,1.16,'오두막 · 시간 보내기','time']
];
const target=V();
export function facility(site,s){
 if(!site.field||!site.built||site.level<2)return;
 const ox=site.x/8,oz=site.y/8,eye=s.y+1.61-.53*s.creep;
 const a=Math.sin(s.yaw),b=Math.cos(s.yaw);
 let closest=Infinity,focus;
 for(const [level,u,v,h,w,r,label,menu,item] of fixtures){
   if(level>site.level)continue;
   const x=ox+u,z=oz+v,dx=x-s.x,dz=z-s.z;
   const d=hypot(dx,dz),front=dx*a-dz*b;
   if(d>3.35||d>=closest||front<.18||front<.73*d||abs(dx*b+dz*a)>w)continue;
   const y=max(.018,height(x,z))+h;
   if(abs(eye+front*Math.tan(s.pitch)-y)>r)continue;
   target.set(x,y,z);
   if(obstacleBetween({x:s.x,y:eye,z:s.z},target)<d-.15)continue;
   closest=d;focus={site,label,menu,item}
 }
 return focus
}

// Only redirect after the normal interaction has opened the correct site.
// Dialogue, field dressing and danger retain priority. Tracking restores
// access to any sign underfoot, even when facing a fixture.
export function focusFacility(j,focus){
 if(!focus||j.panel!==focus.site||j.sub)return;
 const pages=['food','chest'].includes(focus.menu)?['cabin',focus.menu]:[focus.menu];
 for(const page of pages){
   if(!j.buttons().some(row=>row.id===page&&!row.off))return;
   j.sub=page
 }
 if(focus.item)j.choiceIndex=max(0,j.buttons().findIndex(row=>row.id===focus.item))
}
