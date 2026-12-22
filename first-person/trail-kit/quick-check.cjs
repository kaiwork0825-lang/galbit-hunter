const assert=require('node:assert/strict');

// Exercise the actual keyboard, captured deltas, ordinary mouse and touch.
// A virtual lock never takes over the desktop pointer.
module.exports=async function quick({page,ev,key,step},open){
 await ev(()=>{
   let target=null;
   const notify=()=>document.dispatchEvent(new Event('pointerlockchange'));
   Object.defineProperty(document,'pointerLockElement',{get:()=>target});
   Element.prototype.requestPointerLock=async function(){target=this;notify()};
   document.exitPointerLock=()=>{target=null;notify()};
   TrailPlan.newSeed=()=>917
 });
 for(const k of ['Enter','Enter','k'])await key(k);
 const down=async()=>page.keyboard.down('Alt'),up=async()=>page.keyboard.up('Alt');
 await ev(()=>{
   const {game,s,c}=review;
   c.tale.guide(false);c.frontier.permit=7;c.roaming.settle();c.peril.grace=120;
   Object.assign(c.hero,{x:230,y:455});game.reset();Object.assign(s,{spent:24,yaw:0,pitch:-.12});
   Object.assign(c.meals,{fullness:55,hydration:45});
   Object.assign(c.meals.stock,{raw:3,rice:3,berry:3,char:2,roast:2,water:650});
   Object.assign(c.wallet.trail,{branches:9,flint:3,chocolate:2,candy:2});
   c.warmth=.61;c.frontier.health=66;
   review.motion=(x,y)=>document.dispatchEvent(new MouseEvent('mousemove',{movementX:x,movementY:y,bubbles:true}));
   window.selectQuick=k=>{
     const w=c.meals.wheel,j=w.points.find(p=>p.key===k),n=document.getElementById('field').getBoundingClientRect().width/960;
     review.motion(Math.round((j.x-w.x)*n),Math.round((j.y-w.y)*n));
     if(w.selected!==k)throw Error(k+' → '+w.selected)
   };
   review.held=()=>JSON.stringify([c.meals.stock,c.wallet.trail,c.frontier.supply,s.yaw,s.pitch,s.shots])
 });
 await step(.186);
 const base=await ev(()=>review.held());
 await down();await step(.031);
 const slots=await ev(()=>{
   const {c,s,ui,motion}=review,w=c.meals.wheel;
   if(!w?.relative||!document.pointerLockElement||ui.mode!=='panel'||w.x!==480||w.y!==270)throw Error('cursor was restored');
   for(const p of w.points){
     const dx=Math.cos(p.angle),dy=Math.sin(p.angle);
     const move=r=>motion(Math.round(dx*r*4/3-w.dx*4/3),Math.round(dy*r*4/3-w.dy*4/3));
     move(152);if(w.selected)throw Error('inside gap '+p.key);
     move(168);if(w.selected!==p.key)throw Error(p.key);
     move(38);if(w.selected)throw Error('return '+p.key);
     move(0)
   }
   return w.points.map(p=>p.key)
 });
 assert.deepEqual(slots,['water','berry','rice','roast','char','raw','fire','craft','aid','candy','chocolate','fill']);
 await up();
 assert(await ev(()=>review.ui.mode==='play'));
 assert.equal(await ev(()=>review.held()),base);
 for(const cmd of ['Escape','right','unlock']){
   await down();await ev(()=>selectQuick('rice'));
   if(cmd==='Escape')await key('Escape');
   else if(cmd==='right')await ev(()=>document.getElementById('field').dispatchEvent(new PointerEvent('pointerdown',{button:2,pointerType:'mouse',bubbles:true})));
   else await ev(()=>document.exitPointerLock());
   await up();
   const state=await ev(()=>[review.held(),review.ui.mode,review.c.paused,review.c.meals.wheel]);
   assert.deepEqual(state,[base,'play',false,null],cmd)
 }
 // Acquire a fresh fake lock through a movement key after a browser Escape.
 await key('w');
 const take=async k=>{await down();await ev(k=>selectQuick(k),k);await up()};
 await take('fill');assert(await ev(()=>!review.c.meals.action&&review.c.meals.notice.includes('물가')));
 await take('craft');assert(await ev(()=>!review.c.meals.action&&review.c.meals.notice.includes('3단계')));
 await take('fire');assert(await ev(()=>review.c.outdoors.fire.choosing&&review.c.wallet.trail.branches===9));
 await key('Escape');assert(await ev(()=>review.ui.mode==='play'&&!review.c.outdoors.fire.choosing));
 await take('raw');await step(.18);assert(await ev(()=>review.c.meals.cook?.stage==='setup'));
 await key('Escape');await step(2);
 await ev(()=>{review.c.meals.fullness=100});
 await take('rice');
 assert(await ev(()=>review.c.meals.stock.rice===3&&review.c.meals.notice.includes('배가 불러')));
 for(const k of ['water','rice','berry','roast','char','chocolate','candy','aid']){
   const initial=await ev(k=>{
     const {c}=review;
     c.meals.fullness=37;c.meals.hydration=30;
     c.warmth=.53;c.frontier.health=44;
     window.qty=k=>k==='aid'?c.frontier.supply.bandage:c.meals.stock[k]??c.wallet.trail[k];
     return qty(k)
   },k);
   await take(k);
   const flag=await ev(()=>review.c.meals.action?.key||review.c.meals.action?.type);
   assert.equal(flag,k==='aid'?'bandage':k);
   await step(4.08);
   assert.equal(await ev(k=>qty(k),k),initial-(k==='water'?200:1),k)
 }
 await ev(()=>{
   const {c,game}=review,u=c.journey.camps[0];
   Object.assign(u,{built:true,level:3});Object.assign(c.hero,{x:u.x+5,y:u.y+17});game.reset();
   c.frontier.supply.wood=3
 });
 await step(.05);await take('craft');await step(.078);
 assert.deepEqual(await ev(()=>{const {journey:j,frontier:f}=review.c;return [j.sub,j.buttons()[j.choiceIndex]?.id,f.supply.wood]}),['chest','craft',3]);
 await key('Enter');await step(.09);
 assert.equal(await ev(()=>review.c.frontier.supply.wood),2);
 assert.equal(await ev(()=>review.s.shots),0);
 console.log('Alt 퀵 메뉴 · 열두 방향, 취소와 고정 유지, 조리, 야영, 치료, 식량과 간식, 제작 확인');

 if(!open)return;
 const mouse=await open();
 for(const k of ['Enter','Enter','k'])await mouse.key(k);
 await mouse.step(.06);
 const pos=()=>mouse.ev(()=>review.c.meals.wheel?.selected);
 await mouse.ev(()=>{review.c.meals.fullness=40});
 await mouse.page.mouse.move(1077,355);
 await mouse.page.keyboard.down('Alt');
 await mouse.page.mouse.move(1079,353);assert.equal(await pos(),null);
 await mouse.page.mouse.move(640,360);
 await mouse.page.mouse.move(811,362);assert.equal(await pos(),null);
 await mouse.page.mouse.move(922,360);assert.equal(await pos(),'roast');
 await mouse.page.mouse.move(640,360);await mouse.page.keyboard.up('Alt');
 assert(await mouse.ev(()=>!review.c.meals.action&&!review.c.meals.wheel));
 await mouse.page.keyboard.down('Alt');await mouse.page.mouse.move(872,225);
 await mouse.page.keyboard.up('Alt');assert.equal(await mouse.ev(()=>review.c.meals.action?.key),'rice');
 await mouse.page.close();

 const touch=await open({hasTouch:true,viewport:{width:844,height:390},isMobile:true,deviceScaleFactor:1});
 await touch.page.touchscreen.tap(422,331);
 await touch.key('Enter');await touch.step(.23);
 const tap=async id=>{
    const point=await touch.ev(id=>{
      const {ui,c}=review,w=c.meals.wheel;
      const item=(w?.points||ui.buttons).find(o=>o.id===id||o.key===id);
      if(!item)throw Error(id);
      const r=document.getElementById('field').getBoundingClientRect();
      return [r.x+(item.x+(item.w||0)/2)*r.width/960,r.y+(item.y+(item.h||0)/2)*r.height/540]
    },id);
    await touch.page.touchscreen.tap(...point);await touch.step(.16)
 };
 await tap('KeyK');
 await touch.ev(()=>{review.c.meals.hydration=41});
 await tap('kit');await tap('AltLeft');await tap('water');
 assert.deepEqual(await touch.ev(()=>[review.ui.mode,review.c.meals.action?.key,review.s.shots]),['play','water',0]);
 await touch.page.close();
 console.log('이전 커서 위치 무시, 일반 마우스와 가로 휴대폰 퀵 메뉴')
};
