const assert=require('node:assert/strict');
module.exports=async({page,key,step,ev})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.113);
 await ev(()=>{
   const {v,c,s}=review,t=c.tale;
   c.peril.grace=500;c.frontier.pin=0;t.guide(false);
   const raw=v.paint;
   v.paint=(t,...args)=>{
      if(review.frame)return raw(t,...args);
      v.uniforms.clock.value=t
   };
   review.fast=n=>{while(n>1e-6){const dt=Math.min(.079,n);review.step(dt);n-=dt}};
   review.home=()=>JSON.stringify([c.now,c.phase,c.hero.x,c.hero.y,s.yaw,s.pitch,s.ammo,
      c.meals.stock,c.frontier.vouchers,c.frontier.permit,c.frontier.pin,t.q.chapter,t.q.index,
      t.q.guide,t.q.read,t.q.relics,t.q.memories,t.q.marks,c.frontier.supply]);
   review.audio=[];const play=MarshAudio.play;
   MarshAudio.play=(k,...args)=>{review.audio.push(k);return play(k,...args)};
   const draw=CanvasRenderingContext2D.prototype.fillText;
   review.strings=[];
   CanvasRenderingContext2D.prototype.fillText=function(label,...a){review.strings.push(label);return draw.call(this,label,...a)}
 });
 const advance=n=>ev(n=>review.fast(n),n);
 const hit=async(k,dt=.14)=>{await key(k);await advance(dt)};
 const tap=async(x,y,dt=.11)=>{
   const p=await ev(([x,y])=>{
     const r=document.getElementById('game').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...p);await advance(dt)
 };
 const state=()=>ev(()=>{const {c,ui}=review;
    return [ui.mode,c.book.opened,c.collection.item,!!c.collection.supper,
      c.tale.q.lastBite||'-',!!c.tale.modal,!!c.paused,!!review.v.scene.getObjectByName('도윤과 둘이 먹던 저녁')]
 });
 const stock=()=>ev(()=>review.home());
 const saved=()=>ev(()=>Expedition.read().frontier.story.lastBite||'-');
 const item='기름종이 수첩';
 await hit('l');await hit('ArrowRight');await hit('q');
 assert.deepEqual(await state(),['panel',true,null,false,'-',false,false,false]);
 await ev(()=>{
   const {c}=review;
   Object.assign(c.tale.q,{chapter:1,index:0,read:['reed','meal','pages','first'],
     memories:['prologue'],relics:['기름종이 수첩','찌그러진 양철잔']});
   c.frontier.permit=6;Expedition.save(c)
 });
 const before=await stock();await advance(.19);
 await hit('q',1.74);
 assert.deepEqual(await state(),['panel',true,item,true,'-',false,false,true]);
 await hit('Escape');
 assert.deepEqual(await state(),['panel',true,item,false,'-',false,false,false]);
 assert.equal(await stock(),before);
 await hit('Escape');
 await tap(681,66,5.45);
 assert((await state())[3]);
 await tap(360,480,3.91);
 assert(await ev(()=>review.c.collection.supper.supper.result==='whole'));
 await tap(387,481);
 assert.equal(await saved(),'-');
 assert.equal(await stock(),before);
 await hit('q',5.12);await hit('r',4.04);
 await ev(()=>{review.frame=true;review.step(.056);review.frame=false});
 await hit('e');
 assert.deepEqual(await state(),['panel',true,item,false,'whole',false,false,false]);
 assert.equal(await saved(),'whole');assert.equal(await stock(),before);
 await hit('ArrowRight',.751);await tap(634,47,5.08);
 assert.deepEqual(await state(),['panel',true,'찌그러진 양철잔',true,'whole',false,false,true]);
 await tap(111,478,3.94);
 assert(await ev(()=>review.c.collection.supper.supper.result==='half'));
 await tap(94,492);
 assert.equal(await saved(),'whole');
 assert.equal(await stock(),before);
 assert(await ev(()=>review.strings.includes('다시 보기  ·  기록 유지')&&review.strings.includes('기록 없이 닫기')));
 await hit('Escape');await hit('Escape');
 assert.deepEqual(await state(),['play',false,null,false,'whole',false,false,false]);
 assert(await ev(()=>review.v.gpu.getContext().getError()===0&&!review.c.tale.guided));
 const sfx=await ev(()=>review.audio.filter(k=>k==='riceTouch').length);
 assert.equal(sfx,4);
 await page.reload();await step(.13);
 assert(await ev(()=>review.c.resuming&&review.c.tale.q.lastBite==='whole'&&review.c.frontier.pin===0&&
    localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('간직한 것들 · 선행 조건, 기록 보류, 이전 저장의 첫 저녁, 다른 답으로 다시 보기, 식량과 의뢰 유지',sfx)
}
