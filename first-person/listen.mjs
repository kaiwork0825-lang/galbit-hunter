import {approach,listeningPoint,inReach} from './quarry.mjs';
import {min,max,clamp,round,sin,PI,angle,snowy} from './land.mjs';
import {points} from './bearings.mjs';

// Only the place and octant of a sound survive the instant it is heard.
// No actor, position feed or live hunting marker is exposed to the HUD.
const pause=1.25,ring=4.25,repeat=6.74;
const mainNames={deer:'옆구리의 흰 별무늬',boar:'등의 은빛 갈기',fox:'꼬리 끝의 흰 털'};
const hoof=new Set(['deer','waterdeer','moose','reindeer','ibex','boar','buffalo','mouflon']);
function echo(c,v){
 const a=v.animal,h=c.hero,at=c.now;
 const bird=a.meta.bird,water=Marsh.wet(a.x,a.y),running=a.activity==='flee'||a.state==='run';
 const steps=hoof.has(a.kind),wet=water&&a.state!=='fly';
 const rustle=!running&&!wet&&(!bird||a.state!=='fly')&&v.sound%3===1;
 const snow=a.kind==='reindeer'&&!wet&&snowy(Land.region(a.x,a.y),a.x/8,a.y/8);
 const [sound,name]=snow?['fieldSnow',running?'눈을 박차는 소리':'눈 밟는 소리']:rustle?['fieldGrass','풀이 스치는 소리']:
   wet?['fieldWater','물장구 소리']:bird?['fieldWings','날갯짓']:
   steps?['fieldHooves',running?'달아나는 발굽 소리':'발굽 소리']:['fieldPads',running?'다급한 발소리':'발소리'];
 const bearing=Quests.bearing(h,a),point={x:a.x,y:a.y};
 // The audio pans towards the world-space source as the camera turns.
 const weight=!wet||running ? 1 : a.kind==='duck' ? .678 : a.kind==='otter' ? .794 : .912;
 MarshAudio.grove(sound,point.x/8,point.y/8,weight,point);
 v.sound++;
 return {at,bearing,heard:bearing+'에서 '+name}
}

export function hearing(c,s,animals,scene){
 function available(v){
   return !!v?.animal?.awaitCall&&v.index===-1&&v.animal.alive&&!c.tutorial&&!c.tale.guided&&
     !c.fieldDone&&!c.threat&&!c.near&&!c.reading&&!c.lens&&!c.approach&&!c.work&&!c.returning&&
     !c.journey.busy&&!c.meals.action&&!c.reward&&
     (v.ticket?Requests.ongoing(c)===v.ticket&&!v.ticket.caught&&!v.ticket.fulfilled&&Requests.able(c,v.job):
       v.owner===c.quest&&!c.quest.done&&!c.frontier.settled&&!Requests.pin(c))
 }
 function prompt(){
   const v=c.trailGuide;
   return available(v)&&!v.ear?.active&&inReach(c,v)
 }
 function begin(){
   if(!prompt())return false;
   const v=c.trailGuide;
   v.ear={active:true,progress:0,at:c.now,still:0,age:0,heard:'',bearing:null,ready:true,
     start:{x:c.hero.x,y:c.hero.y}};
   v.echo=null;c.hintTime=0;c.heard='';c.explanation=0;
   return true
 }
 function pending(v,dt){
   v.echo=null;v.rest=0;v.flight=null;
   const ear=v.ear;
   if(!ear?.active)return true;
   if(!available(v)||!inReach(c,v)||Ecology.dist(ear.start,c.hero)>8||c.hero.moving&&ear.still>.22){
      v.ear=null;return true
   }
   ear.still+=dt;
   ear.progress=clamp(ear.still/pause);
   if(ear.progress<1)return true;
   if(ear.turn&&Math.abs(angle(s.yaw-ear.facing))<.26)return true;
   const a=v.animal,point=approach(c,s,a,animals,scene);
   if(point?.turn){
      ear.turn=point.turn;ear.facing=s.yaw;return true
   }
   ear.turn=0;
   if(!point||!c.roaming.arrive(a,point.x,point.y)){
      c.alert=a.meta.water?'물가를 등지고 다시 귀 기울여 보세요.':'빈터를 등지고 다시 귀 기울여 보세요.';
      c.hintTime=3.4;v.ear=null;
      return true
   }
   v.wave=null;v.stop=null;
   v.distance=Ecology.dist(c.hero,a);
   v.tier=v.distance<=150?'quiet':'listen';
   Object.assign(ear,echo(c,v),{active:false,age:0,ready:false,next:c.now+repeat});
   v.echo={at:ear.at,text:ear.heard};
   return true
 }

 function advance(v,dt){
   if(v.index!==-1||c.tutorial||c.tale.guided||v.ticket&&(!Requests.able(c,v.job)||v.ticket.fulfilled)){
     v.ear=null;return false
   }
   if(v.animal.awaitCall)return pending(v,dt);
   // An old clue, flight or conversation must never consume the next
   // actual standing interval. Looking around does not interrupt it.
   v.echo=null;
   const near=v.tier==='listen'||v.tier==='quiet';
   if(!near||c.threat||c.reward||c.reading||c.near||c.meals.action){
     v.ear=null;v.rest=0;
     return true
   }
   const ear=v.ear??={still:0,at:-100,next:0,heard:'',bearing:null,ready:false};
   const moving=c.hero.moving;
   if(moving)ear.still=0;
   else ear.still+=dt;
   const now=c.now;
   ear.age=now-ear.at;
   if(ear.age>=ring){ear.heard='';ear.bearing=null}
   // Let a nearer reply be heard before issuing another direction.
   const seen=c.hover===v.animal||v.animal.kind==='duck'&&c.lastSignal?.reeds?.active;
   if(!moving&&!seen&&ear.still>=pause&&now>=ear.next&&now>=v.soon){
     Object.assign(ear,echo(c,v));
     ear.age=0;
     ear.next=now+repeat
   }
   ear.progress=clamp(min(ear.still/pause,1-(max(ear.next,v.soon)-now)/pause));
   ear.ready=!ear.heard&&!moving&&!seen&&ear.progress>0;
   if(ear.heard)v.echo={at:ear.at,text:ear.heard};
   return true
 }
 function view(){
   const v=c.trailGuide;
   if(!v||v.index!==-1||c.tutorial||c.tale.guided||c.returning||c.fieldDone||c.threat||
      c.near||c.reading||c.lens||c.work||c.approach||c.meals.action||!v.animal?.alive)return;
   const {ear,ticket,job,animal:a}=v;
   if(ticket?(Requests.ongoing(c)!==ticket||ticket.caught||ticket.fulfilled||!Requests.able(c,job)):
     (v.owner!==c.quest||c.quest.done||!Quests.confirmed(c.quest)||Requests.pin(c)||c.frontier.settled))return;
   const title=job?.name||c.quest.name,watch=job?.type==='watch',touch=c.pointer.touch;
   const mark=job?c.species[a.kind].name:mainNames[a.kind]||c.quest.feature;
   const step=watch?'2초 관찰':'개체 확인';
   if(a.awaitCall){
     const close=inReach(c,v);
     const title=(job?job.name:c.quest.name)+'  ·  귀 기울이기';
     if(ear?.active)return {title,line:'주변 소리 듣는 중',sound:true,ear};
     if(close)return {title,line:touch?'멈춰서 귀 기울이기 누르기':'멈춰서 E로 소리 듣기',sound:true};
     const point=listeningPoint(v);
     return {title,line:Quests.bearing(c.hero,point)+' 소리 듣는 곳으로 이동',point,label:'소리 듣는 곳'}
   }
   if(c.hover===a){
     const line=watch?'조준경으로 2초간 관찰':(touch?'조준':'우클릭 조준')+'  ·  '+(job?Contracts.name(job):c.quest.name)+' 사냥';
     return {title:job?title:title+'  ·  개체 확인',line,sound:true,seen:true}
   }
   if(ear){
     let line;
     if(ear.heard)line=ear.bearing+'  ·  '+mark+' 찾기';
     else if(ear.ready)line='귀 기울이는 중';
     else if(ear.age<repeat&&!c.hero.moving)line=mark+' 찾기';
     else line='걸음을 멈추면 자동으로 듣기';
     return {title:job?title:title+'  ·  '+step,line,sound:true,ear}
   }
   if(ticket)return;
   const p=c.quest.habitat,h=c.hero;
   const d=Ecology.dist(p,h);
   if(v.flight)return {title:title+'  ·  도주 흔적',point:v.flight,label:'달아난 발자국',line:'발자국 가까이에서 멈추기'};
   if(d<164){
     const line=v.wave?'나타난 발자국 따라가기':(c.tracking?'새 발자국을 따라 이동':touch?'추적을 눌러 발자국 찾기':'Q로 발자국 찾기');
     return {title:title+'  ·  서식지',line}
   }
   return {title:title+'  ·  서식지',point:p,line:Quests.bearing(h,p)+' 서식지로 이동',label:'서식지'}
 }
 return {advance,view,begin,prompt}
}

// Only the octant of the sound is known. The chevrons turn with the
// player even on a muted device. Straight ahead is the middle 45°.
export function soundTurn(ear,yaw){
 if(!ear?.bearing)return 0;
 const n=points.indexOf(ear.bearing.slice(0,-1));
 const a=angle(n*PI/4-yaw);
 return Math.abs(a)<=PI/8?0:Math.sign(a)
}
export function earLine(p,ear,yaw,y){
 const {g,text,rect,bevel}=p,heard=ear.heard;
 if(!heard&&!ear.ready)return;
 const dir=ear.turn||soundTurn(ear,yaw);
 const label=heard||'귀 기울이는 중';
 const next=ear.turn?(dir>0?'고개를 오른쪽으로 돌려 보세요':'고개를 왼쪽으로 돌려 보세요'):heard?(dir?dir>0?'오른쪽으로 돌아보기':'왼쪽으로 돌아보기':'앞쪽을 천천히 살피세요'):'그대로 잠시 멈춰 계세요';
 const w=252,x=480-w/2;
 g.save();
 bevel(x,y,w,51,'#241812e8',5);rect(x+6,y,w-12,1,'#e6b770');
 const color=heard?'#99e0c6':'#ffc76b';
 for(let j=-4;j<=4;j++){
   const active=!!heard||j+4<9*ear.progress;
   const h=1+round((5-Math.abs(j))*(1.21+.74*sin(10*(heard?ear.age:ear.still)-.829*j)));
   rect(x+26+3*j,y+24-h,2,h*2+1,active?color:'#835838')
 }
 text(label,x+53,y+16,14,heard?'#fff4cd':'#ffcd72','left',false,1,w-60);
 text(next,x+53,y+35,13,heard?'#9ae5c3':'#dfccab','left',false,1,w-66);
 if(!heard)rect(x+5,y+48,round((w-10)*ear.progress),2,color);
 if(dir)for(let j=-4;j<=4;j++)rect(x+w-19+dir*(4-Math.abs(j)),y+35+j,3,1,color);
 g.restore()
}
