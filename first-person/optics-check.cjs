const assert=require('node:assert/strict');

// Exercise the public gestures and the actual HUD drawing pass. All state,
// including the edition's save and audio preference, lives in a fresh tab.
module.exports=async function optics({page,ev,step,key}){
 const ready=()=>ev(()=>{
   const {c,ui}=review;
   return [ui.mode,c.awaitDeparture,MarshAudio.state(),!!document.pointerLockElement,c.hero.x,c.hero.y,c.phase]
 });
 const intro=await ready();
 assert.deepEqual(intro.slice(0,4),['ready',true,'idle',false]);
 const target=id=>ev(id=>{
   const a=review.ui.buttons.find(b=>b.id===id);
   const r=document.getElementById('field').getBoundingClientRect();
   return [r.x+r.width*(a.x+a.w/2)/960,r.y+r.height*(a.y+a.h/2)/540]
 },id);
 const play=await target('start');
 await page.mouse.move(...play);
 assert.equal(await ev(()=>review.ui.hover),'start');
 await page.mouse.move(play[0],play[1]/2);
 assert.notEqual(await ev(()=>review.ui.hover),'start');
 await page.mouse.click(...await target('titleSound'));
 await page.waitForFunction(()=>MarshAudio.state()==='playing');
 await step(.45);
 assert.deepEqual(await ready(),['ready',true,'playing',false,...intro.slice(4)]);
 await key('v');await step(.01);
 assert.equal((await ready())[2],'muted');
 await key('v');await step(.1);
 await page.waitForFunction(()=>MarshAudio.state()==='playing');
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 assert(await ev(()=>review.ui.playing&&!review.c.awaitDeparture));
 await key('z');await step(.06);
 assert(await ev(()=>!review.c.lens&&!review.s.aiming),'unowned glasses must never raise the rifle');
 await ev(()=>{review.s.yaw=-.75;review.game.camera(0)});
 await key('m');await step(.07);
 assert(await ev(()=>review.c.atlas.opened&&Atlas.survey.view(5).dir==='북서'));
 await ev(()=>review.c.atlas.center(review.c.hero));await step(.07);
 await key('Escape');await step(.06);
 assert(await ev(()=>review.ui.playing&&!review.c.atlas.opened));
 const result=await ev(()=>{
   const {c,s,ui,step,game,v,draw,e}=review;
   const check=(b,why)=>{if(!b)throw Error(why)};
   const g=document.querySelector('#hud').getContext('2d');
   const text=g.fillText,paint=v.paint,sound=MarshAudio.play;
   const labels=[],events=[];
   g.fillText=function(word,...args){labels.push(String(word));text.call(this,word,...args)};
   MarshAudio.play=(name,...args)=>{events.push(name);return sound(name,...args)};
   const shown=label=>labels.includes(label);
   const result=[];
   try{
     v.paint=()=>{};
     for(let j=0;j<8;j++){
       s.yaw=Math.PI*j/4;game.camera(0);
       const a=Atlas.survey.view(5);
       check(a.F>.67&&a.F<.81&&Math.abs(a.dx-Math.sin(s.yaw))<.001,'view axis');
       result.push(a.dir)
     }
     check(new Set(result).size===8,'eight headings');
     c.hintTime=0;labels.length=0;draw(true);check(!shown('바람'),'early scent reading');
     c.tale.q.read.push('post');draw(true);check(shown('바람'),'scent after the cloth');
     c.tale.q.read.pop();
     Object.assign(c.hero,{x:317,y:336});
     Object.assign(s,{time:23,yaw:1.99,pitch:-.526,stowed:true,down:1,crouch:false,creep:0});
     c.frontier.profile.glass=1;step(.12);
     c.sun=Daylight.path(.19);c.hintTime=0;
     game.act('KeyZ');step(.49);
     check(c.lens?.glass&&s.aim===1&&s.zoom===4,'field glasses');
     check(Lens.rim instanceof Path2D&&shown('갈빛 관측소'),'original mask');
     const ammo=s.ammo;
     game.act('fire');check(s.ammo===ammo&&c.lens.glass,'observation only');
     game.act('closer');step(.3);check(s.zoom>4,'optical ring');
     ui.touch=true;draw(true);
     const has=id=>ui.buttons.some(b=>b.id===id);
     check(has('closer')&&has('wider')&&!has('fire'),'mobile optics');
     game.act('KeyZ');step(.44);
     check(!c.lens&&s.stowed&&has('KeyZ'),'lower to previous position');
     check(!events.includes('bolt')&&['glassUp','glassRing','glassDown'].every(x=>events.includes(x)),'optical foley');
     ui.touch=false;labels.length=0;game.act('aim');step(.5);
     check(!c.lens.glass&&s.aim===1&&!s.stowed&&shown('Shift   숨 고르기')&&!shown('갈빛 관측소'),'rifle optics');
     game.lower();step(.45);
     check(e.fov>50,'normal lens');
     check(Object.keys(localStorage).filter(k=>k.startsWith('goldmarsh.')).every(k=>localStorage[k]==='2D preserved'),'2D storage');
   }finally{g.fillText=text;v.paint=paint;MarshAudio.play=sound}
   return result
 });
 console.log('시작 화면 소리 · 관찰 장비 · 지도 8방위 · 바람 읽기 · 쌍안경 · 터치 · 조준',result.join(' '));
}
