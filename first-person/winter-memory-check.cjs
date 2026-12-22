'use strict';
const assert=require('node:assert/strict');
// Only an isolated Playwright context. Enter the field normally, then visit
// a real generated drift, and replay the same scene from a different region.
module.exports=async function winterWalk({page,ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.123);
 const routes=await ev(()=>{
   const {c,v,s,step,game}=review;
   c.frontier.permit=5;c.roaming.settle();c.peril.grace=180;
   const node=Storyline.chapters[5].steps.find(a=>a.id==='drift');
   const paths=new Set(),sides=[0,0];
   let far=0;
   for(let i=0;i<36;i++){
      c.runSeed=i?Math.imul(0xd071d,i)>>>0:917;
      const t=c.tale=Tale.create(c,c.tale.events,false);
      const m=t.mark(node,5);
      const p=c.trailMemory.windPath(m);
      if(!p)throw Error('no two clear lanes for '+c.runSeed);
      const r=Math.hypot(p.x-m.x/8,p.z-m.y/8);
      far=Math.max(far,r);sides[+(p.side>0)]++;
      paths.add(m.x+','+m.y)
   }
   c.runSeed=917;
   const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
   Object.assign(q,{chapter:5,index:1,guide:true,closed:false,relics:['황동 열쇠'],smallPaw:'lakeA',lake:1,
     read:Storyline.chapters.slice(0,5).flatMap(ch=>ch.steps.map(n=>n.id)).concat('hut')});
   const p=t.mark();Object.assign(c.hero,{x:p.x+3,y:p.y+18,moving:false,stride:0});game.reset();
   Object.assign(s,{crouch:false,stowed:true,down:1,yaw:Math.atan2(-3,18),pitch:-.149});
   game.camera(0);step(.128);
   const paint=v.paint;
   review.quick=(n,hz=25)=>{
     v.paint=t=>v.uniforms.clock.value=t;
     try{for(let f=0;f<n-.000001;f+=1/hz)step(Math.min(n-f,1/hz))}finally{v.paint=paint}
   };
   const stalks=v.scene.children.filter(o=>o.userData.snowStalks).map(o=>{
      const {position,wind}=o.geometry.attributes;
      return [position,wind,o.userData.snowStalks.map(i=>[i+2,position.getY(i+2),wind.getX(i+2)])]
   });
   review.pressed=()=>stalks.reduce((n,[pos,wind,tips])=>n+tips.filter(([i,y,x])=>
                            pos.getY(i)!==y||wind.getX(i)!==x).length,0);
   const play=MarshAudio.companion;
   review.sounds=[];
   MarshAudio.companion=(...args)=>{
     if(args[0]==='snow'&&c.trailMemory.inspect())review.sounds.push([args[3],!!args[4]]);
     return play(...args)
   };
   review.pose=()=>[c.hero.x,c.hero.y,s.pitch,s.yaw,review.readHealth(),s.ammo,c.frontier.permit,c.frontier.vouchers,c.now,c.phase];
   return [paths.size,...sides,far]
 });
 assert(routes[0]>27&&routes[1]>4&&routes[2]>4&&routes[3]<32);
 const state=()=>ev(()=>{
   const {c,v}=review,t=c.tale,m=t.modal,q=t.q,trail=c.trailMemory,w=trail.inspect(),a=w?.a;
   return {id:t.current.id,pose:review.pose(),keys:m?.buttons.map(b=>b.i),j:a?.j,book:c.collection.item,
     playing:!!w,held:!!a?.caughtHand,fromBook:trail.fromBook,walked:q.snowWalk,soft:a?.soft,
     shown:!!m?.heldGlove,recorded:!!q.joinedHands,paused:c.paused,ready:a?.age-a?.finish>2.71,
     leaning:!!w?.heel.active,near:w?.heel.amount,read:!!a?.readHeel,heard:!!a?.heardHeel,note:q.readHeel,
     boots:!!v.scene.getObjectByName('오른발 뒤축의 빨간 세 땀'),straw:review.pressed(),
     birds:!!a?.sawPair,zoom:a?.peekAmount,together:a?.onFir?.[0],met:!!q.sawTitPair,
     root:!!v.scene.getObjectByName('작년 겨울 · 한 줄로 난 눈길'),error:v.gpu.getContext().getError()}
 });
 const quick=(n=.12,hz=25)=>ev(([n,hz])=>review.quick(n,hz),[n,hz]);
 const hit=async(k,n=.106)=>{await key(k);await quick(n)};
 const tap=async(x,y)=>{
   const xy=await ev(([x,y])=>{
     const r=document.querySelector('#game').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...xy);await quick(.121)
 };
 await hit('e',1.643);
 const before=await state();
 assert(before.keys.includes(26)&&!before.playing&&!before.recorded);
 await hit('f',.276);
 assert((await state()).root);
 await hit("q",1.316);
 assert((await state()).zoom>.98);
 await page.keyboard.down('w');await quick(1.06);await page.keyboard.up('w');
 await quick(.52);
 const stopped=(await state()).j;await quick(.653);
 assert(stopped>-6&&stopped<-1&&Math.abs((await state()).j-stopped)<.08);
 await hit('Escape');
 const cancelled=await state();
 assert(!cancelled.playing&&!cancelled.root&&!cancelled.shown&&!cancelled.recorded&&!cancelled.paused);
 assert.deepEqual(cancelled.pose,before.pose);
 const btn=await ev(()=>review.c.tale.modal.buttons.find(b=>b.i===26));
 await tap(btn.x+btn.w/2,btn.y+btn.h/2);
 assert((await state()).playing);
 await tap(111,477);await quick(4.269);await step(.042);
 const pair=await state();
 assert(pair.birds&&pair.zoom>.987&&pair.together===2&&!pair.met);
 await tap(126,478);await quick(.347);
 await tap(468,480);await quick(.428);await hit('f',7.791);
 await hit('e',5.09);
 assert((await state()).keys.includes(32));
 await hit('q',1.692);
 const first=await state();
 assert(first.leaning&&first.read&&first.near>.99&&!first.heard&&!first.note&&first.boots);
 assert(await ev(()=>review.c.trailMemory.inspect().traces.marks[14].pads[1].visible));
 await hit('Escape',.9);
 const up=await state();
 assert(up.playing&&!up.leaning&&!up.paused&&!up.note&&up.j===0);
 await tap(121,481);await quick(4.11);
 const again=await state();
 assert(again.leaning&&again.heard&&!again.note&&again.j===0);
 await hit('e',8.347);
 const ready=await state();
 assert(ready.straw>0);
 assert(ready.j===8&&ready.soft>.939&&ready.ready&&!ready.held);
 await tap(469,483);
 await quick(2.984,30);
 const grip=await state();
 assert(grip.held&&!grip.shown&&!grip.recorded);
 await quick(4.201);
 const done=await state();
 assert(done.shown&&!done.recorded&&!done.root&&!done.error);
 assert.deepEqual(done.pose,before.pose);
 assert(!done.note&&!done.straw);
 await hit('e',1);await hit('e',.276);
 const carried=await state();
 assert.equal(carried.note,'heard');
 assert(!cancelled.met&&carried.met&&carried.recorded&&carried.walked&&carried.id==='cabin');
 const legacy=await ev(()=>{
    const {c}=review;
    Expedition.save(c);
    if(!Expedition.read().frontier.story.joinedHands||!Expedition.read().frontier.story.sawTitPair)throw Error('no record');
    const q=c.tale.q;
    if(Expedition.read().frontier.story.readHeel!=='heard')throw Error('no heel');
    delete q.readHeel;delete q.snowWalk;delete q.smallPaw;delete q.joinedHands;delete q.sawTitPair;
    // No paw observation and already on a different map.
    Object.assign(q,{chapter:6,index:0,guide:false,read:Storyline.chapters.slice(0,6).flatMap(ch=>ch.steps.map(n=>n.id))});
    c.frontier.permit=6;c.roaming.settle();
    Object.assign(c.hero,{x:230,y:320,moving:false,stride:0});
    Expedition.save(c);
    return review.sounds
 });
 assert(legacy.some(z=>z[1])&&legacy.some(z=>!z[1]));
 await hit('l');await hit('ArrowRight');await hit('f',.692);
 const book=await state();
 assert.equal(book.book,'황동 열쇠');
 const scene=()=>ev(()=>{
    const {c}=review;return JSON.stringify([c.tale.q,c.meals.stock,c.frontier.supply,c.frontier.vouchers,c.frontier.pin,c.now,c.phase])
 });
 const snapshot=await scene();
 await tap(618,47);await step(.052);
 assert((await state()).fromBook);
 await tap(817,46);
 const back=await state();
 assert(!back.root&&!back.paused&&back.book===book.book);assert.deepEqual(back.pose,book.pose);
 await hit('q',.39);await hit('e',8.34);await hit('e',4.098);await hit('e',8.543);
 assert((await state()).ready);
 await hit('e',3.148);assert((await state()).held);
 await quick(4.062);
 const end=await state();
 assert(!end.root&&!end.paused&&!end.error&&!end.recorded&&end.book===book.book);
 assert.deepEqual(end.pose,book.pose);
 assert.equal(await scene(),snapshot);
 await hit('q');await hit('Escape');
 assert(!(await state()).root&&!(await state()).paused);
 assert(await ev(()=>!Expedition.read().frontier.story.joinedHands&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('눈길, 건너기, 도윤의 손, 황동 열쇠에서 돌아오기',routes,legacy.length,carried.note,ready.straw,carried.id,end.book)
};
