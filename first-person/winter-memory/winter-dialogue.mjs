import {smooth,round} from '../land.mjs';
const snow='#fff4d8',amber='#ffd484',cold='#cce8eb';
export function drawWinter(c,g,d,m,scene,pad){
 const {a}=scene,{rect,cut,word}=d;
 const t=a.age,u=t-a.stop,w=t-a.give,last=t-a.finish;
 const touch=c.pointer.touch;
 const key=id=>touch?'':id+'   ';
 function tab(id,x,y,w,label,main=false){
   const hot=m.hot===id;
   cut(x-2,y-2,w+4,45,'#121116c5',4);
   cut(x,y,w,41,main?hot?'#ffe9b2':'#eec075':hot?'#563722':'#1d1b1ceb',4);
   rect(x+5,y,w-10,1,main?'#fff1c8':'#996d4c');
   word(label,x+w/2,y+21,15,main?'#291a12':snow,'center',0);
   m.buttons.push({i:id,x,y,w,h:41})
 }
 function speak(who,what){
   g.save();g.font=MenuArt.font(18,'journal');
   const wide=round(g.measureText(what).width)+117,x=round((960-wide)/2);
   if(a.winterHand&&last>=0)g.translate(0,28);
   cut(x,377,wide,47,'#151317df',5);
   rect(x+3,382,2,37,who==='도윤'?'#c88342':'#6f969e');
   word(who,x+23,400,16,who==='도윤'?amber:cold,'left',0);
   word(what,x+74,400,18,snow,'left',0,'journal');g.restore()
 }
 g.save();
 const open=smooth(.043,.716,t)*(a.winterHand?smooth(6.937,6.214,t-a.take):smooth(4.871,4.112,last));
 if(open<1){
   g.globalAlpha=1-open;rect(0,0,960,540,'#23242b');g.globalAlpha=open
 }
 if(t<3.716){
   g.save();g.globalAlpha*=smooth(3.712,2.86,t);
   cut(33,25,247,68,'#1a191edb',4);
   word('한 줄로 난 눈길',51,48,18,amber,'left',0,'journal');
   word('지난겨울  ·  별빛 설산',51,72,14,cold,'left',0);
   g.restore()
 }
 tab(27,764,25,162,key('Esc')+(scene.heel.active?'일어서기':'지금으로'));
 const button=(text,tap='E')=>tab(28,341,461,278,key(tap)+text,true);
 if(u<0){
   if(a.sawPair&&!a.started&&t-a.sawPair<2.628)speak('도윤','거봐. 한 마리 더 온댔지?');
   if(a.perch&&!a.started&&t<10.621)tab(31,34,461,205,key('Q')+(a.peeking?'고개 들기':'박새 살펴보기'));
   if(a.peeking)tab(28,721,461,205,key('W')+'눈길 내기');
   else if(!a.started||a.speed<.13)button('눈길 내기','W');
   else if(touch&&a.auto)button('멈추기');
   if(!a.peeking){
     if(a.follow)tab(30,721,461,205,key('R')+'앞을 보기');
     else tab(29,721,461,205,key('F')+'뒤돌아보기')
   }
 }else if(w<0){
   if(u>.71&&u<2.833)speak('나','내 발자국만 골라 밟네?');
   if(u>=2.833&&u<5.984)speak('도윤','네 뒤에 서니까 바람이 안 불거든.');
   if(u>=5.984&&u<9.16)speak('도윤','잠깐만 비켜 봐.');
   if(u>=4.075)button('옆으로 한 걸음')
 }else if(last<0){
   if(scene.heel.hints(tab,speak,key)){g.restore();return}
   if(w>1.211&&w<4.659)speak('도윤','이제 내 거 밟고 와.');
   if(w>3.564&&(a.speed<.14||touch))button(a.auto?'멈추기':'도윤의 자국 밟기',a.auto?'E':'W');
   if(w>4.75&&a.speed<.1)tab(a.follow?30:29,721,461,205,a.follow?key('R')+'앞을 보기':key('F')+'도윤을 보기')
 }else if(a.winterHand){
   const grab=t-a.take;
   if(last>.366&&last<2.181)speak('나','…그러네. 바람이 안 분다.');
   if(last>2.298&&grab<.133){
     if(last<6.761)speak('도윤','거긴 눈이 깊어. 손 줘.');
     if(last>=2.686)button('도윤의 손 잡기')
   }
   if(grab>2.446&&grab<4.297)speak('도윤','오늘은 안 넘어졌네?');
   if(grab>=4.368&&grab<6.235)speak('나','네가 잡아 줬잖아.')
 }else if(last>.636&&last<3.96)speak('나','…그러네. 바람이 안 분다.');
 if(pad){
    const x=round(pad.x),y=round(pad.y);
    cut(x-42,y-42,84,84,'#1518127f',21);
    cut(x+round(pad.u*31)-12,y-round(pad.w*31)-12,24,24,'#ffd487ae',6)
 }
 g.restore()
}
