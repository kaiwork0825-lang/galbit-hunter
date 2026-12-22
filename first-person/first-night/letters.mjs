import {pictureBack} from './picture-note.mjs';
import {lastLine as note} from '../last-cup/last-line.mjs';
import {pageFor as compose} from './letter-text.mjs';
import {pocket} from './portrait.mjs';
import {habitatStamp} from '../fen-stamps.mjs';
import {smooth,round} from '../land.mjs';

function stitches(g,x,y,k){
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 g.save();g.translate(x,y);g.scale(k,k);
 const edge='#293429',shade='#304534',wool='#586942',thread='#f3cb75';
 b(-16,-6,32,22,edge);b(-15,-7,30,20,shade);b(-14,-7,28,16,wool);
 for(let j=0;j<4;j++){
   const px=-15+8*j,h=[15,19,23,20][j];
   b(px,-h,7,h-4,edge);b(px+1,-h+1,6,h-5,wool);b(px+1,-h,6,3,'#a77442');b(px+1,-h+5,5,1,shade)
 }
 for(let j=0;j<4;j++){
   const px=12+j*2,t=-1-j*3;
   b(px,t,8,9,edge);b(px+1,t,6,6,j===3?'#a77442':wool)
 }
 b(-16,11,32,8,edge);b(-16,11,32,5,'#9f3727');b(-16,11,32,1,'#dd6532');
 b(6,11,6,5,thread);b(8,13,2,1,'#84501c');
 for(const [u,v,n] of [[-6,-4,5],[5,1,4]]){
   for(let j=0;j<n;j++)for(const a of [-1,1])b(u+a*j,v-j,1,1,thread);
   b(u,v,1,3,thread);for(const a of [-1,1])b(u+a,v+3,1,1,thread)
 }
 for(let j=0;j<6;j++)b(-12+j*4,8,2,1,'#9e9559');
 g.restore()
}
function strips(g,x,y,a){
 g.save();g.translate(x,y);g.rotate(a);
 g.fillStyle='#c69562a6';g.fillRect(-34,-9,68,18);
 g.fillStyle='#ffde91aa';g.fillRect(-35,-10,68,18);
 g.fillStyle='#fff4afaa';g.fillRect(-33,-9,64,2);g.restore()
}
function mount(g,d,sheet,x,y,w,tilt,caption){
 g.save();g.translate(x,y);g.rotate(tilt);g.imageSmoothingEnabled=false;
 const h=w*.75;
 d.rect(-w/2-6,-h/2-6,w+28,h+62,'#4b271f87');
 d.rect(-w/2-12,-h/2-12,w+24,h+54,'#fff1c7');
 if(sheet)g.drawImage(sheet,-w*.5,-h*.5,w,h);
 else {
   d.rect(-w/2,-h/2,w,h,'#9d7643');
   d.rect(-w/2+2,-h/2+2,w-4,h-4,'#efd197');
   strips(g,-w/2+13,-h/2+14,-.59);
   stitches(g,-12,8,w/59);
   strips(g,w/2-12,h/2-14,-.59)
 }
 d.text(caption,0,h*.5+21,18,'#603422','center',w);
 g.restore()
}
export function letterBook(c,pageFor=compose,lastLine=note){
 const drawing=pictureBack();
 let sound=null,lastLayout;
 function unfold(){
    if(!active||large||drawing.turned)return;
    sound=null;drawing.open(c.book.time)
 }
 function putAway(){
    drawing.reset();MarshAudio.play('mapFold',-.19)
 }
 const canyon=q=>index===3&&q.calledAtFalls&&q.read.includes('watch');
 function listen(){
    if(sound)return;
    const q=c.tale.q;
    const cues=canyon(q)?
      [[.037,'glovePick',.23],[.531,'canyonCall',.076],[3.391,'glassUp',.094]]:
      q.portraitWave&&sheet?
      [[.015,'hearthHiss',-.21],[.48,'friendLaugh',.21],[1.856,'glovePick',-.148]]:
      [[.036,'whistleup',.249],[1.662,'whistledown',-.251],[3.25,'reedGust',-.15]];
    sound={start:c.book.time,cues}
 }
 function playWords(){
    if(!sound)return;
    const t=c.book.time-sound.start;
    while(sound.cues.length&&sound.cues[0][0]<=t){
       const [at,name,side]=sound.cues.shift();
       if(t-at<.3)MarshAudio.play(name,side)
    }
    if(!sound.cues.length)sound=null
 }
 let active=false,large=false,index=0,sheet,showAt=0,version=0;
 const book=()=>c.book.opened&&c.book.tab===4&&!c.book.contact;
 function hide(){
   if(!active)return;
   drawing.reset();active=large=false;sheet=sound=null;version++;
   MarshAudio.play('page')
 }
 function open(){
   const q=c.tale.q;
   index=Math.max(0,Math.min(c.book.index,q.chapter));
   drawing.reset();active=true;large=false;sheet=null;showAt=c.book.time;
   const copy=pocket(q),token=++version;
   if(copy){
      if(copy.visible)sheet=copy.sheet;
      else copy.ready.then(ok=>{if(ok&&active&&version===token)sheet=copy.sheet})
   }
   MarshAudio.play('mapFold',-.149)
 }
 function change(k){
   const next=Math.max(0,Math.min(index+k,c.tale.q.chapter));
   if(next===index)return;
   drawing.reset();index=next;sound=null;showAt=c.book.time;MarshAudio.play('page')
 }
 const canWrite=()=>active&&book()&&!large&&!drawing.turned&&index===7&&c.tale.q.closed;
 function write(){if(canWrite())c.parting?.edit(c.book)}
 function closer(){large=!large;MarshAudio.play('glovePick',-.09)}
 function key(k){
   if(!book())return false;
   if(!active){
      if(k!=='KeyK'||c.collection?.active||c.reports?.active||c.chapterPath?.active||c.sujinBook?.active)return false;
      open();return true
   }
   if(drawing.turned){
     if(['KeyO','Space','Enter'].includes(k))drawing.replay(c.book.time);
     if(['KeyQ','KeyK','KeyL','KeyN','KeyF','KeyE','Backspace','Escape'].includes(k))putAway();
     return true
   }
   if(k==='KeyQ'&&!large)unfold();
   else if(k==='KeyR'&&canWrite())write();
   else if(k==='KeyO')listen();
   else if(['KeyF','KeyE','Enter','Space'].includes(k))closer();
   else if(['Escape','KeyK','KeyL','KeyN','Backspace'].includes(k)){
     if(large)closer();else hide()
   }
   else if(!large&&['KeyD','ArrowRight','ArrowDown'].includes(k))change(1);
   else if(!large&&['KeyA','ArrowLeft','ArrowUp'].includes(k))change(-1);
   return true
 }
 function tab(d){
   d.button(347,94,97,33,(c.pointer.touch?'':'K  ')+'도윤에게',open,true)
 }
 function draw(g,d){
   if(!active||!book())return false;
   const {cut,rect,text,rule,button,hit,ink,green,dull}=d;
   const q=c.tale.q,touch=c.pointer.touch,memo=sheet?'모닥불 앞에서':'조수석에 남은 장갑';
   if(drawing.turned){
     drawing.letter(g,d,index,c.book.time,touch,putAway);return true
   }
   const key=k=>touch?'':k+'  ';
   const tier=(index+1).toString().padStart(2,'0');
   const replay=()=>key('O')+(sound?'듣는 중…':canyon(q)?'폭포의 메아리':q.portraitWave&&sheet?'도윤의 웃음':'두 번의 약속');
   if(large){
     rect(0,0,960,540,'#160f0ee3');mount(g,d,sheet,480,211,504,-.036,memo);
     hit(200,10,560,460,closer);button(361,468,238,43,key('F')+'다시 접기',closer,true);
     button(622,468,179,43,replay(),listen,false,!!sound);
     return true
   }
   text('부치지 못한 편지',108,81,21,green);
   button(298,63,144,35,key('Q')+'그날의 그림',unfold,true);
   rule(113,109,312);
   mount(g,d,sheet,266,255,285,-.043,memo);
   hit(97,122,328,308,closer);
   strips(g,267,138,.008);
   button(102,437,159,36,key('F')+(sheet?'사진 확대':'장갑 확대'),closer);
   button(269,437,173,36,replay(),listen,false,!!sound);
   text('도윤아,',521,83,26,ink);
   text(tier+'   '+Districts.areas[index].name,843,84,17,green,'right',219);
   rule(520,109,326);
   for(let i=0;i<10;i++)rect(518,155+i*27,330,1,'#a4703930');
   const letter=pageFor(q,index),line=canWrite()?lastLine(q):'';
   const limit=line?6:9;
   let size=19,rows;
   for(;size>=15;size--){
      rows=letter.map(p=>MenuArt.wrap(g,p,321,size,'journal'));
      if(rows.flat().length<=limit||size===15)break
   }
   const k=smooth(.01,.243,c.book.time-showAt);
   g.save();g.globalAlpha*=.47+.53*k;g.translate(round(7*(1-k)),0);
   let y=141;
   const spacing=line?Math.min(25,Math.floor(146/rows.flat().length)):27;
   if(__DEBUG__)lastLayout={size,rows:rows.flat().length,index,large,photo:!!sheet};
   for(const para of rows){
     for(const row of para){text(row,521,y,size,ink,'left',325);y+=spacing}
     y+=8
   }
   if(line){
     const chunks=MenuArt.wrap(g,line,289,17,'journal');
     const top=295;
     g.save();g.translate(521,top);g.rotate(-.018);
     rect(3,5,322,79,'#91614076');rect(0,0,322,77,'#ffe5af');
     rect(1,0,3,77,'#b7553683');rect(151,0,2,77,'#9f653d29');
     rect(9,37,304,1,'#c9965245');rect(9,63,304,1,'#c9965245');
     if(chunks.length<3){
        chunks.forEach((chunk,i)=>text(chunk,14,26+i*26,17,'#46321f','left',294))
     }else{
        const split=Array.from(line),mid=Math.ceil(split.length/2);
        text(split.slice(0,mid).join(''),14,26,16,'#46321f','left',294);
        text(split.slice(mid).join(''),14,52,16,'#46321f','left',294)
     }
     g.restore()
   }
   if(index===7&&q.visits?.length){
     g.save();g.translate(772,392);g.scale(.748,.748);
     for(const [i,spot] of q.visits.slice(0,3).entries()){
       g.save();g.translate(i*42,0);g.rotate((.55-i%2)*.162);
       habitatStamp(g,spot);g.restore()
     }
     g.restore()
   }
   g.restore();
   if(canWrite())button(521,384,193,36,key('R')+(line?'쪽지 고치기':'한 줄 남기기'),write);
   button(521,437,72,36,'이전',()=>change(-1),false,index===0);
   button(600,437,72,36,'다음',()=>change(1),false,index>=q.chapter);
   button(691,437,153,36,key('K')+'수첩으로',hide,true);
   return true
 }
 return {tab,draw,hide,key,tick:playWords,...(__DEBUG__?{pageFor,layout:()=>lastLayout}:{}),get active(){return active},get drawing(){return drawing.turned},get canWrite(){return canWrite()}}
}
