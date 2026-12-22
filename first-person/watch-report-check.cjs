const assert=require('node:assert/strict');

// Real contract, clock, subject and posed body. Keep the same interrupted
// 2 s rule as the 2D expedition. No access to the user's tabs or saves.
module.exports=async function observation({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.091)=>{await key(k);await step(dt)};
 const tap=async(x,y)=>{
   const p=await ev(([x,y])=>{
     const r=document.getElementById('field').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...p);await step(.104)
 };
 const initial=await ev(async()=>{
   const {c,game,v,s,e,step,ui}=review;
   const q=Contracts.jobs[25],w=Villagers.spot(q);
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=517;c.roaming.settle();
   c.frontier.profile.glass=1;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.964,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;
   Object.assign(c.hero,{x:w.x+3,y:w.y+19});
   if(!Requests.accept(c,q))throw Error('accept');
   const a=Requests.ongoing(c,q);
   for(const p of a.sites){
     Object.assign(c.hero,{x:p.x-1,y:p.y+5});
     Requests.inspect(c,c.roaming.near(p.x,p.y,3,a.target,true))
   }
   const b=c.roaming.animal(a.target);
   review.startObservation(b);
   const point=()=>{
     const at=game.animals.center(b),dx=at.x-e.position.x,dz=at.z-e.position.z;
     s.yaw=Math.atan2(dx,-dz);s.pitch=Math.atan2(at.y-e.position.y,Math.hypot(dx,dz));
     game.camera(0);game.target()
   };
   const from=t=>{
     Object.assign(c.hero,{x:b.x-66.96*Math.sin(t),y:b.y+66.96*Math.cos(t)});
     game.reset();Object.assign(s,{down:1,stowed:true,time:21,spent:25,permit:7});
     game.camera(0);game.animals.update(0);point();point();
     if(c.hover!==b)throw Error('lynx not in sight')
   };
   ui.hide=false;c.hintTime=0;
   const saved=v.paint,probe=v.covered;
   let tested=0;
   v.covered=(...args)=>{tested++;return probe(...args)};
   from(-.02);
   const side=game.animals.observed(b).favor;
   game.act('KeyZ');
   v.paint=t=>v.uniforms.clock.value=t;
   step(.49);point();game.lower();step(.091);
   if(a.watch!==0||a.sighting||tested)throw Error('interrupted');
   from(2.78);game.act('KeyZ');
   const injured=game.animals.observed(b).favor;
   point();step(.54);point();
   v.paint=saved;
   for(let i=0;i<9&&!a.fulfilled;i++){point();step(.224)}
   if(!a.fulfilled||!a.sighting?.fieldPlate)throw Error('missing image '+JSON.stringify([a.watch,a.sighting?.reply,tested]));
   const f=a.sighting;
   const photo=new Image();photo.src=f.fieldPlate;await photo.decode();
   Expedition.save(c);
   const ticket=Frontier.create(Expedition.read().frontier).active;
   if(ticket.sighting?.fieldPlate!==f.fieldPlate)throw Error('missing active image');
   v.covered=probe;
   review.reward=c.wallet.gold+q.gold;
   review.print=f.fieldPlate;
   game.lower();Object.assign(c.hero,{x:w.x+5,y:w.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});
   game.camera(0);c.hintTime=0;step(.09);
   return [side,injured,f.favor,f.reply.includes('오른쪽 뒷발'),tested>0&&tested<=4,
      photo.naturalWidth,photo.naturalHeight,f.fieldPlate.length<14000]
 });
 assert.deepEqual(initial,[false,true,true,true,true,256,144,true]);
 await press('e',.091);await step(.9);
 assert(await ev(()=>review.c.book.contact?.name==='재인'&&
   review.v.printView?.getObjectByName('관찰 사진을 쥔 손').visible));
 await press('f',1.23);
 assert(await ev(()=>review.c.witness.active?.story.opening.includes('오른쪽 뒷발')&&
   review.v.printView.getObjectByName('사진의 양면').rotation.y>3.131));
 await press('2',.61);
 assert(await ev(()=>{
   const {c}=review,q=Contracts.jobs[25];
   return c.tale.q.words[2]===2&&c.wallet.gold===review.reward-q.gold&&Requests.ready(c,q)&&
     Requests.ongoing(c,q).sighting.fieldPlate===review.print&&!c.book.receipt
 }));
 await press('Escape',.98);
 assert(await ev(()=>review.c.book.contact?.name==='재인'&&!review.c.witness.active));
 await press('e',.65);
 const copy=await ev(()=>{
   const {c,print}=review;
   if(c.book.receipt?.key!==25||c.wallet.gold!==review.reward)return false;
   Expedition.save(c);
   const row=Frontier.create(Expedition.read().frontier).log[0];
   if(row.survey.sighting.fieldPlate!==print||Expedition.read().frontier.story.words?.[2]!==2)return false;
   // Force one quota failure. Only the photograph can be discarded.
   const save=Storage.prototype.setItem;
   let drops=0;
   try{
     Storage.prototype.setItem=function(k,p){
       if(p.includes('fieldPlate')){drops++;throw new DOMException('too big','QuotaExceededError')}
       return save.call(this,k,p)
     };
     Expedition.save(c);
     const f=Expedition.read().frontier.log[0].survey.sighting;
     if(c.saveError||drops!==1||f.fieldPlate||!f.reply.includes('오른쪽 뒷발'))return false
   }finally{Storage.prototype.setItem=save}
   Expedition.save(c);
   return Expedition.read().frontier.log[0].survey.sighting.fieldPlate===print
 });
 assert(copy,'save and recover');
 const state=()=>ev(()=>[review.c.book.opened,review.c.reports.active,
   review.c.reports.enlarged,review.c.paused,review.c.wallet.gold===review.reward]);
 await press('f');await press('f');assert.deepEqual(await state(),[true,true,true,false,true]);
 await press('Escape');assert.deepEqual(await state(),[true,true,false,false,true]);
 await tap(680,160);assert.deepEqual(await state(),[true,true,true,false,true]);
 await tap(704,485);assert.deepEqual(await state(),[true,true,false,false,true]);
 await press('Escape');assert.deepEqual(await state(),[true,false,false,false,true]);
 await press('Escape');assert.deepEqual(await state(),[false,false,false,false,true]);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('스라소니 방향과 뒷발 · 2초 관찰과 실제 사진 · 인화지 · 저장 용량 복구 · F와 터치 확대 · 한 번에 한 창 닫기')
}
