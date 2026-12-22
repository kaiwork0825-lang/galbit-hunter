const assert=require('node:assert/strict');
module.exports=async function swanCheck({ev,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 const [n,both,bad,deep,close,off]=await ev(()=>{
   const {c,game}=review;c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const sensor=game.animals.insideGlass,glass={glass:true},photo={glass:true,photo:true};
   if(!sensor(glass,.5,.5)||sensor(glass,.802,.76)||sensor(glass,.5,.13)||!sensor(photo,.802,.76)||
      !sensor(glass,.762,.489)||sensor({},.762,.489))throw Error('rim coverage');
   const job=Contracts.jobs[40];
   let n=0,both=0,bad=[],deep=[],close=[],off=0;
   for(let i=0;i<660;i++){
    c.runSeed=i||917;const q=Requests.plan(c,job),p=q.home;
    const info=game.animals.swimLanes(q);
    if(!info||info.lanes.length<1)throw Error('no lane '+i);
    const {rest,lanes}=info;
    if(lanes.length>1)both++;
    off=Math.max(off,Math.hypot(rest.x-p.x,rest.y-p.y));
    for(const r of lanes){
      const {dx,dy,length}=r.end;
      let nearest=999;
      for(let j=0;j<=length;j++){
        const x=r.p.x+j*dx,y=r.p.y+j*dy;
        nearest=Math.min(nearest,Math.hypot(rest.x-x,rest.y-y));
        if(!Marsh.wet(x,y)||c.slopeProbe.floorY(x/8,y/8)>.001){bad.push([i,j,length,x,y]);break}
        n++
      }
      if(!Ecology.terrain('swan',r.p.x,r.p.y)||!Ecology.terrain('swan',r.end.x,r.end.y))deep.push(i);
      if(nearest<22)close.push([i,nearest])
    }
   }
   return [n,both,bad,deep,close,off]
 });
 assert(n>200000&&both>400&&off<40.1,'open lanes on the original lake');
 assert.deepEqual([bad,deep,close],[[],[],[]]);
 const result=await ev(()=>{
   const {s,game,c,v,step,ui,e}=review;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   c.frontier.permit=7;c.runSeed=917;c.peril.grace=600;c.roaming.settle();
   const q=Contracts.jobs[40],who=Villagers.spot(q);Object.assign(c.hero,{x:who.x-4,y:who.y+9});
   if(!Requests.accept(c,q))throw Error('accept swan');
   const a=Requests.ongoing(c);
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.048,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;c.frontier.profile.glass=1;
   const b=c.roaming.animal(a.target);
   check(b.awaitCall&&!c.marks.includes(b),'target seen before signs');
   for(const p of a.sites){
    Object.assign(c.hero,{x:p.x-1,y:p.y+5});
    Requests.inspect(c,c.roaming.near(p.x,p.y,3,a.target,true))
   }
   review.startObservation(b);
   Object.assign(c.hero,{x:who.x-4,y:who.y+9});
   const count=c.marks.filter(o=>o.kind==='swan').length;
   game.reset();game.camera(0);game.animals.update(0);
   const lake=game.animals.lake;
   const paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   for(let j=0;j<83;j++)step(.233);
   v.paint=paint;
   const face=(x,y,add=.0,pitch=-.085)=>{
    Object.assign(c.hero,{x,y});game.reset();
    c.phase=.048*c.dayLength;c.peril.grace=360;c.hintTime=0;
    Object.assign(s,{yaw:Math.atan2(b.x-x,y-b.y)+add,pitch,stowed:true,down:1,spent:22,time:24});
    game.camera(0);game.animals.update(0)
   };
   face(-72,-2301);
   check(Requests.confirm(a)&&lake.party.length===3,'two clues, real neighbours');
   const party=lake.party,crew=party.slice(1).map(r=>r.bird);
   check(crew.every(m=>m.id<10000&&c.roaming.animal(m.id)===m),'real residents');
   const calls=[],hits=[],before=MarshAudio.grove;
   MarshAudio.grove=(signal,...args)=>{
      if(['swanUp','lonelySwan','swanFeet'].includes(signal))calls.push([signal,...args]);
      before(signal,...args)
   };
   const drive=game.animals.onDrive;
   game.animals.onDrive=(x,z,...args)=>{hits.push([x,z]);drive(x,z,...args)};
   const o=()=>v.scene.children.find(o=>o.name==='swan'&&o.userData.subject===b.uid);
   const aim=()=>{
    const diff=game.animals.center(b).sub(e.position);
    s.yaw=Math.atan2(diff.x,-diff.z);s.pitch=Math.atan2(diff.y,Math.hypot(diff.x,diff.z))+.018;
    game.camera(0);
   };
   aim();game.act('KeyZ');
   const g=document.querySelector('#hud').getContext('2d'),paintText=g.fillText,labels=new Set();
   g.fillText=function(value,...rest){
     labels.add(value);return paintText.call(this,value,...rest)
   };
   let early,late,photo,restarted=false,cut=false,blocked=false,beats=0;
   for(let i=0;i<81;i++){
     aim();step(.108);
     if(a.fulfilled&&!early){early=a.sighting;photo=early?.fieldPlate}
     if(!restarted&&lake.time>2.42){
       const t=lake.time,m=crew[0],x=m.x,shot=c.roaming.snapshot();
       const stored=shot.residents.find(r=>r.id===m.id);
       check(stored?.goal?.sail?.out,'mid-flight snapshot');
       const original=stored.goal.sail.age;
       c.paused=true;step(.61);
       check(lake.time===t&&m.x===x&&m.goal.sail.age===original,'pause advanced flight');
       c.paused=false;
       Expedition.save(c);
       const book=Frontier.create(Expedition.read().frontier);
       check(book.active.sailTime===t&&book.active.flew===3,'remember departure');
       const storedPop=Expedition.read().population;
       const loaded=storedPop.residents.find(r=>r.id===m.id);
       check(loaded.goal.sail.age===original&&loaded.x===x,'saved bird changed');
       restarted=true
     }
     if(o()?.userData.display>.8&&!cut){
       const cover=v.covered;
       cut=!game.animals.observed(b,{u:0,r:0,crop:.19}).wings;
       v.covered=()=>1;
       blocked=!game.animals.observed(b,{u:0,r:0,crop:1}).wings;
       v.covered=cover
     }
     if(o()?.userData.display>.77)beats++;
     if(b.flight)throw Error('wrong swan left the water')
   }
   g.fillText=paintText;
   const saw=label=>Array.from(labels).some(k=>String(k).startsWith(label));
   check(saw('두 날개를 펼침')&&saw('양쪽 날개 확인'),'moving posture in the eyepiece');
   late=a.sighting;
   check(restarted&&early&&!early.wings&&late?.wings&&late.flock&&late.reply.includes('날아간 뒤'),'observation '+[early?.reply,late?.reply,!!late?.wings,c.hover?.id]);
   check(late.fieldPlate&&late.fieldPlate!==photo&&late.fieldPlate.length<14000,'new photo');
   check(cut&&blocked&&beats>5,'cropped or obstructed must not count');
   check(hits.length===14&&hits.every(([x,z])=>Marsh.wet(8*x,8*z)),'two runs and landings '+hits.length);
   check(calls.filter(([id])=>id==='swanUp').length===2&&calls.filter(([id])=>id==='lonelySwan').length===1,'three calls');
   check(crew.every(m=>!m.flight&&m.state!=='fly')&&count===c.marks.filter(o=>o.kind==='swan').length,'no duplicate residents');
   game.lower();
   review.placed=late.fieldPlate;review.reward=c.wallet.gold+q.gold;
   Object.assign(c.hero,{x:who.x+5,y:who.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});
   game.camera(0);c.hintTime=0;step(.094);
   return [hits.length,beats,early.reply,late.reply]
 });
 await key('e');await step(.091);await step(.9);
 assert(await ev(()=>review.c.book.contact?.name==='유림'&&review.v.printView?.getObjectByName('관찰 사진을 쥔 손').visible));
 await key('e');await step(.662);
 assert.deepEqual(await ev(()=>{
   const {c}=review;
   Expedition.save(c);
   const r=Frontier.create(Expedition.read().frontier).log[0],f=r.survey?.sighting;
   return [c.book.receipt?.key,c.wallet.gold===review.reward,f?.fieldPlate===review.placed,
     f?.wings,f?.flock,localStorage.getItem('goldmarsh.expedition.v1')]
 }),[40,true,true,true,true,'2D preserved']);
 console.log('은달 호수 · 물길 660곳과 이륙, 유림의 2초 관찰, 날개가 잘린 사진과 두 번째 사진, 보상과 복원',n,both,result)
}
