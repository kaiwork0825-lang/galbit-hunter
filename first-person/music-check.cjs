const assert=require('node:assert/strict');

// Render the two real, embedded recordings on their own clock. The rest of
// the game keeps its normal audio context, inputs and saved preferences.
module.exports=async function musicCheck({page,ev,key,step}){
 assert.deepEqual(await ev(()=>[review.ui.mode,review.ui.music,MarshAudio.state()]),['ready',2,'idle']);
 await key('v');
 await page.waitForFunction(()=>MarshAudio.state()==='playing');
 assert(await ev(()=>MarshAudio.musicBus().context===fieldMeter.context));
 await ev(async()=>{
   const ctx=new OfflineAudioContext(2,350*24000,24000),mix=ctx.createGain();
   mix.connect(ctx.destination);
   MarshAudio.musicBus=()=>mix;
   const create=ctx.createBufferSource.bind(ctx),lengths=[];
   const test=window.scoreTest={ctx,lengths};
   ctx.createBufferSource=()=>{
     const src=create(),connect=src.connect.bind(src);
     src.connect=g=>{
       test.volume=g.gain;lengths.push(Math.round(src.buffer.duration));
       return connect(g)
     };
     return src
   };
   const stopped=ctx.suspend(.001);
   test.wave=ctx.startRendering();await stopped;
   test.at=async time=>{
     const pause=ctx.suspend(time);await ctx.resume();await pause;
     review.music(0);return test.volume?.value
   };
   review.music(0)
 });
 const at=t=>ev(t=>scoreTest.at(t),t);
 const lengths=()=>ev(()=>scoreTest.lengths);
 const click=async id=>{
   const xy=await ev(id=>{
     const b=review.ui.buttons.find(b=>b.id===id),r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+r.width*(b.x+b.w/2)/960,r.y+r.height*(b.y+b.h/2)/540]
   },id);
   await page.mouse.click(...xy);await step(.02)
 };
 await at(9);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.05);await at(14.8);
 assert.deepEqual(await lengths(),[],'no music on the title or in the first seconds');
 await at(15.2);
 await page.waitForFunction(()=>scoreTest.lengths.length===1);
 assert.deepEqual(await lengths(),[77]);
 const field=await at(21);
 assert(field>.02&&field<.04,'quiet default music gain');
 const aim=()=>page.mouse.click(450,230,{button:'right'});
 await aim();await step(.02);
 assert(await ev(()=>review.s.aiming));
 assert(await at(21.7)<field*.2,'aiming');
 await aim();await key('q');await step(.02);
 assert(await ev(()=>review.c.tracking));
 assert(await at(22.6)<field*.2,'tracking');
 await key('q');await step(.02);
 await ev(()=>{
   scoreTest.old=review.c.trailGuide;
   review.c.trailGuide={ear:{active:true}};review.music(0)
 });
 assert(await at(23.7)<.00001,'listening');
 await at(29);
 await ev(()=>{review.c.trailGuide=scoreTest.old;review.music(0)});
 assert(await at(29.2)<field*.25,'gentle return');
 assert(await at(35)>field*.9);
 await key('Escape');await step(.02);
 for(const level of [3,0,1,2]){
   await click('music');
   assert.deepEqual(await ev(()=>[review.ui.music,MarshAudio.state()]),[level,'playing']);
   if(!level)assert(await at(39)<.00001,'music off without muting the outdoors')
 }
 await click('sound');assert.equal(await ev(()=>MarshAudio.state()),'muted');
 await click('sound');await page.waitForFunction(()=>MarshAudio.state()==='playing');
 await click('resume');await at(93);await at(94);await at(187);
 assert.deepEqual(await lengths(),[77],'silence between pieces');
 await at(260);
 await page.waitForFunction(()=>scoreTest.lengths.length===2);
 assert.deepEqual(await lengths(),[77,92],'no overlapping or immediately repeating piece');
 await at(274);await key('Escape');await step(.02);
 await click('music');await click('music');
 const peaks=await ev(async()=>{
   const {ctx,wave}=scoreTest;await ctx.resume();
   const audio=await wave;
   return [[0,15],[16,21],[24,29],[95,259],[261,274],[277,349]].map(([a,b])=>{
     let peak=0;
     for(let k=0;k<2;k++){
       const channel=audio.getChannelData(k);
       for(let i=a*24000;i<b*24000;i++)peak=Math.max(peak,Math.abs(channel[i]))
     }
     return +peak.toFixed(6)
   })
 });
 assert(peaks.every((x,i)=>i===1||i===4?x>.0004&&x<.025:x===0),JSON.stringify(peaks));
 await page.reload();await page.waitForFunction(()=>window.review&&document.querySelector('#boot').hidden);
 assert.deepEqual(await ev(()=>[review.ui.music,localStorage.getItem('goldmarsh.expedition.v1')]),[0,'2D preserved']);
 console.log('Music, focus, silence, settings and reload passed',peaks)
};
