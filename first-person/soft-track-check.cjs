// The game owns every pose, sound trigger and contact point. Replay short
// paths over a fixed snow patch to compare all rigs on the same footing.
module.exports=async function softTracks({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const result=await ev(()=>{
   const {game,c,v,s,step,ui}=review;
   const {marks,particles,contact,wear}=v.trackTest;
   const {animals}=game;
   const simulate=t=>{v.uniforms.clock.value=t};
   const paint=v.paint,sceneMotion=animals.update,hoof=animals.onHoof,paw=animals.onPaw;
   const env=MarshAudio.setEnvironment;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   let land;
   MarshAudio.setEnvironment=(a,b,g,t)=>{land=g;env(a,b,g,t)};
   step(.07);MarshAudio.setEnvironment=env;
   const {footing,height,wet,deck}=land;
   const impacts=[],sound=[],herd=[];
   animals.onPlant=(...a)=>{impacts.push(a);return contact(...a)};
   animals.onHoof=(x,z,speed,size,surface)=>sound.push([x,z,surface]);
   animals.onPaw=(kind,x,z,speed,size,surface)=>sound.push([x,z,surface]);
   animals.update=dt=>{
     const prev=c.marks;
     try{c.marks=herd;sceneMotion(dt)}finally{c.marks=prev}
   };
   const run=(snow=0,rain=0,dt=.05)=>{
     Object.assign(c.weather,{cover:snow||rain,rain,snow,wind:.1,wet:rain,fog:.1});
     step(dt)
   };
   const x0=382.25,z0=-352.75;
   function location(x,z){
     herd.length=0;Object.assign(c.hero,{x:x*8,y:z*8});game.reset();
     Object.assign(s,{stowed:true,down:1,crouch:true,time:31,yaw:0,pitch:-.36});
     game.camera(0);run();v.paint=simulate
   }
   try{
     c.frontier.permit=7;c.roaming.settle();c.peril.grace=600;ui.hide=true;
     location(x0,z0+4);
     const ids=('crane duck pheasant swan waterdeer deer moose ibex mouflon reindeer boar buffalo rabbit '+
       'snowhare squirrel badger fox raccoon lynx wolf leopard bear tiger otter beaver croc moon').split(' ');
     let right=0,left=0,split=0,dust=0;
     const seen=new Set();
     for(const kind of ids){
       const special=kind==='moon';
       const a={kind:special?'tiger':kind,coat:special?'halfear':undefined,uid:'walk-'+kind,
         alive:true,bare:false,phase:.1,state:'walk',activity:'walk',face:1,warning:0,scale:1,
         x:(x0-3.3)*8,y:z0*8,vx:1,vy:0,flight:0};
       herd[0]=a;run();impacts.length=sound.length=0;
       for(let i=0;i<73;i++){
         const n=impacts.length;
         a.x+=.68;run();
         if(impacts.length===n)continue;
         const [,x,z,yaw,r]=impacts[n];
         const m=marks.at(-1);
         check(m?.snow&&m.x===x&&m.z===z,'print off pad '+kind);
         check(sound[n]?.[0]===x&&sound[n][1]===z&&sound[n][2]==='snow','sound off pad '+kind);
         check(m.dx>.9&&Math.abs(m.dz)<.1,'reversed '+kind);
         check(m.kind===(special&&r?'moon':a.kind),'wrong print '+kind);
         if(special){
           check(r===(z>z0),'wrong side');
           if(r)right++;else left++
         }
         check(m.area.length&&m.area.length<=4&&m.area.every(([u,h,w])=>h===height(u,w)&&!wet(u,w)),'cell height');
         if(new Set(m.area.map(c=>c[1])).size>1)split++;
         dust=Math.max(dust,particles.length);
         seen.add(m.kind)
       }
       check(impacts.length>=2&&impacts.length===sound.length,'missing contact '+kind);
       check(seen.has(kind),'no stamp '+kind);
       const n=impacts.length;
       a.x+=19;run();a.state='idle';run();a.state='fly';a.flight=8;
       for(let i=0;i<9;i++){a.x+=1;run()}
       check(impacts.length===n,'warp/still/flight '+kind)
     }
     check(split&&dust>0&&dust<=48&&right&&left,'powder/halftoe');
     herd.length=0;
     for(let i=0;i<13;i++)run();
     check(!particles.length,'suspended debris');
     v.paint=paint;run();v.paint=simulate;
     const mesh=v.scene.getObjectByName('눈과 진흙을 디딘 자리');
     const checkMesh=()=>check(mesh.visible&&mesh.geometry.instanceCount===marks.reduce((n,m)=>n+m.area.length,0),'batch mismatch');
     checkMesh();
     // A large bear can straddle three rows and three columns. Keep
     // the whole print on the actual snow of an uneven mountainside.
     const big={alive:true,kind:'bear',scale:1.283};
     check(contact(big,376.25,-358.75,1.2,false,2)==='snow','bear on slope');
     const sole=marks.at(-1),spread=sole.area.length;
     check(Math.abs(sole.len-.33358)<.00001&&sole.x===376.25&&sole.z===-358.75,'large impression');
     check(spread===9&&new Set(sole.area.map(c=>c[1])).size===2,'three snow rows and columns '+spread);
     run();checkMesh();
     const landAnimal={alive:true,kind:'reindeer',scale:1.55};
     for(let j=0;j<10;j++)for(let i=0;i<16;i++)
       contact(landAnimal,x0+(i-8)*.31,z0+(j-5)*.31,1,true,2);
     run();checkMesh();
     check(marks.length===148&&particles.length<=48,'unbounded');
     const cap=marks.length;
     for(let i=0;i<20;i++)run(0,0,.1);
     check(marks.length===cap&&wear[0]!==0,'early loss');
     for(let i=0;i<152;i++)run(1,0,.1);
     check(!marks.length&&!mesh.visible,'snow not filling');
     location(-43.75,-23.25);
     const spots={};
     for(let i=-40;i<40;i++)for(let j=-40;j<40;j++){
       const x=s.x+i*.5,z=s.z+j*.5;
       const surface=deck(x,z)?'deck':wet(x,z)?'water':footing(x,z,false,0);
       const p=spots[surface];
       if((height(x,z)>.001||surface==='water')&&(!p||Math.hypot(x-s.x,z-s.z)<Math.hypot(p[0]-s.x,p[1]-s.z)))spots[surface]=[x,z]
     }
     const press=(key,extra={})=>{
       const spot=spots[key];check(spot,'need '+key+' on bank');
       contact({...landAnimal,...extra},...spot,1,true,1)
     };
     for(const ground of ['grass','earth','water'])press(ground);
     press('deck');
     press('mud',{alive:false});press('mud',{flight:2});
     check(!marks.length,'dry, floating or dead prints');
     const start=AudioBufferSourceNode.prototype.start,takes=[];
     try{
       AudioBufferSourceNode.prototype.start=function(t,at,secs){
         if(this.buffer?.sampleRate===24000&&this.buffer.length===10080)takes.push([at,secs,this.playbackRate.value])
       };
       const [x,z]=spots.mud;
       const soil=contact(landAnimal,x,z,1,true,1);
       check(soil==='mud','surface lost');
       check(Math.hypot(x-s.x,z-s.z)<3.2,'listener out of range');
       hoof(x+19,z,1,1,soil);paw('fox',x+19,z,1,.55,soil);
       check(takes.length===0,'distant contact too loud');
       hoof(x,z,1,1,soil);paw('fox',x,z,1,.55,soil);
       check(takes.length===2&&takes.every(([at,secs])=>at>=.071&&at<=.13&&secs===.198)&&
         takes[0][0]!==takes[1][0]&&takes[0][2]<takes[1][2],'wrong mud cuts '+JSON.stringify(takes));
     }finally{AudioBufferSourceNode.prototype.start=start}
     press('mud');run();
     check(marks.length===1&&!marks[0].snow,'duplicate bank mark');
     c.weather.wet=.8;press('earth');run();
     check(marks.length===2,'rain-soaked soil');
     for(let i=0;i<132;i++)run(0,1,.1);
     check(!marks.length&&!mesh.visible,'rain not washing');
     press('mud');run();c.frontier.days++;run();
     check(!marks.length&&!particles.length,'overnight');
     press('mud');run();location(x0,z0);
     check(!marks.length&&!particles.length,'fast travel');
     location(x0,z0+1.38);ui.hide=false;
     Object.assign(s,{pitch:-.696,spent:71});
     c.hintTime=0;
     const quest=c.quest.count,score=c.frontier.gold,skill=JSON.stringify(c.frontier.skills);
     const wait=(n=11)=>{for(let i=0;i<n;i++)run(0,0,.114);return v.stepSeen};
     const make=(kind,angle)=>contact({kind:kind==='moon'?'tiger':kind,alive:true,coat:kind==='moon'?'halfear':undefined},
       x0,z0,angle,true,1.15);
     // The new ascent puts the impression close to eye level.
     wait(6);
     const gaze=Math.atan2(height(x0,z0)+.018-v.eye.position.y,1.38);
     check(gaze<-.075&&gaze>-.165,'uphill gaze '+gaze);
     s.pitch=gaze;
     make('reindeer',Math.PI*.5);
     check(wait()?.fade===1&&!v.stepSeen.m,'prompt');
     game.act('KeyQ');check(wait(8)?.where==='동쪽','heading');
     const before=c.trace;
     const fill=CanvasRenderingContext2D.prototype.fillText,labels=[];
     try{
       CanvasRenderingContext2D.prototype.fillText=function(label,...args){labels.push(label);return fill.call(this,label,...args)};
       c.trace={x:c.hero.x+9,y:c.hero.y-3,id:2,kind:'deer',type:'feed'};
       s.near='흔적 살피기';review.draw();
       check(v.stepSeen?.where==='동쪽'&&labels.includes('근처 먹이 자국 조사'),'adjacent sign displaced track');
       c.trace.sign=0;s.near='단서 조사';review.draw();
       check(!v.stepSeen,'quest clue covered')
     }finally{CanvasRenderingContext2D.prototype.fillText=fill;c.trace=before;s.near=''}
     const bearings=['북쪽','북동쪽','동쪽','남동쪽','남쪽','남서쪽','서쪽','북서쪽'];
     for(let j=0;j<ids.length;j++){
       const kind=ids[j];
       make(kind,Math.PI*(1-j*.25));
       const seen=wait(8);
       check(seen?.m?.kind===kind&&seen.line&&seen.where===bearings[j%8],'reader '+kind);
       check(marks.length===1,'overwriting the same impression')
     }
     c.hintTime=1;
     check(!wait(3),'text over alert');c.hintTime=0;
     check(wait(9)?.m.kind==='moon','restore');
     c.quest.readTime=1;check(!wait(4),'text over evidence');c.quest.readTime=0;
     s.pitch=0;check(!wait(5),'not looking');
     s.pitch=gaze;check(wait(8)?.m.kind==='moon','read again');
     step(.076,{x:.8,z:0,shift:false});
     check(!v.stepSeen,'reading on the move');
     check(quest===c.quest.count&&c.frontier.gold===score&&skill===JSON.stringify(c.frontier.skills),'passive tracking reward');
     check(document.querySelector('#world').getContext('webgl2').getError()===0,'graphics');
     return {species:seen.size-1,right,left,split,spread,dust,cap,takes,bank:Object.keys(spots)}
   }finally{
     v.paint=paint;
     Object.assign(animals,{update:sceneMotion,onHoof:hoof,onPaw:paw,onPlant:contact})
   }
 });
 console.log('Wild tracks',JSON.stringify(result))
};
