import {ivory,gold} from './paint.mjs';
import {round,smooth,sin,abs} from './land.mjs';
import {chapterName,recap,direction} from './casebook.mjs';

// Use only memories the player has witnessed. The eastern watch and the
// wolf returning to the den are both optional.
function answer(q,id){
 if(q.closed)return '오늘은 내가 커피를 끓였어, 도윤아.';
 if(id==='farewell')return '잡았어, 도윤아. 듣고 있어?';
 switch(q.chapter){
   case 0:return q.askedAgain?'다시 한번 불어 달라면 또 불어 줄래?':'널 죽인 놈은 내 손으로 잡을게, 도윤아.';
   case 1:return '물이 지운 자국까지 다 찾을게.';
   case 2:return q.sawReturn?'나도 네 옆에 더 있을걸.':'네가 남긴 털 한 올이 여기까지 왔어.';
   case 3:return '네가 쫓던 그놈을 내 눈으로 볼 거야.';
   case 4:return id==='lake'&&q.calledAtFalls?'폭포에서 들은 대답이 네 소리 같았어.':q.sawGift&&q.lastBite==='half'?'한 점만 남아도 너랑은 반씩이었어.':q.sawGift?'이번엔 내가 큰 걸 줄 차례였는데.':'그날 그놈이 맞는지 꼭 확인할게.';
   case 5:return id==='hut'?'네 산막으로 가고 있어, 도윤아.':'내 잔도 아직 거기 있을까?';
   case 6:return id==='echo'?'나도 들었어. 내 뒤에서 한 걸음.':'넌 언제부터 뒤를 보고 있었어?';
   default:return '이젠 네 대답을 기다리지 않고 갈게.'
 }
}

// Reading a bookmark is a title-screen action. Never reconstruct an
// objective, advance the day or select a new trail merely to draw it.
export function departure(p,ui,c,still){
 const {g,text,bevel,diamond,rect}=p;
 let sheet;
 const dark='#34221a',green='#2a5142',brown='#754531';
 const allow=()=>c.resuming&&!!c.tale&&!ui.spread;
 const sound=(name,pan=0)=>MarshAudio.play(name,pan);
 const dismiss=()=>{
   ui.lastEvening=null;ui.buttons.length=0;ui.hover=null;ui.dirty=true
 };
 ui.eveningAction=k=>{
   if(!allow())return false;
   const r=ui.lastEvening;
   if(!r){
     if(!['KeyL','evening'].includes(k))return false;
     MarshAudio.unlock();sound('page',-.31);
     ui.lastEvening={time:0,whistle:null};ui.dirty=true;ui.hover=null;
     ui.buttons.length=0;return true
   }
   if(['Escape','KeyL','fold'].includes(k)){
     sound('mapFold',-.3);dismiss()
   }else if(['KeyR','firstNight'].includes(k)&&c.tale.films.includes('prologue')){
     dismiss();sound('mapFold',-.24);ui.firstNight()
   }else if(['KeyF','voices'].includes(k)){
     if(r.whistle===null||r.whistle>5.43){
       r.whistle=0;sound('rustle',-.184)
     }
   }else if(['KeyE','Enter','Space','resumeStory'].includes(k)){
     // Turning guidance back on is explicit. A visitor can also close
     // the page and continue the previously selected contract instead.
     if(!c.tale.q.closed&&!c.tale.q.guide)c.tale.guide(true);
     dismiss();sound('mapFold',.12);ui.onDeparture()
   }else if(k==='KeyV')return false;
   return true
 };
 function chip(id,x,y,w,h){
    ui.buttons.push({id,x,y,w,h});return ui.hover===id
 }
 function bookmark(){
   if(!allow())return;
   const x=21,y=428,w=218;
   const hot=chip('evening',x-8,y-8,w+16,81);
   bevel(x,y+3,w,66,'#1a1114bf',6);
   bevel(x,y,w,65,hot?'#fdd383':'#926034',6);
   bevel(x+2,y+2,w-4,61,hot?'#503320':'#261a17',5);
   const a=x+12;
   bevel(a,y+10,38,45,'#140e0e',4);bevel(a+2,y+13,35,40,'#f3cf88',3);
   bevel(a+1,y+9,37,41,'#97482b',2);bevel(a+7,y+10,29,38,'#793b26',2);
   rect(a+5,y+11,2,37,'#482117');rect(a+8,y+11,1,36,'#cb7341');
   rect(a+9,y+40,27,2,'#c27548');
   diamond(a+22,y+27,8,'#502618');diamond(a+22,y+26,6,'#fac875');
   diamond(a+22,y+26,2,'#6d3920');rect(a+26,y+49,6,9,'#df5e39');
   text('지난 이야기',x+64,y+22,18,hot?gold:ivory,'left',true,1);
   text(c.tale.q.closed?'마지막 발자국':chapterName(c.tale),x+64,y+44,14,'#ecd4a4','left',false,1,w-76);
   if(!ui.touch)p.key('L',x+w-22,y+22,19)
 }
 function picture(r){
   const t=r.whistle;
   const after=t!==null&&t>=4.52;
   const f=after?4.2+(still?0:.52*sin(.93*t)):t===null?(still?2.57:2.9+2.66*sin(r.time*.21)):6.57+t;
   if(!sheet){
     const pic=document.createElement('canvas');
     pic.width=480;pic.height=270;sheet=pic.getContext('2d');
     sheet.imageSmoothingEnabled=false
   }
   const frame=still?round(f*6):round(f*20);
   if(frame!==r.frame||r.after!==after){
     sheet.clearRect(0,0,480,270);
     StoryFilm.campsite(sheet,f,{night:after?.894:.27,empty:after,dawn:after?.693:0,
       close:.58,noFire:after?.926:0,call:t!==null&&!after&&f>8.77&&f<9.95});
     r.frame=frame;r.after=after
   }
   const x=111,y=135;
   rect(x-7,y-7,358,219,'#7c5432');rect(x-6,y-6,356,217,'#fff4d4');
   g.drawImage(sheet.canvas,127,112,232,126,x,y,344,187);
   if(t!==null&&t>3.86&&t<5.39){
     const alpha=smooth(3.86,4.507,t)*smooth(5.39,4.45,t);
     rect(x,y,344,187,'rgba(33,25,25,'+alpha+')')
   }
   for(const side of [0,1])for(let j=0;j<6;j++){
     const u=x+(side?299:-9)+3*j;
     rect(u,y+(side?185:0)-7+2*j,39,3,'#eacc8bd6')
   }
   line(after?'그날 밤, 나는 혼자 돌아왔다.':'황금 습지    ·    도윤과 나',x+173,y+200,14,brown,'center',331)
 }
 function line(s,x,y,size,color=dark,align='left',maxWidth=338){
   g.fillStyle=color;g.font=MenuArt.font(size,'journal');g.textAlign=align;g.textBaseline='middle';
   g.fillText(s,round(x),round(y),maxWidth)
 }
 function control(id,x,y,w,k,label,fill){
   const hot=chip(id,x,y,w,48);
   const a=fill?hot?'#36705c':green:hot?'#f5d492':'#dbb170';
   bevel(x,y+3,w,48,fill?'#174136':'#9e6636',4);
   bevel(x,y,w,48,a,4);
   rect(x+4,y+1,w-8,2,fill?'#5e9076':'#f4d59a');
   const v=ui.touch?'':k+'   ';
   line(v+label,x+w/2,y+24,17,fill?ivory:dark,'center',w-12)
 }
 function spread(dt){
   const r=ui.lastEvening,story=c.tale,q=story.q,z=q.chapter;
   r.time+=dt;
   if(r.whistle!==null){
     const before=r.whistle;
     r.whistle+=dt;
     for(const [at,name,side] of [[.93,'whistleup',.29],[2.49,'whistledown',-.34],[4.33,'reedGust',-.12]]){
       if(before<at&&r.whistle>=at)sound(name,side)
     }
   }
   const fade=still?1:smooth(0,.286,r.time);
   g.save();g.imageSmoothingEnabled=false;
   rect(0,0,960,540,'rgba(18,13,12,'+(.26+.34*fade)+')');
   g.globalAlpha=.21+.79*fade;
   const y=round((1-fade)*48);
   g.translate(0,y);
   bevel(61,56,843,445,'#0c0707aa',12);
   bevel(56,45,848,443,'#301712',12);
   bevel(60,48,840,436,'#934e2e',11);
   bevel(64,51,832,431,'#5f3120',10);
   for(let i=74;i<880;i+=12)for(const h of [56,475])rect(i,h,6,2,'#dd9961');
   for(let i=70;i<465;i+=12)for(const x of [71,886])rect(x,i,2,6,'#d28652');
   for(const side of [0,1]){
     const x=81+side*402;
     bevel(x,75,394,392,'#2d1913',5);
     bevel(x,73,394,390,'#cd9252',4);
     bevel(x,69,394,389,'#8d5736',4);
     bevel(x,66,394,388,'#f9dfaa',5);
     bevel(x+2,68,390,384,side?'#f3d69f':'#edcd90',5);
     for(let j=0;j<7;j++)rect((side?x+2+j*3:x+389-j*3),69,3,380,'rgba(103,58,20,'+(.224-.03*j)+')');
     for(let m=1;m<840;m++){
       rect(x+6+m*107%382,74+(m*81+m*m*3)%370,m%5+1,1,m%3?'#fff6dd38':'#88482612')
     }
   }
   rect(475,70,8,377,'#311b13');
   for(const j of [87,170,251,333,416]){
     bevel(463,j,32,9,'#6c3822',3);
     rect(464,j,30,5,'#ce9156');rect(466,j,26,2,'#ffe7a1')
   }
   rect(840,46,19,63,'#712f1b');
   rect(842,46,15,58,'#a44228');rect(845,46,2,56,'#e48a4a');
   for(let j=0;j<8;j++)rect(849-j,101+j,j*2+1,2,'#f3d69f');
   line('그날 저녁',106,97,23,brown);
   line('황금 습지',453,99,16,'#906136','right');
   rect(105,115,349,2,'#a46d3e');
   picture(r);
   const a=r.whistle;
   const words=a===null||a<2.09?'“숲에서 헤어지면, 알지? 짧게 두 번.”':
      a<4.52?'“네가 먼저 불었으니까 내일도 네가 사.”':
      answer(q,story.current.id);
   line(words,280,365,18,dark,'center',342);
   if(a===null||a>=5.43){
     const silent=MarshAudio.state()==='muted';
     const night=story.films.includes('prologue');
     control('voices',109,388,night?166:340,'F',silent?'신호 떠올리기':a===null?'휘파람 듣기':'다시 듣기',false);
     if(night)control('firstNight',284,388,168,'R','그날 밤 보기',false)
   }
   else {
     for(let j=-11;j<=11;j++){
       const size=round(3+(a<4.24?9:3)*(.54+.46*sin(2.12*j+11*a))*(1-.058*abs(j)));
       rect(281+j*7,410-size,4,2*size,'#95522d')
     }
   }
   line(q.closed?'마지막 장':chapterName(story),512,98,22,green,'left',288);
   for(let i=0;i<8;i++)diamond(517+34*i,121,i===z?5:3,i<z||q.closed?'#8d4529':i===z?green:'#b18d57');
   line((z+1)+' / 8',848,120,15,brown,'right',48);
   rect(509,137,346,80,'#b27a40');StoryUI.vignette(g,z,511,139,still?0:r.time);
   const reason=q.closed?'반달귀를 잡았다. 제일 먼저 네게 알려 주고 싶었는데.':story.current.id==='reed'?
     '그날 밤 도윤을 죽인 놈을 내 손으로 잡으려고 몇 달 만에 이곳으로 돌아왔다.':
     recap(story.current.id,q);
   const rows=MenuArt.wrap(g,reason||story.current.name,340,18,'journal');
   for(let j=0;j<4;j++)rect(511,253+25*j,342,1,'#b9804693');
   rows.forEach((s,j)=>line(s,512,241+25*j,18,dark,'left',340));
   const next=q.closed?'친구와 함께 걸었던 길을 다시 걷는다.':direction(c,null);
   diamond(517,359,5,green);line(next,531,360,17,green,'left',322);
   control('fold',510,388,129,'Esc','접기',false);
   control('resumeStory',650,388,203,'E',q.closed?'자유 탐사':'메인 이어가기',true);
   if(y)for(const b of ui.buttons)b.y+=y;
   g.restore()
 }
 return {bookmark,spread}
}
