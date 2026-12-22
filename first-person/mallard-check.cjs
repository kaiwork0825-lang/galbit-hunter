const assert=require('node:assert/strict');
module.exports=async function mallardCheck({ev,key,page,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 const water=await ev(()=>{
   const {c,game}=review,q=Contracts.jobs[0],calc=game.animals.inlet;
   let rows=0,min=Infinity,max=0,hops=0;
   for(let i=0;i<1200;i++){
     c.runSeed=i;
     const plan=Requests.plan(c,q),lane=calc(plan);
     if(!lane)throw Error('no wet corridor '+i);
     const {meet,x,y,gap,end}=lane;
     max=Math.max(max,gap/8);min=Math.min(min,end/8);
     if(lane.hop)hops++;
     for(let j=0;j<=end;j++){
        const u=meet.x+x*j,v=meet.y+y*j;
        if(!Marsh.wet(u,v)||c.slopeProbe.floorY(u/8,v/8)>0)throw Error('bank '+[i,j,u,v]);
        rows++
     }
   }
   c.runSeed=917;
   return {rows,min,max,hops}
 });
 assert(water.rows>76000&&water.max<=6.563);
 const before=await ev(()=>{
   const {c,game,v,e,step,s}=review;

   const q=Contracts.jobs[0],w=Villagers.spot(q);
   c.runSeed=917;c.frontier.permit=0;c.peril.grace=517;c.roaming.settle();
   c.frontier.profile.glass=1;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.336,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;
   Object.assign(c.hero,{x:w.x+3,y:w.y+19});
   if(!Requests.accept(c,q))throw Error('accept');
   const a=Requests.ongoing(c,q);
   for(const p of a.sites){
    Object.assign(c.hero,{x:p.x-1,y:p.y+5});
    Requests.inspect(c,c.roaming.near(p.x,p.y,3,a.target,true))
   }
   const b=c.roaming.animal(a.target);
   review.startObservation(b);

    const point=()=>{
      const at=game.animals.center(b),dx=at.x-e.position.x,dz=at.z-e.position.z;
      s.yaw=Math.atan2(dx,-dz);s.pitch=Math.atan2(at.y-e.position.y,Math.hypot(dx,dz));game.camera(0);game.target()
    };
    const from=(t,r=59)=>{
      Object.assign(c.hero,{x:b.x+r*Math.sin(t),y:b.y+r*Math.cos(t)});
      game.reset();Object.assign(s,{down:1,stowed:true,time:21,spent:25,permit:0,crouch:true,creep:1});
      game.camera(0);game.animals.update(0);point();point()
    };

    c.weather.rain=0;c.weather.cover=.102;c.weather.snow=0;c.weather.pulse=0;
    from(.086,49);
    c.hintTime=0;step(.13);
    const get=game.animals.ducks;
    const capture=cues=>{const k='grove';
      const old=MarshAudio[k];MarshAudio[k]=(...a)=>{if(/drake|henOverWater|henClose|lowQuack|swanFeet/.test(a[0]))cues.push([c.now.toFixed(2),a[0]]);return old(...a)}
    };
    const prior=v.paint;
    try{
    v.paint=n=>v.uniforms.clock.value=n;
    for(let i=0;i<720;i++){
       const f=get();
       if(f.wait>.084||f.play)break;
       Object.assign(c.weather,{rain:0,cover:.12,wind:.18,wet:.34,pulse:0,fog:.044});
       step(.06);point()
    }
    }finally{v.paint=prior}
    if(!get().wait)throw Error('missing encounter '+JSON.stringify([get()?.at,get()?.visitor?.id,get()?.visitor?.state,b.state]));
    c.hintTime=0;
    const updateAir=()=>Object.assign(c.weather,{rain:0,cover:.144,wind:.27,wet:.17,pulse:0,fog:.057});


    const cues=[];capture(cues);game.act("KeyZ");s.lens=3.34;
    v.paint=t=>v.uniforms.clock.value=t;
    for(let i=0;i<950;i++){
       const f=get(),u=f.visitor?.goal?.reedFlight;
       if(u?.phase==='arrive'&&u.age>.532)break;
       updateAir();c.weather.rain=f.at>.05?.93:0;point();
      v.paint=i%45?clock=>v.uniforms.clock.value=clock:prior;step(.021)
    }
   const f=get(),m=f.visitor,z=m.goal?.reedFlight;
   if(!z||z.phase!=='arrive'||b.sex!=='수컷'||m.sex!=='암컷'||m.young||m.id>=10000)throw Error('mismatched residents');
   const {age}=z,at=f.at;
   c.paused=true;step(.322);
   if(z.age!==age||get().at!==at)throw Error('pause');
   c.paused=false;v.paint=prior;
   Expedition.save(c);
   return {count:c.marks.filter(a=>a.kind==='duck'&&a.alive).length,
     id:m.id,age,at,answer:a.sighting.reply,done:a.fulfilled,notes:cues.map(e=>e[1])}
 });
 assert(before.done&&before.answer&&!before.answer.includes('두 마리'));
 assert.deepEqual(before.notes,['drake','henOverWater','swanFeet']);
 await page.reload();
 await key('Enter');
 const after=await ev(before=>{
   const {c,s,e,game,v,step}=review,q=Contracts.jobs[0],w=Villagers.spot(q);
   const a=Requests.ongoing(c,q),b=c.roaming.animal(a.target),m=c.roaming.animal(a.reedPartner);
   const check=(ok,n)=>{if(!ok)throw Error(n)};
   check(m.id===before.id&&m.goal?.reedFlight?.age===before.age&&a.reedTime===before.at,'lost identity');
   check(a.sighting?.reply===before.answer&&c.weather.rain>.7,'lost first report or weather');
   const heights=(r)=>{
     r.updateMatrixWorld(true);
     const low={};
     r.traverse(o=>{if(!o.isMesh||!(/Webbing|Flight/.test(o.name))||!o.visible)return;
     let visible=true;
     for(let z=o;z;z=z.parent)if(!z.visible){visible=false;break}
     if(!visible)return;
     const g=o.geometry.attributes.position,M=o.matrixWorld.elements;
     let min=100;
     for(let i=0;i<g.count;i++)min=Math.min(min,g.getX(i)*M[1]+g.getY(i)*M[5]+g.getZ(i)*M[9]+M[13]);
     low[o.name]=Math.min(min,low[o.name]??100);
     });
     return low
     };
   const hits=[],notes=[],drive=game.animals.onDrive,grove=MarshAudio.grove;
   game.animals.onDrive=(x,z,...args)=>{hits.push([x,z]);drive(x,z,...args)};
   MarshAudio.grove=(signal,...args)=>{if(['henOverWater','henClose','drake','lowQuack'].includes(signal))notes.push(signal);grove(signal,...args)};
   Object.assign(s,{crouch:true,stowed:true,creep:1});
   game.act('KeyZ');s.lens=3.34;
   const focus=()=>{
     const target=game.animals.center(b).lerp(game.animals.center(m),.5).sub(e.position);
     s.yaw=Math.atan2(target.x,-target.z);s.pitch=Math.atan2(target.y,Math.hypot(target.x,target.z));
     game.camera(0);game.target()
   };
   const get=game.animals.ducks,prior=v.paint;
   let points=0,wing=10,foot=10,tail=0,previous=0,blocked=false,visible=false,off=0,two=false,eye=false;
   for(let i=0;i<302;i++){
     const z=m.goal?.reedFlight;
     v.paint=!z&&i%7===0?prior:t=>v.uniforms.clock.value=t;
     focus();step(z?1/90:.042);
     if(z){
       const rig=game.animals.ridgeStag(m)?.rig;
       if(!rig)continue;
       const h=heights(rig),t=z.age-z.touch;
       wing=Math.min(wing,h.Flight??10,h['Flight primaries']??10);
       if(t>=0&&previous<0)foot=Math.abs(h.Webbing);
       if(t>.22&&h.Webbing<-.064)tail++;
       points++;previous=t;continue
     }
     if(get().settled&&i%7===0){
       const bounds=()=>({u:.25,r:.27,crop:.51,x:.36,y:.5,cover:.05});
       const check=()=>game.animals.duckFrame(b,c.lens,bounds());
       const sample=v.covered;
       visible||=!!check();v.covered=()=>1;blocked||=!check();v.covered=sample;
       if(!c.hover)off++;
       if(c.mallardActivity(m)==='고개를 까딱임')eye=true
     }
     if(!two&&a.sighting?.together)two=!c.hover;
     if(get().settled&&get().at-get().settled>3.638)break
   }
   v.paint=prior;
   const f=a.sighting;
   check(points>78&&tail>5&&foot<.005&&wing>.005,'surface '+[points,tail,foot,wing]);
   check(hits.length===3&&hits.every(([x,z])=>Marsh.wet(x*8,z*8)),'unwanted splashes '+hits.length);
   check(notes.join('|')==='henClose|drake|lowQuack','repeated call '+notes);
   check(blocked&&visible&&off>1&&eye,'masked observation '+[blocked,visible,off,eye]);
   check(two&&f?.fieldPlate&&f.reply.includes('두 마리'),'second record '+[two,f?.reply,c.hover?.id]);
   check(before.count===c.marks.filter(a=>a.kind==='duck'&&a.alive).length,'census');
   review.film=f.fieldPlate;review.expected=c.wallet.gold+q.gold;
   game.lower();Object.assign(c.hero,{x:w.x+4,y:w.y+18});game.reset();
   Object.assign(s,{yaw:-.161,pitch:-.054,stowed:true,down:1});
   game.camera(0);c.hintTime=0;step(.15);
   return {points,wing,foot,answer:f.reply}
 },before);
 const act=async k=>{await key(k);await step(.174)};
 await act('e');await step(.58);await act('f');
 assert(await ev(()=>review.c.witness.active?.story.opening.includes('늦은 녀석')));
 await act('1');await act('Escape');await act('e');await step(.671);
 assert.deepEqual(await ev(()=>{
   const {c}=review;Expedition.save(c);
   const f=Frontier.create(Expedition.read().frontier).log[0]?.survey?.sighting;
   return [c.book.receipt?.key,c.wallet.gold===review.expected,!!f?.together,
     f?.fieldPlate===review.film,c.tale.q.words?.[0],localStorage.getItem('goldmarsh.expedition.v1')]
 }),[0,true,true,true,1,'2D preserved']);
 console.log('첫 물살 · 물길 1200곳, 같은 두 개체와 소리, 비행 중 복원, 착수, 두 번째 사진, 윤호의 내기와 보상',water,after)
}
