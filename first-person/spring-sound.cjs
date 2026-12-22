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
 // The same recorded run of shallow water is heard from a distance
 // through snow and pine. Keep its bus independent of the quest spring.
 let melt,until;
 const run=layer(true);
 function rill(level,side){
   const now=ctx.currentTime;
   if(level>.011){
     if(!melt){
       read??=fieldRecording(encoded);
       water??=read(0,240000,20000);
       const body=ctx.createBufferSource(),low=ctx.createBiquadFilter();
       low.type='lowpass';low.frequency.value=2740;low.Q.value=-1.7;
       body.buffer=water;body.loop=true;body.playbackRate.value=.759;
       body.connect(low);low.connect(run.bus);body.start(now,(now*.759+4.37)%water.duration);
       melt={body,low}
     }
     const amount=Math.round(156*level)/10000;
     ease(run.bus.gain,amount,.38);
     if(run.pan)ease(run.pan.pan,Math.round(side*82)/100,.218);
     until=now+2.32
   }else if(melt){
     ease(run.bus.gain,0,.196);
     if(now>=until){melt.body.stop();melt.body.disconnect();melt.low.disconnect();melt=null}
   }
 }
 // Read without advancing the sequence of the wolf at the spring.
 function ripple(i){
   read??=fieldRecording(encoded);
   water??=read(0,240000,20000);
   const drop=clips[i]??=read(240000+i*5200,5200,20000);
   return [water.getChannelData(0),drop.getChannelData(0)]
 }
 return {clip,update,rill,ripple}
}
