import {supperAlbum,dinnerItem} from './supper-album.mjs';
import {raced} from './river-ink.mjs';
import {magnifier,drawGlass,shelfKey} from './lake-glass.mjs';
import {study} from './watercolours.mjs';
import {articleRenderer} from './articles.mjs';
import {clamp,smooth,damp} from './land.mjs';

const gold='#ffcd7c',paper='#ffedcc',ink='#291d18',red='#85351f';
function notes(){
 const log=[
  [0,'pages','기름종이에 싼 수첩의 속표지. 오른쪽 앞발에서 바깥쪽 발가락 하나가 비어 있다.'],
  [1,'burr','물길 너머 가시덤불에 걸려 있었다. 밝은 뿌리에서 황갈색으로 이어지다 끝에 검은 띠가 돈다.'],
  [2,'name','한솔이 기억하는 범. 앞발에 발가락이 셋뿐이고 왼쪽 귀는 반달 모양으로 찢겼다.'],
  [3,'watch','폭포 앞 깃대에서 본 범. 물안개가 걷힐 때 왼쪽 귀와 어깨의 흰 흉터가 보였다.'],
  [4,'compare','두 물자리에 남은 그림. 유림과 나란히 놓고 보니 한쪽의 귀와 오른발이 한솔의 그림과 같았다.'],
  [5,'hut','백준이 맡아 두었던 황동 열쇠. 눈 덮인 산막으로 가는 길이 이 작은 열쇠에 달렸다.'],
  [6,'echo','장화 뒤꿈치의 무늬를 끊고 범의 발자국이 찍혔다. 내가 지나간 길을 따라오고 있었다.'],
  [7,'farewell','도윤이 남긴 그림 옆에 내가 본 반달귀를 그렸다. 내일은 내가 커피를 살 차례다.']
 ];
 const entries=new Map();
 for(const [zone,id,text] of log){
   const n=Storyline.chapters[zone].steps.find(v=>v.id===id);
   entries.set(n.relic,{zone,place:n.name,text})
 }
 Storyline.keepsakes.forEach((name,i)=>{
   entries.set(name,{zone:5,place:'도윤의 산막',text:SnowCabin.pages[i].join(' ')})
 });
 return entries
}
function cue(name){
 if(name==='황동 열쇠')MarshAudio.play('lodgeKey');
 else if(name==='찌그러진 양철잔')MarshAudio.play('tinLift');
 else if(name==='도윤의 엽총')MarshAudio.play('oilWipe');
 else if(name==='접힌 지도')MarshAudio.play('mapFold');
 else MarshAudio.play('page')
}

export function collection(view,c){
 const log=notes(),items=()=>c.tale.q.relics.filter(k=>log.has(k));
 const dinner=supperAlbum(c);
 let glass,slip;
 const river=()=>raced(c.tale.q)&&(selected==='검은 띠가 있는 털'||selected==='마지막 장');
 function unfold(){
   if(slip){
     if(slip.closing==null){slip.closing=age;slip.fold=Math.min(age-slip.time,1.263);MarshAudio.play('page')}
     return
   }
   if(pending||!river())return;
   slip={time:age,played:0,closing:null,last:selected==='마지막 장'};MarshAudio.play('mapFold',-.13)
 }
 const echo=()=>selected==='겹쳐진 발자국'&&c.tale.q.read.includes('echo');
 const night=()=>{if(!pending&&echo())c.hisView.recall()};
 const firstHunt=()=>c.trailMemory&&dinnerItem(selected)&&c.tale.q.read.includes('pages');
 const cups=()=>{if(!pending&&firstHunt())c.trailMemory.recall()};
 const snow=()=>c.trailMemory&&selected==='황동 열쇠'&&c.tale.q.read.includes('drift');
 const winter=()=>{if(!pending&&snow())c.trailMemory.recall()};
 const pairing=()=>selected==='호숫가의 탁본 두 장';
 function inspect(){if(!pending&&pairing())glass=magnifier(age,c.tale.q.lake)}
 function putDown(){glass=null}
 let open=false,selected='',requested='',pending='',close=0,enlarged=false;
 let age=0,rise=0,shift=0,rotate=0,turn=0,last=null,renderer=null;
 const active=()=>open&&c.book.opened&&c.book.tab===4&&c.book.page===1;
 function hide(){
   if(!open)return;
   c.trailMemory?.dismiss();c.hisView?.dismiss();
   dinner.clear();slip=glass=null;open=false;pending='';rotate=turn=0;close=0;enlarged=false;
   if(selected==='찌그러진 양철잔')MarshAudio.play('tinSet');
   else MarshAudio.play('page');
   c.pointer.inside=false
 }
 function show(k){
   const list=items();
   if(!list.length)return;
   if(!list.includes(k))k=list.includes(last)?last:list.at(-1);
   slip=glass=null;selected=requested=last=k;open=true;age=rise=shift=rotate=turn=close=0;
   pending='';enlarged=false;cue(k)
 }
 function toTable(){
   const k=items().find(dinnerItem);
   if(!k)return;
   show(k);dinner.start()
 }
 function change(direction){
   const list=items();
   if(list.length<2)return;
   const i=list.indexOf(requested);
   requested=list[(i+direction+list.length)%list.length];
   if(requested===selected){pending='';return}
   if(!pending)shift=0;pending=requested
 }
 function zoom(){
   enlarged=!enlarged;turn=0
 }
 function key(code){
   if(!active()){
     if(c.book.opened&&!c.book.contact&&c.book.tab===4&&c.book.page===1){
       if(code==='KeyF'&&items().length){show();return true}
       if(code==='KeyQ'&&items().some(dinnerItem)){toTable();return true}
     }
     return false
   }
   if(c.trailMemory?.fromBook){
     if(['Escape','Backspace','KeyL','KeyN','KeyQ'].includes(code))c.trailMemory.dismiss();
     return true
   }
   if(c.hisView?.bookInput(code))return true;
   if(code==='KeyQ'&&echo()){night();return true}
   if(code==='KeyQ'&&snow()){winter();return true}
   if(dinner.page){dinner.press(code);return true}
   if(code==='KeyR'&&firstHunt()){cups();return true}
   if(code==='KeyQ'&&dinnerItem(selected)&&!pending){dinner.start();return true}
   if(slip){
     if(['KeyQ','Escape','KeyE','Enter','Space','KeyF','Backspace'].includes(code))unfold();
     else if(['KeyL','KeyN'].includes(code))hide();
     return true
   }
   if(code==='KeyQ'&&river()){unfold();return true}
   if(glass){shelfKey(glass,code,age,putDown);return true}
   if(code==='KeyQ'&&pairing()){inspect();return true}
   if(['Escape','KeyN','KeyL','KeyF','Backspace'].includes(code)){
     if(enlarged&&code==='Escape')zoom();else hide()
   }else if(['ArrowRight','KeyD'].includes(code))change(1);
   else if(['ArrowLeft','KeyA'].includes(code))change(-1);
   else if(['KeyE','Enter','Space'].includes(code))zoom();
   else if(['ArrowUp','KeyW'].includes(code))turn=clamp(turn+.53,-1,1);
   else if(['ArrowDown','KeyS'].includes(code))turn=clamp(turn-.53,-1,1);
   return true
 }
 function update(dt){
   if(!active()){open=false;dinner.clear();return}
   if(c.trailMemory?.fromBook||c.hisView?.page)return;
   if(dinner.page){dinner.page.time+=dt;return}
   if(!items().includes(selected)){hide();return}
   age+=dt;
   if(slip){
     if(slip.closing!=null){
       if((age-slip.closing)*2.52>=slip.fold)slip=null
     }else{
       const t=age-slip.time-1.18,q=c.tale.q;
       while(slip.played<2&&t>=.426+slip.played*.563){
         const side=(q.leafRace==='willow'?1:-1)*(slip.played?-1:1);
         if(dt<.45)MarshAudio.grove('float',c.hero.x/8+.95*side,c.hero.y/8-.7,.42);
         slip.played++
       }
     }
   }
   if(pending){
     shift+=dt;
     if(shift>.183||rise<.02){
       selected=last=pending;pending='';shift=age=0;rotate=turn=0;cue(selected)
     }
   }
   rise=smooth(.012,.524,age)*smooth(.182,0,shift);
   close=damp(close,+enlarged,10.18,dt);
   rotate=damp(rotate,turn,7.7,dt)
 }
 function paint(){
   if(!active())return;
   renderer??=articleRenderer(view,c);
   if(slip){
     const t=slip.closing==null?age-slip.time:slip.fold-(age-slip.closing)*2.52;
     renderer.paint(slip.last?'다시 펼친 여울강 쪽지':'여울강 쪽지',t,smooth(.012,.453,t),1,0,slip.closing!=null)
   }else renderer.paint(selected,age,rise,close,rotate)
 }
 function shelf(b,{text,hit,cut,button,ink,dull,green}){
   const list=items();
   if(!list.length)return false;
   if(list.some(dinnerItem)){
     button(639,51,82,31,(c.pointer.touch?'그날 ':'Q  ')+'저녁',toTable);
     button(729,51,82,31,(c.pointer.touch?'':'F  ')+'꺼내기',()=>show())
   }else button(669,51,144,31,(c.pointer.touch?'':'F  ')+'꺼내 보기',()=>show());
   for(let i=0;i<list.length;i++){
     const k=list[i],x=516+i%2*175,y=132+Math.floor(i/2)*26;
     const on=hit(x,y,172,26,()=>show(k));
     const seen=last===k;
     cut(x,y,172,25,on?'#ca9657':seen?'#7795615c':'#81591b12',3);
     text(String(log.get(k).zone+1),x+11,y+12,13,on?ink:seen?green:red,'center',19,'ui');
     text(k,x+23,y+12,15,ink,'left',128);
     text('›',x+160,y+12,17,on?ink:dull,'center',15,'ui')
   }
   return true
 }

 function render(g,{word,hit,rect,cut}){
   if(!active())return false;
   if(c.trailMemory?.fromBook)return c.trailMemory.paintBook(g,{word,rect,cut});
   if(c.hisView?.paintBook(g,{word,hit,rect,cut}))return true;
   if(dinner.page)return dinner.render({word,hit,rect,cut});
   const list=items(),k=selected,i=list.indexOf(k),note=log.get(k);
   if(!note)return false;
   const {zone,place}=note,touch=c.pointer.touch;
   const q=c.tale.q,tie=k==='기름종이 수첩'&&q.read.includes('ledge')?q.answers?.ledge:null;
   const plume=tie===1&&q.returnedQuill?'산장으로 돌아가 도윤이 소식을 전했다. 은경이 지팡이에서 붉은 깃을 풀어 줬다.':tie===0?'은경이 두 깃을 다 건넸다. 붉은 실이 도윤이 것, 연두색이 내 것.':
      tie===1?'내 깃만 끼웠다. 도윤이 몫은 구름재 산장에 있다. 은경이 지팡이에 묶어 두었다.':'';
   const text=plume?'도윤이 그린 오른발. 바깥쪽 발가락 하나가 비어 있다. '+plume:echo()&&c.tale.q.missedSleeve?
      '내 장화 뒤축을 덮은 오른발. 그날은 도윤이 먼저 돌아섰다. 소매를 붙들었던 장갑에 초록 실 한 올이 남았다.':snow()?(c.tale.q.joinedHands?
      '장갑에 묻은 눈이 녹을 때까지 내 손을 놓지 않았다. 그 겨울, 우리는 번갈아 길을 내며 산막까지 걸었다.':
      '백준이 맡아 둔 산막 열쇠다. 그 겨울에도 눈이 깊어서 도윤과 번갈아 길을 냈다.') :zone===0&&c.tale.q.lastBite?note.text+
      (c.tale.q.lastBite==='half'?' 그날 저녁, 고기 한 점을 반씩 나눠 먹었다.':' 그날은 내가 큰 걸 받았다. 다음은 네 차례야.'):note.text;
   const write=(v,x,y,size=16,col=paper,align='left',w=275,font)=>{
     word(v,x,y,MenuArt.fit(g,v,w,size,13,font),col,align,0,font)
   };
   function button(x,y,w,label,fn,on=false){
     const hot=hit(x,y,w,42,fn);
     cut(x,y+2,w,42,'#160e0cbd',4);
     cut(x,y,w,42,hot||on?gold:'#855934',4);
     cut(x+1,y+1,w-2,40,hot||on?'#e8af63':'#30201bf7',4);
     write(label,x+w*.5,y+20,16,hot||on?ink:paper,'center',w-12)
   }
   if(glass){
     drawGlass(g,c,glass,age,(x,y,w,h,id)=>hit(x,y,w,h,()=>shelfKey(glass,id,age,putDown)),study,true);
     return true
   }
   if(slip){
     button(788,17,147,(touch?'':'Esc   ')+'쪽지 접기',unfold);
     return true
   }
   if(echo())button(510,26,250,(touch?'':'Q   ')+'도윤의 눈으로 보기',night);
   if(snow())button(510,26,250,(touch?'':'Q   ')+'도윤과 눈길 걷기',winter);
   if(river())button(517,26,243,(touch?'':'Q   ')+(selected==='마지막 장'?'여울강 쪽지 다시 보기':'여울강 쪽지 펼치기'),unfold);
   if(firstHunt())button(272,26,219,(touch?'':'R   ')+'두 사람의 첫 사냥',cups);
   if(dinnerItem(k))button(510,26,250,(touch?'':'Q   ')+(c.tale.q.lastBite?'둘이 먹던 저녁 다시 보기':'둘이 나눠 먹던 저녁'),()=>{if(!pending)dinner.start()});
   if(pairing())button(538,26,222,(touch?'':'Q   ')+'돋보기로 대조',inspect);
   button(779,26,155,(touch?'':'Esc  ')+(enlarged?'작게 보기':'수첩으로'),()=>enlarged?zoom():hide());
   if(!enlarged){
     const x=608,y=104,w=326,h=304;
     cut(x-3,y+3,w+6,h+4,'#110d0c87',6);cut(x,y,w,h,'#6c4728',6);
     cut(x+2,y+2,w-4,h-4,'#d69854',5);cut(x+3,y+3,w-6,h-6,'#2f211afc',4);
     cut(x+5,y+6,w-10,h-12,'#261a17da',3);
     write('간직한 것들',x+22,y+33,16,gold);
     write((i+1)+'  /  '+list.length,x+w-23,y+33,15,'#dfbf91','right');
     rect(x+20,y+54,w-40,1,'#815336');
     write(k,x+22,y+88,23,paper,'left',w-41,'journal');
     write((zone+1)+'장  ·  '+Districts.areas[zone].name,x+22,y+124,16,'#bce6c6');
     write(place,x+w-23,y+124,15,'#d9bb8a','right',132);
     const rows=MenuArt.wrap(g,text,w-50,17,'journal');
     const font=rows.length>5?16:17,step=rows.length>5?21:24;
     const lines=font===17?rows:MenuArt.wrap(g,text,w-50,font,'journal');
     lines.forEach((line,j)=>write(line,x+23,y+166+j*step,font,paper,'left',w-44,'journal'));
     for(const j of [y+24,y+h-32]){cut(x-7,j,16,9,'#7b502d',2);rect(x-4,j+2,11,3,'#d79859')}
     if(!touch){
       cut(26,26,226,38,'#241812e5',4);
       write('↑  ↓   손목 기울이기',139,45,15,paper,'center',203)
     }
   }else{
     // Leave the first-hunt shortcut fully visible when zooming both
     // keepsakes, even after all thirteen have been collected.
     const width=firstHunt()?226:286;
     cut(26,26,width,42,'#241812ea',4);
     write(k,44,47,18,paper,'left',width-92,'journal');
     write((i+1)+' / '+list.length,width+8,47,15,gold,'right',61)
   }
   if(list.length>1){
     button(268,472,114,touch?'‹  이전':'←  이전',()=>change(-1));
     button(578,472,114,touch?'다음  ›':'다음  →',()=>change(1))
   }
   button(390,472,180,(touch?'':'E   ')+(enlarged?'작게 보기':'가까이 보기'),zoom,true);
   if(touch){
     button(26,401,103,'기울이기',()=>turn=turn<-.5?0:turn>.5?-1:1)
   }
   hit(47,82,enlarged?866:520,314,zoom);
   return true
 }
 const api={get supper(){return active()?dinner.page:null},get active(){return active()},get item(){return active()?selected:null},get comparing(){return active()?glass:null},get zoomed(){return enlarged},
   key,shelf,render,update,paint,hide};
 c.collection=api;return api
}
