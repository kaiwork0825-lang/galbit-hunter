// CC0 field recordings and exact sources are listed in FOOTSTEPS.md.
// The browser decodes only the selected 420 ms of G.711 mu-law, once per
// take. No requests, background decoding or second AudioContext on mobile.
module.exports=function bootSound(encoded){
 const source=atob(encoded),cache=[],last=new Map();
 // Starting slot, count, amplitude, reference playback rate.
 const bank={
   grass:[0,6,.092,.972],gravel:[6,4,.067,.966],deck:[10,6,.099,.945],
   stone:[16,6,.076,.982],earth:[22,6,.075,1.017],mud:[28,6,.079,.99],
   water:[34,6,.108,1.04],pine:[40,6,.077,1.027]
 };
 const linear=new Float32Array(256);
 for(let i=0;i<linear.length;i++){
   const u=255-i;
   const magnitude=(((u&15)*8+132)<<((u>>4)&7))-132;
   linear[i]=(u&128?-magnitude:magnitude)/32768
 }
 function take(n){
   if(cache[n])return cache[n];
   const frames=10080,audio=ctx.createBuffer(1,frames,24000),a=audio.getChannelData(0);
   for(let i=0;i<frames;i++)a[i]=linear[source.charCodeAt(n*frames+i)];
   return cache[n]=audio
 }
 function play(material,t,side,soft,run,damp,weight,room){
   const [start,count,level,rate]=bank[material],previous=last.get(material);
   const n=previous===undefined?Math.floor(random(0,count)):(previous+1+Math.floor(random(0,count-1)))%count;
   last.set(material,n);
   const foot=ctx.createBufferSource(),amp=ctx.createGain();
   foot.buffer=take(start+n);
   foot.playbackRate.value=rate*(soft?.879:run?1.153:1)*random(.958,1.054);
   amp.gain.value=level*(soft?.429:run?1.18:1)*weight*random(.856,1.049)*(1-.113*damp);
   foot.connect(amp);amp.connect(room||channel(side*random(.061,.172),outdoors));foot.start(t)
 }
 return (material,t,side,soft,run,damp,weight=1,room)=>{
   play(material,t,side,soft,run,damp,weight,room);
   if(room)return;
   // Needles and grains slide on top of softer soil. Keep both contacts
   // under the same foot, separated by just the sole's roll.
   if(material==='pine')play('earth',t+.029,side,soft,run,damp,weight*.58);
   if(material==='earth')play('gravel',t+.048,side,soft,run,damp,weight*.259);
   if(material==='gravel')play('earth',t,side,soft,run,damp,weight*.53);
   if(material==='deck')play('grass',t+.045,side,soft,run,damp,weight*.116)
 }
};
