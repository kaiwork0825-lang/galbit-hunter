// No survey, a return after the hunt, the anonymous reply, and a
// previous promise, all in a real conversation. Text stays in this save.
const assert=require('node:assert/strict');
module.exports=async function returnAtFord({ev,page,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.16);
 const press=async(code,t=.104)=>{await key(code);await step(t)};
 const status=()=>ev(()=>{
    const {c,v}=review,a=c.witness.active,q=c.tale.q,m=document.querySelector('#ford-name');
    return {open:m.open,input:m.querySelector('input').value,valid:!m.querySelector('[data-sign]').disabled,
      at:a?.at,returned:a?.returning,nick:a?.name,letter:c.witness.page?.returning,choice:q.words?.[7],
      writing:v.printView?.getObjectByName('나루의 연필').visible,dialogue:c.conversation.last?.line,
      row:c.book.row,book:c.book.opened,paused:c.paused,slip:q.fordReturn}
 });
 const touch=async(x,y,t=.092)=>{
    const [a,b]=await ev(([x,y])=>{
       const r=document.getElementById('field').getBoundingClientRect();
       return [r.left+x*r.width/960,r.top+y*r.height/540]
    },[x,y]);
    await page.touchscreen.tap(a,b);await step(t)
 };
 const opening=await ev(()=>{
    const {c,s,step,game}=review;
    c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=381;
    const job=Contracts.jobs[70],a=Villagers.spot(job),q=c.tale.q;
    const steps=Storyline.chapters.flatMap(x=>x.steps.map(k=>k.id));
    Object.assign(q,{chapter:7,index:2,guide:true,read:steps.slice(0,-2)});
    Object.assign(c.hero,{x:a.x-3,y:a.y+18});
    Object.assign(s,{yaw:.151,pitch:-.108,down:1,stowed:true,time:19});
    game.reset();step(.158);
    c.book.open(a);step(.34);
    return [a.name,c.book.row,c.wallet.gold,c.frontier.cleared.length,q.read.length]
 });
 assert.equal(opening[0],'선화');
 await press('f');
 assert.equal((await status()).at,undefined);
 await ev(()=>{const q=review.c.tale.q;q.index++;q.read.push('hunt');review.step(.126)});
 await touch(122,45,.41);
 let r=await status();
 assert(r.returned&&r.at===-1&&r.dialogue.includes('미루')&&!r.slip,JSON.stringify(r));
 await press('1');
 assert((await status()).open);
 await page.keyboard.insertText('늦잠');
 await ev(()=>{
    const a=document.activeElement;
    a.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
    a.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter',bubbles:true,cancelable:true,isComposing:true}))
 });
 r=await status();assert(r.open&&!r.valid&&!r.slip);
 await ev(()=>document.activeElement.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));
 await press('Escape');r=await status();assert(!r.open&&!r.slip&&r.book&&r.at===-1&&!r.paused);
 await press('2',.432);r=await status();
 assert.equal(r.at,1);assert.equal(r.slip.name,'');assert(!r.writing);
 await press('Escape');await press('Escape',.4);
 await ev(()=>{
    const {c,step}=review,q=c.tale.q;
    q.read.push('farewell');q.closed=true;q.guide=false;
    q.words=[1,0,0,0,0,0,0,2];
    c.book.open(Villagers.spot(Contracts.jobs[70]));step(.41)
 });
 await press('f');await press('2');
 assert((await status()).dialogue.includes('도윤 씨'));
 await press('1');
 const input=page.locator('#ford-ink');
 for(const name of ['       ','<i>','하나둘셋넷다섯여섯','.. -_']){
   await input.fill(name);await press('Enter');
   r=await status();assert(r.open&&!r.valid&&!r.slip.name)
 }
 await input.fill('늦잠이');await press('Enter',.068);
 const frames=await ev(()=>{
    const {c,step,v}=review,paint=v.paint;
    let seconds=0,count=0,firstLine=Infinity,lo=9,hi=-9;
    try{
      v.paint=t=>{v.uniforms.clock.value=t};
      const pen=v.printView.getObjectByName('나루의 연필');
      for(let i=0;i<67;i++){
         step(.05);seconds+=.05;
         if(pen.visible&&pen.position.z<.013){count++;lo=Math.min(lo,pen.position.x);hi=Math.max(hi,pen.position.x)}
         if(firstLine===Infinity&&c.conversation.last?.line.includes('늦잠이'))firstLine=seconds
      }
      return {count,firstLine,dx:hi-lo}
    }finally{v.paint=paint}
 });
 assert(frames.firstLine>1.8&&frames.firstLine<2.66&&frames.count>=16&&frames.dx>.047,JSON.stringify(frames));
 r=await status();
 assert(r.slip.name==='늦잠이'&&r.choice===2&&r.row===opening[1]&&!r.writing);
 await press('r');assert.equal((await status()).returned,false);
 await press('r');assert.equal((await status()).nick,'늦잠이');
 await press('Escape');await press('Escape',.52);
 await press('l');
 const post=()=>ev(()=>review.c.waypost.place()?.label);
 assert.equal(await post(),undefined);
 await press('g');assert.equal(await post(),'마지막 나루 · 선화');
 await touch(764,302);assert.equal(await post(),undefined);
 await press('r');
 assert.equal((await status()).letter,true);
 await press('ArrowLeft');assert.equal((await status()).letter,false);
 await touch(747,65);assert.equal((await status()).letter,true);
 await press('Escape');
 assert((await status()).book);
 await press('Escape',.52);
 const saved=await ev(()=>{
    const {c}=review;Expedition.save(c);
    const f=Expedition.read().frontier;
    return [f.story.fordReturn?.name,f.story.words[7],c.wallet.gold,c.frontier.cleared.length,f.story.read.length,f.story.closed]
 });
 assert.deepEqual(saved,['늦잠이',2,opening[2],opening[3],opening[4]+2,true]);
 await page.reload();await key('Enter');await step(.23);
 const restored=await ev(()=>review.c.tale.q.fordReturn?.name);
 assert.equal(restored,'늦잠이');
 await ev(()=>{
    const {c,step}=review;
    if(!c.book.opened)c.book.open(Villagers.spot(Contracts.jobs[70]));step(.52)
 });
 await press('f');await press('2');await press('2');
 r=await status();assert.equal(r.slip.name,'');assert.equal(r.choice,2);
 assert.equal(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')),'2D preserved');
 console.log('선화 재회 · 의뢰 없이 귀환, 한글 조합, 두 선택, 연필, 두 시점의 수첩, 저장과 다시 열기, 지우기',frames)
};
