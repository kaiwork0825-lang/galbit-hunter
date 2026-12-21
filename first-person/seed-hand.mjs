import {group,vox,T} from '../art/hunter/voxel.mjs';
import {sin,cos,smooth,mix} from './land.mjs';

// Both cameras use metres. The wrist and the last position of each
// tuft are evaluated by the same functions on either side of release.
const axis=new T.Euler();
export const tuftCount=21,firstLift=1.071;
export const loose=i=>firstLift+.0213*i+.043*(1+sin(i*5.8));
export const tuftSize=i=>.781+.131*sin(i*2.68)+.075*cos(i*3.15);
export function seedAt(i,p){
 const r=.007+.0184*((i*11)%tuftCount)/tuftCount,a=i*2.39996;
 return p.set(r*cos(a),.007+.009*(i%4)/4,.836*r*sin(a)-.012)
}
export function liftAt(t,p,q){
 const lift=smooth(.13,.833,t),lower=smooth(1.71,2.373,t),open=smooth(.657,1.169,t);
 const u=lift-lower,wave=sin(3.12*t),flick=sin(Math.PI*smooth(.95,1.57,t));
 p.set(-.235+.15*u+.016*wave-.014*open,-.394+.282*u+.013*flick+.004*wave,
   -.266-.167*u-.062*open-.016*flick);
 q.setFromEuler(axis.set(.372+.136*u-.237*open+.059*flick,-.463+.237*lift-.028*wave,.181*(1-open)-.077+.038*wave,'YXZ'));
 return open
}
let tuft;
export function drySeed(){
 if(!tuft){
   const s=group(null,'마른 부들');
   const b=vox(s,'부들 씨앗 한 올',0,0,0,.0022);
   b.b(-1,-3,-1,1,-1,1,'a46225').b(-1,-1,-1,1,2,1,'ffdc96')
    .b(-2,1,-1,2,3,1,'ffe5ae').b(-1,2,-2,1,4,2,'fff9e3');
   for(const sign of [-1,1]){
     b.b(2*sign-1,2,-1,2*sign+1,4,1,'fff1bd');
     b.at(sign*3,4,0,'fff5dc').at(0,4,2*sign,'ffedbf')
   }
   tuft=b.build();tuft.castShadow=false
 }
 return tuft
}

// The left thumb opens away from the palm, then the fingers unroll
// from the index towards the little finger. The right arm stays down.
export function castHand(root,left){
 const hand=group(root,'도윤이 가르쳐 준 바람 읽기');
 const edge='422327',hide='693529',trim='965337',skin='e9a467',light='ffcb89',shade='b96743';
 const b=vox(hand,'손바닥의 해진 가죽',0,0,0,.004);
 b.b(-10,-9,-9,11,-1,12,edge,3).b(-10,-8,-9,11,0,12,hide,3)
  .b(-9,-6,-8,9,0,8,trim,3).b(-8,-4,3,8,1,12,hide,2)
  .b(-8,-1,-7,5,1,4,'9d573a',2).b(-9,-2,-4,-6,1,8,'84422e',1)
  .b(-5,0,5,7,1,6,'502725').b(-5,0,6,7,1,7,trim);
 for(let j=0;j<5;j++)b.at(-5+j*2,1,6,'dba762');
 b.build();
 const joints=[];
 for(let k=0;k<4;k++){
   const u=(k*5-7)*.004;
   const joint=group(hand,'장갑 끝마디 '+k,u,-.013,-.026+(k===3?.007:0));
   const length=[8,9,8,6][k];
   vox(joint,'가죽 반장갑',0,0,0,.0038)
    .b(-3,-3,-length,2,3,3,edge,1).b(-3,-2,-length,2,4,1,hide,1)
    .b(-3,3,2-length,2,4,0,trim).b(-3,-1,-length,2,3,2-length,'844428').build();
   const end=group(joint,'손끝 '+k,0,0,-.0038*(length-1));
   const l=[8,9,8,6][k];
   vox(end,'지문',0,0,0,.0038).b(-3,-2,-l,2,3,2,shade,1)
     .b(-3,-1,-l,2,3,1,skin,1).b(-2,3,1-l,1,4,-1,light).build();
   joints.push({joint,end})
 }
 const thumb=group(hand,'왼손 엄지',-.032,-.009,.014);
 vox(thumb,'엄지 밑동',0,0,0,.004)
  .b(-4,-4,-6,3,3,3,edge,1).b(-4,-2,-7,3,4,3,hide,2)
  .b(-3,3,-5,2,5,2,trim,1).build();
 const tip=group(thumb,'엄지 손끝',0,.003,-.021);
 vox(tip,'엄지',0,0,0,.0038).b(-3,-3,-10,3,3,2,shade,1)
   .b(-3,-2,-11,3,3,1,skin,1).b(-2,2,-10,2,4,-5,light,1).build();
 const seeds=Array.from({length:tuftCount},(_,i)=>{
   const mesh=drySeed().clone();
   mesh.scale.setScalar(tuftSize(i));seedAt(i,mesh.position);
   mesh.rotation.set(.42*cos(i*2.87),i,.32*sin(i*3.7));
   hand.add(mesh);return mesh
 });
 return a=>{
   hand.visible=!!a;
   if(!a)return;
   const t=a.time,open=liftAt(t,hand.position,hand.quaternion);
   left.place(hand.position,hand.quaternion,'cast');
   thumb.rotation.set(.948-.746*open,-.268+.99*open,-.291,'YXZ');
   tip.rotation.set(.928-.616*open,-.364+.232*open,.054);
   for(let k=0;k<4;k++){
     const {joint,end}=joints[k];
     const fold=1-smooth(.728+.073*k,1.141+.064*k,t)+.44*smooth(1.74+.04*k,2.22,t);
     joint.rotation.x=.054+(.774+.11*k)*fold;
     joint.rotation.y=(1.5-k)*mix(.043,.093,open);
     end.rotation.x=.128+.912*fold
   }
   for(let i=0;i<seeds.length;i++)seeds[i].visible=t<loose(i);
 }
}
