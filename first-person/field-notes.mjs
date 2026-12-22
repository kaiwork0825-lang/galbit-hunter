import {drawCase,evidenceBoard} from './inquiry/board.mjs';
import {stoneUI,possible,pebbleView,touchStone} from './solbaram/third-stone.mjs';
import {beforeStep} from './solbaram/before-step.mjs';
import {supperInput,dinnerLink,offerSupper,supperPage} from './shared-supper.mjs';
import {bankInput,bankView,bankPage} from './bank-listen.mjs';
import {listenWest,westPage,westView,traceSite,westMouse} from './west-listen.mjs';
import {stillStone,stonePlan,stonePage} from './still-stone.mjs';
import {takeReed,reedNote} from './dry-reed.mjs';
import {leafRace,floatPage} from './leaf-race.mjs';
import {notebookGlass} from './lake-glass.mjs';
import {treePage} from './tree-study.mjs';
import {habitatText,habitatStamp,siteHour,fenAtlas} from './fen-stamps.mjs';
import {bearing} from './bearings.mjs';
import {comparePages} from './watercolours.mjs';
import {atan2,abs,sin,cos,clamp,smooth,hypot,PI,max,floorY} from './land.mjs';

// Preserve StoryUI's 960 x 540 ink, lettering, artwork, and actual hit
// boxes. Leave the left side open so an illustration can be compared to
// the evidence in the world while making a choice.
function notes(g,c,t,m,{cut,rect,label,panel,btn}){
 if(m.asking&&m.node?.work)return evidenceBoard(g,c,t,m,{cut,rect,label,panel,btn});
 if(m.asking&&m.node?.test==='pair')return comparePages(g,c,t,m,{cut,rect,label,panel,btn});
 if(!m.closeView)return false;
 if(supperPage(c,m,{cut,rect,label}))return true;
 if(stoneUI(c,m,{g,cut,label,btn}))return true;
 if(bankPage(c,m,{g,cut,label,btn}))return true;
 if(westPage(c,m,{g,cut,label,btn}))return true;
 if(stonePage(c,m,{g,cut,label,btn})||floatPage(c,m,{g,cut,label}))return true;
 const n=m.node,asking=m.asking,touch=c.pointer.touch;
 const gold='#ffd176',paper='#ffeac0',mint='#b1dfbb',ink='#35241b';
 const x=570,w=365,l=x+19,r=x+w-19,mid=x+w/2;
 const rows=asking?m.test[1].length:0;
 const straw=reedNote(c,m),pool=n.id==='water'&&m.at===0;
 const cairn=possible(c,m)&&!m.bringStone;
 const west=traceSite(m),water=n.id==='bank'&&m.bankOffer;
 const stoneWord=m.bringStone==='kept'?'돌 하나가 주머니 안에서 나침반에 닿는다.':'두 돌 위에 내 돌을 포갰다. 나도 이제 여기 왔어.';
 const trace=pool&&m.bringStone?stoneWord+' 바위에 내려앉은 물방울이 깃털 끝에 맺혔다.':m.sawEyes?'수면 위의 두 눈이 줄곧 이쪽을 보고 있었다. 기슭을 따라가며 건너편의 누운 갈대를 찾자.':west?m.sawPass?'서쪽으로 풀이 갈라졌다. 저 둑의 버들잎 위에도 놈의 발자국이 남았을까?':'서쪽에서 풀 스치는 소리가 들린다. 밤새 물에 잠겼던 버드나무 둑을 먼저 살펴보자.':null;
 const quiet=n.id==='pages'&&!m.at&&m.howFound?(m.howFound==='me'?'먼저 부른 사람이 사는 거였지. 내일부터라고 우겼는데. 나 아직 너한테 한 잔 빚졌다.':'그날 네가 먼저 불었잖아. 내일부터라며 웃더니. 도윤아, 네 잔은 내가 가져갈게.'):null;
 const thread=n.id==='den'&&m.at===1&&m.mendedCuff?'칼집에 실 한 올이 걸려 있다. 네 소매를 기운 색이다. 동쪽 잣나무에도 이 눈금과 같은 자국이 있을까.':null;
 const story=asking?[]:MenuArt.wrap(g,thread||quiet||trace||straw?.line||m.answer||m.lines[m.at],w-43,18,'journal');
 const reading=n.id==='lair',reveal=reading&&m.at>0;
 const compare=n.id==='den'&&m.at===1;
 const earlier=c.hisView?.offered(m);
 const laces=c.backtrack?.lace?.available(m);
 const pack=n.id==='pack'&&!m.at&&!asking&&m.solved;
 const winter=n.id==='drift'&&!m.at&&!asking;
 const h=asking?207+rows*86:(winter||earlier||pack||laces?49:0)+(dinnerLink(m)?98:0)+(cairn?49:0)+(water||west||pool||straw&&!straw.done?49:0)+259+max(2,story.length)*26+(reading?51:compare?81:0);
 const y=Math.round((540-h)/2);
 panel(x,y,w,h);
 rect(x+2,y+5,3,h-10,'#604028');
 cut(x-4,y+18,8,24,'#a77848',2);cut(x-4,y+h-42,8,24,'#a77848',2);
 label(n.id==='pages'?'남겨진 흔적':'메인  ·  도윤의 수첩',l,y+26,15,gold,'left',177,'journal');
 label((t.q.chapter+1)+'장  ·  '+Districts.areas[t.q.chapter].name,r-42,y+26,14,'#d6b78f','right',168);
 btn(r-25,y+12,30,28,'×',-1);
 rect(l,y+47,w-38,1,'#89623a');
 if(asking){
   label(m.test[0],mid,y+79,19,paper,'center',w-32,'journal');
   for(let i=0;i<rows;i++){
     const top=y+106+i*86,selected=m.cursor===i;
     const edge=selected?'#ffe198':'#8e6841';
     cut(l,top+2,w-38,77,'#170f0b',4);
     cut(l,top,w-38,77,edge,4);
     cut(l+1,top+1,w-40,75,selected?'#daa15b':'#4b3729',4);
     cut(l+6,top+5,104,67,'#ecd09b',3);
     g.save();g.beginPath();g.rect(l+6,top+5,104,67);g.clip();
     g.translate(l+57,top+38);g.scale(2.5,2.5);
     if(n.test==='wolf'&&i===1){
       // Two overlapping dog prints, as named by the original choice.
       g.scale(.771,.771);
       g.translate(-6,3);StoryArt.comparison(g,t,'wolf',0,m.time);
       g.translate(12,-6);StoryArt.comparison(g,t,'wolf',0,m.time)
     }else StoryArt.comparison(g,t,n.test,i,m.time);
     g.restore();
     label(String(i+1),l+131,top+39,16,selected?ink:gold,'center',22);
     label(m.test[1][i],l+153,top+39,16,selected?ink:paper,'left',167);
     m.buttons.push({x:l,y:top,w:w-38,h:77,i})
   }
   if(!m.wrong&&!touch){
     const at=y+h-49;
     for(const [dx,key] of [[-111,'↑'],[-83,'↓'],[21,'E']]){
       cut(mid+dx,at-11,24,23,paper,3);
       label(key,mid+dx+12,at,15,ink)
     }
     label('고르기',mid-50,at,15,mint,'left');
     label('확인',mid+56,at,15,mint,'left');
     return true
   }
   const msg=m.wrong?m.test[3]:'현장과 일치하는 그림을 누르세요.';
   const advice=MenuArt.wrap(g,msg,w-44,15);
   advice.forEach((v,i)=>label(v,mid,y+h-47+(i-(advice.length-1)/2)*19,15,m.wrong?gold:mint,'center',w-39))
 }else{
   if(compare){
     label(n.name,l,y+74,19,gold,'left',182);
     const total=treePage(g,t.q,l,y+99,w-38,m.cutAge??0);
     label(total===3?'눈금 세 개를 새겼다':'칼집에 새기기  '+total+' / 3',r,y+74,14,mint,'right',159)
   }else{
     cut(l,y+65,94,89,'#e2bf86',4);
     g.save();g.beginPath();g.rect(l,y+65,94,89);g.clip();
     g.translate(l+46,y+111);g.scale(2.5,2.5);
     if(n.evidence||n.work)drawCase(g,n,t.q,m.time);
     else if(reading)habitatStamp(g,m.site.id);
     else if(n.id==='charcoal'){
       const b=(x,y,w,h,ink)=>{g.fillStyle=ink;g.fillRect(x,y,w,h)};
       b(1,-14,7,9,'#553427');b(0,-15,9,2,'#40251b');
       for(let j=0;j<6;j++){
         const w=15-Math.floor(j*j*.334),top=7-3*j;
         b(-w,top,2*w+1,3,'#422922');
         for(let k=-w+1;k<w-1;k+=5)b(k,top,Math.min(4,w-k),2,j%2?'#825031':'#98603b')
       }
       b(-6,2,13,8,'#251a1a');b(-4,-1,9,3,'#251a1a');
       for(let j=0;j<5;j++)b(-7+j*4,8+j%2*2,3,2,j%2?'#4d3431':'#311f1f');
       b(3,-11,2,5,'#877732');b(-9,-7,8,2,'#8a7631');
       b(-14,11,26,1,'#ab7441')
     }else if(n.id==='post'){
       const b=(x,y,w,h,ink)=>{g.fillStyle=ink;g.fillRect(x,y,w,h)};
       b(-9,-13,5,26,'#6a3b22');b(-8,-11,2,23,'#a85b33');
       b(-10,-13,7,2,'#543324');b(-9,-10,5,5,'#aa361f');
       for(let i=0;i<21;i++){
         const top=Math.round(1.291*sin(i*.406-m.time*3.14)+.193*i);
         b(-10+i,top-4,1,7,'#792e24');b(-10+i,top-3,1,5,i%7<3?'#c13e24':'#a22a1b');
         b(-10+i,top+1,1,1,'#ffa648')
       }
       b(-4,-4,3,9,'#8d3326');b(-3,4,3,4,'#c64529');
       b(-3,8,3,1,'#ffe59b')
     }else if(n.glyph==='fur'){
       // The bundle in the notebook shows the same band as the specimen.
       for(let i=0;i<11;i++){
         const d=i-5;
         for(let j=0;j<23-abs(d);j++){
           g.fillStyle=j<5?'#fff2c9':j>14&&j<19?'#39231f':i%2?'#b15b26':'#da8431';
           g.fillRect(Math.round(-3+d*(.61+j*.022)+.34*j+1.47*sin(.29*j)),j-11,2,1)
         }
       }
       for(let j=0;j<9;j++){
         g.fillStyle=j%2?'#6d3923':'#824b25';
         g.fillRect(-9+j,-4-Math.round(j*.236),3,2)
       }
     }else StoryArt.icon(g,n.glyph,m.time);
     g.restore();
     label(n.name,l+113,y+95,20,gold,'left',w-155);
     const wInfo=n.id==='post'?Moontrail.wind(c):null;
     const result=straw&&!straw.search?(straw.done?'갈대 책갈피':'불쏘시개 한 줌'):n.id==='burr'?(m.at?'도윤의 표본과 대조':'털 표본 채취'):n.id==='pages'?(m.at?'기름종이 수첩':'찌그러진 양철잔'):reading?habitatText(m.site.id):wInfo?'바람이 '+bearing(atan2(wInfo.x,-wInfo.y))+'쪽으로 분다':m.solved?'그림 대조 완료':'현장 관찰';
     label(result,l+113,y+130,15,mint,'left',w-161);
   }
   story.forEach((v,i)=>label(v,l+1,y+188+(compare?81:0)+i*26,18,paper,'left',w-42,'journal'));
   if(reading){
     if(reveal)siteHour(m.site.id,l,y+h-119,w-38,{cut,rect,label});
     else{
       cut(l,y+h-119,w-38,39,'#191514',3);
       label('활동지 조사',l+11,y+h-99,15,'#dabf94','left');
       for(let j=0;j<3;j++){
         const cx=r-94+j*31,cy=y+h-100;
         cut(cx-9,cy-9,19,19,j===t.q.visits.length?gold:'#735842',3);
         if(j>=t.q.visits.length)cut(cx-7,cy-7,15,15,'#241711',2);
         if(j<=t.q.visits.length){
           g.save();g.translate(cx,cy);g.scale(.572,.572);StoryArt.paw(g,'moon',j<t.q.visits.length?ink:gold);g.restore()
         }
       }
     }
   }
   if(laces&&m.lostPath)label('길이 가려졌다. 나무부터 살피자.',l,y+h-99,16,'#ffdc99','left');
   else if(laces)btn(l,y+h-115,w-38,38,(touch?'':'F   ')+(compare?(m.mendedCuff?'그날 아침 다시 보기':'도윤의 소매 기워 주기'):m.laces?'다시 함께 걷기':'도윤과 내려온 길'),56);
   if(pack)btn(l,y+h-115,w-38,38,(touch?'':'F   ')+(m.heardTheCub?'다시 보기':'재인이 본 어젯밤'),53);
   if(dinnerLink(m)){
     if(m.noCupTrail)label('길이 잠겼다. 수첩을 먼저 챙기자.',l,y+h-145,16,'#ffdc99','left');
     else btn(l,y+h-164,w-38,38,(touch?'':'Q   ')+(m.howFound?'첫 약속 다시 걷기':'두 번의 신호  ·  첫 사냥'),26);
     offerSupper(m,touch,btn,l,y+h-115,w-38)
   }
   if(water)btn(l,y+h-115,w-38,38,(touch?'':'Q   ')+(m.sawEyes?'물결 다시 보기':'몸을 낮춰 수면 살피기'),42);
   if(west)btn(l,y+h-115,w-38,38,(touch?'':'Q   ')+(m.sawPass?'다시 살펴보기':'고개 들어 소리 따라가기'),39);
   if(cairn)btn(l,y+h-164,w-38,38,(touch?'':'Q   ')+'도윤이 포갠 두 돌',44);
   if(pool)btn(l,y+h-115,w-38,38,(touch?'':'F   ')+(m.sawAlarm?'할미새 다시 기다리기':'숨죽이고 기다리기'),38);
   if(straw&&!straw.done){
     const line=straw.search?straw.title:straw.placing?'수첩으로 돌아가기':'도로 내려놓기';
     btn(l,y+h-115,w-38,38,(touch?'':'F   ')+line,37)
   }
   if(earlier)btn(l,y+h-115,w-38,38,(touch?'':'Q   ')+(m.pushedAway?'그날 밤 다시 보기':'도윤의 눈으로 보기'),84);
   if(winter){
     if(m.coldTrail)label('눈길이 끊겨 있다. 산막으로 가자.',l,y+h-96,17,'#ffdc99','left');
     else btn(l,y+h-115,w-38,38,(touch?'':'F   ')+(m.front?'다시 걷기':'도윤과 걷던 눈길'),26)
   }
   rect(l,y+h-67,w-38,1,'#715234');
   label((m.at+1)+' / '+m.lines.length,l+2,y+h-34,15,'#d7b38a','left');
   const next=straw&&!straw.search&&!straw.done?(straw.placing?'계속 보기':'한 줄기 끼우기'):n.id==='burr'?(m.at?'표본 챙기기':'수첩과 맞춰 보기'):n.id==='pages'?(m.at?'수첩 챙기기':'껍질 살피기'):m.test&&!m.solved?(n.work?'증거 맞추기':'그림 대조'):m.at+1===m.lines.length?'기록하기':'계속 읽기';
   btn(r-174,y+h-52,174,36,(touch?'':'E   ')+next+'  ›',0)
 }
 return true
}

export function investigation(view,c){
 const gesture=beforeStep(view);
 notebookGlass(c);c.stillStone=stillStone;
 c.touchStone=touchStone;
 c.bankInput=bankInput;
 c.listenWest=listenWest;c.westMouse=westMouse;
 c.supperInput=supperInput;
 c.takeReed=takeReed;c.fieldNotes=notes;c.fenAtlas=fenAtlas(c);
 const race=leafRace(view,c);
 let previous,shot,age=0;
 return dt=>{
   const m=c.tale.modal;
   if(!m?.rockSeat)gesture(null);
   view.inspectTool=null;view.uniforms.pressed.value.w=0;
   if(race(m,view.uniforms.clock.value))return true;
   if(!m?.node||m.person||m.film||m.summary){previous=null;return false}
   if(previous!==m){
     previous=m;shot=-1;
     const root=view.scene.getObjectByName(m.node.id==='lair'?m.site.name:m.node.name);
     m.closeView=root?.userData.inspect
   }
   const plans=m.closeView;
   if(!plans)return false;
   const i=Math.min(plans.length-1,m.asking?0:m.at+(m.solved?1:0));
   if(i!==shot){shot=i;age=0}
   age+=dt;
   const p=stonePlan(m,plans[i]),e=view.eye;
   if(p.press)view.uniforms.pressed.value.set(p.x,p.y-.015,p.z,p.press*p.press);
   // Cut on interaction, followed by a very short lean. No change to the
   // character, aim or simulation. The lens stays level, including mirrors.
   const settle=1-smooth(0,.56,age);
   const radius=p.radius*(1+.112*settle);
   const x=p.x+sin(p.yaw)*radius,z=p.z+cos(p.yaw)*radius;
   const h=max(floorY(x,z)+.25-p.y,p.h+.064*settle);
   const fov=p.fov+2*settle;
   const slope=(p.bias??.396)*e.aspect*Math.tan(PI*fov/360);
   const shift=Math.asin(clamp(slope*hypot(radius,h)/(radius*hypot(1,slope)),0,.94));
   e.position.set(x,p.y+h,z);
   e.rotation.set(-atan2(h,radius*cos(shift)),p.yaw-shift,0,'YXZ');
   e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld();
   if(m.stones)pebbleView(m,e);
   if(m.tide)bankView(m,e);
   if(m.west)westView(m,e,dt);
   if(m.rockSeat)gesture(m);
   if(p.cuts)m.cutAge=age;
   if(p.cuts&&age<2.84)view.inspectTool={time:age,points:p.cuts,eye:e};
   return true
 }
}
