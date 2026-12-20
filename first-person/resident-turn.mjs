import {angle,abs,clamp,sin,PI,smooth,damp,max,min,floorY} from './land.mjs';
import {T,V} from '../art/hunter/voxel.mjs';
import {inSight} from './field-names.mjs';

// The ferrule steps with the boot on the staff side. Aim the shaft from
// that point through the animated palm, even while the shoulders breathe.
export function plantStaff(rig,staff,waist){
 const cane=new T.Object3D();
 cane.name='Staff pivot';
 rig.add(cane);cane.add(staff);
 const shoe=rig.getObjectByName('Right sole');
 const hand=waist.children.filter(o=>o.name==='Palm')[1];
 const up=V(0,1,0),foot=V(),tip=V(),origin=V(8,0,12);
 return ()=>{
   // A resident who takes both hands off the staff can prop it to one side.
   if(abs(staff.rotation.z)>.002){
     cane.position.set(0,0,0);
     cane.quaternion.identity();
     return
   }
   foot.copy(origin).applyAxisAngle(up,shoe.rotation.y);
   foot.y=1.65*shoe.position.y;
   tip.copy(hand.position).multiply(waist.scale).applyQuaternion(waist.quaternion).add(waist.position);
   cane.quaternion.setFromUnitVectors(up,tip.sub(foot).normalize());
   cane.position.copy(foot).sub(tip.copy(origin).applyQuaternion(cane.quaternion))
 }
}

// The body and the boots have different clocks. Keep one sole planted
// on every turn, including a reversal halfway through the current step.
export function footing(rig,a,c,rest){
 const boots=rig.getObjectByName('Leather boots');
 const feet=[-1,1].map(side=>({
    side,yaw:rest,node:boots.getObjectByName(side<0?'Left sole':'Right sole')
 }));
 const walkSpeed=.194+(a.look*13%7)*.009;
 const patience=.126+(a.look*19%11)*.024;
 const distance=68+(a.look*29%8)*3;
 const x=a.x/8,z=a.y/8;
 let active,look=0,wait=0,where=rest,last,checking=0,clear=false,engaged=false,angleWanted=rest;
 const eye={x:0,y:0,z:0};
 function sight(time,dt,yaw,d,talk){
   // A glance comes before a turn. People at work can see the trail
   // in front of them. Behind them, a nearby walker has to be audible.
   const h=c.hero;
   const within=d<distance+(clear?6:0);
   const approaching=abs(angle(yaw-rest))<1.69||engaged||d<(h.running?48:h.sneak?19:32);
   if(!within||!approaching){clear=false;checking=0}
   else if(time>=checking||time<last||talk){
      eye.x=h.x/8;eye.z=h.y/8;
      eye.y=floorY(eye.x,eye.z)+(h.sneak?1.08:1.6);
      clear=inSight(eye,x,rig.position.y,z,d/8);
      checking=time+.089+.013*(a.look%5)
   }
   last=time;
   if(clear)wait=min(2,wait+dt);
   else wait=max(0,wait-3*dt);
   const noticed=clear&&wait>=patience;
   if(talk||noticed){
      where+=angle(yaw-where);
      engaged=true
   }else if(!clear)engaged=false;
   const attention=talk?1:noticed?1-smooth(31,distance+7,d):0;
   look=damp(look,attention,talk?17:attention>look?8.21:3.62,dt);
   // A resident standing just outside the conversation range turns the
   // head. Only a close visitor calls for a change of stance.
   if(talk||noticed&&d<50&&look>.58)angleWanted=where;
   else if(!talk&&(!noticed||d>59)&&look<.25)angleWanted=rest;
   return {look,where}
 }
 function advance(dt,talk){
   const center=feet[0].yaw+angle(feet[1].yaw-feet[0].yaw)*.5;
   const drift=angle(angleWanted-center);
   if(!active){
     // Around the +/- PI seam the feet must agree on a direction.
     const delta=feet.map(f=>drift+angle(center-f.yaw));
     const wide=abs(angle(feet[0].yaw-feet[1].yaw))>.29;
     if(abs(drift)>(talk?.194:.41)||wide){
       const open=abs(abs(delta[1])-abs(delta[0]))<.11;
       const i=open?(drift>0?1:0):abs(delta[0])>abs(delta[1])?0:1;
       const foot=feet[i],back=feet[1-i];
       const deltaT=angle(foot.yaw-back.yaw);
       const span=clamp(deltaT+delta[i],-.712,.712)-deltaT;
       if(abs(span)>.082){
         active={foot,from:foot.yaw,span,elapsed:0,duration:(talk?.144:walkSpeed)*(.771+.259*abs(span))}
       }
     }
   }
   let lift=0;
   if(active){
     const u=active.elapsed=min(1,active.elapsed+dt/active.duration);
     active.foot.yaw=active.from+active.span*smooth(0,1,u);
     lift=sin(PI*u)**2;
     if(u===1)active=null
   }
   const lead=clamp(drift,-.224,.224);
   const goal=feet[0].yaw+angle(feet[1].yaw-feet[0].yaw)*.5+lead;
   rig.rotation.y+=angle(goal-rig.rotation.y)*(1-Math.exp(-(talk?13:8.8)*dt));
   for(const foot of feet){
      const h=active?.foot===foot?lift:0;
      const m=foot.node;
      m.rotation.y=angle(foot.yaw-rig.rotation.y);
      m.rotation.x=.044*h;
      m.position.y=1.132*h;
      m.position.x=foot.side*.281*h;
      m.position.z=.218*h
   }
 }
 return (now,dt,yaw,d,talk)=>{
    if(d>500||last!==undefined&&(now<last||now-last>3)){
      for(const foot of feet)foot.yaw=rest;
      where=angleWanted=rig.rotation.y=rest;
      wait=look=checking=0;active=null;clear=engaged=false
    }
    const signal=sight(now,dt,yaw,d,talk);
    const n=min(48,max(1,Math.ceil(dt/.029)));
    for(let i=0;i<n;i++)advance(dt/n,talk);
    if(__DEBUG__)rig.userData.attention={...signal,clear,wait,yaw,turning:!!active};
    return signal
 }
}
