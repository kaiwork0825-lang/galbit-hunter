// A breath and a short, involuntary voiced exhale. The voiced part
// excites the same small set of resonances as the air at its tail.
// Stored per audio context, with no fetches or microphone input.
function exhale(ctx,out,at,voice){
 const rate=24000,{PI,sin,cos,exp,min,max,abs}=Math;
 const cache=exhale.clips??=[];
 const which=voice?1+Math.floor(Math.random()*3):0;
 if(!cache[which]){
   const take=which-2;
   const duration=voice?1.517+take*.076:1.103;
   const clip=ctx.createBuffer(1,Math.floor(rate*duration),rate);
   const data=clip.getChannelData(0);
   let seed=79941+31*which;
   const air=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1);
   const pass=(pitch,width)=>{
     const r=exp(-PI*width/rate);
     const a=2*r*cos(2*PI*pitch/rate),b=-r*r;
     let q=0,z=0;
     return x=>{const y=(1-r)*x+a*q+b*z;z=q;q=y;return y}
   };
   const chest=pass(151+take*3,117),throat=pass(328+take*22,123);
   const middle=pass(1337+take*58,215),lips=pass(2353,362);
   const nose=pass(653,267),high=pass(3390,1209),low=pass(817,701);
   let peak=.0001,phase=0,last=0,grain=0,bump=0,skew=0,flutter=0;
   const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
   for(let i=0;i<data.length;i++){
     const t=i/rate,u=t/duration;
     const noise=air(),wind=air();
     grain=.901*grain+.099*noise;bump=.993*bump+.007*wind;
     const shake=sin(2*PI*((5.25+take*.37)*t-.46*t*t)+.414*sin(t*6.33));
     const edge=smooth(u/.11)*smooth((1-u)/.58);
     const voiced=voice?smooth((u-.079)/.098)*smooth((.76-u)/.264)*(1-.6*exp(-((t-.47)**2)/.006)):0;
     const flow=voice?(.786+.059*shake+.083*sin(7.41*t)+.082*bump):1;
     const hiss=(.53+.87*(1-voiced))*(.86+.14*sin(13*t))*edge;
     const p=123+take*4-24*u-17*exp(-((t-.449)**2)/.016)+7.6*sin(7.14*t)+5.8*shake+3.3*flutter+36*bump;
     phase+=p/rate;
     if(phase>=1){phase-=1;skew=.4+.031*air();flutter=air()}
     const gap=skew||.39;
     const pulse=phase<gap?.5-.5*cos(PI*phase/gap):phase<.67?(.5+.5*cos(PI*(phase-gap)/(.67-gap)))**1.36:0;
     const source=(pulse-last)*12+grain*.111+.124*bump;
     last=pulse;
     const energy=voiced*(.719+.254*shake+.043*sin(t*72.32)+grain*.119);
     const drive=source*energy*(.926+.19*flutter)+.183*noise*hiss+.237*wind*voiced;
     const voicedAir=.243*chest(drive)+1.35*throat(drive)+.89*middle(drive)+.512*lips(drive);
     const breath=1.229*hiss*(.213*high(wind)+.13*nose(noise)+.056*low(grain));
     data[i]=edge*flow*(voicedAir+breath);
     peak=max(peak,abs(data[i]))
   }
   for(let i=0;i<data.length;i++)data[i]*=(voice?.115:.026)/peak;
   cache[which]=clip
 }
 const source=ctx.createBufferSource();
 source.buffer=cache[which];
 source.playbackRate.value=.965+Math.random()*.064;
 source.connect(out);source.start(at)
}
module.exports=function coldSound(file,s,patch){
 if(file==='audio.js'){
   s=patch(s,'  function play(name, pan = 0, soft = false, sheet) {',String(exhale)+'\n  function play(name, pan = 0, soft = false, sheet) {');
   s=patch(s,"      case 'cold':",`      case 'shiver':
      case 'coldAir':
        exhale(ctx,out,t,name==='shiver');break;
      case 'cold':`)
 }
 return s
};
