import {V} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,tau,atan2,angle,abs,distance,clamp,smooth,min,round,floor,jeep,clues,height} from './land.mjs';
import {gold,paper,muted,brass,ivory,red,ink,lens} from './paint.mjs';
import {range,focusRange} from './hunt.mjs';

const directions=['북','북동','동','남동','남','남서','서','북서'];
const heading=u=>directions[(8+round(u*4/PI))%8];
const format=n=>round(n)+' m';
function compass(p,s,goal){
 const {g,rect,text,diamond}=p,c=480,y=23;
 const fade=g.createLinearGradient(340,0,620,0);
 for(const [n,a] of [[0,0],[.19,.33],[.5,.55],[.81,.33],[1,0]])fade.addColorStop(n,'rgba(33,18,13,'+a+')');
 rect(340,5,280,37,fade);rect(342,31,276,1,'#ffdda071');
 const turn=s.yaw*180/PI,n=round(turn/7.5);
 for(let j=n-8;j<=n+8;j++){
  const u=(j*7.5-turn)*2.02;
  g.save();g.globalAlpha=clamp((126-abs(u))/29);
  if(j%6===0)text(directions[((j/6)%8+8)%8],c+u,17,12,j%12===0?ivory:paper,'center',true,1);
  const h=j%6===0?6:j%2===0?4:2;
  rect(c+u,32-h,1,h,ink);rect(c+u-1,31-h,1,h,paper);
  g.restore()
 }
 for(let i=0;i<5;i++)rect(c-i,32+i,i*2+1,1,ink);
 for(let i=0;i<4;i++)rect(c-i,32+i,i*2+1,1,gold);
 if(goal){
   const a=angle(atan2(goal.x-s.x,s.z-goal.z)-s.yaw);
   const u=clamp(a*115,-126,126);
   diamond(c+u,26,5,ink);diamond(c+u,26,4,gold);diamond(c+u,26,1,'#9d5022')
 }
}
function antler(p,x,y){
 const {rect}=p;
 for(const d of [-1,1]){
  for(let i=0;i<5;i++)rect(x+d*(i*2+1)-1,y+2-i,3,2,gold);
  rect(x+8*d,y-6,2,5,gold);rect(x+4*d,y-4,2,4,brass);rect(x+2*d,y+2,2,3,brass)
 }
 rect(x-1,y+2,3,5,gold)
}
function rounds(p,s,x,y){
 const {rect,text,bevel,bar}=p;
 bevel(x,y,110,32,'#211615d6');
 for(let i=0;i<5;i++){
  const dx=x+11+i*10,loaded=i<s.ammo;
  rect(dx+2,y+7,2,3,loaded?'#ee984e':'#5e4733');
  rect(dx+1,y+9,4,5,loaded?'#b46a34':'#624731');
  rect(dx,y+14,6,9,loaded?'#c58438':'#70503a');
  if(loaded){rect(dx+1,y+14,2,9,'#f9d580');rect(dx+1,y+10,1,4,'#ffbb5a')}
  rect(dx,y+24,6,1,loaded?gold:brass)
 }
 rect(x+66,y+8,1,17,'#785338');
 text(s.reload?'장전':s.ammo,x+88,y+17,s.reload?12:17,ivory,'center',true);
 if(s.reload)bar(x+3,y+31,104,1-s.reload/1.68,gold,2)
}
function check(p,s,mobile){
 const {g,rect,text,bar,plaque,ring,key,vignette,bevel}=p,k=s.skin;
 const c=k.checks.find(c=>c.ready&&c.result===null);
 const x=480,y=263;
 vignette(.81);
 if(c){
  const t=(k.elapsed-c.start)/1.31,a=t*tau-PI/2,b=c.goal*tau-PI/2;
  ring(x,y,45,90,0,tau,'#170f16bb');ring(x,y,87,5,0,tau,ink);
  ring(x,y,87,2,0,tau,ivory);
  ring(x,y,80,1,0,tau,'#d0b37d');
  ring(x,y,81,14,b-.103*tau,b+.103*tau,ivory);
  ring(x,y,81,11,b-.098*tau,b+.098*tau,'#df9533');
  ring(x,y,81,15,b-.031*tau,b+.031*tau,ivory);
  for(let l=48;l<101;l++){
   const w=1+floor((l-45)/16);rect(x+cos(a)*l-w/2,y+sin(a)*l-w/2,w,w,'#ff4b30')
  }
  plaque(x-23,y-20,46,41,true);text(mobile?'터치':'E',x,y+1,mobile?14:22,ivory,'center',true)
 }else if(k.tip>0)text(k.msg,x,y,20,gold,'center',true,2);
 plaque(302,36,356,81,false,true);
 text('무두질',480,57,16,gold,'center',true);
 bar(330,72,300,k.elapsed/10,gold,6);
 const tip=k.elapsed>9.38?'가죽을 접어 배낭에 넣는 중…':'바늘이 흰 구간에 올 때 '+(mobile?'화면을 터치하세요':'E를 누르세요');
 text(tip,480,96,13,paper,'center')
}
function marker(p,v,s,goal,label){
 if(!goal)return;
 const a=V(goal.x,height(goal.x,goal.z)+.63,goal.z);
 if(a.clone().sub(v.eye.position).dot(v.eye.getWorldDirection(V()))<=0)return;
 a.project(v.eye);
 if(abs(a.x)>.88||abs(a.y)>.79)return;
 const x=480+round(a.x*480),y=round(270-270*a.y);
 const {text,bevel,diamond}=p;
 diamond(x,y,7,ink);diamond(x,y,5,gold);diamond(x,y,2,ink);
 if(distance(s,goal)>3.17){
   const caption=label+'  '+format(distance(s,goal)),w=caption.length*9+18;
   bevel(x-w/2,y-32,w,19,'#251711bf');
   text(caption,x,y-22,12,ivory,'center',true)
 }
}
export function goalFor(s,d){
 if(d.packed)return {point:jeep,name:'지프로 복귀',label:'지프'};
 if(d.dead)return {point:d,name:'별등이 무두질',label:'별등이'};
 if(d.escaped){
  const p=d.trail[d.point];
  return p?{point:p,name:'새 발자국 추적',label:'발자국'}:
   {point:d.run?d.trail.at(-1):d.mark,name:'별등이 찾기',label:'마지막 위치'}
 }
 const p=clues.find(a=>!s.clues.includes(a));
 return p?{point:p,name:'흔적 조사  '+s.clues.length+'/3',label:p.kind==='hair'?'흰 털':'발자국'}:
   {point:d,name:'흰 별무늬 사슴 사냥',label:'별등이'}
}
export function overlay(p,v,game,ui){
 const {g,rect,plaque,diamond,text,vignette,bar,key,bevel}=p,{s,d}=game;
 const ready=ui.mode==='ready',mobile=ui.touch;
 const no=ui.hide&&ui.mode==='play';s.noHud=no;
 const goal=goalFor(s,d),brief=goal.name;
 g.clearRect(0,0,960,540);
 vignette(.17+s.focus*.38+s.tracking*.71,105,548,'#170f16');
 if(s.tracking>.01)rect(0,0,960,540,'rgba(24,15,24,'+.22*s.tracking+')');
 if(s.pop>.04)rect(0,0,960,540,'rgba(255,211,117,'+.72*s.pop+')');
 if(s.skin){check(p,s,mobile);return}
 if(s.aim>.55){
  const color=s.hit?(s.range>range?'#ff5b38':s.range>focusRange?'#ffe258':'#76ff9f'):'#ffe4b5';
  lens(p,s,color,mobile);
  const closing=smooth(.55,.706,s.aim)*(1-smooth(.706,.91,s.aim));
  if(closing>.01){
   vignette(closing,8,305,'#0e0d12');
   rect(0,0,960,540,'rgba(14,13,18,'+.78*closing+')')
  }
  if(!no&&s.aim>.88&&!mobile)rounds(p,s,815,474);
  return
 }
 if(no||s.done||ui.mode==='map'||ui.mode==='menu')return;
 if(!ready){
   const point=d.dead?goal.point:s.track&&distance(s,goal.point)>3.6?goal.point:null;
   compass(p,s,point);
   if(d.dead&&distance(s,goal.point)>2.75||s.track&&(!d.escaped&&s.clues.length<3||d.escaped))
    marker(p,v,s,goal.point,goal.label);
   if(!s.stowed&&s.tracking<.4){diamond(480,270,2,'#171217bb');diamond(480,270,1,ivory)}
 }
 // Keep the details away from the sight line and the near riverbank.
 if(!mobile||!ui.playing){
   const u=18,y=18;
   if(!ready){
    const label=d.packed?'별등이 가죽  ·  '+s.quality:d.dead?'사냥한 별등이':'별등이의 흔적';
    plaque(u,y,195,62);
    antler(p,u+21,y+19);
    text(label,u+38,y+20,14,gold,'left',true);
    text(brief,u+13,y+43,13,paper);
    if(d.dead||d.escaped||s.clues.length===3){
     text(format(distance(s,goal.point)),u+182,y+43,12,muted,'right')
    }else if(!s.entered&&s.spent<14){
     text('Q  추적',u+181,y+43,12,muted,'right')
    }
   }
 }else text(brief,16,24,15,paper,'left',true,1);
 if(ready){
  const cx=480;
  const shade=g.createLinearGradient(0,389,0,540);
  shade.addColorStop(0,'#10081000');shade.addColorStop(1,'#110c11ac');rect(0,389,960,151,shade);
  const x=17,y=17;
  plaque(x,y,178,54,false,true);antler(p,x+25,y+26);
  text('황금 습지',x+45,y+19,16,ivory,'left',true);
  text('갈빛 사냥꾼  ·  1인칭',x+44,y+38,11,gold);
  plaque(cx-99,441,198,42,ui.hover==='start',true);
  diamond(cx-76,462,3,gold);diamond(cx+76,462,3,gold);
  text(mobile?'터치해서 시작':'클릭해서 시작',cx,463,17,ivory,'center',true,1);
  text(mobile?'왼쪽은 이동   ·   오른쪽은 시점':'WASD  이동     ·     마우스  시점     ·     Esc  조작법',cx,505,13,paper,'center',false,1);
  return
 }
 if(!mobile){
   if(!s.stowed)rounds(p,s,832,489);
   if(s.stamina<.99||s.run>.1)bar(24,507,133,s.stamina,s.tired?red:gold);
   if(s.track||s.crouch){
    const m=s.track?(s.crouch?'은신  ·  추적':'흔적 추적'):'은신 중';
    bevel(18,465,104,28,'#251610cf');diamond(32,479,3,s.track?red:gold);
    text(m,78,480,13,paper,'center',true)
   }
 }
 if(d.alerted&&!d.dead){
   const a=angle(atan2(d.x-s.x,s.z-d.z)-s.yaw);
   const label=(d.run?'달아나는 중':'경계 중')+'  ·  '+heading(s.yaw+a);
   bevel(406,49,148,28,'#211616c9');text(label,480,64,13,red,'center',true);
   if(!d.run)bar(415,75,130,d.fear,red,2)
 }
 if(s.note){
   const w=min(556,s.note.text.length*13+46);
   g.save();g.globalAlpha=clamp(s.note.life*4);
   bevel(480-w/2,382,w,33,'#211816e3');text(s.note.text,480,399,14,paper,'center',false,1);
   g.restore()
 }
 if(s.near&&!s.gather&&s.aim<.24){
   const n=s.near,w=n.text.length*14+66;
   plaque(480-w/2,446,w,36,false);
   if(!mobile)key('E',480-w/2+23,464);
   text(n.text+(mobile?'  ›':''),480+(mobile?0:12),465,14,gold,'center',true);
   if(s.observe>0)bar(482-w/2,480,w-4,s.observe/.82,gold,3)
 }else if(s.spent<12&&!s.entered&&!s.aimed&&!s.note&&!mobile&&!d.dead){
   bevel(344,462,272,25,'#1e1513c9');text('Q   흔적 추적      ·      우클릭   조준',480,475,13,paper,'center')
 }
}
