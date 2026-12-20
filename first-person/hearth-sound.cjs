// Embedded recordings and edit points are documented in HEARTH.md.
// The mono tracks are mixed ahead of the field panner. In a closed
// shelter the direct component stays inside, in front of the wind filter.
module.exports=function hearthSound(encoded,fire){
 let tracks,playing=[],idleAt;
 const inside=ctx.createGain();
 inside.gain.value=0;
 (fire.pan||fire.bus).connect(inside);
 inside.connect(volume);
 function load(){
   const src=atob(encoded),linear=new Float32Array(256);
   for(let i=0;i<linear.length;i++){
     const u=255-i,mag=(((u&15)*8+132)<<((u>>4)&7))-132;
     linear[i]=(u&128?-mag:mag)/32768
   }
   let offset=0;
   return [[262540,.143],[183260,.092]].map(([length,level])=>{
     const audio=ctx.createBuffer(1,length,20000),out=audio.getChannelData(0);
     for(let i=0;i<length;i++)out[i]=linear[src.charCodeAt(offset+i)]*level;
     offset+=length;
     return audio
   })
 }
 function approach(heat,lodge){
   const t=ctx.currentTime;
   ease(inside.gain,lodge?.486:0,.14);
   if(heat>=.006){
     idleAt=undefined;
     if(playing.length)return;
     tracks??=load();
     playing=tracks.map((audio,i)=>{
       const src=ctx.createBufferSource();
       src.buffer=audio;src.loop=true;
       src.playbackRate.value=(i?1.017:.985)+.026*Math.random();
       src.connect(fire.bus);
       src.start(t,Math.random()*audio.duration);
       return src
     })
   }else if(playing.length){
     idleAt??=t;
     if(t>idleAt+1.37){
       for(const src of playing){src.stop();src.disconnect()}
       playing.length=0
     }
   }
 }
 return approach
}
