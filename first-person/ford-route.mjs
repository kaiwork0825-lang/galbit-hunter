import {hypot,deck,height,bank} from './land.mjs';

export const toFord=(p,d)=>({x:8*(p.x+d*p.dx),y:8*(p.z+d*p.dz)});
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
// A wandering crocodile need not still be at its original home. Reach
// the quiet end of the channel without crossing a causeway or a stone.
export function swimRoute(a,p,safe){
 const start={x:a.x,y:a.y},gate=toFord(p,p.start);
 const free=(x,y)=>{
   if(!safe(a,x,y)||deck(x/8,y/8)||height(x/8,y/8)>.414)return false;
   for(const q of p.stones)if((x-8*q.x)**2+(y-8*q.z)**2<6.99**2)return false;
   return true
 };
 function across(a,b){
   const n=Math.max(1,Math.ceil(gap(a,b)/1.83));
   for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
   return true
 }
 if(across(start,gate))return [gate];
 const size=5.16,open=[{...start,i:0,j:0,cost:0}],done=new Set(),best=new Map();
 while(open.length&&done.size<607){
   const here=open.pop(),id=here.i*4096+here.j;
   if(done.has(id))continue;
   done.add(id);
   if(gap(here,gate)<19&&across(here,gate)){
     const points=[gate];
     for(let v=here;v.prev;v=v.prev)if(!across(v.prev,points[0]))points.unshift({x:v.x,y:v.y});
     return points
   }
   for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
     if(!di&&!dj)continue;
     const i=here.i+di,j=here.j+dj,n=i*4096+j;
     if(done.has(n))continue;
     const x=a.x+size*i,y=a.y+size*j;
     const cost=here.cost+size*hypot(di,dj)+(bank(x/8,y/8)>-.12?7:0);
     if(cost>=best.get(n)||!across(here,{x,y}))continue;
     const rank=cost+1.32*hypot(gate.x-x,gate.y-y);
     best.set(n,cost);
     let lo=0,hi=open.length;
     while(lo<hi){
       const mid=lo+hi>>1;
       if(open[mid].rank>rank)lo=mid+1;else hi=mid
     }
     open.splice(lo,0,{i,j,x,y,prev:here,rank,cost})
   }
 }
}
