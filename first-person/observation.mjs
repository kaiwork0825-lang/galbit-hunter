import {lakeVisit,panAcross} from './silver-lake/still-water.mjs';
import {signalHand} from './old-camp.mjs';
import {signalTime,heldOpen,handUp} from './canyon-call.mjs';
import {shoalInput,shoalCamera} from './shoal-family.mjs';
import {fallsBook,printHands,besideTheFlag} from './inside-cover.mjs';
import {eastBank,perchCamera} from './waterside-gift.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {sin,mix,smooth} from './land.mjs';
import {waterWatch,watchBank,shore} from './watch-bank.mjs';
import {watchCat} from './watch-cat.mjs';
import {watchGlass} from './watch-glass.mjs';

// Keep StoryWatch in charge of time windows, quest flags, replay and
// input. Only the optical projection and journal layout live here.
export function observation(view,c){
 c.watchOverlay=watchGlass;c.northBank=lakeVisit;
 c.watchInput={
   key:(m,k)=>fallsBook.key(m,k)||shoalInput.key(m,k)||eastBank.key(m,k),
   press:(m,b)=>fallsBook.press(m,b)||shoalInput.press(m,b)||eastBank.press(m,b),
   tick(m){fallsBook.tick(m);eastBank.tick(m);shoalInput.tick(m)}
 };
 let hands;
 function overlay(){
   if(session?.leaf)(hands??=printHands(view,c))(session)
 }
 const eye=view.eye,at=V(),origin=V();
 let session,bank,cat,listener,perch,shoal;
 function close(){
   if(!session)return;
   shoal?.release();
   view.scene.remove(bank.root);
   bank.root.traverse(o=>o.geometry?.dispose());
   session=bank=cat=listener=perch=shoal=undefined
 }
 function prepare(){
   const m=c.tale.modal;
   if(session&&session!==m)close();
   if(!m||!waterWatch(m.film))return false;
   if(!session){
     session=m;
     bank=watchBank(view,m);
     cat=watchCat(view,c,m,bank);
     perch=perchCamera(view,c,m,bank);
     shoal=shoalCamera(view,c,m,bank);
     // Replaying a memory at a distant camp still hears its own shore.
     if(m.replay){
       const zone=m.film==='falls'?3:4;
       const site=Storyline.chapters[zone].steps.find(n=>n.film===m.film);
       const {x,y}=c.tale.mark(site,zone);
       listener=Object.create(c);
       listener.hero={...c.hero,x,y,moving:false,running:false}
     }
   }
   return true
 }
 function frame(t){
   const m=session,{root,stamp,place}=bank;
   const pose=cat.update(t),{since,rest}=pose;
   const settle=smooth(0,1.1,m.time);
   const follow=smooth(.72,2.739,since);
   const note=m.step===2?smooth(0,.65,m.age):0;
   const w=1-follow;
   const hold=.008*sin(m.time*1.926)+.003*sin(m.time*4.26);
   const x=stamp.position.x,z=stamp.position.z;
   const aimX=mix(.083+.542*rest-.193*smooth(2.76,3.77,m.time)+.066*smooth(.43,1.15,since),x,follow);
   const aimY=mix(.677+.041*settle-.309*smooth(2.69,3.9,m.time)+.147*smooth(.27,.83,since),shore,follow);
   const aimZ=mix(.022,z,follow);
   // After the first drink the animal lifts its head every few seconds.
   // Keep the ear inside both eyepieces for a patient observer. Hand the
   // lens back to the print as soon as the tiger starts to turn away.
   const raised=Math.max(smooth(.62,1.24,signalTime(m)),smooth(4.17,5.175,m.time));
   const lift=.367*raised*(1-pose.bend)*smooth(.838,0,since);
   const shift=.217*note;
   at.set(aimX+hold+shift,aimY+hold*w+lift,aimZ).applyMatrix4(root.matrixWorld);
   origin.set(aimX+.081*w+.147*follow+shift,1.185+1.247*follow+hold,4.764-3.221*follow).applyMatrix4(root.matrixWorld);
   eye.position.copy(origin);eye.lookAt(at);
   eye.fov=mix(34.4-5.29*settle,16.64,follow)+note*3.77;
   if(!m.kitPlay)perch?.(t);
   shoal?.frame(t);
   if(m.leaf)besideTheFlag(c,m,eye,root,at);
   if(m.film==="lakeA")panAcross(view,bank,m,origin,at,t,pose);
   const lowered=heldOpen(signalTime(m));
   if(lowered>0){
     if(!bank.call)bank.call=signalHand(view.material,root);
     eye.fov=mix(eye.fov,49,lowered)
   }
   eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
   if(bank.call)handUp(m,bank,eye);
   cat.aim(eye,pose);
   m.observation.place=place
 }
 return {prepare,frame,overlay,get listener(){return listener}}
}
