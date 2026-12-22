// Reuse one physical stove for several servings, including a failed attempt.
const assert=require('node:assert/strict');
module.exports=async({ev,key,step,page})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 await ev(()=>{
   const {c,s,game}=review;
   Object.assign(c.hero,{x:230,y:455,moving:false});game.reset();
   Object.assign(s,{yaw:0,pitch:-.12,spent:24});
   Object.assign(c.meals.stock,{raw:4,roast:0,char:0});
   c.meals.fullness=35;c.phase=c.dayLength*.28
 });
 await step(.12);
 const tap=async(x,y)=>{
   const {width,height}=page.viewportSize();
   await page.mouse.click(x*width/960,y*height/540)
 };
 const status=()=>ev(()=>{
   const {c,v}=review,m=c.meals,t=m.cook,r=v.scene.getObjectByName('Portable grill');
   if(!t)return [null,r.visible,m.action?.key||null,m.stock.raw,m.stock.roast,m.stock.char];
   if(!window.grillHere)window.grillHere=[t,t.site,r,r.position.clone(),c.hero.x,c.hero.y];
   const [a,b,root,p,x,y]=window.grillHere;
   if(t!==a||t.site!==b||r!==root||!r.visible||!r.position.equals(p)||c.hero.x!==x||c.hero.y!==y)
     throw Error('folded or moved the stove');
   return [t.stage,t.outcome,m.stock.raw,m.stock.roast,m.stock.char]
 });
 const check=async(...expected)=>assert.deepEqual(await status(),expected);
 await key('g');await step(1.12);await check('idle','',4,0,0);
 await key('g');await step(5);await key('g');await step(6);
 await check('result','roast',3,1,0);
 await tap(336,479);await step(.18);await check('exchange','roast',3,1,0);
 await key('g');await step(.97);await check('song','',3,1,0);
 await key('g');await step(1);await check('result','early',3,1,0);
 await key('g');await step(6.99);await check('result','char',2,1,1);
 await key('g');await step(5.5);await key('g');await step(1);
 await check('result','roast',1,2,1);
 await key('g');await step(5.5);await key('g');await step(1);
 await check('result','roast',0,3,1);
 await key('e');await step(.8);await check(null,false,'roast',0,2,1);
 await step(3.6);
 for(const exit of ['tap','Escape']){
   await ev(()=>{window.grillHere=null;review.c.meals.stock.raw=2});
   await key('g');await step(1.12);await key('g');await step(5);await key('g');await step(1.2);
   if(exit==='tap')await tap(615,477);else await key(exit);
   await step(.8);await check(null,false,null,1,exit==='tap'?3:4,1);
   assert(await ev(()=>review.ui.mode==='play'))
 }
 console.log('연속 굽기 · 생고기 4개로 세 점 성공, 한 점 태움, 덜 익은 고기 반환, 바로 먹기와 종료 확인')
};
