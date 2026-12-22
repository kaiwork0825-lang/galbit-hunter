import {group,V,T} from '../../art/hunter/voxel.mjs';
import {beast,poseBeast} from '../reserve-fauna.mjs';
import {sin,cos,smooth,min,max,mix,clamp,PI} from '../land.mjs';
import {cub} from './cub.mjs';

const X=-1.087,Z=.382;
const bite=3.552,lift=4.096;
export function cryAt(time,start,len=.6){
 const t=(time-start)/len;
 return smooth(0,.13,t)*smooth(1,.63,t)
}
export function lostCub(parent,plan){
 const root=group(parent,'돌아온 한 마리',plan.x,0,plan.z);
 root.rotation.y=plan.bearing;
 const adult=beast('wolf'),pose=poseBeast(adult);
 adult.scale.setScalar(.031);root.add(adult);
 const pup=cub(root),head=adult.getObjectByName('Skull'),jaw=adult.getObjectByName('Jaw');
 const ears=[-1,1].map(i=>adult.getObjectByName('Ear'+i));
 const nape=V(),offset=V(),pin=V(),toe=V(),from=V(),paw=[];
 const spine=adult.getObjectByName('Spine');
 const ground=plan.floor;
 const shadeGeo=new T.CircleGeometry(1,16),shadeMat=new T.MeshBasicMaterial({
   color:0x29172a,opacity:.318,transparent:true,depthWrite:false
 });
 function pool(w,h){
   const node=new T.Mesh(shadeGeo,shadeMat);
   root.add(node);node.rotation.x=-PI/2;node.scale.set(w,h,1);return node
 }
 const aShade=pool(.531,.205),cShade=pool(.126,.166);
 adult.traverse(o=>{
   if(o.name!=='Paw')return;
   const leg=o.parent.parent;
   o.geometry.computeBoundingBox();
   const b=o.geometry.boundingBox,pad=b.getCenter(V());
   pad.y=b.min.y;paw.push({o,leg,pad,front:leg.position.z>0})
 });
 let prior=-1,previous=-1;
 const gait=1.376;
 const grasp=()=>{
   head.updateWorldMatrix(true,false);
   nape.set(0,-4.3,12.7).applyMatrix4(head.matrixWorld);
   root.worldToLocal(nape);
   return nape
 };
 const datum=ground(X,Z);
 const stats={};
 function frame(age,u,cry){
   // A rolling run loses speed over the last two paces. In the still
   // interval, leave the body facing away; only the ears turn back.
   const t=age,halt=clamp((t-1.381)/.707);
   const raw=min(t,1.381)+.707*(halt-.5*halt*halt);
   const run=raw*4.007;
   const back=smooth(.587,1.704,u);
   const step=smooth(1.033,3.153,u);
   const cheek=smooth(2.767,bite-.006,u)*(1-smooth(lift,4.89,u));
   const loop=smooth(5.14,6.42,u),early=smooth(4.514,5.281,u);
   const arc=loop*PI;
   const go=max(0,u-6.012);
   const exit=(go<.544?go*go/.544*.5:go-.272)*3.531;
   const x=-5.093+run-2.157*step-.193*sin(arc)+exit;
   const z=-.566+.073*sin(run*.64)+step*1.019+.439*loop+.047*sin(exit*2);
   const ear=smooth(1.627,2.182,t)*(1-back),shoulder=smooth(1.87,2.713,t)*(1-back);
   const yaw=PI*.5+.035*cos(run*.81)-back*PI+loop*PI+.041*sin(exit)*loop-1.219*shoulder;
   const stop=(1-halt);
   const returning=smooth(.891,1.49,u)*smooth(3.12,2.52,u);
   const moving=min(1,stop+.266*sin(PI*shoulder)+.741*returning+.293*sin(PI*back)+.393*sin(arc)+smooth(6,6.58,u));
   const distance=run+.344*smooth(1.87,2.713,t)+.494*back+step*2.157+.574*loop+exit;
   const cycle=distance/gait;
   if(exit>6.63){adult.visible=pup.root.visible=aShade.visible=cShade.visible=false;return {adult,pup,nape,x,z,stats}}
   const g=ground(x,z);
   const raise=smooth(1.537,2.349,t)*(1-smooth(1.432,2.33,u));
   const y=ground(x-.05,z);
   adult.position.set(x,y+.006,z);adult.rotation.y=yaw;
   const look=-1.316*ear+.25*sin(arc)+.205*sin(PI*step);
   head.position.set(0,6,18);
   pose(t,moving,0,.61*raise,look,cycle,.22*moving,0,0,0,0,0,'idle');
   const held=smooth(bite-.127,bite+.082,u),pick=smooth(lift,4.85,u);
   const open=smooth(3.03,3.369,u)*(1-smooth(3.439,3.657,u));
   // Follow the ground with the forequarters when reaching down.
   spine.rotation.x+=.184*cheek-.059*early;
   spine.position.y-=3.06*cheek;
   head.rotation.x+=.469*cheek-.105*early+.035*pick*sin(t*5);
   head.rotation.y+=-.285*ear-.132*cheek+.087*pick*sin(t*2.2);
   head.position.y+=.941*pick-.376*cheek;
   jaw.rotation.x=mix(jaw.rotation.x,.185+.28*open,max(held,open));
   for(const [i,ear] of ears.entries()){
     ear.rotation.y-=raise*(i?.38:.83);ear.rotation.x-=.36*cheek+.21*pick;
     ear.rotation.z+=(i?1:-1)*.111*raise*sin(t*4.72)
   }
   const settle=datum+13.571*pup.unit;
   pin.set(X,settle,Z);
   if(cheek>0){
     // Move in spine coordinates so the correction also fits a tilted
     // skull and any amount of pitch. The muzzle closes on the scruff.
     grasp();offset.copy(pin).sub(nape).multiplyScalar(cheek/.031);
     offset.applyQuaternion(adult.quaternion.clone().invert());
     offset.applyQuaternion(spine.quaternion.clone().invert());
     head.position.add(offset)
   }
   adult.updateWorldMatrix(true,true);
   const frameNo=Math.floor(cycle*2);
   for(let j=0;j<paw.length;j++){
     const {o,pad,leg,front}=paw[j];
     toe.copy(pad).applyMatrix4(o.matrixWorld);root.worldToLocal(toe);
     const foot=ground(toe.x,toe.z);
     const correction=clamp((foot+.006-toe.y)/.031,-4.46,4.46);
     leg.position.y+=max(0,correction)+min(0,correction)*(1-moving);
     if(front&&prior>=0&&t>prior&&t-prior<.31&&frameNo!==previous&&
         (frameNo%2===0)===(leg.position.x>0)){
        root.userData.track?.(toe.x,toe.z,yaw);
        MarshAudio.paw('wolf',plan.X(toe.x,toe.z),plan.Z(toe.x,toe.z),.8+3*moving,.79,'pine')
     }
   }
   prior=t;previous=frameNo;
   grasp();
   aShade.position.set(x,g+.009,z);aShade.rotation.z=PI*.5-yaw;
   const tucked=smooth(4.01,4.62,u);
   const turn=PI*.5+yaw-.221*loop;
   const sway=clamp(.14*sin(arc*2.22)+.122*sin(t*8.753)*moving+.026*sin(3.61*t),-.218,.218);
   const f=cry*(1-held);
   const stir=.73*max(cryAt(t,.89),cryAt(t,2.22))+.44*smooth(2.178,3.074,u)*(1-tucked);
   from.copy(pin);from.y+=(.012*f+.0043*sin(6*t))*(1-held);
   pup.root.position.lerpVectors(from,nape,held);
   pup.root.rotation.set(tucked*(.148*sway-.064),mix(.141+.089*sin(t*1.47),turn,tucked),.121*tucked*sway,'YXZ');
   pup.pose(t,f,tucked,3.76*sway,stir);
   cShade.position.set(pup.root.position.x,ground(pup.root.position.x,pup.root.position.z)+.009,pup.root.position.z);
   cShade.visible=pick<.51;
   if(__DEBUG__){
     const grab=pup.root.position.distanceTo(nape);
     Object.assign(stats,{grab,cheek,reach:head.position.length(),minY:pup.root.position.y-ground(pup.root.position.x,pup.root.position.z),yaw,moving})
   }
   return {adult,pup,nape,x,z,stats}
 }
 return {frame,root,adult,pup,stats}
}
