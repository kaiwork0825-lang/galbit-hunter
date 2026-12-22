const assert=require('node:assert/strict');
module.exports=async function twoLeaves({page,ev,step,key}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const seen=await ev(()=>{
   const {c,v,s,game,e,step}=review;
   const q=Contracts.jobs[10],w=Villagers.spot(q);
   c.runSeed=917;c.frontier.permit=1;c.peril.grace=517;c.roaming.settle();
   c.frontier.profile.glass=1;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.813,elapsed:0}};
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
   b.phase=1.73;

   const point=()=>{
     const at=game.animals.center(b),dx=at.x-e.position.x,dz=at.z-e.position.z;
     s.yaw=Math.atan2(dx,-dz);s.pitch=Math.atan2(at.y-e.position.y,Math.hypot(dx,dz));game.camera(0);game.target()
   };
   const from=(t,r=59)=>{
     Object.assign(c.hero,{x:b.x+r*Math.sin(t),y:b.y+r*Math.cos(t)});
     game.reset();Object.assign(s,{down:1,stowed:true,time:21,spent:25,permit:1,crouch:true,creep:1});
     game.camera(0);game.animals.update(0);point();point()
   };
   const look=(angle,r)=>{
     from(angle,r);
     if(c.hover!==b)throw Error('수달이 시야 밖에 있습니다.');
     game.act('KeyZ');point()
   };
   look(-.125,38);s.lens=3.83;c.hintTime=0;
   const path=c.tale.q,shots=s.shots;
   Object.assign(path,{chapter:1,index:2,read:Storyline.chapters[0].steps.map(n=>n.id).concat('boat','bank'),guide:false});
   const at=game.animals.head(b).lerp(game.animals.center(b),.335).sub(e.position);
   const y=Math.atan2(at.x,-at.z),angle=Math.atan2(at.y-.042,Math.hypot(at.x,at.z));
   const show=v.paint,cover=v.covered;
   let awake=true,held=0,err=0,high=0,blocked=0,letGo=false,watched=false,stayed=false;
   const vec=()=>e.position.clone().set(0,0,0);
   const measured=new Set();
   try{
     v.paint=(t,...args)=>{if(awake)return show(t,...args);v.uniforms.clock.value=t};
     for(let n=0;n<365;n++){
       const i=c.eddy.info().r,u=n/24-1;
       const blind=i&&i.t>=2.6&&i.t<3.114;
       // A screen-sized foreground object. Once the obstruction has
       // passed use the real depth buffer every frame until recognised.
       v.covered=blind?()=>{blocked++;return 1}:cover;
       awake=n%14===0||!!(i&&i.t>=2.53&&i.t<3.94&&!path.leafOtter);
       s.yaw=y+.0014*Math.sin(u*.85);s.pitch=angle+.00086*Math.cos(u*.98);
       game.camera(0);game.target();step(1/24);
       const tag=c.eddy.activity(b);
       if(tag)measured.add(tag);
       const {r,red}=c.eddy.info();
       if(!r)continue;
       const d=r.d;
       if(blind&&(r.look||path.leafOtter))throw Error('occluded leaf');
       if(path.leafOtter&&r.look!==3)throw Error('early memory');
       if(r.t>=2.265&&r.t<4.079){
          const p=vec().set(0,-3.923,10.183).applyMatrix4(d.mouth.matrixWorld);
          const tip=red.localToWorld(vec().set(0,.002,.106));
          err=Math.max(err,p.distanceTo(tip));high=Math.max(high,red.position.y);
          if(red.position.y<0||!d.rig.userData.pendingLeaf)throw Error('sunken stem');
          held++
       }
       if(r.look===3&&!r.dropped&&c.eddy.line()?.includes('도윤'))watched=true;
       if(r.dropped&&!d.rig.userData.pendingLeaf)letGo=true;
       if(r.backIn&&r.t>5.386){
         stayed=Math.abs(red.position.y-.01)<.003;
         break
       }
     }
   }finally{v.paint=show;v.covered=cover}
   if(!a.sighting?.fieldPlate||!a.fulfilled||!a.sighting?.fish)throw Error('missing photo');
   review.plate=a.sighting.fieldPlate;review.gold=c.wallet.gold;review.reward=c.wallet.gold+q.gold;
   game.lower();
   Object.assign(c.hero,{x:w.x+5,y:w.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true,crouch:false,creep:0});
   game.camera(0);c.hintTime=0;step(.094);
   return {held,err,high,blocked,letGo,stayed,watched,measured:[...measured],
      shots:shots===s.shots,seen:path.leafOtter,answered:!!path.riverTale}
 });
 assert(seen.held>40&&seen.err<.0001&&seen.blocked>=3&&seen.high>.045,JSON.stringify(seen));
 assert(seen.letGo&&seen.watched&&seen.stayed&&seen.shots&&seen.seen&&!seen.answered);
 assert(seen.measured.includes('단풍잎을 입에 문다')&&seen.measured.includes('피라미를 먹는다'),JSON.stringify(seen));
 console.log('입 끝에서 수면으로',seen);
 const press=async(k,dt=.113)=>{await key(k);await step(dt)};
 await press('e',.735);await press('f');
 assert(await ev(()=>review.c.witness.active?.story.otter&&!review.c.tale.q.riverTale));
 await press('Escape');await press('f');await press('r');await press('2');
 assert(await ev(()=>review.c.tale.q.words[1]===2&&!review.c.tale.q.stemStory));
 await press('r');await press('2');
 assert(await ev(()=>review.c.tale.q.riverTale===2&&!review.c.tale.q.stemStory));
 await press('2');await press('1');
 assert(await ev(()=>{const {c}=review,q=c.tale.q;
   return q.riverTale===1&&q.words[1]===2&&q.stemStory&&!q.shortStem&&c.wallet.gold===review.gold&&c.recap('reedbed',q).includes('잎자루')
 }));
 await press('Escape');await press('e',.739);
 assert(await ev(()=>review.c.wallet.gold===review.reward&&review.c.book.receipt?.key===10));
 await press('Escape');await press('l');await press('r');
 const archive=()=>ev(()=>{const r=review.c.witness.page;return [r?.ix,!!r?.story.otter,r?.f?.fieldPlate===review.plate]});
 assert.deepEqual(await archive(),[0,true,true]);
 await press('ArrowRight');assert.deepEqual(await archive(),[1,false,true]);
 await press('ArrowLeft');assert.deepEqual(await archive(),[0,true,true]);
 await press('Escape');await press('Escape');
 await ev(()=>{
   const {game,c,s,step}=review,t=c.tale;
   for(const k in t.places)delete t.places[k];
   t.q.guide=true;
   const p=t.mark();c.phase=c.dayLength*.324;
   Object.assign(c.hero,{x:p.x-2,y:p.y+21});game.reset();
   Object.assign(s,{yaw:.081,pitch:-.393,crouch:false,time:76,spent:23,down:1,stowed:true});
   Object.assign(c.weather,{rain:0,snow:0,cover:.081,fog:.046});
   step(.18);step(.25)
 });
 await press('e',.68);await press('f',.795);
 const tips=await ev(()=>{
   const {v,c}=review,root=v.scene.getObjectByName('도윤과 나뭇잎 경주');
   if(!c.tale.modal?.race?.short||!root?.visible)throw Error('missing short leaf');
   return ['내 단풍잎','도윤의 버들잎'].map((n,i)=>{
     const leaf=root.getObjectByName(n),hand=root.getObjectByName(i?'버들잎을 쥔 왼손':'단풍잎을 쥔 오른손');
     return leaf.worldToLocal(hand.getWorldPosition(leaf.position.clone())).z
   })
 });
 assert(Math.abs(tips[0]-.076)<.0001&&Math.abs(tips[1]-.106)<.0001,JSON.stringify(tips));
 await press('Escape');assert(await ev(()=>!review.c.tale.q.shortStem));
 await press('f',.8);await press('e');
 await ev(()=>{
   const {v,step,c}=review,show=v.paint;
   try{
      v.paint=t=>v.uniforms.clock.value=t;
      for(let i=0;c.tale.modal.race&&i<140;i++)step(1/24)
   }finally{v.paint=show}
 });
 await press('2');assert(await ev(()=>review.c.tale.modal.wrong&&!review.c.tale.q.shortStem));
 await press('1');await press('e');await step(.21);
 const record=await ev(()=>{
    const {c,v}=review;
    Expedition.save(c);const q=Expedition.read().frontier.story;
    return [q.leafOtter,q.words[1],q.riverTale,q.stemStory,q.shortStem,q.leafRace,c.tale.current.id,c.wallet.gold===review.reward,v.gpu.getContext().getError()]
 });
 assert.deepEqual(record,[true,2,1,true,true,'maple','burr',true,0]);
 await page.reload();await press('Enter',.14);
 assert(await ev(()=>{const {c}=review,q=c.tale.q;return c.tale.current.id==='burr'&&q.shortStem&&q.riverTale===1&&q.words[1]===2&&q.leafOtter&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'}));
 console.log('복만의 두 대화와 사진 · 보고 전후 보상 · 짧은 잎자루 · 저장 복원',tips,record)
}
