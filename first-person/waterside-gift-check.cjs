const assert=require('node:assert/strict');
// Real two-stage observation and rendered watercolour, followed by the
// east-shore detour. Check the transfer in the perch's local units.
module.exports=async({page,ev,key,step})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 await ev(()=>{
    const r=review,{c,s,v,game}=r;
    c.runSeed=917;c.peril.grace=390;c.frontier.permit=4;c.roaming.settle();
    const t=c.tale=Tale.create(c,c.tale.events,false);
    Object.assign(t.q,{chapter:4,index:2,guide:true,lake:1,
      read:Storyline.chapters.slice(0,5).flatMap(a=>a.steps.map(n=>n.id)).slice(0,-4),
      traces:['north','south'],memories:['prologue','falls','lakeA']});
    const p=t.mark();Object.assign(c.hero,{x:p.x+4,y:p.y+17});
    game.reset();Object.assign(s,{stowed:true,down:1});
    const paint=v.paint,raw=MarshAudio.habitat;
    v.paint=(h,...args)=>{
      const m=t.modal;
      if(r.frame||m?.film==='lakeB'&&!m.step&&m.time>=2.288&&m.time<=2.511)return paint(h,...args);
      v.uniforms.clock.value=h
    };
    r.notes=[];
    MarshAudio.habitat=function(kind,x,z){
      const m=t.modal;
      if(m?.perch!=null||m?.step===2){
        const h=-v.eye.rotation.y;
        const dx=x-c.hero.x/8,dz=z-c.hero.y/8;
        r.notes.push([kind,Math.sign(dx*Math.cos(h)+dz*Math.sin(h)),m.perch!=null])
      }
      return raw.apply(this,arguments)
    };
    r.fast=(time,fps=24)=>{for(let n=0;n<time-1e-6;n+=1/fps)r.step(Math.min(1/fps,time-n))};
    r.touchState=()=>[c.hero.x,c.hero.y,c.frontier.permit,t.q.lake,s.ammo,s.shots,s.yaw,s.pitch,JSON.stringify(c.meals.stock)];
    r.fast(.16);
 });
 const fast=n=>ev(n=>review.fast(n),n);
 const tap=async i=>{
   const xy=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     if(!b)throw Error('missing button '+i);
     const r=document.getElementById('game').getBoundingClientRect();
     return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540]
   },i);
   await page.touchscreen.tap(...xy);await fast(.155)
 };
 const press=async(k,n=.106)=>{await key(k);await fast(n)};
 const unchanged=await ev(()=>review.touchState());
 async function finishStudy(toes=3){
   await press('f');
   assert(await ev(()=>{const m=review.c.tale.modal;return m.film==='lakeB'&&m.step===0&&m.perch==null}));
   await press('e',4.12);await press('e',5.226);
   const row=await ev(()=>{const m=review.c.tale.modal;return [m.step,m.sketch?.length,m.observation.toes,m.buttons.map(b=>b.i)]});
   assert(row[0]===2&&row[2]===toes&&row[3].includes(46),'study '+JSON.stringify(row));
   return row
 }
 await press('e');
 const first=await finishStudy();assert.equal(first[1],7200);
 const mark=await ev(()=>review.c.tale.modal.sketch);
 await tap(46);await fast(4.74);await press('Escape');
 assert(await ev(page=>{const {c}=review,m=c.tale.modal;return !c.paused&&m.step===2&&m.perch==null&&!m.sharedFish&&!c.tale.q.sawGift&&m.sketch===page},mark));
 await press('Escape');
 assert(await ev(()=>!review.c.tale.modal&&!review.c.paused&&review.c.tale.current.id==='south'));
 assert.deepEqual(await ev(()=>review.touchState()),unchanged);
 await press('e');await finishStudy();
 const actual=await ev(()=>review.c.tale.modal.sketch);
 await ev(()=>review.notes.splice(0));
 await press('f');
 const inspect=async fps=>ev(fps=>{
    const {c,step,v}=review,t=c.tale,m=t.modal;
    let count=0,gap=0,lo=1,contacts=0,swallowed=false,shared=false,legs=true;
    for(let i=0;i<Math.ceil(11.79*fps);i++){
       review.frame=fps===24&&i===Math.ceil(6.311*fps);
       step(1/fps);review.frame=false;
       const b=m.kingfishers;
       if(!b||b.t<3.71)continue;
       if(b.node.getObjectsByProperty('name','은빛 피라미').length!==1)throw Error('duplicated prey');
       if(b.handoff>0&&b.handoff<1){
         gap=Math.max(b.gap,gap);
         if(!b.fish.visible||b.swallowed>0||!b.cock.feet.visible||!b.hen.feet.visible)throw Error('fish vanished');
         contacts++
       }
       if(b.t>=4){
         for(const bird of [b.cock,b.hen]){
           const local=bird.body.position.y;
           if(Math.abs(local)>.0001||!bird.feet.visible)legs=false
         }
       }
       if(b.t>6.83&&b.t<7.3&&b.fish.visible&&b.handoff===1)shared=true;
       if(b.t>8.311&&!b.fish.visible&&b.swallowed===1)swallowed=true;
       if(b.t>6.27&&b.t<6.59){
          const bPos=b.fish.getWorldPosition(b.cup.clone()).project(v.eye);
          lo=Math.min(lo,1-Math.max(Math.abs(bPos.x),Math.abs(bPos.y)))
       }
       count++
    }
    return {count,gap,contacts,swallowed,shared,legs,lo,recorded:m.sharedFish,committed:t.q.sawGift===true}
 },fps);
 const tests=[];
 for(const rate of [24,13,60]){
   const report=await inspect(rate);tests.push(report);
   assert(report.gap<.09&&report.lo>.71&&report.recorded&&!report.committed&&report.contacts>=3&&report.shared&&report.swallowed&&report.legs,JSON.stringify(report));
   if(rate===24){await tap(5);await tap(46)}
   else if(rate===13){await press('e');await press('f')}
 }
 const sounds=await ev(()=>review.notes.filter(a=>a[2]));
 assert(sounds.filter(a=>a[0]==='riffle'&&a[1]===-1).length===3);
 assert(sounds.filter(a=>a[0]==='riverAnswer'&&a[1]===1).length>=6);
 await fast(1.15);
 assert(await ev(mark=>{const r=review,m=r.c.tale.modal;return m.step===2&&m.sketch===mark&&m.perch==null&&!m.kingfishers.node.visible},actual));
 assert.deepEqual(await ev(()=>review.touchState()),unchanged);
 await tap(1);await fast(.24);
 const ok=await ev(mark=>{
    const {c,v}=review,t=c.tale;
    const prior=Expedition.read().frontier.story;
    return [t.current.id,t.q.sawGift,prior.sawGift,prior.studies.lakeB===mark,
      prior.read.filter(n=>n==='south').length,!!v.scene.getObjectByName('버드나무에 앉은 한 쌍'),localStorage.getItem('goldmarsh.expedition.v1')]
 },actual);
 assert.deepEqual(ok,['smallTracks',true,true,true,1,false,'2D preserved']);
 await ev(()=>review.followEvidence('smallTracks'));
 await ev(()=>{const t=review.c.tale;delete t.q.sawGift;t.preview('lakeB')});await fast(.18);
 await finishStudy();await press('f',13.19);await press('e');
 assert(await ev(()=>{const t=review.c.tale;return !t.modal&&!t.q.sawGift&&t.current.id==='compare'}));
 await ev(()=>{const t=review.c.tale;t.q.lake=0;t.preview('lakeB')});await fast(.18);
 await finishStudy(4);
 await require('./shoal-check.cjs')({ev,press,fast,tap,replay:true});
 await tap(1);await fast(.18);
 assert(await ev(()=>{const t=review.c.tale;return !t.modal&&!t.q.smallPaw&&t.current.id==='compare'}));
 console.log('동쪽 물자리 · 한 마리, 두 부리, 세 속도, 양쪽 소리, 기록과 재생 분리',tests,ok)
}
