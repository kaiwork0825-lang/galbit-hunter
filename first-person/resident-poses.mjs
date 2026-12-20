import {footing,plantStaff} from './resident-turn.mjs';
import {fenKeeper} from './fen-keeper.mjs';
import {mapleGuide} from './maple-guide.mjs';
import {snowHost} from './snow-host.mjs';
import {lakeResearcher} from './lake-researcher.mjs';
import {cliffGuide} from './guide-flag.mjs';
import {woodcutter} from './logger-sketch.mjs';
import {pineVet} from './pine-vet.mjs';
import {ferryKeeper} from './boatman.mjs';
import {fishingNet} from './net-mending.mjs';
import {resident} from '../art/hunter/residents.mjs';
import {companion,pose} from '../art/hunter/doyun.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {reach} from '../art/hunter/model.mjs';
import {angle,clamp,smooth,mix,sin,cos,PI,abs,floorY,height,deck,damp,steps} from './land.mjs';

const eyeLevel=1.61;
const turn=(rig,target,dt)=>{
 rig.rotation.y+=angle(target-rig.rotation.y)*(1-Math.exp(-7*dt))
};
function blink(eyes,t,period){
 const u=abs(t%period-.67*period);
 eyes.scale.y=.08+.92*smooth(.018,.115,u)
}

// Sample the original IK curves continuously. Blend the joints only across
// action changes, so motion within a walk or gesture follows its own clock.
function transition(rig){
 const joints=[];
 rig.traverse(o=>{
   if(o.isGroup&&o!==rig&&o.name!=='Eyes'&&o.name!=='Mouth'){
     joints.push({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()})
   }
 });
 let last,start;
 return (mode,now,sample)=>{
   if(now<start)last=undefined;
   if(last!==mode){
     for(const {o,p,q,s} of joints){
       p.copy(o.position);q.copy(o.quaternion);s.copy(o.scale)
     }
     start=last===undefined?now-1:now;
     last=mode
   }
   sample();
   const blend=1-smooth(0,.25,now-start);
   if(blend>0)for(const {o,p,q,s} of joints){
     o.position.lerp(p,blend);o.quaternion.slerp(q,blend);o.scale.lerp(s,blend)
   }
 }
}

export function villager(a,c,material){
 const {rig,pose}=resident(a.look),sample=transition(rig);
 const waist=rig.getObjectByName('Waist'),head=rig.getObjectByName('Head');
 const eyes=rig.getObjectByName('Eyes'),mouth=rig.getObjectByName('Mouth');
 const staff=rig.getObjectByName('Walking staff'),hat=rig.getObjectByName('Hat');
 // Leave the boots at ground level and the head near its original size.
 // The sprite's shorter leg and torso proportions would put the eyes at 1.18 m.
 rig.scale.set(rig.scale.x*1.12,.038,rig.scale.z*1.12);
 waist.scale.y=1.075;head.scale.set(.91,.8,.91);
 const rise=eyeLevel/rig.scale.y-waist.position.y-
   waist.scale.y*(head.position.y+eyes.position.y*head.scale.y);
 rig.getObjectByName('Leather boots').scale.y=1+rise/15;
 if(staff)staff.scale.y=(rise+15+6*waist.scale.y)/23;
 if(hat)hat.scale.set(1.009,1.003,1.009);
 const rest=a.person===1?-.8:.4;
 rig.rotation.y=rest;
 const adjust=c?footing(rig,a,c,rest):null;
 const plant=staff&&adjust?plantStaff(rig,staff,waist):null;
 const tool=a.zone===0&&a.person===2?ferryKeeper(a,waist,head,c,material):
   a.zone===1&&a.person===2?fishingNet(a,waist,head,c,material):
   a.zone===2&&a.person===1?pineVet(a,waist,head,c,material):
   a.zone===2&&a.person===2?woodcutter(a,waist,head,c):
   a.zone===3&&a.person===0?cliffGuide(a,waist,head,c,material):
   a.zone===4&&a.person===1?lakeResearcher(a,waist,head,c):
   a.zone===5&&a.person===2?snowHost(a,waist,head,c,material):
   a.zone===6&&a.person===0?mapleGuide(a,waist,head,c,material):
   a.zone===7&&a.person===1?fenKeeper(a,waist,head,c):null;
 let speech=null;
 function animate(now,dt,yaw,d,talking,line,wind){
   if(!talking)speech=null;
   else speech??=now;
   const t=now+a.look*4.73,clock=t%(12+3*a.person);
   const gaze=adjust?.(now,dt,yaw,d,talking);
   const attention=gaze?.look??1-smooth(36,108,d),work=clock<3&&d>48&&!talking;
   const voice=talking?(line?.age??now-speech):0;
   const emphasis=line?.activity??(talking?1:0),gesturing=talking&&emphasis>.001;
   const frame=gesturing?(voice*(8.05+.953*a.person))%24:work?36+clock*20/3:24+t*4%12;
   if(!adjust)turn(rig,d<108?yaw:rest,dt);
   sample(gesturing?'talk':work?'work':'idle',now,()=>{
     pose(frame);
     waist.position.y=15+rise+.29*sin(t*1.95)+.043*sin(t*3.9);
     const glance=clamp(angle((gaze?.where??yaw)-rig.rotation.y),-.637,.637);
     const nod=talking ? .048*sin(voice*5.2)*sin(voice*2.4)*emphasis : 0;
     head.rotation.y=mix(head.rotation.y,glance-waist.rotation.y+.023*sin(t*2.11),attention);
     head.rotation.x=mix(head.rotation.x,-waist.rotation.x+.012*sin(t*2.4)+nod,attention);
     tool?.pose(now,dt,d,talking,line)
   });
   plant?.();
   tool?.rig(now,dt,d,talking,wind);
   blink(eyes,t,3.53+a.person*.39);
   const syllable=.5-.5*cos(voice*22+.42*sin(voice*11));
   mouth.scale.y=.33+.54*(line?.mouth??syllable)*emphasis
 }
 return {rig,animate}
}

export function guide(){
 const h=companion(),{rig,head,eyes,pelvis}=h,sample=transition(rig);
 rig.scale.set(.036,.038,.036);
 head.scale.set(.91,.87,.91);
 const rise=eyeLevel/rig.scale.y-head.position.y-eyes.position.y*head.scale.y;
 function animate(now,dt,yaw,b){
   const row=b.moving?5:b.kneel?15:b.point?10:0;
   const phase=b.moving?b.stride*8/PI%16:row?(b.kneel||b.point)*15:now*16/3%16;
   turn(rig,yaw,dt);
   sample(row,now,()=>{
     pose(h,row,phase);
     // Raise the hips while keeping each ankle on its original walking path.
     const low=b.kneel||0,offset=rise*(1-low);
     pelvis.position.y+=offset;
     for(const leg of h.legs){
       const {s,shoe,thigh,shin}=leg;
       shoe.position.y-=offset;
       // Fit each planted ankle to the visible voxel step below its boot.
       const sole=shoe.position.clone().add(pelvis.position).multiply(rig.scale)
         .applyQuaternion(rig.quaternion).add(rig.position);
       const crossing=deck(sole.x,sole.z)||steps.some(p=>(p.x-sole.x)**2+(p.z-sole.z)**2<p.r**2);
       const y=crossing?floorY(sole.x,sole.z):height(sole.x,sole.z);
       const lift=clamp(y-rig.position.y,-.12,.12);
       leg.lift=damp(leg.lift??lift,lift,23,dt);
       shoe.position.y+=leg.lift/rig.scale.y;
       reach(thigh,shin,V(s*4.38,14.35,.35*s),shoe.position,
         V(s*.16,low*(s<0?-1.96:.74),1),6.15+offset*.53,5.55+offset*.47,6.1,5.35)
     }
   });
   blink(eyes,now,3.71)
 }
 return {rig,animate}
}
