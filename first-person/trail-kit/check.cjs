const assert=require('node:assert/strict');

module.exports=async function supplies({page,ev,key,step}){
 const press=async (...keys)=>{for(const k of keys){await key(k);await step(.043)}};
 const tap=async(x,y)=>{await page.touchscreen.tap(x,y);await step(.075)};
 const resume=async()=>{
   const seed=await ev(()=>review.c.runSeed);
   await page.reload();
   assert.deepEqual(await ev(()=>[review.c.resuming,review.c.runSeed,!!review.c.tutorial,!!Expedition.read()]),[true,seed,false,true]);
   await press('Enter')
 };
 await ev(()=>{TrailPlan.newSeed=()=>917});
 await press('Enter','Enter','k');
 await ev(()=>{
   const {c,s,game}=review;
   Object.assign(c.hero,{x:c.trader.x,y:c.trader.y+20});game.reset();
   Object.assign(s,{yaw:0,pitch:-.09});c.wallet.gold=0;
   c.wallet.items=[{kind:'deer',damage:4}]
 });
 await step(.22);
 await press('e','r','e');
 assert(await ev(()=>review.c.market?.supplies&&!review.c.wallet.trail.flint),'insufficient funds');
 await press('f','e');
 assert.equal(await ev(()=>review.c.wallet.gold),240);
 await tap(421,66);
 assert(await ev(()=>review.c.market?.supplies),'touch counter');
 await tap(690,426);await tap(275,272);await tap(666,426);
 await press('e','ArrowDown','e','e','Escape');
 const ledger=()=>ev(()=>{
   const a=JSON.parse(localStorage.getItem('fp.goldmarsh.leather.1'));
   return [a.gold,a.trail,!review.c.market,review.ui.mode]
 });
 const loaded=[159,{branches:0,flint:5,chocolate:2,candy:2},true,'play'];
 assert.deepEqual(await ledger(),loaded,'paid once per purchase');
 await resume();
 assert.deepEqual(await ledger(),loaded,'equipment, money and food survive');
 // Walk to a real piece of dead wood. Keep the remaining movements small
 // so there is no other claim, camp, print or investigation in range.
 const ids=await ev(()=>{
   const {v,c,s,step,game,isBlocked}=review,render=v.paint;
   const check=(v,e)=>{if(!v)throw Error('나뭇가지 '+e)};
   const m=c.meals,k=c.frontier.kit,bag=c.wallet.trail;
   const flags=()=>JSON.stringify([c.frontier.supply,c.wallet.gold,c.tale.q.read,c.wallet.stock]);
   const initial=flags();
   const stand=(x,z,angle=0)=>{
     Object.assign(c.hero,{x:8*x,y:8*z,moving:false,running:false});game.reset();
     Object.assign(s,{yaw:angle,pitch:-.591,spent:45,stowed:true,down:1});
     game.camera(0);step(.062)
   };
   const open=()=>{game.act('KeyI');m.keyDown('KeyQ');m.keyDown('KeyE')};
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     stand(26.75,61);open();
     check(m.pack?.message?.includes('나뭇가지')&&!s.spot,'short of twigs');m.keyDown('Escape');
     const wood=c.outdoors.wood;
     for(const u of [...wood.list]){
       if(bag.branches>=6)break;
       for(let i=0;i<4;i++){
         const a=i*Math.PI/2,x=u.x-1.56*Math.sin(a),z=u.z+1.56*Math.cos(a);
         if(isBlocked(x,z)||Marsh.wet(x*8,z*8))continue;
         stand(x,z,a);
         if(s.near!=='나뭇가지 줍기'||wood.focus()?.id!==u.id)continue;
         const n=bag.branches;
         game.act('KeyE');step(.041);
         check(n+1===bag.branches&&k.picked.includes(u.id)&&!wood.list.some(b=>b.id===u.id),'duplicate '+u.id);
         break
       }
     }
     check(k.picked.length===6&&new Set(k.picked).size===6&&bag.branches===6,'six items');
     check(initial===flags(),'took other resources');
     const paid=bag.flint;bag.flint=0;
     open();check(m.pack?.message?.includes('부싯돌'),'missing flint');
     m.keyDown('Escape');bag.flint=paid;
     stand(c.trader.x/8,c.trader.y/8+2.4);
     open();step(.22);check(s.spot?.reason,'stall');
     game.act('KeyE');check(c.outdoors.fire.choosing&&!k.pits.length,'invalid placement');
     game.act('aim');step(.15);
     stand(26.75,61);Expedition.save(c);
     return k.picked.slice()
   }finally{v.paint=render}
 });
 await resume();
 assert.deepEqual(await ev(()=>review.c.frontier.kit.picked),ids);
 assert(await ev(()=>!review.c.outdoors.wood.list.some(o=>review.c.frontier.kit.picked.includes(o.id))),'already collected');
 // Test choosing a patch of ground and returning to play via Esc.
 await ev(()=>{Object.assign(review.s,{yaw:0,pitch:-.12,spent:24})});
 await press('i','q','e');await step(.49);
 assert.equal(await ev(()=>review.s.spot?.reason),'','preview');
 await press('Escape');
 assert.deepEqual(await ev(()=>[review.ui.mode,!!review.s.spot,!!review.c.paused,review.c.wallet.trail.branches,review.c.wallet.trail.flint]),['play',false,false,6,5]);
 await ev(()=>{review.c.warmth=.3});
 await press('i');await tap(398,116);await tap(239,220);await tap(731,423);
 assert.equal(await ev(()=>review.s.spot?.reason),'','touch preview');
 await tap(872,424);
 await step(.641);
 assert.deepEqual(await ev(()=>{
   const {c,s}=review,f=c.fires.all.find(a=>a.portable);
   return [s.craft?.type,c.frontier.kit.pits.length,c.wallet.trail.branches,c.wallet.trail.flint,f?.lit,f?.node.children.filter(m=>m.visible).length,c.warmth]
 }),['kindle',1,3,4,false,3,.3]);
 await press('e');await step(1.51);
 assert(await ev(()=>review.s.craft?.time>2.22&&review.c.fires.near()?.portable),'tinder catches');
 await step(1.98);
 const warm=await ev(()=>{
   const {c,v}=review;
   return [c.warmth,v.uniforms.firelight.value,c.fires.near().node.children.every(m=>m.visible),c.wallet.trail.flint]
 });
 assert(warm[0]>.69&&warm[0]<.75&&warm[1]>.41&&warm[2]&&warm[3]===4,'hearth and reflected light '+warm);
 await resume();
 assert.deepEqual(await ev(()=>[review.c.fires.near()?.portable,review.c.wallet.trail.flint,review.c.wallet.trail.branches]),[true,4,3]);
 await ev(()=>{Object.assign(review.s,{yaw:0,pitch:-.12,spent:25})});
 await press('i','q','e','e');
 assert(await ev(()=>!!review.s.spot?.reason&&review.c.frontier.kit.pits.length===1),'no double fire');
 await tap(770,452);
 assert.equal(await ev(()=>!!review.s.spot),false);
 const snack=await ev(()=>{
   const {v,c,s,game,step}=review,render=v.paint;
   const check=(v,e)=>{if(!v)throw Error('보급 '+e)};
   const k=c.frontier.kit,bag=c.wallet.trail,m=c.meals;
   const select=i=>{game.act('KeyI');m.keyDown('KeyQ');m.act('kit-'+i);m.keyDown('KeyE')};
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     const at={x:c.hero.x,y:c.hero.y};
     Object.assign(c.hero,{x:14.41*8,y:64.32*8});
     game.reset();Object.assign(s,{spent:60,yaw:1.73,pitch:-.17});
     c.frontier.health=53;c.warmth=.32;m.fullness=100;step(.055);
     select(2);check(m.pack?.message?.includes('배가')&&bag.chocolate===2,'full');
     m.keyDown('Escape');
     c.warmth=1;m.fullness=34;select(2);
     check(m.pack?.message?.includes('따뜻')&&bag.chocolate===2,'warm');
     m.keyDown('Escape');
     c.frontier.health=100;select(3);
     check(m.pack?.message?.includes('체력')&&bag.candy===2,'healthy');
     m.keyDown('Escape');
     c.frontier.health=53;c.warmth=.32;
     select(2);step(1,{x:0,z:1,shift:true});
     const walk=Math.hypot(s.x-14.41,s.z-64.32);
     check(walk>.98&&walk<1.7&&m.action?.key==='chocolate','walk '+walk);
     check(Math.abs(k.heat-19)<.002&&Math.abs(c.warmth-.335)<.001,'gradual warmth '+[k.heat,c.warmth]);
     step(2.36);select(2);check(m.pack?.message?.includes('회복')&&bag.chocolate===1,'prevent stacking');
     const before=k.heat;step(1.5);check(k.heat===before,'paused menu');
     m.keyDown('Escape');select(3);step(1.29);
     check(k.heal>18.7&&bag.candy===1&&c.frontier.health>54&&c.frontier.health<55,'gradual recovery');
     Expedition.save(c);
     return {at,walk,remaining:k.heat,health:c.frontier.health}
   }finally{v.paint=render}
 });
 await resume();
 const ended=await ev(({at,remaining})=>{
   const {c,s,game,v,step}=review,k=c.frontier.kit,render=v.paint;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     if(!(k.heat<remaining&&k.heat>remaining-.12))throw Error('active recovery not saved');
     step(20.1);
     const healed=[c.warmth,c.frontier.health,k.heat,k.heal,c.wallet.trail.chocolate,c.wallet.trail.candy];
     Object.assign(c.hero,at);game.reset();step(.118);
     const a=c.fires.near();
     if(!a?.portable)throw Error('missing restored fire');
     a.pit.end=c.frontier.days*Outposts.cycle*c.dayLength+c.phase+.15;
     step(.232);
     return [healed,!!c.fires.near(),c.fires.all.includes(a),!!a.node.parent,k.pits.length,c.wallet.trail.flint,
       localStorage.getItem('goldmarsh.expedition.v1'),localStorage.getItem('goldmarsh.leather.1')]
   }finally{v.paint=render}
 },snack);
 assert(Math.abs(ended[0][0]-.62)<.001&&Math.abs(ended[0][1]-73)<.001,'20 seconds '+ended[0]);
 assert.deepEqual(ended[0].slice(2),[0,0,1,1]);
 assert.deepEqual(ended.slice(1),[false,false,false,0,4,'2D preserved','2D preserved']);
 await step(.05);
 assert.equal(await ev(()=>review.v.gpu.getContext().getError()),0);
 // A sudden refresh between setting down the first rock and striking
 // the steel should resume with one paid pit, independent of the camp menu.
 await ev(()=>{
   const {s,c,game}=review;
   Object.assign(c.hero,{x:8*26.75,y:8*61});game.reset();
   Object.assign(s,{yaw:0,pitch:-.117,spent:10})
 });
 await step(.14);await press('i','q','e','e');await step(.51);
 assert(await ev(()=>review.s.craft?.time<.81&&!review.c.fires.near()),'still setting stones');
 await resume();
 assert.deepEqual(await ev(()=>{
   const {c,s}=review;
   return [!!s.craft,c.fires.near()?.lit,c.frontier.kit.pits.length,c.wallet.trail.flint,c.wallet.trail.branches]
 }),[false,true,1,3,0],'restore interrupted construction');
 console.log('태수 · 줍기와 보관 · 터치 및 키보드 · 설치 취소와 불씨 · 보행 회복과 재접속 · 소화와 저장 격리',ids,snack.walk)
};
