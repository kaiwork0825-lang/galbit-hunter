import {V} from '../art/hunter/voxel.mjs';
import {PI,atan2,angle,abs,distance,clamp,round,height} from './land.mjs';
import {gold,paper,muted,brass,ivory,red,ink,lens} from './paint.mjs';
import {world} from './hunt.mjs';

const directions=['북','북동','동','남동','남','남서','서','북서'];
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
   if(abs(a)>1.1)for(let i=0;i<5;i++){
    const x=c+Math.sign(a)*(141-i);
    rect(x,26-i,2,2*i+1,gold)
   }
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
function marker(p,v,s,goal,label,lift=.63){
 if(!goal)return;
 const a=V(goal.x,height(goal.x,goal.z)+lift,goal.z);
 if(a.clone().sub(v.eye.position).dot(v.eye.getWorldDirection(V()))<=0)return;
 a.project(v.eye);
 if(abs(a.x)>.88||abs(a.y)>.79)return;
 const x=480+round(a.x*480),y=round(270-270*a.y);
 const {text,bevel,diamond}=p;
 diamond(x,y,7,ink);diamond(x,y,5,gold);diamond(x,y,2,ink);
 if(distance(s,goal)>3.17||lift>1){
   const caption=label+(distance(s,goal)>3.17?'  '+format(distance(s,goal)):''),w=caption.length*9+18;
   bevel(x-w/2,y-32,w,19,'#251711bf');
   text(caption,x,y-22,12,ivory,'center',true)
 }
}
export function overlay(p,v,game,ui){
 const {g,rect,plaque,diamond,text,vignette,bar,key,bevel}=p,{s,c}=game;
 const ready=ui.mode==='ready',mobile=ui.touch;
 const no=ui.hide&&ui.mode==='play';s.noHud=no;
 g.clearRect(0,0,960,540);
 vignette(.17+s.focus*.38+s.tracking*.66,105,548,'#170f16');
 if(s.tracking>.01)rect(0,0,960,540,'rgba(24,15,24,'+.16*s.tracking+')');
 if(s.pop>.04)rect(0,0,960,540,'rgba(255,211,117,'+.72*s.pop+')');
 if(ready){
  const cx=480;
  const shade=g.createLinearGradient(0,389,0,540);
  shade.addColorStop(0,'#10081000');shade.addColorStop(1,'#110c11ac');rect(0,389,960,151,shade);
  const x=17,y=17;
  plaque(x,y,178,54,false,true);antler(p,x+25,y+26);
  text(c.region,x+45,y+19,16,ivory,'left',true);
  text('갈빛 사냥꾼  ·  1인칭',x+44,y+38,11,gold);
  plaque(cx-99,441,198,42,ui.hover==='start',true);
  diamond(cx-76,462,3,gold);diamond(cx+76,462,3,gold);
  text(c.resuming?'이어하기':mobile?'터치해서 시작':'클릭해서 시작',cx,463,17,ivory,'center',true,1);
  text(mobile?'왼쪽은 이동   ·   오른쪽은 시점':'WASD  이동     ·     마우스  시점     ·     Esc  조작법',cx,505,13,paper,'center',false,1);
  return
 }

 if(ui.mode!=='play')return;
 if(c.lens?.photo){game.photos.finder(p);return}
 if(s.wasPhoto&&s.aim>.05)return;
 if(c.work){
  game.core.render();
  g.drawImage(document.getElementById('game'),0,0,960,540);return
 }
 function message(t,y=404,color=paper){
  if(!t)return;
  g.font='14px Galmuri';const w=Math.min(706,g.measureText(t).width+35);
  bevel(480-w/2,y-15,w,30,'#211816eb');
  text(t,480,y+1,14,color,'center',false,1,w-20)
 }
 const job=Requests.job(c),ticket=Requests.ongoing(c),q=c.quest,t=c.tale;
 if(s.aim>.55){
  const reason=c.hover&&(Districts.boundary(c,c.hover.x,c.hover.y)||c.tale.cat?.blocked(c.hover)||Requests.locked(c,c.hover)||(Quests.locked(c,c.hover)?'먼저 단서를 모두 조사하세요.':''));
  const color=c.lens?.glass?'#a6e7bb':reason?'#ffb071':c.band?.color||paper;
  lens(p,s,color,mobile,!reason&&!c.lens?.glass&&c.band?.far);
  if(!no&&s.aim>.86){
   if(!mobile&&!c.lens?.glass)rounds(p,s,815,474);
   const a=Requests.owner(c,c.hover);
   const watch=a&&Requests.job(c,a).type==='watch';
   if(watch&&a.watch)bar(405,144,150,a.watch/2,gold,5);
   message(c.hintTime>0?c.alert:c.tutorial?Tutorial.instruction(c).text:watch?Requests.status(c,a):reason||c.lens?.glass&&'쌍안경으로 관찰 중',385);
  }
  return
 }
 if(no)return;
 const guided=t.guided;
 const seeking=!c.tutorial&&s.time<s.findUntil;
 const goal=seeking?{point:c.trader,title:'상인 태수',line:'남쪽 본부  ·  가죽 판매와 장비 개량'}:objective(c,guided,job,ticket);
 const point=world(goal.point);
 compass(p,s,point);
 if(s.down<.5&&!s.stowed){diamond(480,270,2,'#171217bb');diamond(480,270,1,ivory)}
 if(!c.tutorial)for(const a of Villagers.folks){
  if(Districts.allowed(c,a.x,a.y)&&Ecology.dist(c.hero,a)<89)marker(p,v,s,world(a),a.name,2.12)
 }
 const merchant=world(c.trader);
 if(!c.tutorial&&(seeking||distance(s,merchant)<14))marker(p,v,s,merchant,'상인 태수',2.17);
 if(!seeking&&point&&!c.hover&&(!goal.point.village||distance(s,point)>=11.125)&&(c.tutorial||s.track||distance(s,point)<8||s.spent<12))
  marker(p,v,s,point,goal.label,goal.point.village?2:.56);
 const left=16,top=16;
 plaque(left,top,273,61);
 antler(p,36,36);
 text(goal.title,54,36,15,gold,'left',true,0,point?162:217);
 if(point)text(format(distance(s,point)),274,36,13,muted,'right');
 text(goal.line,30,59,goal.line.length>22?11:13,paper,'left',false,0,245);
 if(!c.tutorial&&(job||guided||c.fieldDone)&&!c.frontier.settled){
  const sub=c.fieldDone?'B  상인 찾기     ·     Enter  사냥 정산':q.name+'   '+Quests.status(q)+'    ·    '+(q.done?'X  본부 복귀':guided&&!mobile?'Y  안내 전환':'Q  흔적 추적');
  bevel(20,80,265,25,'#221411c7');text(sub,152,93,13,ivory,'center',false,1,250)
 }
 const hp=c.frontier.health;
 if(!mobile){
  const period={dawn:'새벽',day:'낮',night:'밤',dusk:'해질녘'}[Fauna.period(c)];
  bevel(743,16,201,48,'#211615d6');
  text(c.region,756,31,13,gold,'left',true);
  text(period+' · '+c.weather.name,930,31,12,paper,'right');
  text(c.tutorial?'K  연습 건너뛰기':'M 지도   N 의뢰   L 이야기   K 사진',843,51,12,paper,'center',false,0,189);
  if(!s.stowed&&s.down<.9)rounds(p,s,832,489);
  if(s.stamina<.99||s.run>.1)bar(24,515,151,s.stamina,s.tired?red:gold);
  if(s.track||s.crouch||c.returning){
   const m=c.returning?'본부 복귀 중':s.track?(s.crouch?'은신  ·  추적':'흔적 추적'):'은신 중';
   bevel(18,470,117,28,'#251610cf');diamond(32,484,3,s.track?red:gold);
   text(m,84,485,13,paper,'center',true)
  }
 }
 const danger=c.threat?.alive,need=c.meals.hungry||c.meals.thirsty;
 if(hp<100||c.warmth<.96||need||danger){
  const info=(danger?'위험   ':'')+'체력 '+round(hp)+'   체온 '+round(c.warmth*100)+'   포만 '+round(c.meals.fullness)+'   수분 '+round(c.meals.hydration);
  message(info,125,hp<40||danger?red:paper)
 }
 if(s.meal)return;
 if(c.hover&&!s.stowed)message(s.label+'  ·  '+format(s.range)+(c.hover.warning>0?'  ·  경계 중':''),219,gold);
 const prog=c.reading?.progress||t.search?.progress;
 if(prog>0&&prog<1)bar(425,322,110,prog,gold);
 if(c.meals.noticeTime>0)message(c.meals.notice,390);
 else if(c.reward){
  const item=c.reward;
  message(c.species[item.kind].name+' 가죽  ·  '+Pelts.grade(item.damage)+'등급  '+Pelts.price(item)+' G'+(item.meat?'   + 생고기 1점':''),390,gold)
 }else if(c.hintTime>0)message(c.alert,390);
 else if(c.saveError)message('탐험을 저장하지 못했어요. 브라우저의 저장 공간을 확인하세요.',390,red);
 else if(c.tracking||c.reading||q.readTime>0){
  const [a,b]=guided&&s.track&&(t.cat?.message()||StoryField.sense(c,t))||Trails.message(c);
  message(b,390);
  if(c.tracking||c.reading)message(a,359,gold)
 }else if(c.meals.action)message('준비 중…',390);
 else if(c.meals.source&&!mobile)message('F   물 마시기     ·     T   수통 채우기',390);
 if(s.near){
   const w=s.near.length*14+66;
   plaque(480-w/2,446,w,36);
   if(!mobile)key('E',480-w/2+23,464);
   text(s.near+(mobile?'  ›':''),480+(mobile?0:12),465,14,gold,'center',true);
 }else if(!mobile&&s.spent<13&&!c.tutorial&&!c.tracking)message('Q  추적    ·    우클릭  조준    ·    Esc  조작법과 연습',478);
}

function objective(c,story,job,ticket){
 const t=c.tale,q=c.quest;
 if(c.tutorial){
  const a=Tutorial.instruction(c);
  return {title:a.title,line:a.text,point:Tutorial.goal(c),label:a.title}
 }
 if(c.returning||c.fieldDone)return {title:'남쪽 야영지',line:c.fieldDone?'사냥을 마치고 다음 기록으로':'이동 키로 자동 복귀 중단',point:c.camp,label:'본부'};
 if(story){
  const n=t.current,point=t.lead();
  return {title:(t.q.chapter+1)+'장  ·  '+n.name,point,label:point?.name||n.name,
   line:t.cat?.detail()||({reed:'갈대 나루에서 수진 만나기',meal:'보리에게 고기 전달 또는 노 손질',pages:'묵은 불자리와 찢어진 천막 찾기',first:'붉은 발자국과 수첩 대조하기'})[n.id]||n.hint}
 }
 if(job){
  const point=Requests.next(c);
  return {title:job.name,point,label:point.contact?point.place:point.sign||point.place,
    line:Requests.guide(c,true,ticket)}
 }
 const pin=Requests.pin(c);
 if(pin&&Districts.open(c,pin.zone))return {title:pin.name,point:Villagers.spot(pin),line:pin.who+'에게 의뢰 받기',label:pin.who};
 if(c.frontier.settled){
  const area=Districts.at(c.hero.x,c.hero.y);
  return {title:area.name,line:'N  주민 의뢰    ·    L  이야기',point:area,label:area.village}
 }
 const point=Quests.next(q)||c.camp;
 return {title:q.name+'  ·  '+Quests.status(q),point,line:q.done?'X  본부 복귀':Quests.guide(c),label:point.sign||'본부'}
}
