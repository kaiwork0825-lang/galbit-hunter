// Exercise the outdoor effects on a new, isolated save. No mouse events.
module.exports=async function natureCheck({ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.16);
 const result=await ev(()=>{
   const {c,s,e,v,draw,step,ui,game}=review;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   const gl=v.gpu.getContext(),u=v.uniforms;
   const bird=v.scene.getObjectByName('갈대숲 멧새');
   const fireflies=v.scene.getObjectByName('갈대밭 반딧불이');
   const mist=v.scene.getObjectByName('물안개');
   Object.assign(s,{stowed:true,down:1,crouch:true});
   ui.hide=true;
   function visit(x,y){
     Object.assign(c.hero,{x,y});step(.07);
     e.position.set(x/8,s.y+1.61,y/8);
     e.fov=59;e.updateProjectionMatrix()
   }
   function view(hour,t,rain=0){
     Object.assign(c.weather,{cover:.07,rain,wind:.23,wet:0,fog:0,snow:0,pulse:0,cloud:6,drift:3});
     c.sun=Daylight.path(hour);s.time=t;draw(true);
     check(!gl.getError(),'outdoor WebGL pass')
   }
   visit(209,435);view(.34,5);
   check(bird.visible&&bird.count>0&&!mist.visible&&!fireflies.visible,'dry midday');
   const perch=bird.instanceMatrix.array[13];
   s.shots++;view(.34,5.4);
   check(bird.visible&&bird.instanceMatrix.array[13]>perch+.25,'bird takes flight');
   view(1.041,8);
   check(!bird.visible&&fireflies.visible&&fireflies.geometry.drawRange.count>0,'night bank');
   view(1.041,9,.9);check(!fireflies.visible,'rain stops fireflies');
   visit(317,393);view(.29,10);
   const swim=v.beforePaint[0],b=u.shoals.value[0];
   for(let i=1;i<=60;i++)swim(e.position,10+i/60);
   check(b.w>.2,'nearby fish');
   const radius=()=>Math.sqrt(b.z);
   const rest=radius();u.wakes.value[0].set(b.x,b.y,11);
   for(let i=1;i<=30;i++)swim(e.position,11+i/60);
   const panic=radius();
   for(let i=31;i<=240;i++)swim(e.position,11+i/60);
   check(panic>rest+.2&&panic>radius()+.2,'fish scatter and regroup');
   visit(251,420);
   const face=yaw=>{e.rotation.set(-6*Math.PI/180,-yaw*Math.PI/180,0,'YXZ');e.updateMatrixWorld()};
   face(116);view(.105,16);
   check(mist.visible&&mist.geometry.instanceCount>0,'dawn mist over water');
   const frame=()=>{
     const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
     gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);
     return a
   };
   // One quarter of a pixel of camera rotation. Count abrupt luma changes
   // and ensure the result still contains many distinct high-contrast edges.
   const a=frame(),matrix=u.toMirror.value.clone();
   face(116.046);v.paint(16,false);
   const b2=frame();
   check(matrix.equals(u.toMirror.value),'small turn reuses reflection');
   const luma=(a,i)=>a[i]*.25+a[i+1]*.625+a[i+2]*.125;
   let changed=0,edges=0;
   for(let i=4;i<a.length;i+=4){
     if(Math.abs(luma(a,i)-luma(b2,i))>28)changed++;
     if(Math.abs(luma(a,i)-luma(a,i-4))>28)edges++;
   }
   check(edges>3000&&changed>0&&!gl.getError(),'detailed moving view');
   if(v.gpu.capabilities.maxSamples>=4)check(changed<9200,'subpixel shimmer '+changed);
   const shoalMetres=[rest,panic,radius()].map(x=>+x.toFixed(2));
   const butterflies=v.scene.getObjectByName('들꽃 나비');
   visit(235,509);view(.29,18);
   check(butterflies.visible&&butterflies.count>0,'active flower visits');
   view(.29,19,.9);
   check(!butterflies.visible,'butterflies shelter in rain');
   visit(350,389);view(.26,20);
   const crane=c.marks.find(a=>a.kind==='crane');
   const calls={wade:0,crackle:0,drip:0,frog:0,forage:0,hoof:0};
   const feeding=[],ground=new Set(),dives=[];
   let caller;
   for(const k of Object.keys(calls)){
     const play=MarshAudio[k];
     MarshAudio[k]=(...args)=>{
       calls[k]++;
       if(k==='frog')caller={x:args[0],z:args[1]};
       if(k==='wade'&&args[2]===.52)dives.push(args);
       if(k==='forage')feeding.push(args[0]);
       if(k==='hoof')ground.add(args[4]);
       play(...args)
     }
   }
   // Count only this rig. Another resident can cross the shallows
   // during a randomly generated expedition, even with this crane aloft.
   const population=c.marks;c.marks=[crane];
   Object.assign(crane,{x:356,y:412,flight:0,alive:true,state:'walk',vx:-1,vy:0,face:-1});
   game.animals.update(0);
   const walk=()=>{
     for(let i=0;i<60;i++){
       crane.x-=7/30;s.time+=1/30;u.clock.value=s.time;game.animals.update(1/30)
     }
   };
   const toes=u.impulses.value.slice(4);
   const hand=u.wakes.value[0].set(44,51,20);
   walk();v.beforePaint[0](e.position,s.time);
   check(calls.wade>=2&&toes.some(p=>p.z>=20&&p.w>0&&p.w<1)&&hand.z===20,'wading and independent wakes');
   const wading=calls.wade;
   crane.x=356;crane.flight=10;walk();
   c.marks=population;
   check(calls.wade===wading,'airborne crane stays quiet');
   // Advance the game effects without a full GPU draw for every step.
   const paint=v.paint;
   const advance=(frames=60)=>{
     v.paint=()=>{u.clock.value=s.time};
     try{
       for(let i=0;i<frames;i++){c.now+=.08;s.time+=.08;draw(false,.08)}
     }finally{v.paint=paint}
   };
   visit(483,388);view(.29,26);c.weather.wet=.96;advance();
   check(calls.drip>0,'wet canopy after shower');
   visit(287,222);view(1.08,32);advance();
   check(calls.crackle>0,'wood pop on burst');
   const frogs=v.scene.getObjectByName('물가 청개구리');
   const spray=v.scene.getObjectByName('여울 물보라');
   caller=null;dives.length=0;
   visit(224,387);view(.85,38);
   Object.assign(s,{x:224/8,z:387/8,crouch:true,track:false,run:0});
   view(1.041,39);advance(27);
   check(frogs.visible&&calls.frog>0&&caller,'croaking frog on rock');
   const prior=calls.wade;
   // Changing evidence sites replace some shoreline rocks. Walk up to
   // the perch that actually called. A second rock can be 3 m farther
   // down the bank (for example on survey seed 9).
   const faceBank=Math.atan2(s.z-caller.z,s.x-caller.x);
   Object.assign(s,{x:caller.x+1.18*Math.cos(faceBank),z:caller.z+1.18*Math.sin(faceBank),crouch:false});
   let wet=false;
   for(let i=0;i<13;i++){advance(1);wet||=spray.count>0}
   const landed=dives.find(([x,z])=>Math.abs(Math.hypot(x-caller.x,z-caller.z)-1.16)<.002);
   check(wet&&calls.wade>prior&&landed&&toes.some(p=>p.z>41&&
     Math.hypot(p.x-landed[0],p.y-landed[1])<.002)&&hand.z===20,
     'frog jumps into shallows '+JSON.stringify({caller,wet,dives,seed:c.runSeed}));
   visit(244,509);view(.24,44);
   check(!frogs.visible,'daytime shelter');
   // The route to the shore can alert a second deer on a new survey
   // seed. Count only the controlled deer's grass and alarm sequence.
   feeding.length=0;ground.clear();
   const deer=c.marks.find(a=>a.kind==='deer');
   c.marks=[deer];
   Object.assign(deer,{uid:'nature.deer',x:244,y:480,flight:0,warning:0,alive:true,face:1,
     state:'graze',activity:'forage',phase:0});
   game.animals.update(0);advance(56);
   check(feeding.includes('pluck'),'cropping grass');
   const alertStart=feeding.length;
   deer.state='alert';advance(14);
   check(feeding.slice(alertStart).filter(k=>k==='sniff').length===1,'one alert response '+JSON.stringify(feeding.slice(alertStart)));
   const beforeDrink=feeding.length;
   deer.state='graze';deer.activity='drink';advance();
   check(feeding.length===beforeDrink,'drinking without grazing sounds');
   Object.assign(deer,{state:'walk',vx:1,vy:0,x:226});
   game.animals.update(0);
   for(let i=0;i<64;i++){deer.x+=.75;advance(1)}
   check(ground.has('grass')&&ground.has('earth'),'hoof contacts on grass and earth');
   const still=calls.hoof;
   deer.state='idle';advance(8);
   check(calls.hoof===still,'hoof sounds cease at rest');
   c.marks=population;
   draw(true);check(!gl.getError(),'water and air WebGL');
   return {shoalMetres,changed,edges,calls}
 });
 console.log('대낮과 새벽 물안개 · 멧새 이륙 · 비와 반딧불이 · 피라미와 파문 · 미세 회전',result)
 if(process.argv.includes('--nature')){
   const peak=await ev(async()=>{
     const meter=window.fieldMeter;
     if(!meter||MarshAudio.state()!=='playing')throw Error('no game audio');
     const samples=new Float32Array(meter.fftSize);
     let peak=0;
     for(let i=0;i<7;i++){
       await new Promise(r=>setTimeout(r,85));
       meter.getFloatTimeDomainData(samples);
       for(const x of samples)peak=Math.max(peak,Math.abs(x))
     }
     if(!(peak>.0001&&peak<1))throw Error('invalid master signal '+peak);
     MarshAudio.mute(true);
     if(MarshAudio.state()!=='muted')throw Error('mute');
     MarshAudio.mute(false);
     return peak
   });
   console.log('꽃밭 나비 · 두루미 · 물보라 · 청개구리 · 사슴의 채식과 발굽 · 낙숫물 · 불티 · 게임 출력과 음소거',peak)
 }
}
