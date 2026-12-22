const assert=require('node:assert/strict');
module.exports=async function pineCheck({ev,press,step,go,tap,close}){
 await go('mill');
 for(let i=0;i<3;i++)await press('e');
 const event=await ev(()=>{
   const {c,step,v,s}=review;
   if(c.tale.current.id!=='pack')throw Error('pine start');
   const paint=v.paint,grove=MarshAudio.grove;
   const calls=[];
   MarshAudio.grove=(name,x,z,...args)=>{
     if(name.startsWith('wolf'))calls.push({name,x,z,when:c.now});
     grove(name,x,z,...args)
   };
   const p=c.tale.mark();
   c.hero.x=p.x+88;c.hero.y=p.y+78;
   s.yaw=-.74;s.pitch=-.075;
   try{
     step(.07);
     v.paint=time=>{v.uniforms.clock.value=time};
     const body=c.marks.find(a=>a.kind==='wolf'&&a.alive&&Math.hypot(a.x/8-calls[0].x,a.y/8-calls[0].z)<.14);
     if(!body)throw Error('no wolf at voice');
     const head=()=>v.scene.children.find(o=>o.name==='wolf'&&Math.hypot(o.position.x-body.x/8,o.position.z-body.y/8)<.02)?.getObjectByName('Skull');
     const start=head().rotation.x;
     for(let i=0;i<24;i++)step(.04);
     const peak=head().rotation.x,jaw=head().getObjectByName('Jaw').rotation.x;
     if(peak>start-.19||jaw<.18)throw Error('vocal posture '+[start,peak,jaw]);
     for(let i=0;i<125;i++)step(.04);
     const aft=head().rotation.x;
     return [calls.map(a=>a.name),c.tale.q.howl,peak,aft]
   }finally{v.paint=paint;MarshAudio.grove=grove}
 });
 assert(event[1]&&event[0].filter(k=>k==='wolfCall').length===1&&event[3]>event[2]+.12,'one howl and release');
 await go('pack');await press('e',.65);await close();
 assert(await ev(()=>{
   const {v,c}=review;
   const marks=v.scene.getObjectByName(c.tale.current.name).userData.trail;
   return marks.filter(m=>m[3]==='moon'&&m[2]===-Math.PI/2).length===1&&marks.filter(m=>m[3]==='wolf').length>=5
 }),'westward pad and canine scatter');
 await tap(1);
 assert(await ev(()=>review.c.tale.modal.wrong),'overlap is a distractor');
 await tap(2);await step(.61);await close();await press('e');
 await go('den');await press('e',.57);await close();
 const beats=await ev(()=>{
   const {v,c,step,draw}=review;
   const play=MarshAudio.play;
   const times=[];
   let clock=0;
   MarshAudio.play=(key,...args)=>{
     if(key==='nick')times.push(clock);
     play(key,...args)
   };
   try{
     c.tale.key('KeyE');
     const frames=[];
     for(const duration of [.596,.165,.448,.454,.587,.651]){
       clock+=duration;step(duration);draw(true);
       const hand=v.handScene.getObjectByName('발톱 간격 옮기기');
       const marks=[1,2,3].map(i=>hand.getObjectByName('칼집 눈금 '+i));
       if(clock>2&&!(marks[0].position.x<marks[1].position.x&&marks[1].position.x<marks[2].position.x))throw Error('notch order');
       frames.push(v.inspectTool?marks.filter(m=>m.visible).length:-1)
     }
     return [frames,times]
   }finally{MarshAudio.play=play}
 });
 assert.equal(beats[1].length,3,'one scratch per mark');
 assert.deepEqual(beats[0],[0,1,2,3,3,-1]);
 await press('Escape');
 assert(await ev(()=>!review.c.tale.modal&&!review.c.tale.q.read.includes('den')&&!review.v.inspectTool),'cancel at den');
 await press('e');await press('e');await press('e');
 await ev(()=>review.followEvidence('resin'));
 await go('name');
 // Let Hansol speak and finish his charcoal sketch before leaving.
 await press('e',1.33);await press('e');await press('e');
 const portrait=await ev(()=>{
   const {v,c,step}=review,paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   try{for(let i=0;i<124;i++)step(.052)}finally{v.paint=paint}
   return [c.tale.modal?.node?.id,c.tale.modal?.at,c.speakerLine?.line,c.frontier.permit]
 });
 assert.deepEqual(portrait.slice(0,2),['name',2]);
 // The sketch now ends with a question before Hansol hands it over.
 await press('2',1.83);
 assert(await ev(()=>{const t=review.c.tale;
   return t.modal?.choice===1&&t.modal.answer.includes(t.q.sawEyes?'옷깃':'휘파람')&&t.q.answers.name===undefined
 }),'hear the second reply before handing over the sketch');
 await press('e');await press('e');
 assert(await ev(()=>{
   const {c}=review,t=c.tale;
   return t.modal?.summary&&t.q.chapter===3&&c.frontier.permit===3&&
     t.q.answers.name===1&&t.q.relics.includes('한솔의 목탄화')&&Gear.rank(c,'glass')===1
 }),'charcoal drawing, optics and falls permit');
 await press('e');
 console.log('솔바람 숲 · 늑대 울음과 자세 · 발톱과 둥근 발 · 눈금 0 → 3 · 건너뛰기와 산장 허가',event[0]);
}
