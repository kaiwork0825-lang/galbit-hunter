const assert=require('node:assert/strict');
module.exports=async function refillCheck({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step}=review;
   c.runSeed=917;c.frontier.permit=1;c.roaming.settle();
   Object.assign(c.hero,{x:-2391,y:7});
   Object.assign(s,{time:22,yaw:-.11,pitch:-.18,stowed:true,down:1});
   c.meals.stock.water=45;step(.12)
 });
 await key('t');await step(.1);
 assert(await ev(()=>!review.c.meals.source&&!review.s.fill&&review.c.meals.stock.water===45),'no water on the bank');
 await ev(()=>{
   const {c,s,step}=review;
   Object.assign(c.hero,{x:-2355,y:-53});c.meals.stock.water=c.meals.capacity;step(.12)
 });
 await key('t');await step(.1);
 assert(await ev(()=>review.c.meals.source&&!review.s.fill&&review.c.meals.notice.includes('가득')),'full flask refused');
 const [tx,ty]=await ev(()=>{
   const {c,s,ui,draw}=review;
   c.meals.stock.water=45;ui.touch=true;draw(true);
   const r=document.querySelector('#field').getBoundingClientRect();
   if(!ui.buttons.some(b=>b.id==='KeyF'))throw Error('missing drink');
   const b=ui.buttons.find(b=>b.id==='KeyT');
   return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
 });
 await page.touchscreen.tap(tx,ty);await step(.63);
 const water=await ev(()=>{
   const {s,v,draw,c,ui}=review;
   const f=s.fill;
   if(!f?.dip||f.rise||!f.surface||ui.buttons.some(b=>b.id==='KeyT'))throw Error('immersion');
   if(!v.handScene.getObjectByName('수통 입구의 물살')?.visible)throw Error('missing rim');
   window.wakeCount=()=>v.uniforms.wakes.value.filter(w=>Math.hypot(w.x-f.spot.x,w.y-f.spot.z)<.01).length;
   draw(true);
   if(wakeCount()!==1)throw Error('one contact');
   return c.meals.stock.water
 });
 assert(water>45&&water<await ev(()=>review.c.meals.capacity),'partial fill');
 await step(.81);
 assert(await ev(()=>review.s.fill?.rise&&wakeCount()===2),'second ripple on lift');
 await step(.68);
 assert(await ev(()=>{
   const {s,v,c}=review;
   const root=v.handScene.getObjectByName('수통 보충');
   return !s.fill&&!root.parent.visible&&c.meals.stock.water===c.meals.capacity&&
     c.hero.x===-2355&&c.hero.y===-53&&Math.abs(s.yaw+.11)<.001&&Math.abs(s.pitch+.18)<.001
 }),'full, back in control at the original position');
 // A predator interrupts the action by clearing meals.action.
 await ev(()=>{review.c.meals.stock.water=15});
 await key('t');await step(.66);
 const r=await ev(()=>{
   const {s,c,step,v}=review;
   const low=v.eye.position.y,water=c.meals.stock.water;
   c.meals.action=null;step(.017);
   const start=v.eye.position.y;
   if(s.fill||!s.standUp)throw Error('free controls on interruption');
   step(.09);const middle=v.eye.position.y;
   step(.16);
   if(c.meals.stock.water!==water||s.standUp)throw Error('interrupted volume');
   if(!Object.keys(localStorage).filter(k=>k.startsWith('goldmarsh.')).every(k=>localStorage[k]==='2D preserved'))throw Error('2D save');
   return [low,start,middle,v.eye.position.y]
 });
 assert(Math.abs(r[1]-r[0])<.05&&r[2]>r[1]&&r[2]<r[3]&&r[3]-r[0]>.55,'ease out of crouch');
 console.log('수통 · 마른 둑과 가득 찬 수통 · 터치 · 두 물결 · 중단과 시점 복귀');
 await page.close()
}
