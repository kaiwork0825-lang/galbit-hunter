'use strict';
const assert=require('node:assert/strict');

module.exports=async function cuff({ev,page,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 await ev(()=>{
   const {c,v,e,s,game,step}=review;
   c.frontier.permit=2;c.roaming.settle();c.peril.grace=520;
   const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
   Object.assign(q,{guide:true,chapter:2,index:2,read:['reed','meal','pages','first','boat','bank','reedbed','burr','mill','pack'],traces:['first','bank','pack']});
   const site=t.mark();
   Object.assign(c.hero,{x:site.x+2,y:site.y+16});game.reset();
   c.phase=c.dayLength*.34;c.sun=Daylight.path(.34);
   Object.assign(s,{yaw:Math.atan2(-2,16),pitch:-.282,time:26,spent:22,stowed:true,down:1});
   game.camera(0);step(.137);
   const play=MarshAudio.play;
   review.heard=[];
   MarshAudio.play=(cue,...args)=>{review.heard.push(cue);return play(cue,...args)};
   const paint=v.paint;
   window.inspectCuff=()=>{
     const m=c.tale.modal,f=c.backtrack.lace.inspect(),w=m?.behind,q=c.tale.q;
     return {id:c.tale.current.id,at:m?.at,active:!!f?.sew,done:!!m?.mendedCuff,saved:!!q.mendedCuff,
       before:[q.read.join(','),s.yaw,s.pitch,s.ammo,s.shots,c.hero.x,c.hero.y,c.frontier.health,c.frontier.supply,c.phase,c.day,c.frontier.permit],
       present:!!v.scene.getObjectByName('여섯 땀 · 산에 오르던 아침'),paused:!!c.paused,
       sewn:f?.sew?.now.count,buttons:m?.buttons.map(b=>b.i),sound:review.heard.filter(k=>k==='needleIn').length,
       winter:q.joinedHands,again:w?.winter,missed:!!m?.missedSleeve,own:w?.ownAt,lines:m?.lines,gl:v.gpu.getContext().getError()}
   };
   window.animateCuff=(seconds,hz=24)=>{
     let tip=0,touch=0,dips=0,behind=false,n=0,off=0,visible=0,maxVelocity=0,was=null,last=-1;
     const point=e.position.clone(),temp=point.clone(),up=point.clone();
     try{
       v.paint=t=>v.uniforms.clock.value=t;
       for(let at=0;at<seconds-.00001;at+=1/hz){
         step(Math.min(1/hz,seconds-at));
         const f=c.backtrack.lace.inspect();
         if(!f?.sew)continue;
         const b=f.sew.now;
         if(!Number.isFinite(e.position.y+e.fov+e.quaternion.w+b.progress))throw Error('bad camera');
         if(b.count<last||b.count>6)throw Error('lost stitch '+b.count);
         last=b.count;
         for(let k=0;k<6;k++)if(b.loops[k].visible!==(k<b.count)||b.cracks[k].visible===b.loops[k].visible)throw Error('patch mismatch '+k);
         if(b.count===6&&b.sewn.visible)visible++;
         if(b.lean===1&&!b.letGo){
           b.left.getWorldPosition(temp);
           b.arm.localToWorld(point.copy(b.fixed));touch=Math.max(touch,temp.distanceTo(point));
           b.arm.localToWorld(point.set(-.173,-5.257,3.297));point.project(e);
           if(Math.abs(point.x)>.54||Math.abs(point.y)>.42)off++;
           if(!b.away){
             b.right.getWorldPosition(temp);
             b.needle.localToWorld(up.set(1.826,0,0));tip=Math.max(tip,up.distanceTo(temp));
             const down=b.needle.position.z<3.08;
             if(down&&!behind)dips++;
             behind=down;
             if(was)maxVelocity=Math.max(maxVelocity,up.distanceTo(was)*hz);
             was=up.clone();n++
           }
         }
       }
     }finally{v.paint=paint}
     step(.02);
     return {n,dips,touch,tip,off,visible,maxVelocity}
   }
 });
 const state=()=>ev(()=>inspectCuff());
 const run=(dt=.091,hz)=>ev(([dt,hz])=>animateCuff(dt,hz),[dt,hz]);
 const hit=async(k,dt,hz)=>{await key(k);return run(dt,hz)};
 const tap=async(i,dt,hz)=>{
   const pos=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(k=>i===k.i),r=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.y<0||b.x<0||b.x+b.w>960||b.y+b.h>540)throw Error('invalid button '+i);
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(...pos);return run(dt,hz)
 };
 await hit('e',.57);await hit('e',1.67);
 const begin=await state();
 assert(begin.buttons.includes(56)&&begin.at===1,JSON.stringify(begin));
 await hit('f',.363);await hit('e',3.96);
 assert.equal((await state()).sewn,0);
 await hit('e',1.218);await hit('e',1.616);
 assert.equal((await state()).sewn,2);
 await hit('Escape');const cancelled=await state();
 assert(!cancelled.done&&!cancelled.active&&!cancelled.present&&!cancelled.paused&&!cancelled.saved&&cancelled.at===1);
 assert.deepEqual(cancelled.before,begin.before);
 for(const hz of [18,60]){
    const use=(i,k,t)=>hz===18?hit(k,t,hz):tap(i,t,hz);
    const fire=t=>use(59,'e',t);
    await use(56,'f',4.593);
    const base=(await state()).sound;
    for(let i=1;i<=3;i++){
       const a=await fire(i===3?3.328:2.651),s=await state();
       assert(s.active&&s.sewn===2*i&&s.done===(hz===60)&&!s.saved&&!s.gl&&s.buttons.includes(59)&&s.sound-base===2*i,JSON.stringify(s));
       assert(a.n>hz*2&&a.tip<1e-6&&a.touch<1e-6&&a.dips===2&&!a.off&&a.maxVelocity<3.2,JSON.stringify(a));
       if(i===3)assert(a.visible>hz*.71)
    }
    await fire(6.471);
    await use(59,'e',.37);
    const end=await state();
    assert(end.done&&!end.active&&!end.saved&&!end.present&&!end.paused&&end.at===1&&!end.gl,JSON.stringify(end));
    assert.deepEqual(end.before,begin.before);
    console.log('여섯 땀 · 두 손과 바늘의 접점',hz,end.sound-base,end.id)
 }
 await hit('e',.32);
 assert.deepEqual(await ev(()=>{
    const {c}=review;
    Expedition.save(c);
    const record=Expedition.read().frontier.story;
    return [c.tale.current.id,record.mendedCuff,!!record.joinedHands,record.read.filter(k=>k==='den').length]
 }),['name',true,false,1]);
 // Move to the night with only the seam recorded. Walking in the snow
 // with Doyun is an independent way to recognize his sleeve.
 await ev(()=>{
   const {c,game,s}=review;
   c.frontier.story=Expedition.read().frontier.story;
   c.frontier.permit=6;c.roaming.settle();
   const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
   if(!q.mendedCuff||q.joinedHands)throw Error('cuff was not restored');
   const overlap={x:3969.13,y:-886.87,name:'되짚을 길',radius:65};
   Object.assign(q,{chapter:6,index:3,read:[...Storyline.chapters.slice(0,6).flatMap(a=>a.steps.map(n=>n.id)),'ridge','post','charcoal'],
      lake:1,smallPaw:'lakeA',rifle:true,guide:true,closed:false,room:[0,1,2,3,4],
      overlap,boots:[{x:overlap.x,y:overlap.y,dx:9.91,dy:9.91,over:true}],shadow:{x:overlap.x,y:overlap.y,at:0,t:28.14,sound:3.6},heard:true});
   const spot=t.mark();Object.assign(c.hero,{x:spot.x+2,y:spot.y+16,moving:false,stride:0});game.reset();
   Object.assign(s,{yaw:Math.atan2(-2,16),pitch:-.267,time:29,spent:21,stowed:true,down:1});
   game.camera(0)
 });
 await run(.2);await hit('e',.771);await hit('2',.874);
 const question=await state();
 assert(question.buttons.includes(84)&&question.saved&&!question.winter,JSON.stringify(question));
 await ev(()=>{delete review.c.tale.q.mendedCuff});
 await hit('q',.44);assert.equal((await state()).again,false);
 await hit('Escape');await ev(()=>{review.c.tale.q.mendedCuff=true});
 await hit('q',1.548);await hit('ArrowLeft',1.438);await hit('e',4.728);
 const held=await state();
 assert(held.again&&held.own>0&&held.buttons.includes(88),JSON.stringify(held));
 await tap(88,8.1);
 const echo=await state();
 assert(echo.missed&&echo.lines[0].includes('여섯 땀')&&!echo.winter,JSON.stringify(echo));
 await hit('e',.621);await hit('e',.25);await hit('e',.178);
 const result=await ev(()=>{
   const {c,v}=review;Expedition.save(c);
   const q=Expedition.read().frontier.story;
   return [q.mendedCuff,q.missedSleeve,q.pushedAway,!!q.joinedHands,q.chapter,c.frontier.permit,
     localStorage.getItem('goldmarsh.expedition.v1'),v.gpu.getContext().getError()]
 });
 assert.deepEqual(result,[true,true,true,false,7,7,'2D preserved',0]);
 console.log('솔바람 숲의 소매가 단풍령을 거쳐 여덟째 장까지',result)
}
