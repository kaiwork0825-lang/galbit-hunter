const assert=require('node:assert/strict');
module.exports=async function cameraCheck({page,key,ev,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step}=review;
   Object.assign(c.hero,{x:162,y:412});
   Object.assign(s,{yaw:-1.17,pitch:-.55,creep:1,crouch:true,time:48});step(.11);
   window.shutter=0;
   const sound=MarshAudio.grove;
   MarshAudio.grove=(cue,...args)=>{
     if(cue==='shutter')window.shutter++;
     sound(cue,...args)
   }
 });
 await key('k');await step(.5);
 await page.waitForFunction(()=>review.game.photos.load().ready);
 await page.mouse.wheel(0,-110);await step(.36);
 assert(await ev(()=>review.c.lens?.photo&&review.s.lens>1),'photo zoom');
 const capture=async()=>{
   await page.mouse.click(640,360);await step(.06);
   await page.waitForFunction(()=>!review.game.photos.load().saving);
   await step(.52)
 };
 await capture();
 const snap=()=>ev(()=>review.game.photos.load().frames.map(({photo:p})=>[p.title,p.blob.type,p.site]));
 assert.deepEqual(await snap(),[['오리 가족','image/png','첫 나무다리']]);
 await ev(()=>{
   const {s,c,step,v,e}=review;
   Object.assign(c.hero,{x:330,y:329});Object.assign(s,{lens:4,zoom:4});step(.2);
   const {x,y,z}=v.scene.getObjectByName('청설모').position,o=e.position;
   s.yaw=Math.atan2(x-o.x,o.z-z);s.pitch=Math.atan2(y+.043-o.y,Math.hypot(x-o.x,z-o.z));step(.06)
 });
 await capture();
 const expected=await snap();
 assert.equal(expected[0][0],'청설모');
 assert.deepEqual(await ev(()=>[review.s.shots,review.s.ammo,window.shutter]),[0,5,2]);
 await key('Tab');await step(.08);
 const now=await ev(()=>review.s.time);
 await key('Enter');await key('ArrowRight');await step(.35);await key('Escape');await step(.04);
 assert(await ev(t=>review.ui.mode==='album'&&review.s.time===t,now),'zoomed photo closes to album');
 await key('Escape');await step(.04);
 assert(await ev(()=>review.ui.playing&&review.c.lens?.photo&&!review.c.paused));
 await key('Escape');await step(.45);
 assert(await ev(()=>review.ui.playing&&!review.c.lens&&!review.c.paused),'lower camera only');
 await page.reload();await key('Enter');await step(.09);await key('Tab');await step(.06);
 await page.waitForFunction(()=>review.game.photos.load().ready);
 assert.deepEqual(await snap(),expected,'saved photos');
 await page.waitForFunction(()=>review.game.photos.load().frames.every(f=>f.img.naturalWidth));
 await step(.03);
 assert(await ev(()=>review.ui.buttons.some(b=>b.id==='download')),'download available after decoding');
 const click=async(x,y)=>{await page.mouse.click(x*4/3,y*4/3);await step(.04)};
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:10000}),click(688,412)]);
 assert(file.suggestedFilename().includes('청설모')&&file.suggestedFilename().endsWith('.png'));
 const bytes=require('fs').readFileSync(await file.path());
 assert.equal(bytes.toString('ascii',1,4),'PNG');
 assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[640,360]);
 await click(821,414);assert.deepEqual(await snap(),expected,'confirm before removal');
 await click(821,414);await page.waitForFunction(()=>!review.game.photos.load().saving);
 assert.deepEqual(await snap(),expected.slice(1));
 await key('Escape');await step(.09);
 assert(await ev(()=>review.ui.playing&&!review.c.paused&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('사진기 배율 · 셔터와 탄약 분리 · 사진첩 2장 복원 · PNG 내보내기 · 삭제 확인')
}
