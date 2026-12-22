// Look at the actual Web Audio graph while turning on the bank. Capture
// scheduled targets, not a read of an AudioParam halfway through a fade.
const assert=require('node:assert/strict');
module.exports=async function poolCheck({ev,step,key}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.09);
 const sites=await ev(()=>{
   const {s,v,c,step}=review;
   const paint=v.paint,connect=AudioNode.prototype.connect,begin=AudioBufferSourceNode.prototype.start;
   const aim=AudioParam.prototype.setTargetAtTime,listen=MarshAudio.setEnvironment;
   const routes=new WeakMap(),notes=new WeakMap(),voices=[];
   const check=(v,why)=>{if(!v)throw Error('구름 폭포 · '+why)};
   let ground;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     MarshAudio.setEnvironment=(scene,angle,g)=>{ground=g};
     step(.01);
     check(ground,'no terrain');
     AudioNode.prototype.connect=function(next,...args){
       routes.set(this,next);return connect.call(this,next,...args)
     };
     AudioParam.prototype.setTargetAtTime=function(target,...args){
       notes.set(this,target);return aim.call(this,target,...args)
     };
     AudioBufferSourceNode.prototype.start=function(...args){
       const tone=routes.get(this),gain=routes.get(tone);
       if(this.loop&&tone?.type==='lowpass'&&this.buffer?.sampleRate===16000){
         const pan=routes.get(gain);
         check(gain instanceof GainNode&&pan instanceof StereoPannerNode,'missing path');
         const data=this.buffer.getChannelData(0);
         let peak=0,square=0;
         for(const x of data){peak=Math.max(Math.abs(x),peak);square+=x*x}
         check(peak<.14&&square/data.length>.00000027&&data[0]===0&&data.at(-1)===0,'invalid loop '+peak);
         voices.push([tone.frequency,gain.gain,pan.pan,square])
       }
       return begin.apply(this,args)
     };
     const records=[];
     for(const f of Terrain.falls){
       const n=voices.length;
       const hear=yaw=>{
         listen(c,yaw,ground,s.time);
         const currents=voices.slice(n).map(([hz,g,p])=>[notes.get(hz),notes.get(g),notes.get(p)]);
         check(currents.length===f.veils.length,'wrong number of curtains '+f.x+' '+currents.length);
         return currents
       };
       Object.assign(c.hero,{x:f.x,y:f.y+f.h+70});
       const ahead=hear(0),right=hear(Math.PI/2),left=hear(-Math.PI/2),behind=hear(Math.PI);
       check(ahead.some(row=>row[2]>.26)&&ahead.some(row=>row[2]<-.26),'no separation');
       check(right.every(row=>row[2]<-.39)&&left.every(row=>row[2]>.39),'wrong ear '+f.x);
       check(ahead.every(([hz,g,pan],i)=>hz>behind[i][0]+680&&g>behind[i][1]&&Math.abs(pan+behind[i][2])<.01),'front/back');
       check(voices.length===n+f.veils.length,'turn started a new loop');
       records.push(ahead.length)
     }
     check(new Set(voices.map(v=>v[3])).size===voices.length,'identical loops');
     // A fast travel or a cut can happen within one audio quantum.
     Object.assign(c.hero,{x:171,y:421});
     listen(c,0,ground,s.time);
     check(voices.every(([,g])=>notes.get(g)===0),'audible in the marsh');
     return records
   }finally{
     v.paint=paint;MarshAudio.setEnvironment=listen;
     AudioNode.prototype.connect=connect;AudioBufferSourceNode.prototype.start=begin;
     AudioParam.prototype.setTargetAtTime=aim
   }
 });
 assert(sites.length);
 console.log('낙수의 안팎 · 앞뒤와 두 귀, 다른 물줄기, 반복 경계, 시점 전환 시 재생 유지',sites)
};
