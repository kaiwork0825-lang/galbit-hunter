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
   source.playbackRate.value=random(.941,1.058)*(running?1.226:soft?.903:1);
   level.gain.value=amp*random(1.093,1.244);
   source.connect(level);level.connect(out);source.start(t)
 }
};
