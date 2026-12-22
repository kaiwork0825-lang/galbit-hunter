const assert=require('node:assert/strict');
// Drive the same sound context as the wings and bill. Hold the audio
// clock at the shutter so a slow WebGL driver cannot miss a short take.
async function crow({page,ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.14);
 await page.waitForFunction(()=>review.game.photos.load().ready);
 const setup=await ev(async()=>{
   const {c,s,v,game,step}=review;
   const ctx=window.riverTrack,first=ctx.suspend(0);
   window.bankMix=ctx.startRendering();await first;
   c.runSeed=917;c.frontier.permit=1;c.roaming.settle();c.peril.grace=300;
   const tale=c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(tale.q,{guide:true,chapter:1,index:1,read:Storyline.chapters[0].steps.map(n=>n.id).concat('boat')});
   if(tale.current.id!=='bank')throw Error('river stage');
   if(tale.scenario().lines[0].includes('까마귀'))throw Error('crow seen before arriving');
   const p=tale.mark();
   c.phase=c.dayLength*.274;c.sun=Daylight.path(.274);
   Object.assign(c.weather,{wind:.278,rain:0,cover:.26,fog:.147,wet:.319,snow:0});
   Object.assign(c.hero,{x:p.x+4.137*8,y:p.y-3.81*8});
   game.reset();
   Object.assign(s,{stowed:true,down:1,time:23,spent:17,crouch:true,creep:1,yaw:-2.82,pitch:-.198});
   game.camera(0);game.act('KeyK');s.zoom=s.lens=2.09;
   const o=v.scene.getObjectByName('여울강 둑의 까마귀');
   const paint=v.paint,habitat=MarshAudio.habitat,fx=[];
   MarshAudio.habitat=(k,...a)=>{
     if(k==='mudTap'||k==='crowWing')fx.push([k,+ctx.currentTime.toFixed(3),...a]);
     return habitat(k,...a)
   };
   let n=0;
   function face(){
     const {x,y,z}=o.position,b=v.eye.position;
     s.yaw=Math.atan2(x-b.x,b.z-z);
     s.pitch=Math.atan2(y+.184-b.y,Math.hypot(x-b.x,z-b.z))
   }
   async function advance(until,take=false){
     const quiet=t=>v.uniforms.clock.value=t;
     try{
       v.paint=quiet;
       while(n<until*30){
         const next=ctx.suspend((++n)/30);await ctx.resume();await next;
         if(o.visible)face();
         step(1/30);
         if(take&&take(o.userData))break
       }
     }finally{v.paint=paint}
   }
   function snap(){
     face();game.act('fire');step(.012)
   }
   step(.063);await advance(.46);
   if(!o.visible||o.count<40)throw Error('missing bird '+[o.visible,o.count]);
   const perch=o.userData.perch;
   const {x,y,z}=perch;
   const span=Math.hypot(x-s.x,z-s.z);
   window.visitBank={o,perch,advance,snap,p,fx,span};
   return [x,y,z,span,review.ground.height(x,z),review.ground.wet(x,z),o.count]
 });
 assert.equal(setup[1],setup[4]);assert(!setup[5]);
 const call=await ev(async()=>{
   const {advance,snap,perch,o}=visitBank;
   await advance(7,d=>d.state==='riverCry'&&perch.song?.echo?.());
   const info=perch.song?.echo?.();
   if(!info)throw Error('no take '+JSON.stringify([o.userData.state,visitBank.span,review.c.tracking,MarshAudio.state()]));
   snap();return info
 });
 assert(call.bird==='crow'&&call.notes[0][1]>=17&&call.notes[0][1]<=19);
 const photos=()=>ev(()=>review.game.photos.load().frames.map(({photo:p})=>[p.title,p.note,p.site,p.echo]));
 const saved=async()=>await page.waitForFunction(()=>!review.game.photos.load().saving);
 await saved();
 const song=await photos();
 assert.deepEqual(song[0],['까마귀','고개를 들고 우는 순간','여울강 둑',call]);
 await ev(async()=>{
   const {advance,perch,snap,o,fx}=visitBank;
   await advance(12,d=>!perch.song?.echo?.()&&d.state==='probeMud'&&fx.some(x=>x[0]==='mudTap'));
   if(o.userData.state!=='probeMud')throw Error('missed mud '+JSON.stringify([fx,o.userData.state,perch.song?.echo?.(),riverTrack.currentTime]));
   snap()
 });
 await saved();
 const now=await photos();
 assert.deepEqual(now[0],['까마귀','진흙을 쪼는 중','여울강 둑',undefined]);
 const flight=await ev(async()=>{
   const {o,advance,perch,fx}=visitBank;
   const {c,s}=review;
   const x=perch.x,z=perch.z,y=perch.y;
   const clock=()=>riverTrack.currentTime;
   const zero=clock();
   // Approach on foot, then stand inside the walking threshold.
   const a=Math.atan2(s.x-x,s.z-z);
   Object.assign(c.hero,{x:8*(x+4.11*Math.sin(a)),y:8*(z+4.11*Math.cos(a))});
   await advance(zero+.42);
   const listening=o.userData.state;
   s.crouch=false;
   await advance(zero+1.32);
   const gain=perch.y-y,action=o.userData.state;
   await advance(zero+3.07);
   const distance=Math.hypot(x-perch.x,z-perch.z);
   const wings=fx.filter(v=>v[0]==='crowWing');
   await advance(zero+7.08);
   const ended=!o.visible&&!perch.live;
   const {current,q}=c.tale;
   if(!c.tale.scenario().lines[0].includes('까마귀'))throw Error('missing observation');
   Expedition.save(c);
   if(!Expedition.read().frontier.story.sawBankCrow)throw Error('missing journal entry');
   return {spotted:!!q.sawBankCrow,listening,gain,action,distance,beats:wings.length,ended,goal:current.id,alreadyRead:q.read.includes('bank')}
 });
 assert(flight.spotted&&flight.listening==='listenBank'&&flight.gain>1&&flight.action==='fly'&&flight.distance>10&&
       flight.beats>=4&&flight.ended&&flight.goal==='bank'&&!flight.alreadyRead,JSON.stringify(flight));
 await ev(async()=>{await riverTrack.resume();await bankMix});
 await page.reload();await key('Enter');await step(.08);await key('Tab');
 await page.waitForFunction(()=>review.game.photos.load().ready);await step(.04);
 assert.deepEqual(await photos(),now);
 const replay=await ev(e=>{
   const hit=MarshAudio.albumVoice(e,()=>{});
   const bad=[9,12,16,20].some(id=>MarshAudio.albumVoice({v:1,bird:'crow',notes:[[0,id,1,1]]},()=>{}));
   const ok=typeof hit==='function';if(ok)hit();
   return [ok,!!bad]
 },call);
 assert.deepEqual(replay,[true,false]);
 console.log('여울강 까마귀 · 사진첩에 남은 울음과 무음 사진, 진흙, 날갯짓',setup,flight);
 // Leave the frame facing inland. Surface motion still belongs to the
 // simulation, but sound follows only a subset of the quiet ripples.
 await page.reload();
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.14);
 const air=await ev(() => {
   const {s,c,v,game,step}=review;
   if(c.tale.modal)throw Error('unexpected modal');
   c.runSeed=917;c.frontier.permit=1;c.roaming.settle();c.peril.grace=300;
   const t=c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(t.q,{guide:true,chapter:1,index:1,read:Storyline.chapters[0].steps.map(n=>n.id).concat("boat")});
   // The saved playthrough already observed the peck. Start this
   // control with the observation missing, as on an unvisited bank.
   delete t.q.sawBankCrow;
   const p=t.mark();Object.assign(c.hero,{x:p.x+8*4.137,y:p.y-8*3.81});
   game.reset();
   c.phase=c.dayLength*.27;c.sun=Daylight.path(.27);
   Object.assign(c.weather,{rain:0,cover:.09,wind:.13,wet:.19,snow:0});
   Object.assign(s,{time:27,crouch:true,stowed:true,down:1,creep:1,yaw:0,pitch:-.05});game.camera(0);
   step(.102);
   const a=c.marks.find(u=>u.id===8711);
   const {grove,wild}=MarshAudio,paint=v.paint;
   const cue=[],peck=[],ripples=[];
   let now=0;
   try{
     MarshAudio.grove=(k,x,z,g,...args)=>{
       if(k==="surfaceBreath"&&Math.hypot(x-a.x/8,z-a.y/8)<4)cue.push([+now.toFixed(3),+g.toFixed(3)]);
       return grove(k,x,z,g,...args)
     };
     MarshAudio.wild=(k,kind,...args)=>{
       if(k==="peck"&&kind==="croc")peck.push(now);
       return wild(k,kind,...args)
     };
     v.paint=t=>v.uniforms.clock.value=t;
     for(let i=0;i<950;i++){
       now=i/18;const before=a.step;step(1/18);
       if(a.step>before+1.4)ripples.push(+now.toFixed(3))
     }
     return {cue,peck,ripples,seen:!!t.q.sawBankCrow,phase:a.pursuit?.stage,id:t.current.id}
   }finally{v.paint=paint;MarshAudio.grove=grove;MarshAudio.wild=wild}
 });
 assert(air.ripples.length>=12&&!air.peck.length&&!air.seen&&!air.phase&&air.id==='bank',JSON.stringify(air));
 const delays=air.cue.slice(1).map(([t],i)=>Math.round(t-air.cue[i][0]));
 assert(air.cue.length>=3&&air.cue.length<=air.ripples.length*.65&&
   air.cue.every(([t])=>air.ripples.includes(t))&&new Set(delays).size>=2,JSON.stringify(air));
 console.log('여울강 악어 · 파문과 숨소리',air.ripples.length,air.cue.length);
}
crow.install=()=>{
 const Offline=window.OfflineAudioContext;
 window.AudioContext=class extends Offline{
   constructor(){super(2,24*48000,48000);window.riverTrack=this}
   get state(){return 'running'}
 };
};
module.exports=crow;
