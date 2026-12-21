const assert=require('node:assert/strict');
module.exports=async function testimony({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.094)=>{await key(k);await step(dt)};
 const tap=async(x,y,dt=.137)=>{
   const coords=await ev(([x,y])=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...coords);await step(dt)
 };
 await step(.12);
 const result=await ev(async()=>{
    await document.fonts.load('700 16px GowunBatang','도윤');await document.fonts.ready;
    const {c,v,step,game,ui}=review;
    c.frontier.permit=7;c.peril.grace=420;c.roaming.settle();
    const g=document.querySelector('#game').getContext('2d');
    const saved=v.paint,initial=c.wallet.gold;
    const tell=(x,s)=>{if(!x)throw Error(s)};
    const talk=(code,dt=.066)=>{c.book.keyDown(code);step(dt)};
    const rows=[],ids=[];
    try{
       v.paint=t=>v.uniforms.clock.value=t;
       for(let i=0;i<8;i++){
         const job=Contracts.jobs.find(q=>q.type==='watch'&&q.zone===i);
         const p=Villagers.spot(job),q=c.tale.q;
         const part=Storyline.chapters[i];
         Object.assign(q,{chapter:i,index:0,guide:true});
         Object.assign(c.hero,{x:p.x+4,y:p.y+18});game.reset();step(.107);
         c.book.open(p);step(.098);talk('KeyF');
         tell(!c.witness.active,p.name+' without record');
         // Simulate a report completed in an earlier build. No JPEG, no
         // new target to respawn and no inferred action in the dialogue.
         c.frontier.cleared.push(job.id);
         const index=c.book.row;
         talk('KeyF');const m=c.witness.active;
         tell(m?.person===p&&!m.f,p.name+' on revisit');
         const {step:site,opening,pair}=m.story;
         const j=part.steps.findIndex(k=>k.id===site);
         tell(j>=0&&pair.length===2,'site '+site);ids.push(site);
         const next=c.recap(site,q);
         talk('Escape');tell(!c.witness.active&&!q.words?.[i]&&c.book.row===index,'premature entry');
         for(let k=0;k<2;k++){
           talk('KeyF');talk('Digit'+(k+1));
           const [question,line,caption,recap]=pair[k];
           tell(q.words[i]===k+1&&c.witness.active?.at===k,'lost choice');
           tell(MenuArt.wrap(g,line,348,19,'journal').length<=4&&MenuArt.wrap(g,recap,342,16,'journal').length<=2,'overflow '+site+' '+JSON.stringify([MenuArt.wrap(g,line,348,19,'journal'),MenuArt.wrap(g,recap,342,16,'journal'),g.font,g.letterSpacing]));
           tell(c.recap(site,q)===recap&&next!==recap,'missing recap '+site);
           tell(c.wallet.gold===initial&&!q.read.includes(site)&&!c.book.receipt,'story or account changed');
           talk('KeyE');tell(c.book.contact===p&&!c.witness.active&&c.book.row===index,'return to work')
         }
         rows.push(p.name);c.book.close();step(.07);
         c.book.open(null,4);step(.106);
         talk('KeyR');
         tell(c.witness.page?.i===i,'archive '+site);
         talk('Escape');tell(!c.witness.page&&c.book.opened&&!c.paused,'back to story');
         c.book.close();step(.074)
       }
    }finally{v.paint=saved}
    Expedition.save(c);
    const f=Expedition.read().frontier;
    const job=Contracts.jobs[0],p=Villagers.spot(job);
    Object.assign(c.tale.q,{chapter:0,index:2});
    Object.assign(c.hero,{x:p.x+7,y:p.y+21});game.reset();step(.111);c.book.open(p);step(.753);
    return [rows,ids,f.story.words,c.wallet.gold===initial,v.gpu.getContext().getError()]
 });
 assert.equal(result[0].length,8);
 assert.deepEqual(result[2],Array(8).fill(2));
 assert.deepEqual(result.slice(3),[true,0]);
 await tap(128,44,1.11);
 const state=()=>ev(()=>{const {v,c}=review;return [c.book.opened,c.book.contact?.name,c.witness.active?.at,c.witness.page?.i,c.tale.q.words[0],c.paused]});
 assert.deepEqual(await state(),[true,'윤호',-1,undefined,2,false]);
 assert(await ev(()=>review.v.printView.getObjectByName('사진의 양면').rotation.y>3.13));
 const y=await ev(()=>{
    const {c}=review,rows=c.conversation.last.typeset.rows;
    const h=124+Math.max(2,rows.length)*26+25+99+19;
    return Math.round((540-h)/2)+h-87
 });
 await tap(712,y);
 assert.deepEqual(await state(),[true,'윤호',0,undefined,1,false]);
 await press('Escape');
 assert.deepEqual(await state(),[true,'윤호',undefined,undefined,1,false]);
 await press('Escape',.623);await press('l');
 await tap(310,113);
 assert.deepEqual(await state(),[true,undefined,undefined,0,1,false]);
 await tap(745,455);await press('Escape');
 assert.deepEqual(await state(),[false,undefined,undefined,undefined,1,false]);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('관찰 기록에서 도윤 이야기로 · 주민 8명, 선택과 독백 16개, 오래된 기록과 터치, 진행 보존',result[0])
}
