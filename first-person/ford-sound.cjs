// As the boot sinks, water moves around the calf before the heel rolls
// off the river bed. Keep this running with the other field recordings.
module.exports=function fordSound(encoded){
 const read=fieldRecording(encoded),clips=[];
 let pick=-1,back=-1;
 const clip=n=>clips[n]??=read(n*12000,12000,20000);
 function step(time,side,soft,run,deep){
    let n=Math.floor(random(0,9));
    if(n===pick||n===back)n=(n+1)%9;
    if(n===pick||n===back)n=(n+1)%9;
    back=pick;pick=n;
    const flow=ctx.createBufferSource(),amp=ctx.createGain(),tone=ctx.createBiquadFilter();
    flow.buffer=clip(n);
    flow.playbackRate.value=(1.133-.21*deep)*(soft?.893:run?1.153:1)*random(.93,1.066);
    const gain=(.019+.082*deep)*(soft?.412:run?1.2:1)*random(.89,1.05);
    amp.gain.value=gain;
    tone.type='lowpass';tone.frequency.value=8520-3020*deep;tone.Q.value=.158;
    flow.connect(tone);tone.connect(amp);amp.connect(channel(side*random(.148,.302),outdoors));
    flow.start(time+.009+random(0,.024))
 }
 step.clip=clip;
 return step
};
