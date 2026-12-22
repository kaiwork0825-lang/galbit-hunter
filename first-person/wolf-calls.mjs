import {hypot,smooth,atan2,angle,abs,min} from './land.mjs';

// Sound and pose belong to the same living actor. The event, alert radius,
// warning and retreat timers remain under StoryField and Threats.
const voices=new WeakMap();
export function wolfVoice(a){
 if(a?.kind!=='wolf'||!a.alive||a.activity==='flee'||a.state==='run')return;
 const q=voices.get(a);
 return q?.open>.389?q.name:undefined
}
export function wolfCalls(c){
 let delay=null;
 const adults=()=>c.marks.filter(a=>a.kind==='wolf'&&a.alive&&!a.young&&!a.pursuit&&
   a.state!=='run'&&a.activity!=='flee'&&!(a.warning>0&&(a.direct||a.worry>=1)));
 const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)/8;
 function call(a,name,seconds,level){
   const target=name==='wolfWarn'?a:{get x(){return a.x},get y(){return a.y},ambient:true};
   const voice={start:c.now,seconds,name,weight:0,open:0,owner:a.pursuit};
   voices.set(a,voice);
   MarshAudio.grove(name,a.x/8,a.y/8,level,target)
 }
 c.wolfSignal=p=>{
   const pool=adults().filter(a=>distance(a,p)>13.25&&distance(a,p)<71&&
     Districts.index(a.x,a.y)===2);
   const leader=pool.sort((a,b)=>distance(a,c.hero)-distance(b,c.hero))[0];
   if(!leader){
     // A previous hunt can have emptied the valley. Keep the one authored
     // offscreen sound at the trail, without inventing another resident.
     call(p,'wolfCall',3.42,.78);return
   }
   call(leader,'wolfCall',3.42,1.05);
   delay={seed:c.runSeed,start:c.now,day:c.day,leader}
 };
 c.wolfAlert=a=>call(a,'wolfWarn',.74,1);
 function update(){
   if(!delay)return;
   const {seed,start,day,leader}=delay,age=c.now-start;
   if(seed!==c.runSeed||day!==c.day||age<0||age>3.18||c.threat||c.tutorial||c.awaitDeparture){
     delay=null;return
   }
   if(age<2.62||c.tale.modal)return;
   delay=null;
   const yaw=a=>atan2(a.x-c.hero.x,c.hero.y-a.y);
   let best=0,reply;
   for(const a of adults()){
     const d=distance(a,leader);
     if(d<4||d>64||distance(a,c.hero)>79||Districts.index(a.x,a.y)!==2)continue;
     const score=min(21,d)*.03+abs(angle(yaw(a)-yaw(leader)));
     if(score>best){best=score;reply=a}
   }
   if(reply)call(reply,'wolfReply',2.79,.85)
 }
 function gesture(a){
   const q=voices.get(a);
   if(!q)return null;
   const t=c.now-q.start,short=q.name==='wolfWarn';
   if(t<0||t>=q.seconds||!a.alive||short&&(a.pursuit!==q.owner||q.owner?.stage!=='guard')){
     voices.delete(a);return null
   }
   if(short){
     // The lips part ahead of the short explosive note. Give the neck
     // slightly longer to settle. Keep the pose with audio disabled.
     const power=MarshAudio.throat(a)??smooth(.083,.18,t)*smooth(.373,.228,t);
     q.open=min(1,.16*smooth(.052,.133,t)*smooth(.422,.249,t)+.91*power*smooth(.433,.32,t));
     q.weight=smooth(0,.168,t)*smooth(.574,.207,t)
   }else{
     const finish=smooth(q.seconds,q.seconds-.69,t);
     q.weight=smooth(0,.618,t)*finish;
     q.open=smooth(.054,.371,t)*finish
   }
   return q
 }
 return {update,gesture}
}
