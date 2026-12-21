import {hypot,atan2,cos,sin,tau,min,max,abs,floorY,blocked} from './land.mjs';

// Use the original coordinates throughout. The two companions are actual
// residents. Find shallow water for their feet at either end and a reach
// of open lake between. Do not lead a flock through a causeway or reeds
// growing out of the opposite bank.
const gap=(a,b)=>hypot(b.x-a.x,b.y-a.y);
const water=(x,y)=>Marsh.wet(x,y)&&floorY(x/8,y/8)<=0;
const perch=(x,y)=>water(x,y)&&Marsh.shore(x,y)<-2&&Ecology.terrain('swan',x,y)&&
  Districts.index(x,y)===4&&!Terrain.reserve(x,y,4)&&!blocked(x/8,y/8,.29);
function point(a,d,r){
 return {x:a.x+cos(d)*r,y:a.y+sin(d)*r}
}
function launch(a,d){
 let last;
 const dx=cos(d),dy=sin(d);
 for(let r=0;r<=404;r+=5){
   const x=a.x+dx*r,y=a.y+dy*r;
   if(!water(x,y)||!water(x+dy*4,y-dx*4)||!water(x-dy*4,y+dx*4))break;
   if(r>=112&&perch(x,y))last={x,y,length:r,dx,dy,angle:d}
 }
 return last
}
function clear(r){
 if(r.safe!==undefined)return r.safe;
 const {length,dx,dy}=r.end;
 for(let j=0;j<=length;j+=.88){
   const x=r.p.x+j*dx,y=r.p.y+j*dy;
   if(!water(x,y)||Marsh.shore(x,y)>-1.34)return r.safe=false
 }
 return r.safe=true
}
function nearest(home){
 let best,score=-Infinity;
 for(let r=0;r<=44;r+=4){
   for(let i=0;i<(r?16:1);i++){
     const p=point(home,tau*i/16,r);
     const depth=-Marsh.shore(p.x,p.y);
     if(depth<2||depth>26||!perch(p.x,p.y))continue;
     const value=min(15,depth)-r*.21;
     if(value>score){score=value;best=p}
   }
   if(score>=15-r*.21)break
 }
 return best
}
// Favor loose parallel flights with a clear view from the last clue.
// A narrow inlet may only have room for one departure.
export function swimLanes(ticket){
 const rest=nearest(ticket.home);
 if(!rest)return;
 const last=ticket.sites.at(-1),yaw=atan2(rest.y-last.y,rest.x-last.x);
 const list=[];
 for(const r of [32,48,67,88]){
   for(let i=0;i<16;i++){
     const turn=i*tau/16,behind=cos(turn);
     const p=point(rest,yaw+turn,r);
     if(behind<-.64||Marsh.shore(p.x,p.y)>-7||!perch(p.x,p.y))continue;
     const side=sin(turn);
     for(let j=0;j<18;j++){
       const d=yaw+j*tau/18,dx=cos(d),dy=sin(d);
       const dot=(p.x-rest.x)*dx+(p.y-rest.y)*dy;
       if(cos(d-yaw)<-.52||dot<0&&abs((p.x-rest.x)*dy-(p.y-rest.y)*dx)<24)continue;
       const end=launch(p,d);
       if(!end)continue;
       const score=min(end.length,284)*.041+behind*4-.115*r+
         abs(sin(d-yaw))*3-Math.max(0,14-gap(p,last))-
         max(0,side*sin(d-yaw))*2.86;
       list.push({p,end,score})
     }
   }
   if(r>=48&&list.length>70)break;
 }
 // In a very small cove the only safe exit can lead back past the listener.
 if(!list.length){
   for(const r of [35,56,78])for(let i=0;i<20;i++){
     const p=point(rest,yaw+i*tau/20,r);
     if(!perch(p.x,p.y)||gap(p,last)<34)continue;
     for(let j=0;j<32;j++){
       const d=j*tau/32;
       const along=(rest.x-p.x)*cos(d)+(rest.y-p.y)*sin(d);
       if(along>0&&abs((p.x-rest.x)*sin(d)-(p.y-rest.y)*cos(d))<26)continue;
       const end=launch(p,d);
       if(end)list.push({p,end,score:(end.length-r)*.05})
     }
   }
 }
 list.sort((a,b)=>b.score-a.score);
 let best=-Infinity,selected;
 for(const a of list.slice(0,28)){
   for(const b of list){
     const n=a.end.dx*b.end.dx+a.end.dy*b.end.dy;
     if(n<.74||gap(a.p,b.p)<29||gap(a.end,b.end)<31)continue;
     // Two three-metre wingspans need lateral clearance in the run.
     const u=(b.p.x-a.p.x)*a.end.dy-(b.p.y-a.p.y)*a.end.dx;
     if(abs(u)<26||Math.sign(u)*(b.end.x-a.p.x)*a.end.dy-Math.sign(u)*(b.end.y-a.p.y)*a.end.dx<26)continue;
     const score=a.score+b.score+(n-1)*11;
     if(score>best&&clear(a)&&clear(b)){best=score;selected=[a,b]}
   }
 }
 return {rest,lanes:selected||[list.find(clear)].filter(Boolean)}
}
