'use strict';
const assert=require('node:assert/strict');

module.exports=async function pass({page,ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.112);
 await ev(()=>{
   const {c,v,s,game,step}=review,t=c.tale;
   c.frontier.permit=4;c.roaming.settle();c.peril.grace=600;
   Object.assign(t.q,{guide:true,chapter:4,index:0,read:Storyline.chapters.slice(0,4).flatMap(k=>k.steps.map(n=>n.id)),
     answers:{name:1,ledge:1},relics:['기름종이 수첩'],showedBook:true,printRead:true});
   const p=Villagers.spot({zone:3,person:0});
   Object.assign(c.hero,{x:p.x+3,y:p.y+16});game.reset();
   Object.assign(s,{down:1,stowed:true,pitch:-.082,yaw:.034});game.camera(0);
   const logged=review.notes=[],play=MarshAudio.play,dialogue=c.speechPanel;
   MarshAudio.play=(n,...args)=>{logged.push(n);return play(n,...args)};
   c.speechPanel=(g,c,d,panel,alpha)=>{
     if(!panel.hit)return dialogue(g,c,d,panel,alpha);
     const buttons=review.passHit={};
     return dialogue(g,c,d,{...panel,hit:(x,y,w,h,i)=>{
       if(x<0||y<0||x+w>960||y+h>540)throw Error('touch button outside');
       buttons[i]=[x+w/2,y+h/2];
       return panel.hit(x,y,w,h,i)
     }},alpha)
   };
   const paint=v.paint;
   review.waitHere=(dt,fps)=>{
     try{
       v.paint=t=>v.uniforms.clock.value=t;
       for(let i=0;i<dt-.0001;i+=1/fps)step(Math.min(dt-i,1/fps))
     }finally{v.paint=paint}
     step(.014)
   };
   review.guide=()=>{
     const t=c.tale,q=t.q,m=c.witness.pass.active,root=v.scene.getObjectByName('은경이 집은 깃털');
     const reach=v.scene.getObjectByName('깃을 받는 장갑');
     const kept=v.articleScene?.getObjectByName('구름재에서 받은 깃');
     const see=(k)=>{if(!k)return false;for(;k;k=k.parent)if(!k.visible)return false;return true};
     const tips=a=>['연두','붉은'].map(color=>see(a?.getObjectByName(color+' 실을 감은 깃')));
     return {person:c.book.contact?.name,first:q.answers.ledge,returned:!!q.returnedQuill,
       step:m?.step??-1,t:c.witness.pass.motion()?.t,line:c.conversation.last?.line,choices:c.conversation.last?.choices,
       hand:see(reach),pair:tips(root),book:tips(kept),staff:see(v.scene.getObjectByName('도윤을 기다리는 깃')),
       buttons:review.passHit,open:c.book.opened,paused:c.paused,letter:c.letters.pageFor(q,3)[0],notes:logged,
       trip:[t.current.id,q.guide,q.read.length,q.relics.length,c.wallet.gold,c.frontier.permit,c.frontier.vouchers,
         c.frontier.cleared.length,Requests.tickets(c).length,s.ammo],gl:v.gpu.getContext().getError()}
   }
 });
 const state=()=>ev(()=>review.guide());
 const run=(dt=.119,fps=24)=>ev(([d,hz])=>review.waitHere(d,hz),[dt,fps]);
 const press=async (k,dt,fps)=>{await key(k);await run(dt,fps)};
 const tap=async (i,dt,fps)=>{
    const [x,y]=await ev(i=>{
       const r=document.querySelector('#field').getBoundingClientRect();
       const [x,y]=i==='news'?[136,49]:review.passHit[i];
       return [r.x+x*r.width/960,r.y+y*r.height/540]
    },i);
    await page.touchscreen.tap(x,y);await run(dt,fps)
 };
 await run(.263);
 const start=await state();assert(start.staff&&!start.returned);
 // Before the falls and on older saves the contact keeps its original keys.
 const setup=async (answer,watch)=>ev(([a,k])=>{
    const q=review.c.tale.q;
    q.answers.ledge=a;if(!k)q.read=q.read.filter(id=>id!=='watch');
    else if(!q.read.includes('watch'))q.read.push('watch')
 },[answer,watch]);
 for(const [answer,watch]of [[1,false],[null,true],[0,true]]){
    await setup(answer,watch);await press('e',.714);await press('f');
    const a=await state();assert.equal(a.person,'은경');assert.equal(a.step,-1);
    await press('Escape',.583)
 }
 await setup(1,true);
 await press('e',.868);await tap('news',.581);
 let a=await state();assert(a.step===0&&a.line.includes('옆을 돌아')&&a.staff);
 await tap(1,.513);a=await state();assert(a.step===3&&a.staff&&!a.returned);
 await tap(0,.784);a=await state();
 assert(!a.open&&!a.returned&&a.staff);assert.deepEqual(a.trip,start.trip);
 await press('e',.87);await press('f');await press('1',.583);
 assert.equal((await state()).step,1);
 await press('e',2.882);a=await state();
 assert(!a.staff&&a.hand&&!a.returned);assert.deepEqual(a.pair,[false,true]);
 await press('Escape',.459);a=await state();
 assert(a.step<0&&a.person==='은경'&&a.staff&&!a.returned&&!a.paused);
 await press('f');await press('Enter');await press('e',.876);await press('e',.591);
 a=await state();assert(a.step===2&&a.t>=7&&a.line.includes('빨간')&&!a.returned);
 await press('Escape');
 await tap('news',.567);await tap(0,.47);await tap(0,1.89,19);
 a=await state();assert(a.staff&&a.hand&&!a.returned&&a.step===2,JSON.stringify(a));
 await run(.921,19);a=await state();
 assert(!a.staff);assert.deepEqual(a.pair,[false,true]);
 await run(2.51,60);a=await state();assert.deepEqual(a.pair,[true,true]);
 assert(a.first===1&&!a.returned&&a.hand);
 assert(['oilWipe','glovePick','openPacket','pinchStem'].every(k=>a.notes.includes(k)));
 await run(2.39);await tap(0,.76);
 a=await state();
 assert(a.returned&&a.first===1&&!a.staff&&!a.hand&&!a.paused&&!a.open&&a.letter.includes('다시 산장'));
 assert.deepEqual(a.trip,start.trip);
 await ev(()=>{
   const {c}=review;Expedition.save(c);
   c.frontier.story=Expedition.read().frontier.story;
   c.tale=Tale.create(c,c.tale.events,false)
 });
 await run(.2);a=await state();
 assert(a.returned&&a.first===1&&!a.staff);assert.deepEqual(a.trip,start.trip);
 await press('l');await press('ArrowRight');await press('f',.834);
 assert.deepEqual((await state()).book,[true,true]);
 await press('Escape');await press('Escape',.39);
 await press('e',.872);await press('f');a=await state();
 assert(a.person==='은경'&&a.step<0&&!a.staff&&!a.gl);
 await press('e',.623);
 assert.equal((await state()).trip[8],1,'original contract still available');
 assert.equal(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')),'2D preserved');
 console.log('은경 재방문 · 보류, 취소, 두 손의 매듭, 건너뛰기, 두 깃, 첫 대답과 다음 목표, 원래 의뢰',a.trip)
}
