import {V,group,vox} from '../art/hunter/voxel.mjs';
import {grip,linework,contact} from './craft-tools.mjs';
import {glove} from './wool-glove.mjs';
import {fieldBrush} from './field-hands.mjs';
import {joint} from './provisions.mjs';
import {sin,cos,PI,smooth,mix,damp} from './land.mjs';

// Only the chosen branch stages the exchange. Advancing and cancelling
// are still handled by the chapter, which owns the stock and the journal.
export function ferryChoice(c){
 const m=c.tale.modal;
 if(m?.node?.id!=='meal'||m.choice===undefined||!m.person)return null;
 m.handTime??=c.now-m.time;
 const food=m.node.food&&m.choice===0?m.node.food:'';
 const end=m.handEnd=food?3.58:4.97;
 if(m.at>0)m.handTime=Math.min(m.handTime,c.now-end);
 const t=c.now-m.handTime;
 if(m.at>0){
   const show=m.time;
   return {food,t,end,show,page:m,lean:smooth(.08,1.27,show),turn:.074,tilt:.394,distance:1.32}
 }
 const lean=smooth(.068,.881,t)*smooth(end,end-.95,t);
 return {food,t,lean,end}
}
function paddle(parent){
 const oar=group(parent,'나루의 노');
 const o=vox(oar,'금이 간 물푸레나무',0,0,0,.24);
 o.b(-62,-3,-3,82,4,4,'854727',2)
  .b(-60,-1,3,78,3,4,'b66d36').b(-62,3,-2,77,4,3,'dda25d')
  .b(-57,2,2,62,4,3,'c88945').b(75,-4,-4,84,5,5,'713721',2)
  .b(75,3,-3,83,5,4,'b76a30',1).b(73,-3,-4,76,4,5,'d8ac60',1);
 for(let i=0;i<4;i++){
   const x=-68+i*3;
   o.b(x,-11+2*i,-3,x+4,12-2*i,4,'b4763c',1);
 }
 o.b(-110,-12,-3,-65,13,3,'7d3e23',3).b(-109,-11,-2,-67,13,4,'a05d31',2)
  .b(-106,-3,-2,-58,4,5,'c48a4d',1).b(-108,6,3,-86,9,4,'d4965b')
  .b(-102,-9,3,-73,-7,4,'72391c').b(-101,11,-2,-77,14,3,'dba65c',1)
  .b(-108,-10,-3,-103,10,4,'5c5951').b(-102,-11,-3,-99,12,4,'e6b655');
 for(let k=0;k<5;k++){
   const x=-14+5*k;
   o.b(x,k%2,3,x+6,2+k%2,4,'4f2b20');
   o.b(x-3,-2-k%2,3,x+1,-1-k%2,4,'d5954d')
 }
 for(let j=0;j<4;j++){
   const x=49+4*j;
   o.b(x,-3,-3,x+3,4,5,'754326',1).b(x,2,3,x+3,4,5,'bc8650')
 }
 o.build();
 const snag=group(oar,'노에 걸린 천막 조각',-3.045,.037,.91);
 const thread=vox(snag,'두 줄로 기운 노란 천',0,0,0,.193);
 for(let j=0;j<6;j++){
    const cut=j===2?3:j===0?1:0;
    thread.b(-6+j*2,-15+cut+(j%2),j>>1,-4+j*2,1,j+1,j%2?'ed9c1d':'e3a32c',1);
    for(const row of [-6,-9])if(j%3!==1)thread.b(-6+j*2,row,j+1,-4+j*2,row+1,j+2,'a82f1c')
 }
 thread.b(-7,-12,-1,-3,0,1,'d58427',1).b(-5,-14,0,-2,-7,2,'e39223')
  .b(-7,-9,1,-6,-6,2,'cd6d2e').b(-8,-2,0,-4,1,2,'f3a62d');
 thread.b(-5,-1,0,-1,2,1,'ffb437').b(0,0,0,9,1,1,'eaa634');
 thread.b(-2,-17,2,0,-12,4,'efa837').b(4,-16,5,5,-13,6,'cf722a')
  .b(-6,-7,1,-4,-6,3,'b63526').b(-4,-9,2,-2,-8,4,'a82f1c')
  .b(-7,-9,1,-6,-6,3,'963121').b(-8,-12,1,-7,-8,2,'ba3421');
 thread.build();oar.userData.snag=snag;
 return oar
}

// Hold the same scrap that was caught in the split. It returns to the
// oar on a cancelled conversation, until Story records the exchange.
function takeCloth(oar,ctx){
 const scrap=oar.userData.snag;
 const hand=group(oar,'천막 조각을 받는 손');
 const pinch=glove(ctx,hand,-1);
 return (act,now,done)=>{
   const time=act?.show??0,grasp=smooth(.25,1.13,time),pull=smooth(1.14,1.92,time);
   const release=sin(PI*pull),near=sin(.97*now)*pull;
   const settle=Math.max(0,time-1.62);
   const swing=.235*sin(8.67*settle)*Math.exp(-2.28*settle);
   const x=-3.045-.12*pull+.161*near;
   const y=.037+7.76*pull-1.27*release+.091*near;
   const z=.91+5.79*pull+.91*release+.065*near;
   scrap.visible=!done;
   scrap.position.set(x,y,z);
   scrap.rotation.set(-.149+.076*sin(now*3.6)-.229*pull,-.09-.061*pull,.054*sin(now*2.4)+.066*pull+.169*release+swing);
   hand.visible=!done&&grasp>0;
   if(hand.visible)pinch(x-.733,y-.796,z+.126,grasp,-.361+.305*pull,20.17);
   if(time>1.16&&time<1.45&&!act.page.touchedThread){
     act.page.touchedThread=true;MarshAudio.play('glovePick',-.23)
   }
 }
}

function lashing(oar,ctx){
 const working=group(oar,'노 손질 돕기');
 const winding=group(working,'나루지기의 매듭');
 const {stretch,knot,finish,mesh}=linework(winding,'금에 감은 삼끈',78);
 const left=glove(ctx,working,-1),right=glove(ctx,working,1);
 const path=Array.from({length:65},(_,j)=>{
   const u=j/64,angle=u*8*PI;
   return V(-2.17+u*4.58,1.22*sin(angle)+.05,1.21*cos(angle)+.077)
 });
 const tip=V(),tail=V(),loose=V();
 return (t,done)=>{
   const approach=smooth(.43,1.17,t)*smooth(4.49,3.83,t);
   const progress=done?1:smooth(1.08,3.68,t);
   working.visible=approach>0||progress>0;
   if(!working.visible)return;
   const at=progress*64,step=Math.floor(at),loop=progress*8*PI;
   const pull=smooth(3.55,3.898,t);
   const x=-2.17+progress*4.58;
   const y=.83+2.04*sin(loop)+1.18*pull;
   const z=3.16+.84*cos(loop)+1.82*pull;
   left(-4.21,-.73,1.83,approach,-.088,20.6);
   right(x+1.61+1.31*pull,y-1.4,z,approach,-.21+.18*cos(loop),19.65);
   mesh.visible=approach>0||progress>0;
   for(let i=0;i<step;i++)stretch(path[i],path[i+1],.454,i%16<8?0xd4b072:0xeac486);
   tip.copy(path[step]);
   if(step<64){
     tip.lerp(path[step+1],at-step);
     stretch(path[step],tip,.454,0xecc58a)
   }
   if(approach>.83&&t<3.956){
     tail.set(x+1.49+1.44*pull+5.72*(1-approach),y-.27-5.272*(1-approach),z-.61+2.714*(1-approach));
     tail.lerp(tip,smooth(3.86,3.956,t)*.84);
     loose.lerpVectors(tip,tail,.49);
     loose.y-=.63*(1-pull);loose.z+=.47;
     stretch(tip,loose,.364,0xd7ab70);stretch(loose,tail,.364,0xc3995d)
   }
   if(progress>.975){
     knot(path[64],1.54,.82,.61,0x8f5228,-.28);
     knot(path[63],1.33,.456,.643,0xf4d78b,.35,.28)
   }
   finish()
 }
}

function handover(waist,ctx){
 const root=group(waist,'한 점을 건네다'),food=group(root,'보리의 새참');
 const offer=glove(ctx,root,1);
 const meat={};
 return (kind,t,palm)=>{
   const appear=smooth(.35,1.17,t),take=smooth(1.32,1.97,t);
   const leave=smooth(1.775,2.64,t);
   root.visible=!!kind&&appear>0;
   if(!root.visible)return;
   if(!meat[kind]){
     const o=meat[kind]=group(food,kind==='raw'?'건네는 생고기':'건네는 구운 고기');
     joint(o,false,kind==='raw');o.position.y=-1.035;o.scale.setScalar(30.6)
   }
   for(const k of Object.keys(meat))meat[k].visible=k===kind;
   const hand=palm.position;
   const bend=sin(PI*take);
   const x=mix(.89,hand.x-2.78,take)+6.05*(1-appear);
   const y=mix(8.21,hand.y+1.42,take)-13.62*(1-appear)+.78*bend;
   const z=mix(20.61,hand.z+2.68,take)+3.83*(1-appear);
   food.position.set(x,y,z);
   food.rotation.set(.17+.22*bend,.117-.45*take,.31-.61*take);
   offer(x+1.74,y-1.83,z+.94+1.22*take,1-leave,-.23+.24*take,22.5)
 }
}

export function ferryKeeper(a,waist,head,c,material){
 const ctx=fieldBrush(material),{hands,move}=grip(waist);
 const oar=paddle(waist),lash=lashing(oar,ctx),give=handover(waist,ctx),sound=contact(a);
 const cloth=takeCloth(oar,ctx);
 const axis=V(1,0,0),direction=V();
 let offer=0,take=0,lift=0;
 function pose(now,dt,d,talking,line){
   const act=ferryChoice(c);
   const t=act?.t||0;
   const eat=!!act?.food;
   const serving=eat?smooth(.68,.04,act.show||0):0;
   const pass=serving*smooth(.63,1.57,t);
   const hold=serving*smooth(1.8,3.07,t);
   const present=act&&(!eat||act.show!==undefined)?act.lean:0;
   const idle=sin(now*1.291);
   offer=damp(offer,pass,10.5,dt);
   take=damp(take,hold,10.5,dt);
   lift=damp(lift,present,9,dt);
   const y=2.67+3.18*lift-.94*offer+.43*idle;
   const z=9.749+3.24*lift+.26*cos(now*2.51);
   move(0,-9.78,y+.594+.51*idle,z,.22,.06,-.16);
   move(1,9.65-2.75*offer-.78*take,y-.46+offer*5.2+.76*take,z+.72+3.92*offer-3.27*take,-.084-.47*offer,-.21,-.158*offer);
   head.rotation.x+=.49*lift+.19*offer;
   head.rotation.y+=.094*lift+.28*offer
 }
 function rig(now,dt,d,talking){
   const act=ferryChoice(c),t=act?.t||0,eat=act?.food;
   const [one,two]=hands;
   direction.subVectors(two.position,one.position).normalize();
   direction.lerp(axis,offer).normalize();
   oar.position.copy(one.position).addScaledVector(direction,9.78);
   oar.quaternion.setFromUnitVectors(axis,direction);
   const q=c.tale.q;
   cloth(act,now,q.read.includes('meal'));
   const repaired=q.read.includes('meal')&&(q.ferryHelp==='oar'||!q.ferryHelp&&q.answers.meal===1);
   lash(eat?0:t,repaired);give(eat,t,two);
   if(!act||t>4.5)return;
   if(!eat){
     sound('lash',4*smooth(1.08,3.68,t),.468,.719);
     sound('corkTap',t/8,.494,.72)
   }else sound('takeFood',t/6,.312,.814)
 }
 return {pose,rig}
}
