'use strict';
const assert=require('node:assert/strict');
// Start at a previously investigated stretch of the bank. The simulation
// chooses the tiger position, its alertness, approach, wind and cover.
module.exports=async function checkSignal({ev,key,page,step}){
 const open=async()=>{
    await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
    await key('Enter');if(await ev(()=>!!review.c.tutorial))await key('k');
    const started=await ev(()=>{
      const {v,s,c,game,step}=review;
      c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=1.08;
      const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q,book=Storyline.chapters;
      const steps=[...book.slice(0,7).flatMap(ch=>ch.steps),...book[7].steps.slice(0,2)];
      Object.assign(q,{chapter:7,index:2,guide:true,closed:false,read:steps.map(n=>n.id),
           traces:steps.filter(n=>n.clue).map(n=>n.id),relics:[...steps.filter(n=>n.relic).map(n=>n.relic),...Storyline.keepsakes],
           memories:['prologue',...steps.filter(n=>n.film).map(n=>n.film)],visits:[4,3,2],pin:null,last:null,
           room:[0,1,2,3,4],rifle:true,joinedHands:true,missedSleeve:true,pushedAway:true});
      for(const id of ['canteen','glass','scope','coat','aid']){const item=Gear.all.find(a=>a.id===id);if(item&&!Gear.rank(c,id))Gear.apply(c,item)}
      t.cat.bind();
      Object.assign(c.hero,{x:4044,y:-68,moving:false,stride:0});
      game.reset();
      Object.assign(s,{yaw:-2.294,pitch:-.032,time:29,spent:21,stowed:true,down:1});
      if(!s.crouch)game.act('KeyC');
      c.hintTime=0;game.camera(0);
      step(.16);
      const paint=v.paint;
      window.realWater=false;
      v.paint=(time,...a)=>window.realWater?paint(time,...a):v.uniforms.clock.value=time;
      window.calls=0;
      const play=MarshAudio.play;
      MarshAudio.play=(kind,...p)=>{if(kind==='whistledown')calls++;return play(kind,...p)};
      window.lookAtWater=()=>{
        const {e}=review,p=game.animals.center(q.beast);
        s.yaw=Math.atan2(p.x-e.position.x,e.position.z-p.z);
        s.pitch=Math.atan2(p.y-e.position.y,Math.hypot(p.x-e.position.x,p.z-e.position.z))
      };
      return [c.runSeed,c.tale.current.id,s.crouch,q.visits]
    });
    assert.deepEqual(started,[917,'hunt',true,[4,3,2]])
 };
 const read=()=>ev(()=>{
    const {s,c,ui}=review,q=c.tale.q,state=c.lastSignal.state(),n=state.noise;
    return {count:calls,sent:!!q.sentSignal,turn:!!q.sawItTurn,found:!!q.foundWhere,can:state.can,time:state.clock,
       playing:s.whistling,mode:q.beast.mode,health:c.frontier.health,heard:!!n?.heard,shot:s.shots,ammo:s.ammo,hud:ui.mode}
 });
 await open();
 await key('o');await step(.875);
 assert(!(await read()).playing,'arrival protection');
 await step(2.69);
 assert((await read()).can,'still and listening');
 await key('o');await step(.285);
 assert((await read()).playing);
 await page.keyboard.down('s');await step(.322);await page.keyboard.up('s');
 assert(!(await read()).playing,'move before first note');assert.equal((await read()).count,0);
 await step(2.972);
 const b=await ev(()=>review.ui.buttons.find(b=>b.id==='KeyO'));
 assert(b&&b.w>160&&b.h>38,'touch whistle');
 const tap=await ev(b=>{
    const r=document.querySelector('#field').getBoundingClientRect();
    return [r.x+(b.x+34)*r.width/960,r.y+(b.y+25)*r.height/540]
 },b);
 await page.touchscreen.tap(...tap);
 await step(.415);
 const hold=await read();assert(hold.playing,'held');
 await key('Escape');await step(1.121);
 const paused=await read();assert.equal(paused.hud,'menu');assert.equal(paused.time,hold.time);
 assert.equal(paused.count,0);
 await key('Escape');await step(.449);
 await key('o');await step(.017);
 const once=await read();assert.equal(once.count,1);assert(once.heard&&once.sent);
 await ev(()=>{
    review.s.yaw=.83;
    for(let n=0;n<35;n++)review.step(.061)
 });
 assert(!(await read()).turn,'must have seen the turn');
 await key('o');await step(.481);assert.equal((await read()).count,1,'cooldown');
 await ev(()=>{const {step,c}=review;for(let i=0;i<260&&c.frontier.health===100;i++)step(.068)});
 const stay=await read();assert(stay.health<100,'waiting is dangerous '+JSON.stringify(stay));assert(!stay.found);
 await page.reload();await open();
 const base=await read();
 const slip=await ev(()=>{
    const {game,ui,c,s,step}=review,q=c.tale.q,a=q.beast;
    const origin=[c.hero.x,c.hero.y];
    let highest=0,arrival,delayed,at,turn,found,hold=0,swim=0;
    s.yaw=-2.072;
    for(let i=-24;i<24*17;i++){
       if(i===39){
          const sig=c.lastSignal.state();
          if(!sig.can)throw Error('cannot signal '+JSON.stringify({
              time:c.now,active:ui.mode,tutorial:!!c.tutorial,paused:c.paused,grace:c.peril.grace,
              scatter:!!s.scatter,crouch:s.crouch,threat:!!c.threat,heroMoved:c.hero.moving,
              guided:c.tale.guided,still:c.tale.cat.listen?.still,safe:Threats.safe(c),ready:!!q.beast.alive,
              reload:s.reload,aim:s.aim,pressure:c.frontier.health,visit:!!c.peril.revive,mode:c.mode,reading:!!c.reading
          }));
          game.act('KeyO')
       }
       if(i===76){ui.move.x=.119145;ui.move.z=-.99288}
       if(i===263){ui.move.x=0;ui.move.z=0}
       if(i===273)game.act('KeyZ');
       if(i>=263)lookAtWater();
       window.realWater=i>=66&&i<76||i>337&&i<379;
       step(1/24);
       const n=c.lastSignal.state().noise;
       if(q.sawItTurn&&!turn)turn=i;
       if(q.foundWhere&&!found)found=i;
       if(!n)continue;
       if(n.x!==origin[0]||n.y!==origin[1])throw Error('sound moved');
       if(n.heard&&!delayed)delayed=i;
       if(n.water>.64)swim++;
       if(n.reached){
         if(!arrival){
           arrival=Math.hypot(n.x-a.x,n.y-a.y)/8;at=Math.hypot(n.x-c.hero.x,n.y-c.hero.y)/8
         }
         highest=Math.max(highest,n.dip||0);
         if(n.dip>.716)hold++
       }
    }
    Expedition.save(c);
    const save=Expedition.read().frontier.story;
    return {origin,highest,hold,arrival,at,turn,found,swim,delayed,saved:[save.sentSignal,save.sawItTurn,save.foundWhere]}
 });
 const end=await read();
 assert(slip.delayed>53&&slip.delayed<67&&slip.swim>100&&slip.turn&&slip.found>slip.turn+160,JSON.stringify(slip));
 assert(slip.highest>.88&&slip.hold>15&&slip.at>10&&slip.arrival<1.96,JSON.stringify(slip));
 assert.deepEqual(slip.saved,[true,true,true]);
 assert.equal(end.shot,base.shot);assert.equal(end.ammo,base.ammo);assert.equal(end.count,1);
 assert.equal(end.health,100);assert(!end.playing);
 const endShot=await ev(()=>{
    const {c,v,s}=review,t=c.tale,q=t.q;
    const result=[t.current.id,!!q.beast.alive,q.read.at(-1),c.frontier.permit,!!c.tale.q.closed,v.gpu.getContext().getError()];
    review.game.reset();
    return [...result,!c.lastSignal.state().noise,!s.whistling]
 });
 assert.deepEqual(endShot,['hunt',true,'lair',7,false,0,true,true]);
 await page.reload();
 const saved=await ev(()=>{const q=review.c.tale.q;return [q.sentSignal,q.sawItTurn,q.foundWhere,
  !!review.c.lastSignal.state()?.noise,localStorage.getItem('goldmarsh.expedition.v1')]});
 assert.deepEqual(saved,[true,true,true,false,'2D preserved']);
 await open();
 const arms=await ev(()=>{
    const {s,c,v,game,step}=review,q=c.tale.q;
    q.sawWagtails=true;
    const base=[s.ammo,c.hero.x,c.hero.y,s.yaw,s.pitch];
    window.realWater=true;step(.159);window.realWater=false;
    let birds=0,hands=0;
    for(let j=0;j<264;j++){
       step(1/24);
       const a=c.lastSignal.state().seats.watch;
       if(a?.group?.length===2)birds++;
       if(v.scene.getObjectByName('빈 옆자리까지')?.visible)hands++
    }
    const delta=[s.ammo,c.hero.x,c.hero.y,s.yaw,s.pitch].map((x,i)=>x-base[i]);
    Expedition.save(c);
    return [birds,hands,delta,!!q.sentSignal,!!q.emptyReach,Expedition.read().frontier.story.emptyReach]
 });
 assert(arms[0]>60&&arms[1]>28&&arms[1]<90);
 assert.deepEqual(arms.slice(2),[[0,0,0,0,0],false,true,true]);
 console.log('부들 위 할미새와 옆을 막는 손',arms);
 console.log('8장 · 이동 취소, 터치와 일시 정지, 보지 못한 귀, 자리를 지킬 때와 비킬 때, 수첩과 복원',slip);
};
