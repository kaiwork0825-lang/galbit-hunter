import {grassEdge} from './fireside-grass.mjs';
import {group,V} from '../art/hunter/voxel.mjs';
import {companion,pose} from '../art/hunter/doyun.mjs';
import {hand} from '../art/hunter/motion.mjs';
import {reach} from '../art/hunter/model.mjs';
import {PI,cos,sin,mix,smooth,max,min,abs,height,atan2} from './land.mjs';
import {beast,poseBeast} from './reserve-fauna.mjs';
import {Blocks,LAMP} from './blocks.mjs';

// Match the companion met in the tutorial, including his half-gloves,
// scarf and whistle. The stool and boot soles share the same datum.
export function seated(root,x,y,z,meal){
 const h=companion(),{rig,head,eyes,scarf,pelvis,legs}=h;
 rig.scale.set(.036,.038,.036);
 head.scale.set(.91,.87,.91);
 const rise=1.61/rig.scale.y-head.position.y-eyes.position.y*head.scale.y;
 const reachTo=V();
 root.add(rig);
 return (t,empty)=>{
   rig.visible=!empty;
   if(empty)return;
   const whistle=smooth(6.887,7.493,t)*(1-smooth(8.282,8.74,t));
   const listen=smooth(13.29,14.1,t);
   const lift=smooth(15.363,16.689,t);
   const turn=smooth(15.31,17.143,t);
   const pace=smooth(16.317,17.725,t);
   const push=smooth(17.675,18.334,t)*(1-smooth(19.217,19.884,t));
   const cycle=t*4.353%16;
   const strides=sin(pace*PI);
   const shift=sin(lift*PI);
   const stepX=-.384*pace+.233*shift;
   const stepZ=-.493*pace+.216*shift;
   const standing=max(.018,height(x+stepX,z+stepZ));
   rig.position.set(x+stepX,mix(y,standing,lift),z+stepZ);
   rig.rotation.y=1.004+.024*sin(t*2.39)+turn*1.661-.574*push;
   pose(h,20,cycle);
   const offset=mix(.631,rise,lift);
   pelvis.position.y+=offset+4.5*lift-.783*shift;
   for(const {s,shoe,thigh,shin} of legs){
     const front=s<0?1:-1;
     const u=max(0,s*cos(pace*PI*3+PI/2))*strides;
     shoe.position.set(5.1*s,3.01-pelvis.position.y+u*3.021,
       1.1*s+(8+1.1*s)*(1-lift)+front*6.44*sin(pace*PI*3)*strides);
     shoe.rotation.x=.168*u;
     reach(thigh,shin,V(s*4.38,14.35,.35*s),shoe.position,V(s*.161,0,1),
        6.15+offset*.53,5.55+offset*.47,6.1,5.35)
   }
   h.torso.rotation.x+=.348*shift-.116*lift+.078*push;
   head.rotation.x+=.092*sin(2.173*t)-.096*whistle+.115*shift-.048*listen;
   head.rotation.y-=.057+.041*cos(1.46*t);
   head.rotation.y+=.571*listen*(1-turn)-.179*push;
   head.rotation.z+=.096*whistle-.074*listen;
   eyes.scale.y=.071+.929*smooth(.019,.112,abs((t+.72)%3.378-1.741));
   for(const [i,strip] of scarf.entries()){
     for(let j=1;j<strip.length;j++)strip[j].rotation.y+=.106*sin(t*3.796+i-j*.61)+.059*push
   }
   reachTo.set(-9-2*lift,13+2.15*lift,10-5*lift);
   reachTo.lerp(V(-13,19,9),shift).lerp(V(-2.151,28.471,12.461),whistle)
     .lerp(V(-12,24,16),push);
   hand(h,0,reachTo);
   h.palms[0].rotation.set(.083-.07*whistle,.118*whistle,-.085-.21*whistle);
   h.whistle.visible=whistle>.017;
   hand(h,1,V(8+3*lift,12+3*lift,10-6*lift).lerp(V(12,18,14),shift).lerp(V(11,24.5,17.66),push));
   meal?.(h);
   rig.updateMatrixWorld(true)
 }
}

// Only the paired glints are visible before the approach. The leap
// passes across the line of sight in the original half-second window.
export function crossing(view,root,x,z){
 const cat=beast('tiger','halfear'),stride=poseBeast(cat);
 cat.scale.setScalar(.041);root.add(cat);
 const shine=group(root,'어둠 속의 두 눈');
 const b=new Blocks(shine,view.material,'풀숲 속 눈빛',0);
 for(const s of [-1,1]){
   b.brick(.099*s,-.028,0,.078,.058,.039,0xe7971a,LAMP,true);
   b.brick(.099*s,-.012,.018,.032,.034,.012,0xffedac,LAMP,true)
 }
 b.flush();
 const {x:u,z:w,y:base,sway}=grassEdge(view,root,x,z);
 const limbs=[];
 for(const s of [-1,1])for(const e of [-1,1]){
   const hip=cat.getObjectByName('Hip'+s+'/'+e);
   limbs.push({s,e,hip,knee:hip.getObjectByName('Foot')})
 }
 shine.position.set(u+.091,base+.837,w+.295);
 root.userData.burst={x:u,z:w,base};
 return (t,eye)=>{
   sway(t);
   const visible=smooth(16.39,17.842,t)*(1-smooth(19.09,19.48,t));
   shine.visible=visible>.016;
   shine.scale.setScalar(visible*(.184+.834*smooth(.0,.061,abs(t-18.627))));
   shine.rotation.y=atan2(eye.position.x-u,eye.position.z-w);
   cat.visible=t>19.336&&t<20.31;
   if(!cat.visible)return;
   const s=smooth(19.373,20.394,t),jump=smooth(19.624,20.494,t);
   const dx=mix(u,x+.576,s)-.388*jump,dz=mix(w,z-.131,s);
   cat.position.set(dx,mix(base,max(.01,height(x,z-1)),s)+.712*sin(PI*jump),dz);
   cat.rotation.set(-.244*sin(PI*jump),-.291-.346*jump,-.09*sin(PI*s),'YXZ');
   stride(t,1,0,1,0,s*1.34,0,0,0,1-jump*.37,0,0,'rush');
   const spring=smooth(19.632,19.868,t);
   for(const {hip,knee,s:side,e} of limbs){
     const front=e>0;
     hip.rotation.x=mix(hip.rotation.x,front?-1.052+.11*side:.871-.115*side,spring);
     knee.rotation.x=mix(knee.rotation.x,front?-.18:.26,spring)
   }
   cat.updateMatrixWorld(true)
 }
}
