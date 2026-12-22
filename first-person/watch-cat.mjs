import {oarDelay,watchOar} from './silver-lake/still-water.mjs';
import {signalTime,respond} from './canyon-call.mjs';
import {windward} from './lake-reeds.mjs';
import {scree} from './scree.mjs';
import {vox,V,group} from '../art/hunter/voxel.mjs';
import {PI,min,cos,sin,smooth} from './land.mjs';
import {beast,poseBeast} from './reserve-fauna.mjs';
import {shore} from './watch-bank.mjs';

// A sighting has no hit box and never joins the hunt roster. The same
// tiger skeleton, pelt, ear and paw changes are used in the final hunt.
export function watchCat(v,c,m,{root,stamp}){
 const cat=beast('tiger',m.moon?'halfear':undefined),stride=poseBeast(cat);
 const yaw=-1.288,k=.036,dx=sin(yaw),dz=cos(yaw),x=.363,z=-.098;
 cat.scale.setScalar(k);root.add(cat);
 const spine=cat.getObjectByName('Spine'),head=cat.getObjectByName('Skull'),ear=head.getObjectByName('Ear1'),jaw=head.getObjectByName('Jaw');
 const fore=cat.getObjectByName('Hip-1/1').getObjectByName('Paw');
 const ankle=V(),nose=V(),tip=V(),middle=V(),point=V(),left=V(),scratch=V();
 const tongue=vox(jaw,'물에 닿는 혀',0,-.9,5,.5)
   .b(-3,-2,-1,3,1,4,'c36859',1).b(-2,-4,2,2,-1,4,'f59d79').build();
 stamp.position.set(-.091,0,-.189);
 const drops=[];
 for(let j=0;j<5;j++){
   const p=group(root,'범의 턱 끝 물방울');
   vox(p,'한 방울',0,0,0,.006).b(-1,0,-1,1,j%2?3:5,1,'bee7ee').at(0,1,0,'ffffff').build();
   p.visible=false;drops.push(p)
 }
 // Contacts are emitted at the animal, while the listening direction
 // follows the actual bearing of the two eyepieces.
 const emitter={ambient:true},wakes=v.uniforms.impulses.value;
 let previous=-1,wave=0,lapNr=0,footNr=-1,leaveAt,dipping=false,lastLap=-1,swallowed=true,gulp=-20;
 function sound(key,p,gain){
   emitter.x=8*p.x;emitter.y=8*p.z;
   MarshAudio.grove(key,p.x,p.z,gain,emitter)
 }
 function ripple(p,now,weight){
   wakes[4+(wave++%4)].set(p.x,p.z,now,weight);
   v.waterMotion(now)
 }
 const wind=m.film==='lakeA'?windward(v,c,m,root):null;
 const fall=m.film==='falls'?scree(root,sound,ripple):null;
 function update(now){
   const t=m.time;
   wind?.(t);
   if(m.step&&leaveAt===undefined)leaveAt=m.step===1?t-m.age:t-4.6;
   const since=m.step?t-leaveAt:0,exit=smooth(.71,3.9,since);
   const intro=smooth(-.63,2.38,t),rest=1-intro;
   const travel=3.764*exit-1.828*rest;
   const walk=min(1,1.03*smooth(2.51,1.55,t)+smooth(.71,1.39,since));
   const cycle=(travel+2.55)/1.184;
   const alive=t<2.28||since>.63;
   const phase=(t+5.67)%8.29;
   const sudden=signalTime(m),oar=oarDelay(m);
   const down=(1-smooth(.098,.633,oar)*smooth(5.15,4.21,oar))*(1-smooth(.583,.976,sudden)*smooth(6.378,5.622,sudden))*smooth(.142,.97,phase)*smooth(4.26,3.49,phase)*smooth(.826,.137,since);
   const drink=smooth(.04,.88,down);
   const look=.274+.62*smooth(1.011,1.931,t)*smooth(3.33,2.248,t)+.41*smooth(.43,.949,since)*smooth(2.32,1,since);
   const scan=(1-down)*(.13+.43*smooth(1.19,2.21,t)*smooth(3.33,2.21,t));
   const water=smooth(.81,1.61,-travel*dx);
   cat.position.set(x+dx*travel,shore-.154*water,z+dz*travel);
   cat.rotation.y=yaw;
   cat.visible=since<3.9;
   // The tongue makes a column of water as it comes back up. A slight
   // shift in pace keeps the jaw and the contact sound on one clock.
   const u=t-3.491,beat=u*2.693+.107*sin(2.269*u)+.059*sin(3.379*u);
   const lap=.5+.5*cos(2*PI*beat);
   stride(t,walk,down,scan,look*(1-down),cycle,0,0,0,0,0,0,down>.01?'drink':alive?'walk':'idle');
   // Tilt the head down to the real surface without submerging the
   // muzzle. Extend the tongue on each lap, lift a bead on recovery.
   respond(m,head,ear,spine);watchOar(oar,head,ear,spine);
   jaw.rotation.x+=drink*(.106+.203*lap);
   tongue.visible=down>.83;tongue.scale.y=.427+.883*lap;
   head.rotation.x+=.037*lap*drink;
   if(!swallowed&&down<.763&&t-lastLap>.103){
      swallowed=true;gulp=t;
      sound('lapEnd',nose,.533+.136*cos(t*3.47))
   }
   const pull=smooth(0,.223,t-gulp)*smooth(.561,.253,t-gulp);
   jaw.rotation.x+=.058*pull;
   head.rotation.x-=.041*pull;
   root.updateMatrixWorld(true);
   fall?.(since,now,head,ear);
   if(fall&&since)head.updateMatrixWorld(true);
   nose.set(0,-1.23,6.11).applyMatrix4(jaw.matrixWorld);
   if(down>.04){
     head.position.y+=(.042+.015*(1-lap)-nose.y)*drink*drink/(k*.95);
     head.updateMatrixWorld(true);
     nose.set(0,-1.23,6.11).applyMatrix4(jaw.matrixWorld)
   }
   const near=down>.938&&nose.y<.076;
   const a=tongue.matrixWorld.elements;
   tip.set(a[1]<0?1:-1,-2,a[9]<0?2:1).applyMatrix4(tongue.matrixWorld);
   const touched=tongue.visible&&tip.y<=.001;
   if(touched&&!dipping&&t-lastLap>.209){
     lastLap=t;swallowed=false;lapNr++;
     ripple(tip,now,.34+.074*cos(lapNr*3.433));
     sound('lapping',tip,.724+.168*sin(t*6.31))
   }
   if(!touched&&dipping&&t-lastLap<.341){
     const n=drops[lapNr%drops.length];
     n.position.copy(root.worldToLocal(scratch.copy(tip)));
     n.userData.start=t;n.visible=true
   }
   dipping=touched;
   for(const [i,p] of drops.entries())if(p.visible){
     const f=t-p.userData.start;
     p.position.y=.047+.865*f-4.9*f*f;
     p.rotation.z=(i-2)*.14;
     p.visible=p.position.y>0
   }
   const foot=Math.floor(cycle*2);
   if(previous>0&&foot!==footNr&&walk>.43){
     point.setFromMatrixPosition(fore.matrixWorld);
     if(water>.18)ripple(point,now,.48);
     sound(water>.18?'shallows':'wetPad',point,.59+.23*walk)
   }
   footNr=foot;
   if(!stamp.visible&&t>1.9&&since<.71){
     // Record the contact under the right paw before it leaves the bar.
     ankle.set(0,-1,1.04).applyMatrix4(fore.matrixWorld);
     root.worldToLocal(ankle);stamp.position.set(ankle.x,0,ankle.z);
   }
   stamp.visible=since>.93;
   previous=t;
   return {t,since,rest,drink:near,nose,bend:down,dip:tip.y,laps:lapNr}
 }
 function aim(camera,pose){
   left.set(0,2.8,.5).applyMatrix4(ear.matrixWorld);
   middle.set(7.9,3,10).applyMatrix4(spine.matrixWorld);
   if(!m.step)point.copy(left).lerp(middle,.37);
   else point.set(0,shore,0).applyMatrix4(stamp.matrixWorld);
   const focus=point.project(camera);
   const value=m.observation??={};
   value.step=m.step;value.x=240*(focus.x+1);value.y=135*(1-focus.y);
   value.lapping=pose.drink;value.contact=pose.nose.y;
   if(__DEBUG__){value.dip=pose.dip;value.laps=pose.laps}
   value.toes=m.moon?3:4
 }
 return {update,aim}
}
