const assert=require('node:assert/strict');
module.exports=async function fireside({page,ev,key,step}){
 await ev(()=>{
   TrailPlan.newSeed=()=>5;
   const play=MarshAudio.play;review.cues=[];
   MarshAudio.play=(k,...args)=>{review.cues.push(k);return play(k,...args)};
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
   return {doyun:see('Doyun'),rise:see('Whistle'),reply:see('내 황동 호루라기'),
     steam:see('두 잔의 김'),scarf:see('빈 의자에 남은 붉은 목도리'),
     amber:m.clearing.heat,flame:v.scene.getObjectByName('불길과 숯불').count,
     eyes:eyes.visible&&Math.abs(p.x)<1&&Math.abs(p.y)<1,tiger:see('tiger'),
     night:v.uniforms.night.value,gl:v.gpu.getContext().getError()}
 },time);
 await key('Enter');await step(.15);
 assert(await ev(()=>review.c.tale.q.pending==='prologue'&&!review.c.tale.q.cabin));
 const hot=await at(1.43);
 assert(hot.flame>0&&hot.doyun&&hot.steam&&!hot.scarf&&hot.amber===1);
 const up=await at(7.57),down=await at(9.03);
 assert(up.rise&&!up.reply&&down.reply&&!down.rise,'the two-part signal');
 const pairs=await at(17.83),rush=await at(19.875);
 assert(pairs.eyes&&!pairs.tiger&&rush.tiger&&!rush.eyes&&pairs.night>hot.night);
 const cold=await at(24.52);
 assert(cold.scarf&&!cold.steam&&!cold.doyun&&!cold.flame&&cold.amber<.1&&!cold.gl);
 await at(34.55);await step(.06);
 assert(await ev(()=>!review.camp()&&review.c.tutorial?.first));
 const audio=await ev(()=>review.cues);
 for(const cue of ['hearthHiss','reedGust','whistleup','whistledown','rustle','step','growl','snap','snarl','wings','memory'])assert(audio.includes(cue),cue);
 await key('k');await step(.15);
 assert(await ev(()=>!review.c.tale.q.pending&&review.c.tale.q.memories.filter(f=>f==='prologue').length===1));
 await ev(()=>{
   const {c,step}=review,t=c.tale;
   c.peril.grace=100;
   Object.assign(t.q,{guide:true,chapter:0,index:2});
   const p=t.mark();
   Object.assign(c.hero,{x:p.x+5,y:p.y+19});
   step(.212);
   review.where=()=>[c.hero.x,c.hero.y,c.hero.hp,c.now,t.q.index,t.q.chapter,t.q.read.slice(),t.q.memories.slice(),c.runSeed];
   review.before=review.where();
   t.preview('prologue');step(.11)
 });
 assert(await ev(()=>review.camp()&&!review.v.scene.getObjectByName('낡은 야영지').visible));
 await at(8.14);
 assert(await ev(()=>JSON.stringify(review.where())===JSON.stringify(review.before)),'replay advances no timer or story state');
 await key('Escape');await step(.12);
 assert(await ev(()=>{
   const {v,c,camp}=review;
   return !camp()&&!c.tale.modal&&!c.paused&&v.scene.getObjectByName('낡은 야영지')?.visible&&
     c.tale.current.id==='pages'&&!c.tale.q.cabin&&v.gpu.getContext().getError()===0&&
     localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('습지의 저녁 · 두 잔 · 호루라기 답신 · 눈빛과 도약 · 빈 의자 · 전체 재생과 회상 복귀',audio)
}
