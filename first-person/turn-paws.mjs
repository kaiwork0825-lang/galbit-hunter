// The animal watches first. Its shoulders can turn only as quickly as
// the pads are rearranged. A diagonal pair bears weight at all times.
import {abs,angle,clamp,PI,sin,cos,smooth,min} from './land.mjs';

export function stepAround(d,want,dt){
 const bear=d.kind==='bear',offset=angle(want-d.yaw);
 let q=d.pivot;
 if(!q||q.phase>=1){
   if(abs(offset)<.101||dt<=0){d.pivot=null;return}
   const stride=offset/Math.ceil(abs(offset)/(bear?.655:.704));
   const reach=min(1,abs(stride)/.59);
   const mass=(d.a.scale||1)-1;
   const length=(bear?.352+.186*mass:.263+.118*mass)*(.715+.285*reach);
   // Preserve cadence across frame boundaries without advancing the
   // first airborne paw by two frames on the instant of toe-off.
   q=d.pivot={start:d.yaw,span:stride,phase:0,reach,time:0,
     duration:length-min(q?.extra||0,length*.112)}
 }
 q.prev=q.phase;
 q.time+=dt;
 q.extra=Math.max(0,q.time-q.duration);
 q.phase=clamp(q.time/q.duration);
 d.yaw=q.start+q.span*(.74*q.phase+.26*smooth(0,1,q.phase));
 q.angle=q.span*Math.sin(q.phase*PI);
 // The opposite forefoot and hip settle a fraction of a beat later.
 for(const part of [0,1]){
   const first=.5*part,done=first+.473;
   const t=clamp((q.phase-first)/.473);
   const arc=sin(PI*t),s=clamp((t-.182)/.636),u=s*s*(3-2*s);
   const yaw=q.start+q.span*u,turn=yaw-d.yaw;
   const pair=q[part]??={};
   pair.yaw=yaw;pair.t=u;pair.arc=arc;pair.turn=turn;
   pair.land=q.prev<done&&q.phase>=done&&q.reach>.284&&dt<.15;
   pair.x=sin(yaw);pair.z=cos(yaw);pair.u=sin(turn);pair.v=cos(turn);
 }
}

export function pivotChest(d,body,head){
 const q=d.pivot;
 if(!q)return;
 const shift=sin(q.phase*PI*2)*q.reach;
 body.position.y+=.456*shift*shift;
 body.rotation.y+=.138*q.angle;
 body.rotation.z-=.032*shift*Math.sign(q.span);
 head.rotation.y-=.09*q.angle;
 head.rotation.z+=.027*shift*Math.sign(q.span)
}

export function turnTracks(d,animals,at){
 const q=d.pivot;
 if(!q)return;
 for(const {mesh,pad} of d.feet){
   if(!mesh.userData.setDown)continue;
   mesh.userData.setDown=false;
   at.copy(pad).applyMatrix4(mesh.matrixWorld);
   const {x,z}=at,right=mesh.parent.parent.position.x<0;
   const yaw=d.yaw+mesh.userData.toeTurn;
   const speed=(d.kind==='bear'?1.51:1.11)*q.reach;
   const soil=animals.onPlant?.(d.a,x,z,yaw,right,speed);
   animals.onPaw?.(d.kind,x,z,speed,d.length,soil)
 }
}
