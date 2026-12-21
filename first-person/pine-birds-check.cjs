const assert=require('node:assert/strict');
module.exports=async({ev,key,step})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.14);
 const result=await ev(()=>{
    const {s,c,game,step,v}=review;
    const old=MarshAudio.setEnvironment,paint=v.paint;
    const site=()=>v.scene.children.filter(o=>o.name.includes('동고비'));
    const near=[],emitted=[],emit=MarshAudio.grove;
    let land;
    MarshAudio.setEnvironment=(...args)=>{if(args[2])land=args[2];old(...args)};
    MarshAudio.grove=(name,...a)=>{emitted.push(name);emit(name,...a)};
    const assert=(v,m)=>{if(!v)throw Error(m)};
    function visit(x,z){
       v.paint=paint;
       Object.assign(c.hero,{x:x*8,y:z*8});game.reset();
       c.phase=c.dayLength*.309;Object.assign(c.weather,{cover:.074,rain:0,snow:0,fog:.065});
       Object.assign(s,{yaw:-.055,pitch:.36,crouch:true,stowed:true,time:23,spent:21,down:1});
       step(.1);step(.184);v.paint=t=>{v.uniforms.clock.value=t};step(.34)
    }
    try{
       c.frontier.permit=7;c.roaming.settle();c.peril.grace=600;
       const deer=c.marks.find(a=>a.id===2624&&a.kind==='deer');
       visit(deer.x/8-4.83,deer.y/8-5.42);
       const birds=site();assert(birds.length===2,'missing visitors');
       land.treesNear(s.x,s.z,32,near);
       const occupied=()=>near.map(a=>a.pineSeat).filter(p=>p?.live);
       const perches=occupied();
       const count=near.filter(t=>t.pineSeat).length;
       assert(perches.length===2,'perched '+perches.length);
       const box=birds[0].matrix.clone();
       let gap=0,error=0,wing=0,landing=0,ticks=0,flight=0,peak=0;
       function inspect(p){
          if(!p.visible)return;
          assert(p.count>35&&p.count<=p.instanceMatrix.count,'batch capacity');
          const pose=p.userData.state;
          ticks++;
          if(pose.air>.1)flight++;
          for(let j=0;j<p.count;j++){
              p.getMatrixAt(j,box);
              assert(box.elements.every(Number.isFinite),'unstable joint');
              if(pose.air>.6)wing=Math.max(wing,Math.abs(box.elements[12]));
          }
          if(pose.air||pose.stroke)return;
          const a=occupied().find(q=>Math.hypot(q.x-pose.x,q.z-pose.z)<.002);
          if(!a)return;
          const d=Math.abs(a.y-pose.y);
          gap=Math.max(gap,d);
          for(const j of [0,4]){
             p.getMatrixAt(j,box);
             const top=box.elements[13]-.5*Math.abs(box.elements[5]);
             error=Math.max(error,Math.abs(d+top));
             assert(Math.abs(box.elements[12])+.006<a.width*.5,'foot outside bough')
          }
       }
       for(let j=0;j<368;j++){
         step(1/30);
         for(const b of birds)inspect(b)
       }
       for(const p of perches)p.song=()=>1;
       for(let j=0;j<5;j++)step(1/30);
       for(const p of perches)p.song=null;
       peak=birds[0].userData.state.sing;
       for(let j=0;j<11;j++)step(1/30);
       const silent=birds[0].userData.state.sing;
       const p0=birds.map(a=>a.position.clone());
       const solos=emitted.filter(n=>n==='probeBark').length;
       const clue=emitted.length;
       let interrupted;
       for(let cycle=0;cycle<5;cycle++){
          s.shots++;
          const hz=[24,48,60,30,18][cycle];
          for(let n=0;n<hz*2.63;n++){
             step(1/hz);
             for(const b of birds)inspect(b);
             if(cycle===0&&n===17)interrupted=emitted.slice(clue).filter(k=>k==="probeBark"||k==="tapBark").length
          }
          landing+=occupied().length;
          if(!cycle)assert(birds[0].position.distanceTo(p0[0])>3.88,'flew from the shot');
       }
       const landings=occupied().length;
       visit(c.camp.x/8,c.camp.y/8);
       assert(!occupied().length&&!birds.some(b=>b.visible),'stale song on departure');
       return {count,gap,error,wing,landing,ticks,flight,peak,silent,landings,
          contacts:emitted.filter(n=>n==='tapBark').length,solos,interrupted}
    }finally{
       v.paint=paint;MarshAudio.grove=emit;MarshAudio.setEnvironment=old
    }
 });
 console.log('동고비 · 실제 잣나무 가지 두 곳, 발끝 높이, 날개, 착지, 부리, 출발 뒤 침묵',result);
 assert(result.count>8&&result.gap<.0001&&result.error<.0005);
 assert(result.wing>.071&&result.landing>=4&&result.flight>50);
 assert(result.peak>.91&&result.silent<.015);
 assert(result.contacts>=11&&result.solos>=2&&result.interrupted===0)
};
