'use strict';
const assert=require('node:assert/strict');

// Let the live pair find each other. Keep the time of day, the hunter's
// position and the weather stable without posing either bird.
module.exports=async function checkCall({page,ev,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const sighting=await ev(()=>{
   const {v,c,s,e,game,step}=review,job=Contracts.jobs[0],w=Villagers.spot(job);
   c.runSeed=917;c.peril.grace=400;c.roaming.settle();
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.336,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;
   Object.assign(c.hero,{x:w.x+3,y:w.y+19});
   if(!Requests.accept(c,job))throw Error('accept');
   const watch=Requests.ongoing(c,job);
   for(const p of watch.sites){
     Object.assign(c.hero,{x:p.x-1,y:p.y+5});
     Requests.inspect(c,c.roaming.near(p.x,p.y,3,watch.target,true))
   }
   const lead=c.roaming.animal(watch.target);
   review.startObservation(lead);
   const face=(a,mix=0)=>{
     const at=game.animals.head(a).lerp(game.animals.head(lead),mix).sub(e.position);
     s.yaw=Math.atan2(at.x,-at.z);s.pitch=Math.atan2(at.y,Math.hypot(at.x,at.z));
     game.camera(0);game.target()
   };
   Object.assign(c.hero,{x:lead.x+49*Math.sin(.086),y:lead.y+49*Math.cos(.086)});
   game.reset();Object.assign(s,{stowed:true,down:1,time:21,spent:25,permit:0,crouch:true,creep:1});
   game.camera(0);game.animals.update(0);face(lead);
   const render=v.paint;
   const cheap=t=>v.uniforms.clock.value=t;
   const info=c.lastSignal.reeds.info;
   const air=()=>Object.assign(c.weather,{rain:0,cover:.144,wind:.27,wet:.17,pulse:0,fog:.057});
   let visitor;
   try{
     v.paint=cheap;
     for(let i=0;i<1040;i++){
       air();face(lead);step(.055);
       const f=game.animals.ducks();
       if(f.play&&!f.settled&&info().can)throw Error('interrupting a greeting');
       if(f.settled&&f.at>f.settled+4.08){visitor=f.visitor;break}
     }
   }finally{v.paint=render}
   if(!visitor)throw Error('no landing');
   face(visitor,.287);c.hintTime=0;
   const visible=v.covered;
   const settle=()=>{
     for(let i=0;i<49&&!info().can;i++){air();step(.07)}
     if(!info().can)throw Error('no invitation')
   };
   step(.12);v.paint=cheap;
   v.covered=()=>1;
   for(let i=0;i<22;i++)step(.062);
   if(info().can)throw Error('behind reeds');
   v.covered=visible;
   settle();
   game.act('KeyO');step(.264);
   if(!s.whistling)throw Error('hand');
   game.act('KeyZ');step(.196);game.act('KeyZ');
   if(s.whistling||info().at||c.tale.q.reedReply)throw Error('cancel before breath');
   settle();
   // A spooked bird may leave even after the hunter has blown.
   const duck=info().candidate,prev=duck.warning;
   game.act('KeyO');step(.68);
   if(!info().at)throw Error('no first note');
   try{
     duck.warning=1;c.lastSignal.tick(.044);
     if(s.whistling||info().bird||c.tale.q.reedReply)throw Error('reply after alarm')
   }finally{duck.warning=prev}
   c.lastSignal.reset();settle();
   const events=review.calls=[];
   for(const k of ['play','grove']){
     const old=MarshAudio[k];
     MarshAudio[k]=(...args)=>{
       if(['whistledown','henClose','drake'].includes(args[0]))events.push([args[0],info().clock,args[4]?.id]);
       return old(...args)
     }
   }
   review.callStep=dt=>{air();step(dt)};
   return [c.wallet.gold,c.tale.current.id,info().candidate.id,c.marks.filter(a=>a.kind==='duck').length]
 });
 const tap=await ev(()=>{
    const {ui}=review,b=ui.buttons.find(o=>o.id==='KeyO');
    const r=document.querySelector('#field').getBoundingClientRect();
    if(!b||b.w<160||b.h<38)throw Error('missing touch target during a binocular hint');
    return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540]
 });
 await page.touchscreen.tap(...tap);
 assert(await ev(()=>review.s.whistling),'touch invitation');
 await key('o');
 const outcome=await ev(()=>{
   const {v,s,c,game,callStep,calls}=review,info=c.lastSignal.reeds.info;
   if(!s.whistling)throw Error('key rejected');
   const bird=info().bird;
   let turn=0,gape=0,seen=false;
   for(let i=0;i<122;i++){
     callStep(1/30);
     const n=info(),rig=game.animals.ridgeStag(bird)?.rig;
     turn=Math.max(c.lastSignal.reeds.listening(bird),turn);
     gape=Math.max(gape,rig?.userData.headCall||0);
     if(c.tale.q.reedReply)seen=true;
     if(n.at&&n.clock-n.at<1.298&&seen)throw Error('memory before reply')
   }
   game.act('KeyO');callStep(.33);
   Expedition.save(c);
   return {turn,gape,seen,calls,hand:s.whistling,reply:info().reply?.line,
     values:[c.wallet.gold,c.tale.current.id,bird.id,c.marks.filter(a=>a.kind==='duck').length],
     memo:c.letters.pageFor(c.tale.q,0).join(' '),saved:Expedition.read().frontier.story.reedReply}
 });
 assert.deepEqual(outcome.values,sighting);
 assert(outcome.turn>.95&&outcome.gape>.79&&outcome.seen&&!outcome.hand&&outcome.saved&&outcome.memo.includes('오리'),JSON.stringify(outcome));
 const [note,call]=outcome.calls;
 assert(note[0]==='whistledown'&&call[2]===sighting[2]&&outcome.calls.length===2&&Math.abs(call[1]-note[1]-1.302)<.05);
 await page.reload();await key('Enter');await step(.24);
 assert(await ev(()=>review.c.tale.q.reedReply&&!review.s.whistling&&!review.c.tale.q.sentSignal));
 console.log('청둥오리의 답 · 만남과 은폐, 취소, 시선과 부리, 휘파람과 울음, 편지와 재접속',outcome.calls)
}
