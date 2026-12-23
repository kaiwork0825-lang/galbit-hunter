const assert=require('node:assert/strict');

// Exercise the real hit areas on a letterboxed phone with touch input.
// Changing a label or slot order must not turn a backpack tap into a shot.
module.exports=async function fieldKit({page,ev,key,step}){
 const pos=async id=>ev(id=>{
   const list=review.ui.buttons;
   const slot=list.find(b=>b.id===id);
   if(!slot)throw Error('missing '+id+' in '+list.map(b=>b.id));
   const r=document.querySelector('#field').getBoundingClientRect();
   return [r.x+r.width*(slot.x+slot.w*.5)/960,r.y+r.height*(slot.y+slot.h*.5)/540]
 },id);
 const tap=async(id,time=.194)=>{await page.touchscreen.tap(...await pos(id));await step(time)};
 const esc=async()=>{await key('Escape');await step(.21)};
 const status=()=>ev(()=>{const {c,s,ui}=review;return [ui.mode,ui.kit,c.paused,s.ammo,s.shots]});
 const live=async id=>{
    const [mode,open,paused,ammo,shots]=await status();
    assert(mode==='play'&&!open&&!paused&&ammo===5&&!shots,id+' '+[mode,open,paused,ammo,shots])
 };
 await ev(()=>{TrailPlan.newSeed=()=>917});
 await page.touchscreen.tap(422,331);await key('Enter');await step(.23);
 await tap('KeyK');
 await ev(()=>{
   const {c,s,game,step}=review;
   c.frontier.permit=7;c.roaming.settle();c.peril.grace=100;
   c.tale.q.read.push('post');
   Gear.apply(c,Gear.all.find(a=>a.id==='glass'));
   Object.assign(c.hero,{x:c.camp.x,y:c.camp.y+19});game.reset();
   Object.assign(s,{time:18,spent:28,pitch:-.11,yaw:0});
   game.camera(0);step(.29)
 });
 await live('start');
 const all=await ev(()=>review.ui.buttons.map(b=>b.id));
 for(const a of ['KeyY','KeyZ','KeyK','aim','menu','map','kit','KeyC','KeyQ'])assert(all.includes(a),a);
 const first=await ev(()=>review.c.tale.guided);
 await tap('KeyY');assert.equal(await ev(()=>review.c.tale.guided),!first);
 await tap('KeyY');assert.equal(await ev(()=>review.c.tale.guided),first);
 await tap('kit');assert((await status())[1]);
 const tools=await ev(()=>review.ui.buttons.map(b=>({...b})));
 for(const a of tools){
    assert(a.x>=0&&a.y>=0&&a.x+a.w<=960&&a.y+a.h<=540,a.id);
    for(const b of tools)if(a!==b)assert(a.x>=b.x+b.w||b.x>=a.x+a.w||a.y>=b.y+b.h||b.y>=a.y+a.h,a.id+' intersects '+b.id)
 }
 await esc();await live('escape');
 await tap('kit');await page.touchscreen.tap(353,227);await step(.17);await live('outside tap');
 for(const id of ['KeyI','KeyN','KeyL','KeyJ','AltLeft']){
    await tap('kit');await tap(id);
    const state=await ev(()=>{
      const {c,ui}=review;
      return [ui.mode,!!ui.kit,!!c.book.opened,!!c.meals.modal,!!c.journey.panel,c.book.tab]
    });
    const index=id==='KeyI'||id==='AltLeft'?3:id==='KeyJ'?4:2;
    assert(state[0]==='panel'&&!state[1]&&state[index],id+' '+state);
    await esc();await live('after '+id)
 }
 await tap('KeyQ');assert(await ev(()=>review.s.track));await tap('KeyQ');
 await tap('KeyZ',.63);assert(await ev(()=>review.c.lens?.glass&&!review.ui.buttons.some(b=>b.id==='fire')));
 await tap('aim',.47);await live('glasses');
 await tap('KeyK',.6);assert(await ev(()=>review.c.lens?.photo));
 await page.waitForFunction(()=>review.game.photos.load().ready);
 await tap('closer');await tap('fire');
 await page.waitForFunction(()=>!review.game.photos.load().saving);
 await tap('Tab');
 assert(await ev(()=>review.ui.mode==='album'&&review.game.photos.load().frames.length===1));
 await esc();await tap('aim',.69);await live('camera');
 await tap('map');assert(await ev(()=>review.c.atlas.opened));await esc();await live('atlas');
 await tap('kit');await tap('KeyU');await live('rifle');
 await tap('aim',.64);assert(await ev(()=>review.s.aiming&&review.ui.buttons.some(b=>b.id==='fire')));
 await tap('aim',.46);await live('scope');
 await tap('menu');assert.equal((await status())[0],'menu');
 await tap('sensDown');
 assert.deepEqual(await ev(()=>[review.ui.sens,review.ui.music]),[95,20]);
 await tap('sens');
 assert.deepEqual(await ev(()=>[review.ui.sens,review.ui.music]),[100,20]);
 await esc();
 await live('menu return');
 const see=()=>ev(()=>{
   const {c,s,step,game,v}=review;
   const paint=v.paint;
   try{
     v.paint=t=>{v.uniforms.clock.value=t};
     for(let i=0;i<12;i++)step(.1);
     const note=v.stepSeen;
     const overlap=review.ui.buttons.filter(b=>b.x<658&&b.x+b.w>302&&b.y<436&&b.y+b.h>370);
     return [!!note,note?.name,overlap.map(b=>b.id)]
   }finally{v.paint=paint}
 });
 await ev(()=>{
   const {c,s,game,v,step}=review;
   // The snow prompt needs level ground away from wolves and pickups.
   // A branch in reach takes priority over the passive footprint prompt.
   const {height,floorY,footing,blocked}=review.ground;
   for(let i=-18;i<=18;i++)for(let j=-18;j<=18;j++){
     const x=382.25+i,z=-352.75+j;
     if(footing(x,z,false,c.weather.wet)!=='snow'||blocked(x,z)||blocked(x,z+1.38)||
        Math.abs(height(x,z)-floorY(x,z+1.38))>.09||
        c.marks.some(a=>a.alive&&Math.hypot(a.x/8-x,a.y/8-z-1.38)<(a.meta?.predator?24:4)))continue;
     Object.assign(c.hero,{x:x*8,y:(z+1.38)*8});game.reset();
     Object.assign(s,{time:52,spent:56,pitch:-.696,yaw:0,crouch:true,creep:1,stowed:true,down:1});
     if(c.outdoors.wood.focus())continue;
     game.camera(0);step(.1);c.hintTime=0;
     v.trackTest.contact({kind:'reindeer',alive:true},x,z,Math.PI/2,true,1);
     return
   }
   throw Error('no clear snow')
 });
 assert.deepEqual(await see(),[true,undefined,[]]);
 await tap('KeyQ');
 assert.deepEqual(await see(),[true,'순록',[]]);
 await tap('KeyQ');await live('snow print');
 assert(await ev(()=>Object.keys(localStorage).filter(k=>k.startsWith('goldmarsh.')).every(k=>localStorage[k]==='2D preserved')));
 console.log('작은 화면 · 여닫기, 수첩, 야영, 식사, 쌍안경, 촬영, 지도, 조준과 복귀 · 2D 보존',tools.length)
}
