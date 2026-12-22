import {group} from '../../art/hunter/voxel.mjs';
import {glove} from '../wool-glove.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {smooth,sin,PI} from '../land.mjs';

// The action begins at a reply, regardless of how long the player spent
// listening. Only this net shares the hunter's gesture and the wet mesh.
export function bracing(c){
 const m=c.tale.modal;
 if(m?.node?.id!=='boat'||m.choice===undefined||m.at!==0||!m.person)return;
 m.handTime??=c.now-m.time;
 const t=c.now-m.handTime,end=m.handEnd=4.99;
 if(t>=1.68&&t<=4.41)m.feltSlip=true;
 const arrival=smooth(.84,1.86,c.now-(c.storyFacing?.netAt??c.now))*smooth(4.86,3.23,c.now-(c.storyFacing?.netAt??c.now));
 const lean=Math.max(arrival,smooth(0,.91,t))*smooth(4.91,3.92,t);
 const curl=smooth(.96,1.72,t),ease=smooth(3.19,3.88,t);
 const shake=.153*sin(49*t)*smooth(1.73,1.88,t)*smooth(3.23,2.42,t);
 return {t,end,lean,distance:1.578,tilt:.465,turn:-.039,
    grip:smooth(.22,1.14,t)*smooth(4.21,3.27,t),drag:curl*(1-ease),shake,
    name:'복만의 그물',verb:t<1.58?'젖은 그물 당기기':t<3.4?'매듭 사이의 털':'검은 줄무늬'}
}
export function brace(waist,material,a){
 const sleeve=group(waist,'그물을 받친 왼손');
 sleeve.scale.setScalar(27.4);
 const brush=fieldBrush(material),left=glove(brush,sleeve,-1);
 const bead=brush.brush(waist,'매듭에 고인 강물');
 bead.box(0,-.23,0,.401,.439,.401,0x86c6c0,11);
 bead.box(-.084,.007,.09,.249,.236,.251,0xf5ffec,11);
 const drop=bead.finish();drop.visible=false;
 let old=-1;
 return (act,loop,tuft)=>{
   sleeve.visible=!!act&&act.grip>.001;
   if(!sleeve.visible){old=-1;drop.visible=false;return}
   const {t,grip,shake,drag}=act;
   sleeve.position.copy(loop);sleeve.position.z+=.56;
   sleeve.rotation.set(-.04,.174,.043*drag);
   left(-.064,-.037+.003*sin(PI*drag),0,grip,-.253+.127*drag+shake*.062,1);
   tuft.position.y+=.575*drag+.54*shake;
   tuft.rotation.z-=.571*drag;
   const fall=Math.max(0,t-2.31);
   drop.visible=t>1.276&&fall<.404;
   if(drop.visible){
     drop.position.copy(loop);
     drop.position.x-=1.196;
     drop.position.y-=2.136+134*fall*fall;
     drop.position.z+=2.686+.68*fall;
     const growing=smooth(1.276,1.919,t);
     drop.scale.set(growing,growing*(1+4.13*fall),growing)
   }
   if(old>=0&&t-old<.47){
     if(old<1.14&&t>=1.14)MarshAudio.grove('drawCord',a.x/8,a.y/8,.95);
     if(old<1.76&&t>=1.76)MarshAudio.play('glovePick',-.28);
     if(old<2.714&&t>=2.714)MarshAudio.drip(a.x/8,a.y/8,false);
     if(old<3.36&&t>=3.36)MarshAudio.grove('corkTap',a.x/8,a.y/8,.73)
   }
   old=t
 }
}
export function wrist(g,d,t){
 const a=smooth(1.45,1.97,t)*smooth(4.43,3.99,t);
 if(a<=.001)return;
 g.save();g.globalAlpha*=a;
 d.cut(115,431,394,48,'#1c1615d5',5);
 d.rect(128,438,2,34,'#deb17b');
 d.word('그날 네 소매도 이렇게 미끄러웠어.',315,455,20,'#ffebcd','center',1,'journal');
 g.restore()
}
