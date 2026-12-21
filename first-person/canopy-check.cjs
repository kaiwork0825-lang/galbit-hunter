// Run the actual voice scheduler and packed recordings over 8 regions.
// No Web Audio or wall clock throttling is needed for distribution checks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=function testCanopy(){
 let zone=0,seed=705891,yaw=0;
 const limits=new Map(),layers=[],events=[],used=new Set();
 const random=(l,h)=>l+(h-l)*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const layer=()=>{
    const f={bus:{gain:{value:0}},pan:{pan:{value:0}}};
    layers.push(f);return f
 };
 const ctx={currentTime:0,createBuffer(m,n,hz){
   assert(m===1&&hz===16000&&n>=12928);
   const data=new Float32Array(n);
   return {length:n,duration:n/hz,getChannelData(){return data}}
 },createBiquadFilter(){return {frequency:{},Q:{},connect(bus){this.bus=bus}}},createBufferSource(){
    return {playbackRate:{},connect(out){this.output=out},start(t){
      assert(t>ctx.currentTime);
      const data=this.buffer.getChannelData();
      if(!used.has(this.buffer)){
        used.add(this.buffer);
        const peak=data.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
        assert(peak>.19&&peak<.88,'peak '+peak);
        assert(!data[0]&&!data[data.length-1])
      }
      this.play=t;events.push(this)
    },stop(t){this.stopped=t}}
 }};
 const ease=(p,value)=>{assert(Number.isFinite(value));p.value=value};
 const right=(dx,dz)=>dx*Math.cos(yaw)+dz*Math.sin(yaw);
 const fn=Function('ctx','ease','Districts','Marsh','unit','random','const fieldRecording='+require('./field-recordings.cjs')+';return '+require('./canopy-sound.cjs'))
    (ctx,ease,{index:()=>zone},{shore:(x,z)=>Math.hypot(x,z)-88},v=>Math.max(0,Math.min(1,v)),random);
 const raw=fs.readFileSync(path.join(__dirname,'canopy.wav'));
 const mixer=fn(raw.subarray(raw.indexOf('data')+8).toString('base64'),layer,right);
 const near=Array.from({length:48},(_,i)=>({x:Math.sin(i)*(.417*i+6),z:Math.cos(i)*(.417*i+6),h:i%7+5,wood:i%3}));
 const s={hero:{x:0,y:0},weather:{rain:0,snow:0}},nightCuts=new Set([22240,26048,26800,17920,17168,16304]);
 const wetCuts=new Set([41600,30096,39360]);
 assert.equal(mixer.call(s,[],0,0,0),undefined);
 let pairs=0,solo=0,rests=0,turns=0;
 for(zone=0;zone<8;zone++){
    mixer.reset();ctx.currentTime+=2;
    const seen=new Set();
    for(let n=0;n<160;n++){
       const dusk=n%5===0,wet=n%2;
       events.length=0;yaw=0;
       const r=mixer.call(s,near,wet,.68,+dusk);
       assert(r&&r.end>ctx.currentTime&&r.wait>1000*(r.end-ctx.currentTime+2.7));
       assert(events.length>0&&events.length<=2);
       for(const e of events){
          const n=e.buffer.length;seen.add(e.buffer);
          // Two cuts share the same duration. Compare the actual sample under
          // the first syllable with the encoded source in that case.
          if(n===17920){
            const encoded=raw[raw.indexOf('data')+8+(dusk?582480:154208)+4728];
            const u=255-encoded,v=(((u&15)*8+132)<<((u>>4)&7))-132;
            assert.equal(e.buffer.getChannelData()[4728],(u&128?-v:v)/32768)
          }else assert(dusk===nightCuts.has(n),'wrong time '+n);
          if(wetCuts.has(n))assert(wet&&[0,1,4,7].includes(zone),'reed dry '+zone)
       }
       const a=layers[0].pan.pan.value,vol=layers[0].bus.gain.value;
       assert(Math.abs(a)<1&&vol>.006&&vol<.15);
       ctx.currentTime+=.073;yaw=Math.PI;mixer.update(s,0,0);
       assert(Math.abs(layers[0].pan.pan.value+a)<.009,'source moves');
       turns++;
       if(events.length===2){
         pairs++;
         const [u,v]=events;
         assert(v.play-u.play-u.buffer.duration/u.playbackRate.value>.724,'overlap')
       }else solo++;
       if(n%3===0){
         mixer.silence(3.14);
         assert(events.every(e=>e.stopped<=ctx.currentTime+.22));
         assert.strictEqual(layers[0].bus.gain.value,0);
         ctx.currentTime+=2.9;
         assert(!mixer.call(s,near,wet,.52,+dusk));
         rests++
       }
       ctx.currentTime+=r.wait/1000
    }
    limits.set(zone,seen.size);assert(seen.size>=15,'distribution '+zone+' '+seen.size)
 }
 // A visible pine bird takes its call away even if the tree is kept
 // alive by a second visit to the same terrain tile.
 zone=2;ctx.currentTime+=2;mixer.reset();ctx.currentTime+=2;
 events.length=0;
 const seat=near[0].pineSeat={x:-6,z:7,h:5.8,live:true};
 mixer.call(s,near,0,.877,0);
 assert.equal(typeof seat.song,'function');
 const first=events[0];let bill=0;
 const frame=seat.song.echo;
 assert(!frame(),'a scheduled note must not be heard in advance');
 for(let i=0;i<40;i++){ctx.currentTime=first.play+i*.013;bill=Math.max(bill,seat.song())}
 const witness=frame(),[ms,take,rate]=witness.notes[0];
 assert.equal(ms,0);assert.equal(witness.bird,'nuthatch');
 assert.equal(rate,first.playbackRate.value);
 assert.equal(mixer.clip(take),first.buffer,'replay must use the photographed performance');
 assert(bill>.3);seat.live=false;mixer.update(s,0,0);
 assert(!frame(),'no stale photo sound after takeoff');
 assert(first.stopped&&seat.song===null&&layers[0].bus.gain.value===0,'call ends on takeoff');
 assert.equal(used.size,26);assert(pairs>223&&solo>556);
 console.log('지역별 새소리 · 실제 녹음, 낮과 밤, 물가, 고개 돌리기, 연달아 울기와 신호 양보',used.size,{turns,solo,pairs,rests,variants:[...limits.values()]})
};
if(require.main===module)module.exports();
