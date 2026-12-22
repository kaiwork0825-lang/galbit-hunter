const assert=require('node:assert/strict');

// The lower spring is optional. A 2 s look still completes Sanho's ticket
// from a poor angle. A clearer photograph can replace it before hand-in.
module.exports=async function spring({page,key,step,ev}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 const placement=await ev(()=>{
   const {c,game,s,ui,v,e,step}=review;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   c.frontier.permit=7;
   let worst=0;
   for(let i=0;i<540;i++){
     c.runSeed=917+37*i;
     const plan=Requests.plan(c,Contracts.jobs[33]);
     const p=game.animals.springSite(plan.home);
     check(p,'no spring '+c.runSeed);
     check(!Marsh.wet(p.x*8,p.z*8)&&p.water-p.foot<.15&&p.water>p.foot,'dry shelf');
     const delta=Math.hypot(p.x-p.x0,p.z-p.z0);
     check(delta<5,'site moved');
     worst=Math.max(worst,delta)
   }
   const q=Contracts.jobs[33],w=Villagers.spot(q);
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=517;c.roaming.settle();
   c.frontier.profile.glass=1;
   Object.assign(c.hero,{x:w.x+3,y:w.y+19});
   c.phase=c.dayLength*.031;
   if(!Requests.accept(c,q))throw Error('accept');
   const a=Requests.ongoing(c,q);
   for(const p of a.sites){
    Object.assign(c.hero,{x:p.x-1,y:p.y+5});
    Requests.inspect(c,c.roaming.near(p.x,p.y,3,a.target,true))
   }
   const b=c.roaming.animal(a.target);
   review.startObservation(b);

   const px=b.x/8,pz=b.y/8;
   Object.assign(c.hero,{x:(px+10)*8,y:(pz+8)*8});game.reset();
   Object.assign(s,{yaw:Math.atan2(-10,8),pitch:-.23,stowed:true,time:21,spent:25,down:1});
   game.camera(0);game.animals.update(0);
   const p=game.animals.spring(),r=()=>game.animals.spring(b);
   const paint=v.paint,grove=MarshAudio.grove,events=[];
   MarshAudio.grove=(id,...args)=>{
     if(id==='springLap')events.push([c.now,...args]);
     grove(id,...args)
   };
   const setPosition=(near,far)=>{
      Object.assign(c.hero,{x:(p.x+p.dz*near+p.dx*far)*8,y:(p.z-p.dx*near+p.dz*far)*8});
      game.reset();Object.assign(s,{stowed:true,time:23,spent:23,down:1});
      game.camera(0);game.animals.update(0);
      s.yaw=Math.atan2(p.x+p.dx*.28-c.hero.x/8,c.hero.y/8-p.z-p.dz*.28);
      s.pitch=Math.atan2(p.y+.45-e.position.y,Math.hypot(near,far));
      game.camera(0);game.target()
   };
   v.paint=t=>v.uniforms.clock.value=t;
   setPosition(-6.43,3.23);
   let moved=0,span=0;
   for(let i=0;i<960&&(!r()?.drinking||r().age<1.65);i++){
     const x=b.x,y=b.y;step(1/60);
     const d=Math.hypot(x-b.x,y-b.y);
     moved+=d;span=Math.max(span,d)
   }
   check(moved>9&&span<.28,'must walk the last stretch '+[moved,span]);
   check(Math.hypot(b.x-p.goal.x,b.y-p.goal.y)<.02&&r()?.drinking,'missed spring '+[b.state,b.activity,r()?.age,r()?.drink,r()?.chin.y,p.water,b.x,b.y]);
   check(Requests.locked(c,b).includes('쏘지'),'protected wolf');
   v.paint=paint;
   game.act('KeyK');s.lens=s.zoom=4;ui.hide=false;
   game.photos.load();
   Object.assign(review,{springTest:{check,setPosition,p,a,b,r,paint,w,q,events}});
   return [worst,Math.round(moved*125)]
 });
 await page.waitForFunction(()=>review.game.photos.load().ready);
 await step(.226);await key('Space');await step(.05);
 await page.waitForFunction(()=>review.game.photos.load().frames.length===1);
 const read=()=>ev(()=>review.game.photos.load().frames[0]?.photo);
 const noSight=await read();
 assert(!noSight.note?.includes('샘물')&&noSight.site!=='이끼 낀 옹달샘');
 const state=await ev(()=>{
   const {c,v,game,s,step,springTest:t}=review;
   const {a,b,check,setPosition,r}=t;
   // A new clock must allow a second exposure while keeping photo 1.
   game.lower();
   // Use the open bank. The west side now has an orange shrub between
   // the camera and the lip, which correctly occludes the first image.
   setPosition(5.35,2.2);
   game.act('KeyK');s.lens=s.zoom=3.13;
   step(.522);
   return [r().drinking,b.activity,!!game.animals.observed(b).spring,a.watch,c.hover?.id]
 });
 await key('Space');await step(.063);
 await page.waitForFunction(()=>review.game.photos.load().frames.length===2,null,{timeout:4500});
 const photo=await read();
 if(photo.site!=='이끼 낀 옹달샘')throw Error(JSON.stringify([photo,state,noSight]));
 assert.equal(photo.note,'혀로 샘물을 뜨는 순간');
 const results=await ev(async()=>{
   const {c,v,game,s,step,springTest:t}=review;
   const {a,b,check,setPosition,r,w,q,events,p}=t;
   game.lower();
   setPosition(5.8,2.7);game.act('KeyZ');
   let hold=0,largest=0;
   for(let i=0;i<86;i++){
     // Exercise both a slow frame and a faster one. No frame in play
     // advances by more than 120 ms.
     step(i%2?.114:.056);
     if(r().drinking){
       largest=Math.max(largest,Math.abs(r().chin.y-p.water-.044));
       hold++
     }
     if(a.fulfilled&&a.sighting?.spring&&events.length>=12)break
   }
   const f=a.sighting;
   check(a.watch>=2&&f?.fieldPlate&&f.spring&&f.drink&&f.reply.includes('샘이'),'evidence '+[f?.reply,a.watch,f?.spring,hold]);
   check(hold&&largest<.024,'chin misses water');
   check(events.length>=12&&events.some(([t],i)=>i>0&&t>6&&t-events[i-1][0]>1),'two bouts '+JSON.stringify([events.map(e=>e[0]),r()?.age,b.activity,r()?.count,r()?.last,c.now]));
   const im=new Image();im.src=f.fieldPlate;await im.decode();
   check(im.naturalWidth===256&&im.naturalHeight===144,'print');
   Expedition.save(c);
   check(Frontier.create(Expedition.read().frontier).active.sighting.fieldPlate===f.fieldPlate,'active print');
   review.placed=im.src;review.reward=c.wallet.gold+q.gold;
   game.lower();
   Object.assign(c.hero,{x:w.x+5,y:w.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});
   game.camera(0);c.hintTime=0;step(.094);
   return [events.length,f.reply]
 });
 await key('e');await step(.091);await step(.9);
 assert(await ev(()=>review.c.book.contact?.name==='산호'&&
   review.v.printView?.getObjectByName('관찰 사진을 쥔 손').visible));
 await key('e');await step(.662);
 assert.deepEqual(await ev(()=>{
   const {c}=review;
   Expedition.save(c);
   const r=Frontier.create(Expedition.read().frontier).log[0];
   const f=r.survey?.sighting;
   return [c.book.receipt?.key,c.wallet.gold===review.reward,f?.fieldPlate===review.placed,
     f?.spring,!!f?.reply?.includes('샘이'),localStorage.getItem('goldmarsh.expedition.v1')]
 }),[33,true,true,true,true,'2D preserved']);
 console.log('구름 폭포 · 540개 물자리와 걸음, 나무 뒤와 개인 사진, 2초 관찰, 산호의 보상과 복원',placement,results)
}
