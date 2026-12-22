const assert=require('node:assert/strict');
module.exports=async function ending({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,v,s,step}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=300;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const story=c.tale,q=story.q;
   Object.assign(q,{chapter:7,index:3,guide:true,rifle:true,grassMark:true,winterWindow:'pair',leafRace:'willow',
      read:['post','ridge','echo','charcoal','marsh','lair','hunt'],marks:[],visits:[2,4,3],pin:null,
      fallen:{x:3538,y:333,id:25319,kind:'tiger',coat:'halfear',scale:1.08,face:-1,state:'idle',fall:1,altitude:0,name:'반달귀'}});
   story.cat.bind();
   Object.assign(c.hero,{x:3541,y:353});
   Object.assign(s,{down:1,stowed:true,time:21,permit:7});
   step(.16);
   review.find=n=>v.scene.getObjectByName(n);
   review.where=()=>[c.hero.x,c.hero.y,review.readHealth(),c.frontier.days,c.frontier.vouchers,
     c.frontier.supply.wood,c.frontier.supply.bandage,c.runSeed,q.memories.join('/'),q.read.join('/')];
   review.before=review.where();
   const play=MarshAudio.play;review.cues=[];
   MarshAudio.play=(k,...args)=>{review.cues.push(k);return play(k,...args)}
 });
 const frame=t=>ev(t=>{
   const {c,v,step,e,find}=review;
   const m=c.tale.modal;
   if(m?.film!=='ending'||m.time>t)throw Error('Cannot play to '+t);
   step(t-m.time);
   const active=!!find('마지막 발자국 · 돌아가는 길');
   const see=n=>!!find(n)?.visible;
   const u=v.uniforms;
   const page=find('도윤의 그림 옆에'),p=page?.getWorldPosition(e.position.clone()).project(e);
   const jeep=find('산길을 떠나는 지프');
   const paper=page?.material.map.image.getContext('2d');
   const ink=paper?.getImageData(122,243,119,42)?.data;
   let left=0,right=0;
   if(ink)for(let j=0;j<ink.length;j+=4)if(ink[j]<118&&ink[j+1]<81){
     if((j/4)%119<59)left++;else right++
   }
   const tassel=find('말려 둔 갈대 한 줄기'),fibre=find('갈대에서 풀린 마지막 씨앗');
   return {reed:tassel?.parent.name==='마지막 수첩',tuft:!!fibre?.visible,left,right,active,black:u.night.value,heat:m.clearing?.heat,whistle:see('내 황동 호루라기'),
     page:p&&Math.abs(p.x)<1&&Math.abs(p.y)<1&&see('마지막 수첩'),writing:see('그림을 새기는 오른손'),
     fire:find('불길과 숯불').count,mugs:see('찌그러진 양철잔')&&see('도윤의 양철잔'),
     bird:see('crane'),jeep:jeep?.position.x,tracks:find('두 줄의 바퀴 자국')?.count,
     pressed:u.pressed.value.w,gl:v.gpu.getContext().getError()}
 },t);
 const resting=()=>ev(()=>{
   const {c,v,find}=review;
   // Tall grass meshes enter and leave the reflection list with each
   // terrain tile. Check for the camera prop itself when returning home.
   return !c.tale.modal&&!c.paused&&!find('마지막 발자국 · 돌아가는 길')&&
     !find('두 줄의 바퀴 자국')&&!v.uniforms.pressed.value.w&&!v.skipReflection.some(o=>o.name==='마지막 수첩')&&
     v.gpu.getContext().getError()===0&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 });
 await key('e');await step(.12);
 const first=await frame(1.7),turn=await frame(4.554),open=await frame(7.91),art=await frame(12.17);
 assert(first.active&&first.pressed>0&&!first.page&&!first.gl);
 assert(turn.tuft&&open.reed&&!art.tuft&&art.left>120&&art.right>120,JSON.stringify(art));
 assert(open.writing&&open.page&&art.page&&!art.writing&&!art.gl);
 await frame(13.41);assert(await ev(()=>review.c.tale.modal.lastLook.choice===''));
 await key('e');await step(7.07);assert(await ev(()=>review.c.tale.q.bookGoodbye==='show'));
 const evening=await frame(16.56);
 await frame(18.83);assert(await ev(()=>review.c.tale.modal.offered));
 await key('o');
 const answer=await frame(19.74),dawn=await frame(26.97);
 assert(evening.mugs&&evening.fire&&evening.black>.9&&answer.whistle&&answer.heat<evening.heat);
 assert(!dawn.fire&&dawn.black<.2&&dawn.mugs&&!dawn.pressed&&!dawn.gl);
 const start=await frame(29.32),away=await frame(33.42);
 assert(away.bird&&away.tracks>start.tracks+60&&away.jeep>start.jeep+13&&!away.gl);
 const credits=await frame(41.08);
 assert(!credits.active);
 assert(await ev(()=>JSON.stringify(review.where())===JSON.stringify(review.before)),'film moved player');
 await step(5.15);
 assert(await resting(),'closing cleanup');
 assert(await ev(()=>{
   const {c,before,where}=review;
   const q=c.tale.q;
   Expedition.save(c);
   const stored=Expedition.read().frontier.story;
   review.resumed=where();
   return c.home&&q.closed&&stored.closed&&stored.grassMark&&stored.winterWindow==='pair'&&!q.fallen&&Frontier.canTrade(c)&&
     c.frontier.days===before[3]+1&&c.frontier.vouchers===before[4]+2&&
     c.frontier.supply.wood===before[5]+2&&c.frontier.supply.bandage===before[6]+1&&
     stored.memories.filter(id=>id==='ending').length===1
 }),'homecoming and end rewards');
 const audio=await ev(()=>review.cues);
 for(const name of ['step','page','sketchLine','hearthHiss','whistledown','reedGust','doorClose','motor','wings','memory'])assert(audio.includes(name),name);
 assert.equal(audio.filter(k=>k==='sketchLine').length,7);
 for(const method of ['escape','touch','complete']){
   await ev(method=>{
      const t=review.c.tale;
      if(method==='touch'){delete t.q.grassMark;t.q.winterWindow='single'}
      else if(method==='escape'){t.q.winterWindow='moon'}
      else{delete t.q.winterWindow;delete t.q.grassMark}
      t.preview('ending')
   },method);
   const spread=await frame(6.92);
   assert(spread.page&&!spread.pressed);
   if(method==='escape')assert(spread.reed&&spread.left>0&&spread.right>0&&spread.left<art.left,JSON.stringify(spread));
   if(method==='touch')assert(!spread.reed&&spread.left>120&&spread.right===0,JSON.stringify(spread));
   if(method==='complete')assert(!spread.reed&&!spread.left&&!spread.right,JSON.stringify(spread));
   if(method==='escape')await key('Escape');
   if(method!=='escape'){
     await frame(12.33);await step(7.08);
     assert(await ev(()=>review.c.tale.modal.lastLook.done))
   }
   if(method==='touch'){
     await frame(31.81);
     const at=await ev(()=>{
       const b=review.c.tale.modal.buttons.find(b=>b.i===4),r=document.querySelector('#field').getBoundingClientRect();
       return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540]
     });
     await page.touchscreen.tap(...at)
   }
   if(method==='complete'){
     await frame(18.81);await key('e');await frame(19.88);await frame(33.7);
     await frame(45.99)
   }
   await step(.162);
   assert(await resting(),method+' teardown');
   assert(await ev(()=>JSON.stringify(review.where())===JSON.stringify(review.resumed)),method+' duplicate reward')
 }
 console.log('마지막 발자국 · 실제 쓰러진 자리, 그림, 답신, 새벽, 산길, 본부 복귀, 회상 3종과 보상 1회',audio)
}
