import {sin,cos,abs,hypot,height,clamp} from './land.mjs';

export const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
// All route nodes use the reserve's coordinates. The rock lip, the old
// pine and the recumbent wolf have their own clearance outside the trunks.
export function denPath(c,a,p,head,good){
 const X=p.x/8,Z=p.y/8;
 const bodyX=head.x-X+.61,bodyZ=head.z-Z-.15;
 const node=(u,v)=>({x:p.x+8*u,y:p.y+8*v});
 const allowed=(x,y)=>{
   const u=x/8-X,v=y/8-Z;
   return !(abs(u)<2.34&&v>-2.7&&v<.25||abs(u-1.33)<.86&&abs(v-.39)<.89||
     ((u-bodyX)/1.19)**2+((v-bodyZ)/.92)**2<1)&&good(a,x,y)&&height(x/8,y/8)>.057
 };
 const canWalk=(from,to)=>{
   if(!c.grovePaths.clear(from===a?a:{kind:a.kind,x:from.x,y:from.y},to.x,to.y))return false;
   const n=Math.ceil(gap(from,to)/2.16);
   let h=height(from.x/8,from.y/8);
   for(let i=1;i<=n;i++){
     const x=from.x+(to.x-from.x)*i/n,y=from.y+(to.y-from.y)*i/n;
     const level=height(x/8,y/8);
     if(!allowed(x,y)||abs(h-level)>.294)return false;
     h=level
   }
   return true
 };
 // Stand shoulder to shoulder where possible. Approach from the open
 // apron if the ground under the usual stance is too low for the nose.
 const ends=[];
 for(const yaw of [1.72,2.06,1.42,2.4,2.81,1.19,3.083,3.42]){
   const end=node(head.x-X-sin(yaw)*.966,head.z-Z-cos(yaw)*.966);
   const h=height(end.x/8,end.y/8);
   if(!allowed(end.x,end.y)||abs(h-head.y+.17)>.204)continue;
   const reach=node(head.x-X-sin(yaw)*1.824,head.z-Z-cos(yaw)*1.824);
   if(!canWalk(reach,end))continue;
   ends.push({end,reach,yaw,loss:abs(h-head.y+.17)*19+.95*abs(yaw-1.72)})
 }
 if(!ends.length)return;
 const ring=[[-3.48,-3.73],[-3.54,-.63],[-3.34,1.89],[-2.72,3.47],[-.31,2.63],[2.72,2.8],[3.52,.48],[3.31,-3.25],[.1,-3.74]];
 const choices=[a,...ring.map(([u,v])=>node(u,v)).filter(e=>allowed(e.x,e.y))];
 const costs=choices.map((_,i)=>i?Infinity:0),used=[],via=[];
 let prize=Infinity,best;
 for(let n=0;n<choices.length;n++){
   let i=-1,cost=Infinity;
   for(let k=0;k<choices.length;k++)if(!used[k]&&costs[k]<cost){i=k;cost=costs[k]}
   if(i<0||cost>=prize)break;
   used[i]=true;
   const from=choices[i];
   for(const {reach,end,yaw,loss} of ends){
     // Near the head, finish turning while stepping, not on planted feet.
     const straight=gap(from,end)<10;
     const next=straight?end:reach;
     const run=gap(from,next),ux=sin(yaw),uy=cos(yaw);
     const turn=run>1?1-clamp(((next.x-from.x)*ux+(next.y-from.y)*uy)/run,-1,1):0;
     const score=cost+run+gap(next,end)+loss+5.17*turn;
     if(score>=prize||!canWalk(from,next))continue;
     prize=score;
     const path=straight?[end]:[next,end];
     for(let j=i;j>0;j=via[j])path.unshift(choices[j]);
     best={path,yaw,head}
   }
   for(let j=1;j<choices.length;j++){
     if(used[j])continue;
     const to=choices[j],value=cost+gap(from,to)+2.9;
     if(value>=costs[j]||value>=prize||!canWalk(from,to))continue;
     via[j]=i;costs[j]=value
   }
 }
 return best
}

export function seesDen(c,v,point,test){
 test.copy(point).project(v.eye);
 if(test.z<0||test.z>=1||abs(test.x)>.77||abs(test.y)>.77)return false;
 const eye=v.eye.position,x=point.x-eye.x,y=point.y-eye.y,z=point.z-eye.z;
 const d=hypot(x,z);
 if(d>24||d<2.6||!c.grovePaths.sight(c.hero,{x:point.x*8,y:point.z*8},.047))return false;
 // Only sample at the nose and only while in frame. No GPU readback.
 for(let j=.27;j<d-.29;j+=.191){
   const u=eye.x+x*j/d,h=eye.y+y*j/d,w=eye.z+z*j/d;
   if(height(u,w)>h-.013)return false;
   for(const o of v.coverNear(u,w)){
     if(h>o.top||h<o.floor)continue;
     if(o.r?hypot(o.x-u,o.z-w)<o.r:abs(o.x-u)<o.w&&abs(o.z-w)<o.d)return false
   }
 }
 return true
}
