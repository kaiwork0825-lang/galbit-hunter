import {isPair} from './pair-echo.mjs';
import {V,group} from '../art/hunter/voxel.mjs';
import {glove} from './wool-glove.mjs';
import {sin,cos,smooth,round} from './land.mjs';

const present=m=>m.detail&&m.index===2&&m.age>=2.5&&m.roomView;
const gold='#ffcf7a',paper='#ffebc8',mint='#addfc5';
const memory=[
  ['도윤','거기 옆에 한 마리만 더 새겨 줘.'],
  ['나','네 총에 나까지?'],
  ['도윤','돌아갈 땐 둘이잖아.']
];

export function engravingKey(m,code){
 const room=present(m);
 if(!room)return false;
 if(room.carving){
   if(code==='KeyR'&&room.birdEcho&&m.time-room.carveAt>.89){
     if(room.stopBirds){
       room.stopBirds();room.stopBirds=null;room.sangAt=null
     }else{
       room.stopBirds=MarshAudio.albumVoice(room.birdEcho,()=>{room.stopBirds=null});
       room.sangAt=room.stopBirds?m.time:null;
       room.quiet=!room.stopBirds
     }
   }
   if(['KeyF','KeyE','Enter','Space','Escape'].includes(code)){
     room.stopBirds?.();room.stopBirds=room.sangAt=null;room.quiet=false;
     room.carving=false;room.lowerAt=m.time;m.buttons=[];
     MarshAudio.play('glovePick',-.14)
   }
   return true
 }
 if(code!=='KeyF')return false;
 room.carving=true;room.carveAt=m.time;room.lowerAt=Infinity;
 m.buttons=[];m.hot=-1;MarshAudio.play('glovePick',-.25);
 return true
}

function vignette(g,t,x,y){
 const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 g.save();g.translate(x,y);g.scale(2,2);
 g.beginPath();g.rect(0,0,166,62);g.clip();
 px(0,0,166,62,'#4c2b22');
 for(let j=0;j<7;j++){
   px(0,j*9,166,8,j%2?'#75412c':'#663826');
   for(let i=0;i<9;i++)px((j*19+i*37)%163,j*9+(i*17)%7,5+(i+4*j)%13,1,'#381a1c4b')
 }
 px(25,0,116,43,'#302020');px(28,0,110,39,'#b88549');px(30,0,106,37,'#a7baca');
 for(let i=0;i<17;i++){
   const x=26+(i*43)%120,y=12+(i*37)%23;
   for(let k=0;k<5;k++)px(x-2*k,y+4*k,4*k+1,6,i%2?'#476073':'#627990')
 }
 for(let i=0;i<37;i++)px(31+(i*53+sin(t*.73+i))%104,(i*13+t*(6+i%4))%36,1+i%2,1,'#e3edf4');
 for(const x of [49,82,115])px(x,0,3,37,'#694432');
 px(29,15,108,2,'#694432');px(0,53,166,12,'#3f211f');
 const lean=smooth(.49,1.2,t)*(1-smooth(2.07,2.51,t));
 g.save();g.translate(56,51);g.scale(1.58,1.58);
 StoryFilm.player(g,0,0,t,{face:1,unarmed:true,seated:true});g.restore();
 g.save();g.translate(107,58);g.scale(1.41,1.41);
 Doyun.draw(g,0,0,t,{face:-1,dir:1,point:lean});g.restore();
 px(49,46,69,4,'#c27c3a');px(48,49,71,4,'#73371e');px(53,53,4,10,'#362022');px(110,53,4,10,'#362022');
 px(64,44,16,3,'#793b24');px(76,43,19,2,'#281823');px(77,41,15,2,'#d19951');
 px(79,42,29,1,'#282432');px(108,41,1,2,'#302629');
 const embers='#ffc053';
 for(let i=0;i<2;i++)if(!i||t>3.85){
   const x=70+i*6;
   px(x,45,1,1,embers);px(x-1,44,1,1,embers);px(x+1,44,1,1,embers)
 }
 for(const x of [56,114]){
   px(x,42,4,4,'#c3b9a1');px(x-1,41,6,1,'#f8e6ca');px(x,42,1,4,'#fff7d5');
   for(let i=0;i<7;i++)px(x+2+sin(i*.6+t*2.2),40-i,2,1,'#ffe5d32f')
 }
 for(const side of [0,1]){
   const x=10+side*140;
   px(x+2,0,2,29,'#32191b');px(x-2,28,11,3,'#482724');
   px(x,30,7,11,'#e48437');px(x+1,31,5,8,'#ffdd77');
   px(x-2,40,11,2,'#462821');px(x+2,33+sin(3*t),3,5,'#fff7cd')
 }
 g.restore()
}

export function engravingPanel(g,c,m,d){
 const room=present(m);
 if(!room)return false;
 const {cut,word,rect}=d,touch=c.pointer.touch;
 const btn=(x,y,w,h,title)=>StoryFilm.button(g,d,m,x,y,w,h,title,13);
 if(!room.carving){
   cut(581,455,327,44,'#271811ef',4);
   cut(583,457,323,40,m.hot===13?'#f5daa1':'#442d1f',4);
   rect(590,457,309,1,'#d2a062');
   word((touch?'':'F   ')+(room.birds?'사진과 각인 나란히 보기':'두 마리의 각인 살펴보기'),744,477,16,m.hot===13?'#2b1c18':gold,'center',0);
   m.buttons.push({i:13,x:581,y:455,w:327,h:44});
   return false
 }
 const t=m.time-room.carveAt;
 const x=565,y=54,w=365,h=435;
 cut(x-3,y-3,w+6,h+8,'#140f0cee',6);cut(x-1,y-1,w+2,h+2,'#bb8749',5);
 cut(x,y,w,h,'#281b18f7',4);
 word('각인을 새기던 날',x+19,y+28,20,gold,'left',0,'journal');
 word('도윤의 산막',x+w-19,y+27,14,paper,'right');
 cut(x+14,y+51,337,128,'#a06b36',3);
 vignette(g,t,x+16,y+53);
 rect(x+19,y+194,w-38,1,'#74452d');
 for(const [i,[name,line]] of memory.entries()){
    const a=smooth(.29+i*1.98,.688+i*1.98,t);
    if(!a)continue;
    const yy=y+218+i*54;
    g.save();g.globalAlpha*=a;
    word(name,x+23,yy,14,i===1?mint:gold,'left',0);
    word(line,x+24,yy+24,17,paper,'left',0,'journal');
    g.restore()
 }
 btn(x+19,y+373,w-38,42,(touch?'':'F   ')+'엽총으로 돌아가기');
 if(room.birds&&t>.89){
   cut(43,19,213,31,'#22130fdf',3);
   word('내 사진첩  ·  낡은 야영지',150,35,15,paper,'center',0);
   if(room.birdEcho){
     const listening=!!room.stopBirds,age=room.sangAt==null?-1:m.time-room.sangAt;
     const answer=room.birdEcho.notes[1][0]*.001;
     const label=room.quiet?'소리를 켜 주세요':listening?age<answer?'나무에서 세 번':'그 옆에서 두 번':'멧새 소리 듣기';
     const hot=m.hot===14;
     cut(274,15,188,40,'#29180f',4);cut(276,17,184,36,hot?'#f1d592':'#493121',4);
     word((touch?'':'R   ')+label,368,35,15,hot?'#351a19':listening?mint:gold,'center',0);
     m.buttons.push({i:14,x:274,y:15,w:188,h:40})
   }
 }
 return true
}

// Only use a photograph still on the player's own roll. This never
// requests another slot, stores a duplicate or fabricates a replacement.
function album(photos){
 const {frames}=photos.load();
 const find=note=>{
   const ready=frames.filter(({photo:p,img})=>p.animal==='멧새'&&p.site==='낡은 야영지'&&
     p.note===note&&img.complete&&img.naturalWidth>0);
   return ready.find(f=>isPair(f.photo.echo))||ready[0]
 };
 return find('짝에게 풀씨 한 알을 건네는 순간')||find('오래된 나무 위에서 쉬는 중')
}
function card(ctx,img){
 const root=group(ctx.stage,'야영지에서 찍은 두 마리');
 root.scale.setScalar(.784);
 const {box,finish}=ctx.brush(root,'숲의 사진첩 · 펄프지');
 box(0,-.125,0,.394,.25,.006,0xe8d5b0);
 box(0,-.121,-.003,.397,.244,.005,0x986f49);
 finish();
 ctx.paper(root,img,'멧새 인화지',0,.009,.007,.37,.208125);
 const hand=glove(ctx,root,1);
 hand(.175,-.071,.008,1,-.216,.812);
 return root
}

export function engraving(ctx,photos){
 const piece=ctx.stage.getObjectByName('도윤의 엽총'),aim=V(),shift=V();
 let print,selected=false,heard=false;
 return (m,eye)=>{
   const r=m.roomView;
   if(!present(m)){
      if(print)print.visible=false;
      r.stopBirds?.();r.stopBirds=r.birdEcho=r.sangAt=null;r.quiet=false;
      heard=selected=r.carving=r.birds=false;delete r.carveAt;
      return
   }
   if(!selected&&!r.carving){
     const shot=album(photos);
     if(shot){
       print??=card(ctx,shot.img);print.visible=false;selected=r.birds=true;
       r.birdEcho=isPair(shot.photo.echo)?shot.photo.echo:null
     }
   }
   if(r.carveAt===undefined)return;
   const t=m.time-r.carveAt;
   const lift=smooth(.025,.872,t)*smooth(.53,0,m.time-r.lowerAt);
   if(lift<=0){if(print)print.visible=false;heard=false;return}
   const pulse=.003*sin(2.128*t)+.001*sin(t*3.741);
   const angle=lift*(.063*sin(t*1.247)-.148);
   piece.rotation.y+=angle;
   piece.rotation.z+=lift*(.037*sin(t*1.611)-.08);
   // Put the two inlays just below the photograph, with the wrist
   // supporting the butt. The camera keeps its original breathing motion.
   const k=selected?.674:.49;
   shift.set(-.46,-.024,.051).applyQuaternion(piece.quaternion);
   aim.set(-k*.34,pulse-(selected?.103:.009),-k).applyQuaternion(eye.quaternion).add(eye.position).sub(shift);
   piece.position.lerp(aim,lift);
   const f=smooth(.462,1.335,t)*smooth(.414,0,m.time-r.lowerAt);
   if(print){
     print.visible=f>.001;
     const u=1-f;
     print.position.set(-.231+.461*u,.107+.003*cos(1.997*t)-.447*u,-.698+.139*u)
       .multiplyScalar(.784).applyQuaternion(eye.quaternion).add(eye.position);
     print.rotation.set(-.136+.34*u,.121+.139*u,-.027+.012*sin(t*2)-.47*u,'YXZ')
   }
   if(!heard&&t>.758){heard=true;MarshAudio.play(selected?'mapFold':'oilWipe',-.253)}
 }
}
