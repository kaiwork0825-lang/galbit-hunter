const assert=require('node:assert/strict');
module.exports=async function fireside({page,ev,key,step}){
 await ev(()=>{
   TrailPlan.newSeed=()=>5;
   const play=MarshAudio.play;review.cues=[];
   MarshAudio.play=(k,...args)=>{review.cues.push(k);return play(k,...args)};
   const grove=MarshAudio.grove;review.catVoice=[];
   MarshAudio.grove=(k,x,z,gain,target)=>{
     if(target?.ambient&&['thicketFlight','reedBrush'].includes(k))review.cues.push(k);
     if(target?.stage){
        review.cues.push(k);
        review.catVoice.push({k,x,z,gain,source:target})
     }
     return grove(k,x,z,gain,target)
   };
   review.camp=()=>review.v.scene.getObjectByName('황금 습지 · 두 사람의 저녁')
 });
 const at=time=>ev(time=>{
   const {c,step,camp,v,e}=review,m=c.tale.modal;
   step(time-m.time);
   const root=camp();
   if(!root)return {};
   const see=name=>!!root.getObjectByName(name)?.visible;
   const eyes=root.getObjectByName('어둠 속의 두 눈');
   const p=eyes.position.clone().project(e);
   const birds=v.scene.getObjectByName('갈대숲 멧새');
   const fireFlight=birds.userData.fromFire;
   const dots=[];
   m.clearing.flush((_,x,y,z)=>{
     const pos=eyes.position.clone().set(x,y+.114,z).project(e);
     if(pos.z>0&&pos.z<1&&Math.abs(pos.x)<.99&&Math.abs(pos.y)<.934)dots.push(pos.x)
   },m.time);
   const b=root.userData.burst;
   const source=b.voice,cat=root.getObjectByName('tiger');
   const error=cat.visible?Math.hypot(cat.position.x-source.x/8,cat.position.z-source.y/8):0;
   return {fireFlight,dots,boxes:birds.visible?birds.count:0,error,doyun:see('Doyun'),rise:see('Whistle'),reply:see('내 황동 호루라기'),
     steam:see('두 잔의 김'),scarf:see('빈 의자에 남은 붉은 목도리'),
     amber:m.clearing.heat,flame:v.scene.getObjectByName('불길과 숯불').count,
     eyes:eyes.visible&&Math.abs(p.x)<1&&Math.abs(p.y)<1,tiger:see('tiger'),
     night:v.uniforms.night.value,gl:v.gpu.getContext().getError()}
 },time);
 await key('Enter');await step(.15);
 assert(await ev(()=>review.c.tale.q.pending==='prologue'&&!review.c.tale.q.cabin));
 const hot=await at(1.43);
 assert(hot.flame>0&&hot.doyun&&hot.steam&&!hot.scarf&&hot.amber===1);
 const up=await at(7.57);
 await at(8.8);
 const before=await ev(()=>[review.v.uniforms.clock.value,review.c.now]);
 await key('f');await step(.67);
 const heard=await ev(()=>[review.c.tale.modal.time,review.c.tale.modal.prompt,review.cues.filter(k=>k==='whistleup').length,
    review.v.uniforms.clock.value,review.c.now,review.camp().getObjectByName('Whistle').visible]);
 assert.deepEqual(heard.slice(0,3),[8.602,1,2]);
 assert(heard[3]>before[0]+.6&&heard[4]===before[1]&&heard[5],JSON.stringify(heard));
 // Input during the demonstration waits for Doyun to lower his whistle.
 await key('o');await step(.67);
 assert(await ev(()=>review.c.tale.modal.queued&&review.c.tale.modal.prompt===1&&!review.cues.includes('whistledown')));
 await step(.55);const down=await at(9.19);
 assert(up.rise&&!up.reply&&down.reply&&!down.rise,'the two-part signal');
 const wait=await at(13.441),first=await at(13.596),flight=await at(14.113),clear=await at(15.372);
 assert.deepEqual([wait.fireFlight,first.fireFlight,flight.fireFlight,clear.fireFlight],[0,1,2,0]);
 assert(!wait.boxes&&first.boxes>=18&&flight.boxes>=36&&!clear.boxes);
 assert.equal(flight.dots.length,2,'both buntings should cross the camp before Doyun gets up');
 assert(flight.dots[1]-flight.dots[0]>.19);
 const pairs=await at(17.83),rush=await at(19.875);
 assert(rush.error<1e-6);
 assert(await ev(()=>{
   const [warning,rush]=review.catVoice;
   return review.catVoice.length===2&&warning.k==='rumble'&&rush.k==='snarl'&&
     warning.source===rush.source&&rush.gain>0&&Math.hypot(rush.x-rush.source.x/8,rush.z-rush.source.y/8)>.38
 }));
 assert(pairs.eyes&&!pairs.tiger&&rush.tiger&&!rush.eyes&&pairs.night>hot.night);
 const held=await at(24.52);
 assert(await ev(()=>review.c.tale.modal.prompt===2&&!review.c.tale.q.askedAgain));
 await step(2.12);
 assert(held.scarf&&!held.doyun&&!held.reply);
 await key('o');const cold=await at(24.68);
 assert(cold.reply,'second call has no answer');
 assert(cold.scarf&&!cold.steam&&!cold.doyun&&!cold.flame&&cold.amber<.1&&!cold.gl);
 await at(36.21);await step(2.04);
 assert(await ev(()=>review.c.tale.modal?.prompt===3&&!review.v.scene.getObjectByName('지프')?.visible&&
    !!review.v.scene.getObjectByName('비어 있는 조수석')&&review.c.tale.modal.time===35.688));
 await key('e');await at(38.32);
 assert(await ev(()=>review.v.scene.getObjectByName('장갑을 쥐는 손')?.visible===true));
 await at(45.4);await step(.06);
 assert(await ev(()=>!review.v.scene.getObjectByName('비어 있는 조수석')));
 assert(await ev(()=>!review.camp()&&review.c.tutorial?.first));
 const audio=await ev(()=>review.cues);
 for(const cue of ['hearthHiss','reedGust','whistleup','whistledown','reedBrush','storyPaw','storyBoot','rumble','glovePick','brushCrash','snarl','thicketFlight','memory'])assert(audio.includes(cue),cue);
 assert(!audio.some(k=>['snap','growl','wings'].includes(k)));
 const impact=audio.filter(cue=>['storyPaw','storyBoot','glovePick','brushCrash','rumble','snarl','snap'].includes(cue));
 assert.deepEqual(impact,['storyBoot','storyBoot','storyPaw','rumble','glovePick','brushCrash','snarl','glovePick']);
 assert.equal(audio.filter(k=>k==='whistledown').length,2);
 await key('k');await step(.15);
 assert(await ev(()=>!review.c.tale.q.pending&&review.c.tale.q.keptGlove&&review.c.tale.q.askedAgain&&review.c.tale.q.answeredAtFire&&review.c.tale.q.memories.filter(f=>f==='prologue').length===1));
 await ev(()=>{
   const {c,step}=review,t=c.tale;
   c.peril.grace=100;
   Object.assign(t.q,{guide:true,chapter:0,index:2});
   const p=t.mark();
   Object.assign(c.hero,{x:p.x+5,y:p.y+19});
   step(.212);
   review.where=()=>[c.hero.x,c.hero.y,review.readHealth(),c.now,t.q.index,t.q.chapter,t.q.read.slice(),t.q.memories.slice(),c.runSeed];
   review.before=review.where();
   t.preview('prologue');step(.11)
 });
 assert(await ev(()=>review.camp()&&!review.v.scene.getObjectByName('낡은 야영지').visible));
 await at(8.14);await key('e');
 assert.equal((await at(14.115)).fireFlight,2);
 assert(await ev(()=>JSON.stringify(review.where())===JSON.stringify(review.before)),'replay advances no timer or story state');
 await key('Escape');await step(.12);
 assert(await ev(()=>{
   const {v,c,camp}=review;
   return !v.scene.getObjectByName('갈대숲 멧새').userData.fromFire&&!camp()&&!c.tale.modal&&!c.paused&&v.scene.getObjectByName('낡은 야영지')?.visible&&
     c.tale.current.id==='pages'&&!c.tale.q.cabin&&v.gpu.getContext().getError()===0&&
     localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('습지의 저녁 · 두 잔 · 호루라기 답신 · 눈빛과 도약 · 빈 의자 · 전체 재생과 회상 복귀',audio)
}
