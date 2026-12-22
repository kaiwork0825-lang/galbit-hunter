// Two unrelated badger contracts, one at night and one for a reserved
// hide. Test the real action, including saves with a dormant animal.
const assert=require('node:assert/strict');
module.exports=async({page,key,ev,step})=>{
 const press=async(...ks)=>{for(const k of ks){await key(k);await step(.055)}};
 const resume=async()=>{
   await page.reload();assert(await ev(()=>review.c.resuming),'no save');
   await press('Enter');await step(.255)
 };
 await ev(()=>{TrailPlan.newSeed=()=>917});
 await press('Enter','Enter','k');
 const stage=night=>ev(night=>{
   const {c,s,game,ground:g}=review;
   c.frontier.permit=7;c.roaming.settle();c.tale.guide(false);c.peril.grace=60;
   const q=Contracts.jobs.find(q=>q.kind==='badger'&&q.type===(night?'den':'pelt'));
   for(let n=917;n<1036;n++){
     c.runSeed=n;const plan=Requests.plan(c,q),p=plan.home;
     if(!g.blocked(p.x/8,p.y/8)&&c.marks.every(a=>!a.alive||Ecology.dist(p,a)>(a.meta?.predator?182:47)))break
   }
   Object.assign(c.hero,Villagers.spot(q));game.reset();
   if(!Requests.accept(c,q))throw Error('contract '+q.id);
   if(!Requests.track(c,q))throw Error('cannot follow '+q.id);
   const job=Requests.ongoing(c,q),a=c.roaming.animal(job.target);
   if(!a.awaitCall||c.marks.includes(a))throw Error('exposed while collecting signs');
   for(const p of job.sites)Requests.inspect(c,Requests.near(c,p.x,p.y,2));
   if(!Requests.confirm(job)||Requests.capture(c,a))throw Error('skipped listening');
   Object.assign(c.hero,{x:job.home.x,y:job.home.y,running:false,moving:false});game.reset();
   Object.assign(s,{yaw:0,pitch:-.15,spent:24,time:17,stowed:true,down:1});c.hintTime=0;
   Expedition.save(c);
   return [q.name,q.hour,job.target,c.runSeed]
 },night);
 const status=()=>ev(()=>{
   const {c,s,v}=review,t=Requests.ongoing(c),q=Requests.job(c,t),a=c.roaming.animal(t.target);
   return {mode:review.ui.mode,tag:s.near,shown:c.marks.filter(b=>b===a).length,waiting:!!a.awaitCall,ready:c.trailEar.prompt(),
     p:[a.x,a.y],id:a.id,hover:c.hover===a,guide:v.listenReview?.line,identity:a.uid,
     facing:(a.x-c.hero.x)*Math.sin(s.yaw)-(a.y-c.hero.y)*Math.cos(s.yaw),
     locked:Requests.locked(c,a),able:Requests.able(c,q),turn:c.trailGuide?.ear?.turn,
     heard:c.trailGuide?.ear?.heard,threat:c.threat?.kind,band:c.trailGuide?.index}
 });
 const hear=async()=>{
   await step(2.2);await step(.041);
   const pending=await status();
   assert(pending.ready&&pending.tag==='귀 기울이기'&&!pending.shown&&!pending.hover,JSON.stringify(pending));
   await ev(()=>{
     const sound=MarshAudio.grove;window.calls=[];
     MarshAudio.grove=(name,x,z,...p)=>{
       if(name.startsWith('field'))calls.push([name,x,z]);
       return sound(name,x,z,...p)
     }
   });
   await press('e');await step(.68);
   assert((await status()).waiting);
   await step(.54);
   for(let j=0;j<12;j++){
     const sign=(await status()).turn;
     if(!sign)break;
     await ev(d=>{review.s.yaw+=d*.57},sign);await step(.03)
   }
   const after=await status(),audio=await ev(()=>calls);
   assert(!after.waiting&&after.shown===1&&after.id===pending.id&&!after.locked&&after.heard&&after.facing<0,JSON.stringify(after));
   assert.equal(audio.length,1);
   assert(Math.hypot(audio[0][1]*8-after.p[0],audio[0][2]*8-after.p[1])<1,'misplaced sound');
   return after
 };
 const day=await stage(false);
 await resume();
 const after=await hear();
 await ev(()=>Expedition.save(review.c));
 await resume();const continued=await status();
 assert(!continued.waiting&&continued.shown===1&&after.identity===continued.identity,'lost identity');
 assert(Math.hypot(after.p[0]-continued.p[0],after.p[1]-continued.p[1])<8,'moved on load');
 await ev(()=>{
   const {c,game,s,v,step}=review,a=c.roaming.animal(Requests.ongoing(c).target);
   const face=()=>{
     const p=game.animals.center(a).sub(v.eye.position);
     s.yaw=Math.atan2(p.x,-p.z);s.pitch=Math.atan2(p.y,Math.hypot(p.x,p.z));game.camera(0);game.target()
   };
   face();game.act('aim');step(.583);face();
   if(c.hover!==a||Requests.locked(c,a))throw Error('could not aim at the heard badger');
   game.act('fire');step(.22);
   if(s.shots!==1||a.alive&&!(a.vitality<a.capacity))throw Error('shot not registered');
   game.lower()
 });
 await resume();

 const night=await stage(true);
 await step(.2);
 const wrong=await status();
 assert(!wrong.able&&wrong.waiting&&!wrong.ready&&!wrong.shown,JSON.stringify(wrong));
 await ev(()=>{
    const {c}=review,j=c.journey,p={x:c.hero.x+2,y:c.hero.y-3};
    j.rest={o:p,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:1.044,elapsed:0}};
    j.campfire(.021);j.rest=null;c.hintTime=0
 });
 const late=await hear();
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('소리와 같은 위치, 뒤돌아 사격, 저장과 야간 제한',day,after.heard,night,late.heard)
};
