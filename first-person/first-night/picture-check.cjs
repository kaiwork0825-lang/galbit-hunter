const assert=require('node:assert/strict');

// From the same veterinary observation as in the public campaign, turn
// the physical print, close one layer at a time, and reload the save.
module.exports=async({page,ev,key,step})=>{
 await require('../watch-report-check.cjs')({page,ev,key,step});
 const input=async(k,dt=.117)=>{await key(k);await step(dt)};
 const touch=async(x,y)=>{
    const at=await ev(([x,y])=>{
      const r=document.getElementById('field').getBoundingClientRect();
      return [r.left+r.width*x/960,r.top+r.height*y/540]
    },[x,y]);
    await page.touchscreen.tap(...at);await step(.65)
 };
 const still=()=>ev(()=>[review.c.book.opened,review.c.reports.active,review.c.reports.enlarged,review.c.reports.turned,review.c.paused]);
 const view=async()=>{
   await input('n');
   await ev(()=>{const {c,step}=review;c.book.zone=2;c.book.row=5;step(.17)});
   await touch(697,465);
   await input('f',.31);
   assert.deepEqual(await still(),[true,true,true,false,false])
 };
 await view();
 await input('r',.716);assert.deepEqual(await still(),[true,true,true,true,false]);
 await step(4.67);
 await input('Escape',.68);assert.deepEqual(await still(),[true,true,true,false,false]);
 await touch(455,488);assert.deepEqual(await still(),[true,true,true,true,false]);
 await touch(245,156);assert.deepEqual(await still(),[true,true,true,false,false]);
 await input('Escape');await input('n');
 await ev(()=>Expedition.save(review.c));
 const before=await ev(()=>[review.c.wallet.gold,review.print]);
 await page.reload();
 assert(await ev(()=>review.c.resuming));
 await input('Enter',.82);
 assert.deepEqual(await ev(()=>[review.c.wallet.gold,review.c.frontier.log[0]?.survey?.sighting?.fieldPlate]),before);
 await view();await touch(428,221);
 assert.deepEqual(await still(),[true,true,true,true,false]);
 console.log('두 귀 끝의 술 · 사진의 앞뒷면 · 키보드와 터치 · 재접속 후 보상과 사진 복원')
 await input('Escape',.68);await input('Escape');await input('Escape');await input('Escape');
 assert.deepEqual(await still(),[false,false,false,false,false]);
 const letter=()=>ev(()=>[review.c.book.opened,review.c.letters.active,review.c.letters.drawing,review.c.paused]);
 const log=()=>ev(()=>JSON.stringify([review.c.tale.q,review.c.wallet.gold,review.c.frontier.log]));
 await ev(()=>{
   const {c,v}=review;
   v.paint=t=>v.uniforms.clock.value=t;
   c.frontier.permit=7;
   Object.assign(c.tale.q,{guide:true,chapter:7,index:1,read:Storyline.chapters.slice(0,7).flatMap(ch=>ch.steps.map(n=>n.id)).concat('marsh')});
   const sound=MarshAudio.pictureSounds;
   review.ticks=[];review.stops=0;
   MarshAudio.pictureSounds=()=>{
     const bus=sound();
     return {play(...args){review.ticks.push(args[0]);bus?.play(...args)},stop(){review.stops++;bus?.stop()}}
   }
 });
 await input('l');
 await ev(()=>{review.c.book.index=0;review.step(.2)});
 await input('k');
 const start=await log();
 const cues=['duck','otter','glovePick','storyPaw','inscribe','glovePick','tinSet','boardStep'];
 for(let i=0;i<cues.length;i++){
   if(i)await input('ArrowRight');
   if(i%2)await touch(365,82);else await input('q');
   assert.deepEqual(await letter(),[true,true,true,false]);
   const heard=await ev(()=>{
     const {step}=review;
     for(let j=0;j<60;j++)step(.092);
     return review.ticks.splice(0)
   });
   assert(heard.includes(cues[i]),i+' '+heard);
   if(!i||i===7){
     if(i)await touch(435,483);else await input('o');
     assert.deepEqual(await ev(()=>{for(let j=0;j<60;j++)review.step(.092);return review.ticks.splice(0)}),heard)
   }
   if(i%2)await touch(656,482);else await input('Escape');
   assert.deepEqual(await letter(),[true,true,false,false])
 }
 assert.equal(await ev(()=>review.stops),10);
 assert.equal(await log(),start);
 await input('Escape');assert.deepEqual(await letter(),[true,false,false,false]);
 await input('Escape');assert.deepEqual(await letter(),[false,false,false,false]);
 console.log('도윤과 나 · 여덟 장의 삽화와 소리 · O와 터치로 다시 보기 · 추억을 읽고도 진행과 보상은 그대로')
}
