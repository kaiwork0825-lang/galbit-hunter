import {mend} from './loose-thread.mjs';
import {turnCoat} from './lost-grip.mjs';
import {V} from '../../art/hunter/voxel.mjs';
import {hunter} from '../../art/hunter/model.mjs';
import {companion,pose} from '../../art/hunter/doyun.mjs';
import {hand} from '../../art/hunter/motion.mjs';
import {angle,atan2,hypot,abs,sin,cos,mix,smooth,max,height} from '../land.mjs';

// The same clearing, tussock and two glints seen in the opening, viewed
// from the red scarf. Resolve the palm against a point on the live coat.
export function oldShoulder(root,home){
 const self=companion(),man=hunter(),{x,y,z,guest}=home;
 const shadow=root.userData.burst,eyeLight=V(shadow.x+.091,shadow.base+.837,shadow.z+.295);
 const face=V(),aim=V(),left=V(),coat=V(),ndc=V(),player=V();
 mend(self);root.add(self.rig,man.rig);
 man.rig.name='그날 도윤 앞의 사냥꾼';
 self.rig.name='도윤의 두 팔';
 man.rig.scale.set(.036,.038,.036);
 self.rig.scale.set(.036,.038,.036);
 const covered=[...self.torso.children,...self.pelvis.children].filter(o=>o.visible);
 let reverse;
 self.head.visible=false;self.whistle.visible=false;
 // Keep the actual sleeves and mitts. The chest and scarf are behind the lens.
 const limbs=[...self.palms,...self.legs.flatMap(l=>[l.sleeve,l.cuff])];
 for(const item of self.torso.children)if(!limbs.includes(item))item.visible=false;
 for(const child of self.pelvis.children)if(child!==self.torso)child.visible=false;
 const startX=x+1.522,startZ=z-1.008;
 const ground=max(.04,height(startX,startZ));
 const spin=atan2(guest.x-startX,guest.z-startZ);
 const from=V(guest.x+.231,guest.y,guest.z-.346);
 const finish=V(startX+.967,0,startZ+.573);
 const axis=V(startX-from.x,0,startZ-from.z).normalize();
 const hit=V(),actual=V(),facing=V();
 function render(w,eye,t){
   const v=w.ownAt==null?-1:w.other;
   if(v>=0&&!reverse){
     man.rig.visible=false;
     for(const child of covered)child.visible=true;
     reverse=turnCoat(root,self,man,spin)
   }
   const u=v>=0?.523*smooth(.119,1.197,v)+.326*smooth(1.113,2.351,v)+.614*smooth(2.117,3.364,v):w.stepped<0?-1:w.age-w.stepped;
   const forward=smooth(.025,.632,u),impact=smooth(.582,1.117,u);
   const fall=smooth(.57,1.462,u),hold=smooth(.107,.591,u)*smooth(1.112,.745,u);
   const shift=sin(fall*Math.PI),alert=smooth(.148,.569,u);
   const now=t*.75;
   const dx=mix(startX,finish.x,fall),dz=mix(startZ,finish.z,fall);
   const groundTo=max(.048,height(finish.x,finish.z));
   man.rig.position.set(dx,mix(ground,groundTo,fall)-.131*fall,dz);
   man.rig.rotation.set(-.173*fall,spin+.324*impact,-.181*fall,'YXZ');
   man.pose(now,shift*.839,0,.61,fall*.79);
   man.head.rotation.y+=.208-.342*alert+.279*fall;
   man.head.rotation.x+=.236*smooth(1.1,0,w.age)-.193*impact;
   man.rig.updateMatrixWorld(true);
   man.head.localToWorld(face.set(.24,3.41,2.39));
   man.torso.localToWorld(coat.set(7.53,28.73,5.14));
   player.set(from.x,from.y,from.z).addScaledVector(axis,1.792*forward+.577*impact);
   player.y=mix(guest.y,max(.027,height(player.x,player.z)),forward);
   const yaw=atan2(face.x-player.x,face.z-player.z);
   const bend=sin(forward*Math.PI);
   const rise=.072*forward+.116*bend-.173*impact;
   self.rig.position.set(player.x,player.y+rise,player.z);
   self.rig.rotation.y=yaw;
   pose(self,0,3.46*t%16);
   self.rig.updateMatrixWorld(true);
   self.rig.worldToLocal(hit.copy(coat));
   // Limit extension to the two real sleeve lengths at either end.
   const joint=V(-9,27,0);
   const goal=V(-10.173,14.94,8.212).lerp(hit,hold);
   goal.sub(joint).clampLength(0,16.56).add(joint);
   hand(self,0,goal);
   self.palms[0].rotation.set(.13-.31*hold,-.266*hold,-.231*hold);
   hand(self,1,left.set(11.31+1.77*impact,14.74+7.38*alert,5.17+7.52*forward));
   self.rig.updateMatrixWorld(true);
   // Let the shoulders follow the wrist while the rear foot is planted.
   // The cuff can reach the seam without the camera entering the coat.
   const weight=smooth(.419,.586,u)*smooth(.979,.793,u);
   self.palms[0].getWorldPosition(actual);
   actual.subVectors(coat,actual).clampLength(0,.248);
   self.rig.position.addScaledVector(actual,weight);self.rig.updateMatrixWorld(true);
   if(reverse){
     const glance=smooth(1.78,2.483,v);
     self.rig.visible=v<3.196;
     self.eyes.scale.y=1-.953*smooth(1.726,1.791,v)*smooth(1.898,1.799,v);
     self.head.rotation.x+=.222*smooth(.226,1.234,v)-.391*glance;
     self.head.rotation.y+=glance*.71;
     self.torso.rotation.y+=glance*.38;
     self.rig.updateMatrixWorld(true);
     reverse(w,eye,v);return
   }
   eye.position.copy(player).addScaledVector(axis,-.206*forward);eye.position.y+=1.547+.009*sin(t*3.18);
   eye.position.x+=.106*sin(yaw);eye.position.z+=.106*cos(yaw);
   const sight=u>=0?w.turn:smooth(.023,.982,w.turn);
   aim.copy(face);aim.y-=.194;
   aim.lerp(coat,.565*forward);
   aim.sub(eye.position);facing.subVectors(eyeLight,eye.position);
   const angleA=atan2(aim.x,aim.z);
   const ry=angleA+angle(atan2(facing.x,facing.z)-angleA)*sight;
   const rx=mix(atan2(aim.y,hypot(aim.x,aim.z)),atan2(facing.y,hypot(facing.x,facing.z)),sight);
   aim.set(sin(ry)*cos(rx),sin(rx),cos(ry)*cos(rx)).add(eye.position);
   eye.lookAt(aim);
   eye.rotateZ(-.031*sight-.118*impact+.014*sin(t*2.42));
   eye.fov=53.4-16.491*sight+17.348*forward;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   ndc.copy(eyeLight).project(eye);
   w.bank=eyeLight;
   w.focus=w.turn>.645&&abs(ndc.x)<.214&&abs(ndc.y)<.37&&ndc.z>0&&ndc.z<1;
   if(__DEBUG__){
     const palm=self.palms[0].getWorldPosition(V());
     w.geometry={gap:palm.distanceTo(coat),palm:palm.project(eye).toArray(),
       mark:ndc.toArray(),face:face.clone().project(eye).toArray()}
   }
 }
 return render
}
