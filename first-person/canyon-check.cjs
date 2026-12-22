const assert=require('node:assert/strict');
module.exports=async function canyon({ev,key,page,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {v,c,step}=review,t=c.tale,q=t.q;
   c.peril.grace=420;c.frontier.permit=3;c.roaming.settle();
   Object.assign(q,{chapter:3,index:2,guide:true,read:['reed','water','name'],traces:['water']});
   const site=t.mark();
   Object.assign(c.hero,{x:site.x-6,y:site.y+18});step(.152);
   window.noted=[];const play=MarshAudio.play;
   MarshAudio.play=(k,...a)=>{noted.push(k);return play(k,...a)};
   const draw=v.paint;
   v.paint=(t,...a)=>{
     if(window.checkFrame)draw(t,...a);
     else v.uniforms.clock.value=t
   };
   window.utterance=()=>{
      const s=v.scene.getObjectByName('내 황동 호루라기');
      const m=t.modal;
      return [!!s?.visible,m?.step,m?.canyonAt,m?.follow,m?.observation?.lapping,
         noted.filter(k=>k==='canyonCall').length,t.current.id,q.calledAtFalls]
   };
   window.savedSignal=()=>{Expedition.save(c);return Expedition.read().frontier.story.calledAtFalls}
 });
 const press=async(k,dt=.13)=>{await key(k);await step(dt)};
 const pose=()=>ev(()=>utterance());
 const saved=()=>ev(()=>savedSignal());
 await press('e');await press('o');assert.equal((await pose())[2],undefined);
 await step(3.49);assert((await pose())[4],'drinks at the bank');
 await press('o',.644);const first=await pose();
 assert(first[0]&&first[2]>3.4&&first[5]===1,'real whistle '+first);
 await press('o',1.375);
 const reply=await pose();
 assert(!reply[0]&&reply[2]===first[2]&&!reply[4]&&reply[5]===1,'once only '+reply);
 await press('Escape');
 assert.equal((await pose())[6],'watch');assert.equal(await saved(),undefined);
 assert(!(await ev(()=>!!review.v.scene.getObjectByName('내 황동 호루라기'))),'released');
 await press('e',1.07);await press('e',.33);
 const b=await ev(()=>review.c.tale.modal.buttons.find(b=>b.i===7));assert(b);
 await page.touchscreen.tap(b.x+b.w/2,b.y+b.h/2);
 await step(.976);
 const palmed=await pose();
 assert(palmed[0]&&palmed[5]===2&&palmed[3],'touched signal '+palmed);
 await step(1.079);
 assert.equal(await ev(()=>review.c.tale.modal.sketch),undefined);
 await ev(()=>{window.checkFrame=true;review.step(.14);window.checkFrame=false});
 assert.equal(await ev(()=>review.c.tale.modal.sketch?.length),7200);
 await step(.611);
 assert.equal((await pose())[1],0);
 await step(2.31);
 assert.equal((await pose())[1],1);
 await press('e',5.09);assert.equal((await pose())[1],2);
 await press('e');assert.equal(await saved(),true);
 await press('e');
 await ev(()=>review.c.tale.preview('falls'));await step(.09);
 await press('e',4.61);await press('e',5.0);await press('e');
 assert.equal(await saved(),true);
 assert.equal((await pose())[5],2);
 assert.equal(await ev(()=>review.c.tale.q.studies.falls.length),7200);
 const answers=await ev(()=>{
    const {c}=review,{pageFor}=c.letters,q=c.tale.q;
    const late={...q,chapter:7,sawItTurn:true,sentSignal:true};
    return [pageFor(q,3),pageFor(late,7),pageFor({...late,calledAtFalls:false},7)].map(rows=>rows.join(' '))
 });
 assert(answers[0].includes('끝이 낮더라'));
 assert(answers[1].includes('폭포에서')&&!answers[2].includes('폭포에서'));
 const state=await ev(()=>[review.c.tale.q.studies.falls.length,review.c.tale.current.id,review.c.tale.q.calledAtFalls]);
 await page.reload();await step(.3);
 assert.deepEqual(await ev(()=>[review.c.tale.q.studies.falls.length,review.c.tale.current.id,review.c.tale.q.calledAtFalls]),state);
 console.log('첫 신호 · 키보드, 취소, 물 마시기 중단, 반복 방지, 터치, 관찰, 무응답 회상, 저장',state)
}
