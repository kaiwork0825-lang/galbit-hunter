'use strict';
const assert=require('node:assert/strict');
module.exports=async function night({ev,page,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.123);
 await ev(()=>{
   const {c,v,s,game,step,draw}=review;
   c.runSeed=917;c.frontier.permit=6;c.roaming.settle();c.peril.grace=200;
   const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
   const overlap={x:3969.13,y:-886.87,name:'되짚을 길',radius:65};
   Object.assign(q,{chapter:6,index:3,read:[...Storyline.chapters.slice(0,6).flatMap(a=>a.steps.map(n=>n.id)),'ridge','post','charcoal'],lake:1,smallPaw:'lakeA',snowWalk:'turned',joinedHands:true,rifle:true,guide:true,closed:false,room:[0,1,2,3,4],
   overlap,boots:[{x:overlap.x,y:overlap.y,dx:9.91,dy:9.91,over:true}],shadow:{x:overlap.x,y:overlap.y,at:0,t:28.14,sound:3.6},heard:true});
   const spot=t.mark();Object.assign(c.hero,{x:spot.x+2,y:spot.y+16,moving:false,stride:0});game.reset();
   Object.assign(s,{yaw:Math.atan2(-2,16),pitch:-.267,time:29,spent:21,stowed:true,down:1});
   c.phase=c.dayLength*.638;c.sun=Daylight.path(.638);
   Object.assign(c.weather,{cover:.154,rain:0,wet:.16,snow:0,pulse:0,fog:.084});
   game.camera(0);
   q.relics=[];
   review.sounds=[];
   const play=MarshAudio.play,grove=MarshAudio.grove;
   MarshAudio.play=(name,...args)=>{review.sounds.push(name);return play(name,...args)};
   MarshAudio.grove=(name,...args)=>{review.sounds.push(name);return grove(name,...args)};
   const paint=v.paint;
   review.film=(duration,hz=24)=>{
      const check=[];
      try{
        v.paint=t=>v.uniforms.clock.value=t;
        for(let n=0;n<duration-1e-6;n+=1/hz){
           step(Math.min(1/hz,duration-n));
           const m=c.hisView.page||c.tale.modal,a=m?.behind;
           if(!a)continue;
           const u=a.age-a.stepped;
           if(a.stepped>=0&&u>.6&&u<.78&&a.geometry)check.push(['palm',a.geometry.gap]);
           if(a.reverse?.[0]>.99&&a.other<1.831)check.push(['grip',a.reverse[1]]);
           if(a.other>=1.907&&a.other<2.566&&a.reverse){
              const row=v.scene.getObjectByName('풀리는 여섯 땀');
              const shoulder=v.scene.getObjectByName('놓친 소매').getObjectByName('Shoulder_L');
              const pt=e=>shoulder.getWorldPosition(e.position.clone()).project(e);
              if(!row)throw Error('missing row on his coat');
              check.push(['seam',row.children.filter(k=>k.visible).length,pt(review.e).y]);
           }
           if(a.other>4.5&&a.other<5.7&&a.reverse)check.push(['thread',...a.reverse.slice(4,6)])
        }
      }finally{v.paint=paint}
      draw(true);return check
   };
   review.telling=()=>{
      const t=c.tale,q=t.q,m=c.hisView.page||t.modal,b=m?.behind;
      const btn=m?.buttons||[];
      if(btn.some(k=>k.x<0||k.y<0||k.x+k.w>960||k.y+k.h>540))throw Error('outside');
      return {
        id:t.current.id,hero:[s.yaw,s.pitch,c.hero.x,c.hero.y,review.readHealth(),s.ammo,c.frontier.permit,c.frontier.vouchers,c.now,c.phase],
        tested:m?.solved,marked:!!q.pushedAway,held:!!q.missedSleeve,page:m?.at,lean:b?.turn,known:!!b?.noticed,
        caught:!!m?.missedSleeve,shoved:!!m?.pushedAway,saved:!!q.joinedHands,hot:btn.map(k=>k.i),keys:btn.map(k=>[k.i,k.x+k.w/2,k.y+k.h/2]),
        back:!!c.hisView.page,kept:c.collection.item,showing:!!b,actor:!!v.scene.getObjectByName('도윤의 두 팔'),
        here:!!m?.clearing,fall:b?.other,seen:!!m?.pushedAway,seenAt:b?.stepped,gl:v.gpu.getContext().getError(),paused:c.paused
      }
   }
 });
 const state=()=>ev(()=>review.telling());
 const run=(n=.1,hz=24)=>ev(([n,hz])=>review.film(n,hz),[n,hz]);
 const hit=async(k,n)=>{await key(k);return run(n)};
 const tap=async(x,y,n=.12)=>{
   const at=await ev(([x,y])=>{
      const r=document.querySelector('#game').getBoundingClientRect();
      return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...at);
   return run(n)
 };
 const touch=async(i,n)=>{
   const snap=await state(),xy=snap.keys.find(k=>k[0]===i);
   assert(xy,JSON.stringify([i,snap]));
   return tap(xy[1],xy[2],n)
 };
 await run(.2);await hit('e',.74);await hit('q');
 assert(!(await state()).showing);
 await hit('1');
 assert(!(await state()).hot.includes(84));
 await touch(1,.63);
 const baseline=await state();
 assert(baseline.hot.includes(84)&&!baseline.marked&&baseline.tested,JSON.stringify(baseline));
 await touch(84,.841);await hit('e',1.316);
 assert((await state()).seenAt<0);
 await touch(85,1.148);
 assert((await state()).known);
 await touch(86,.986);assert((await state()).lean<.1);
 await touch(-1);
 const back=await state();
 assert(!back.actor&&!back.here&&!back.paused&&!back.showing&&!back.shoved&&!back.held);
 assert.deepEqual(baseline.hero,back.hero);
 const counts=[];
 for(const hz of [17,30,60]){
   await hit('q',1.457);
   if(hz!==60)await hit('ArrowLeft',1.23);
   else {
     await ev(()=>{
       const f=document.querySelector('#game'),r=f.getBoundingClientRect();
       for(const x of [762,152])f.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',
          clientX:r.x+r.width*x/960,clientY:r.y+r.height*.5}))
     });
     await run(1.25,hz)
   }
   const w=await state();
   assert(w.actor&&w.here&&w.known&&w.hot.includes(87),JSON.stringify(w));
   if(hz===30)await touch(87,.066);else await hit('e',.062);
   const shifted=(await run(hz===60?12.28:4.63,hz)).filter(a=>a[0]==='palm');
   const rest=await state();
   assert(rest.shoved&&!rest.held&&!rest.marked&&rest.hot.includes(88)&&Math.abs(rest.fall-.869)<.004);
   assert(shifted.length>=2&&shifted.every(([,gap])=>gap<.027));
   if(hz===17){await hit('Escape');continue}
   if(hz===30)await touch(88,.052);else await hit('e',.071);
   const grip=await run(5.72,hz),after=await state();
   const clasp=grip.filter(x=>x[0]==='grip'),thread=grip.filter(x=>x[0]==='thread');
   const seam=grip.filter(x=>x[0]==='seam');
   const rows=Array.from(new Set(seam.map(k=>k[1])));
   assert.deepEqual(rows,[6,5,4,3,2,1,0]);
   assert(seam.every(k=>k[2]<-1.01),'the shoulder must remain below the eye');
   counts.push([hz,clasp.length,thread.length,Math.max(...clasp.map(r=>r[1])),rows.join('→')]);
   assert(after.caught&&!after.marked&&!after.held&&!after.gl,JSON.stringify(after));
   assert(clasp.length>=hz*.2&&thread.length>=hz&&thread.every(([,x,y])=>Math.abs(x)<.68&&Math.abs(y)<.85),JSON.stringify(counts));
   await run(2.2);
   assert.deepEqual((await state()).hero,baseline.hero)
 }
 await hit('e',.527);
 assert.equal((await state()).page,1);
 assert(!await ev(()=>review.c.tale.q.pushedAway));
 await hit('e',.25);await hit('e',.162);
 await ev(()=>review.followEvidence('redLint',true));
 const sounds=await ev(()=>{
   const {c,v}=review,q=c.tale.q;
   Expedition.save(c);
   const found=Expedition.read().frontier.story;
   if(!found?.missedSleeve||!found?.pushedAway||!q.relics.includes('겹쳐진 발자국')||q.chapter!==7||c.frontier.permit!==7)throw Error('route '+JSON.stringify([found?.pushedAway,q.relics,q.chapter,c.frontier.permit]));
   q.guide=false;
   q.relics=['겹쳐진 발자국'];Expedition.save(c);
   return [...new Set(review.sounds)]
 });
 for(const name of ['storyBoot','glovePick','brushCrash','snarl','seal','thornSlip'])assert(sounds.includes(name),name);
 await hit('l');await hit('ArrowRight');await hit('f',.726);
 const thread=()=>ev(()=>{
   const knot=review.v.articleScene.getObjectByName('탁본에 꽂아 둔 초록 실');
   if(!knot)return null;
   const ends=knot.children.filter(k=>k.name==='실 끝');
   const last=ends[ends.length-1];
   return [ends.length,...ends[0].position.toArray(),...last.position.toArray()]
 });
 const fixed=await thread();await hit('e');await hit('ArrowUp',.739);
 const loose=await thread();
 assert(fixed[0]===19&&loose[0]===19);
 assert.deepEqual(fixed.slice(1,4),loose.slice(1,4));
 assert(Math.abs(fixed[4]-loose[4])>.002);
 await hit('Escape');await hit('Escape');await hit('Escape');
 await ev(()=>{
   const c=review.c,old=Expedition.read().frontier.story;
   delete old.pushedAway;delete old.missedSleeve;delete old.joinedHands;delete old.snowWalk;
   c.frontier.story=old;
   c.tale=Tale.create(c,c.tale.events,false);Expedition.save(c)
 });
 await hit('l');await hit('ArrowRight');await hit('f',.65);
 assert.equal(await thread(),null);
 const shelf=await state();
 assert.equal(shelf.kept,'겹쳐진 발자국');
 const snapshot=()=>ev(()=>{const {c}=review;return JSON.stringify([c.tale.q,c.frontier.supply,c.meals.stock,c.frontier.vouchers,c.frontier.permit,c.now,c.phase])});
 const saved=await snapshot();
 await tap(633,42,.779);assert((await state()).back);
 await touch(85,1.832);await touch(87,4.435);
 await touch(88,6.415);
 assert((await state()).caught);
 await run(1.699);
 const home=await state();
 assert(!home.back&&!home.actor&&!home.held&&!home.marked&&!home.paused&&!home.gl&&home.kept===shelf.kept,JSON.stringify(home));
 assert.equal(await snapshot(),saved);
 await hit('q',.193);await hit('Escape');
 assert.deepEqual((await state()).hero,shelf.hero);
 assert.equal(await snapshot(),saved);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'&&!Expedition.read().frontier.story?.pushedAway));
 console.log('단풍령, 어깨와 소매, 황금 습지의 밤, 다시 본 발자국과 지난 저장',counts,sounds)
}
