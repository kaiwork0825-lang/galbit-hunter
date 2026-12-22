import {toolRow,pocket} from './field-kit.mjs';
import {wounded} from './safety.mjs';
import {tau} from './land.mjs';
import {gold,paper,red} from './paint.mjs';
import {menu} from './pause-book.mjs';

function fingers(p,v,game,ui){
 const {s}=game,{rect,bevel,ring,diamond,text,bar}=p;
 if(s.skin||s.craft)return;
 function zone(id,x,y,label,on=false,rad=31){
   ui.buttons.push({id,x:x-rad-4,y:y-rad-4,w:rad*2+8,h:rad*2+8});
   ring(x,y,rad*.5,rad,0,tau,on?'#855224cf':'#1c1314ae');ring(x,y,rad-1,1.8,0,tau,on?gold:'#ffd98494');
   text(label,x,y,16,on?gold:paper,'center',true,1)
 }
 if(s.spot){
   zone('KeyE',872,424,'피우기',true,44);zone('cancelPitch',770,452,'취소',false,35);
   const pad=ui.stick,x=pad?.x??113,y=pad?.y??421;
   ring(x,y,33,65,0,tau,'#28191b4a');ring(x,y,65,2,0,tau,'#ffe8b66b');
   ring(x+ui.move.x*41,y-ui.move.z*41,13,26,0,tau,'#ffefcbab');
   return
 }
 toolRow(p,game,ui);
 if(ui.kit){pocket(p,game,ui);return}
 const camera=game.c.lens?.photo,glasses=game.c.lens?.glass&&!camera;
 if(s.aiming){
   zone('closer',898,194,'+',false,26);zone('wider',898,260,'−',false,26)
 }
 if(!s.aiming){
   const lesson=game.c.tutorial,meals=game.c.meals;
   if(wounded(game.c)&&!meals.action&&meals.available&&!ui.hide){
     const food=!ui.simple||s.track||s.meal||meals.fullness<=25||meals.hydration<=25;
     ui.buttons.push({id:'KeyV',x:12,y:126+(food?38:0)+(game.c.frontier.kit.heat||game.c.frontier.kit.heal?21:0),w:205,h:39})
   }
   if(lesson?.pelt&&!meals.action){
     if(!lesson.roasted)zone('KeyG',812,221,'굽기');
     else if(!lesson.ate)zone('KeyI',812,221,'배낭');
     else if(lesson.filled)zone('AltLeft',812,221,'음식');
     else if(meals.source)zone(lesson.drank?'KeyT':'KeyF',812,221,lesson.drank?'채우기':'마시기')
   }
   if(game.c.tutorial)zone('KeyK',888,117,'연습 끝',false,34);
   else{
     if(!game.c.threat?.alive&&!game.c.peril.strike&&meals.source&&!meals.action&&meals.available&&!s.skin){
       zone('KeyF',892,201,'마시기',false,32);
       zone('KeyT',815,201,'채우기',false,32)
     }
   }
   if(game.c.fieldDone)zone('KeyB',701,451,'상인',false,30)
 }
 const moving=ui.stick,x=moving?.x??113,y=moving?.y??421;
 ring(x,y,33,65,0,tau,'#28191b4a');ring(x,y,65,2,0,tau,'#ffe8b66b');
 ring(x+ui.move.x*41,y-ui.move.z*41,13,26,0,tau,'#ffefcbab');
 zone('shift',101,291,s.aiming?'호흡':'달리기',ui.shift,35);
 if(!s.aiming){zone('KeyC',209,468,'은신',s.crouch);zone('KeyQ',225,392,'추적',s.track)}
 zone('aim',877,442,s.aiming?'해제':'조준',s.aiming,46);
 if(!s.aiming&&!game.c.meals.action&&!s.cook)zone('Space',885,344,'점프',!!s.air,35);
 if(s.aiming&&!glasses)zone('fire',786,358,camera?'촬영':'사격',true,44);
 if(s.near&&!s.aiming){
   zone('KeyE',783,454,s.near==='나뭇가지 줍기'?'줍기':'조사',true,37);
   if(ui.investigate)ui.buttons.push(ui.investigate)
 }
 if(s.stamina<.99||s.aiming)bar(55,337,90,s.aiming?s.breath:s.stamina,s.exhausted?red:gold,4)
}
export function panels(p,v,game,ui){
 ui.buttons.length=0;
 if(ui.mode==='play'){
  if(ui.touch)fingers(p,v,game,ui);else ui.kit=false;
  return
 }
 if(ui.mode!=='menu')return;
 p.rect(0,0,960,540,'#1a10167a');p.vignette(.67);

 menu(p,v,game,ui);

}
