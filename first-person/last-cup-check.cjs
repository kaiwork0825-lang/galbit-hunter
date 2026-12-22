const assert=require('node:assert/strict');
module.exports=async function postscript({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 // An unfinished hunt has no cup even if the hunter stands on the mark.
 assert(await ev(()=>{
   const {v,s,c,game,step}=review;
   Object.assign(c.hero,{x:c.camp.x,y:c.camp.y+17});game.reset();
   Object.assign(s,{yaw:.634,pitch:-.451});step(.19);
   return !s.near?.includes('빈 잔')&&!v.scene.getObjectByName('기다리는 잔')
 }));
 await ev(()=>{
   const {c,s,step,v,game}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=300;c.roaming.settle();
   const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
   Object.assign(q,{chapter:7,index:3,guide:true,rifle:true,
     read:Storyline.chapters.flatMap(ch=>ch.steps).slice(0,-1).map(a=>a.id),
     marks:[],visits:[3,4,2],pin:null,joinedHands:true,missedSleeve:true,pushedAway:true,
     fallen:{x:3538,y:333,id:25319,kind:'tiger',coat:'halfear',scale:1.08,face:-1,state:'idle',fall:1,altitude:0,name:'반달귀'}});
   t.cat.bind();
   Object.assign(c.hero,{x:3541,y:353});game.reset();
   Object.assign(s,{down:1,stowed:true,time:21,permit:7});
   step(.19);
   review.score=()=>[c.frontier.days,c.frontier.vouchers,c.frontier.supply.wood,c.frontier.supply.bandage,
     q.memories.filter(x=>x==='ending').length,q.read.length,c.hero.x,c.hero.y];
   review.find=n=>v.scene.getObjectByName(n);
   review.music=[];
   const play=MarshAudio.play;
   MarshAudio.play=(k,...args)=>{review.music.push(k);return play(k,...args)}
 });
 const baseline=await ev(()=>review.score());
 await key('e');await step(.27);assert(await ev(()=>review.c.tale.modal.film==='ending'));
 await key('Enter');await step(.34);
 const home=await ev(()=>{
   const {score,c,v,s,find}=review;
   const tin=find('기다리는 잔'),a=find('도윤의 소맷단에서 풀린 실');
   return [score(),c.lastCup.byTin,s.near,tin?.parent.visible,!!a?.visible,
      find('초록 실 한 올')?.rotation.z,v.gpu.getContext().getError()]
 });
 assert.equal(home[0][0],baseline[0]+1);assert.equal(home[0][1],baseline[1]+2);assert.equal(home[0][4],1);
 assert(home[1]&&home[2].includes('빈 잔')&&home[3]&&home[4]&&!home[6],JSON.stringify(home));
 await step(.35);assert.notEqual(home[5],await ev(()=>review.find('초록 실 한 올').rotation.z));
 const tap=async i=>{
   const pos=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i),r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(...pos)
 };
 const capture=dt=>ev(dt=>{
   const {c,v,step,find}=review;step(dt);
   const m=c.tale.modal;
   return [m?.time,m?.air,m?.tipped,m?.tin,find('두 잔의 김')?.count,
     !!find('황금 습지 · 두 사람의 저녁'),v.gpu.getContext().getError()]
 },dt);
 const done=async()=>{
    assert.deepEqual(await ev(()=>review.score()),home[0],'duplicate reward or position drift');
    assert(await ev(()=>!review.c.tale.modal&&!review.c.paused&&!review.find('황금 습지 · 두 사람의 저녁')&&
      !review.find('두 잔의 김')&&review.v.gpu.getContext().getError()===0));
    assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'))
 };
 await key('e');const a=await capture(5.56),b=await capture(3.5);
 assert.equal(a[0],4.911);assert.equal(b[0],a[0]);assert(b[1]>a[1]+3.49&&a[3]&&a[4]===14&&b[5]&&!b[6],JSON.stringify([a,b]));
 await tap(2);const laugh=await capture(8.81);
 assert(laugh[2]&&laugh[0]>13.7&&laugh[4]===14&&!laugh[6],JSON.stringify(laugh));
 await step(1.92);await done();
 assert.deepEqual(await ev(()=>review.music.filter(k=>['friendLaugh','ownLaugh','whistleup','whistledown','finishPour'].includes(k))),
    ['friendLaugh','ownLaugh','finishPour']);
 assert(await ev(()=>review.c.lastCup.lastThought.includes('웃는 소리')));
 for(const button of ['Escape','Enter','tap']){
   await key('e');await step(4.77);await key('e');const early=await capture(7.62);
   assert(early[2]&&early[0]>12.23,JSON.stringify(early));
   if(button==='tap')await tap(1);else await key(button);
   await step(.25);await done();assert.equal(await ev(()=>review.music.at(-1)),'finishPour')
 }
 // Turning aside restores the ordinary camp controls without teleporting.
 await ev(()=>{review.s.pitch=0;review.step(.26)});
 assert(await ev(()=>!review.s.near.includes('빈 잔')&&!review.c.lastCup.byTin));
 await ev(()=>{const {c,s,step}=review;s.yaw=-1.348;step(.16);c.tale.preview('ending');step(.35)});
 await key('Escape');await step(.18);await done();
 assert(await ev(()=>Math.abs(review.s.yaw+1.348)<.0001&&!review.c.lastCup.byTin));
 // Finishing an older save shows the same scene without the borrowed thread.
 const old=await ev(()=>{
    const {c,s,step,game,find}=review;
    delete c.tale.q.missedSleeve;
    Object.assign(c.hero,{x:c.camp.x+1.237*8,y:c.camp.y+19});game.reset();
    Object.assign(s,{yaw:0,pitch:-.475});step(.19);
    return [s.near,find('도윤의 소맷단에서 풀린 실').visible,c.lastCup.byTin]
 });
 assert(old[0].includes('빈 잔')&&!old[1]&&!old[2],JSON.stringify(old));
 console.log('본부의 빈 잔 · 소매의 실, 손길을 기다리는 잔, 두 사람의 웃음, 중도 복귀, 옛 기록과 보상 유지',home.slice(1,5))
}
