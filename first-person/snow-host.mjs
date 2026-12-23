import {group,V,vox} from '../art/hunter/voxel.mjs';
import {grip,contact} from './craft-tools.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {lodgeKey} from './articles.mjs';
import {sin,cos,PI,mix,smooth,damp} from './land.mjs';

export function passKey(c){
 const m=c.tale.modal;
 if(!m?.person||m.node?.id!=='hut'||m.at!==1)return;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=4.487,t=c.now-m.handTime;
 const lean=smooth(.193,1.147,t)*smooth(end,end-1.124,t);
 return {t,end,lean,distance:1.377,turn:.264,tilt:.291,
   name:'도윤의 산막',verb:t<1.914?'황동 열쇠':t<3.247?'열쇠 받기':'안주머니에 넣기'}
}

// Hand-powered mill, like the little square one on the dresser inside
// Doyun's hut. One palm steadies the drawer, the other follows the crank.
function grinder(waist){
 const root=group(waist,'백준의 커피 분쇄기');
 const plank=vox(root,'작은 커피 서랍',0,0,0,.233);
 plank.b(-14,-18,-14,14,1,14,'633624',1)
   .b(-15,-20,-15,15,-17,15,'3f261c',1).b(-15,-2,-15,15,1,15,'cf8841',1)
   .b(-14,0,-14,14,2,14,'f3c45f',1)
   .b(-12,-16,13,12,-4,16,'a7582b',1).b(-10,-15,15,10,-5,17,'b56a35',1)
   .b(-3,-12,16,3,-8,19,'613720',1).b(-4,-12,18,4,-7,21,'efa842',2);
 for(const side of [-1,1]){
   plank.b(side*12-1,-18,12,side*12+1,-3,16,'d18b3a');
   for(const y of [-15,-6])plank.at(side*12-1,y,16,'f9d46b')
 }
 plank.b(-7,1,-7,7,6,7,'3b3740',2).b(-9,5,-9,9,8,9,'6e594a',2)
    .b(-11,7,-11,11,9,11,'b17942',3).b(-12,9,-12,12,11,12,'ebb362',3)
    .b(-10,10,-10,10,11,10,'4b2e22',2);
 for(let j=0;j<17;j++){
    const x=Math.round(8.04*sin(j*5.4)),z=Math.round(8.21*cos(j*2.08));
    plank.b(x-2,11,z-1,x+2,13+j%2,z+2,j%2?'59301b':'673a27',1).at(x,12+j%2,z+2,'944929')
 }
 plank.b(-2,8,-2,2,17,2,'564941').b(-3,13,-3,3,16,3,'d4a859',1).build();
 const crank=group(root,'분쇄기 손잡이',0,3.718,0);
 const arm=vox(crank,'쇠로 만든 크랭크',0,0,0,.2);
 arm.b(-23,0,-1,2,3,2,'46393a',1).b(-21,2,0,1,4,2,'c2bbb0',1)
   .b(-3,2,-3,3,6,3,'d59449',1).b(-23,1,-2,-19,15,2,'756154',1)
   .b(-25,8,-5,-16,20,5,'80472b',2).b(-25,15,-4,-16,20,4,'ba7438',2).build();
 const belt=group(waist,'분쇄기를 매단 가죽끈');
 const hoop=vox(belt,'고리',0,0,0,.218);
 hoop.b(-16,-5,-4,-13,9,2,'422320').b(-18,5,-4,-11,11,3,'b1783b',1)
  .b(-18,6,2,-11,10,4,'e7b653',1).b(-17,-14,-3,-13,-5,2,'8c4627')
  .b(-17,-10,-3,-11,-7,3,'d59846',1).build();
 return {root,crank,belt}
}

function brassKey(waist,material){
 const ctx=fieldBrush(material),root=group(waist,'산막 열쇠를 건네다');
 const shank=group(root,'손가락 사이 황동 열쇠');
 const key=lodgeKey(ctx,shank);
 key.position.y=-3.313;key.scale.setScalar(34.62);
 const take=glove(ctx,root,1);
 const anchor=V(),handoff=V();
 let released=false;
 function animate(palm,t){
   const out=smooth(.419,1.015,t),touch=smooth(1.541,2.172,t),received=smooth(2.173,3.021,t);
   const stow=smooth(3.384,4.056,t);
   const show=out*(1-stow);
   root.visible=show>.017;
   if(!root.visible){released=false;return}
   anchor.set(1.278,-.512,3.192).applyQuaternion(palm.quaternion).add(palm.position);
   // Remember the instant both hands held the key. From then on it
   // travels with the glove, even while the other wrist drops away.
   if(t<2.174)released=false;
   if(!released)handoff.copy(anchor);
   if(t>=2.174)released=true;
   if(released)anchor.copy(handoff);
   const x=mix(anchor.x,1.37,received)+stow*5.4;
   const y=mix(anchor.y,14.61,received)+.57*sin(received*PI)-stow*17.48;
   const z=mix(anchor.z,20.694,received)+stow*1.472;
   const swing=-.376*(1-out)+.142*sin(9.1*t)*(1-touch)-.248*received+.2*stow;
   shank.position.set(x,y,z);
   shank.rotation.set(.074*cos(t*4.03),-.177*received+.074*sin(t*5.733),swing,'YXZ');
   shank.scale.setScalar(.89+.11*show);
   const delta=4.191;
   take(x+.737+delta*sin(swing),y-delta*cos(swing)-1.458,z+.158,touch,-.211-.073*received,18.971);
   root.userData.given=received;
   root.userData.holding=touch
 }
 return {root,animate}
}

export function snowHost(a,waist,head,c,material){
 const {hands,move}=grip(waist);
 const mill=grinder(waist),offer=brassKey(waist,material),crankSound=contact(a);
 let crank=.125,rolling=.89,blend=0,last=-1,actAge=0;
 const handle=V();
 function pose(now,dt,d,talking){
   const m=c.tale.modal;
   const active=talking&&m?.person===a&&m.node.id==='hut';
   const pass=active?passKey(c):null,t=pass?.t??-1;
   actAge=t;
   const resting=.5+.5*sin(now*.64+a.look);
   const grinding=active&&!pass?1:talking?0:smooth(.36,.81,resting);
   rolling=damp(rolling,grinding,4.127,dt);
   blend=damp(blend,pass?1:0,7.43,dt);
   const low=pass?smooth(.013,.453,t):blend;
   const rise=pass?smooth(.471,1.415,t):0;
   const pulled=pass?smooth(2.256,2.955,t):0;
   const deliver=rise-pulled;
   crank+=dt*rolling*(.775+.104*sin(4.158*now));
   const circle=2*PI*crank+.336*sin(2*PI*crank);
   const turn=.167+.833*rolling,sway=.128*rolling*sin(circle);
   const x=.511+.342*sway+9.115*low;
   // Let the handle pass below the longer beard. Keep the original
   // position on the belt while he reaches for the key.
   const y=3.29+.179*sin(now*1.889)+sway-4.439*low;
   const z=11.928+.179*rolling*cos(circle)-6.795*low;
   {
     // The short shoulder strap stays on the buckle when his hand lets go.
     mill.belt.visible=low>.005;
     mill.belt.scale.setScalar(Math.max(.008,low));
     mill.belt.position.set(x,.05+1.25*low,z);
     mill.root.scale.setScalar(1-.189*low);
     mill.root.position.set(x,y,z);
     mill.root.rotation.set(-.147+.017*rolling*sin(circle),-.22+.043*sway,.044*turn*cos(circle));
     mill.crank.rotation.y=circle;
     handle.set(-4.115*cos(circle),6.53,4.115*sin(circle)).applyQuaternion(mill.root.quaternion).add(mill.root.position);
     if(d<61&&rolling>.19&&low<.243){
       crankSound('millGrind',crank,.127,.33+.67*rolling);
       crankSound('millTick',crank,.638,.37+.59*rolling)
     }
   }
   const tuck=smooth(.868,1,low);
   move(1,mix(x+4.739,13.924,tuck),mix(y-2.42,1.547,tuck),mix(z+.414,6.411,tuck),-.17,-.072,.141);
   const reach=low;
   move(0,mix(handle.x,-10.19+7.88*deliver,reach),
     mix(handle.y,-.93+15.42*deliver+.72*sin(PI*rise),reach),
     mix(handle.z,4.27+9.56*deliver,reach),-.123-.039*sin(circle),-.137,-.014+.203*deliver);
   head.rotation.x+=.309*rolling+.314*deliver+.016*sway;
   head.rotation.y-=.203*deliver;
   if(pass&&last>=0&&t-last<.291){
     for(const [cue,point] of [['openPacket',.282],['lodgeKey',.977],['ringGrip',2.18],['openPacket',3.652]]){
       if(last<point&&t>=point){
         if(cue==='openPacket')MarshAudio.grove(cue,a.x/8,a.y/8,.793);
         else MarshAudio.play(cue,point>2?.182:-.104)
       }
     }
   }
   last=t
 }
 function rig(){
   offer.animate(hands[0],actAge)
 }
 return {pose,rig}
}
