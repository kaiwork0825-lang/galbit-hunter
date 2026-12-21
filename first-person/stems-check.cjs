const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function stems({ev,key,step}){
 const b=fs.readFileSync(path.join(__dirname,'foliage.wav')),raw=b.subarray(b.indexOf('data')+8);
 const stamps=[];
 for(let offset=0;offset<raw.length;offset+=14400){
   let sum=0;
   for(const code of raw.subarray(offset,offset+14400)){
     const u=255-code,v=(((u&15)*8+132)<<((u>>4)&7))-132;
     sum+=v*v
   }
   stamps.push(sum)
 }
 assert.equal(new Set(stamps).size,12);
 await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const result=await ev(stamps=>{
   const {game,c,v,step,ui,s}=review;
   const call=MarshAudio.stems,original=AudioBufferSourceNode.prototype.start,paint=v.paint;
   const blade=v.scene.getObjectByName('스친 이삭과 이슬');
   const takes=[],heard=[],flows=[],oldLand=MarshAudio.setEnvironment;
   let sample=false,land;
   const check=(ok,label)=>{if(!ok)throw Error(label)};
   MarshAudio.setEnvironment=(a,b,g,t)=>{land=g;oldLand(a,b,g,t)};
   step(.083);MarshAudio.setEnvironment=oldLand;
   AudioBufferSourceNode.prototype.start=function(){
      const b=this.buffer;
      if(b?.sampleRate===20000&&b.length===12000)flows.push(b);
      if(!sample)return;
      const buf=this.buffer;
      check(buf.sampleRate===24000&&buf.length===14400,'wrong stem recording');
      let sum=0;for(const q of buf.getChannelData(0))sum+=(q*32768)**2;
      const n=stamps.indexOf(sum);
      check(n!==-1,'invalid µ-law slice');takes.push(n)
   };
   MarshAudio.stems=(...a)=>{
     sample=true;
     try{call(...a)}finally{sample=false}
     heard.push([s.time,...a])
   };
   try{
     check(c.runSeed===917,'river fixture');
     for(const [i,lo,hi] of [[0,0,6],[1,6,9],[2,9,12]]){
       let prev=-1;
       for(let j=0;j<18;j++){
          MarshAudio.stems(i,.07,.5,2.9,.1);
          const id=takes.at(-1);
          check(id>=lo&&id<hi&&prev!==id,'type or repetition '+id);
          prev=id
       }
     }
     MarshAudio.mute(true);MarshAudio.stems(1,0,1,3,0);MarshAudio.mute(false);
     check(takes.length===54,'foliage on mute');
     ui.hide=true;c.frontier.permit=7;c.roaming.settle();c.peril.grace=540;
     const simulate=t=>{v.uniforms.clock.value=t};
     let stamp=37;
     function at(x,z,yaw,slow=false){
       v.paint=paint;
       Object.assign(c.hero,{x:x*8,y:z*8});game.reset();
       Object.assign(s,{stowed:true,down:1,time:stamp,spent:stamp,yaw,pitch:-.26,crouch:slow});
       game.camera(0);step(.07);review.draw(true);
       stamp+=41;v.paint=simulate;heard.length=takes.length=0
     }
     function walk(n){
       let high=0,wet=0,sides=0;
       flows.length=0;
       let splash=s.splash;
       for(let i=0;i<n;i++){
          const count=heard.length;
          step(.08,{x:0,z:1,shift:false});
          if(s.splash!==splash){
             const p=s.splash;
             wet++;sides|=p.side<0?1:2;
             check(land.wet(p.x,p.z)&&!land.deck(p.x,p.z),'wave on solid land');
             check(p.deep>=0&&p.deep<=1&&v.uniforms.wakes.value.some(q=>
               q.x===p.x&&q.y===p.z&&q.z===p.time),'wake detached from boot');
             splash=p
          }
          check(flows.length===wet,'water sound without a footfall '+[flows.length,wet]);
          if(heard.length!==count){
             const item=v.lastStem;
             check(item&&item.t===s.time,'missing contact');
             let same=false;
             v.visitStems(s.x,s.z,1.93,q=>{if(q===item.point)same=true});
             check(same,'unloaded plant');
             check(Math.abs(item.pan)<=.71,'bad pan')
          }
          high=Math.max(high,blade.count)
       }
       check(flows.every((q,i)=>q!==flows[i-1]&&q!==flows[i-2]),'same wake twice');
       const stop=heard.length;
       for(let i=0;i<25;i++){
          s.yaw+=.108;step(.08,{x:0,z:0,shift:false})
       }
       check(flows.length===wet&&splash===s.splash&& !blade.visible&&heard.length===stop,'continued after stopping');
       check(takes.length===stop,'recorded samples do not match visual contacts');
       for(let i=1;i<heard.length;i++)check(heard[i][0]-heard[i-1][0]>=.35,'overlapping brushes');
       const types=Array.from(new Set(heard.map(e=>e[1]))).sort();
       const peak=Math.max(0,...heard.map(e=>e[3])),pans=heard.map(e=>e[2]);
       return {count:stop,types,high,wet,sides,peak:+peak.toFixed(3),left:Math.min(0,...pans),right:Math.max(0,...pans)}
     }
     at(12.829,-332.703,1.61);
     const lake=walk(102);
     check(lake.wet>=5&&lake.sides===3&&lake.high>0&&lake.types.includes(1)&&lake.count>2&&lake.left<-.05&&lake.right>.05,'reeds '+JSON.stringify(lake));
     at(-314.214,-7.288,3.01);
     const bank=walk(99);
     check(bank.types.includes(0)&&bank.types.includes(2),'river '+JSON.stringify(bank));
     at(-314.214,-7.288,3.01,true);
     const quiet=walk(195);
     check(quiet.count>0&&quiet.peak<bank.peak*.73,'sneak '+JSON.stringify(quiet));
     const spans=land.bridges.filter(b=>b.length>60);
     const span=spans.find(p=>Districts.index(p.x,p.y)===0)||spans[0];
     at((span.x+span.u)/16,(span.y+span.v)/16,Math.atan2(span.dx,-span.dy));
     check(land.deck(s.x,s.z),'bridge position');
     const deck=walk(7);
     check(deck.wet===0&&deck.count===0,'bridge brushing');
     for(const p of land.steps)check(land.footing(p.x,p.z,true)==='stone','splashes on stepping stone');
     return {bank,lake,quiet,bridge:deck.count,save:localStorage.getItem('goldmarsh.expedition.v1')}
   }finally{v.paint=paint;MarshAudio.stems=call;AudioBufferSourceNode.prototype.start=original}
 },stamps);
 assert.equal(result.save,'2D preserved');
 console.log('옷깃과 풀 12종 · 양쪽 스테레오 · 실제 풀과 몸의 접촉 · 추적과 정지 · 다리 · 음소거',result)
};
