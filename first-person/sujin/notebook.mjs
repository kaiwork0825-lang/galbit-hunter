import {study,detail} from './study.mjs';

// One loose sheet is filed both at the ferry and at the mountain hut.
// Reading old evidence can never set a choice made during the interview.
export function paperMemory(c){
 let leaf=null;
 function allowed(){
   const b=c.book,log=c.tale.q;
   return b.opened&&b.tab===4&&!b.contact&&!b.page&&log.read.includes('reed')&&
     (b.index===0||b.index===5&&(log.read.includes('cabin')||log.room?.includes(3)))&&
     !c.witness?.page&&!c.letters?.active&&!c.collection?.active&&!c.chapterPath?.active&&!c.reports?.active
 }
 function close(){leaf=null}
 function fold(){
   if(leaf){close();MarshAudio.play('mapFold',-.16)}
   else if(allowed()){
     leaf={time:c.book.time,buttons:[],hot:-1};
     MarshAudio.play('page',-.16)
   }
 }
 function key(code){
   if(!leaf){
     if(code!=='KeyT'||!allowed())return false;
     fold();return true
   }
   if(['Escape','Backspace','KeyL','KeyN','KeyT','Space','KeyE','Enter'].includes(code))fold();
   else if(['ArrowLeft','KeyA'].includes(code))detail(leaf,1);
   else if(['ArrowRight','KeyD'].includes(code))detail(leaf,2);
   return true
 }
 function render(g,d){
   if(!leaf)return false;
   if(!allowed()){close();return false}
   const m=leaf;
   m.buttons=[];m.time=c.book.time;
   study(g,c,m,d);
   m.hot=-1;
   for(const {i,x,y,w,h} of m.buttons){
     const hot=d.hit(x,y,w,h,()=>{if(m===leaf)i===-8?fold():detail(m,-i-20)});
     if(hot)m.hot=i
   }
   return true
 }
 function label(i,d){
   if(!allowed())return;
   d.button(680,52,135,33,(c.pointer.touch?'':'T  ')+(i?'뒤축 대조':'그림 펼치기'),fold,true);
   if(!i)d.hit(518,134,342,76,fold)
 }
 return {key,close,render,label,get active(){return !!leaf},get part(){return leaf?.trackPart||0}}
}
