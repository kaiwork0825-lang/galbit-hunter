import {stitches} from './loose-thread.mjs';
import {V} from '../../art/hunter/voxel.mjs';
import {hand} from '../../art/hunter/motion.mjs';
import {sin,cos,smooth,mix,PI} from '../land.mjs';
import {sleeve} from '../winter-memory/warm-hand.mjs';

// Both angles share the same spine, elbow and approach. For the reverse
// angle the hunter's left hand reaches across the outside of Doyun's cuff.
export function turnCoat(root,him,man,spin){
 const me=sleeve(root,-1);
 me.rig.visible=true;me.rig.name='놓친 소매';
 const yarn=stitches(him,me);
 const axis=V(sin(spin),0,cos(spin)),side=V(cos(spin),0,-sin(spin));
 const palm=V(),face=V(),aim=V(),mine=V(),pivot=V(),target=V(),point=V();
 const {pelvis,rig}=me;
 return function reverse(w,eye,t){
   const rush=smooth(.254,1.284,t),slide=smooth(1.646,2.547,t);
   const drop=smooth(1.928,3.485,t),lift=smooth(2.907,3.752,t);
   const grab=smooth(.843,1.337,t)*smooth(2.473,1.931,t);
   const stop=sin(PI*drop),recoil=sin(PI*lift);
   const sink=.742*drop+.061*recoil;
   rig.position.copy(man.rig.position);
   rig.position.y-=sink;
   // We brace the left shoulder under the eye before reaching out.
   // The lens should never have to travel behind the top of the arm.
   const brace=smooth(.427,1.069,t)*smooth(2.879,2.094,t);
   const shoulderSlide=.214*brace;
   rig.position.addScaledVector(axis,-shoulderSlide);
   rig.position.y-=.029*brace;
   rig.rotation.y=spin+.138*drop;
   pelvis.position.y=.38;
   rig.updateMatrixWorld(true);
   me.torso.localToWorld(pivot.set(9,27,0));
   him.palms[0].getWorldPosition(palm);
   him.head.localToWorld(face.set(.21,3.18,2.52));
   him.legs[0].cuff.getWorldPosition(target);
   target.lerp(palm,.437+.438*slide);
   target.addScaledVector(side,.113+.027*slide).addScaledVector(axis,-.086);
   target.y+=.123;
   const stretch=smooth(.271,1.524,t)*smooth(5.791,3.78,t);
   point.copy(pivot).addScaledVector(axis,.199+.367*stretch);
   point.addScaledVector(side,-.101*stretch+.101*stop+.219*smooth(.376,.838,t)*smooth(1.998,1.354,t));
   point.y+=mix(-.429,.236,stretch)-.112*stop+.204*smooth(.266,.837,t)*smooth(1.525,1.133,t);
   const look=smooth(3.337,4.653,t),turn=smooth(4.052,5.629,t),calm=smooth(5.815,7.419,t);
   point.lerp(mine.copy(pivot).addScaledVector(axis,.416).addScaledVector(side,-.163-.087*turn+.042*calm),look);
   point.y+=.284*look-.046*calm+.013*sin(t*4.72)*look;
   const part=smooth(1.947,2.355,t)*smooth(3.187,2.571,t);
   point.lerp(target,grab);
   point.addScaledVector(side,.248*part).addScaledVector(axis,-.127*part);
   point.sub(pivot).clampLength(0,.59).add(pivot);
   hand(me,me.index,rig.worldToLocal(mine.copy(point)));
   me.palm.rotation.set(.085-.447*stretch+.614*grab-.666*look-.363*turn+.123*calm,.327*stretch+.132*look+.037*turn-.923*grab,-.263+.654*grab+.081*drop-.167*look+.576*turn-.094*calm);
   me.squeeze(1.05*smooth(.531,1.164,t)+1.122*smooth(1.155,1.544,t)+2.187*smooth(1.773,2.557,t));
   rig.updateMatrixWorld(true);
   yarn(t);
   eye.position.copy(rig.position).addScaledVector(axis,shoulderSlide+.185*brace-.132-.233*rush+.267*drop);
   eye.position.y+=.029*brace;
   // Turn toward the wool as the weight transfers. Follow it back
   // to the glove after the last loop comes free.
   const thread=smooth(1.237,2.179,t)*smooth(3.051,2.466,t);
   eye.position.addScaledVector(axis,.069*thread);
   eye.position.addScaledVector(side,.073*thread);
   eye.position.y+=1.526+.012*sin(t*3.63)-.081*stop-.036*lift;
   eye.position.addScaledVector(side,-.127*rush+.164*drop);
   aim.copy(face);aim.y-=.233;
   aim.lerp(palm,.516*rush);
   aim.lerp(point,.133*grab+.324*slide+.458*drop);
   aim.y-=.044*drop+.017*thread;
   aim.lerp(point,.311*thread);
   aim.lerp(point,look*.797);
   eye.lookAt(aim);
   eye.rotateZ(.038*rush-.214*stop-.079*drop-.043*recoil);
   eye.fov=52.3+14.41*rush+4.02*stop-12.139*thread-4.48*lift-18.433*look+2.08*turn;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   if(__DEBUG__){
     me.palm.getWorldPosition(mine);
     w.reverse=[grab,mine.distanceTo(target),mine.distanceTo(pivot),mine.distanceTo(palm),
       ...mine.clone().project(eye).toArray(),...palm.clone().project(eye).toArray()]
   }
 }
}
