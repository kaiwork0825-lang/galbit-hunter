import {chapterTrail} from './chapter-trail.mjs';
import {contour,sceneName} from './chapter-map.mjs';
import {direction,recap} from './casebook.mjs';

const {min,max,round}=Math;
const length=r=>round(r.metres).toLocaleString('ko-KR')+' m';
const gold='#ffd176',paper='#ffeac0',mint='#b4e3b7';
function nextLine(i,p,q){
 const steps=Storyline.chapters[i].steps;
 if(p.length===4)return [
    '어두워지면 녀석은 이 굴을 비운다.',
    '해 질 녘에 다시 오면 먹이를 찾아온 놈을 볼 수 있겠다.',
    '여기서 새벽을 기다리면 녀석이 물을 마시러 오겠지.',
    '놈은 먹이를 숨겨 두고 어두워진 뒤에 되돌아온다.',
    '깊은 밤이면 놈은 이 경계를 따라 돈다.'
 ][p[3]];
 if(steps[p[2]]?.referral)return Storyline.trail[i][2];
 const next=steps[p[2]+1]||Storyline.chapters[i+1]?.steps[0];
 return next?recap(next.id,q):'도윤의 그림 곁에 마지막 한 장을 그렸다. 이제 집으로 돌아갈 시간이다.'
}

export function chapterPath(c){
 const trail=chapterTrail(c);
 let active=false,section=0,pick=-1,cache,seen,openedAt=0;
 const book=()=>c.book?.opened&&c.book.tab===4&&!c.book.page&&!c.book.contact;
 function map(i){
   const row=trail.get(i);
   if(!row?.points.some(Boolean))return null;
   // The summary and the open journal pause travel. Repaint the woodcut
   // on the next opening if even the unsampled tip has moved in between.
   if(cache!==row||seen!==row.metres||cache?.points.length!==sheet?.count){
      cache=row;seen=row.metres;sheet=contour(row,340,216);sheet.count=row.points.length
   }
   return sheet
 }
 let sheet;
 function select(j){
   const last=(map(section)?.pins.length||0)-1;
   pick=j<0?last:j>last?0:j;
   MarshAudio.play('page')
 }
 function turn(i){
   section=max(0,min(c.tale.q.chapter,i));pick=(map(section)?.pins.length||0)-1;
   openedAt=c.book.time;MarshAudio.play('page')
 }
 function show(){
   if(!book()||c.letters?.active||c.reports?.active||c.collection?.active)return;
   const i=c.book.index;
   // Immediately after a handover L opens on the new destination. The
   // ink is still on the preceding leaf until the first walk in this one.
   active=true;turn(i===c.tale.q.chapter&&i>0&&!trail.get(i)&&trail.get(i-1)?i-1:i)
 }
 function hide(){
   if(!active)return;
   active=false;MarshAudio.play('page')
 }
 function key(code){
   if(!active){
     if(code!=='KeyF'||!book()||c.letters?.active||c.collection?.active||c.reports?.active)return false;
     show();return active
   }
   if(['Escape','KeyF','KeyL','Backspace','KeyE','Enter','KeyN'].includes(code))hide();
   else if(['KeyA','ArrowLeft'].includes(code)&&section>0)turn(section-1);
   else if(['KeyD','ArrowRight'].includes(code)&&section<c.tale.q.chapter)turn(section+1);
   else if(['KeyS','ArrowDown'].includes(code))select(pick+1);
   else if(['KeyW','ArrowUp'].includes(code))select(pick-1);
   else if(/^Digit[1-6]$/.test(code)&&+code[5]<=map(section)?.pins.length)select(+code[5]-1);
   return true
 }
 function render(g,d){
   if(!active||!book())return false;
   const {text,lines,hit,button,rule,cut,ink,dull,cream,green,red}=d;
   const touch=c.pointer.touch,i=section,row=trail.get(i);
   const m=map(i),pins=m?.pins||[],age=c.book.time-openedAt;
   const title=Storyline.chapters[i].title,area=Districts.areas[i].name;
   text('걸어온 길',100,76,24,ink);
   text(area,442,76,18,green,'right');
   rule(99,98,344);
   text((i+1)+'장   '+title,100,124,19,ink,'left',240);
   if(row)text(length(row),443,124,17,red,'right',94,'ui');
   cut(98,148,346,222,'#8e582e',4);cut(99,149,344,220,'#553b25',3);
   if(m){
      m.paint(g,101,151,1,pick,age);
      for(const [j,{u,v}] of pins.entries())hit(101+u-12,151+v-12,24,24,()=>select(j))
   }else{
      StoryUI.vignette(g,i,100,220,c.book.time);
      text('이 장에 남긴 발자국이 없다.',271,326,16,cream,'center',328)
   }
   text('메인 추적 중 직접 걸은 구간만 표시',271,392,15,dull,'center',342);
   rule(100,416,343);
   button(99,434,166,38,(touch?'‹  ':'←  ')+'이전 장',()=>turn(i-1),false,i===0);
   button(277,434,166,38,'다음 장  '+(touch?'›':'→'),()=>turn(i+1),false,i===c.tale.q.chapter);
   text('이 길에서',517,76,21,ink);
   button(707,55,154,35,(touch?'':'Esc  ')+'수첩으로',hide);
   rule(517,98,343);
   for(let j=0;j<pins.length;j++){
     const item=pins[j],y=107+j*(pins.length>6?34:37),on=pick===j;
     const hot=hit(517,y,344,34,()=>select(j));
     cut(517,y,344,34,on?green:hot?'#e3ae69':'#69361016',3);
     text(''+(j+1),538,y+17,16,on?gold:red,'center',24,'ui');
     text(sceneName(i,item.p),561,y+17,16,on?cream:ink,'left',274);
     text('›',843,y+17,17,on?cream:dull,'center',19)
   }
   if(!pins.length){
      const current=!c.tale.q.closed&&i===c.tale.q.chapter;
      text(current?'첫 기록을 남기기 전':'이 지도를 그리기 전의 이야기',519,145,19,green);
      lines(current?'메인 이야기를 따라 사람을 만나거나 흔적을 조사하면 그 자리에 번호가 생긴다.':'예전에 지나온 길은 기억만으로 그려 넣지 않았다. 수첩 본문에 당시의 기록이 남아 있다.',519,187,332,17,25,dull)
   }
   rule(518,347,342);
   if(pins[pick]){
     text('그때 알게 된 것',519,373,15,green);
     lines(nextLine(i,pins[pick].p,c.tale.q),519,404,338,17,23,ink)
   }
   if(!touch&&pins.length>1)text('↑  ↓    기록 고르기',859,477,14,dull,'right',203,'ui');
   return true
 }
 function tabs(b,{button}){
   if(b.page)return false;
   button(99,424,90,29,'이야기',()=>b.page=0,true);
   button(195,424,121,29,(c.pointer.touch?'':'F  ')+'걸어온 길',show);
   button(322,424,121,29,'간직한 것들',()=>b.page=1);
   return true
 }
 function finish(g,t,m,{cut,rect,label,panel,btn}){
   const i=m.chapter-1,r=trail.get(i),a=map(i);
   if(!a)return false;
   const n=t.current,p=n.person!==undefined?t.mark():null;
   const touch=c.pointer.touch;
   rect(0,0,960,540,'#15111091');
   panel(84,54,792,429);
   rect(477,77,1,382,'#7e5636');rect(479,77,1,382,'#1a1009');
   label((i+1)+'장  ·  '+m.title,105,93,21,gold,'left',273,'journal');
   label('마침',444,93,16,mint,'right',66);
   cut(102,123,346,222,'#ae814b',4);cut(103,124,344,220,'#4b2a16',3);
   const u=min(1,max(0,(m.time-.12)/2.51));
   a.paint(g,105,126,u*u*(3-2*u));
   label('걸어온 길',105,371,17,paper,'left');
   label(length(r),445,371,17,gold,'right',154);
   rect(105,397,340,1,'#865d39');
   label(touch?'이야기 수첩에서 지나온 길 다시 보기':'L  수첩에서  F  로 지나온 길 다시 보기',275,433,15,'#e8c79d','center',340);
   label((m.chapter+1)+'장  '+t.chapter.title,510,93,21,gold,'left',233,'journal');
   label(Districts.areas[m.chapter].name,851,93,16,mint,'right',111);
   StoryUI.vignette(g,m.chapter,509,123,m.time);
   const rows=MenuArt.wrap(g,Storyline.trail[i]?.[2]||recap(n.id,t.q)||t.chapter.lead,338,17,'journal');
   rows.forEach((line,j)=>label(line,510,227+j*23,17,paper,'left',341,'journal'));
   let x=510;
   if(p){
     cut(509,295,62,62,'#aa7848',4);cut(511,297,58,58,'#6e5137',3);
     Conversation.portrait(g,p,513,299,54);x=584;
     label(Quests.bearing(c.hero,p)+'  ·  '+round(Ecology.dist(c.hero,p)/8)+' m',x,341,16,mint,'left',263)
   }
   // Separate the village from the action: don't squeeze both beside a portrait.
   const action=direction(c,p),village=Districts.areas[m.chapter].village;
   const start=p&&action.startsWith(village+' · ');
   label(start?action.slice(village.length+3):action,x,313,17,paper,'left',851-x);
   if(start)label(village,851,341,15,paper,'right',128);
   if(!p&&i===6)label(touch?'은신 후 조사  ·  부들 씨앗으로 바람 읽기':'C로 몸을 낮추고 E로 부들 씨앗 날리기',510,346,15,mint,'left',341);
   rect(509,371,342,1,'#825834');
   label(m.supplies,680,395,15,gold,'center',344);
   btn(509,419,342,41,(touch?'':'E   ')+'수첩에 남기고 계속  ›',0);
   return true
 }
 return {...trail,tabs,key,render,finish,hide,get active(){return active},get selection(){return [section,pick]}}
}
