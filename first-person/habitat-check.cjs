// The same bridge, trees and pools that the player can reach on foot.
// Advance the rigs between rendered samples without moving the OS pointer.
module.exports=async function habitatCheck(ev){
 const summary=await ev(()=>{
   const {c,s,v,draw,e,step}=review,u=v.uniforms;
   const check=(condition,why)=>{if(!condition)throw Error(why)};
   const find=name=>v.scene.getObjectByName(name);
   const fisher=find('물가 물총새'),fish=find('여울의 은빛 물고기');
   const leaf=find('숲길 낙엽'),glow=find('갈대밭 반딧불이');
   const paint=v.paint,audio=MarshAudio.habitat,marks=c.marks;
   const events=[];
   const count=kind=>events.filter(a=>a.kind===kind).length;
   function aim(x,y){
     c.hero.x=x;c.hero.y=y;
     s.x=x/8;s.z=y/8;e.position.set(s.x,s.y+1.14,s.z)
   }
   function render(){
     v.paint=paint;draw(true);
     check(v.gpu.getContext().getError()===0,'habitat WebGL');
     v.paint=t=>{u.clock.value=t;v.beforePaint[0](e.position,t)}
   }
   function visit(x,y,hour){
     aim(x,y);step(.06);
     Object.assign(c.weather,{cover:.07,rain:0,wind:.12,wet:0,fog:0,snow:0,pulse:0});
     Object.assign(s,{crouch:true,track:false,run:0,walk:0,time:7});
     c.sun=Daylight.path(hour);aim(x,y);render();events.length=0
   }
   function tick(n){
     for(let i=0;i<n;i++){
       c.now+=.05;s.time+=.05;draw(false,.05);
       check(fisher.count<=fisher.instanceMatrix.count,'kingfisher instance overflow');
       check(leaf.count<=leaf.instanceMatrix.count,'litter instance overflow')
     }
   }
   try{
     c.marks=[];
     MarshAudio.habitat=(kind,x,z,k)=>{events.push({kind,x,z,k});audio(kind,x,z,k)};
     visit(160,439,.16);
     check(fisher.visible,'bridge perch');
     const perch=fisher.instanceMatrix.array[13],hand=u.wakes.value[0].set(19,54,7.1);
     tick(66);render();
     check(!fisher.visible&&count('plunge')===1,'submerged on first plunge');
     tick(10);render();
     check(fisher.visible&&count('rise')===1&&count('rush')===2,'return with catch');
     check(u.impulses.value.slice(4).filter(a=>a.z>=10.2&&a.z<=10.6).length===2&&hand.z===7.1,'independent splash slots');
     // The bird makes a little hop as it turns back around.
     tick(31);render();
     const withCatch=fisher.count;
     check(Math.abs(fisher.instanceMatrix.array[13]-perch)<.002,'return to same post');
     tick(44);
     check(withCatch>fisher.count&&count('fisher')===2,'swallow before second call');
     const eventsAtRest=events.length;draw(false,0);
     check(events.length===eventsAtRest,'no sound on redraw');
     s.shots++;tick(50);check(!fisher.visible,'depart after shot');
     visit(189,438,.177);tick(31);
     check(count('bunting')===1,'quiet observer hears bunting');
     s.crouch=false;tick(12);
     check(count('flutter')>=3,'staggered takeoff');
     visit(234,55,.17);tick(3);
     check(leaf.visible,'leaves near birches');
     const traverse=()=>{
       for(let i=1;i<50;i++){aim(234+i*.7,55+i*.09);tick(1)}
       tick(28);return events.filter(a=>a.kind==='litter')
     };
     const dry=traverse(),rest=leaf.instanceMatrix.array.slice();
     tick(12);
     check(dry.length>0&&count('litter')===dry.length&&rest.every((v,i)=>v===leaf.instanceMatrix.array[i]),'settled litter stays quiet');
     visit(234,55,.17);c.weather.wet=1;
     const wet=traverse();
     check(wet.length>0&&wet[0].k<dry[0].k*.5,'soft wet litter');
     visit(288,458,.821);
     tick(80);render();
     check(fish.visible&&fish.position.y>.29&&count('rise')===1,'fish breaks surface at dusk');
     tick(24);
     const jump=events.filter(a=>a.kind==='rise'||a.kind==='plunge');
     check(!fish.visible&&jump.length===2&&jump[1].kind==='plunge'&&
       Math.abs(Math.hypot(jump[0].x-jump[1].x,jump[0].z-jump[1].z)-1.2)<.01,'separate launch and landing');
     visit(288,458,.821);c.weather.rain=.76;tick(100);
     check(!count('rise'),'no fish jumps in heavy rain');
     visit(288,458,.821);tick(50);s.shots++;tick(90);
     check(!count('rise'),'gunshot interrupts waiting fish');
     visit(209,435,1.041);
     const waves=glow.material.uniforms.eddies.value;
     check(glow.visible&&glow.geometry.drawRange.count>0&&!fisher.visible,'night bank');
     function move(x,crouch){
       s.crouch=crouch;aim(x,435);tick(2);render();
       return waves.find(a=>a.z===s.time&&a.x===x/8)
     }
     const quiet=move(217,true),normal=move(225,false);
     check(quiet&&normal&&quiet.w<normal.w,'smaller disturbance when crouching');
     s.shots++;tick(1);render();
     check(waves[0].z===s.time&&waves[0].w>normal.w,'wide disturbance on shot');
     return {dry:dry.length,wet:wet.length,catchParts:withCatch,breach:jump.map(a=>a.kind),
       glow:[quiet.w,normal.w,waves[0].w]}
   }finally{
     c.marks=marks;v.paint=paint;MarshAudio.habitat=audio
   }
 });
 // Probe the Web Audio routes in the running game. Turn sounds left and
 // right, reject distant and muted calls, and keep the two songs apart.
 summary.stereo=await ev(async()=>{
   const {s,c}=review,play=MarshAudio.habitat,pan=[];
   const until=ms=>new Promise(r=>setTimeout(r,ms));
   await until(1550);
   const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect;
   let voice=0,record=false;
   try{
     AudioNode.prototype.connect=function(...args){
       if(record&&this instanceof StereoPannerNode)pan.push(this.pan.value);
       return connect.apply(this,args)
     };
     AudioBufferSourceNode.prototype.start=function(...args){
       // Calls play a whole clip. The litter uses short slices of the noise bed.
       if(record&&args.length===1&&this.buffer?.sampleRate===24000)voice++;
       return start.apply(this,args)
     };
     const x=c.hero.x/8,z=c.hero.y/8,dx=2*Math.cos(s.yaw),dz=2*Math.sin(s.yaw);
     for(const kind of ['bunting','fisher']){
       if(voice)await until(1550);
       MarshAudio.mute(true);record=true;
       play(kind,x+dx,z+dz);
       record=false;MarshAudio.mute(false);
       record=true;play(kind,x+50,z);play(kind,x+dx,z+dz);
       play(kind==='fisher'?'bunting':'fisher',x+dx,z+dz);
       record=false
     }
     record=true;play('litter',x-dx,z-dz);record=false;
     if(voice!==2||pan.length!==3||pan[0]<.5||pan[1]<.5||pan[2]>-.5)
       throw Error('habitat sound routing '+[voice,...pan]);
     return pan.map(n=>+n.toFixed(2))
   }finally{
     AudioNode.prototype.connect=connect;AudioBufferSourceNode.prototype.start=start;
     MarshAudio.mute(false)
   }
 });
 console.log('멧새와 물총새 · 낙엽 · 물고기 도약 · 반딧불이 반응',summary)
}
