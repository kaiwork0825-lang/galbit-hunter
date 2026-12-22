const assert=require('node:assert/strict');

// Run the game's real audio graph in a private offline context. A
// suspended clock isolates the call from unrelated forest sounds.
async function voices({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const result=await ev(async()=>{
   const {game,s,c,v,ground}=review,ctx=window.voiceClock;
   const first=ctx.suspend(.003),done=ctx.startRendering();
   await first;
   const advance=async t=>{
     const a=ctx.suspend(t);await ctx.resume();await a
   };
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const residents=c.marks.slice();
   const samples=[],heard=[],stops=[];
   const verify=(p,label)=>{if(!p)throw Error(label)};
   const proto=window.AudioBufferSourceNode.prototype,begin=proto.start,end=proto.stop;
   let capture;
   proto.start=function(...args){if(capture)capture.push(this);return begin.apply(this,args)};
   proto.stop=function(...args){stops.push([this,args[0],ctx.currentTime]);return end.apply(this,args)};
   function call(id){
     const original=residents.find(o=>o.id===id);
     const a={...original,state:'alert',activity:'stalk',vx:0,vy:0,alive:true};
     const bear=a.kind==='bear',start=bear?.534:.25;
     a.pursuit={stage:'challenge',t:start};
     c.marks=[a];c.bodies=[];
     Object.assign(c.hero,{x:a.x,y:a.y+76,running:false,moving:false});
     v.eye.position.set(a.x/8,ground.height(a.x/8,a.y/8)+1.7,a.y/8+9.5);
     MarshAudio.setEnvironment(c,0,ground,s.time);
     capture=[];
     MarshAudio.grove(bear?'bearRoar':'wolfThreat',a.x/8,a.y/8,1,a);
     verify(capture.length===1,'one voice '+id+' '+capture.length);
     const src=capture[0];capture=null;
     const buf=src.buffer,speed=src.playbackRate.value;
     verify(buf.numberOfChannels===1&&buf.sampleRate===24000&&buf.length===(bear?57600:72000),'field recording');
     verify(start+buf.duration/speed<(bear?3.184:3.365),'display ends after sound');
     if(!samples.includes(buf))samples.push(buf);
     let low=1,high=0,open=0,crest=0;
     const p=a.pursuit;
     for(let i=0;i<58;i++){
       p.t=start+.04*i;
       game.animals.update(.04);
       const d=game.animals.ridgeStag(a),f=MarshAudio.throat(a);
       verify(f===d.rig.userData.callVolume&&f>=0&&f<=1,'throat follows recording '+f);
       high=Math.max(high,f);low=Math.min(low,f);
       const jaw=d.rig.getObjectByName('Jaw');
       open=Math.max(open,jaw.rotation.x);
       // Compare this pose with the same pose on a silent device.
       const before=jaw.rotation.x;
       a.pursuit={...p};game.animals.update(0);
       crest=Math.max(crest,Math.abs(before-jaw.rotation.x));
       a.pursuit=p
     }
     verify(high-low>.28&&open>(bear?.625:.336)&&crest>.044,'jaw '+[high-low,open,crest]);
     const row=[a.id,a.scale,samples.indexOf(buf),speed];
     heard.push(row);
     a.pursuit=null;
     MarshAudio.setEnvironment(c,0,ground,s.time);
     verify(MarshAudio.throat(a)===undefined,'stale jaw');
     const release=stops.find(s=>s[0]===src);
     verify(release&&release[1]-release[2]>.2&&release[1]-release[2]<.34,'falloff '+id)
   }
   try{
     let t=.015;
     for(const id of [5121,2619,5021,3459,2630,2606,5021,2606]){
       await advance(t);call(id);t+=.439
     }
     await ctx.resume();
     const mix=await done;
     let power=0,peak=0;
     for(let ch=0;ch<2;ch++)for(const value of mix.getChannelData(ch)){
       peak=Math.max(peak,Math.abs(value));power+=value*value
     }
     return {heard,voices:samples.length,peak,power}
   }finally{proto.start=begin;proto.stop=end}
 });
 console.log('불곰과 늑대 · 개체, 체격, 울음, 재생 속도',result);
 const {heard}=result;
 assert.equal(result.voices,6);
 assert.deepEqual(heard[2],heard[6]);assert.deepEqual(heard[5],heard[7]);
 for(const i of [0,3])assert(heard[i][3]>heard[i+2][3]);
 assert(result.peak>0&&result.peak<1&&result.power>.01);
}
voices.install=()=>{
 const Offline=window.OfflineAudioContext;
 window.AudioContext=class extends Offline{
   constructor(){super(2,48000*5,48000);window.voiceClock=this}
   get state(){return 'running'}
 };
};
module.exports=voices;
