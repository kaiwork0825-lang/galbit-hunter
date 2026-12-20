import {tau} from './land.mjs';
import {gold,paper,brass,muted,bark,ink,ivory,red} from './paint.mjs';
export const speed=[.54,.76,1,1.33,1.7];
const detail=['큼직하게','기본','촘촘하게'];
function button(p,ui,id,x,y,w,h,label,value=null,hot=false){
 const {rect,plaque,bevel,text,diamond}=p;
 ui.buttons.push({id,x,y,w,h});
 const over=ui.hover===id;
 if(value!==null){
  bevel(x,y,w,h,over?'#714126':'#39251d');
  if(over)rect(x,y+3,2,h-6,gold);
  text(label,x+11,y+h*.5,14,paper);text(value,x+w-29,y+h*.5,14,gold,'right',true);
  text('›',x+w-13,y+h*.5,16,muted,'center',true)
 }else{
   plaque(x,y,w,h,hot||over,false);
   if(hot)diamond(x+17,y+h*.5,3,gold);
   text(label,x+w*.5,y+h*.5+.5,15,hot?ivory:paper,'center',true,1)
 }
}
function menu(p,v,game,ui){
 const {g,rect,plaque,key,diamond,text}=p,l=184,r=492;
 plaque(158,34,644,472,false,true);
 text(game.c.region,l,74,23,gold,'left',true);text('잠시 쉬어가기',r,75,16,muted);
 rect(l,102,592,1,'#734629');rect(l,103,592,1,ink);
 const rows=[
   ['sound','소리',ui.mute?'꺼짐':'켜짐'],
   ['sens','시점 감도',Math.round(speed[ui.sens]*100)+'%'],['quality','도트 크기',detail[v.quality]],
   ['hide','화면 안내',ui.hide?'숨김':'표시']
 ];
 if(document.fullscreenEnabled)rows.push(['size','화면 크기',document.fullscreenElement?'전체 화면':'창 모드']);
 rows.forEach(([a,b,c],i)=>button(p,ui,a,l,123+i*45,264,39,b,c));
 if(ui.touch)for(const [i,k] of ['KeyI','KeyG','KeyT','KeyF','KeyV'].entries())button(p,ui,k,l+i*54,350,49,30,['배낭','요리','수통','마시기','붕대'][i]);
 const keys=ui.touch?[
  ['왼쪽','끌어서 이동'],['오른쪽','끌어서 둘러보기'],['추적','발자국 찾기'],['은신','몸 낮추기'],['조준','조준경 켜기 / 끄기'],
  ['호흡','숨 고르기'],['사격','조준 중에 발사'],['조사','조사와 무두질'],['지도','현재 위치 보기']
 ]:[
  ['WASD','이동'],['Shift','달리기  /  조준 중 숨 고르기'],['우클릭','조준경  ·  휠로 배율 조절'],['좌클릭','조준 중 사격'],['R  /  F','장전  /  총 내리기 · 물 마시기'],
  ['Q  /  C','추적  /  은신'],['E  /  J','조사 · 대화 · 무두질  /  야영'],['M N L','지도 · 주민 의뢰 · 이야기'],['I G T','배낭 · 요리 · 수통 채우기']
 ];
 rect(468,125,1,257,'#66422c');
 keys.forEach(([t,u],i)=>{
  key(t,r+29,140+i*29,58);text(u,r+73,141+i*29,13,paper)
 });
 rect(l,407,592,1,'#714829');
 text('K 사진기   Tab 사진첩   X 복귀   B 상인   V 붕대   H 안내   Z 쌍안경   Alt 음식   Enter 정산',480,392,12,paper,'center',false,0,583);
 button(p,ui,'reset',l,431,166,45,ui.confirm?'처음부터 할까요?':'다시 시작');
 button(p,ui,'practice',l+184,431,156,45,game.c.tutorial?'연습 끝내기':'도윤과 연습');
 button(p,ui,'resume',l+358,431,232,45,'계속하기',null,true);
}
function fingers(p,v,game,ui){
 const {s}=game,{rect,bevel,ring,diamond,text,bar}=p;
 if(s.skin)return;
 function zone(id,x,y,label,on=false,rad=31){
   ui.buttons.push({id,x:x-rad-4,y:y-rad-4,w:rad*2+8,h:rad*2+8});
   ring(x,y,rad*.5,rad,0,tau,on?'#855224cf':'#1c1314ae');ring(x,y,rad-1,1.8,0,tau,on?gold:'#ffd98494');
   text(label,x,y,16,on?gold:paper,'center',true,1)
 }
 zone('menu',909,47,'메뉴',false,26);zone('map',841,47,'지도',false,26);
 const camera=game.c.lens?.photo;
 if(camera){
   zone('Tab',769,47,'사진첩',false,29);
   zone('closer',898,194,'+',false,26);zone('wider',898,260,'−',false,26)
 }
 if(!s.aiming){
   zone('KeyN',769,47,'의뢰',false,26);zone('KeyL',697,47,'이야기',false,29);
   zone('KeyJ',905,344,'야영',false,28);
   const lesson=game.c.tutorial,meals=game.c.meals;
   if(lesson?.pelt&&!meals.action){
     if(!lesson.roasted)zone('KeyG',812,221,'굽기');
     else if(!lesson.ate)zone('KeyI',812,221,'배낭');
     else if(lesson.filled)zone('AltLeft',812,221,'음식');
     else if(meals.source)zone(lesson.drank?'KeyT':'KeyF',812,221,lesson.drank?'채우기':'마시기')
   }
   if(game.c.tutorial)zone('KeyK',888,117,'연습 끝',false,34);
   else{
     zone('KeyY',893,118,'안내',false,27);
     zone('KeyK',814,118,'사진',false,27)
   }
   if(game.c.fieldDone)zone('KeyB',701,451,'상인',false,30)
 }
 const moving=ui.stick,x=moving?.x??113,y=moving?.y??421;
 ring(x,y,33,65,0,tau,'#28191b4a');ring(x,y,65,2,0,tau,'#ffe8b66b');
 ring(x+ui.move.x*41,y-ui.move.z*41,13,26,0,tau,'#ffefcbab');
 zone('shift',101,291,s.aiming?'호흡':'달리기',ui.shift,35);
 if(!s.aiming){zone('KeyC',209,468,'은신',s.crouch);zone('KeyQ',225,392,'추적',s.track)}
 zone('aim',877,442,s.aiming?'해제':'조준',s.aiming,46);
 if(s.aiming)zone('fire',786,358,camera?'촬영':'사격',true,44);
 if(s.near&&!s.aiming){
   zone('KeyE',783,454,'조사',true,37);
   ui.buttons.push({id:'KeyE',x:322,y:420,w:316,h:89})
 }
 if(s.stamina<.99||s.aiming)bar(55,337,90,s.aiming?s.breath:s.stamina,s.exhausted?red:gold,4)
}
export function panels(p,v,game,ui){
 ui.buttons.length=0;
 if(ui.mode==='play'){
  if(ui.touch)fingers(p,v,game,ui);
  return
 }
 if(ui.mode!=='menu')return;
 p.rect(0,0,960,540,'#1a10167a');p.vignette(.67);

 menu(p,v,game,ui);

}
