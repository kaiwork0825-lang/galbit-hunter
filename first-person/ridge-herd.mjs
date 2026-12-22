import {approach} from './ridge-approach.mjs';
import {winterTrail,gaps,onLine} from './snow-line.mjs';
import {abs,hypot,atan2,min,max,angle,clamp,cos} from './land.mjs';

const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const eligible=a=>a?.alive&&a.kind==='reindeer'&&!a.storyAnimal&&!a.coat;
const disturbed=a=>a.activity==='flee'||a.warning>0||a.direct||a.activity==='alert';
const target=10052;
function approachCost(a,p){
 const d=gap(a,p);
 if(d>864)return Infinity;
 let deep=0,across=0;
 for(let j=1;j<37;j++){
   const x=a.x+(p.x-a.x)*j/37,y=a.y+(p.y-a.y)*j/37;
   const shore=Marsh.shore(x,y);
   if(shore<1.4){across++;deep=max(deep,-shore)}
 }
 return d+(across?157+across*23+deep*5:0)
}

// Movement uses the same headFor, notice, collision and walk functions
// as the rest of the forest. A companion is a member of the census. If
// it cannot reach the trail, the lead animal can still be observed.
export function ridgeHerd(c,v){
 const q=Contracts.jobs[52];
 let row,subject,day,lane,roles=[],trip,focus=0;
 function prepare(ticket,buck){
   row=ticket;subject=buck;day=c.frontier?.days;roles=[];focus=0;
   lane=null;trip=null;
   if(!ticket||!buck?.alive)return;
   if(ticket.ridge?.day===day&&ticket.ridge.done)return;
   lane=winterTrail(ticket);
   if(!lane)return;
   const others=c.marks.filter(a=>eligible(a)&&a.area===5&&a.id<10000);
   trip=ticket.ridge?.day===day?ticket.ridge:null;
   const ids=[buck.id];
   for(let i=0;i<=lane.n;i++){
     const p=onLine(lane,-gaps[i]);
     let a=buck;
     if(i){
       const costs=new Map(others.map(o=>[o,approachCost(o,p)]));
       others.sort((a,b)=>costs.get(a)-costs.get(b));
       a=trip?others.find(b=>b.id===trip.ids?.[i]):others[0];
       if(!a||gap(a,p)>864)break;
       ids.push(a.id);others.splice(others.indexOf(a),1)
     }
     const progress=clamp(+trip?.progress?.[i]||0,0,lane.length);
     const dest=onLine(lane,progress-gaps[i]);
     roles.push({a,p,i,dest,ready:gap(a,dest)<.072,failed:0})
   }
   if(!trip)trip=ticket.ridge={day,ids,age:0,progress:ids.map(()=>0)};
   else if(!Array.isArray(trip.progress))trip.progress=ids.map(()=>0);
 }
 function update(dt){
   const ticket=c.frontier?.permit>=5&&Requests.ongoing(c,q)||null;
   const buck=ticket&&c.roaming.present(target);
   if(row!==ticket||subject!==buck||day!==c.frontier?.days)prepare(ticket,buck);
   if(!roles.length||!dt||c.paused||c.book?.opened||c.tale?.modal||c.journey.busy||!Requests.able(c,q))return;
   if(!buck?.alive){roles=[];return}
   // Remote animals move at the original coarse simulation cadence.
   // Plan in rendering slices, independent of their staggered movement.
   for(const r of roles){
     if(!r.plan||r.route)continue;
     const next=r.plan.next();
     if(next.done)r.route=next
   }
   if(!trip.age){
     const yaw=atan2(buck.x-c.hero.x,c.hero.y-buck.y);
     const watching=Requests.confirm(row)&&gap(buck,c.hero)<302&&abs(angle(yaw+v.eye.rotation.y))<.83;
     if(!watching||!roles[0].ready||disturbed(buck)){focus=0;return}
     focus+=dt;
     if(focus<.72||focus<2.5&&roles.some(r=>!r.ready&&gap(r.a,r.p)<27))return
   }
   trip.age+=dt;
   if(trip.age>lane.length/8.51+8||!Requests.confirm(row)){
     trip.done=true;roles=[]
   }
 }
 const find=a=>roles.find(r=>r.a===a);
 // The 2D reserve keeps every species 23 pixels apart. Allow the herd
 // to file past a hare, leaving shoulder room and a full body length
 // to the next reindeer. Both directions use the same distance.
 c.ridgeGap=(a,b)=>{
   const r=find(a)||find(b);
   if(!r||r.failed>=4||!Requests.able(c,q))return 23;
   const other=r.a===a?b:a;
   return other.kind==='reindeer'?18.6:other.meta?.mass<27?11.8:21
 };
 c.followHerd=(a,dt,headFor,halt,good)=>{
   if(!roles.length||!Requests.able(c,q))return false;
   const r=find(a);
   if(!r||r.failed>=4)return false;
   if(disturbed(a)){r.walk=r.plan=r.route=r.leg=null;r.ready=false;r.hold=0;return false}
   if(r.hold>0){r.hold-=dt;return true}
   const i=r.i;
   if(gap(a,r.dest)>.071){
     if(a.goal&&a.goal===r.leg)return false;
     if(r.walk?.length&&gap(a,r.walk[0])<.072)r.walk.shift();
     else if(r.leg&&gap(a,r.leg)>.072){
       r.failed++;r.walk=null;r.leg=null;
       halt(a,'rest',.95);r.hold=.62+i*.145;return true
     }
     if(!r.walk?.length){
       if(!good(a,r.dest.x,r.dest.y))return false;
       if(!r.plan){
         const near=r.failed?c.marks.filter(o=>o!==a&&o.alive&&o.state!=='fly'&&gap(o,a)<68):[];
         const free=(x,y)=>near.every(o=>hypot(o.x-x,o.y-y)>min(c.ridgeGap(a,o)+.81,gap(o,a)-.1));
         if(!free(r.dest.x,r.dest.y)){
           if(!r.ready||trip.progress[i]>=lane.length-.1){
             r.hold=1.25;r.failed++;return true
           }
           trip.progress[i]=min(lane.length,trip.progress[i]+23);
           r.dest=onLine(lane,trip.progress[i]-gaps[i]);
           return true
         }
         r.plan=approach(c,a,r.dest,(o,x,y)=>good(o,x,y)&&free(x,y));
         halt(a,'rest',.74)
       }
       const answer=r.route||r.plan.next();
       if(!answer.done)return true;
       r.plan=r.route=null;
       if(!answer.value){
         if(r.failed){r.hold=1.02;r.failed++;return true}
         r.failed=4;return false
       }
       r.walk=answer.value
     }
     r.leg=r.walk[0];
     headFor(a,r.leg,'walk',r.ready?9.51:12.84,'rest');
     a.breath=6.94
     return false
   }
   r.ready=true;r.leg=null;r.walk=null;r.failed=0;
   const at=trip.progress[i],wait=trip.age-.537*i;
   if(wait<=0||at>=lane.length-.1||at===54&&wait<7.55+i*.112){
     halt(a,'rest',.84);return true
   }
   const end=min(lane.length,at+18);
   const p=onLine(lane,end-gaps[i]);
   if(!good(a,p.x,p.y))return false;
   r.dest=p;r.leg=p;trip.progress[i]=end;
   headFor(a,p,'walk',9.57+.32*cos(.116*at+i*1.96),'rest');
   a.breath=4;return false
 };
 function pose(a,d,dt){
   const r=find(a);
   if(!r?.ready||r.failed>=4||disturbed(a)||a.goal||!Requests.able(c,q))return;
   const next=onLine(lane,trip.progress[r.i]-gaps[r.i]+12);
   const yaw=atan2(next.x-a.x,next.y-a.y);
   d.yaw+=clamp(angle(yaw-d.yaw),-1.47*dt,1.47*dt);
   if(trip.age>0)d.turn+=clamp((r.i%2===0?.78:-.69)-d.turn,-3.71*dt,3.71*dt)
 }
 const info=()=>({roles,lane,trip,focus});
 return {update,pose,info}
}
