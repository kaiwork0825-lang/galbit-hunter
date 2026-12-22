const assert=require('node:assert/strict');
// Use the actual trail, population, hit test, depth buffer and reward.
module.exports=async function ridge({ev,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 const routes=await ev(()=>{
   const {game,c}=review;
   c.runSeed=32;c.frontier.permit=7;c.roaming.settle();
   const q=Contracts.jobs[52],counts=[0,0,0],missing=[];
   let tested=0;
   for(let i=1;i<=500;i++){
     c.runSeed=i;
     const a=Requests.plan(c,q),lane=game.animals.winterTrail(a);
     if(!lane){missing.push(i);continue}
     const {n,length,turn,dx,dy}=lane;
     counts[n]++;
     if(Math.hypot(lane.x-a.home.x,lane.y-a.home.y)>34.01)throw Error('moved trail away from last clue');
     for(let j=-[0,24.2,53.8][n];j<=length;j+=1.2){
       const k=turn*2.6*(1-Math.cos(.038*j));
       const x=lane.x+dx*j-dy*k,y=lane.y+dy*j+dx*k;
       if(Districts.index(x,y)!==5||!Ecology.terrain('reindeer',x,y)||Terrain.reserve(x,y))throw Error('unwalkable ridge '+i+' '+j);
       if(!c.grovePaths.clear({kind:'reindeer',x,y},x,y))throw Error('tree crossing '+i);
       tested++
     }
   }
   return [counts,missing,tested]
 });
 assert.deepEqual(routes[1],[]);assert(routes[0][2]>420);
 const result=await ev(()=>{
   const {c,v,s,e,step,game}=review;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   c.frontier.permit=7;c.runSeed=32;c.peril.grace=600;c.roaming.settle();
   const q=Contracts.jobs[52],who=Villagers.spot(q);Object.assign(c.hero,{x:who.x-4,y:who.y+9});
   if(!Requests.accept(c,q))throw Error('accept reindeer');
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
   game.reset();game.camera(0);game.animals.update(0);
   const herd=c.marks.filter(d=>d.kind==='reindeer').length;
   const paint=v.paint,info=game.animals.herd;
   const silent=t=>v.uniforms.clock.value=t;
   v.paint=silent;
   const start=info().roles.map(r=>[r.a.x,r.a.y]);
   for(let i=0;i<177;i++)step(.23);
   const party=info().roles;
   check(party.length===3&&party.every(r=>r.ready)&&!info().trip.age,'assembly '+JSON.stringify(party.map(r=>[r.a.id,r.failed,r.ready])));
   check(party.every((r,i)=>r.a===c.roaming.animal(r.a.id)&&(i===0||r.a.id<10000&&Math.hypot(start[i][0]-r.a.x,start[i][1]-r.a.y)>3)),'real walkers');
   const path=info().lane,spot=a.sites.at(-1);
   const center=(x,y)=>{Object.assign(c.hero,{x,y});game.reset();
    c.phase=.048*c.dayLength;c.peril.grace=360;c.hintTime=0;Object.assign(s,{yaw:Math.atan2(b.x-x,y-b.y),pitch:-.06,stowed:true,down:1,spent:32,time:34});game.camera(0);game.animals.update(0)
   };
   const aim=(offset=0,extra=.0)=>{
    const u=game.animals.center(b).sub(e.position);u.x+=path.dx*offset;u.z+=path.dy*offset;
    s.yaw=Math.atan2(u.x,-u.z);s.pitch=Math.atan2(u.y,Math.hypot(u.x,u.z))+.026+extra;
   };
   const select=(side,d,off)=>side?center(path.x-path.dy*d*side+off*path.dx,path.y+path.dx*d*side+off*path.dy):center(spot.x,spot.y);
   select(-1,172,42);aim();game.camera(0);
   const calls=[],grove=MarshAudio.grove,frost=game.animals.onFrost;
   let puffs=0,pads=0,slip=0,worst=0,together=0,stopped=0,resume=false;
   game.animals.onFrost=(...args)=>{puffs++;frost(...args)};
   MarshAudio.grove=(name,...args)=>{if(name==='snowHoof')calls.push(args);grove(name,...args)};
   const old=new Map(),heel=new Map();
   for(let i=0;i<135;i++){
     aim(-.075,-.016);
     game.camera(0);
     if(i===10){
       game.act('KeyZ');
       for(let j=0;j<4;j++)game.act('wider')
     }
     v.paint=i>6&&i<47?paint:silent;
     step(.098);
     if(party.every(r=>r.a.state==='walk'))together++;
     if(info().trip.age>5&&b.state==='idle')stopped++;
     if(stopped&&b.state==='walk')resume=true;
     if(i===41){
       const elapsed=info().trip.age,x=b.x;
       c.paused=true;step(.42);c.paused=false;
       check(info().trip.age===elapsed&&x===b.x,'pause moved herd');
       Expedition.save(c);
       const copy=Frontier.create(Expedition.read().frontier);
       check(copy.active.ridge.age===elapsed&&copy.active.ridge.ids.length===3,'trip in save')
     }
     for(const {a:o} of party){
       const hist=old.get(o);
       if(hist&&Math.hypot(o.x-hist[0],o.y-hist[1])>2.22)throw Error('teleport');
       old.set(o,[o.x,o.y]);
       const d=game.animals.ridgeStag(o);
       if(!d?.rig?.userData?.slope)continue;
       let foot=0;
       d.rig.traverse(m=>{
         if(!m.name.startsWith('Split_hoof_'))return;
         const j=foot++,phase=(d.cycle+(j%2?.5:0)+(j>=2?.19:0))%1;
         if(phase>=.62||phase<.032||d.walk<.994||o.state!=='walk'){heel.delete(m);return}
         if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
         const box=m.geometry.boundingBox,pt=box.getCenter(d.at.clone());
         pt.y=box.min.y;pt.applyMatrix4(m.matrixWorld);
         worst=Math.max(worst,Math.abs(pt.y-c.slopeProbe.height(pt.x,pt.z)-.003));
         if(worst>.0055)throw Error('hoof '+JSON.stringify([i,j,m.name,phase,worst,o.id,o.x,o.y,o.state,d.k,d.rig.position.y,pt.y,c.slopeProbe.height(pt.x,pt.z),d.rig.rotation.y,party.map(o=>o.failed)]));
         const h=heel.get(m);
         if(h&&Math.hypot(h.x-pt.x,h.z-pt.z)>.016)slip++;
         heel.set(m,pt);pads++
       })
     }
   }
   const note=a.sighting;
   check(pads>177&&worst<.0055&&slip<pads*.13,'stance '+[pads,worst,slip]);
   check(puffs>4&&calls.length>15,'snow and breath '+[puffs,calls.length]);
   check(together>28&&stopped&&resume,'crossing and pause '+[together,stopped,resume]);
   check(a.fulfilled&&note?.followers>=1&&note.travel&&note.reply.includes('따라갔어요')&&note.fieldPlate,'record '+note?.reply);
   check(c.marks.filter(o=>o.kind==='reindeer').length===herd,'no new deer');
   review.crossing=[note.fieldPlate,c.wallet.gold+q.gold,note.followers];
   game.lower();Object.assign(c.hero,{x:who.x+5,y:who.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});c.hintTime=0;
   v.paint=paint;game.camera(0);step(.098);
   return [together,pads,worst,slip,puffs,calls.length,note.reply]
 });
 await key('e');await step(.098);await step(.86);
 assert(await ev(()=>review.c.book.contact?.name==='이든'&&review.v.printView?.getObjectByName('관찰 사진을 쥔 손')?.visible));
 await key('e');await step(.66);
 assert.deepEqual(await ev(()=>{
   const {c,crossing:[picture,money,following]}=review;
   Expedition.save(c);
   const f=Frontier.create(Expedition.read().frontier).log[0].survey.sighting;
   return [c.book.receipt?.key,c.wallet.gold===money,f.fieldPlate===picture,f.followers===following,
     review.v.gpu.getContext().getError(),localStorage.getItem('goldmarsh.expedition.v1')]
 }),[52,true,true,true,0,'2D preserved']);
 // Sample the posed sole over real ledges after the ordinary hand-in.
 const contacts=await ev(()=>{
   const {game,c,s}=review;
   const q=Contracts.jobs[52],a=c.marks.find(m=>m.kind==='reindeer'&&m.area===5&&!m.young);
   a.state='walk';a.activity='travel';
   let n=0,error=0;
   for(let i=1;i<=90;i++){
     c.runSeed=i;
     const lane=game.animals.winterTrail(Requests.plan(c,q));
     if(!lane)continue;
     const {turn,dx,dy}=lane;
     Object.assign(c.hero,{x:lane.x-dy*114+dx*34,y:lane.y+dx*114+dy*34});
     game.reset();s.yaw=Math.atan2(lane.x-c.hero.x,c.hero.y-lane.y);game.camera(0);
     for(let j=0;j<lane.length;j+=1.85){
       const k=turn*2.6*(1-Math.cos(.038*j));
       Object.assign(a,{x:lane.x+dx*j-dy*k,y:lane.y+dy*j+dx*k,vx:dx,vy:dy});
       game.animals.update(.12);
       const d=game.animals.ridgeStag(a);
       if(!d?.rig?.userData?.slope)continue;
       let foot=0;
       d.rig.traverse(m=>{
         if(!m.name.startsWith('Split_hoof_'))return;
         const j=foot++,phase=(d.cycle+(j%2?.5:0)+(j>=2?.19:0))%1;
         if(phase>=.62||phase<.032||d.walk<.994)return;
         if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
         const box=m.geometry.boundingBox,p=box.getCenter(d.at.clone());
         p.y=box.min.y;p.applyMatrix4(m.matrixWorld);
         error=Math.max(error,Math.abs(p.y-c.slopeProbe.height(p.x,p.z)-.003));n++
       })
     }
   }
   return [n,error]
 });
 assert(contacts[0]>10000&&contacts[1]<.0055,'ridge support '+contacts);
 console.log('별빛 설산 · 순록 무리, 보폭, 눈 위 발굽과 입김, 멈춤과 합류, 이든의 사진과 보상',routes,result,contacts)
}
