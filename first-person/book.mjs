import {floor,round,tau,hash,noise,distance,bank,track,width,deck,limit,obstacle,jeep,house,clues} from './land.mjs';
import {gold,paper,brass,muted,bark,ink,ivory,red} from './paint.mjs';
import {goalFor} from './overlay.mjs';

export const speed=[.54,.76,1,1.33,1.7];
const clock=['아침','노을','달밤'],detail=['큼직하게','기본','촘촘하게'];
const west=limit.west-3,north=limit.north-5;
const mapPixel=p=>[round((p.x-west)*4),round((p.z-north)*4)];
function parchment(){
 const c=document.createElement('canvas');c.width=392;c.height=392;
 const g=c.getContext('2d'),dot=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 for(let i=0;i<196;i++)for(let j=0;j<196;j++){
   const x=west+i*.5,z=north+j*.5,k=hash(i,j);
   let palette=noise(x*.117,z*.117)>.53?['#bfaa69','#cbb476','#d1b877']:['#d1b373','#ddbe7e','#d9bb7a'];
   if(track(x,z)<1.2)palette=['#ebcf90','#f4d99b','#f6d599'];
   if(bank(x,z)<.58)palette=['#ac9f69','#a99865','#b09866'];
   if(bank(x,z)<0)palette=['#78a391','#7aa894','#80ab97'];
   if(deck(x,z))palette=['#80532f','#976339','#935a31'];
   dot(i*2,j*2,2,2,palette[floor(k*3)])
 }
 for(const b of obstacle)if(b.top-b.floor>3.4&&b.r){
   const [x,y]=mapPixel(b);
   dot(x-4,y,9,4,'#806e3c');dot(x-3,y-3,7,6,'#666837');dot(x-2,y-5,5,6,'#7c7a3e');
   dot(x-2,y-4,3,2,'#9c974f')
 }
 for(let j=0;j<10;j++){
   dot(0,j*40,392,1,'#56321c20');dot(j*40,0,1,392,'#56321c20')
 }
 return c
}
let cartography=null;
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
function atlas(p,v,game,ui){
 const {g,rect,plaque,bevel,diamond,text}=p,{s,d}=game;
 const x=169,y=75;
 plaque(149,24,662,492,false,true);
 text('황금 습지',x,y-24,20,gold,'left',true);
 text('사냥 지도',x+105,y-22,14,muted);
 const t=goalFor(s,d);
 rect(x-2,y-2,396,396,'#b47a40');g.drawImage(cartography??=parchment(),x,y);
 function point(p,c,r=5){
   const [u,w]=mapPixel(p);diamond(x+u,y+w,r+2,ink);diamond(x+u,y+w,r,c)
 }
 for(const loc of [house,jeep]){
   const [u,w]=mapPixel(loc);point(loc,'#ffce69');
   bevel(x+u-22,y+w-29,44,18,'#39201aec');
   text(loc===house?'산장':'지프',x+u,y+w-19,12,ivory,'center',true)
 }
 if(!d.dead&&!d.escaped)for(const a of clues)if(!s.clues.includes(a))point(a,red,2);
 if(!d.dead&&d.escaped)for(const a of d.trail.slice(d.point))point(a,red,1);
 if(d.dead||d.escaped||s.clues.length===3)point(t.point,red,4);
 const [a,b]=mapPixel(s);
 g.save();g.translate(x+a,y+b);g.rotate(s.yaw);
 for(let i=0;i<2;i++){
  g.fillStyle=i?'#f7ffdb':ink;
  const k=i?.69:1;
  g.beginPath();g.moveTo(0,-13*k);g.lineTo(8*k,8*k);g.lineTo(0,5*k);g.lineTo(-8*k,8*k);g.closePath();g.fill()
 }
 g.restore();
 text('북',x+366,y+23,15,bark,'center',true);
 for(let j=0;j<7;j++)rect(x+366-floor(j/2),y+35+j,j+1,1,bark);
 text('10 m',x+47,y+359,12,bark,'center',true);
 rect(x+28,y+373,40,2,bark);
 const L=586;
 text('별등이의 흔적',L,y+15,18,gold,'left',true);text(t.name,L,y+47,14,paper);
 rect(L,y+75,190,1,'#7c5031');
 const legend=[['내 위치',ivory,null],['초록 지프',gold,jeep],['사냥꾼 산장',gold,house],[d.packed?'복귀 지점':d.dead?'쓰러진 사슴':t.label,red,t.point]];
 for(let i=0;i<legend.length;i++){
   const [l,c,loc]=legend[i];
   diamond(L+6,y+106+i*34,4,c);text(l,L+23,y+107+i*34,14,paper);
   if(loc)text(round(distance(s,loc))+' m',L+188,y+107+i*34,13,muted,'right')
 }
 rect(L,y+237,190,1,'#7c5031');
 text('산장에서 쉬면 시간대를',L,y+264,14,muted);
 text('바꿀 수 있어요.',L,y+287,14,muted);
 button(p,ui,'resume',L,y+336,195,45,ui.touch?'지도 접기':'지도 접기   M',null,true)
}
function menu(p,v,game,ui){
 const {g,rect,plaque,key,diamond,text}=p,l=184,r=492;
 plaque(158,34,644,472,false,true);
 text('황금 습지',l,74,23,gold,'left',true);text('잠시 쉬어가기',r,75,16,muted);
 rect(l,102,592,1,'#734629');rect(l,103,592,1,ink);
 const rows=[
   ['light','시간대',clock[v.mode]],['sound','소리',ui.mute?'꺼짐':'켜짐'],
   ['sens','시점 감도',Math.round(speed[ui.sens]*100)+'%'],['quality','도트 크기',detail[v.quality]],
   ['hide','화면 안내',ui.hide?'숨김':'표시']
 ];
 if(document.fullscreenEnabled)rows.push(['size','화면 크기',document.fullscreenElement?'전체 화면':'창 모드']);
 rows.forEach(([a,b,c],i)=>button(p,ui,a,l,123+i*45,264,39,b,c));
 const keys=ui.touch?[
  ['왼쪽','끌어서 이동'],['오른쪽','끌어서 둘러보기'],['추적','발자국 찾기'],['은신','몸 낮추기'],['조준','조준경 켜기 / 끄기'],
  ['호흡','숨 고르기'],['사격','조준 중에 발사'],['조사','조사와 무두질'],['지도','현재 위치 보기']
 ]:[
  ['WASD','이동'],['Shift','달리기  /  조준 중 숨 고르기'],['우클릭','조준경  ·  휠로 배율 조절'],['좌클릭','조준 중 사격'],['R  /  F','장전  /  총 내리기'],
  ['Q  /  C','추적  /  은신'],['E','흔적 조사 · 무두질 · 복귀'],['M  /  H','지도  /  화면 안내'],['Esc','메뉴 열기 · 닫기']
 ];
 rect(468,125,1,257,'#66422c');
 keys.forEach(([t,u],i)=>{
  key(t,r+29,140+i*29,58);text(u,r+73,141+i*29,13,paper)
 });
 rect(l,407,592,1,'#714829');
 button(p,ui,'reset',l,431,166,45,ui.confirm?'처음부터 할까요?':'다시 시작');
 button(p,ui,'map',l+184,431,156,45,'지도 보기');
 button(p,ui,'resume',l+358,431,232,45,'계속하기',null,true);
}
function result(p,game,ui){
 const {s}=game,{g,rect,text,diamond,plaque}=p;
 plaque(275,94,410,352,false,true);
 text('황금 습지',480,128,14,muted,'center');
 diamond(361,166,4,brass);diamond(599,166,4,brass);
 text('무사히 돌아왔다',480,166,23,gold,'center',true);
 rect(314,198,332,1,'#814b2d');
 const stats=[['별등이 가죽',s.quality+'  ×  1'],['찾은 흔적',s.clues.length+' / 3'],['사격 거리',round(s.hitDistance)+' m'],['걸어온 길',round(s.travel)+' m']];
 stats.forEach(([a,b],i)=>{
  text(a,325,225+31*i,15,muted);text(b,635,225+31*i,15,i===0?gold:ivory,'right',true)
 });
 rect(314,346,332,1,'#814b2d');
 button(p,ui,'reset',353,373,254,44,'한 번 더 사냥하기',null,true)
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
 const moving=ui.stick,x=moving?.x??113,y=moving?.y??421;
 ring(x,y,33,65,0,tau,'#28191b4a');ring(x,y,65,2,0,tau,'#ffe8b66b');
 ring(x+ui.move.x*41,y-ui.move.z*41,13,26,0,tau,'#ffefcbab');
 zone('shift',101,291,s.aiming?'호흡':'달리기',ui.shift,35);
 if(!s.aiming){zone('KeyC',209,468,'은신',s.crouch);zone('KeyQ',225,392,'추적',s.track)}
 zone('aim',877,442,s.aiming?'해제':'조준',s.aiming,46);
 if(s.aiming)zone('fire',786,358,'사격',true,44);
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
 if(ui.mode==='ready')return;
 p.rect(0,0,960,540,'#1a10167a');p.vignette(.67);
 if(ui.mode==='map')atlas(p,v,game,ui);
 if(ui.mode==='menu')menu(p,v,game,ui);
 if(ui.mode==='result')result(p,game,ui)
}
