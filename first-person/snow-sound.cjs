// Ten heel-to-toe contacts on each surface. See FOOTSTEPS.md.
module.exports=function snowSound(encoded){
 const clips=[],memory=[[],[]];
 let read;
 return function crunch(out,t,amp,packed=false,running=false,soft=false){
   const row=packed?1:0,last=memory[row];
   // A short shuffle bag keeps both boots from repeating the same take
   // when a second walker comes up from behind.
   let i=Math.floor(random(0,10-last.length));
   for(const excluded of [...last].sort((a,b)=>a-b))if(i>=excluded)i++;
   last.push(i);
   if(last.length>3)last.shift();
   const slot=i+10*row;
   read??=fieldRecording(encoded);
   const source=ctx.createBufferSource(),level=ctx.createGain();
   source.buffer=clips[slot]??=read(slot*8800,8800,20000);
   const rate=random(.941,1.058)*(running?1.226:soft?.903:1);
   source.playbackRate.value=rate;
   const body=amp*random(1.093,1.244);
   // Some of the loose snow takes have two heavy impacts per step.
   // Roll off the microphone thump and let the heel decay before the
   // next landing. Hard-packed prints still give a shorter, sharp crack.
   const lowCut=ctx.createBiquadFilter();
   lowCut.type='highpass';lowCut.Q.value=-3;
   lowCut.frequency.value=packed?137:413;
   const gain=level.gain,peak=Math.max(.0000001,body*(packed?.733:.498));
   gain.setValueAtTime(peak*.86,t);
   gain.linearRampToValueAtTime(peak,t+.064/rate);
   gain.setValueAtTime(peak,t+(packed?.194:.152)/rate);
   gain.exponentialRampToValueAtTime(peak*.066,t+.393/rate);
   source.connect(lowCut);lowCut.connect(level);level.connect(out);source.start(t);
   if(!packed){
     const span=1/rate;
     rustle(out,t+.006*span,.217*span,836*rate,261*rate,body*.19,.041*span);
     rustle(out,t+.033*span,.282*span,2930*rate,1120*rate,body*.163,.066*span)
   }
 }
};
