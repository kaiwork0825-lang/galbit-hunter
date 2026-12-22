const assert=require('node:assert/strict');
module.exports=async function ruin({ev,key,step,page}){
 const press=async(k,dt=.11)=>{await key(k);await step(dt)};
 async function tap(i){
   const xy=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     const r=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.y<0||b.y+b.h>540||b.x<555||b.x+b.w>958)throw Error('tap area '+i);
     return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540]
   },i);
   await page.touchscreen.tap(...xy);await step(.079)
 }
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,v,s}=review;
   c.runSeed=917;c.peril.grace=300;c.frontier.permit=0;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(c.tale.q,{guide:true,chapter:0,index:2,read:['reed','meal']});
   Object.assign(s,{down:1,stowed:true,time:19,pitch:-.135,yaw:-.069});
   review.find=k=>v.scene.getObjectByName(k);
   const play=MarshAudio.play;review.cues=[];
   MarshAudio.play=(k,...args)=>{review.cues.push(k);return play(k,...args)};
   review.saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   const p=c.tale.mark();
   Object.assign(c.hero,{x:p.x+5,y:p.y+18});
   review.still=()=>[c.hero.x,c.hero.y,review.readHealth(),s.yaw,s.pitch];
   review.before=review.still();
   review.old=c.frontier.vouchers
 });
 await step(.114);
 await press('e',1.8);
 assert(await ev(()=>{
   const {c,e,v,find}=review;
   const m=c.tale.modal;
   const mug=find('찌그러진 양철잔'),p=mug.position.clone().project(e);
   return m?.node?.id==='pages'&&m.closeView?.length===2&&m.cupUp&&p.x> -1&&p.x<.21&&Math.abs(p.y)<.99&&
     v.uniforms.pressed.value.w&&find('다시 잡은 양철잔').children[0].visible
 }),'lifting the dented cup');
 await step(1.9);await tap(0);await step(2.329);
 assert(await ev(()=>review.c.tale.modal.peeled&&!review.c.tale.modal.spread));
 await press('Escape');
 assert(await ev(()=>{
   const {c,find,v,saved}=review;
   return !c.tale.modal&&!c.paused&&c.tale.current.id==='pages'&&
    find('기름종이에 싼 수첩').visible&&!saved().relics.includes('기름종이 수첩')&&!v.uniforms.pressed.value.w
 }),'abort restores packet');
 await press('e');await tap(0);await step(4.14);
 assert(await ev(()=>{
   const {find,e,v,still,before}=review;
   const piece=find('기름종이에 싼 수첩');
   const a=piece.position.clone().project(e);
   return Math.abs(a.x)<1&&a.x<.17&&Math.abs(a.y)<.91&&find('첫 장을 펼치다').rotation.y< -2.88&&
     v.gpu.getContext().getError()===0&&JSON.stringify(still())===JSON.stringify(before)
 }),'cover and view');
 // The extra discovery is optional. Lifting the dry reed neither
 // commits a choice nor bypasses the real notebook collection.
 await press('f',1.421);
 assert(await ev(()=>{
   const {find,c,v,e}=review;
   const sprig=v.scene.getObjectsByProperty('name','말려 둔 갈대 한 줄기').find(o=>o.visible&&o.parent.name!=='진흙 위에 맞춰 든 속표지');
   if(!sprig)throw Error('no reed in hand');
   const a=sprig.getWorldPosition(e.position.clone()).project(e);
   const m=c.tale.modal;
   return m.stalk.pinch&&m.stalk.flake&&!c.tale.q.grassMark&&!m.grassMark&&a.x> -1&&a.x<.18&&Math.abs(a.y)<.87&&
      v.scene.getObjectsByProperty('name','풀에서 떨어진 씨앗').some(f=>f.visible)&&
      find('기름종이에 싼 수첩').children.filter(o=>o.name==='왼손 장갑'&&o.visible).length===1
 }),'a reed from the hollow');
 await tap(37);await step(1.29);
 assert(await ev(()=>!review.c.tale.modal.stalk&&!review.saved().grassMark),'return dry reed to the hollow');
 await tap(37);await press('Escape');
 assert(await ev(()=>!review.c.tale.modal.stalk&&!review.c.paused&&review.c.tale.modal.at===1),'only the reed');
 await tap(37);await step(1.91);await press('e',2.49);
 assert(await ev(()=>{
   const {find,c,saved}=review,press=find('첫 장을 펼치다').getObjectByName('말려 둔 갈대 한 줄기');
   return press.visible&&c.tale.modal.grassMark&&!saved().grassMark
 }),'tucked between pages, not collected');
 await press('Escape');
 assert(await ev(()=>!review.c.tale.modal&&!review.saved().grassMark&&!review.c.paused),'leaving without the book');
 await ev(()=>review.c.tale.q.words=[2]);
 await press('e');await tap(0);
 // Cue it before the initial oilskin animation has finished.
 await press('f',.274);await press('e',6.77);
 assert(await ev(()=>{
    const {find,c}=review;
    return c.tale.modal.grassMark&&find('첫 장을 펼치다').rotation.y< -2.88&&c.tale.current.id==='pages'
 }),'early input still lets the book open');
 await tap(0);
 assert(await ev(()=>!!review.saved().grassMark),'reed saved with real quest step');
 assert(await ev(()=>review.c.tale.current.id==='first'&&!review.find('기름종이에 싼 수첩').visible&&
   review.saved().relics.filter(id=>id==='기름종이 수첩').length===1),'collect once');
 const located=await ev(()=>{
   const {c,step}=review,t=c.tale;
   const lead=t.lead();Object.assign(c.hero,{x:lead.x,y:lead.y});step(.198);
   const progress=t.search.progress;step(.94);
   const p=t.mark();Object.assign(c.hero,{x:p.x+6,y:p.y+14});step(.164);
   return progress>0&&t.q.traces.includes('first')&&t.near()!=null
 });
 assert(located,'original search area');
 await press('e');await tap(2);
 assert(await ev(()=>review.c.tale.modal.wrong&&review.c.tale.modal.asking&&!review.c.frontier.permit&&
    !review.find('진흙 위에 맞춰 든 속표지').visible),'wrong answer');
 await tap(1);await step(.99);
 assert(await ev(()=>{
   const {e,find,c}=review;
   const note=find('진흙 위에 맞춰 든 속표지'),p=note.position.clone().project(e);
   const m=c.tale.modal,print=m.closeView[0],q=p.clone().set(print.x,print.y,print.z).project(e);
   return note.getObjectByName('말려 둔 갈대 한 줄기').visible&&m.solved&&!m.wrong&&note.visible&&p.x>-.931&&p.x<q.x-.259&&q.x<.09&&Math.abs(p.y)<.86
 }),'side by side');
 await tap(0);await step(.888);
 assert(await ev(()=>{
   const a=review.c.tale.modal.closeView;
   return a[2].x<a[0].x&&!review.find('진흙 위에 맞춰 든 속표지').visible
 }),'westward view');
 await tap(0);
 await ev(()=>review.followEvidence('silt'));
 assert(await ev(()=>{
   const {c,saved,v}=review;
   return c.tale.modal.summary&&c.frontier.permit===1&&saved().chapter===1&&saved().grassMark===true&&c.frontier.vouchers===review.old+1&&
     !v.uniforms.pressed.value.w&&!v.gpu.getContext().getError()&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }),'river access');
 await press('e');
 assert(await ev(()=>!review.c.tale.modal&&review.c.tale.current.id==='boat'&&!review.c.paused));
 const cues=await ev(()=>review.cues);
 for(const k of ['pinchStem','tinSet','tinLift','oilWipe','mapFold','page','sketchMatch','seal'])assert(cues.includes(k),k);
 console.log('1장 · 양철잔과 마른 갈대, 내려놓기와 취소, 수첩 수령과 재방문, 진흙길 책갈피와 허가',cues)
}
