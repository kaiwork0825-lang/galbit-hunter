import {V,group} from '../art/hunter/voxel.mjs';
import {hand} from '../art/hunter/motion.mjs';
import {sin,cos,smooth,PI} from './land.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {skyState} from './ephemeris.mjs';
import {bench,messTin,serving} from './mess-tins.mjs';

function spoon(ctx,table,mine){
 const parent=group(table,mine?'내 숟가락':'도윤의 나무 주걱');
 const b=ctx.brush(parent,'옻칠한 숟가락');
 const width=mine?.037:.069;
 for(let j=-4;j<=4;j++){
   const w=width*(.56+.44*cos(j*.404));
   b.box(0,-.014,.014*j,2*w,.013,.0143,j%2?0xa55d2a:0xb96a2c);
   for(const s of [-1,1])b.box(s*w,-.011,.014*j,.009,.018,.0145,0xca8542)
 }
 const grip=group(parent,'손잡이',0,-.006,.035);
 const rod=ctx.brush(grip,'나뭇결');
 rod.box(0,-.012,.169,.031,.025,.366,0x7c3e1d);
 rod.box(-.003,.013,.165,.013,.004,.357,0xc07c40);
 for(let j=0;j<5;j++)rod.box(0,-.015,.153+j*.017,.036,.031,.014,j%2?0x60251b:0x963522);
 rod.box(0,-.016,.346,.035,.032,.019,0xd39246);
 rod.finish();b.finish();
 const fingers=mine?glove(ctx,parent,1):null;
 const aim=V();
 return {parent,place(p,offset,side,tip){
   parent.position.copy(p);
   const az=mine?.414:-PI+.813;
   const a=az+side;
   parent.rotation.y=a;
   grip.rotation.x=-tip;
   parent.position.x+=offset*sin(a);parent.position.z+=offset*cos(a);
   const dz=.035+.267*cos(tip),dy=.267*sin(tip);
   aim.set(sin(a)*dz,dy+.012,cos(a)*dz).add(parent.position);
   if(fingers)fingers(.033,dy+.005,dz,1,-.13,.867);
   return aim
 }}
}

const gather=1.546,offer=3.084,fetch=.874,give=2.377;
const curve=(n,k)=>Math.sin(PI*n)*k;
export function dinner(view,root,home,m){
 const {guest,guestCup}=home,a=m.supper,{eye}=view;
 const ctx=fieldBrush(view.material);
 // Keep the original campsite in world space. All hand, dish, spoon
 // and food contacts share the stool's frame even on a sloping bank.
 const table=group(root,'도윤과 둘이 먹던 저녁',guest.x,guest.y,guest.z);
 table.rotation.y=1.004;root.userData.supper=true;
 table.updateMatrixWorld(true);
 const world=p=>p.applyMatrix4(table.matrixWorld);
 const cup=world(V(.364,.552,.625));guestCup.position.copy(cup);
 guestCup.rotation.y=1.23;
 bench(ctx,table);
 const green=messTin(ctx,table,false),red=messTin(ctx,table,true);
 green.position.set(-.128,.552,.578);red.position.set(.039,.56,.932);
 const pieces=[-1,1].map(side=>serving(ctx,table,side));
 const pan=spoon(ctx,table,false),ours=spoon(ctx,table,true);
 const his=V(-.125,.664,.586),my=V(.035,.673,.923);
 const rest=V(-.261,.757,.545),away=V(.321,.543,1.371);
 const spread=V(),toMe=V(),back=V(),arm=V(),b=V(),gaze=V(),face=V();
 let bow=0,laugh=0,age=0,look=0;
 function pose(h){
   const {rig,torso,eyes,head}=h;
   const nod=sin(age*14.57);
   rig.rotation.y=1.004;
   torso.rotation.x+=bow*.164+.064*laugh*nod;
   head.rotation.x+=.269*look+.113*bow+.072*laugh*nod;
   head.rotation.y+=.128*bow-.111*look;head.rotation.z+=.14*laugh;
   eyes.scale.y*=1-.676*laugh;
   rig.updateMatrixWorld(true);
   b.copy(arm).applyMatrix4(table.matrixWorld);
   rig.worldToLocal(b);hand(h,0,b);
   h.palms[0].rotation.set(-.168,-.293,-.106);
   h.finger.visible=h.whistle.visible=false;
   hand(h,1,V(8.19,14.674+.72*sin(2.873*age),9.55));
 }
 function sound(t,name,at,pan){
    const id=name+at;
    if(t>=at&&!a.played[id]){
       a.played[id]=true;MarshAudio.play(name,pan)
    }
 }
 function place(t){
   const r=a.chosen?t-a.chosen:0;
   const half=a.result==='half',yes=a.result==='whole';
   const take=smooth(.27,1.272,t),carry=smooth(gather,offer,t),drop=smooth(offer+.068,offer+.71,t);
   const come=half?smooth(.02,fetch-.124,r):0,returning=half?smooth(fetch,give,r):0;
   const lower=half?smooth(give+.055,give+.684,r):0;
   const listen=smooth(3.32,4.293,t),watch=come*(1-lower);
   bow=(.455*take+.36*carry)*(1-drop);
   laugh=half?smooth(2.38,2.816,r)*smooth(4.44,3.46,r):smooth(1.662,2.36,r)*smooth(3.964,2.874,r);
   look=(1-listen)*take+watch;
   toMe.copy(his).lerp(my,carry);
   toMe.y+=curve(carry,.181);
   back.copy(my).lerp(his,returning);
   back.x+=.033-.031*returning;
   back.y+=curve(returning,.156);
   for(let i=0;i<2;i++){
     const p=pieces[i];
     if(i&&returning>0)p.position.copy(back);
     else {p.position.copy(toMe);p.position.x+=i?.033:-.033}
     p.rotation.x=.052*sin(carry*PI)-.058*sin(returning*PI)*i
   }
   spread.copy(rest).lerp(toMe,take);
   spread.y+=curve(take,.069);
   const awayFromPlate=smooth(offer+.261,offer+.873,t);
   spread.lerp(rest,awayFromPlate);
   arm.copy(pan.place(spread,(1-take)*.063+.181*drop*(1-awayFromPlate),-.035*carry*(1-awayFromPlate),.463+.116*bow));
   ours.parent.visible=half&&r>.016&&lower<1;
   if(ours.parent.visible){
     spread.copy(away).lerp(back,come*(1-lower));
     spread.y+=curve(come,.14)+curve(lower,.178);
     ours.place(spread,.131*(1-come)+lower*.118,.217*returning,.43)
   }
   sound(t,'chopsticks',1.233,-.31);sound(t,'riceTouch',offer,.066);
   if(half){sound(r,'chopsticks',.716,.38);sound(r,'riceTouch',give,-.119)}
   if(yes)sound(r,'turnTin',.66,.15);
   return {r,half,yes,watch}
 }
 function frame(stage,friend,refresh){
   const t=age=m.time-a.at;
   const {r,watch,yes}=place(t);
   const reply=yes?smooth(.061,.626,r)*smooth(1.972,.849,r):0;
   const down=.848*smooth(.213,1.622,t)*smooth(4.907,3.17,t)+.882*watch+.631*reply;
   const lean=.071*down;
   face.set(.308,0,2.236);
   face.y=1.351+.006*sin(t*2.136)-lean*.59;
   face.z-=.485*down;
   gaze.set(-.033,.816-.218*down+.047*laugh+.004*sin(t*1.726),.473+.198*down);
   eye.position.copy(world(face));eye.lookAt(world(gaze));
   eye.fov=55.18-9.2*down;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   friend(3.75+2.163*sin(.586*t),false);
   const w=stage.weather;
   stage.sun=Daylight.path(.864+.005*sin(.086*t));
   stage.sun.skyDay=0;
   const {night,amber}=skyState(stage),tone=night>.56?2:amber>.35?1:0;
   if(view.mode!==tone)view.light(tone);
   w.fall=2+t;w.drift=1.947+6.121*t;w.cloud=.61+.59*t;
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   m.clearing.heat=1;
   home.frame(2.5+t,eye,false,0);
   view.paint(9.97+t,refresh,w,stage)
 }
 return {frame,pose}
}
