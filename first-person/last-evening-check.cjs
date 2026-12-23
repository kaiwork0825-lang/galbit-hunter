const assert=require('node:assert/strict');

// Start with a real expedition, put it on a resident contract, then visit
// the title through an actual reload. Never manufacture the resuming flag.
module.exports=async({page,ev,key,step})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917});
 const saved=()=>ev(()=>localStorage.getItem('fp.goldmarsh.expedition.v1'));
 const panel=()=>ev(()=>review.ui.buttons.map(a=>a.id));
 const button=id=>ev(id=>review.ui.buttons.find(a=>a.id===id),id);
 const play=await button('start');
 assert.equal(play.x+play.w/2,480);
 assert(!(await panel()).includes('evening'));
 await key('l');await step(.076);
 assert(await ev(()=>review.ui.mode==='ready'&&!review.ui.lastEvening));
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.15);
 await ev(()=>{
   const {c}=review;
   c.frontier.pin=0;
   c.tale.guide(false);Expedition.save(c)
 });
 const initial=await saved();
 assert(initial&&JSON.parse(initial).frontier.story.guide===false);
 await page.reload();
 const fast=n=>ev(n=>review.advanceTime(n),n);
 const press=async(k,n=.154)=>{await key(k);await fast(n)};
 const tap=async id=>{
   const xy=await ev(id=>{
     const b=review.ui.buttons.find(b=>b.id===id);
     if(!b)throw Error('missing control '+id);
     const box=document.getElementById('field').getBoundingClientRect();
     return [box.x+(b.x+b.w/2)*box.width/960,box.y+(b.y+b.h/2)*box.height/540]
   },id);
   await page.touchscreen.tap(...xy);await fast(.36)
 };
 const setup=()=>ev(async()=>{
   await document.fonts.ready;
   const r=review,{c,ui,v}=r;
   r.saved=()=>JSON.stringify([c.hero.x,c.hero.y,c.phase,c.now,c.runSeed,
      c.frontier.pin,c.frontier.permit,c.meals.stock,c.tale.q,c.quest.name,c.quest.count]);
   r.notes=[];const play=MarshAudio.play;
   MarshAudio.play=(name,pan,...args)=>{
     if(['whistleup','whistledown','reedGust'].includes(name))r.notes.push([name,pan,ui.lastEvening?.whistle]);
     return play(name,pan,...args)
   };
   v.paint=t=>{v.uniforms.clock.value=t};
   r.advanceTime=n=>{while(n>.000001){r.step(Math.min(.05,n));n-=.05}};
   r.advanceTime(.1);
   return [c.resuming,ui.mode,c.tale.q.guide,c.frontier.pin,r.saved()]
 });
 const before=await setup();
 assert.deepEqual(before.slice(0,4),[true,'ready',false,0]);
 assert.deepEqual(await button('start'),play);
 const bookmark=await button('evening');
 assert(bookmark&&bookmark.x+bookmark.w<play.x);
 await press('l',.42);
 assert.deepEqual(await panel(),['voices','firstNight','fold','resumeStory']);
 await press('f',1.37);await press('f',4.357);
 const notes=await ev(()=>review.notes);
 assert.deepEqual(notes.map(n=>n.slice(0,2)),[['whistleup',.29],['whistledown',-.34],['reedGust',-.12]]);
 assert(notes.every((n,i)=>Math.abs(n[2]-[.93,2.49,4.33][i])<.051));
 await press('Escape');
 assert(await ev(()=>review.ui.mode==='ready'&&!review.ui.lastEvening));
 assert.equal(await ev(()=>review.saved()),before[4]);
 assert.equal(await saved(),initial);

 await tap('evening');await tap('voices');await tap('fold');await fast(1.4);
 assert.equal(await ev(()=>review.notes.length),3);
 assert.equal(await saved(),initial);
 await tap('evening');
 const lengths=await ev(()=>{
   const {c,ui,step}=review,q=c.tale.q;
   const original={...q},wrap=MenuArt.wrap;
   let count=0,lines=0;
   const captures=[];
   const g=document.querySelector('#hud').getContext('2d'),draw=g.fillText;
   g.fillText=function(s,...args){captures.push(s);return draw.call(this,s,...args)};
   MenuArt.wrap=(...args)=>{
     const rows=wrap(...args);
     lines=Math.max(lines,rows.length);
     return rows
   };
   try{
     for(const [chapter,a] of Storyline.chapters.entries())for(const [index,n] of a.steps.entries()){
       Object.assign(q,{chapter,index});
       const snapshot=JSON.stringify(q);
       step(.05);
       if(snapshot!==JSON.stringify(q))throw Error('bookmark changed '+n.id);
       count++
     }
     Object.assign(q,{chapter:4,index:5});step(.04);
     const early=captures.some(row=>row.includes('고기 한 점'));
     q.sawGift=true;step(.04);
     const gift=captures.some(row=>row.includes('고기 한 점'));
     Object.assign(q,{chapter:7,index:3,closed:true});step(.04);
     return [count,lines,early,gift,captures.some(row=>row.includes('자유 탐사'))]
   }finally{
     MenuArt.wrap=wrap;g.fillText=draw;
     for(const k of Object.keys(q))if(!(k in original))delete q[k];
     Object.assign(q,original);step(.054)
   }
 });
 assert(lengths[1]>0&&lengths[1]<=4,JSON.stringify(lengths));
 assert.deepEqual(lengths,[49,lengths[1],false,true,true]);
 assert.equal(await ev(()=>review.saved()),before[4]);
 await tap('resumeStory');
 const after=await ev(()=>{
   const {ui,c}=review;
   return [ui.mode,!!ui.lastEvening,c.awaitDeparture,c.frontier.pin,
     c.tale.guided,Expedition.read().frontier.story.guide,localStorage.getItem('goldmarsh.expedition.v1')]
 });
 assert.deepEqual(after,['play',false,false,0,true,true,'2D preserved']);
 await ev(()=>{const {c}=review;c.tale.guide(false);Expedition.save(c)});
 await page.reload();await setup();
 await press('l');await press('Escape');await press('Enter');
 assert(await ev(()=>review.ui.mode==='play'&&!review.c.tale.guided&&review.c.frontier.pin===0));
 await page.reload();await ev(()=>{review.advanceTime=n=>review.step(n)});await step(.15);
 await tap('evening');await tap('firstNight');
 await step(.13);
 const now=await ev(()=>{const {c,ui}=review;return [ui.mode,c.tale.modal?.film,c.tale.modal?.replay,!!c.tale.q.guide,c.frontier.pin,c.tale.q.askedAgain||false]});
 assert.deepEqual(now,['panel','prologue',true,false,0,false]);
 const point=async i=>{
   const xy=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     if(!b)throw Error('missing prologue action '+i);
     const box=document.getElementById('field').getBoundingClientRect();
     return [box.x+(b.x+b.w/2)*box.width/960,box.y+(b.y+b.h/2)*box.height/540]
   },i);
   await page.touchscreen.tap(...xy)
 };
 await step(8.83);await point(3);await step(.85);await point(2);await step(16.985);
 assert(await ev(()=>review.c.tale.modal?.prompt===2&&review.c.tale.modal.askedAgain));
 await point(2);await step(12.239);
 assert(await ev(()=>review.c.tale.modal?.prompt===3&&!!review.v.scene.getObjectByName('비어 있는 조수석')));
 await point(2);await step(9.97);
 assert(await ev(()=>{const {c,ui,v}=review;const save=Expedition.read().frontier;
   return ui.mode==='play'&&!c.tale.modal&&!c.tale.q.askedAgain&&!c.tale.q.answeredAtFire&&!c.tale.guided&&c.frontier.pin===0&&
     save.pin===0&&!save.story.guide&&!save.story.askedAgain&&!v.scene.getObjectByName('비어 있는 조수석')&&v.gpu.getContext().getError()===0
 }));
 console.log('지난 이야기 · 저장 유지, 두 휘파람, 30개 목표, 직접 이어가기',lengths,notes,after)
}
