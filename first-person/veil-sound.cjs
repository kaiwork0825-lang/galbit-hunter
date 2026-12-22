// Each curtain hits a different part of the plunge pool. The distant
// rock resonance remains diffuse. Only the splashes have a sharp bearing.
// The source is inserted into the 1st-person audio closure by the build.
module.exports=function plungePool(layer,bubble){
 const {cos,sin,hypot,min,max,floor,PI}=Math,rate=16000;
 const sources=new Map();
 let frame=0;
 function impact(seed,seconds){
   const clip=ctx.createBuffer(1,floor(seconds*rate),rate),p=clip.getChannelData(0);
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const pick=(a,b)=>a+(b-a)*random();
   // A sheet breaks into several surges before the trapped air rises.
   // Shorter events are deliberately sparse in between each pair.
   const slap=(t,span,peak)=>{
     let white=0,blue=0,brown=0,dark=0;
     const j=floor(t*rate),n=floor(rate*span),d=pick(.39,.71),v=pick(.108,.245);
     for(let i=0;i<n&&i+j<p.length;i++){
       const a=i/n;
       white+=d*(pick(-1,1)-white);blue+=v*(white-blue);
       brown+=.065*(blue-brown);dark+=.028*(brown-dark);
       const body=(brown-dark)*1.5+.79*(blue-brown);
       const hiss=(.68-a*.42)*(white-blue);
       p[j+i]+=(body+hiss)*peak*min(1,a*11)*sin(PI*a**.59)**1.243
     }
   };
   for(let t=.016;t<seconds-1.12;t+=pick(.26,.84)){
     const span=pick(.201,.602),level=pick(.014,.036);
     slap(t,span,level);
     if(random()<.69)slap(t+.62*span,pick(.118,.314),level*.59);
     const scattered=random()>.56,hz=pick(348,871);
     for(let i=0,n=scattered?pick(6,21):pick(1,4);i<n;i++){
       const u=random(),when=t+.066+u*span;
       slap(when,pick(.024,.091),level*pick(.27,.92));
       if(scattered)bubble(p,rate,when+.006,pick(.81,2.48)*hz*(1-.34*u),level*pick(.27,.79))
     }
   }
   return clip
 }
 function create(f,i){
   const bus=layer(true),tone=ctx.createBiquadFilter(),source=ctx.createBufferSource();
   tone.type='lowpass';tone.frequency.value=4400;tone.Q.value=-3;
   tone.connect(bus.bus);
   source.buffer=impact((f.x*19697+f.y*107+i*44375)>>>0,7.731+i*.827);
   source.loop=true;source.connect(tone);source.start(0,.38+i*.975);
   const entry={bus,tone,source};
   sources.set(f.veils[i],entry);return entry
 }
 return (f,x,y,heading,level)=>{
   // Two camera cuts can share one audio timestamp.
   const now=ctx.currentTime;frame++;
   if(f&&level>.012){
     const ca=cos(heading),sa=sin(heading),z=f.y+f.h+11-y;
     const scale=level/Math.sqrt(f.veils.length);
     for(let i=0;i<f.veils.length;i++){
       const veil=f.veils[i],[offset,r]=veil;
       const u=f.x+offset-x,d=hypot(u,z,.54*r+5);
       const across=(u*ca+z*sa)/d,front=(u*sa-z*ca)/d;
       const direct=.5+.5*front;
       const proximity=min(1,max(0,(224-d+.32*r)/186));
       const gain=scale*proximity**1.38*(.79+.51*r/33)*(.59+.41*direct);
       if(gain<.009)continue;
       const a=sources.get(veil)||create(f,i);
       a.away=null;a.frame=frame;
       ease(a.bus.bus.gain,Math.round(gain*128)/128,.19);
       if(a.bus.pan)ease(a.bus.pan.pan,Math.round(.915*across*128)/128,.099);
       // Stone and reflected water still carry the lows behind the ear.
       ease(a.tone.frequency,128*Math.round((1480+5350*direct*proximity)/128),.14)
     }
   }
   for(const [veil,a] of sources){
     if(a.frame===frame)continue;
     // Loading the next shore can stall the render thread. Count from
     // the start of the fade, even if the last visible frame was long ago.
     a.away??=now;
     ease(a.bus.bus.gain,0,.21);
     if(now-a.away<2.2)continue;
     a.source.stop();a.source.disconnect();a.tone.disconnect();
     a.bus.bus.disconnect();a.bus.pan?.disconnect();sources.delete(veil)
   }
 }
}
