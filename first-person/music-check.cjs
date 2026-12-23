const assert=require('node:assert/strict');

// Render the two real, embedded recordings on their own clock. The rest of
// the game keeps its normal audio context, inputs and saved preferences.
module.exports=async function musicCheck({page,ev,key,step}){
 const settings=()=>ev(()=>[review.ui.music,review.v.quality,review.v.gpu.domElement.width,review.v.uniforms.sunDepth.value.image.width]);
 assert.deepEqual(await ev(()=>[review.ui.mode,MarshAudio.state()]),['ready','idle']);
 assert.deepEqual(await settings(),[20,2,960,1536]);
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
 const slider=page.getByRole('slider',{name:'배경음악 음량'});
 const level=async value=>{
   await step(.02);
   assert.deepEqual(await ev(()=>[review.ui.music,JSON.parse(localStorage.getItem('fp.view.v1')).musicPercent]),[value,value])
 };
 const box=await slider.boundingBox();
 await click('music');await level(50);
 assert(Math.abs(await at(35.48)-.06*1.3)<.00001,'normal is 30% above the old normal');
 await key('ArrowLeft');await level(49);
 await key('ArrowRight');await level(50);
 assert.equal(await ev(()=>review.ui.guide),0,'slider does not page the guide');
 await click('musicUp');await level(55);
 await click('musicDown');await level(50);
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await page.mouse.down();
 await page.mouse.move(box.x+box.width+55,box.y+box.height/2,{steps:8});
 await page.mouse.up();await level(100);
 assert(Math.abs(await at(36)-.156)<.00001);
 await click('musicUp');await level(100);
 await key('Home');await level(0);
 await click('musicDown');await level(0);
 assert(await at(39)<.00001,'music off without muting the outdoors');
 assert.equal(await ev(()=>MarshAudio.state()),'playing');
 await slider.fill('10');await level(10);
 assert(Math.abs(await at(39.5)-.015)<.00001);
 await slider.fill('20');await level(20);
 await click('sound');assert.equal(await ev(()=>MarshAudio.state()),'muted');
 await click('sound');await page.waitForFunction(()=>MarshAudio.state()==='playing');
 await click('resume');assert(await slider.isHidden());
 await at(93);await at(94);
 assert.deepEqual(await lengths(),[77]);
 // During a quiet interval only a deliberate adjustment auditions a track.
 await key('Escape');await step(.02);await at(95);
 await click('music');await level(50);
 await page.waitForFunction(()=>scoreTest.lengths.length===2);
 assert(Math.abs(await at(95.44)-.078)<.00001);
 await slider.fill('20');await level(20);
 assert(Math.abs(await at(95.89)-.03)<.00001);
 await at(101);await click('resume');await at(102);await at(190);
 assert.deepEqual(await lengths(),[77,77],'the preview ended and the gap was preserved');
 await at(269);
 await page.waitForFunction(()=>scoreTest.lengths.length===3);
 assert.deepEqual(await lengths(),[77,77,92],'preview does not advance playlist');
 await at(282);await key('Escape');await step(.02);
 await slider.fill('0');await level(0);
 await click('quality');
 assert.deepEqual(await settings(),[0,0,480,640]);
 const peaks=await ev(async()=>{
   const {ctx,wave}=scoreTest;await ctx.resume();
   const audio=await wave;
   return [[0,15],[16,21],[24,29],[95,99],[102,268],[270,282],[285,349]].map(([a,b])=>{
     let peak=0;
     for(let k=0;k<2;k++){
       const channel=audio.getChannelData(k);
       for(let i=a*24000;i<b*24000;i++)peak=Math.max(peak,Math.abs(channel[i]))
     }
     return +peak.toFixed(6)
   })
 });
 assert(peaks.every((x,i)=>[1,3,5].includes(i)?x>.0004&&x<.04:x===0),JSON.stringify(peaks));
 await page.reload();await page.waitForFunction(()=>window.review&&document.querySelector('#boot').hidden);
 assert.deepEqual(await settings(),[0,0,480,640]);
 await ev(()=>localStorage.setItem('fp.view.v1',JSON.stringify({music:3,quality:1,sens:3,simple:true})));
 await page.reload();await page.waitForFunction(()=>window.review&&document.querySelector('#boot').hidden);
 assert.deepEqual(await settings(),[50,1,640,1024],'old normal and saved pixel size');
 assert.deepEqual(await ev(()=>[review.ui.sens,review.ui.simple]),[133,true],'keep the exact sensitivity of the old fourth preset');
 assert.equal(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')),'2D preserved');
 console.log('Music, focus, silence, settings and reload passed',peaks)
};
