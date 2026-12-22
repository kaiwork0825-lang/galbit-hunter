import {ridgeReturn} from './ridge-return.mjs';
import {atFerry,comingBack,fordStory,nickname,signAtFord} from './ford-return.mjs';
import {wordsFrom} from './witness-lines.mjs';
import {photograph} from './field-eye.mjs';
import {smooth} from './land.mjs';

const watch=i=>Contracts.jobs.find(q=>q.zone===i&&q.type==='watch');
function choice(q,i){
 const n=q?.words?.[i];
 return n===1||n===2?n-1:-1
}
function subject(c,job){
 const active=Requests.ongoing(c,job);
 return active?.sighting||c.frontier.log.find(x=>x.id===job.id)?.survey?.sighting
}
function available(c,p){
 if(!p)return;
 const job=watch(p.zone);
 if(job&&Villagers.spot(job)===p&&(Requests.ready(c,job)||Requests.complete(c,job)||choice(c.tale.q,p.zone)>=0||atFerry(c.tale.q,p)))return job
}

// Conversation is a detour, not a request hand-in. Keep the old selected
// row, portrait and reward callback intact even after a return visit.
export function listenIn(c){
 let session,sheet;
 const pass=ridgeReturn(c);
 const signing=signAtFord(c,returned);
 const written=i=>i===7&&comingBack(c.tale.q)&&!!c.tale.q.fordReturn;
 const heardOtter=i=>i===1&&[1,2].includes(c.tale.q.riverTale);
 const recorded=i=>choice(c.tale.q,i)>=0||written(i)||heardOtter(i);
 const writing=m=>m?.returning&&m.at===0&&m.signedAt!=null&&c.now-m.signedAt<1.99;
 function returned(m,name){
   if(!m.returning||m!==live()||!atFerry(c.tale.q,m.person))return;
   c.tale.q.fordReturn={name,day:c.day,waited:[1,2].includes(c.tale.q.words?.[7])};
   c.saveRequested=true;
   m.at=name?0:1;m.story=fordStory(c.tale.q);m.name=name;
   m.cursor=0;m.t=m.signedAt=c.now;
   MarshAudio.play(name?'glovePick':'page',-.146)
 }
 function close(){
   pass.close();
   if(signing.writing)signing.close();
   if(session)c.speakerLine=null;
   session=sheet=null
 }
 const page=()=>c.book.opened&&c.book.tab===4&&!c.book.page&&!c.book.contact&&!c.chapterPath?.active&&!c.letters?.active;
 const live=()=>session&&c.book.opened&&c.book.contact===session.person?session:null;
 const tab=()=>page()?Math.min(c.tale.q.chapter,c.book.index):-1;
 function back(){
    const had=!!live();
    close();MarshAudio.play(had?'glovePick':'page',-.115)
 }
 function show(person,job,past=false){
   const f=subject(c,job);
   sheet=null;
   const q=c.tale.q,returning=!past&&atFerry(q,person);
   const story=returning?fordStory(q):wordsFrom(job.zone,f,!past&&q.leafOtter);
   if(!returning&&job.zone===0&&q.reedReply)
      story.opening='오리가 휘파람에 대답하던가요? 도윤 씨도 저쪽에서 배를 잡고 웃었어요. 그 뒤론 오리랑 자기 친구 중에 누가 먼저 올지 내기를 걸더군요.';
   const done=returning&&written(7),name=returning?nickname(q):'';
   session={person,job,f,story,returning,t:c.now,at:done?name?0:1:-1,cursor:0,
     past,name};
   c.speakerLine=null;
   MarshAudio.play('glovePick',-.21)
 }
 function respond(i){
   const m=live();
   if(!m||i<0){back();return}
   if(m.at>=0){
     if(i===0)back();
     else if(m.returning){m.at=-1;m.t=c.now;m.cursor=0;m.signedAt=null;MarshAudio.play('page',.12)}
     else show(m.person,m.job,m.past);
     return
   }
   if(m.returning){if(i===0)signing.edit(m);else returned(m,'');return}
   const {q}=c.tale;
   m.at=i;m.t=c.now;m.cursor=0;
   if(m.story.otter){
     q.riverTale=i+1;
     if(i===0)q.stemStory=true;
     c.saveRequested=true
   }else{
     if(!Array.isArray(q.words))q.words=[];
     if(q.words[m.job.zone]!==i+1){q.words[m.job.zone]=i+1;c.saveRequested=true}
   }
   MarshAudio.play('page',-.21)
 }
 function read(i,past=false){
    const q=c.tale.q,job=watch(i),returning=!past&&written(i);
    const otter=!past&&heardOtter(i);
    const ix=returning?nickname(q)?0:1:otter?q.riverTale-1:choice(q,i);
    if(!job||ix<0)return;
    const f=subject(c,job),story=returning?fordStory(q):wordsFrom(i,f,otter);
    sheet={i,person:Villagers.spot(job),job,ix,f,story,returning};
    MarshAudio.play('page',.17)
 }
 function destination(){
    const p=Villagers.spot(watch(7));
    return {point:true,x:p.x,y:p.y,name:'마지막 나루 · 선화'}
 }
 function flag(){
    if(!c.tale.q.closed||tab()!==7||sheet)return false;
    c.waypost.choose(destination());
    return true
 }
 function returnNote(i,d){
    if(i!==7||!c.tale.q.closed)return;
    const p=destination(),other=c.waypost.place();
    const action=c.waypost.same(p,other)?'선화 표시 해제':other?'선화로 표시 변경':'선화 위치 표시';
    d.button(681,292,179,32,(c.pointer.touch?'':'G  ')+action,flag,true)
 }
 function key(code){
    const m=live();
    if(m){
      if(signing.writing)return true;
      if(writing(m)&&!['KeyF','Escape','KeyN','Tab','Backspace'].includes(code))return true;
      if(code==='KeyR'&&canRecall(m)){show(m.person,m.job,!m.past);return true}
      if(['KeyF','Escape','KeyN','Tab','Backspace'].includes(code))back();
      else if(['KeyE','Space','Enter'].includes(code))respond(m.cursor);
      else if(['Digit1','Digit2'].includes(code))respond(+code[5]-1);
      else if(/^Arrow|^Key[ASDW]$/.test(code))m.cursor=1-m.cursor;
      return true
    }
    if(pass.key(code))return true;
    if(code==='KeyF'&&c.book.contact){
      const job=available(c,c.book.contact);
      if(job){show(c.book.contact,job);return true}
    }
    if(sheet&&page()){
      if(['ArrowLeft','ArrowRight'].includes(code)&&(written(sheet.i)||heardOtter(sheet.i))&&choice(c.tale.q,sheet.i)>=0){
         read(sheet.i,sheet.returning||sheet.story.otter);return true
      }
      const eat=['KeyR','Escape','Backspace','KeyE','Enter','Space','KeyL','KeyN'].includes(code);
      if(eat)back();else sheet=null;
      return eat
    }
    if(code==='KeyG'&&flag())return true;
    if(code==='KeyR'&&tab()>=0&&recorded(tab())){
      read(tab());return true
    }
    return false
 }
 function canRecall(m){
    if(m.job.zone===1&&c.tale.q.leafOtter)return true;
    return atFerry(c.tale.q,m.person)&&(choice(c.tale.q,7)>=0||Requests.complete(c,m.job)||Requests.ready(c,m.job))
 }
 function talk(g,d,hit){
   const m=live(),p=c.book.contact;
   if(!m){
     if(pass.talk(g,d,hit))return true;
     const job=available(c,p);
     if(job){
       const x=27,y=27,w=232,h=43,hot=hit(x,y,w,h,()=>show(p,job));
       d.cut(x,y+3,w,h,'#1d1513a2',5);
       d.cut(x,y,w,h,hot?'#ffdd92':'#aa743e',5);
       d.cut(x+2,y+2,w-4,h-4,hot?'#67472a':'#251914f5',4);
       const label=atFerry(c.tale.q,p)?written(7)?'다시 인사하기':'돌아왔다고 말하기':
         p.zone===1&&c.tale.q.leafOtter?'단풍잎 얘기 꺼내기':
         choice(c.tale.q,p.zone)<0?'도윤 얘기 꺼내기':'도윤 얘기 더 듣기';
       d.word((c.pointer.touch?'':'F   ')+label,x+w/2,y+21,17,'#ffdf9d','center',0,'journal')
     }
     return false
   }
   if(writing(m)){
     c.speakerLine=c.conversation.last=null;
     const x=864,y=28,w=66,h=42,hot=hit(x,y,w,h,back);
     d.cut(x,y,w,h,hot?'#67472a':'#251914eb',4);
     d.word(c.pointer.touch?'닫기':'Esc',x+w*.5,y+h*.5,16,'#ffe4ac','center',0);
     return true
   }
   const job=m.job,said=m.story.pair[m.at],follow=!!said;
   const line=follow?said[1]:m.story.opening;
   if(canRecall(m)){
     const x=27,y=27,w=203,h=41,hot=hit(x,y,w,h,()=>show(m.person,m.job,!m.past));
     d.cut(x,y,w,h,'#ad7744',4);d.cut(x+2,y+2,w-4,h-4,hot?'#65442c':'#251914ef',4);
     d.word((c.pointer.touch?'':'R   ')+(m.job.zone===1?m.past?'단풍잎 이야기':'그물 이야기':m.returning?'나가기 전 이야기':'돌아온 뒤 이야기'),x+w/2,y+20,16,'#ffe5ac','center',0,'journal')
   }
   const choices=m.returning?(follow?['이야기 마치기','부르는 이름 바꾸기']:
     ['도윤이가 부르던 이름 적기',m.story.pair[1][0]]):follow?['이야기 마치기','다른 얘기도 듣기']:m.story.pair.map(o=>o[0]);
   Conversation.panel(g,c,d,{
     person:p,line,cursor:m.cursor,tag:m.returning?'마지막 나루  ·  돌아온 사람':'도윤 이야기  ·  '+job.name,page:m.returning?'약속':'도윤',choices,
     objective:follow?{title:'내가 한 말',text:said[0]}:null,
     hit(x,y,w,h,i){
       const hot=hit(x,y,w,h,()=>respond(i));
       if(hot&&i>=0)m.cursor=i;
       return hot
     }
   });
   return true
 }
 function label(i,d){
   if(!page()||!recorded(i))return false;
   const w=watch(i);if(!w)return false;
   d.button(236,95,104,32,(c.pointer.touch?'':'R  ')+w.who+'의 말',()=>sheet?.i===i?back():read(i),true);
   return true
 }
 function archive(g,b,d,i){
    const a=sheet;
    if(!a||!page()||a.i!==i){sheet=null;return false}
    const {person,job,ix,story,f}=a;
    const {text,cut,ink,dull,rule,button,green,red}=d;
    const [question,line,caption]=story.pair[ix];
    text(a.returning?'돌아온 날':'함께 본 것',518,69,18,green);
    if(heardOtter(i)&&choice(c.tale.q,i)>=0)button(693,52,165,32,(c.pointer.touch?'':'↔  ')+(story.otter?'그물 이야기':'단풍잎 이야기'),()=>read(i,!!story.otter),true);
    if(written(i)&&choice(c.tale.q,i)>=0)button(693,52,165,32,(c.pointer.touch?'':'↔  ')+(a.returning?'나가기 전':'돌아온 날'),()=>read(i,a.returning),true);
    text(person.name+'의 말',518,108,23,ink);
    text(Districts.areas[i].name,860,109,15,dull,'right',145);
    rule(517,128,344);
    const img=photograph(f);
    cut(519,141,152,92,'#915932',3);cut(521,143,148,88,'#ffefcf',2);
    if(a.returning){
      const day=c.tale.q.fordReturn.day;
      text(Number.isInteger(day)&&day>0?day+'일째':'마지막 나루',595,166,16,dull,'center',134);
      rule(535,182,121);text(nickname(c.tale.q)||'사냥꾼',595,205,19,red,'center',133)
    }else if(img){
      g.save();g.imageSmoothingEnabled=true;g.drawImage(img,523,146,144,81);g.restore()
    }else{
      g.save();g.translate(593,222);
      const [w,h]=Wildlife.sizes[job.kind],k=Math.min(2.46,128/w,66/h);g.scale(k,k);
      Wildlife.draw(g,job.kind,0,0,1,'idle',b.time,0,0,'idle',job.coat);g.restore()
    }
    text(a.returning?'마지막 나루':job.name,688,163,18,green,'left',169);
    text(caption,688,198,16,ink,'left',173);
    text('나',517,263,17,red);text(question,557,263,17,ink,'left',303);
    rule(517,286,344);
    cut(517,303,61,61,'#8a5129',4);
    Conversation.portrait(g,person,520,306,55);
    const lines=MenuArt.wrap(g,line,263,17,'journal');
    const size=lines.length>5?15:17;
    const rows=size===17?lines:MenuArt.wrap(g,line,263,size,'journal');
    rows.forEach((row,j)=>text(row,592,315+j*(size+6),size,ink,'left',266));
    const there=c.tale.current?.id===story.step||c.tale.q.read.includes(story.step);
    text(there?story.place:Districts.areas[i].village,518,459,15,dull,'left',139);
    button(661,439,200,36,(c.pointer.touch?'':'Esc  ')+'이야기로',back,true);
    return true
 }
 return {key,talk,label,archive,returnNote,close,pass,get active(){return live()},get page(){return sheet},
   look(p){
      const a=live();
      if(a?.person!==p)return 0;
      const t=c.now-a.t-.247;
      return smooth(0,.51,t)*(a.signedAt!=null&&a.at===0?smooth(2.121,1.44,t):smooth(2.68,1.03,t))
   }}
}
