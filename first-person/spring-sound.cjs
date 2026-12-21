// The trickle is attached to the lip of the shale, the lap to the
// moving jaw. Do not start a stream for unloaded or abandoned springs.
module.exports=function springSound(encoded,layer,right){
 const bank=layer(true),clips=[];
 let last=-1,back=-1,water,flow,read,leave;
 function clip(){
   read??=fieldRecording(encoded);
   let i=Math.floor(Math.random()*12);
   while(i===last||i===back)i=(i+1)%12;
   back=last;last=i;
   return clips[i]??=read(240000+i*5200,5200,20000)
 }
 function update(site,x,z){
   const dx=site?site.x+1.36*site.dx-x:0,dz=site?site.z+1.36*site.dz-z:0;
   const d=site?Math.hypot(dx,dz):Infinity;
   if(d<14){
     if(!flow){
       read??=fieldRecording(encoded);
       water??=read(0,240000,20000);
       flow=ctx.createBufferSource();flow.loop=true;
       flow.buffer=water;flow.playbackRate.value=random(.927,1.032);
       flow.connect(bank.bus);flow.start(ctx.currentTime,random(0,water.duration))
     }
     const k=Math.max(0,1-d/14);
     ease(bank.bus.gain,Math.round(57*k*k)/1000,.183);
     if(bank.pan)ease(bank.pan.pan,Math.round(86*right(dx,dz)/Math.hypot(dx,dz,1.18))/100,.078);
     leave=null
   }else if(flow){
     ease(bank.bus.gain,0,.139);
     leave??=ctx.currentTime;
     if(ctx.currentTime>leave+1.13){
       flow.stop();flow.disconnect();flow=null
     }
   }
 }
 return {clip,update}
}
