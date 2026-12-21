// FOLIAGE.md documents the original recordings. These are contacts
// with stems and branches, separate from wind and from the boot soles.
module.exports=function foliageSound(encoded){
 const clip=fieldRecording(encoded),buffers=[],last=[];
 // meadow, reeds, brush
 const groups=[[0,6,.052,.969],[6,3,.063,.905],[9,3,.071,.841]];
 return (kind,pan,force,speed,wet)=>{
   if(!active||muted||menu||force<.015)return;
   const [base,count,level,pitch]=groups[kind];
   const old=last[kind];
   const id=old===undefined?Math.floor(random(0,count)):(old+1+Math.floor(random(0,count-1)))%count;
   last[kind]=id;
   const source=ctx.createBufferSource(),amp=ctx.createGain(),tone=ctx.createBiquadFilter();
   const n=base+id;
   source.buffer=buffers[n]??=clip(n*14400,14400,24000);
   source.playbackRate.value=pitch*(.86+Math.min(.42,.052*speed))*random(.937,1.047);
   amp.gain.value=level*force*random(.87,1.041)*(1-.39*wet);
   tone.type='lowpass';tone.frequency.value=(kind===0?7450:8610)*(1-.581*wet);tone.Q.value=.14;
   source.connect(tone);tone.connect(amp);amp.connect(channel(pan,outdoors));
   source.start(ctx.currentTime)
 }
};
