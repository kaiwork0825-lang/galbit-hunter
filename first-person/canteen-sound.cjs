// Two cuts per action, including the cork and draw of water. The
// animation is the transport clock. No second drink is started on pause.
module.exports=function canteenSound(encoded){
 const cuts=[],last=[-1,-1,-1],takes=new WeakMap();
 let read,live;
 function halt(t){
   if(!live)return;
   const {source,amp}=live;
   ease(amp.gain,0,.012);
   source.stop(t+.064);live=null
 }
 function choose(a,family){
   let pick=takes.get(a);
   if(pick!==undefined)return pick;
   const i=last[family];
   const variant=i<0?Number(Math.random()>.5):1-i;
   pick=family*2+variant;
   last[family]=variant;takes.set(a,pick);
   return pick
 }
 return a=>{
   const t=ctx.currentTime;
   const family=a?.type==='fill'?0:a?.type==='sip'?1:a?.type==='drink'?2:-1;
   if(live&&(live.a!==a||family<0||Math.abs((t-live.base)-a.time)>.283))halt(t);
   if(live||family<0||a.time>=a.duration-.025)return;
   const pick=choose(a,family),source=ctx.createBufferSource(),amp=ctx.createGain();
   read??=fieldRecording(encoded);
   const start=family?78000+(pick-2)*60000:pick*39000;
   const clip=cuts[pick]??=read(start,family?60000:39000,20000);
   source.buffer=clip;
   source.connect(amp);amp.connect(volume);
   amp.gain.value=0;
   ease(amp.gain,family===0?.194:family===1?.244:.222,.018);
   // Suppress a stale transient if the hunt was interrupted or muted.
   const elapsed=Math.min(a.time,clip.duration-.001);
   source.start(t,elapsed);
   source.onended=()=>{source.disconnect();amp.disconnect()};
   live={source,amp,a,base:t-elapsed}
 }
}
