const assert=require('node:assert/strict');
module.exports=async function honey({ev,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 const sites=await ev(()=>{
   const {c,v,game,isBlocked}=review,{height}=c.slopeProbe;
   c.frontier.permit=7;c.runSeed=249;c.roaming.settle();
   const q=Contracts.jobs[63];
   let n=0;
   for(let i=1;i<=520;i++){
     c.runSeed=i;
     const row=Requests.plan(c,q),p=game.animals.hiveSite(row);
     if(!p)throw Error('missing hive '+i);
     const {dx,dz,x,z}=p;
     for(let j=-4;j<=4;j++){
       const t=.2985*j,u=x+dz*t-dx*1.74,w=z-dx*t-dz*1.74;
       if(Math.abs(height(u,w)-p.y)>.272||!Ecology.terrain('bear',u*8,w*8)||
           Terrain.reserve(u*8,w*8)||isBlocked(u,w,.31))throw Error('invalid fence '+i);
     }
     for(let j=0;j<=12;j++){
       const u=x+(p.gate.x/8-x)*j/12,w=z+(p.gate.y/8-z)*j/12;
       if(isBlocked(u,w,.32)||Districts.index(8*u,8*w)!==6||!Ecology.terrain('bear',u*8,w*8))throw Error('route '+i+' '+j);
       n++
     }
   }
   return n
 });
 assert.equal(sites,6760);
 const test=await ev(()=>{
   const {c,s,v,game,e,step}=review;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   c.frontier.permit=7;c.runSeed=249;c.peril.grace=600;c.roaming.settle();
   const q=Contracts.jobs[63],who=Villagers.spot(q);Object.assign(c.hero,{x:who.x-4,y:who.y+9});
   if(!Requests.accept(c,q))throw Error('accept bear');
   const a=Requests.ongoing(c);
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.827,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;c.frontier.profile.glass=1;
   const b=c.roaming.animal(a.target);
   game.reset();game.camera(0);game.animals.update(0);
   const stat=game.animals.honey;
   check(!stat().trip&&a.sites.length===2&&b.id===10063&&!a.fulfilled,'old objectives');
   let i=0;
   for(const p of a.sites){
     Object.assign(c.hero,{x:p.x-1,y:p.y+5});
     Requests.inspect(c,c.roaming.near(p.x,p.y,3,a.target,true));
     if(!i++&&Requests.confirm(a))throw Error('one sign insufficient')
   }
   review.startObservation(b);
   const point=a.sites.at(-1);
   // Look past the reeds from the open southwestern verge. The last sign
   // itself is low enough to hide the whole landing board in tall grass.
   const edge=game.animals.hiveSite(a);
   Object.assign(c.hero,{x:(edge.x-6.56)*8,y:(edge.z+3.7)*8});game.reset();game.camera(0);game.animals.update(0);
   c.phase=.827*c.dayLength;c.peril.grace=659;c.hintTime=0;
   Object.assign(s,{stowed:true,down:1,time:15,spent:34,pitch:-.05,yaw:Math.atan2(b.x-point.x,point.y-b.y)});
   game.camera(0);game.animals.update(0);
   const hive=stat().box,site=stat().site;
   const direction=()=>{
     const u=game.animals.center(b).sub(e.position);
     u.x+=site.dx*.5;u.z+=site.dz*.5;
     s.yaw=Math.atan2(u.x,-u.z);s.pitch=Math.atan2(u.y,Math.hypot(u.x,u.z));
     game.camera(0)
   };
   const render=v.paint,skip=t=>v.uniforms.clock.value=t;
   const calls=[],grove=MarshAudio.grove;
   MarshAudio.grove=(id,...args)=>{calls.push(id);grove(id,...args)};
   let old={x:b.x,y:b.y},pads=0,max=0,reach=0,tips=0,contacts=0,wake=0;
   for(let j=0;j<163;j++){
     direction();
     const t=stat().trip?.sniff,inbound=stat().trip?.legs&&t===null;
     if(j===11){game.act('KeyZ');game.act('wider');game.act('wider')}
     v.paint=inbound&&j%3===0||t>2.166&&t<3.43?render:skip;
     step(.095);
     const hand=game.animals.ridgeStag(b)?.hive;
     check(Math.hypot(b.x-old.x,b.y-old.y)<1.673,'teleport');
     old={x:b.x,y:b.y};
     if(hand?.ledge){
       const p=hive.root.worldToLocal(hand.leg.paw.localToWorld(e.position.clone().set(0,-1,6)));
       max=Math.max(max,Math.abs(p.y-.447));reach=Math.max(reach,site.apron-p.z);pads++;
       check(Math.abs(p.x)<.52&&p.z<site.apron-.193&&p.z>site.apron-.35,'toe '+p.toArray());
       if(hand.stroke>.88&&!contacts)tips++;
       contacts=Number(hand.stroke>.88)
     }
     wake=Math.max(wake,hive.bees.filter(o=>o.visible).length);
     if(hand?.time>5.95)break
   }
   const note=a.sighting;
   check(note?.fieldPlate&&note.honey&&note.incoming==='북쪽'&&note.travel==='남쪽','incorrect report '+JSON.stringify([note?.reply,note?.incoming,note?.travel,b.state,pads,stat().trip?.sniff]));
   check(pads>=9&&max<.006&&reach>.316&&tips>=2&&wake>8,'landing board '+[pads,max,reach,tips,wake]);
   for(const cue of ['combTap','hiveBuzz','huffHoney'])check(calls.includes(cue),'missing sound '+cue);
   Expedition.save(c);
   const save=Frontier.create(Expedition.read().frontier);
   check(save.active.sighting.fieldPlate===note.fieldPlate,'lost print');
   review.receipt=[site.x,site.z,c.wallet.gold+q.gold,note.fieldPlate,point.x,point.y];
   game.lower();Object.assign(c.hero,{x:who.x+5,y:who.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});c.hintTime=0;
   game.camera(0);v.paint=render;step(.09);
   return [pads,max,reach,tips,wake,note.reply]
 });
 console.log('종달의 꿀벌 · 접근 방향과 앞발, 밀랍, 꿀벌 날개, 520곳의 울타리',sites,test);
 await key('e');await step(.097);await step(.84);
 assert(await ev(()=>review.c.book.contact?.name==='종달'&&review.v.printView?.getObjectByName('관찰 사진을 쥔 손')?.visible));
 await key('e');await step(.68);
 const archived=await ev(()=>{
   const {c,game,v,receipt:[x,z,gold,plate,u,w]}=review,q=Contracts.jobs[63];
   const entry=c.frontier.log.find(o=>o.id===q.id);
   if(!entry||plate!==entry.survey.sighting?.fieldPlate||c.wallet.gold!==gold||Requests.claim(c,q))throw Error('report or reward');
   Object.assign(c.hero,{x:u,y:w});game.reset();game.camera(0);game.animals.update(.07);
   const replay=game.animals.honey();
   const wall=replay.box?.solids.at(-1);
   if(!wall||!review.isBlocked(wall.x,wall.z,.23))throw Error('missing fence');
   Expedition.save(c);
   return [replay.box.solids.length,x===replay.site?.x,z===replay.site?.z,
     replay.ticket==null,Expedition.read().frontier.log.find(o=>o.id===q.id).survey.sighting.incoming,
     localStorage.getItem('goldmarsh.expedition.v1'),v.gpu.getContext().getError()]
 });
 assert.deepEqual(archived,[13,true,true,true,'북쪽','2D preserved',0]);
 console.log('종달에게 사진 전달, 보상 한 번, 같은 자리의 새 울타리와 저장',archived)
}
