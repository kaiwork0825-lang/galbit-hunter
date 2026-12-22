// Exercise the old-camp courtship at the original investigation spot,
// through the photo shutter and album, without advancing the main story.
const assert=require('node:assert/strict');
module.exports=async({ev,step,key,page})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {v,c,s,e,game,draw}=review;
   c.runSeed=917;c.frontier.permit=0;c.roaming.settle();c.peril.grace=420;
   c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(c.tale.q,{chapter:0,index:2,guide:true,read:['reed','meal']});
   const p=c.tale.mark(),u=p.x/8,w=p.y/8;
   c.phase=c.dayLength*.313;
   Object.assign(c.hero,{x:u*8,y:(w+3.26)*8});game.reset();
   Object.assign(s,{yaw:.171,pitch:.103,down:1,crouch:false,time:76,spent:23,stowed:true});
   Object.assign(c.weather,{cover:.104,rain:0,wet:.121,wind:.216,snow:0,pulse:0,fog:.096});
   const audio=MarshAudio.habitat,sounds=[];
   MarshAudio.habitat=(id,x,z,k)=>{sounds.push({id,x,z,k,t:s.time});return audio(id,x,z,k)};
   const paint=v.paint;
   const rig=v.scene.getObjectByName('갈대숲 멧새');
   const tag=rig.userData;
   const aim=()=>{
      const p=v.scene.children.find(o=>o.userData.perches)?.userData.perches[1];
      if(p)s.pitch=Math.atan2(p.y+.125-e.position.y,Math.hypot(p.x-e.position.x,p.z-e.position.z))
   };
   const still=()=>[c.tale.q.read.join(),s.ammo,s.shots,c.frontier.permit,c.tale.current.id];
   const before=still();
   window.birdTest={u,w,rig,tag,aim,paint,sounds,still,before};
   window.quick=()=>{v.paint=t=>v.uniforms.clock.value=t};
   window.watch=n=>{
     for(let k=0;k<n;k++){
       aim();s.time+=.05;c.now+=.05;draw(false,.05);
       if(rig.count>rig.instanceMatrix.count)throw Error('bunting overflow')
     }
   };
   window.moveTo=(x,z)=>{
     Object.assign(c.hero,{x:8*x,y:8*z});s.x=x;s.z=z;
     e.position.set(x,e.position.y,z)
   };
 });
 await key('k');
 await ev(()=>{
   const {game}=review;
   for(let i=0;i<9;i++)game.act('closer');
   quick()
 });
 await step(.073);
 await page.waitForFunction(()=>review.game.photos.load().ready&&(!window.fieldMeter||window.fieldMeter.context.state==='running'));
 const at=await ev(async()=>{
   const {c,s,v,e}=review,{tag,rig,aim,sounds}=birdTest;
   const test=(ok,text)=>{if(!ok)throw Error(text)};
   test(tag.pairState==='reply'&&tag.pairCount===57,'two birds and one seed');
   watch(30);
   test(tag.pairState==='joining'&&tag.perchReview.sitting===1,'one bird in flight');
   // The picture clock is stepped above, but Web Audio advances in
   // real seconds. Let the call clear the shared bird channel.
   const audioClock=window.fieldMeter?.context,started=audioClock?.currentTime,begin=performance.now();
   // The audio device can trail wall time when multiple frames render
   // concurrently. Wait out the limiter in its own clock.
   while((audioClock?audioClock.currentTime-started:(performance.now()-begin)*.001)<1.52){
     if(performance.now()-begin>8000)throw Error('Web Audio stopped before the answer');
     await new Promise(r=>setTimeout(r,31))
   }
   watch(16);
   test(tag.pairState==='perched'&&tag.perchReview.sitting===2,'both landed');
   watch(44);
   const birds=tag.perchReview.pair;
   test(tag.pairState==='feeding'&&birds[0].grain===1&&birds[1].grain===0,'offer');
   const tips=v.scene.children.find(o=>o.userData.perches).userData.perches;
   const pos=i=>{
     const m=rig.instanceMatrix.array,j=i*16;
     return [m[j+12],m[j+13],m[j+14]]
   };
   const seed0=pos(14);
   for(let j=0;j<2;j++){
     const b=birds[j],p=tips[j+1];
     test(Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)<.0001,'missed perch');
     test(Math.abs(pos((j?29:0)+1)[1]-p.y-.005)<.001,'floating foot')
   }
   watch(5);const seed1=pos(42);
   const gap=Math.hypot(...seed0.map((v,i)=>v-seed1[i]));
   test(birds[0].grain===0&&birds[1].grain===1&&tag.pairCount===57,'handover');
   test(gap<.022,'grain moved '+gap);
   const calls=sounds.filter(o=>o.id.startsWith('bunting')&&Math.abs(o.x-tips[1].x)<1);
   test(birds.every(b=>b.heard?.rate>0),'unplayed bunting call '+JSON.stringify({rates:birds.map(b=>b.heard),started,clock:audioClock?.currentTime}));
   test(calls.length===2&&calls[1].id==='buntingReply'&&calls[0].x>calls[1].x&&calls[1].t-calls[0].t>2,'two directions');
   aim();v.paint=birdTest.paint;
   return {gap,calls:calls.length,flaps:sounds.filter(o=>o.id==='flutter').length}
 });
 await step(.13);await key('Space');await step(.062);
 await page.waitForFunction(()=>review.game.photos.load().frames[0]?.photo.note!=null,{},{timeout:7500});
 const stamp=await ev(()=>{
   const {title,note,site,echo}=review.game.photos.load().frames[0].photo;
   return {title,note,site,echo}
 });
 assert.equal(stamp.title,'멧새');assert.equal(stamp.site,'낡은 야영지');assert.equal(stamp.note,'짝에게 풀씨 한 알을 건네는 순간');
 assert.equal(stamp.echo?.bird,'bunting','the pictured birds did not sing');
 assert.deepEqual(stamp.echo?.notes.map(n=>n[1]),[0,1]);
 assert(stamp.echo.notes[1][0]>=2260&&stamp.echo.notes[1][0]<=2390);
 const portraits=await ev(()=>{
   const {game,e,s}=review,{tag,rig}=birdTest,eye=e.clone(),pair=tag.duet;
   const hear=()=>game.photos.pairEcho(eye,pair,tag.pairState,s.time,rig)?.notes.map(n=>n[1])||[];
   const records=[];
   // Frame only one real moving head, then only the empty sky. This
   // deliberately puts the old fixed point outside the viewfinder.
   eye.fov=.32;eye.updateProjectionMatrix();
   for(const bird of pair){
     const matrix=eye.matrix.clone();
     rig.getMatrixAt(bird.crown,matrix);
     const head=eye.position.clone().setFromMatrixPosition(matrix).applyMatrix4(rig.matrixWorld);
     eye.lookAt(head);eye.updateMatrixWorld(true);
     const old=eye.position.clone().set(bird.x,bird.y+.081,bird.z).project(eye);
     if(Math.abs(old.x)<1&&Math.abs(old.y)<1)throw Error('not a tight enough crop');
     records.push(hear())
   }
   eye.rotateY(.75);eye.updateMatrixWorld(true);records.push(hear());
   return records
 });
 assert.deepEqual(portraits,[[1],[0],[]],'only the bird actually in the frame is recorded');
 await key('Tab');await step(.055);assert(await ev(()=>review.ui.mode==='album'));
 await key('Escape');await key('k');await step(.109);
 const after=await ev(()=>{
   const {v,c,s,e,draw}=review,{u,w,tag,rig,before,still}=birdTest;
   const test=(ok,text)=>{if(!ok)throw Error(text)};
   quick();watch(21);
   test(tag.pairState==='perched'&&tag.pairCount===56,'camera startled the pair or seed remained');
   s.crouch=true;moveTo(u+.68,w+1.04);watch(2);
   test(tag.pairState==='perched','quiet approach');
   s.crouch=false;s.run=.96;watch(2);
   test(tag.pairState==='leaving'&&tag.perchReview.pair[0].y>tag.perchReview.pair[1].y,'staggered takeoff');
   s.run=0;watch(91);test(!tag.pairCount,'departed');
   moveTo(u,w+19);watch(3);moveTo(u,w+5);watch(4);
   test(tag.pairCount,'return after leaving area');
   s.shots++;watch(1);test(tag.pairState==='leaving','scatter after shot');s.shots--;
   c.weather.rain=.89;watch(1);test(!tag.pairCount,'rain cover');
   c.weather.rain=0;c.sun=Daylight.path(1.041);watch(1);test(!tag.pairCount,'nocturnal');
   c.sun=Daylight.path(.329);watch(1);test(tag.pairCount,'morning');
   c.tale.q.index=1;watch(1);test(!tag.pairCount,'before the cloth was found');
   c.tale.q.index=2;watch(1);
   v.paint=birdTest.paint;draw(true);
   return {error:v.gpu.getContext().getError(),before,after:still()}
 });
 assert.deepEqual(after.before,after.after);assert.equal(after.error,0);
 console.log('낡은 천막 · 멧새 두 마리, 부리 사이의 풀씨, 사진과 이륙, 빗속과 밤, 수첩 보존',at,stamp)
}
