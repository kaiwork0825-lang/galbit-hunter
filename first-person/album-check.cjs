const assert=require('node:assert/strict');
// Exercise the shutter and persisted roll with a reproducible trill. The
// canopy scheduler's connection to real takes is checked in canopy-check.
module.exports=async({page,ev,key,step})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.14);
 await page.waitForFunction(()=>review.game.photos.load().ready);
 await ev(()=>{
   const {s,c,v,e,step,game}=review;
   c.frontier.permit=7;c.roaming.settle();c.peril.grace=600;
   const stag=c.marks.find(a=>a.id===2624&&a.kind==='deer');
   Object.assign(c.hero,{x:stag.x-4.83*8,y:stag.y-5.42*8});
   game.reset();c.phase=c.dayLength*.309;
   Object.assign(c.weather,{cover:.079,rain:0,snow:0,fog:.041});
   Object.assign(s,{yaw:.147,pitch:.33,crouch:true,stowed:true,creep:1,time:23,spent:21,down:1});
   step(.1);step(.31);game.act('KeyK');step(.56);
   const [a,b]=[1,2].map(i=>v.scene.getObjectByName('솔바람 숲 · 동고비 '+i));
   if(!a.visible||!b.visible)throw Error('missing birds');
   const focus=o=>{
     const {x,y,z}=o.position,eye=e.position;
     s.yaw=Math.atan2(x-eye.x,eye.z-z);
     s.pitch=Math.atan2(y+.076-eye.y,Math.hypot(x-eye.x,z-eye.z))
   };
   focus(a);step(.11);
   window.snap=(name)=>{
     const chirp=id=>Object.assign(()=>.73,{echo:()=>({v:1,bird:'nuthatch',notes:[[0,id,.988,1]]})});
     b.userData.twig.song=chirp(9);
     a.userData.twig.song=name==='song'?chirp(11):null;
     game.act('fire');step(.014)
   }
 });
 const films=()=>ev(()=>review.game.photos.load().frames.map(({photo:p})=>[p.title,p.echo?.notes.length||0,p.echo?.notes[0][1]||0]));
 for(const kind of ['other','song']){
    await ev(k=>snap(k),kind);
    await page.waitForFunction(()=>!review.game.photos.load().saving);await step(.52)
 }
 const photos=await films();
 assert.deepEqual(photos,[['동고비',1,11],['동고비',0,0]],'tag only a visible and audible bird');
 await page.reload();await key('Enter');await step(.08);await key('Tab');
 await page.waitForFunction(()=>review.game.photos.load().ready);await step(.04);
 assert.deepEqual(await films(),photos);
 const available=()=>ev(()=>review.ui.buttons.some(q=>q.id==='voice'));
 assert(await available(),JSON.stringify(await ev(()=>{
   const {ui,c,game}=review;
   return {mode:ui.mode,opened:game.photos.opened,buttons:ui.buttons.map(b=>b.id),
    tutorial:!!c.tutorial,film:c.tale.modal?.film,guide:c.tale.q.guide,ready:game.photos.load().ready}
 })));
 await ev(()=>{
    const p=AudioBufferSourceNode.prototype,start=p.start,stop=p.stop;
    window.tape=[];window.cuts=0;
    const recorded=new WeakSet(),album=MarshAudio.albumVoice;
    let listening=false;
    MarshAudio.albumVoice=(...args)=>{listening=true;try{return album(...args)}finally{listening=false}};
    p.start=function(at,...args){
      if(listening){recorded.add(this);tape.push([this.buffer.length,this.playbackRate.value,at])}
      return start.call(this,at,...args)
    };
    p.stop=function(...args){if(recorded.has(this))window.cuts++;return stop.apply(this,args)}
 });
 await key('r');await key('ArrowRight');await step(.03);
 assert(!await available());
 await key('r');await step(.04);
 assert(await ev(()=>cuts===1&&tape.length===1&&tape[0][0]===32080&&Math.abs(tape[0][1]-.988)<.001),'cancel voice on page turn');
 await key('ArrowLeft');await step(.04);
 await page.touchscreen.tap(804,369);
 assert(await ev(()=>tape.length===2),'touch playback');
 await key('Escape');await step(.07);
 assert(await ev(()=>cuts===2&&!review.game.photos.opened&&!review.c.paused));
 const hits=await ev(()=>{
    const notes=[[0,2,.906,1.08],[77,6,.919,.91],[156,9,.9,.81]];
    const play=n=>MarshAudio.albumVoice({v:1,bird:'drum',notes:n},()=>{});
    tape.length=0;
    for(const bad of [[],[[0,19,.92,1]],[[0,-3,.92,1]],[[0,2,.9,NaN]],[[0,2,.90,1],[2,3,.9,1]],notes.concat(notes,notes,notes)])if(play(bad))throw Error('accepted bad take');
    const cancel=play(notes);cancel();
    const result=tape.map(([n,r,t])=>[n,Math.round((t-tape[0][2])*1000)]);
    MarshAudio.mute(true);
    if(play(notes))throw Error('muted');
    return result
 });
 assert.deepEqual(hits,[[848,0],[752,77],[752,156]]);
 console.log('숲의 사진첩 · 피사체 구분, 2장 복원, 키와 터치, 중단, 무음, 박자와 음높이',photos,hits)
};
