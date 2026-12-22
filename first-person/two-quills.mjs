import {cover} from './first-paw.mjs';
import {T,V,group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {flightFeather} from './wagtail.mjs';
import {sin,cos,PI,smooth,mix} from './land.mjs';

// The reply is still a normal Story choice. While it opens, let Eungyeong
// notice the empty space behind the hunter before she extends her hand.
export function featherPass(c){
 const visit=c.witness?.pass?.motion();
 if(visit){
   const {t,end}=visit,lean=smooth(.286,1.375,t)*smooth(end,end-1.21,t);
   return {t,end,lean,distance:1.376,turn:.163,tilt:.25,returning:true,
     name:'도윤의 붉은 깃',verb:t<1.517?'젖은 매듭':t<2.856?'실 풀기':t<4.356?'붉은 깃 받기':'나란히 끼우기'}
 }
 const m=c.tale?.modal;
 if(!m?.person||m.node?.id!=='ledge'||m.choice==null||m.at!==0)return;
 const two=m.choice===0;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=7.115,t=c.now-m.handTime;
 const lean=smooth(.989,2.028,t)*smooth(end,end-1.157,t);
 return {t,end,lean,two,distance:1.392,turn:.211,tilt:.276,
   name:two?'두 사람의 깃':'도윤의 몫',
   verb:t<1.233?'빈 산길':t<2.675?'할미새 날개깃':t<3.767?(two?'나란히 받기':'내 것만 받기'):
      !two&&t<4.592?'지팡이에 묶기':'수첩에 끼우기'}
}

// Tie the colored yarn through the hollow base of a single white quill.
// Both the field prop and the notebook use these same measurements.
export function quill(parent,material,red){
 const root=group(parent,red?'붉은 실을 감은 깃':'연두 실을 감은 깃');
 const plume=flightFeather({node:root,material},{x:0,y:0,z:.144},0,1);
 const {box,finish}=fieldBrush(material).brush(root,'깃을 묶은 명주실');
 const low=red?0x9b261f:0x436b47,mid=red?0xe94627:0x7ab164,high=red?0xff9051:0xd6eb84;
 for(let j=0;j<4;j++){
    const z=.018+j*.009;
    box(0,.004,z,.031,.029,.0098,mid);box(-.003,.025,z,.024,.0094,.0096,j===2?high:mid)
 }
 box(-.003,.012,.022,.037,.022,.018,low);
 box(.011,.027,.021,.019,.012,.017,high);
 for(const s of [1,-1]){
   for(let j=0;j<(s>0?11:8);j++){
     const h=s*(.007+j*.004+.003*sin(.826*j)),z=.019-j*.008;
     box(h,.018+.005*sin(j*1.3),z,.013,.011,.01,j<2?low:j%4?mid:high)
   }
 }
 finish();
 return {root,plume}
}


// The leather keeper sits just outside the old three-toed print. It is
// fitted on the fold, so neither quill covers the toes or the line below.
const PAPER=22.74,PLUME=17.93;
const hinge=.14;
const seam=(i,two,out)=>out.set(two?(i?.083:.041):.062,-.086,.038);
const spread=(i,two)=>two?(i?-.065:.051):-.008;
function band(ctx,book){
 const flap=group(book,'기름종이의 가죽 고리',hinge,.028,.004);
 const {box,finish}=ctx.brush(flap,'두 깃을 담는 가죽 덮개');
 box(.061,-.149,-.005,.124,.298,.018,0x49271d);
 box(.061,-.142,.001,.118,.284,.012,0x8d4a2a);
 box(.062,-.133,.009,.099,.266,.006,0x693527);
 box(.003,-.153,.009,.013,.306,.027,0x47271b);
 box(.008,-.148,.016,.006,.298,.009,0xc87830);
 for(const j of [1,-1]){
    box(.062,.138*j-.006,.012,.116,.012,.008,0xae662d);
    for(let i=0;i<7;i++)box(.024+.013*i,.124*j-.002,.014,.007,.004,.005,0xdd9252);
    box(.107,.137*j-.005,.015,.013,.012,.011,0xe9ad49)
 }
 for(let j=0;j<16;j++){
    box(.113,-.111+.014*j,.014,.004,.008,.005,0xd69b5c);
    if(j%5===0){
       box(-.004,-.109+.014*j,.022,.037,.009,.007,0x412a1d);
       box(-.014,-.109+.014*j,.028,.008,.009,.007,0xd6a251)
    }
 }
 box(.062,-.073,.018,.107,.042,.009,0x552c21);
 box(.062,-.069,.062,.097,.036,.009,0x9d532c);
 box(.062,-.064,.068,.096,.024,.007,0xaf6536);
 for(const x of [.013,.111]){
    box(x,-.073,.041,.013,.048,.05,0x682f22);
    box(x,-.057,.068,.009,.009,.009,0xf6c15f)
 }
 for(let j=0;j<5;j++)box(.031+j*.015,-.041,.072,.007,.003,.004,0xe7aa62);
 finish();return flap
}
export function quillCount(q){
 if(!q.read?.includes('ledge'))return 0;
 const said=q.answers?.ledge;
 return said===0?2:said===1?q.returnedQuill?2:1:0
}
export function keepQuills(ctx,node,c,side=false){
 const set=quillHolder(ctx,node,side);
 return (t,still,tilt)=>set(quillCount(c.tale.q),t,tilt)
}
export function quillHolder(ctx,node,side=true){
 const mount=group(node,'구름재에서 받은 깃');
 const flap=band(ctx,mount);
 const items=[false,true].map(red=>quill(flap,ctx.material,red));
 return (count,t,tilt)=>{
   mount.visible=count>0;
   if(!mount.visible){if(!side)node.position.x=0;return false}
   const two=count===2;
   flap.rotation.y=-.193+.314*tilt+.036*sin(t*1.541);
   if(!side)node.position.x=-.052;
   for(const [i,item] of items.entries()){
     const o=item.root;
     o.visible=!i||two;
     seam(i,two,o.position);
     if(side)o.position.y+=.024;
     o.scale.setScalar(PLUME/PAPER);
     o.rotation.set(-1.572+.143*tilt,-.032,spread(i,two)+.015*sin(2.18*t+i),'ZXY');
     item.plume.rotation.z=(.114+.019*sin(t*1.614+i))*(1+tilt*.793)
   }
   return true
 }
}

// Move the same quills between two real sets of fingers, then slide
// their stems through a leather keeper on the original oilcloth book.
function keepInCover(waist,ctx){
 const {node,hold}=cover(ctx,waist);
 const loop=band(ctx,node);
 node.scale.setScalar(PAPER);
 hold(-.138,-.112,.021,1,-.103,.838);
 const to=V(),turn=new T.Quaternion(),q=new T.Quaternion();
 const align=new T.Euler();
 function page(t){
   const apply=smooth(3.428,4.378,t),leave=smooth(5.719,6.614,t);
   const lift=apply-leave;
   node.visible=lift>.003;
   if(!node.visible)return;
   node.position.set(-4.003-5.053*(1-lift),9.744-15.658*(1-lift)+.092*sin(t*3.538),20.83+.85*lift);
   node.rotation.set(-.212-.272*(1-lift),.107+.039*sin(2.46*t),-.111-.279*(1-lift),'YXZ');
   loop.rotation.y=-.159-2.428*(1-smooth(3.57,4.346,t))-.237*leave
 }
 function place(item,i,two,t){
   const k=smooth(4.141,4.622,t);
   if(!k||!node.visible)return;
   const down=smooth(4.62,5.078,t);
   const o=item.root;
   seam(i,two,to);
   to.y+=.106*(1-down);
   to.applyQuaternion(loop.quaternion).add(loop.position).multiplyScalar(PAPER).applyQuaternion(node.quaternion).add(node.position);
   o.position.lerp(to,k);
   turn.setFromEuler(align.set(-1.572,-.032,spread(i,two),'ZXY'));
   q.copy(node.quaternion).multiply(loop.quaternion).multiply(turn);
   o.quaternion.slerp(q,k);
   item.plume.rotation.z+=k*(.114-item.plume.rotation.z)
 }
 node.visible=false;
 return {node,page,place}
}

export function twoQuills(a,waist,head,c,material,staff,hands,move){
 const ctx=fieldBrush(material),pair=group(waist,'은경이 집은 깃털');
 const red=quill(pair,material,true),green=quill(pair,material,false);
 const rest=group(staff.parent,'도윤을 기다리는 깃',8,27.39*staff.scale.y,12.992);
 const waiting=quill(rest,material,true);
 const hand=group(waist,'깃을 받는 장갑'),take=glove(ctx,hand,1);
 const book=keepInCover(waist,ctx);
 const p=V(),anchor=V(),home=V(),start=V();
 const at=V(),pin=V(),stem=V();
 let last=-1,before=-1,offered=false,saved=false,page;
 const tilt=(item,x,y,z,r,t,amount)=>{
   const o=item.root;
   o.position.set(x,y,z);o.rotation.set(-1.468+.083*sin(t*3.02),-.19+.087*cos(2.69*t),r,'ZXY');
   o.scale.setScalar(PLUME*amount);
   item.plume.rotation.z=.166+.066*sin(t*5.17)+.074*c.weather.wind*sin(t*12.7+r)
 };
 // When the hunter comes back, only the red quill changes hands.
 // The green one is already under the strap when the cover swings up.
 function untie(pass,now,dt){
   const {t}=pass;
   const reach=smooth(.132,1.274,t),draw=smooth(2.259,3.233,t),free=smooth(3.271,4.275,t);
   const look=smooth(.043,.866,t)*smooth(5.714,4.684,t);
   const twist=smooth(1.139,1.498,t)*smooth(2.337,1.933,t);
   const strain=sin(t*15.79)*twist;
   waist.updateWorldMatrix(true,false);
   rest.localToWorld(home.set(.269,.02,.086));waist.worldToLocal(home);
   const palm=hands[0];
   const x=mix(mix(-10.67,home.x-2.28,reach),-3.348,draw);
   const y=mix(mix(-.985,home.y-.702,reach),10.225,draw);
   const z=mix(mix(5.619,home.z-3.293,reach),11.044,draw);
   move(0,x-.339*strain-6.956*free,y+.297*strain+1.064*sin(draw*PI)-10.886*free,
      z+.185*twist-5.321*free,-.069-.094*twist,.058*strain,-.321*reach*(1-draw)+.192*strain);
   head.rotation.x+=.273*look+.081*twist;
   head.rotation.y+=.284*look*(1-draw)-.164*draw*look;
   head.rotation.z+=.069*twist;
   rest.visible=t<2.135;
   const angle=.736+.069*sin(now*3.61)+.175*strain;
   if(rest.visible)tilt(waiting,.269,.02,.086,angle,now,1);
   const age=t-.252;
   book.page(age);
   pair.visible=t>=2.135&&age<6.602;
   red.root.visible=pair.visible;
   green.root.visible=book.node.visible;
   hand.visible=t>1.36&&age<6.039;
   if(pair.visible){
     p.set(1.14,.496,3.616).applyQuaternion(palm.quaternion).add(palm.position);
     at.copy(home).lerp(p,draw);
     at.x=mix(at.x,2.069,free);
     at.y=mix(at.y,10.344,free)+2.057*sin(PI*free);
     at.z=mix(at.z,21.03,free);
     tilt(red,at.x,at.y,at.z,mix(angle,-.203,draw),now,1);
     book.place(red,1,true,age);
     if(green.root.visible){
        tilt(green,0,0,0,0,now,1);
        book.place(green,0,true,5.442)
     }
   }
   if(hand.visible){
     const takeUp=smooth(1.46,2.146,t),lower=smooth(5.061,6.007,age);
     stem.copy(rest.visible?home:red.root.position);
     take(stem.x+.634,stem.y-1.262+.674*smooth(4.117,4.667,age),stem.z+.31,
       takeUp*(1-lower),-.256+.127*lower,20.48)
   }
   if(dt<.238&&t-last<.329){
      const cue=(at,name,side)=>{if(last<at&&t>=at)MarshAudio.play(name,side)};
      cue(.609,'emptySleeve',-.26);cue(1.311,'pinchStem',.142);cue(2.113,'glovePick',.163);
      cue(3.139,'emptySleeve',-.127);cue(3.841,'openPacket',-.104);cue(4.916,'oilWipe',.017);cue(6.103,'page',-.236)
   }
   last=t;return true
 }
 function pose(now,dt,d,talking,blend,age){
   const returning=talking&&c.witness?.pass?.active?.person===a&&featherPass(c);
   if(returning?.returning)return untie(returning,now,dt);
   const m=c.tale?.modal,live=talking&&m?.node?.id==='ledge'&&m.person===a;
   const pass=live&&featherPass(c),t=pass?.t??-1;
   const two=m?.choice===0;
   const direct=t>=0,one=direct&&!two;
   if(!direct||m!==page){offered=saved=false;page=m;last=-1}
   const fade=smooth(.031,.946,blend);
   const idle=live&&m.choice==null;
   const kept=c.tale?.q?.answers?.ledge===1&&!c.tale.q.returnedQuill&&!live;
   // On a later visit the red one is still tied to her staff.
   rest.visible=kept||live&&m.choice===1&&(m.at!==0||t>=4.536);
   if(rest.visible)tilt(waiting,.269,.02,.086,.736+.069*sin(now*3.61),now,1);
   pair.visible=fade>.008&&(idle||direct);
   hand.visible=direct&&t>.949&&t<6.112;
   book.page(t);
   if(!pair.visible){before=-1;return false}
   const look=smooth(.012,.517,t)*smooth(1.746,.794,t);
   const down=smooth(.64,1.285,t)*smooth(2.662,1.976,t);
   const offer=smooth(1.288,2.107,t)*smooth(3.264,2.707,t);
   const tuck=one?smooth(2.71,4.166,t):0;
   const letGo=one?smooth(4.236,4.916,t):smooth(2.663,3.547,t);
   const wave=.468*sin(2.16*now)+.432*cos(3.49*now);
   const drape=smooth(.276,1.151,age)*smooth(3.74,2.374,age);
   const lift=blend*(.753+.247*drape);
   const nudge=.941*tuck;
   let x=-10.62-1.082*blend+.352*wave+7.704*offer;
   let y=-1.086+10.109*lift+.213*wave-2.47*look+2.753*offer;
   let z=6.61+4.73*blend+.475*wave+2.293*offer;
   // Convert the point on the staff back through the guide's moving waist.
   waist.updateWorldMatrix(true,false);
   rest.localToWorld(home.set(.269,.02,.086));waist.worldToLocal(home);
   x=mix(x,home.x-3.03,nudge);y=mix(y,home.y-.391,nudge);z=mix(z,home.z-2.923,nudge);
   move(0,x-2.51*letGo,y-7.756*letGo,z-2.979*letGo,
     -.092-.163*drape+.16*offer,.139*wave+.174*nudge,.163*wave-.31*tuck);
   head.rotation.x+=.139*drape+.255*down+.178*offer;
   head.rotation.y+=.388*look-.239*(drape+down)+.316*tuck;
   head.rotation.z+=.064*look-.056*down;
   const palm=hands[0];
   p.set(1.14,.496,3.616).applyQuaternion(palm.quaternion).add(palm.position);
   if(!offered)anchor.copy(p);
   if(t>=2.595)offered=true;
   const takeUp=smooth(1.706,2.593,t),pull=smooth(2.595,3.479,t),lower=smooth(5.04,6.007,t);
   at.copy(anchor);
   at.x=mix(at.x,.721,pull);
   at.y=mix(at.y,10.342,pull)+1.452*sin(PI*pull);
   at.z=mix(at.z,21.732,pull);
   const fan=.098+.224*smooth(.156,1.251,age)+.173*pull+.036*wave;
   const tiltL=.144+.073*wave-.087*pull;
   const reveal=direct&&t>=6.585?0:1;
   tilt(green,at.x-.59,at.y,at.z,tiltL+fan,now,fade*reveal);
   green.root.visible=reveal>.01;
   if(one){
     if(!saved)start.copy(p);
     if(t>=4.179)saved=true;
     pin.copy(start).lerp(home,smooth(3.988,4.527,t));
     tilt(red,pin.x+.59*(1-tuck),pin.y,pin.z,mix(tiltL-fan,.736+.069*sin(now*3.61),tuck),now,fade);
     red.root.visible=t<4.536
   }else{
     tilt(red,at.x+.59,at.y,at.z,tiltL-fan,now,fade*reveal);
     red.root.visible=reveal>.01
   }
   book.place(green,0,two,t);if(two)book.place(red,1,true,t);
   if(hand.visible){
     stem.copy(green.root.position);if(two)stem.lerp(red.root.position,.5);
     take(stem.x+.408,stem.y-1.242+.66*smooth(4.014,4.648,t),stem.z+.31,takeUp*(1-lower),-.277+.098*lower,20.48)
   }
   if(idle&&before>=0&&before<.456&&age>=.456)MarshAudio.grove('pinFeather',a.x/8,a.y/8,1.045);
   if(direct){
      const cue=(at,name,side)=>{if(last<at&&t>=at&&dt<.295&&t-last<.39)MarshAudio.play(name,side)};
      cue(1.448,'emptySleeve',-.312);cue(2.561,'pinchStem',.111);
      cue(3.05,'glovePick',.14);cue(3.704,'openPacket',-.224);cue(4.317,'pinchStem',.258);cue(4.754,'oilWipe',.088);cue(5.766,'page',-.19);
      if(one&&last<4.47&&t>=4.47&&t-last<.39)MarshAudio.grove('pinFeather',a.x/8,a.y/8,.623)
   }
   if(__DEBUG__)pair.userData.take=[t,two,pull,lower,hand.visible,rest.visible,at.toArray(),p.toArray()];
   before=age;last=t;
   return true
 }
 return pose
}
