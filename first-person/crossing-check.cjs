const assert=require('node:assert/strict');
module.exports=async function crossing({ev,key}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const result=await ev(()=>{
   const {c,v,game,s,step}=review;
   const ok=(v,msg)=>{if(!v)throw Error(msg)};
   const g=document.querySelector('#hud').getContext('2d'),text=g.fillText;
   const sound=MarshAudio.grove,paint=v.paint,words=[],cues=[];
   g.fillText=function(label,...args){words.push(label);return text.call(this,label,...args)};
   MarshAudio.grove=(name,...args)=>{cues.push(name);return sound(name,...args)};
   try{
     c.runSeed=917;c.frontier.permit=7;c.peril.grace=300;c.roaming.settle();
     c.tale=Tale.create(c,c.tale.events,false);
     const t=c.tale,q=t.q;
     Object.assign(q,{chapter:7,index:2,guide:true,rifle:true,marks:[],visits:[2,4,3],
       read:['marsh','post','echo','lair','charcoal'],pin:null});
     t.cat.bind();
     const a=t.cat.actor;
     const channel={x:a.x,y:a.y};
     Object.assign(c.hero,{x:a.x-62,y:a.y+58});
     Object.assign(s,{stowed:true,permit:7,time:21,down:1,yaw:.718,pitch:-.162,crouch:false});
     c.hintTime=0;
     const rig=()=>v.scene.children.find(m=>m.name==='tiger'&&Math.hypot(m.position.x-a.x/8,m.position.z-a.y/8)<.01);
     step(.055);game.act('KeyC');
     v.paint=t=>{v.uniforms.clock.value=t};
     const u=v.uniforms,front=u.breastWave.value;
     let rise=0,wet;
     for(let j=0;j<65;j++){
       step(.04);
       const r=rig();
       ok(r&&Marsh.shore(a.x,a.y)<-19&&r.position.y<-.59,'deep channel');
       const skull=r.getObjectByName('Skull');
       const nose=skull.localToWorld(v.eye.position.clone().set(0,-2,11));
       ok(nose.y>.031&&nose.y<.54,'muzzle '+nose.y);
       if(front.w>.17){
         rise++;
         const d=Math.hypot(front.x-a.x/8,front.y-a.y/8);
         ok(d>.83&&d<1.06,'wave originates ahead of the shoulders')
       }
       if(j===42){
         const coat=r.getObjectByName('Face').material;
         wet=coat.color.r;
         ok(wet<.81&&coat.name==='물 먹은 털','unshared wet fur')
       }
       if(j<35)ok(!t.cat.listen?.heard,'ambush waits two seconds')
     }
     const ear=t.cat.listen;
     const area=u.swimArea.value,trace=u.swimTrace.value;
     ok(area.w>=5&&Math.hypot(trace[0].x-a.x/8,trace[0].y-a.y/8)<.002,'swim track starts on the swimming body');
     const point=trace[2].clone();
     for(let n=1;n<=area.w;n++){
       const b=trace[n],f=trace[n-1];ok(b.z>f.z&&b.z-f.z<.52,'sample times');
       ok(Math.hypot(b.x-f.x,b.y-f.y)<1.79,'no stretched trail')
     }
     ok(rise>50&&ear?.bearing&&ear.heard.includes('물 튀는 소리'),'stereo cue '+JSON.stringify(ear));
     ok(cues.includes('swimStroke')&&cues.includes('bowWater')&&!cues.includes('squelch'),'water only '+cues);
     ok(words.includes('귀 기울이는 중')&&words.includes(ear.heard),'hearing HUD');
     s.yaw+=2.3;step(.072);
     ok(t.cat.listen?.bearing===ear.bearing,'coarse bearing held');
     ok(trace.some(b=>b.x===point.x&&b.y===point.y&&b.z>point.z),'the earlier crest stays where it was');
     game.act('KeyC');step(.073);
     ok(!t.cat.listen,'standing resets hearing');
     // Look across the bank first, then walk this same rig into the dry.
     // A material shared with the dry master would change the whole herd.
     let land;
     for(const site of t.cat.sites())if(Marsh.shore(site.x,site.y)>20){land=site;break}
     Object.assign(c.hero,{x:land.x+6,y:land.y+12});
     Object.assign(a,{x:land.x,y:land.y,state:'idle',vx:0,vy:0});
     v.eye.position.set(c.hero.x/8,1.5,c.hero.y/8);
     game.animals.update(.073);
     const dry=rig();
     ok(dry&&dry.position.y>.089,'standing on dry ground');
     const coat=dry.getObjectByName('Face').material;
     const active=()=>Math.hypot(front.x-a.x/8,front.y-a.y/8)<2&&front.w>.04;
     ok(coat.color.r<.85&&!active(),'wet fur and no lingering bow wave');
     const lastWater=trace[0].clone();
     for(let i=0;i<120;i++)game.animals.update(.1);
     ok(!area.w||Math.hypot(area.x-lastWater.x,area.y-lastWater.y)>1,'the last wake fades out');
     ok(coat.color.r>.95,'gradual drying');
     const trail=v.scene.getObjectByName('반달귀가 걸은 길');
     const m={x:3887,y:161,age:46,life:205,dx:.953,dy:-.303};
     q.last=null;q.marks=[{...m,x:3888,dx:-m.dx,dy:-m.dy,age:93},m];
     Object.assign(c.hero,{x:m.x-19,y:m.y+9});
     s.yaw=1.274;s.pitch=-.6;
     if(!c.tracking)game.act('KeyQ');
     step(.328);
     ok(trail.visible&&t.cat.tread===m&&t.cat.reading>.2&&t.cat.reading<.89&&!q.last,'newest tread under study');
     ok(u.pressed.value.w>0,'pressed grass');
     const attr=trail.geometry.attributes;
     const count=()=>trail.geometry.drawRange.count/6;
     const split=count();
     for(let j=0;j<split;j++){
       const k=4*j,x0=attr.position.getX(k),z0=attr.position.getZ(k);
       const x1=attr.position.getX(k+2),z1=attr.position.getZ(k+2);
       ok([x0,z0,x1,z1].every(Number.isFinite)&&x1-x0<=.501&&z1-z0<=.501,'cell bounds');
       ok(attr.position.getY(k)===attr.position.getY(k+2),'sheet lies flat')
     }
     v.paint=paint;step(.373);
     ok(q.last?.x===m.x&&q.last.y===m.y&&count()<split,'read, ring cleared, pin stored');
     const stable=count();
     q.marks=[m];step(.073);ok(count()===stable,'doubled path hidden');
     t.guide(false);step(.064);
     ok(!trail.visible&&!u.pressed.value.w,'hide overlay and release grass');
     ok(!v.gpu.getContext().getError()&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved','render or save');
     t.guide(true);
     const bark=[],start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
     let fade;
     AudioBufferSourceNode.prototype.stop=function(t){
        if(this.buffer?.length===22080)fade=t-this.context.currentTime;
        return stop.call(this,t)
     };
     AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.sampleRate===20000&&[22080,28400].includes(this.buffer.length))
          bark.push([this.buffer.length,this.playbackRate.value]);
        return start.apply(this,args)
     };
     try{
       const alert=(d,before)=>{
         Object.assign(c.hero,{x:channel.x-d,y:channel.y,moving:false,sneak:false});
         Object.assign(a,channel,{alive:true,injured:false,vx:0,vy:0,mode:before,state:'idle',time:.001,alert:1.08});
         c.peril.grace=0;c.peril.revive=0;c.threat=null;c.shelter=null;
         Threats.begin(c,.012);cues.length=0;
         t.cat.step(.021,.021);
         // Listening hands off to stalking, and the next tick tests reach.
         if(a.mode==='stalk')t.cat.step(.021,.021);
         return cues.slice()
       };
       const raised=alert(91,'patrol');
       ok(raised.includes('bowWater')&&!raised.includes('prowl'),'wet rustle '+raised);
       const far=alert(93,'listen');
       ok(far.includes('rumble')&&!far.includes('snarl'),'stalking voice '+far);
       const close=alert(48,'listen');
       ok(close.includes('snarl')&&!close.includes('rumble')&&a.mode==='snarl','one throat '+close);
       ok(bark.length===2&&bark[0][0]===22080&&bark[1][0]===28400,'two recordings '+bark);
       ok(fade>.09&&fade<.133,'same mouth closes '+fade);
       return {wet,dry:coat.color.r,heard:ear.heard,rise,raised,far,close,bark,fade}
     }finally{AudioBufferSourceNode.prototype.start=start;AudioBufferSourceNode.prototype.stop=stop}
   }finally{g.fillText=text;MarshAudio.grove=sound;v.paint=paint}
 });
 assert(result.rise>50);
 console.log('깊은 물의 반달귀 · 주둥이 높이와 물살 · 젖은 털이 마르는 시간 · 잠복한 방향과 해제',result)
}
