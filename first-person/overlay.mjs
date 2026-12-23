import {frost} from './cold.mjs';
import {rearWords} from './white-breath.mjs';
import {traceBark} from './tree-study.mjs';
import {readStep} from './read-step.mjs';
import {nameInView} from './field-names.mjs';
import {chapterName,direction} from './casebook.mjs';
import {earLine} from './listen.mjs';
import {slipState,slip} from './track-slip.mjs';
import {glasses,scopeNotes} from './optics.mjs';
import {drawImpact} from './impact.mjs';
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
 ui.investigate=null;
 const no=ui.hide&&ui.mode==='play';s.noHud=no;
 g.clearRect(0,0,960,540);
 vignette(.17+s.focus*.38+s.tracking*.66,105,548,'#170f16');
 if(s.tracking>.01)rect(0,0,960,540,'rgba(24,15,24,'+.16*s.tracking+')');
 if(s.pop>.04)rect(0,0,960,540,'rgba(255,211,117,'+.72*s.pop+')');
 if(ui.mode!=='play')return;
 if(s.chill)frost(g,s);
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
   if(c.tutorial)c.mentor.recollect(p,s,ui);
   scopeNotes(p,c,s,ui,reason);
   const a=Requests.owner(c,c.hover);
   const watch=a&&Requests.job(c,a).type==='watch';
   if(!s.flash?.hit)message(c.hintTime>0?c.alert:c.tutorial?Tutorial.instruction(c).text:mobile&&watch?Requests.status(c,a):reason,385);
  }
  if(!no&&s.flash?.hit)drawImpact(p,s);
  return
 }
 if(no)return;
 const guided=t.guided;
 const brief=ui.simple&&!c.tutorial&&!s.track;
 const seeking=!c.tutorial&&s.time<s.findUntil;
 // During the extra footfall, keep the task in the corner and E by
 // the hand. A floating label across the leaves hides the only cue
 // that tells a player without sound which way to turn.
 const footfall=c.extraStep?.speaking;
 const heard=!seeking&&!footfall&&c.trailEar?.view();
 if(__DEBUG__)v.listenReview=heard;
 const late=c.lastCup.byTin&&!seeking&&!c.tracking&&!c.tutorial;
 const goal=late?{title:'마지막 발자국  ·  본부의 아침',line:c.lastCup.lastThought}:seeking?{point:c.trader,title:'상인 태수',line:'남쪽 본부  ·  가죽 판매, 개조와 보급'}:heard||objective(c,guided,job,ticket);
 const point=world(goal.point);
 if(!brief){
  compass(p,s,c,point,mobile);
  if(!seeking)c.waypost.draw(p,s,mobile);
  if(mobile){
    g.save();g.translate(315,10);g.scale(.92,1);windStrip(p,c,s.yaw,0,0);g.restore()
  }else windStrip(p,c,s.yaw,827,70)
 }
 if(s.down<.5&&!s.stowed){diamond(480,270,2,'#171217bb');diamond(480,270,1,ivory)}
 const showingHit=s.flash?.hit&&!s.aiming&&!s.meal&&!s.fill&&!s.spot&&!s.craft;
 if(showingHit)drawImpact(p,s);
 if(!footfall)nameInView(p,v,game,ui,goal,seeking);
 if(!footfall&&!seeking&&point&&!c.hover&&!goal.point.village&&(c.tutorial||s.track||distance(s,point)<8||s.spent<12))
  marker(p,v,s,point,goal.label,.56);
 const section=late?'return':seeking?'market':c.fieldDone?'finish':c.returning?'return':guided?'story':
   job||Requests.pin(c)?'job':c.frontier.settled?'free':'hunt';
 if(!brief||seeking||c.fieldDone)assignment(p,c,s,goal,point?distance(s,point):null,section,mobile);
 if(!mobile){
  if(!brief)weatherPlate(p,c);
  if(!s.stowed&&s.down<.9&&(!brief||s.ammo<5||s.reload))rounds(p,s,832,489)
 }
 vitals(p,c,s,mobile,brief);
 if(c.tutorial)c.mentor.recollect(p,s,ui);
 if(s.spot){
   const bad=s.spot.reason;
   plaque(277,416,406,76);
   text(bad||'나뭇가지 3개  +  부싯돌 1회  ·  3분',480,439,16,bad?red:gold,'center',true,1,391);
   text(mobile?'걸어서 위치를 옮겨 보세요.':'E  피우기      ·      우클릭 / Esc  취소',480,469,14,paper,'center',true,1);
   return
 }
 if(s.craft)return;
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
 if(c.hover&&!s.stowed)message(s.label+'  ·  '+format(s.range),219,gold);
 const vow=!s.scatter&&c.mentor.vow(p,s,ui);
 const note=vow||heard?.ear?.heard?null:slipState(c,s);
 if(__DEBUG__)v.lastSlip=note;
 if(note&&c.meals.noticeTime<=0&&!c.saveError&&(c.hintTime<=0||note.progress!==undefined)){
   slip(p,c,note,mobile);return
 }
 const prog=c.reading?.progress||t.search?.progress;
 if(prog>0&&prog<1)bar(425,322,110,prog,gold);
 // A glance at last night's trail must never replace an interaction,
 // a timed clue, or the quiet interval in which a sound is expected.
 const context=s.near==='흔적 살피기'&&Ecology.signs[c.trace?.type];
 const free=!vow&&!footfall&&(s.pitch<0||game.rubs.length&&s.pitch<.433)&&!seeking&&!brief&&(!s.near||context)&&!s.aiming&&s.aim<.04&&!s.fill&&!s.skin&&
   !c.tutorial&&!c.fieldDone&&!c.returning&&!c.approach&&!c.saveError&&!c.threat?.alive&&
   !c.hover&&!c.reward&&c.hintTime<=0&&!c.meals.action&&c.meals.noticeTime<=0&&
   !c.reading&&!prog&&q.readTime<=0&&!heard?.sound&&!heard?.ear&&!c.compared&&
   !c.tale.modal&&!c.tale.near()&&!(guided&&t.cat?.listen)&&
   !(c.track&&c.explanation>0)&&c.trace?.sign==null&&c.trace?.site==null;
 const back=rearWords(c);
 const fieldPrint=game.stepReader(free&&!back);
 if(__DEBUG__)v.stepSeen=fieldPrint;
 if(fieldPrint){
   if(fieldPrint.m?.surface==='bark'&&fieldPrint.fade>=1)traceBark(c,fieldPrint.m);
   readStep(p,fieldPrint,mobile,context);
   if(!context)return
 }
 else if(c.meals.noticeTime>0)message(c.meals.notice,390);
 else if(c.reward){
  const item=c.reward;
  message(c.species[item.kind].name+' 가죽  ·  '+Pelts.grade(item.damage)+'등급  '+Pelts.price(item)+' G'+(item.meat?'   + 생고기 1점':''),390,gold)
 }else if(c.hintTime>0){
  // A place can be discovered on the very frame a hoof lands. Keep
  // both the discovery and the turn prompt, including on a muted phone.
  const listen=heard?.ear&&(heard.ear.heard||heard.ear.ready);
  // Lowering the rifle early should not put the routine contract
  // reminder directly under a critical hit. It still has time to show.
  if(!showingHit||!c.alert.startsWith('일반 사냥'))message(c.alert,(listen||back)&&!showingHit?347:390);
  if(listen)earLine(p,heard.ear,s.yaw,s.near?376:mobile?391:467);
  else if(back)tracking(p,...back,s.near?374:mobile?391:467)
 }
 else if(c.saveError)message('탐험을 저장하지 못했어요. 브라우저의 저장 공간을 확인하세요.',390,red);
 else if(back)tracking(p,...back,s.near?374:mobile?391:467);
 else if(heard?.ear&&(heard.ear.ready||heard.ear.heard)){
  earLine(p,heard.ear,s.yaw,s.near?376:mobile?391:467)
 }
 else if(heard?.sound){
  if(brief)message(heard.line,390)
 }
 else if(guided&&t.cat?.listen&&!c.threat&&!c.meals.action){
  if(!s.whistling)listening(p,t.cat.listen,s.near?381:mobile?395:475)
 }
 else if(c.tracking||c.reading||q.readTime>0){
  const [a,b]=guided&&s.track&&(t.cat?.message()||StoryField.sense(c,t))||Trails.message(c);
  if(c.tracking||c.reading)tracking(p,a,b,s.near?375:mobile?392:469);
  else message(b,390)
 }else if(c.meals.action)message('준비 중…',390);
 else if(!vow&&!s.scatter&&!c.threat?.alive&&c.peril.status<=0&&c.meals.source&&!mobile)message((c.meals.source==='옹달샘'?'옹달샘   ·   ':'')+'F   물 마시기     ·     T   수통 채우기',390);
 if(s.near){
   const main=s.near===c.tale.current.name&&c.tale.near();
   const label=fieldPrint&&context?'근처 '+context+' 조사':main?'메인  ·  '+s.near:s.near;
   const w=label.length*14+66;
   plaque(480-w/2,446,w,36);
   if(mobile){
     // Keep the centre shortcut on the visible prompt. Its margin ends
     // below the print card, even when a second sign comes into range.
     const width=Math.max(236,w+18);
     ui.investigate={id:'KeyE',x:480-width/2,y:438,w:width,h:52}
   }
   if(!mobile)key('E',480-w/2+23,464);
   text(label+(mobile?'  ›':''),480+(mobile?0:12),465,14,gold,'center',true);
 }else if(!s.scatter&&!vow&&!mobile&&!brief&&s.spent<13&&!c.tutorial&&!c.tracking)message('Q  추적    ·    우클릭  조준    ·    Esc  조작법과 연습',478);
}

function objective(c,story,job,ticket){
 const t=c.tale,q=c.quest;
 if(c.tutorial){
  const a=Tutorial.instruction(c);
  return {title:a.title,line:a.text,point:Tutorial.goal(c),label:a.title}
 }
 if(c.returning||c.fieldDone)return {title:'남쪽 야영지',line:c.fieldDone?'사냥을 마치고 다음 기록으로':'이동 키로 자동 복귀 중단',point:c.camp,label:'본부'};
 if(story){
  const n=t.current,lead=t.lead();
  // The last surveyed habitat is a way back to the marsh, not a new clue.
  const point=n.id==='hunt'&&lead&&!Number.isInteger(t.q.pin)&&!t.q.last&&Ecology.dist(lead,c.hero)<64?null:lead;
  const alarm=n.id==='mill'&&c.riverAlarm?.()||n.id==='pack'&&c.packWatch?.();
  if(alarm)return {title:chapterName(t),sound:true,line:alarm};
  return {title:chapterName(t),point,label:point?.name||n.name,line:direction(c,point)}
 }
 if(job&&!Requests.pin(c)){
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
