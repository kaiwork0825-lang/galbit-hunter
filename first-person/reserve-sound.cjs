// Small, independent stereo beds. Synthesis starts only when the sound is
// in range. Let the gain decay before stopping, so a border never clicks.
module.exports=function reserveSound(layer,right,bubble){
 const {sin,cos,PI,hypot,abs,exp,floor,max,min}=Math;
 const activeBeds=new Map(),rate=16000;
 let seed=714379;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=(a,b)=>a+(b-a)*rand();
 function river(a,t){
   // Irregular little runs over gravel with lower pitched bubbles towards
   // the end of a run. Leave silence between them and under the wildlife.
   const pitch=pick(260,715),span=pick(.27,.78),gain=pick(.009,.026);
   let flow=0,dark=0;
   for(let j=0;j<rate*span;j++){
     const u=j/(rate*span);
     flow+=.29*(pick(-1,1)-flow);dark+=.079*(flow-dark);
     a[floor(t*rate)+j]+=(flow-.72*dark)*gain*sin(PI*u)**2
   }
   for(let j=0;j<7+floor(34*rand());j++){
     const u=rand(),hz=pitch*(1.28-.67*u)*pick(.68,2.47);
     bubble(a,rate,t+u*span,hz,gain*pick(.36,1.66)*sin(PI*u))
   }
   return pick(.17,.72)
 }
 function start(name,length,emit){
   const group=layer(true),sources=[];
   for(const side of [-1,1]){
     const n=length*(side<0?1:1.31),clip=ctx.createBuffer(1,floor(rate*n),rate),a=clip.getChannelData(0);
     for(let t=.04;t<n-.92;)t+=emit(a,t,side);
     const src=ctx.createBufferSource();
     src.buffer=clip;src.loop=true;src.connect(channel(.58*side,group.bus));
     src.start(0,rand()*n*.92);sources.push(src)
   }
   const entry={group,sources};activeBeds.set(name,entry);return entry
 }
 function mix(name,level,pan,length,emit){
   let entry=activeBeds.get(name);
   if(level>.012){
     if(!entry)entry=start(name,length,emit);
     entry.last=ctx.currentTime;
     fade(entry.group,level,pan)
   }else if(entry){
     fade(entry.group,0,0);
     if(ctx.currentTime-entry.last>2.9){
       for(const src of entry.sources){src.stop();src.disconnect()}
       entry.group.bus.disconnect();entry.group.pan?.disconnect();activeBeds.delete(name)
     }
   }
 }
 return (s,x,z,water,still,bankPan,canopy,gust)=>{
   const w=s.weather,zone=Districts.index(x*8,z*8);
   const current=zone===1?water*(1-.74*still)*(1-.64*w.rain):0;
   mix('river',current*.94,bankPan,11.56,river)
 }
}
