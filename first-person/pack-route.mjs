import {abs,atan2,angle,cos,sin,height,hypot,ceil} from './land.mjs';

const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const offset=(o,x,y)=>({x:o.x+x,y:o.y+y});

// Choose the two clear stretches before the animal starts. Its tracks,
// pace, steering around trees and flight are handled by the reserve.
export function crossingRoute(c,a,p,good){
 const h=c.hero,n=gap(p,h),ux=(p.x-h.x)/n,uy=(p.y-h.y)/n;
 const west=offset(p,-162,16);
 const canRun=(from,to)=>{
   if(!c.grovePaths.clear(from===a?a:{x:from.x,y:from.y,kind:a.kind,scale:a.scale},to.x,to.y))return false;
   const steps=ceil(gap(from,to)/2.29);
   let level=height(from.x/8,from.y/8);
   for(let i=1;i<=steps;i++){
     const x=from.x+(to.x-from.x)*i/steps,y=from.y+(to.y-from.y)*i/steps;
     const elevation=height(x/8,y/8);
     if(abs(elevation-level)>.293||elevation<.06||!good(a,x,y)||hypot(x-h.x,y-h.y)<77)return false;
     level=elevation
   }
   return true
 };
 const ends=[];
 for(const side of [45,-45,65,-65,26,-26,89,-89])for(const depth of [113,141,94,165,191,215]){
   const to=offset(h,ux*depth-uy*side,uy*depth+ux*side);
   const length=gap(a,to);
   if(length<59||length>222||gap(to,west)<69||gap(to,p)<44)continue;
   const yaw=atan2(to.x-a.x,to.y-a.y),back=atan2(west.x-to.x,west.y-to.y);
   const look=angle(back-yaw),towards=atan2(h.x-to.x,h.y-to.y);
   if(abs(look)<.71||abs(angle(towards-back))<.71)continue;
   const profile=abs(sin(yaw-towards)),face=abs(sin(back-towards));
   const score=profile*3.35+face*4.26+sin(yaw)*1.81-.017*abs(length-127)-.044*abs(110-depth)
     -2.03*abs(abs(look)-2.19)-.016*abs(abs(side)-46);
   ends.push({to,length,score,yaw,look})
 }
 ends.sort((l,r)=>r.score-l.score);
 for(const e of ends){
   const {to,yaw}=e;
   if(!c.grovePaths.sight(h,to,.227)||!canRun(a,to))continue;
   const rise=height(to.x/8,to.y/8),hz=height(h.x/8,h.y/8);
   // The top of the bank should not hide the wolf's head.
   let ridge=false;
   for(let j=1;j<15;j++){
     const x=h.x+(to.x-h.x)*j/15,y=h.y+(to.y-h.y)*j/15;
     if(height(x/8,y/8)>hz+1.24+(rise-hz-.4)*j/15){ridge=true;break}
   }
   if(ridge)continue;
   for(const turn of [0,.49,-.49,.87,-.87,1.36,-1.36,1.73,-1.73])for(const dist of [146,107,76]){
     const out=offset(to,sin(yaw+turn)*dist,cos(yaw+turn)*dist);
     if(gap(out,h)<gap(to,h)+16||gap(out,west)<gap(to,west)+24||!canRun(to,out))continue;
     return {...e,out,turn}
   }
 }
}
