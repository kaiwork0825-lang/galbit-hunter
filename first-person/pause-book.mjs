import {gold,paper,brass,muted,ink,ivory,red,mint} from './paint.mjs';
import {localTime,sprite} from './field-hud.mjs';

function musicLabel(value){
 if(!value)return '꺼짐';
 if(value<20)return '아주 작게';
 if(value<50)return '작게';
 if(value===50)return '보통';
 return value===100?'최대':'크게'
}
// Native ranges and the painted controls use the same 960 × 540 coordinates.
const track={x:193,w:179,h:29};
export const sliders={
 music:{...track,y:231,input:'music-volume',title:'배경음악',min:0,max:100,tick:5,label:musicLabel},
 sens:{...track,y:285,input:'look-sensitivity',title:'시점 감도',min:30,max:170,tick:10,
   label:value=>value===100?'기본':value<100?'느리게':'빠르게'}
};
const detail=['큼직하게','보통','촘촘하게'];
const pages=['탐험','사냥','생존'];
const manual=[
 [['걷기','WASD  /  방향키'],['둘러보기','마우스'],['달리기 · 점프','Shift  /  Space'],['대화 · 조사 · 무두질','E'],['탐험 지도','M'],
  ['주민 의뢰 · 장비','N'],['메인 이야기','L'],['메인 · 의뢰 전환','Y'],['사진기 · 사진첩','K  /  Tab']],
 [['흔적 추적','Q'],['은신','C'],['조준경','우클릭'],['배율 조절','마우스 휠'],['호흡 조절','조준 중  Shift'],
  ['사격 · 촬영','좌클릭  /  Enter'],['다시 장전','R'],['총 내리기 · 들기','U'],['쌍안경','Z']],
 [['배낭  ·  식량 / 야영','I  ·  Q 전환'],['퀵 메뉴  ·  음식 / 제작','Alt 유지'],['고기 굽기','G'],['물 마시기','물가에서  F'],['수통 채우기','물가에서  T'],
  ['붕대 감기','V'],['야영 · 쉼터','J'],['상인 태수 찾기','B'],['본부 복귀 · 정산','X  /  Enter']]
];
const tips=[
 ['K로 사진기를 꺼내고 왼쪽 버튼으로 촬영해요.','H를 누르면 화면 안내를 숨길 수 있어요.'],
 ['서식지에서 멈추고 귀 기울이기를 누르세요.','소리가 난 방향이 나침반에 표시돼요.'],
 ['태수의 보급품 칸에서 부싯돌을 구입해요.','가지 세 개를 주운 뒤 배낭의 야영 칸을 열어요.']
];
const touch=[
 [['걷기','왼쪽 스틱'],['둘러보기','오른쪽 화면'],['달리기 · 점프','달리기  /  점프'],['대화 · 무두질','조사'],['탐험 지도','지도'],
  ['주민 의뢰','도구  ›  의뢰'],['메인 이야기','도구  ›  이야기'],['메인 · 의뢰 전환','왼쪽 위 목표'],['사진기 · 사진첩','사진  /  사진첩']],
 [['주변 살피기','추적'],['몸 낮추기','은신'],['조준경 열기','조준'],['숨 고르기','호흡'],['사격 · 촬영','사격  /  촬영'],
  ['사진기 배율','＋  /  －'],['조준경 닫기','해제'],['장전','아래 장전 버튼']],
 [['야영지 이용','도구  ›  야영지'],['물가에서 마시기','아래 마시기 버튼'],['거래 · 보급','상인 앞에서 조사'],['가지 줍기 · 불 피우기','줍기  ›  배낭  ›  야영']]
];
const touchExtra=[[],[['KeyR','장전'],['KeyU','총 들기 · 내리기'],['KeyZ','쌍안경']],
 [['KeyI','배낭'],['KeyG','굽기'],['KeyV','붕대'],['KeyF','마시기'],['KeyT','수통'],['KeyX','본부 복귀']]];
const reach=(ui,id,x,y,w,h)=>{ui.buttons.push({id,x,y,w,h});return ui.hover===id};
function button(p,ui,id,x,y,w,h,label,hot=false,warning=false){
 const {rect,bevel,text}=p;
 const hover=reach(ui,id,x,y,w,h),on=hot||hover;
 bevel(x,y+3,w,h,'#160f13b5');
 bevel(x,y,w,h,on?hot?'#ffe395':'#d99854':'#ae7c48');
 bevel(x+1,y+1,w-2,h-3,on?hot?hover?'#ffd66e':'#f7b83f':'#734328':'#382921');
 rect(x+5,y+1,w-10,1,on?'#ffe5a1':'#d2a76d');
 text(label,x+w/2,y+h/2,hot?17:14,hot?'#382317':warning?red:ivory,'center',hot,hot?0:1,w-8)
}
function setting(p,ui,id,y,label,value,icon,toggle){
 const {text,bevel,rect}=p;
 const hot=reach(ui,id,157,y,251,27);
 bevel(157,y,251,27,hot?'#bc8e4b':'#765239',3);
 bevel(158,y+1,249,25,hot?'#65402a':'#422f25',3);
 if(icon)sprite(p,icon,176,y+14,1);
 else{
   for(let i=0;i<3;i++){
     const h=4+i*4;
     rect(171+4*i,y+21-h,3,h,i===0||id==='quality'?gold:'#8b6647')
   }
 }
 text(label,193,y+15,14,paper);
 if(toggle!==undefined){
   text(value,348,y+15,13,toggle?mint:muted,'right');
   bevel(359,y+7,36,15,toggle?'#547b46':'#241914',2);
   bevel(toggle?380:361,y+9,12,11,toggle?'#dfefc1':'#b19371',2)
 }else{
   text(value,377,y+15,13,gold,'right');
   for(let j=0;j<4;j++){
     rect(387+j,y+10+j,2,2,muted);rect(387+j,y+18-j,2,2,muted)
   }
 }
}
function slider(p,ui,name){
 const {rect,bevel,text}=p,{x,y,w,h,title,min,max,tick,label}=sliders[name];
 const value=ui[name],lit=name!=='music'||value&&!ui.mute,colour=lit?gold:muted;
 const hot=reach(ui,name,x,y,w,h)||ui.sliderFocus===name;
 bevel(157,y-22,251,52,hot?'#e0ad62':'#86613c',3);
 bevel(158,y-21,249,50,hot?'#513521':'#422f25',3);
 if(name==='music'){
   for(const u of [171,179]){
     const top=y-(u===171?14:16);
     rect(u,top,2,10,colour);rect(u-4,top+8,6,4,colour);rect(u-3,top+7,4,6,colour)
   }
   rect(171,y-15,6,3,colour);rect(176,y-16,5,3,colour)
 }else{
   // A tiny sight with an open centre, distinct from the volume note.
   for(const d of [-1,1]){
     rect(174+d*6,y-11,2,7,colour);rect(172,y-9+d*6,7,2,colour);
     rect(174+d*4,y-9+d*4,2,2,colour)
   }
   rect(174,y-16,2,5,colour);rect(174,y-5,2,5,colour);
   rect(167,y-9,5,2,colour);rect(178,y-9,5,2,colour);
   rect(174,y-9,2,2,colour)
 }
 text(title,193,y-8,14,paper);
 text(label(value),340,y-8,13,muted,'right');
 text(value+'%',396,y-8,14,colour,'right',true);
 for(const plus of [false,true]){
   const u=plus?x+w:157,over=reach(ui,name+(plus?'Up':'Down'),u,y,36,h);
   const disabled=plus?value===max:value===min;
   const a=u+18,fg=disabled?'#896e52':over?ivory:gold;
   bevel(a-12,y+3,24,21,ink,3);
   bevel(a-11,y+4,22,18,over&&!disabled?'#8c5330':'#61422a',2);
   rect(a-5,y+12,11,2,fg);
   if(plus)rect(a-1,y+8,3,10,fg)
 }
 const point=n=>x+Math.round((w-1)*(n-min)/(max-min)),thumb=point(value);
 bevel(x-2,y+8,w+4,11,ink,2);
 rect(x,y+10,w,7,'#795437');
 rect(x,y+10,thumb-x,7,lit?'#d88b3d':'#a48765');
 rect(x,y+10,thumb-x,4,colour);
 for(let n=min+tick;n<max;n+=tick){
   const mark=point(n),centre=n===(min+max)/2;
   rect(mark,y+10,1,7,'#38231dc2');
   if(centre||n%25===0)rect(mark-1,y+20,3,centre?5:2,centre?gold:'#a88053')
 }
 bevel(thumb-6,y+3,13,21,ink,3);
 bevel(thumb-5,y+4,11,18,hot?'#fff2bb':colour,2);
 rect(thumb-3,y+20,7,2,'#af6836');
 rect(thumb-1,y+9,3,8,'#764026')
}
function guide(p,ui,c){
 const {text,rect,bevel,key}=p,i=ui.guide;
 bevel(443,44,376,450,'#271d19',5);
 text(ui.touch?'터치 가이드':'키 가이드',463,69,20,ivory,'left',true);
 if(!ui.touch)text(ui.sliderFocus?'1 ~ 3':'←  →    또는    1 ~ 3',799,70,13,muted,'right');
 pages.forEach((name,k)=>{
   const x=462+116*k,over=reach(ui,'guide'+k,x,95,110,35);
   bevel(x,95,110,35,i===k?'#f7c969':over?'#795333':'#493326',3);
   if(i===k)rect(x+4,128,102,2,'#bd7c32');
   text(name,x+55,113,15,i===k?'#412919':paper,'center',false,i===k?0:1)
 });
 const entries=ui.touch?touch[i]:manual[i];
 entries.forEach(([label,binding],j)=>{
   const y=158+30*j;
   if(j%2===0)rect(462,y-13,338,27,'#352820');
   text(label,470,y+1,15,paper);
   p.g.font='13px Galmuri,monospace';
   const width=Math.max(22,Math.ceil(p.g.measureText(binding).width)+15);
   if(ui.touch)text(binding,792,y+1,14,muted,'right');
   else key(binding,792-width/2,y,width)
 });
 if(ui.touch)touchExtra[i].forEach(([id,name],j)=>{
   const x=462+j%3*115,y=i===1?390:278+Math.floor(j/3)*53;
   button(p,ui,id,x,y,107,i===1?33:45,name)
 });
 rect(462,432,338,1,'#845d37');
 const finalHunt=i===1&&c.tale.guided&&c.tale.current.id==='hunt';
 const [top,sub]=finalHunt?[ui.touch?'은신한 채 2초 멈추면 호루라기를 불 수 있어요.':'C로 은신하고 2초 멈춘 뒤 O로 두 번 불어요.',
   '반달귀가 소리를 쫓아와요. 조용히 옆으로 비켜요.']:ui.touch&&i===0?['사진을 찍으려면 사진을 누른 뒤 촬영하세요.','사진첩에서 촬영한 장소와 시간을 볼 수 있어요.']:tips[i];
 text(top,631,451,13,gold,'center',false,0,340);
 text(sub,631,474,13,paper,'center',false,0,340)
}
export function menu(p,v,game,ui){
 const {text,plaque,rect,bevel,diamond,g}=p,c=game.c;
 plaque(126,29,708,482);
 text('일시정지',283,63,25,gold,'center',true);
 for(const sign of [-1,1]){
   const x=283+sign*68;
   rect(sign<0?158:x,63,57,1,'#966c40');diamond(x,63,3,brass)
 }
 bevel(156,84,254,44,ink);
 Daylight.sky(g,c,160,88,246,36);
 text(Districts.at(c.hero.x,c.hero.y).name,159,144,17,ivory,'left',true);
 text(c.weather.name+'  '+localTime(c),407,144,13,muted,'right',false,0,122);
 const job=Requests.job(c);
 const msg=c.tutorial?'연습  ·  '+Tutorial.instruction(c).title:
   c.tale.guided?'메인 '+(c.tale.q.chapter+1)+'장  '+c.tale.current.name:job?'의뢰  '+job.name:c.frontier.settled?'자유 탐사':'사냥  '+c.quest.name;
 text(msg,159,166,13,gold,'left',false,0,179);
 text((c.frontier.days+1)+'일차',407,166,13,mint,'right');
 setting(p,ui,'sound',180,'전체 소리',ui.mute?'꺼짐':'켜짐',ui.mute?'muted':'sound',!ui.mute);
 slider(p,ui,'music');
 slider(p,ui,'sens');
 setting(p,ui,'quality',317,'도트 크기',detail[v.quality]);
 setting(p,ui,'hide',346,'화면 안내',ui.hide?'숨김':ui.simple?'간단히':'모두 표시');
 if(document.fullscreenEnabled)setting(p,ui,'size',375,'전체 화면',document.fullscreenElement?'켜짐':'꺼짐',
    document.fullscreenElement?'shrink':'expand',!!document.fullscreenElement);
 button(p,ui,'resume',157,410,251,35,'계속하기',true);
 button(p,ui,'practice',157,451,122,35,c.tutorial?'연습 끝내기':'도윤과 연습');
 button(p,ui,'reset',286,451,122,35,'새 탐험');
 guide(p,ui,c);
 if(!ui.confirm)return;
 ui.buttons.length=0;
 rect(0,0,960,540,'#150f13a6');plaque(285,177,390,182);
 text('새 탐험을 시작할까요?',480,213,19,gold,'center',true);
 text('지금까지 진행한 1인칭 탐험의 저장 기록이',480,248,14,ivory,'center');
 text('새 탐험으로 바뀝니다.',480,270,14,ivory,'center');
 button(p,ui,'cancel',312,298,155,38,'취소',true);
 button(p,ui,'reset',492,298,155,38,'새 탐험 시작',false,true)
}
