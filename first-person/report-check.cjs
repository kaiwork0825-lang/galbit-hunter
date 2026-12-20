const assert=require('node:assert/strict');
module.exports=async function reports({ev,key,page,step}){
 const press=async(k,dt=.09)=>{await key(k);await step(dt)};
 const tap=async(x,y)=>{
   const p=await ev(([x,y])=>{
     const r=document.getElementById('field').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...p);await step(.126)
 };
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,v,step,ui}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=420;c.roaming.settle();
   Object.assign(s,{time:25,spent:17,crouch:false,stowed:true,down:1,permit:7});
   ui.hide=false;
   const q=Contracts.jobs[15],w=Villagers.spot(q);
   Object.assign(c.hero,{x:w.x+5,y:w.y+22});
   const old=Contracts.jobs[49],legacy=Requests.plan(c,old);
   c.frontier.cleared.push(old.id);
   c.frontier.log.push({id:old.id,day:2,weather:'맑음',home:legacy.home,first:legacy.sites[0]});
   if(!Requests.accept(c,q))throw Error('accept herb');
   const a=Requests.ongoing(c);
   for(const p of a.sites)Requests.inspect(c,c.roaming.near(p.x,p.y,2,a.target,true));
   if(!Requests.ready(c,q))throw Error('herb');
   c.hintTime=0;review.gold=c.wallet.gold;
   review.info=()=>[c.book.opened,c.reports.active,c.reports.card?.key,c.reports.selection,c.paused];
   step(.24)
 });
 await press('e');assert.equal(await ev(()=>review.c.book.contact.name),'여울');
 await press('e',.62);
 const saved=await ev(()=>{
   const {c,gold}=review;
   Expedition.save(c);
   const {log}=Frontier.create(Expedition.read().frontier);
   return [c.book.receipt?.key,c.wallet.gold-gold,log.length,log[0].survey.signs.map(p=>p.type),log[1].survey]
 });
 assert.deepEqual(saved,[15,105,2,['print','feed'],undefined]);
 const info=()=>ev(()=>review.info());
 await press('f');assert.deepEqual(await info(),[true,true,15,0,false]);
 await tap(350,375);assert.deepEqual(await info(),[true,true,15,1,false]);
 await tap(397,472);assert.deepEqual(await info(),[true,true,49,0,false]);
 await press('ArrowDown');assert.deepEqual(await info(),[true,true,49,0,false]);
 await press('ArrowLeft');await press('Escape');
 assert(await ev(()=>review.c.book.receipt?.key===15&&!review.c.reports.active&&!review.c.paused));
 await tap(589,444);assert.deepEqual(await info(),[true,true,15,0,false]);
 await tap(837,66);await press('Escape');
 assert.deepEqual(await info(),[false,false,undefined,0,false]);
 await press('n');
 await ev(()=>{const {c,step}=review;c.book.zone=1;c.book.row=5;step(.11)});
 await tap(696,465);assert.deepEqual(await info(),[true,true,15,0,false]);
 await press('ArrowDown');assert.deepEqual(await info(),[true,true,15,1,false]);
 await press('n');
 assert(await ev(()=>!review.c.book.opened&&!review.c.paused&&!review.c.reports.active&&
   review.c.wallet.gold===review.gold+105&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('보고 직후 F · 현장 기록과 이전 저장 · 흔적 터치와 쪽 넘기기 · 의뢰 수첩에서 다시 열기')
}
