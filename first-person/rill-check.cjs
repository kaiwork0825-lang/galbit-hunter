const assert=require('node:assert/strict');

async function rill({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const result=await ev(async()=>{
   const {game,ground,s,c,draw}=review,ctx=window.rillClock;
   const sleep=ctx.suspend(.003),done=ctx.startRendering();
   await sleep;
   const advance=async t=>{
     const a=ctx.suspend(t);await ctx.resume();await a
   };
   const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
   const sounds=[],stops=[],beads=[];
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   const set=(x,z)=>{
     Object.assign(c.hero,{x:x*8,y:z*8,moving:false,running:false});
     game.reset();game.camera(0);
     MarshAudio.setEnvironment(c,0,ground,s.time)
   };
   const loop=n=>n.loop&&n.buffer?.sampleRate===20000&&n.buffer.length===240000;
   proto.start=function(...args){sounds.push(this);return start.apply(this,args)};
   proto.stop=function(...args){stops.push(this);return stop.apply(this,args)};
   const play=MarshAudio.grove;
   MarshAudio.grove=(name,x,z,...args)=>{
     if(name==='chinDrop')beads.push([x,z]);
     return play(name,x,z,...args)
   };
   try{
     c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
     c.bodies=[];c.marks=[];
     set(14.849,-155.493);
     await advance(.39);check(!sounds.some(loop),'brook in the forest');
     set(268.81,-430.64);await advance(.8);set(268.81,-430.64);
     const cold=sounds.filter(loop);
     check(cold.length===1&&cold[0].playbackRate.value<.86,'brook missing or doubled '+cold.length);
     let prev,unique=new Set();const rates=[];
     for(let i=0;i<8;i++){
       await advance(1.23+i*.52);sounds.length=0;
       MarshAudio.grove('deerSip',250,-430.64);
       check(!sounds.length,'heard far contact');
       game.animals.onSip(266.3,-430.64,i,'ibex',i%2?1.23:.58);
       check(sounds.length===1,'missing lip contact '+i);
       const b=sounds[0].buffer;
       check(b!==prev&&b.sampleRate===24000&&b.length===Math.ceil(.634*24000),'contact repeated or cut off');
       prev=b;unique.add(b);
       rates.push(sounds[0].playbackRate.value);
       if(i%2)check(rates[i]<rates[i-1],'small drink at lower pitch');
       const a=b.getChannelData(0);
       const power=(from,to)=>a.slice(from*24000,to*24000).reduce((k,v)=>k+v*v,0);
       check(power(.048,.21)>1&&power(.224,.39)>.1&&power(.613,.63)<.01,'invalid tail')
     }
     await advance(5.6);
     set(14.849,-155.493);await advance(5.92);
     // Send two drops through the same live particles update. Only the
     // one over open water may play or disturb the surface.
     s.time=80;
     game.animals.onDrop(14.849,.312,-154.39,2,0);
     game.animals.onDrop(14.849,.42,-156.62,1,0);
     s.time+=.423;draw(true);
     check(beads.length===1&&ground.height(...beads[0])<=0&&sounds.filter(n=>n.buffer?.length===Math.ceil(.17*24000)).length===1,'dry bank '+JSON.stringify(beads));
     s.time+=.104;draw(true);check(beads.length===1,'repeated bead');
     MarshAudio.mute(true);
     await advance(6.46);sounds.length=0;
     MarshAudio.grove('deerSip',14.8,-154.39);
     play('chinDrop',14.8,-154.39);
     check(!sounds.length,'muted contact');
     MarshAudio.mute(false);
     await advance(6.92);sounds.length=0;
     MarshAudio.grove('settle',14.8,-154.39);
     check(sounds.length===1,'snow missing');
     const snow=sounds[0].buffer.getChannelData(0);
     const rms=(i,j)=>Math.sqrt(snow.slice(i,j).reduce((k,v)=>k+v*v,0)/(j-i));
     const early=rms(0,1000),fall=rms(3200,8900);
     check(early<.42*fall&&fall>.024&&rms(20000,20640)<.003,'hard snow '+[early,fall]);
     await advance(8.39);set(14.849,-155.493);
     check(stops.filter(loop).length===1,'brook left playing');
     await advance(8.83);set(268.81,-430.64);
     check(sounds.filter(loop).length===1&&sounds.find(loop).buffer===cold[0].buffer,'failed to reuse spring');
     await ctx.resume();const clip=await done;
     let peak=0;for(const x of clip.getChannelData(0))peak=Math.max(peak,Math.abs(x));
     return {draws:8,unique:unique.size,drops:beads.length,peak,early,fall}
   }finally{proto.start=start;proto.stop=stop;MarshAudio.grove=play}
 });
 assert(result.drops===1&&result.peak>0&&result.peak<1&&result.unique>=2);
 console.log('산골짜기 물소리 · 물 마시는 소리와 젖은 턱, 음소거와 개울을 떠났다 돌아오기',result)
}
rill.install=()=>{
 const Offline=window.OfflineAudioContext;
 window.AudioContext=class extends Offline{
   constructor(){super(2,48000*10,48000);window.rillClock=this}
   get state(){return 'running'}
 };
};
module.exports=rill;
