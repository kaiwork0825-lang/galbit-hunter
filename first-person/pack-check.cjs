// Use the actual guard, route and renderer. The missing witness can
// still follow the ordinary prints and solve the same field question.
const assert=require('node:assert/strict');
module.exports=async function packCheck({ev,key,step,page}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const route=await ev(()=>{
   const {c,v,s,step,game}=review;
   const paint=v.paint,grove=MarshAudio.grove;
   c.runSeed=917;c.frontier.permit=2;c.roaming.settle();c.peril.grace=500;
   const sounds=[];
   MarshAudio.grove=(n,...args)=>{
     if(['pineBreak','pineHuff','wolfCall'].includes(n))sounds.push([n,args[3]?.id]);
     return grove(n,...args)
   };
   v.paint=t=>v.uniforms.clock.value=t;
   let a,initial;
   review.seePack=(mode,hz)=>{
     c.frontier.story=null;
     const t=c.tale=Tale.create(c,c.tale.events,false);
     Object.assign(t.q,{guide:true,chapter:2,index:1,sawFlight:true,
       read:['reed','meal','pages','first','boat','bank','reedbed','burr','mill'],
       traces:['first','bank','reedbed','burr']});
     sounds.length=0;
     const p=t.mark(),h=c.hero;
     Object.assign(h,{x:p.x-121,y:p.y+210,moving:false,stride:0});
     game.reset();Object.assign(s,{crouch:false,stowed:true,down:1,yaw:Math.atan2(121,210),pitch:-.055});
     const clock=mode==='night'?.987:.282;
     c.phase=c.dayLength*clock;c.sun=Daylight.path(clock);
     Object.assign(c.weather,{rain:0,snow:0,cover:.13,wind:.18});
     if(a){
       for(const k of Object.keys(a))if(!Object.hasOwn(initial,k))delete a[k];
       Object.assign(a,initial)
     }
     game.camera(0);step(.11);
     if(!a){
       a=c.marks.find(b=>b.id===8712);
       initial={...a}
     }
     if(mode==='near'){
       Object.assign(h,{x:p.x+88,y:p.y+78});
       step(.13)
     }
     const sight=c.grovePaths.sight;
     let maxStep=0,delta=0,skull=0,ear=0,broke=false,tip='',watch=0,land=0;
     for(let i=0;i<Math.floor(hz*(mode==='near'?1:mode==='night'?2:8.773));i++){
       const before=v.packRun(),u=before?.age??0;
       if(mode==='away'||mode==='glance'&&u>.719)s.yaw=Math.PI;
       if(mode==='shot'&&before?.at&&!broke){
         broke=true;c.roaming.spook(a.x,a.y,23)
       }
       if(mode==='cover'&&u>.177)c.grovePaths.sight=()=>false;
       const x=a.x,y=a.y;
       // The full simulation owns its own clock. Isolate the nocturnal
       // AI pass so it reads the test hour rather than the next dawn tick.
       if(mode==='night'){
          c.phase=clock*c.dayLength;c.sun=Daylight.path(clock);
          c.roaming.step(1/hz)
       }else step(1/hz);
       maxStep=Math.max(maxStep,Math.hypot(a.x-x,a.y-y));
       delta+=Math.hypot(a.x-x,a.y-y);
       const w=v.packRun();
       tip=c.packWatch()||tip;
       if(w?.at&&!w.away){
          const d=game.animals.ridgeStag(a);
          if(!d||d.a!==a)throw Error('wolf replaced');
          const f=d.shoulder;
          if(!f)continue;
          skull=Math.max(skull,Math.abs(d.mouth.rotation.y));
          ear=Math.max(ear,Math.abs(f.ears[1].rotation.y-f.ears[0].rotation.y));
          watch=Math.max(watch,w.watch);
          if(f.active)land++;
          if(!f.legs.every(b=>Number.isFinite(b.hip.position.y)))throw Error('hip')
       }
     }
     c.grovePaths.sight=sight;
     const same=c.marks.filter(a=>a.id===8712).length===1&&a.alive;
     const report=[!!t.q.sawFleeingWolf,t.scenario().lines[0],maxStep,delta,skull,ear,watch,tip,[...sounds],same,a.seq,land];
     if(mode==='stay'){v.paint=paint;MarshAudio.grove=grove;step(.041)}
     return report
   };
   return true
 });
 assert(route);
 for(const [mode,rate] of [['away',14],['night',17],['near',21],['glance',24],['cover',16],['shot',17],['stay',19]]){
   const [seen,line,maximum,ran,head,ear,watch,tip,sounds,same,seq,frames]=await ev(([m,h])=>review.seePack(m,h),[mode,rate]);
   const notes=sounds.map(s=>s[0]);
   console.log(mode,seen,Math.round(ran),Math.round(maximum*rate),head.toFixed(2),ear.toFixed(2),watch.toFixed(2),seq,notes.join(','));
   assert(same&&seen===(mode==='stay'));
   assert.equal(line.includes('돌아본'),seen);
   if(mode==='near'||mode==='night'){
      assert(!notes.includes('pineBreak'));
      if(mode==='near')assert.equal(notes.filter(n=>n==='wolfCall').length,1);
      continue
   }
   assert(tip&&notes.filter(n=>n==='pineBreak').length===1);
   if(mode==='shot')continue;
   assert(maximum*rate<67&&ran>197&&seq>3&&frames>3);
   assert(head>1&&ear>.79);
   assert.deepEqual(sounds.filter(s=>s[0]==='pineHuff'),[['pineHuff',8712]]);
   if(seen)assert(watch>.298)
 }
 await ev(()=>Expedition.save(review.c));await page.reload();await step(.13);
 assert(await ev(()=>{
   const {c,v}=review,t=c.tale;
   return c.resuming&&t.q.sawFleeingWolf&&t.q.sawFlight&&t.current.id==='pack'&&
     t.scenario().lines[0].includes('서쪽 굴')&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'&&
     v.gpu.getContext().getError()===0
 }));
 console.log('숲에서 본 방향만 조사에 반영 · 울음과 무리의 발자국 · 기록 복원')
}
