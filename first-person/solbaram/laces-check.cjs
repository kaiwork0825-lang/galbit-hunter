const assert=require('node:assert/strict');
module.exports=async function laceStory({ev,page,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const routes=await ev(()=>{
   const {c,v,s,game,step}=review;
   c.frontier.permit=2;c.roaming.settle();c.peril.grace=500;
   const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
   Object.assign(q,{guide:true,chapter:2,index:2,read:['reed','meal','pages','first','boat','bank','reedbed','burr','mill','pack'],traces:['first','bank','pack']});
   const sun=Daylight.path(.88);sun.skyDay=1;
   const bearing=Math.PI/2-review.skyState({sun}).sunYaw;
   let count=0,farthest=0,west=0;
   const sites=new Set();
   for(let i=0;i<1440;i++){
     c.runSeed=386+971*i;delete t.places.den;
     const p=t.mark(),lane=c.backtrack.lane(p,bearing);
     if(!lane)throw Error('missing sunset lane '+i);
     sites.add(p.x+','+p.y);count++;
     farthest=Math.max(lane.distance,farthest);
     west=Math.max(west,Math.acos(Math.cos(bearing-lane.bearing)))
   }
   // Force a small, walkable rock at the tip of a boot. The player can
   // cross it, but a memory staged through that rock would hide the knot.
   const p=t.mark(),first=c.backtrack.lane(p,bearing);
   const rock={x:first.X(.013,.303),z:first.Z(.013,.303),w:.32,d:.34,top:first.y+.66};
   const clean=c.backtrack.lane(p,bearing,()=>[rock]);
   if(!clean||Math.hypot(clean.X(.013,.303)-rock.x,clean.Z(.013,.303)-rock.z)<.67)throw Error('rock at cuff');
   c.runSeed=386;delete t.places.den;
   const mark=t.mark();
   Object.assign(c.hero,{x:mark.x,y:mark.y+16});game.reset();
   c.phase=c.dayLength*.38;c.sun=Daylight.path(.38);
   Object.assign(c.weather,{rain:0,wind:.28,snow:0});
   Object.assign(s,{stowed:true,crouch:false,creep:0,down:1,time:19,spent:26,yaw:.07,pitch:-.31});
   game.camera(0);step(.118);
   const audio=MarshAudio.grove;
   review.honk=[];
   MarshAudio.grove=(k,...args)=>{
     if(k==='geese')review.honk.push(args.slice(0,2));audio(k,...args)
   };
   const before=()=>[q.read.join('/'),c.hero.x,c.hero.y,c.frontier.health,s.yaw,s.pitch,s.shots,s.ammo,c.day,c.phase,c.wallet.gold,c.frontier.permit];
   window.lacesNow=()=>{
     const m=t.modal,f=c.backtrack.lace.inspect();
     return {before:before(),active:!!f,chosen:f?.said,done:m?.laces,saved:q.laces,paused:!!c.paused,at:m?.at,
       leaked:!!v.scene.getObjectByName('여덟 번 · 함께 내려온 길'),buttons:m?.buttons.map(b=>b.i)}
   };
   return {count,sites:sites.size,farthest,west}
 });
 assert(routes.count===1440&&routes.sites>1250&&routes.farthest<24&&routes.west<.6);
 console.log('같은 산길에서 서쪽으로',routes);
 const press=async(k,dt=.105)=>{await key(k);await step(dt)};
 const state=()=>ev(()=>lacesNow());
 const tap=async i=>{
   const pos=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(k=>i===k.i),r=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.y<0||b.x<0||b.x+b.w>960||b.y+b.h>540)throw Error('invalid touch '+i);
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(...pos);await step(.092)
 };
 const walk=(fps,duration)=>ev(([fps,duration])=>{
   const {c,v,e,step}=review,draw=v.paint;
   let n=0,grip=0,error=0,highest=0,deepest=0,extent=0,flight=0,last,turn=0,stopped=0;
   const pt=e.position.clone(),mark=pt.clone();
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(let j=0;j<Math.round(duration*fps);j++){
       step(1/fps);
       const f=c.backtrack.lace.inspect();if(!f)break;
       const {plan:p,walker:w}=f,r=w.rig,find=k=>r.getObjectByName(k);
       const {low,take,step:speed,rest}=w.now;
       const mat=(b,x,y,z)=>pt.set(x,y,z).applyMatrix4(b.matrixWorld);
       const level=v=>p.floor((v.x-p.x)*Math.cos(p.bearing)-(v.z-p.z)*Math.sin(p.bearing),
         (v.x-p.x)*Math.sin(p.bearing)+(v.z-p.z)*Math.cos(p.bearing));
       if(!Number.isFinite(e.position.y+e.fov+e.quaternion.w))throw Error('nonfinite camera');
       if(last)turn=Math.max(turn,last.angleTo(e.quaternion)*fps);
       last=e.quaternion.clone();
       flight=Math.max(flight,f.root.getObjectByName('산마루를 넘는 기러기').count);
       if(low===1&&!rest){
         for(const side of ['L','R']){
           const shoe=find('Ankle_'+side);
           let gap=Infinity;
           for(const z of [-3.94,0,6.954])for(const x of [-2.96,2.96]){
             const q=mat(shoe,x,-3,z);
             gap=Math.min(gap,q.y-level(q))
           }
           highest=Math.max(highest,gap);deepest=Math.min(deepest,gap);
           extent=Math.max(extent,find('Shoulder_'+side).scale.y,find('Elbow_'+side).scale.y)
         }
         stopped++
       }
       if(take===1){
          const lace=find('여덟 번째 매듭'),rope=find('풀었다 다시 묶은 끈');
          const screen=lace.getWorldPosition(pt).project(e);
          if(Math.abs(screen.x)>.29||Math.abs(screen.y)>.645||screen.z>1||screen.z<0)throw Error('knot '+f.t+' '+screen.toArray());
          const palms=find('Spine').children.filter(o=>o.name==='Palm');
          if(palms.length!==2)throw Error('palms');
          for(let i=0;i<2;i++){
             const pinch=mat(palms[i],(i?-8:8)*.237,-2.51*.237,8.73*.237);
             const tip=mark.copy(w.now.ends[i]);lace.localToWorld(tip);
             error=Math.max(error,pinch.distanceTo(tip))
          }
          if(rope.count>=139)grip|=1;
          if(rope.count===64)grip|=2;
          n++
       }
     }
   }finally{v.paint=draw}
   step(.043);
   return {n,grip,error,highest,deepest,extent,flight,turn,stopped,honk:review.honk.length}
 },[fps,duration]);
 await press('e',.61);const path=(await state()).before;
 assert((await state()).buttons.includes(56));
 await press('f');await press('Escape');
 let status=await state();
 assert(!status.paused&&!status.active&&!status.leaked&&!status.done&&!status.saved&&status.at===0);
 assert.deepEqual(status.before,path);
 async function play(hurt,fps){
    const loaded=(await state()).before;
    if(hurt)await tap(56);else await press('f');
    await press('e');assert(!(await state()).chosen);
    const first=await walk(fps,6.44);
    assert(first.n>fps*.8&&first.grip===1&&first.error<.0001,JSON.stringify(first));
    if(hurt)await tap(58);else await press('e');
    const second=await walk(fps,11.54);
    assert(second.stopped>fps*4&&second.n>fps*3&&second.grip===3&&second.error<.0001,JSON.stringify(second));
    for(const a of [first,second]){
      assert(a.highest<.028&&a.deepest>-.011&&a.extent<1.18&&a.turn<1.923,JSON.stringify(a))
    }
    if(hurt)assert(second.flight>6&&second.honk>0);
    else assert.equal(second.flight,0);
    const after=await state();
    assert(!after.active&&!after.paused&&!after.leaked&&!after.saved&&after.at===0);
    assert.equal(after.done,hurt?'hurt':'knot');
    assert.deepEqual(after.before,loaded);
    console.log(fps+'fps · '+after.done,second)
 }
 await play(false,24);
 await press('Escape');
 assert(!await ev(()=>review.c.tale.q.laces));
 await press('e',.4);await play(true,60);
 await press('e');await press('e');
 const result=await ev(()=>{
   const {c,v}=review,t=c.tale,q=t.q;
   Expedition.save(c);
   const saved=Expedition.read().frontier.story;
   const answer=t.scenario().answers[1],k=saved.laces;
   q.laces='knot';const other=t.scenario().answers[1];
   q.laces=k;
   return [t.current.id,k,answer.includes('발목'),other.includes('핑계'),q.read.filter(id=>id==='den').length,c.frontier.permit,
     localStorage.getItem('goldmarsh.expedition.v1'),v.gpu.getContext().getError()]
 });
 assert.deepEqual(result,['name','hurt',true,true,1,2,'2D preserved',0]);
 console.log('취소와 저장 · 한솔의 두 대답',result)
}
