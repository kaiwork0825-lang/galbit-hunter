// The Web Audio buffers identify the actual surface heard at each step.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
module.exports=async function snowBoots({ev,key,step}){
 const bytes=fs.readFileSync(path.join(__dirname,'snowboots.wav'));
 const pcm=bytes.subarray(bytes.indexOf('data')+8);
 assert.equal(pcm.length,176000);
 const identities=[];
 for(let i=0;i<20;i++){
   let sum=0;
   for(const code of pcm.subarray(i*8800,(i+1)*8800)){
     const u=255-code,v=(((u&15)*8+132)<<((u>>4)&7))-132;
     sum+=v*v
   }
   assert(sum>1e8);identities.push(sum)
 }
 assert.equal(new Set(identities).size,20);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.14);
 const result=await ev(ids=>{
   const {s,c,v,draw,step}=review;
   const check=(ok,why)=>{if(!ok)throw Error('snow: '+why)};
   let land;
   const set=MarshAudio.setEnvironment;
   MarshAudio.setEnvironment=(a,b,g,t)=>{land=g;set(a,b,g,t)};
   c.runSeed=917;c.frontier.permit=5;c.roaming.settle();
   Object.assign(c.hero,{x:2953,y:-2916,moving:false,stride:0});
   Object.assign(s,{yaw:0,stowed:true});
   step(.14);MarshAudio.setEnvironment=set;
   const track=v.scene.getObjectByName('눈 위의 발자국');
   let road,loose;
   for(let i=0;i<130&&(!road||!loose);i++){
     for(let j=0;j<117;j++){
        const x=352+j*.33,z=-382+i*.29;
        if(land.footing(x,z,land.wet(x,z))!=='snow')continue;
        const dist=land.track(x,z);
        if(!road&&dist<.77)road=[x,z];
        if(!loose&&dist>3)loose=[x,z]
     }
   }
   check(road&&loose,'both surfaces');
   const paint=v.paint,orig=AudioBufferSourceNode.prototype.start,played=[],slots=[[],[]];
   const connect=AudioNode.prototype.connect,outputs=new WeakMap();
   AudioNode.prototype.connect=function(dest,...rest){
     outputs.set(this,dest);
     return connect.call(this,dest,...rest)
   };
   AudioBufferSourceNode.prototype.start=function(){
     const b=this.buffer;
     if(b?.length!==8800||b.sampleRate!==20000)return;
     let sum=0;for(const x of b.getChannelData(0))sum+=(x*32768)**2;
     const slot=ids.indexOf(sum);
     check(slot>=0,'unknown clip');
     const cut=outputs.get(this),volume=outputs.get(cut);
     check(cut?.type==='highpass'&&volume instanceof GainNode,'missing heel filter');
     const response=new Float32Array(2);
     cut.getFrequencyResponse(new Float32Array([104,2170]),response,new Float32Array(2));
     check(response[1]>.91,'missing grain');
     check(slot<10?response[0]<.083:response[0]>.18&&response[0]<.59,'wrong surface response '+response[0]);
     const row=slots[+(slot>=10)];
     check(!row.slice(-3).includes(slot),'repeated '+slot);
     row.push(slot);played.push({slot,rate:this.playbackRate.value})
   };
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     function play([x,z],packed,soft=false,run=false){
       Object.assign(c.hero,{x:(x-.103)*8,y:z*8,moving:true,running:run,stride:Math.PI});
       const n=played.length;
       MarshAudio.play('step',0,soft);
       check(played.length===n+1,'one boot');
       check((played[n].slot>=10)===packed,'surface '+[x,z,packed,played[n].slot]);
       return played[n].rate
     }
     for(const [p,q] of [[loose,false],[road,true]]){
       for(let i=0;i<18;i++)play(p,q);
       check(play(p,q,true)<play(p,q,false,true),'pace')
     }
     const [x,z]=loose;
     const frame=dt=>{s.time+=dt;c.now+=dt;draw(false,dt)};
     c.weather.snow=0;c.weather.wind=.06;
     Object.assign(c.hero,{stride:0,moving:false,running:false,x:(x-.117)*8,y:(z+.71)*8});
     Object.assign(s,{x:x-.117,z:z+.71});
     frame(2.15);
     check(!c.pressedSnow(x,z),'virgin snow');
     c.hero.stride=Math.PI;c.hero.y=z*8;s.z=z;frame(.189);
     check(track.visible&&track.userData.prints===1&&c.pressedSnow(x,z),'print and sound mismatch '+track.userData.prints);
     check(!c.pressedSnow(x+.23,z)&&!c.pressedSnow(x,z+.32),'near but missed');
     play(loose,true);
     c.weather.snow=1;
     for(let i=0;i<60;i++)frame(.125);
     check(track.visible&&!c.pressedSnow(x,z),'filled depression');
     play(loose,false);
     for(let i=0;i<52;i++)frame(.125);
     check(!track.visible&&!c.pressedSnow(x,z),'buried');
     return [slots.map(a=>a.length),localStorage.getItem('goldmarsh.expedition.v1')]
   }finally{v.paint=paint;AudioBufferSourceNode.prototype.start=orig;AudioNode.prototype.connect=connect}
 },identities);
 assert.deepEqual(result,[[21,21],'2D preserved']);
 console.log('20 snow boot takes, packed trail, missed, repeated and buried footprint',result)
};
