import {earLine} from './listen.mjs';
import {slipState,slip} from './track-slip.mjs';
import {glasses,scopeNotes} from './optics.mjs';
import {windStrip} from './bearings.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {abs,distance,round,height} from './land.mjs';
import {gold,paper,muted,brass,ivory,red,ink,lens} from './paint.mjs';
import {assignment,weatherPlate,compass,vitals,tracking,listening} from './field-hud.mjs';
import {world} from './hunt.mjs';

const format=n=>round(n)+' m';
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
 if(y<104||y>442&&x<240)return;
 const {text,bevel,diamond}=p;
 diamond(x,y,7,ink);diamond(x,y,5,gold);diamond(x,y,2,ink);
 if(distance(s,goal)>3.17||lift>1){
   const caption=(label||'목표')+(distance(s,goal)>3.17?'  '+format(distance(s,goal)):''),w=caption.length*10+18;
   bevel(x-w/2,y-32,w,19,'#251711bf');
   text(caption,x,y-22,12,ivory,'center',true)
 }
}
export function overlay(p,v,game,ui){
 const {g,rect,plaque,diamond,text,vignette,bar,key,bevel}=p,{s,c}=game;
 const mobile=ui.touch;
 const no=ui.hide&&ui.mode==='play';s.noHud=no;
 g.clearRect(0,0,960,540);
 vignette(.17+s.focus*.38+s.tracking*.66,105,548,'#170f16');
 if(s.tracking>.01)rect(0,0,960,540,'rgba(24,15,24,'+.16*s.tracking+')');
 if(s.pop>.04)rect(0,0,960,540,'rgba(255,211,117,'+.72*s.pop+')');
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
  if(c.lens?.glass||s.wasGlass){glasses(p,v,c,s,ui,no);return}
  const reason=c.hover&&(Districts.boundary(c,c.hover.x,c.hover.y)||c.tale.cat?.blocked(c.hover)||Requests.locked(c,c.hover)||(Quests.locked(c,c.hover)?'먼저 단서를 모두 조사하세요.':''));
  const color=c.lens?.glass?'#a6e7bb':reason?'#ffb071':c.band?.color||paper;
  lens(p,s,color,mobile,!reason&&!c.lens?.glass&&c.band?.far);
  if(!no&&s.aim>.86){
   if(!mobile)rounds(p,s,815,474);
   scopeNotes(p,c,s,ui,reason);
   const a=Requests.owner(c,c.hover);
   const watch=a&&Requests.job(c,a).type==='watch';
   message(c.hintTime>0?c.alert:c.tutorial?Tutorial.instruction(c).text:mobile&&watch?Requests.status(c,a):reason,385);
  }
  return
 }
 if(no)return;
 const guided=t.guided;
 const brief=ui.simple&&!c.tutorial&&!s.track;
 const seeking=!c.tutorial&&s.time<s.findUntil;
 const heard=!seeking&&c.trailEar?.view();
 if(__DEBUG__)v.listenReview=heard;
 const goal=seeking?{point:c.trader,title:'상인 태수',line:'남쪽 본부  ·  가죽 판매와 장비 개량'}:heard||objective(c,guided,job,ticket);
 const point=world(goal.point);
 if(!brief){
  compass(p,s,c,point,mobile);
  if(!seeking)c.waypost.draw(p,s,mobile);
  windStrip(p,c,s.yaw,mobile?546:827,mobile?10:70)
 }
 if(s.down<.5&&!s.stowed){diamond(480,270,2,'#171217bb');diamond(480,270,1,ivory)}
 if(!c.tutorial)for(const a of Villagers.folks){
  if(Districts.allowed(c,a.x,a.y)&&Ecology.dist(c.hero,a)<89)marker(p,v,s,world(a),a.name,2.12)
 }
 const merchant=world(c.trader);
 if(!c.tutorial&&(seeking||distance(s,merchant)<14))marker(p,v,s,merchant,'상인 태수',2.17);
 if(!seeking&&point&&!c.hover&&(!goal.point.village||distance(s,point)>=11.125)&&(c.tutorial||s.track||distance(s,point)<8||s.spent<12))
  marker(p,v,s,point,goal.label,goal.point.village?2:.56);
 const section=seeking?'market':guided?'story':job?'job':c.fieldDone?'finish':'';
 if(!brief||seeking||c.fieldDone)assignment(p,c,s,goal,point?distance(s,point):null,section,mobile);
 if(!mobile){
  if(!brief)weatherPlate(p,c);
  if(!s.stowed&&s.down<.9&&(!brief||s.ammo<5||s.reload))rounds(p,s,832,489)
 }
 vitals(p,c,s,mobile,brief);
 if(s.fill){
   const m=c.meals;
   const x=372,y=mobile?406:457;
   bevel(x,y,216,35,'#211515d6');
   text('수통 채우기',x+13,y+14,13,paper,'left',false,1);
   text(m.stock.water+' / '+m.capacity+' mL',x+203,y+14,12,'#b6e7eb','right',false,1,110);
   bar(x+10,y+25,196,m.stock.water/m.capacity,'#92cecd',4);
   return
 }
 if(s.meal||c.meals.action?.type==='bandage')return;
 if((s.specimen?.ready||s.recordBanner&&!c.reading&&!s.near)&&!c.saveError&&!c.threat?.alive){
   if(c.hintTime>0)message(s.recordBanner?.line||c.alert,mobile?142:113,gold);
   return
 }
 if(c.hover&&!s.stowed)message(s.label+'  ·  '+format(s.range)+(c.hover.warning>0?'  ·  경계 중':''),219,gold);
 const note=heard?.ear?.heard?null:slipState(c,s);
 if(__DEBUG__)v.lastSlip=note;
 if(note&&c.meals.noticeTime<=0&&!c.saveError&&(c.hintTime<=0||note.progress!==undefined)){
   slip(p,c,note,mobile);return
 }
 const prog=c.reading?.progress||t.search?.progress;
 if(prog>0&&prog<1)bar(425,322,110,prog,gold);
 if(c.meals.noticeTime>0)message(c.meals.notice,390);
 else if(c.reward){
  const item=c.reward;
  message(c.species[item.kind].name+' 가죽  ·  '+Pelts.grade(item.damage)+'등급  '+Pelts.price(item)+' G'+(item.meat?'   + 생고기 1점':''),390,gold)
 }else if(c.hintTime>0)message(c.alert,390);
 else if(c.saveError)message('탐험을 저장하지 못했어요. 브라우저의 저장 공간을 확인하세요.',390,red);
 else if(heard?.ear&&(heard.ear.ready||heard.ear.heard)){
  earLine(p,heard.ear,s.yaw,s.near?376:mobile?391:467)
 }
 else if(heard?.sound){
  if(brief)message(heard.line,390)
 }
 else if(guided&&t.cat?.listen&&!c.threat&&!c.meals.action){
  listening(p,t.cat.listen,s.near?381:mobile?395:475)
 }
 else if(c.tracking||c.reading||q.readTime>0){
  const [a,b]=guided&&s.track&&(t.cat?.message()||StoryField.sense(c,t))||Trails.message(c);
  if(c.tracking||c.reading)tracking(p,a,b,s.near?375:mobile?392:469);
  else message(b,390)
 }else if(c.meals.action)message('준비 중…',390);
 else if(c.meals.source&&!mobile)message('F   물 마시기     ·     T   수통 채우기',390);
 if(s.near){
   const w=s.near.length*14+66;
   plaque(480-w/2,446,w,36);
   if(!mobile)key('E',480-w/2+23,464);
   text(s.near+(mobile?'  ›':''),480+(mobile?0:12),465,14,gold,'center',true);
 }else if(!mobile&&!brief&&s.spent<13&&!c.tutorial&&!c.tracking)message('Q  추적    ·    우클릭  조준    ·    Esc  조작법과 연습',478);
}

// Compact field directions. The full original instructions and dialogue
// remain on the map and in the story notebook.
const errand={
 reed:'갈대 나루에서 수진 만나기',meal:'보리에게 고기 전달 또는 노 손질',
 pages:'묵은 불자리와 찢어진 천막 찾기',first:'붉은 발자국과 수첩 대조하기',
 boat:'어촌의 복만에게 길 묻기',bank:'강기슭의 사슴 조사하기',
 reedbed:'건너편에 꺾인 갈대 찾기',burr:'북서쪽 가시덤불에서 털 채취',
 mill:'재인에게 주운 털 보여 주기',pack:'늑대 발자국과 발톱 살피기',
 den:'늑대 굴 주변의 흔적 조사',name:'한솔에게 발자국 그림 보여 주기',
 ledge:'은경에게 망볼 곳 묻기',water:'폭포 아래의 젖은 깃털 조사',
 watch:'폭포 앞 깃대에서 망보기',lake:'유림에게 목격담 듣기',
 north:'북서쪽 관찰막에서 귀와 어깨 보기',south:'동쪽 관찰막에서 오른발 보기',
 compare:'유림과 반달귀 가려내기',hut:'백준에게 산막 열쇠 받기',
 drift:'북쪽 눈밭에서 우회한 자국 찾기',cabin:'산막에 남은 물건 다섯 가지 조사',
 ridge:'가을에게 산막 지도 보여 주기',post:'경계목에 손수건 묶기',
 charcoal:'발소리를 들으며 숯가마로 걷기',echo:'되돌아가 장화 위 발자국 찾기',
 marsh:'미루에게 반달귀의 길 묻기',lair:'활동지 세 곳 조사하기',
 hunt:'바람과 발자국 읽기',farewell:'반달귀 곁에서 수첩 펼치기'
};
function objective(c,story,job,ticket){
 const t=c.tale,q=c.quest;
 if(c.tutorial){
  const a=Tutorial.instruction(c);
  return {title:a.title,line:a.text,point:Tutorial.goal(c),label:a.title}
 }
 if(c.returning||c.fieldDone)return {title:'남쪽 야영지',line:c.fieldDone?'사냥을 마치고 다음 기록으로':'이동 키로 자동 복귀 중단',point:c.camp,label:'본부'};
 if(story){
  const n=t.current,point=t.lead();
  if(n.id==='hunt'){
    const label=point?.name||'';
    const line=point?(Number.isInteger(t.q.pin)?'표시한 곳  ·  ':t.q.last?'':'조사한 곳  ·  ')+label+'  ·  '+Quests.bearing(c.hero,point):errand.hunt;
    return {title:'8장  ·  '+n.name,point,label,line}
  }
  return {title:(t.q.chapter+1)+'장  ·  '+n.name,point,label:point?.name||n.name,
   line:t.cat?.detail()||errand[n.id]||n.hint}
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
