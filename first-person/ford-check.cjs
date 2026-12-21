const assert=require('node:assert/strict');
module.exports=async function ford({ev,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 const sample=await ev(()=>{
   const {c,game}=review,q=Contracts.jobs[70];
   c.frontier.permit=7;c.roaming.settle();
   const safe=(a,x,y)=>Districts.index(x,y)===7&&Ecology.terrain('croc',x,y);
   let cuts=0,slabs=0;
   for(let seed=1;seed<=660;seed++){
      c.runSeed=seed;const job=Requests.plan(c,q),p=game.animals.fordSite(job);
      if(!p||p.ends!==2||!game.animals.swimRoute(job.home,p,safe))throw Error('no lane '+seed);
      slabs+=p.stones.length;
      for(let j=0;j<=16;j++){
        const r=p.start+(p.end-p.start)*j/16;
        const x=p.x+p.dx*r,z=p.z+p.dz*r;
        if(!safe(null,8*x,8*z)||!Marsh.wet(8*x,8*z)||p.stones.some(s=>Math.hypot(s.x-x,s.z-z)<1.39))throw Error('blocked '+seed);
        cuts++
      }
   }
   return [slabs,cuts]
 });
 assert.equal(sample[1],11220);
 const result=await ev(()=>{
   const {c,game,v,step,e,s}=review;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   const seed=917;
   c.runSeed=seed;c.frontier.permit=7;c.peril.grace=653;c.roaming.settle();
   const job=Contracts.jobs[70],who=Villagers.spot(job);
   Object.assign(c.hero,{x:who.x-4,y:who.y+9});
   if(!Requests.accept(c,job))throw Error('선화 의뢰');
   const row=Requests.ongoing(c);
   c.phase=.482*c.dayLength;c.frontier.profile.glass=1;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.544,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;c.peril.grace=515;
   const actor=c.roaming.animal(row.target);
   const point=row.sites.at(-1);
   check(!Requests.confirm(row)&&row.sites.length===2&&actor.id===10070&&Requests.locked(c,actor),"missing survey limits");
   for(const p of row.sites){
     Object.assign(c.hero,{x:p.x-1,y:p.y+5});
     Requests.inspect(c,c.roaming.near(p.x,p.y,3,row.target,true))
   }
   Object.assign(c.hero,{x:point.x,y:point.y});game.reset();
   Object.assign(s,{time:25,spent:31,down:1,stowed:true,crouch:false,pitch:-.047,yaw:Math.atan2(actor.x-point.x,point.y-actor.y)});
   game.camera(0);game.animals.update(0);c.hintTime=0;

   const ford=game.animals.ford,site=ford().site;
   c.phase=.494*c.dayLength;
   for(const p of site.stones){
      check(c.slopeProbe.floorY(p.x,p.z)===p.level,'submerged rock');
   }
   const paint=v.paint,skip=t=>v.uniforms.clock.value=t;
   const groove=MarshAudio.grove,shots=[];
   MarshAudio.grove=(k,...args)=>{if(k==='fordBreath')shots.push(args);groove(k,...args)};
   let first,lo=Infinity,hi=0,rings=0,lost=false;
   for(let k=-20;k<=286;k++){
     const r=ford().trip,t=k/20;
     const u=game.animals.center(actor).sub(e.position);
     s.yaw=Math.atan2(u.x,-u.z);s.pitch=Math.atan2(u.y,Math.hypot(u.x,u.z));
     if(k===56){game.act('KeyZ');game.act('wider')}
     if(k===74)s.yaw-=.285;
     if(k===76)lost=!row.watch&&!row.fulfilled;
     if([85,96,105,119].includes(k))game.act('closer');
     const x=actor.x,y=actor.y;
     v.paint=(k>67&&k<131&&k%8===0)||(k>143&&k<179&&k%3===0)?paint:skip;
     step(.05);
     check(Math.hypot(x-actor.x,y-actor.y)<.64,'teleport');
     if(r&&t>4&&t<10){
       const h=game.animals.center(actor).y;
       lo=Math.min(lo,h);hi=Math.max(hi,h);
       if(v.uniforms.fordNose.value.w>.3)rings++;
     }
     if(!first&&row.fulfilled)first=[t,row.sighting.ford,!!row.sighting.fieldPlate];
   }
   v.paint=paint;MarshAudio.grove=groove;
   const note=row.sighting;
   check(lost&&first?.[0]>5.56&&!first[1],'sight line reset '+[first,lost]);
   check(note?.ford&&note?.fieldPlate&&note.reply.includes('징검돌'),'no print '+[note?.reply,note?.obscured,first]);
   check(hi-lo>.1&&rings>14&&shots.length===1,'breath '+[lo,hi,rings,shots.length]);
   Expedition.save(c);
   check(Expedition.read().frontier.active.sighting.ford,'lost survey');
   review.receipt=[site.x,site.z,c.wallet.gold+job.gold,note.fieldPlate,point.x,point.y];
   game.lower();Object.assign(c.hero,{x:who.x+5,y:who.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});c.hintTime=0;
   game.camera(0);step(.09);
   return [first,lo,hi,rings,note.reply]
 });
 console.log('징검다리, 악어의 콧등과 물결, 2초 관찰과 기다린 사진',sample,result);
 await key('e');await step(.106);await step(.88);
 assert(await ev(()=>review.c.book.contact?.name==='선화'&&review.v.printView?.getObjectByName('관찰 사진을 쥔 손')?.visible));
 await key('e');await step(.725);
 const archive=await ev(()=>{
    const {c,game,v,receipt:[x,z,gold,plate,u,w]}=review,q=Contracts.jobs[70];
    const entry=c.frontier.log.find(o=>o.id===q.id);
    if(!entry||entry.survey.sighting?.fieldPlate!==plate||c.wallet.gold!==gold||Requests.claim(c,q))throw Error('report or reward');
    Object.assign(c.hero,{x:u,y:w});game.reset();game.camera(0);game.animals.update(.073);
    const replay=game.animals.ford();
    Expedition.save(c);
    return [x===replay.site?.x,z===replay.site?.z,replay.ticket==null,
      replay.ford?.userData.marked,Expedition.read().frontier.log.find(o=>o.id===q.id).survey.sighting.ford,
      localStorage.getItem('goldmarsh.expedition.v1'),v.gpu.getContext().getError()]
 });
 assert.deepEqual(archive,[true,true,true,true,true,'2D preserved',0]);
 console.log('선화에게 보고, 보상 한 번, 재방문한 징검다리의 표식과 저장',archive)
}
