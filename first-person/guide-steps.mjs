import {V} from '../art/hunter/voxel.mjs';
import {hand} from '../art/hunter/motion.mjs';
import {reach} from '../art/hunter/model.mjs';
import {abs,clamp,cos,damp,deck,floorY,footing,height,hypot,max,min,mix,PI,sin,smooth,steps,wet} from './land.mjs';

// Follow the same leading boot through heel strike, stance and toe off.
// The planted foot is fixed in field coordinates even when the shoulders
// rotate to look at the other hunter.
export function guideSteps(h,c,view){
 const {rig,legs,pelvis,head,torso}=h;
 const elbow=V(),at=V(),home=V(),hip=V(),pole=V();
 let current,beat=-1;
 function gait(b,dt,offset){
   if(b.history)return;
   if(current!==b){
     for(const f of legs){f.plant=null;delete f.lift}
     current=b;beat=-1
   }
   const cycle=b.stride,yaw=rig.rotation.y,low=b.kneel||0;
   const dx=sin(yaw),dz=cos(yaw),walk=b.moving,fast=smooth(3.18,5.31,b.speed);
   const last=Math.floor(cycle/PI-.5);
   const contact=walk&&dt>0&&dt<.317&&last>beat;
   beat=last;
   for(const f of legs){
     const {s,shoe,thigh,shin}=f,stance=walk&&cos(cycle)*s<=0;
     const lift=walk?max(0,cos(cycle)*s):0;
     const x=(pelvis.position.x+shoe.position.x)*rig.scale.x;
     let z=(shoe.position.z+pelvis.position.z)*rig.scale.z;
     if(walk){
       const stride=.245+.153*smooth(0,2.91,b.speed)+.084*fast;
       z=stride*s*sin(cycle)+.017*s;
       shoe.rotation.x+=.235*fast*lift;
       shoe.position.y+=lift*fast*1.58
     }
     let u=rig.position.x+x*dz+z*dx,w=rig.position.z+z*dz-x*dx;
     if(!stance)f.plant=null;
     else{
       f.plant??={x:u,z:w};
       const drift=hypot(u-f.plant.x,w-f.plant.z);
       const fix=1-smooth(.139,.316,drift);
       u=mix(u,f.plant.x,fix);w=mix(w,f.plant.z,fix)
     }
     if(walk){
       const U=u-rig.position.x,W=w-rig.position.z;
       shoe.position.x=(U*dz-W*dx)/rig.scale.x-pelvis.position.x;
       shoe.position.z=(U*dx+W*dz)/rig.scale.z-pelvis.position.z
     }
     const crossing=deck(u,w)||steps.some(p=>(p.x-u)**2+(p.z-w)**2<p.r**2);
     const base=crossing?floorY(u,w):height(u,w);
     const pad=clamp(base-rig.position.y,-.13,.13);
     f.lift=damp(f.lift??pad,pad,walk?34:23,dt);
     shoe.position.y+=f.lift/rig.scale.y-offset;
     reach(thigh,shin,hip.set(s*4.38,14.35,.35*s),shoe.position,
       pole.set(s*.16,low*(s<0?-1.96:.74),1),6.15+offset*.53,5.55+offset*.47,6.1,5.35);
     if(contact&&s===(last%2===0?1:-1)){
       const surface=footing(u,w,wet(u,w),c.weather.wet);
       MarshAudio.companion(surface,u,w,b.speed);
       if(surface==='water')view.guideWade(u,w,min(.781,.198+.135*b.speed))
     }
   }
 }
 function signal(b,dt){
   const age=4.6-b.time;
   if(!b.call)return;
   const lift=smooth(.057,.429,age)*smooth(1.65,1.214,age);
   if(age>=.423&&dt>0&&!b.blowing){
     b.blowing=true;
     if(age<.748)MarshAudio.companion('call',b.x/8,b.y/8,0)
   }
   if(!lift)return;
   // The mouth and gloved hand share head movement, including a crouch.
   // On the way back the arm can point at the shore or resume swinging.
   head.rotation.y*=1-.871*lift;
   const breath=age-.421;
   const accent=sin(PI*clamp(breath/.284))+.672*sin(PI*clamp((breath-.37)/.404));
   head.rotation.x+=(.063-.041*accent)*lift;
   head.rotation.z+=.074*lift;
   const palm=h.palms[0];
   elbow.copy(palm.position).applyQuaternion(torso.quaternion).add(torso.position).add(pelvis.position);
   at.set(-.417,.37,8.58).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
   home.set(1.373,1.697,-4.312);
   at.sub(home).applyQuaternion(torso.quaternion).add(torso.position).add(pelvis.position);
   elbow.lerp(at,lift);elbow.x-=1.57*sin(lift*PI);
   hand(h,0,elbow);
   palm.rotation.set(.143-.101*lift,.114*lift,-.082-.112*lift);
   h.whistle.visible=true;h.finger.visible=false
 }
 return {gait,signal}
}
