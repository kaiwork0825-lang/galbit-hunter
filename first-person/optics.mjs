import {swanActivity} from './lake-sails.mjs';
import {lapping} from './wolf-spring.mjs';
import {denVisitor} from './den-return.mjs';
import {leavingPack} from './pack-flight.mjs';
import {wolfVoice} from './wolf-calls.mjs';
import {localTime} from './field-hud.mjs';
import {round,min,clamp,abs,angle} from './land.mjs';
import {gold,ivory,paper,red,muted,mint} from './paint.mjs';
import {subject} from './camera.mjs';
import {windStrip} from './bearings.mjs';

const habits={nuthatchCall:'짧게 우는 중',sprig:'가지를 살피는 중',afterRoll:'귀를 기울이는 중',eat:'도토리를 먹는 중',watch:'주위를 살피는 중',bolt:'숲으로 달리는 중',drum:'나무를 두드리는 중',
 listen:'소리를 듣는 중',cling:'줄기에 앉아 쉬는 중',swim:'헤엄치는 중',feed:'물속을 살피는 중',flee:'날아오르는 중',
 glide:'바람을 타는 중',fly:'날아가는 중',climb:'나무에 오르는 중',descend:'나무에서 내려오는 중'};
function behavior(a){
 if(a.pursuit||a.retreat?.length||a.storyAnimal&&['stalk','snarl','rush'].includes(a.mode))return '';
 if(a.storyAnimal){
   const word={listen:'고개를 들었다',stalk:'기척을 눈치챘다',escape:'멀어지고 있다',snarl:'몸을 낮췄다',rush:'달려든다'};
   return word[a.mode]||(a.injured?'상처를 입었다':'반달 모양의 왼쪽 귀')
 }
 const howl=wolfVoice(a);
 if(howl)return howl==='wolfWarn'?'경계음을 내는 중':howl==='wolfReply'?'울음에 답하는 중':'길게 우는 중';
 if(a.warning>0||a.state==='alert')return '';
 if(a.kind==='swan'){const pose=swanActivity(a);if(pose)return pose}
 if(a.id===8712){const move=leavingPack(a);if(move)return move}
 if(a.id===8713){const visit=denVisitor(a);if(visit)return visit}
 if(lapping(a))return '샘물을 마시는 중';
 if(a.activity==='drink'&&a.state==='graze')return '물을 마시는 중';
 if(a.activity==='rest'&&a.state==='idle')return '쉬는 중';
 if(a.activity==='flee')return '달아나는 중';
 return {walk:'이동 중',run:'달리는 중',idle:'주위를 살피는 중',graze:'먹이 활동',snarl:'위협하는 중'}[a.state]
}
function divider(p,x,y,w,color){
 p.rect(x-w/2,y,w,1,'#86634387');
 for(const d of [-1,1])p.diamond(x+d*w/2,y,2,color)
}
function magnification(p,c,s,x,y,glass){
 const {rect,text}=p;
 const end=glass?6+Gear.rank(c,'glass'):Armory.zoom(c);
 text((glass?'쌍안경  ':'')+'×'+s.zoom.toFixed(1),x,y,glass?17:20,gold,'center',true);
 rect(x-52,y+25,105,1,'#81644b');
 for(let i=0;i<=10;i++)rect(x-52+round(i*10.4),y+25-(i%5?2:4),1,i%5?4:8,muted);
 p.diamond(x-52+round(clamp((s.zoom-1.3)/(end-1.3))*104),y+25,4,ivory)
}

// Ordinary inhabitants outside the hunt roster never enter the census.
// Retest only while the binoculars are actually up. Do not reveal an
// animal behind a tree or keep an identification after turning away.
const sightings=new WeakMap();
function observe(v,c,s){
 const last=sightings.get(s);
 if(last&&s.time>=last.when&&s.time-last.when<.105&&
   abs(angle(s.yaw-last.yaw))+abs(s.pitch-last.pitch)<.07/s.zoom&&abs(s.zoom-last.zoom)<.13)return last.info;
 const info=subject(v,c,s,.19);
 sightings.set(s,{when:s.time,info,yaw:s.yaw,pitch:s.pitch,zoom:s.zoom});
 return info
}
export function binocularRim(g){
 g.fillStyle='#0c1010';g.fill(Lens.binocularMask,'evenodd');
 for(const [width,color] of [[15,'#181813'],[10,'#594934'],[7,'#2e2920'],[2,'#c6a469']]){
   g.strokeStyle=color;g.lineWidth=width;g.stroke(Lens.rim)
 }
}
export function glasses(p,v,c,s,ui,hidden){
 const {g,rect,text}=p;
 const opacity=clamp((s.aim-.702)/.156);
 if(!opacity)return;
 g.save();g.globalAlpha*=opacity;
 // Use both original optical paths at 960 x 540. Both barrels see the
 // same uninterrupted world and there is no rifle reticle in this view.
 binocularRim(g);
 if(hidden){g.restore();return}
 const mobile=ui.touch,animal=c.hover,found=animal?null:observe(v,c,s);
 const label=animal?s.label:found?.label;
 const range=animal?s.range:found?.range;
 const job=animal&&Requests.owner(c,animal),watch=job&&Requests.job(c,job).type==='watch';
 const tag=label?'#feffce':'#fff6d8c2';
 for(let i=-8;i<=8;i++){
   const h=i%4?5:10;
   rect(479+i*15,399,2,h,'#2f302ec4');rect(480+i*15,399,1,h,'#f7fff396')
 }
 for(const i of [-1,1])for(const j of [-1,1]){
   for(const [k,color] of [[2,'#231f1ab0'],[1,tag]]){
     rect(480+i*19,270+j*14,i*9,k,color);rect(480+i*28,270+j*14,k,-j*8,color)
   }
 }
 text('갈빛 관측소',480,29,19,gold,'center',true);
 divider(p,350,28,92,muted);divider(p,610,28,92,muted);
 magnification(p,c,s,87,mobile?145:217,true);
 if(!mobile){
   text('휠  배율 조절',87,267,13,ivory,'center');
   text('Z  접기',87,291,13,muted,'center')
 }
 watchMeter(p,c,s,true);
 if(label){
   const x=mobile?480:874,y=mobile?109:212;
   if(mobile)p.bevel(x-132,y-14,264,28,'#151512c9');
   text(mobile?label+'   '+round(range)+' m':label,x,y,17,ivory,'center',true,1,mobile?249:145);
   const act=animal?(c.lastSignal?.activity(animal)||c.fordActivity?.(animal)||c.mallardActivity?.(animal)||c.eddy?.activity(animal)||behavior(animal)):habits[found.action];
   if(!mobile){
     text(round(range)+' m',x,242,17,gold,'center');
     divider(p,x,263,89,muted);
     if(act)text(act,x,287,14,animal?.warning?red:paper,'center',false,0,141);
     if(animal?.journalled)text('일지에 기록됨',x,316,14,mint,'center')
   }
   const info=animal?Gear.facts(c,animal,true):'';
   text([mobile?act:'',info].filter(Boolean).join('    '),480,501,15,ivory,'center',false,1,493)
 }
 const place=Districts.at(c.hero.x,c.hero.y).name+'    ·    '+localTime(c)+'    ·    '+c.weather.name;
 const sails=animal?.kind==='swan'&&watch&&job.fulfilled;
 const more=sails&&!job.sighting?.wings&&Requests.able(c,Contracts.jobs[40]);
 const print=c.backSnow;
 const detail=!label&&print?.awake&&print.held>0&&print.distance<9.83?
   (print.found?'발가락이 셋이다. 내 뒤를 따라왔다.':'눈에 눌린 자국을 살펴보는 중'):'';
 const bear=animal?.id===10063&&watch&&job.fulfilled;
 const seen=bear&&job.sighting;
 const honey=bear&&(seen?.incoming?seen.incoming+' 숲에서 벌통으로'+(seen.honey?'   ·   앞발로 받침을 짚고 꿀을 핥았다':'   ·   종달에게 이동 방향 전달'):
    '관찰 완료   ·   어느 쪽에서 오는지 더 지켜볼 수 있습니다');
 const ford=animal?.id===10070&&watch&&job.fulfilled&&
   (job.sighting?.ford?'돌 사이에 드러난 콧등   ·   선화에게 사진 전달':
     c.fordActivity?.(animal)?'관찰 완료   ·   물 위로 고개를 들 때까지 더 볼 수 있습니다':'');
 const paired='두 마리를 한 장에 담았다   ·   윤호에게 사진 전달';
 const duck=c.now-c.pairPrintAt>=0&&c.now-c.pairPrintAt<3.713?paired:animal?.id===10000&&watch&&job.fulfilled&&
   (job.sighting?.together?paired:
     c.mallardActivity?.(animal)?'관찰 완료   ·   울음이 들린 쪽으로 시야를 넓혀 보세요':'');
 const maple=c.eddy?.line();
 const sub=detail||maple||honey||ford||duck||(more?job.sighting?.cutWing?'날개 끝이 잘렸습니다   ·   배율을 낮춰 보세요':'조금 더 지켜보면 날개를 편 모습도 남길 수 있습니다':
   sails&&job.sighting?.wings?'양쪽 날개 확인   ·   유림에게 사진 전달':watch?Requests.status(c,job):animal&&!animal.journalled&&!c.tutorial?'시선을 맞추면 사냥 일지에 기록됩니다':place);
 text(c.hintTime>0&&!honey&&!ford&&!duck&&!maple?c.alert:sub,480,525,13,c.hintTime>0||honey||ford||duck||maple?gold:muted,'center',false,1,640);
 g.restore()
}

export function scopeNotes(p,c,s,ui,reason){
 const {text,bar}=p,animal=c.hover;
 watchMeter(p,c,s,false);
 if(ui.touch)return;
 const left=131,right=829;
 if(!ui.simple){
   text(Armory.guns[s.rifleId].name,left,455,16,ivory,'center',true);
   magnification(p,c,s,left,484,false);
   text('휠  배율 조절',left,526,12,muted,'center')
 }
 const color=s.exhausted?red:s.focus>.18?mint:paper;
 const label=s.exhausted?'호흡 회복 중':s.focus>.18?'숨 고르기':'Shift   숨 고르기';
 text(label,right,248,15,color,'center',true);bar(right-55,269,110,s.breath,color,5);
 if(!ui.simple)windStrip(p,c,s.yaw,771,165);
 if(!animal)return;
 const mission=Requests.owner(c,animal),special=animal.storyAnimal;
 let kind;
 if(mission)kind=Requests.status(c,mission);
 else if(special)kind=c.lastSignal?.activity(animal)||behavior(animal);
 else if(c.tutorial)kind='연습 대상';
 else if(Quests.target(c,animal))kind=Quests.locked(c,animal)?'의뢰 · '+Quests.status(c.quest):'의뢰 대상 확인';
 else if(Trails.matches(c,animal))kind='추적 중';
 if(kind)text(kind,left,191,14,gold,'center',false,0,205);
 divider(p,left,212,132,muted);
 text(s.label,left,240,20,ivory,'center',true,0,207);
 const far=c.band?.far,range=round(s.range)+' m';
 text(range+(reason?'':far?'   ·   원거리':'   ·   유효 거리'),left,270,15,reason?red:far?gold:mint,'center');
 if(animal.vitality>0&&animal.capacity>0&&!reason){
   const fraction=clamp(animal.vitality/animal.capacity);
   text('부상',left-69,338,13,gold,'center');
   bar(left-42,335,114,fraction,gold,5)
 }
 const status=special?'':behavior(animal);
 if(status)text(status,left,303,14,animal.warning>0?red:muted,'center');
 const facts=c.tutorial?'':Gear.facts(c,animal);
 if(facts)text(facts,right,314,14,paper,'center',false,0,206);
 if(special&&c.tale.current?.id==='hunt'&&!c.threat)text('앞다리 바로 위를 노린다',left,327,14,paper,'center')
}

// Both instruments use the same uninterrupted time, owned by Requests.
// Losing one animal must never transfer the reading to a second subject.
const interrupted=new WeakMap();
export function watchMeter(p,c,s,glass){
 const {g,text,rect,diamond,bevel}=p;
 let a=Requests.owner(c,c.hover);
 if(a&&Requests.job(c,a).type!=='watch')a=null;
 const prev=interrupted.get(s),limit=Requests.watchSeconds;
 const active=!!a;
 if(a&&a.watch>0&&!a.fulfilled)interrupted.set(s,{lens:c.lens,a,t:s.time});
 else if(!a&&!c.hover&&prev&&prev.lens===c.lens&&s.time>=prev.t&&s.time-prev.t<.813&&
         !prev.a.fulfilled&&Requests.tickets(c).includes(prev.a))a=prev.a;
 else interrupted.delete(s);
 if(!a)return;
 const q=Requests.job(c,a),done=a.fulfilled,valid=Requests.confirm(a)&&Requests.able(c,q);
 const color=done?mint:!active?red:gold;
 const x=480,y=glass?64:29,w=258;
 const ticks=done?limit:active&&valid?min(limit,a.watch):0;
 const label=done?'관찰 완료':!active?'시선 벗어남':!valid?Requests.status(c,a):
   (Math.floor(10*ticks)/10).toFixed(1)+' / '+limit+'초';
 g.save();
 if(!active)g.globalAlpha*=clamp((.813-(s.time-prev.t))/.212);
 bevel(x-w/2,y-17,w,34,'#181211dc',4);
 rect(x-123,y-17,246,1,'#946239');
 text(q.name,x-114,y-4,14,ivory,'left',false,1,136);
 text(label,x+114,y-4,13,color,'right',true,1,91);
 for(let i=0;i<limit;i++){
   const span=232/limit,l=x-116+span*i,k=clamp(ticks-i);
   rect(l+3,y+8,span-6,4,'#624935');
   rect(l+3,y+8,(span-6)*k,4,done?mint:gold);
   if(k>0)rect(l+3,y+8,(span-6)*k,1,ivory);
   diamond(l,y+9,2,ticks>=i?color:muted)
 }
 diamond(x+116,y+9,2,done?mint:muted);
 if(active&&c.fieldEye?.blocked(a)){
   bevel(x-127,y+21,254,27,'#21170fdb',3);
   text('시야가 가려져요  ·  옆으로 한 걸음',x,y+34,14,gold,'center',false,1,245)
 }
 g.restore()
}
