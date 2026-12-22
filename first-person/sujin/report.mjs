import {riverMap} from '../fen-map.mjs';
import {readSign} from '../solbaram/piled-sign.mjs';
import {halfMoon} from '../solbaram/charcoal.mjs';
import {align,compare,turn,gripSheet,pullSheet,dropSheet} from './overlay-trace.mjs';
import {tracing} from './impression.mjs';
import {study,detail} from './study.mjs';

// Open on the very same dialogue page. Only the ordinary completion of
// the conversation seals a rubbing into the hunter's notebook.
export function record(c){
 const routes=riverMap(c,fold);
 function available(m){
   if(!m?.node||m.glass||m.film||m.summary||m.stalk||m.west||m.behind||m.coldTrail)return false;
   const id=m.node.id;
   if(id==='lair')return m.at>0&&Number.isInteger(m.site?.id);
   if(id==='reed')return m.at>=2||m.at===1&&c.now-m.handTime>=m.handEnd-.12;
   if(!c.tale.q.read.includes('reed'))return false;
   if(id==='name')return m.at===1||m.at===2&&c.now-m.handTime>=m.handEnd-.1;
   return id==='pages'&&m.at>0||id==='first'||id==='compare'&&m.asking
 }
 const shortcut=m=>m.node?.id==='pages'?'R':m.node?.id==='compare'?'T':'F';
 function fold(m){
   if(!m.unfolded&&!available(m))return false;
   m.unfolded=!m.unfolded;m.spreadAt=c.now;m.buttons=[];m.hot=-1;m.trackPart=0;
   if(m.node.id==='lair'){
     if(m.unfolded)routes.open(m);else m.bankMap=null
   }
   if(m.node.id==='compare'){
      if(m.unfolded)align(m,m.cursor===1?1:0);else m.carbon=null
   }
   MarshAudio.play(m.unfolded?'page':'mapFold',-.16);return true
 }
 function key(m,code){
   if(m.bankMap)return routes.key(m,code);
   if(code==='Key'+shortcut(m))return fold(m);
   if(!m.unfolded)return false;
   if(m.carbon&&turn(m,code))return true;
   if(!m.carbon&&m.node?.id!=='name'){
     if(code==='ArrowLeft'||code==='KeyA')return detail(m,1);
     if(code==='ArrowRight'||code==='KeyD')return detail(m,2)
   }
   if(['Escape','Space','KeyE','Enter'].includes(code))fold(m);
   return true
 }
 function press(m,b){
   const i=b?.i;
   if(m.bankMap)return routes.press(m,i);
   if(!m.unfolded)return i===-8?fold(m):false;
   if(i===-8)return fold(m);
   if(m.carbon){
     if(i===-11||i===-12)align(m,i===-11?0:1)
   }else if(i===-21||i===-22)detail(m,i===-21?1:2);
   return true
 }
 function tick(m){
    if(!m.unfolded||m.node?.id!=='reed'||!m.trackPart||m.time-m.studiedAt<.822)return;
    m.reedStudy=(m.reedStudy||0)|m.trackPart
 }
 function draw(g,m,d){
   if(m.node?.id==='lair'&&(m.unfolded||available(m)))return routes.draw(g,m,d);
   if(m.unfolded){
     if(m.node.id==='name'&&m.at===2){
       d.rect(0,0,960,540,'#130e12ab');
       (m.choice===undefined?halfMoon:readSign)(g,m,d,c.now-m.spreadAt);
       d.cut(375,462,210,42,m.hot===-8?'#764522f5':'#281c16f1',5);
       d.word((c.pointer.touch?'':'F   ')+'접어서 넣기',480,483,17,'#ffdc95','center',1,'journal');
       m.buttons.push({x:375,y:456,w:210,h:54,i:-8})
     }else if(m.carbon)compare(g,c,m,d);
     else study(g,c,m,d);
     return
   }
   if(!available(m)||m.node.id==='compare')return;
   const pad=m.node.id==='first'&&m.asking;
   const left=21,y=pad?490:456,w=pad?271:217;
   const h=pad?161:0;
   if(pad){
     d.cut(left-4,y-h-4,w+8,h+8,'#362316d6',5);
     g.save();g.imageSmoothingEnabled=false;
     g.drawImage(tracing(false),left,y-h,w,h);g.restore()
   }
   const name=m.node.id==='name'&&m.at===2?
     (m.choice===undefined?'도윤의 그림 겹치기':'화판 뒷면 읽기'):'수진의 그림 펼치기';
   const text=(c.pointer.touch?'':shortcut(m)+'   ')+name;
   d.cut(left,y,w,38,m.hot===-8?'#764522f5':'#281c16f1',5);
   d.rect(left+6,y+1,w-12,1,'#bb8951');
   d.word(text,left+w*.5,y+19,17,'#ffdc95','center',1,'journal');
   m.buttons.push({x:left,y:y-h,w,h:38+h,i:-8})
 }
 return {draw,key,press,tick,offerPair:available,gripSheet,pullSheet,dropSheet}
}
