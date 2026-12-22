const assert=require('node:assert/strict');
module.exports=async({page,key,ev,step})=>{
 const press=async(...ks)=>{for(const k of ks){await key(k);await step(.05)}};
 const resume=async()=>{
   await page.reload();
   assert(await ev(()=>review.c.resuming&&!!Expedition.read()),'missing save');
   await press('Enter');await step(.27)
 };
 await ev(()=>{TrailPlan.newSeed=()=>917});
 await press('Enter','Enter','k');
 await ev(()=>{
   const {c,game}=review;
   Object.assign(c.hero,{x:26.75*8,y:61*8,moving:false,running:false});
   game.reset();c.phase=c.dayLength*.38;
   Expedition.save(c)
 });
 await resume();
 const before=await ev(()=>{
   const {c,s}=review;
   Object.assign(c.wallet.trail,{branches:3,flint:1});Object.assign(s,{yaw:0,pitch:-.12,spent:24});c.peril.grace=150;
   return [c.hero.x,c.hero.y,c.frontier.days,c.journey.camps.length,c.frontier.supply.wood]
 });
 const locate=()=>ev(()=>{
   const {c,s,v,ui}=review,p=c.fires.near()?.p,j=c.journey;
   return {mode:ui.mode,pan:j.panel?.name,near:s.near,keys:j.buttons().map(a=>a.text),
     x:c.hero.x,y:c.hero.y,days:c.frontier.days,clock:c.phase,camps:j.camps.length,wood:c.frontier.supply.wood,
     left:p?.remaining||0,fire:c.frontier.kit.pits.length,rest:j.rest?.t,arc:j.rest?.arc,
     eye:v.eye.position.toArray(),kit:[c.wallet.trail.branches,c.wallet.trail.flint],warmth:c.warmth}
 });
 await press('i','q','e');await step(.45);await press('e');await step(4.23);await step(.14);
 const start=await locate();
 assert.equal(start.near,'모닥불 · 시간 보내기',JSON.stringify(start));
 assert(start.clock>410&&start.clock<417&&start.left>175,JSON.stringify(start));
 assert.deepEqual(start.kit,[0,0]);
 await press('e');
 const menu=await locate();
 assert.deepEqual(menu.keys,['새벽까지','한낮까지','해질녘까지','밤까지']);
 assert.equal(menu.pan,'여행자의 모닥불');
 await press('Escape');
 assert.equal((await locate()).mode,'play');
 await ev(()=>{review.c.warmth=.47});
 await press('j','2');await step(1.36);
 const middle=await locate();
 assert.equal(middle.arc?.length,3);
 assert(middle.eye[1]>start.eye[1]+.42);
 await step(4.134);
 const wide=await locate();
 await step(2.55);
 const still=await locate();
 assert(wide.rest>5.36&&still.rest<8.36&&wide.eye[1]>start.eye[1]+5.7);
 assert.deepEqual(wide.eye,still.eye);
 await step(.7);
 const after=await locate();
 const spot=o=>[o.x,o.y,o.days,o.camps,o.wood];
 for(const o of [middle,wide,still,after])assert.deepEqual(spot(o),before,'position or supply changed');
 assert.equal(after.mode,'play');
 assert.deepEqual([after.eye[0],after.eye[2]],[before[0]/8,before[1]/8]);
 assert(after.clock>=486&&after.clock<488&&after.warmth>.98);
 assert(Math.abs(after.left-start.left+(after.clock-start.clock))<.01,'rest refueled the fire');
 await resume();const reload=await locate();
 assert(reload.left<=after.left+1&&reload.left>after.left-2,'expiry not restored');
 await press('e','1');await step(8.65);await step(.12);
 const morning=await locate();
 before[2]++;assert.deepEqual(spot(morning),before);
 assert(morning.clock<2&&morning.fire===0&&!morning.left);
 await resume();await press('j');
 const last=await locate();
 assert(!last.pan&&!last.fire&&!last.left,'stale fire after crossing midnight');
 assert.deepEqual(last.kit,[0,0]);
 console.log('직접 피운 모닥불 · 원경 정지 · 한낮과 다음 새벽 · 소멸 및 저장',start.left,after.left,last.left)
};
