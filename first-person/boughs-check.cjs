const assert=require('node:assert/strict');

// The same two encounters seen through the field camera. Inspect the
// vertices of the streamed grove and the real paw/sound hooks together.
module.exports=async function boughs({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const data=await ev(()=>{
   const {v,c,s,game,ground,step}=review;
   const {PI,sin,cos,hypot,max,min,abs}=Math;
   const verify=(ok,msg)=>{if(!ok)throw Error(msg)};
   const frames=24,dt=1/frames;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   Object.assign(c.weather,{wind:.217,rain:0,cover:.165,fog:.11,wet:.117,snow:0});
   c.phase=c.dayLength*.227;c.sun=Daylight.path(.227);
   const snap=JSON.stringify(c.roaming.snapshot());
   const paint=v.paint,still=t=>{v.uniforms.clock.value=t};
   const snow=c.looseSnow,play=MarshAudio.play,grove=MarshAudio.grove,paw=MarshAudio.paw;
   let animal,tree,observed=false,off=0,fallen=0,events=[],hit=[],pads=[];
   const where=(id,n,r,zoom)=>{
     game.lower();c.roaming.restore(JSON.parse(snap));
     const a=animal=c.marks.find(a=>a.id===id),heading=n*PI/6;
     // Place the bear just outside its den, where the first real tree
     // overhangs the path. No trunk may occupy the mouth of the den.
     if(id===5021){a.x-=53;a.y-=16}
     a.face=1;observed=false;
     c.peril.grace=300;
     Object.assign(c.hero,{x:a.x+8*r*sin(heading),y:a.y+8*r*cos(heading),moving:false,running:false});
     game.reset();Object.assign(s,{stowed:true,down:1,time:36,spent:26,crouch:true,creep:1,yaw:-heading});
     game.camera(0);if(!c.lens?.photo)game.act('KeyK');s.zoom=s.lens=zoom;
     s.pitch=Math.atan2(ground.height(a.x/8,a.y/8)+.79-v.eye.position.y,r);
     game.camera(0)
   };
   const tick=(i,draw=false)=>{
     if(animal.pursuit)observed=true;
     v.paint=draw?paint:still;
     step(dt,{x:0,z:i/frames>-.33&&!observed?1:0});
     return game.animals.ridgeStag(animal)
   };
   function gap(point,g){
     const a=g.buffer.array;
     let gap=Infinity;
     // Each visible quad contributes four consecutive vertices. A
     // branch can pass through the muzzle without a vertex inside it.
     for(const b of g.limbs)for(let i=b.first;i<b.end;i+=12){
       let dist=0;
       for(const [j,n] of [point.x,point.y,point.z].entries()){
         const x=i+j,l=min(a[x],a[x+3],a[x+6],a[x+9]),h=max(a[x],a[x+3],a[x+6],a[x+9]);
         dist+=max(0,l-n,n-h)**2
       }
       gap=min(gap,Math.sqrt(dist))
     }
     return gap
   }
   try{
     c.looseSnow=(t,...args)=>{if(t===tree)fallen++;return snow(t,...args)};
     MarshAudio.play=(name,...args)=>{if(name==='scatter')off++;return play(name,...args)};
     MarshAudio.grove=(name,...args)=>{
       if(['bough','wolfThreat','bearRoar'].includes(name))events.push(name);
       return grove(name,...args)
     };
     MarshAudio.paw=(kind,x,z,speed,size,soil,trigger)=>{
       if(trigger==='push')hit.push([kind,soil,x,z]);
       if(soil==='snow')pads.push(kind);
       return paw(kind,x,z,speed,size,soil,trigger)
     };
     where(5021,9.91,12.6,3.42);
     tick(-24,true);
     const den=ground.obstacle.find(o=>o.x===433.5&&o.z===-368.875);
     verify(den?.hidden&&!v.firs.find(den),'spruce inside den');
     const trees=[];
     ground.treesNear(animal.x/8,animal.y/8,3,trees);
     tree=trees.find(t=>t.powder?.length&&v.firs.find(t));
     const g=v.firs.find(tree);
     verify(g?.buffer&&tree.x===426.875&&tree.z===-370.875,'missing snow-covered spruce');
     const start=g.start,limit=g.limbs.at(-1).end;
     const rest=g.buffer.array.slice(start,limit),snowCap=JSON.stringify(tree.powder);
     let peak=0,clear=Infinity,upright=0,framesMoved=0;
     for(let i=-23;i<216;i++){
       const d=tick(i,i===179);
       const rise=d.rig.userData.reared;
       if(v.firs.moving.has(g)){
         framesMoved++;peak=max(peak,...g.limbs.map(b=>b.rise))
       }
       if(rise>.93){
         upright++;
         for(const local of [[0,0,0],[0,-1,10]]){
           const p=v.eye.position.clone().set(...local).applyMatrix4(d.mouth.matrixWorld);
           clear=min(clear,gap(p,g))
         }
       }
     }
     verify(upright>25&&peak>.57&&framesMoved>30,'no response '+[peak,upright,framesMoved]);
     verify(clear>.224&&fallen===1,'muzzle or duplicate snow '+[clear,fallen]);
     verify(!rest.every((a,i)=>a===g.buffer.array[start+i]),'instant return');
     const present=c.marks;c.marks=[];
     for(let i=0;i<240;i++)game.animals.update(1/120);
     c.marks=present;
     verify(rest.every((a,i)=>a===g.buffer.array[start+i])&&JSON.stringify(tree.powder)===snowCap,'drifting bough');
     verify(!v.firs.moving.size&&g.buffer.updateRanges.length<=24,'unbounded stream updates');
     where(3459,11,12.54,4.45);
     for(let i=-24;i<235;i++)tick(i,i===-24||i===167);
     verify(!g.buffer&&!v.firs.find(tree),'old forest retained');
     verify(!off&&hit.some(([kind,surface])=>kind==='wolf'&&surface==='snow'),'rush sound '+JSON.stringify({off,hit}));
     verify(pads.includes('bear')&&pads.includes('wolf'),'no snow contacts');
     verify(events.includes('bearRoar')&&events.includes('wolfThreat')&&events.includes('bough'),'no call '+events);
     verify(v.gpu.getContext().getError()===0,'graphics');
     return {fallen,peak,clear,framesMoved,events,hit,pads:pads.length}
   }finally{v.paint=paint;c.looseSnow=snow;Object.assign(MarshAudio,{play,grove,paw})}
 });
 assert.equal(data.fallen,1);
 console.log('눈 덮인 가지 · 털림과 원위치 · 늑대의 도약',data)
};
