// Listen at the Web Audio sources rather than opening a device or moving
// the system pointer. Match each take to the shipped mono WAV.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function boots({ev,key,step}){
 const bytes=fs.readFileSync(path.join(__dirname,'footsteps.wav'));
 const pcm=bytes.subarray(bytes.indexOf('data')+8);
 const signature=[];
 for(let offset=0;offset<pcm.length;offset+=10080){
   let sum=0,peak=0;
   for(const code of pcm.subarray(offset,offset+10080)){
     const u=255-code,v=(((u&15)*8+132)<<((u>>4)&7))-132;
     sum+=v*v;peak=Math.max(peak,v)
   }
   assert(peak>7000&&peak<32768&&sum>1e8);
   signature.push(sum)
 }
 assert.equal(new Set(signature).size,46);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const result=await ev(signature=>{
   const {c,v,s,step,game}=review;
   let land;
   const old=MarshAudio.setEnvironment;
   MarshAudio.setEnvironment=(a,b,g,t)=>{land=g;old(a,b,g,t)};
   step(.08);MarshAudio.setEnvironment=old;
   const points={},hit=(x,z)=>{
     const wet=land.wet(x,z),kind=land.footing(x,z,wet);
     if(!points[kind]&&kind!=='lodge')points[kind]=[x,z,wet]
   };
   for(const span of land.bridges)hit((span.x+span.u)/16,(span.y+span.v)/16);
   const rng=Ecology.random(41173);
   for(let i=0;i<5200;i++)hit(-413+rng()*941,-469+rng()*532);
   if(!points.deck||land.footing(...points.deck.slice(0,2),true)!=='deck')throw Error('splash on bridge');
   const needed={grass:[0,6],gravel:[6,10],deck:[10,16],stone:[16,22],earth:[22,28],mud:[28,34],water:[34,40],pine:[40,46],leaves:[22,28]};
   const orig=AudioBufferSourceNode.prototype.start,seen=[],moves=[],spans=[];
   let recording=false;
   AudioBufferSourceNode.prototype.start=function(...args){
      const b=this.buffer;
      if(b?.length===10080&&b.sampleRate===24000){
        let sum=0;for(const q of b.getChannelData(0))sum+=(q*32768)**2;
        const n=signature.indexOf(sum);
        if(n<0)throw Error('decoded sample mismatch');
        seen.push(n);spans.push(this.playbackRate.value);
        if(recording)moves.push(n)
      }
      // Do not sum all the test steps onto the master bus.
      if(recording)return orig.call(this,...args)
   };
   const paint=v.paint;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     Object.assign(s,{yaw:0,stowed:true});
     for(const kind in needed){
       if(!points[kind])throw Error('missing terrain '+kind);
       const [x,z,wet]=points[kind],[a,b]=needed[kind];
       let prev=-1,slow,fast;
       for(let j=0;j<12;j++){
         Object.assign(c.hero,{x:(x-.103)*8,y:z*8,moving:true,stride:Math.PI,running:j===11});
         seen.length=spans.length=0;
         MarshAudio.play(wet?'splash':'step',0,j===0);
         const n=seen[0];
         if(n===prev||!(n>=a&&n<b))throw Error('wrong sound '+[kind,n,prev,x,z,wet]);
         prev=n;
         if(j===0)slow=spans[0];
         if(j===11)fast=spans[0]
       }
       if(fast<=slow)throw Error('tempo '+kind)
     }
     Object.assign(c.hero,{x:230,y:455,stride:0});game.reset();
     recording=true;
     for(let j=0;j<65;j++)game.update(1/60,{x:0,z:1},true);
     const after=moves.length;
     for(let j=0;j<65;j++)game.update(1/60,{x:0,z:0},true);
     if(moves.length!==after)throw Error('step continued at rest');
     return [Object.keys(points),moves,localStorage.getItem('goldmarsh.expedition.v1')]
   }finally{v.paint=paint;AudioBufferSourceNode.prototype.start=orig}
 },signature);
 assert(result[0].includes('snow')&&result[1].length>=2);
 assert.equal(result[2],'2D preserved');
 console.log('46 WAV cuts, physical ground, pace, non-repetition and stop',result)
};
