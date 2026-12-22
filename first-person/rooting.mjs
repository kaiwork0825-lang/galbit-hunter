import {V} from '../art/hunter/voxel.mjs';
import {abs,clamp,footing,height,min,smooth,wet} from './land.mjs';

const tip=V();
const diggable=new Set(['mud','grass','leaves','pine','earth']);
const contact=[.199,.582];
const pulse=(x,a,b,c,d)=>smooth(a,b,x)*smooth(d,c,x);

function endOf(mesh){
 const g=mesh.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 const box=g.boundingBox;
 // The nose and claws are voxel meshes. Use the underside of their
 // leading edge even when the animal is juvenile or looking sideways.
 return tip.set(0,box.min.y+.31,box.max.z-.39).applyMatrix4(mesh.matrixWorld)
}
function soilAt(x,z,wetness){
 if(wet(x,z)||height(x,z)<.02)return;
 const soil=footing(x,z,false,wetness);
 if(diggable.has(soil))return soil
}

// A boar levers its snout up. A badger takes two strokes, pulling the
// soil under its chest with alternating claws. These motions never move
// the underlying path or the impact volume of an animal on the run.
export function dig(d,now,dt,begin,can,wetness,emit){
 let m=d.dig;
 if(begin&&can){
   const head=d.mouth.parent;
   m=d.dig={head,y:m?.y??head.position.y,body:head.parent,start:now,fade:Infinity,beat:0}
 }
 if(!m)return;
 const {head,body}=m,age=now-m.start;
 head.position.y=m.y;
 if(dt>.266||d.dead||age>1.144||age<0){d.dig=null;return}
 if(!can&&m.fade===Infinity)m.fade=age;
 const fade=smooth(.237,0,age-m.fade);
 if(!fade){d.dig=null;return}
 const amount=pulse(age,0,.188,.692,1.143)*fade;
 const boar=d.kind==='boar';
 const load=pulse(age,.024,.165,.222,.344)-.85*pulse(age,.366,.53,.622,.823);
 const lift=pulse(age,.23,.339,.362,.507)+.79*pulse(age,.625,.796,.832,1.08);
 body.position.y-=amount*(boar?.76:.34);
 body.rotation.x+=amount*(boar?.043:.073);
 head.rotation.y+=amount*load*(boar?.206:.104);
 head.rotation.z-=amount*load*(boar?.138:.079);
 body.updateMatrixWorld(true);
 const {k,mouth}=d;
 function clearance(){
   const p=endOf(mouth);
   return (p.y-height(p.x,p.z))/k
 }
 // A short nod takes up the last centimetres. On high
 // banks let the animal sniff instead of stretching to a different tier.
 const gap=clearance(),goal=boar?.12+lift*2.68:.89+lift*.97;
 if(abs(gap)<(boar?7.4:6.83)){
   head.rotation.x+=amount*clamp((gap-goal)/(boar?10:13.8),-.185,.319);
   head.updateMatrixWorld(true);
   head.position.y-=amount*clamp(clearance()-goal,boar?-2.78:-1.54,2.127);
   head.updateMatrixWorld(true);
   if(boar){
     // A sideways sweep can put the snout on the next block after
     // the head has turned. Share that last rise with the shoulders.
     // Only the torso moves, so the planted hooves keep their purchase.
     body.position.y+=clamp(goal-clearance(),-1.31,3.13)*amount;
     body.updateMatrixWorld(true)
   }
 }
 if(!boar)for(let i=0;i<2;i++){
   const mesh=d.feet[i].mesh,foot=mesh.parent,leg=foot.parent;
   const delay=age-contact[i];
   const draw=pulse(delay,-.219,-.042,.004,.189)*fade;
   const tuck=pulse(delay,-.201,-.126,-.088,-.038)*fade;
   const recovery=pulse(delay,.079,.16,.196,.304)*fade;
   leg.rotation.x+=-.54*draw+.294*recovery;
   foot.rotation.x+=.661*draw-.316*tuck-.121*recovery;
   leg.updateMatrixWorld(true);
   const p=endOf(mesh);
   const dh=(height(p.x,p.z)-p.y)/k;
   leg.position.y+=clamp(dh,-3.64,3.64)*pulse(delay,-.158,-.047,.082,.209)*fade+1.89*tuck+.64*recovery;
   leg.updateMatrixWorld(true)
 }
 if(!dt||!can||m.fade!==Infinity||m.beat>1||age+.46*min(.085,dt)<contact[m.beat])return;
 const slot=m.beat++,p=endOf(boar?mouth:d.feet[slot].mesh),x=p.x,z=p.z,y=height(x,z);
 if(abs(p.y-y)>k*.838)return;
 const soil=soilAt(x,z,wetness);
 if(!soil)return;
 const axis=boar?head.matrixWorld.elements:d.rig.matrixWorld.elements;
 const yaw=Math.atan2(axis[8],axis[10]);
 emit?.(x,y,z,yaw,soil,d.kind,slot,k,p.y-y)
}
