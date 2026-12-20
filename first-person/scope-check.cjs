const assert=require('node:assert/strict');

// Run on a fresh, unlocked page. Keep the right button down through the
// shot so Chrome delivers the actual two-button pointer event sequence.
module.exports=async function scopeCheck({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const {mouse,keyboard}=page;
 const {width,height}=page.viewportSize();
 await mouse.move(width/2,height/2);
 const normal=await ev(()=>{
   const {s,e,game}=review;
   // Aim above the horizon so a random animal or a protected quest
   // target cannot change the starting magnification or block the shot.
   s.pitch=.82;game.camera(0);
   return e.fov
 });
 const scope=()=>ev(()=>{
   const {s,c,e}=review;
   return [!!c.lens,s.aiming,s.aim,s.lens,s.zoom,e.fov]
 });
 await mouse.down({button:'right'});await step(.55);
 const initial=await scope();
 assert.deepEqual(initial.slice(0,5),[true,true,1,4,4]);
 assert(initial[5]<normal,'zoom on right click');
 await step(9);
 assert.deepEqual(await scope(),initial,'stationary hold');
 await keyboard.down('Shift');await step(1.4);
 assert(await ev(()=>review.c.focus>.95&&review.s.breath<.9),'hold breath');
 await step(5.6);
 assert(await ev(()=>review.s.exhausted),'breath depleted');
 assert.deepEqual(await scope(),initial,'regular breathing resumes without lowering the scope');
 await keyboard.up('Shift');await step(2.5);
 await key('o');await step(.5);
 assert.deepEqual(await scope(),initial,'unbound key');
 await ev(()=>{
   const field=document.querySelector('#field');
   for(const init of [{deltaX:1},{deltaX:90,deltaY:45},{deltaY:120,ctrlKey:true},
     {deltaY:120,metaKey:true},{deltaY:120,altKey:true},
     ...[.015,.0075,.005,.00375,.003].map(deltaY=>({deltaY}))]){
     field.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,...init}))
   }
 });
 await step(1);
 assert.deepEqual(await scope(),initial,'lateral, modified and fractional wheel events');
 // Playwright can return before the compositor dispatches the wheel.
 await mouse.wheel(0,-120);
 await page.waitForFunction(()=>review.s.lens>4,null,{timeout:4000});
 await step(1);
 const zoomed=await scope();
 assert.equal(zoomed[3],4*1.22,'one wheel detent');
 assert(zoomed[4]===zoomed[3]&&zoomed[5]<initial[5],'wheel zoom settles');
 await mouse.down({button:'left'});await step(1.35);
 assert(await ev(()=>review.s.shots===1&&review.s.ammo===4),'fire with right button down');
 await mouse.move(width/2+3,height/2);
 await mouse.up({button:'left'});await step(.7);
 assert(await ev(()=>review.s.shots===1&&review.s.ammo===4),'no repeat on movement or release');
 await mouse.up({button:'right'});await step(.5);
 assert.deepEqual(await scope(),zoomed,'right button release preserves toggle and zoom');
 await mouse.wheel(0,120);
 await page.waitForFunction(()=>review.s.lens<4.1,null,{timeout:4000});
 await step(1);
 assert.deepEqual(await scope(),initial,'one reverse detent');
 await mouse.click(width/2,height/2,{button:'right'});await step(.5);
 const off=await scope();
 assert.deepEqual(off.slice(0,3),[false,false,0]);
 assert.equal(off[5],normal,'second right click restores field of view');
 console.log('우클릭 조준 유지 · 호흡 소진 · 미세 휠 차단 · 배율 조절 · 두 버튼 동시 사격 · 조준 해제')
}
