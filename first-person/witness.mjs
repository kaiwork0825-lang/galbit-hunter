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
 if(job&&Villagers.spot(job)===p&&(Requests.ready(c,job)||Requests.complete(c,job)||choice(c.tale.q,p.zone)>=0))return job
}

// Conversation is a detour, not a request hand-in. Keep the old selected
// row, portrait and reward callback intact even after a return visit.
export function listenIn(c){
 let session,sheet;
 function close(){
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
 function show(person,job){
   const f=subject(c,job);
   sheet=null;
   const story=wordsFrom(job.zone,f);
   session={person,job,f,story,t:c.now,at:-1,cursor:0};
   c.speakerLine=null;
   MarshAudio.play('glovePick',-.21)
 }
 function respond(i){
   const m=live();
   if(!m||i<0){back();return}
   if(m.at>=0){
     if(i===0)back();
     else show(m.person,m.job);
     return
   }
   const {q}=c.tale;
   m.at=i;m.t=c.now;m.cursor=0;
   if(!Array.isArray(q.words))q.words=[];
   if(q.words[m.job.zone]!==i+1){q.words[m.job.zone]=i+1;c.saveRequested=true}
   MarshAudio.play('page',-.21)
 }
 function read(i){
    const ix=choice(c.tale.q,i),job=watch(i);
    if(!job||ix<0)return;
    const f=subject(c,job),story=wordsFrom(i,f);
    sheet={i,person:Villagers.spot(job),job,ix,f,story};
    MarshAudio.play('page',.17)
 }
 function key(code){
    const m=live();
    if(m){
      if(['KeyF','Escape','KeyN','Tab','Backspace'].includes(code))back();
      else if(['KeyE','Space','Enter'].includes(code))respond(m.cursor);
      else if(['Digit1','Digit2'].includes(code))respond(+code[5]-1);
      else if(/^Arrow|^Key[ASDW]$/.test(code))m.cursor=1-m.cursor;
      return true
    }
    if(code==='KeyF'&&c.book.contact){
      const job=available(c,c.book.contact);
      if(job){show(c.book.contact,job);return true}
    }
    if(sheet&&page()){
      const eat=['KeyR','Escape','Backspace','KeyE','Enter','Space','KeyL','KeyN'].includes(code);
      if(eat)back();else sheet=null;
      return eat
    }
    if(code==='KeyR'&&tab()>=0&&choice(c.tale.q,tab())>=0){
      read(tab());return true
    }
    return false
 }
 function talk(g,d,hit){
   const m=live(),p=c.book.contact;
   if(!m){
     const job=available(c,p);
     if(job){
       const x=27,y=27,w=232,h=43,hot=hit(x,y,w,h,()=>show(p,job));
       d.cut(x,y+3,w,h,'#1d1513a2',5);
       d.cut(x,y,w,h,hot?'#ffdd92':'#aa743e',5);
       d.cut(x+2,y+2,w-4,h-4,hot?'#67472a':'#251914f5',4);
       const label=choice(c.tale.q,p.zone)<0?'도윤 얘기 꺼내기':'도윤 얘기 더 듣기';
       d.word((c.pointer.touch?'':'F   ')+label,x+w/2,y+21,17,'#ffdf9d','center',0,'journal')
     }
     return false
   }
   const job=m.job,said=m.story.pair[m.at],follow=!!said;
   const line=follow?said[1]:m.story.opening;
   const choices=follow?['이야기 마치기','다른 얘기도 듣기']:m.story.pair.map(o=>o[0]);
   Conversation.panel(g,c,d,{
     person:p,line,cursor:m.cursor,tag:'도윤 이야기  ·  '+job.name,page:'도윤',choices,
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
   if(!page()||choice(c.tale.q,i)<0)return false;
   const w=watch(i);if(!w)return false;
   d.button(256,95,115,32,(c.pointer.touch?'':'R  ')+w.who+'의 말',()=>sheet?.i===i?back():read(i),true);
   return true
 }
 function archive(g,b,d,i){
    const a=sheet;
    if(!a||!page()||a.i!==i){sheet=null;return false}
    const {person,job,ix,story,f}=a;
    const {text,cut,ink,dull,rule,button,green,red}=d;
    const [question,line,caption]=story.pair[ix];
    text('함께 본 것',518,69,18,green);
    text(person.name+'의 말',518,108,23,ink);
    text(Districts.areas[i].name,860,109,15,dull,'right',145);
    rule(517,128,344);
    const img=photograph(f);
    cut(519,141,152,92,'#915932',3);cut(521,143,148,88,'#ffefcf',2);
    if(img){
      g.save();g.imageSmoothingEnabled=true;g.drawImage(img,523,146,144,81);g.restore()
    }else{
      g.save();g.translate(593,222);
      const [w,h]=Wildlife.sizes[job.kind],k=Math.min(2.46,128/w,66/h);g.scale(k,k);
      Wildlife.draw(g,job.kind,0,0,1,'idle',b.time,0,0,'idle',job.coat);g.restore()
    }
    text(job.name,688,163,18,green,'left',169);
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
 return {key,talk,label,archive,close,get active(){return live()},get page(){return sheet},
   look(p){
      const a=live();
      if(a?.person!==p)return 0;
      const t=c.now-a.t-.247;
      return smooth(0,.51,t)*smooth(2.68,1.03,t)
   }}
}
