const assert=require('node:assert/strict');
module.exports=async({ev,key,page,step})=>{
 await key('Enter');await key('Enter');await key('k');
 async function speed(){
   await ev(()=>{
     const {c,v}=review;v.paint=t=>v.uniforms.clock.value=t;
     v.interior=()=>{};c.peril.grace=198
   })
 }
 await speed();
 await ev(()=>{
   const {c,step}=review,t=c.tale;
   c.frontier.permit=5;c.roaming.settle();
   Object.assign(t.q,{chapter:5,index:2,read:['reed','watch','name','compare','drift'],guide:true,room:[]});
   const p=t.mark();Object.assign(c.hero,{x:p.x,y:p.y+30});step(.18)
 });
 const act=async(k='e',n=.112)=>{await key(k);await step(n)};
 const snap=()=>ev(()=>{const {c,v}=review,m=c.tale.modal;
   return [m?.film,m?.index,m?.detail===true,!!m?.heelCompare,c.tale.q.room.slice(),c.tale.q.relics.length,!!v.lodge]
 });
 const turn=()=>ev(()=>review.v.lodge.stage.getObjectByName('지도를 뒤집다').rotation.x);
 await act();await act('5');assert(await ev(()=>review.c.tale.modal.lock>0));
 await act('4',2.5);assert.equal(Math.abs(await turn()),0);
 await act('e',.719);assert(Math.abs(await turn()+1.4)<.278);
 await step(.92);assert(Math.abs((await turn())+Math.PI)<.005);
 await act('f',2.38);
 assert(await ev(()=>review.c.tale.modal.heelSound));
 assert.deepEqual(await snap(),['cabin',3,true,true,[],0,true]);
 await act('Escape');assert.deepEqual(await snap(),['cabin',3,true,false,[],0,true]);
 await act('Escape');assert.deepEqual(await snap(),['cabin',3,false,false,[],0,true]);
 assert(!(await ev(()=>review.c.tale.q.heelMatch)));await step(.636);
 await act('4',1.961);await act('e',1.87);
 await page.touchscreen.tap(197,494);await step(.32);
 assert((await snap())[3]);await page.touchscreen.tap(849,163);await step(.214);
 assert((await snap())[3]);await step(1.51);await page.touchscreen.tap(481,482);await step(.197);
 await act();assert.deepEqual(await snap(),['cabin',0,false,false,[3],1,true]);
 assert(await ev(()=>review.c.tale.q.heelMatch));
 assert(await turn()<-2.6,'back stays in the hands');
 await step(.094);const rest=await turn();await step(.529);
 assert(rest<-.25&&rest>-3.13&&Math.abs(await turn())<.01,'paper returned to its pins');
 await act('Escape');assert(!await ev(()=>!!review.v.lodge));
 await ev(()=>Expedition.save(review.c));
 await page.reload();await ev(require('../inquiry/stage.cjs'));await speed();await act('Enter',.122);
 assert(await ev(()=>review.c.tale.q.room.join(',')==='3'&&review.c.tale.q.heelMatch));
 await act('l');await act('t');await act('ArrowRight',1.11);
 assert(await ev(()=>review.c.sujinBook.part===2&&review.c.book.index===5));
 await act('Escape');await act('Escape');
 await ev(()=>{const {c,step}=review,p=c.tale.mark();Object.assign(c.hero,{x:p.x,y:p.y+30});step(.156)});
 await act();await act('5');assert(await ev(()=>review.c.tale.modal.lock>0));
 for(const i of [1,2,3,4,5]){
   await act(String(i),i===3?4.93:2.38);
   if(i===4)await act('e',1.26);
   await act()
 }
 assert(await ev(()=>review.c.tale.modal.memory));
 await act();
 await ev(()=>review.followEvidence('oldPost'));
 const state=await ev(()=>{const {c}=review,t=c.tale;
   return [t.current.id,c.frontier.permit,t.q.room.length,t.q.relics.length,t.q.rifle,t.modal.summary]
 });
 assert.deepEqual(state,['ridge',6,5,5,true,true]);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'&&
   review.c.recap('ridge',review.c.tale.q).includes('세 땀')));
 console.log('지도 앞뒤 회전, F·터치, 중단과 반환, 저장과 재진입, 일지, 단풍령 인계',state)
}
