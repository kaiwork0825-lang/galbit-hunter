const assert=require('node:assert/strict');
module.exports=async({ev,page,step})=>{
 const key=k=>page.keyboard.press(k);
 const act=async(k,dt=.136)=>{await key(k);await step(dt)};
 const tap=async(i,dt=.119)=>{
   const p=await ev(i=>{
     const m=review.c.tale.modal,b=m.buttons.find(b=>b.i===i);
     if(!b)throw Error('Missing story button '+i+' from '+m.buttons.map(b=>b.i).join(','));
     return [b.x+b.w*.5,b.y+b.h*.5]
   },i);
   await page.touchscreen.tap(...p);await step(dt)
 };
 const chosen=()=>ev(()=>review.c.tale.q.firePortrait);
 const print=()=>ev(()=>review.c.tale.modal?.camera?.print?.uri);
 const prepare=()=>ev(()=>{const {v,c}=review;c.peril.grace=200;const paint=v.paint;
   v.paint=(...args)=>{if(c.tale.modal?.camera?.ready)return paint(...args);v.uniforms.clock.value=args[0]};
   v.interior=()=>{};
 });
 const ask=()=>ev(()=>review.c.tale.modal?.prompt);
 const camera=()=>ev(()=>review.c.tale.modal?.camera&&1);
 const assertFrame=async()=>{
   const image=await ev(()=>{
      const a=review.c.tale.modal.camera.print;
      const g=a.sheet.getContext('2d'),pixels=g.getImageData(0,0,384,288).data;
      const colors=new Set();
      for(let n=0;n<pixels.length;n+=28)colors.add(pixels[n]*65536+pixels[n+1]*256+pixels[n+2]);
      return [a.sheet.width,a.sheet.height,a.wave,colors.size,a.uri.length]
   });
   assert.deepEqual(image.slice(0,2),[384,288]);assert(image[3]>64&&image[4]<62500);
   return image
 };
 await prepare();await act('Enter',8.83);assert.equal(await ask(),1);
 await act('k',.56);await act('ArrowLeft');await act('=');await act('w');
 assert.deepEqual(await ev(()=>{const a=review.c.tale.modal.camera;return [a.zoom,a.x<0,a.y<0]}),[1.4,true,true]);
 await act('Escape');assert(!(await camera()));assert.equal(await ask(),1);
 await tap(31,.55);await tap(34);await tap(35);
 assert.equal(await ev(()=>review.c.tale.modal.camera.zoom),1.2);
 await tap(32);const proof=await print();assert(proof);
 await act('e');assert(!await chosen());
 await step(.31);await tap(37);assert(!await print());assert(!await chosen());
 await tap(33,1.248);
 assert(await ev(()=>review.v.scene.getObjectByName('손바닥을 펴는 도윤')?.visible));
 await tap(32,.055);await step(.612);
 const info=await assertFrame();assert(info[2]);assert.notEqual(await print(),proof);
 const first=await print();
 await tap(32);assert((await chosen())===first);assert.equal(await ask(),1);
 await act('k',.43);await act('Space');await step(.41);
 assert((await print())!==first);await act('Escape');
 assert((await chosen())===first);assert.equal(await ask(),1);
 await act('f',.21);await act('o',.27);
 assert(await ev(()=>review.c.tale.modal.queued));
 await act('k',.14);assert(!await camera());
 await step(1.37);assert.equal(await ask(),0);
 await key('Enter');await key('Enter');await key('k');await step(.336);
 await ev(()=>Expedition.save(review.c));
 await page.reload();await prepare();await act('Enter',.216);
 assert((await chosen())===first);
 await ev(()=>{
   const {c,step}=review;c.tale.preview('prologue');step(9.87)
 });
 await act('k',.681);await act('e',.112);await step(.61);await act('e');
 assert((await chosen())===first);
 await act('Enter');
 await ev(()=>{
   const {c,step}=review,t=c.tale;
   c.frontier.permit=5;c.roaming.settle();
   Object.assign(t.q,{chapter:5,index:2,read:['reed','watch','compare','drift'],guide:true,room:[]});
   const p=t.mark();Object.assign(c.hero,{x:p.x,y:p.y+30});step(.2)
 });
 await act('e',4.54);await page.waitForFunction(()=>!!review.c.tale.modal?.roomView?.wallet);
 await act('1',3.916);
 assert(await ev(()=>{
   const {c,v}=review,m=c.tale.modal,a=v.lodge.stage.getObjectByName('모닥불 앞의 도윤');
   return m.index===0&&m.detail&&a.parent.visible&&a.material.uniforms.image.value.image===m.roomView.wallet
 }));
 await act('f',.479);assert(await ev(()=>!!review.c.tale.modal.walletAt));
 await act('Escape');assert(await ev(()=>!review.c.tale.modal.walletAt&&review.c.tale.modal.detail));
 await tap(12,.53);await tap(12);
 const pinned=()=>ev(()=>{
    const {c,v}=review,m=c.tale.modal,r=m.roomView;
    const photo=v.lodge.stage.getObjectByName('모닥불 앞의 도윤').parent;
    return [!!r.pin,!!r.hung,!!c.tale.q.sparePhoto,photo.visible,photo.getObjectByName('오른손 장갑').visible,!!m.detail]
 });
 await act('r',1.235);
 assert.deepEqual(await pinned(),[true,false,false,true,true,true]);
 await act('Escape',.731);assert.deepEqual(await pinned(),[false,false,false,true,true,true]);
 assert.deepEqual(await ev(()=>review.c.tale.q.room),[]);
 await tap(12);await tap(42,.57);await step(.986);
 assert.deepEqual(await pinned(),[true,true,true,true,true,true]);
 await step(1.44);assert.deepEqual(await pinned(),[false,true,true,true,false,true]);
 await tap(8,.748);
 assert.deepEqual(await pinned(),[false,true,true,true,false,false]);
 assert.deepEqual(await ev(()=>review.c.tale.q.room),[0]);
 assert((await chosen())===first);
 await act('Escape',.494);await ev(()=>Expedition.save(review.c));
 await page.reload();await prepare();await act('Enter',.24);
 assert((await chosen())===first);
 await ev(()=>{const {c,step}=review,p=c.tale.mark();Object.assign(c.hero,{x:p.x,y:p.y+30});step(.12)});
 await act('e',1.082);await page.waitForFunction(()=>!!review.c.tale.modal?.roomView?.wallet);
 await step(.441);
 assert.deepEqual(await pinned(),[false,true,true,true,false,false]);
 await act('1',3.328);await act('r');assert.deepEqual(await pinned(),[false,true,true,true,false,true]);
 await act('Escape');await act('Escape');
 // No photographs existed in older journeys. Replaying the opening
 // must leave that slot empty unless the extra command is chosen.
 const prior=await ev(()=>{
   const {c,step}=review,t=c.tale;delete t.q.firePortrait;delete t.q.sparePhoto;delete t.q.portraitWave;
   const old=JSON.stringify(t.q);t.preview('prologue');step(9.881);return old
 });
 await act('k',.64);await act('e',.31);await step(.446);await act('e');
 assert(!await chosen());
 await act('k',.7);await act('e',.41);await step(.486);
 const later=await print();await tap(38,.31);await act('Enter');assert(later&&await chosen()===later);
 const after=await ev(()=>{const {firePortrait,portraitWave,...q}=review.c.tale.q;return JSON.stringify(q)});
 assert.equal(after,prior);
 // Limit the test origin to progress without images. No user data,
 // main-game saves or existing photographs are overwritten by the test.
 const full=await ev(()=>{
    const {c}=review,store=Storage.prototype.setItem;
    try{
       Storage.prototype.setItem=function(k,v){
          if(k==='fp.goldmarsh.expedition.v1'&&String(v).includes('firePortrait'))throw new DOMException('full','QuotaExceededError');
          return store.call(this,k,v)
       };
       Expedition.save(c);
       const q=Expedition.read().frontier.story;
       return [c.saveError,c.walletNotSaved,q.chapter,q.index,q.room,!!q.firePortrait,!!c.tale.q.firePortrait]
    }finally{
       Storage.prototype.setItem=store;Expedition.save(c)
    }
 });
 assert.deepEqual(full,[false,true,5,2,[0],false,true]);
 assert(await ev(()=>!review.c.walletNotSaved&&!!Expedition.read().frontier.story.firePortrait));
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('지갑 사진 · 구도와 취소, 터치 재촬영, 웃음, 재접속, 회상 보호, 산막에 걸기, 취소, 재방문, 옛 지갑 한 장',info)
}
