const assert=require('node:assert/strict');
module.exports=async function casebook({ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const inspect=()=>ev(()=>review.lines());
 const press=async k=>{await key(k);await step(.061)};
 const pages=await ev(async()=>{
    const {v,c,step,ui}=review;
    await document.fonts.ready;
    c.peril.grace=300;
    const hud=document.querySelector('#hud').getContext('2d'),draw=hud.fillText;
    const strokes=[];
    hud.fillText=function(msg,x,y,...a){
      if(x<335&&y<116)strokes.push(String(msg));
      return draw.call(this,msg,x,y,...a)
    };
    v.paint=t=>v.uniforms.clock.value=t;
    review.lines=()=>{strokes.length=0;step(.045);return strokes.join(' / ')};
    const recaps=Storyline.chapters.flatMap(ch=>ch.steps).map(n=>{
      const line=c.recap(n.id);
      if(!line)throw Error(n.id);
      const rows=MenuArt.wrap(hud,line,342,16,'journal');
      return [n.id,rows.length]
    });
    for(const reedStudy of [1,2,3]){
      const note=c.recap('meal',{reedStudy});
      if(MenuArt.wrap(hud,note,342,16,'journal').length>2)throw Error(note)
    }
    return [ui.mode,recaps.length,recaps.filter(([k,n])=>n>2)]
 });
 console.log('Recaps',pages);
 assert.deepEqual(pages,['play',49,[]]);
 assert.match(await inspect(),/메인.*1장.*수진.*도윤.*별등이/);
 await press('y');
 assert.match(await inspect(),/사냥.*별등이.*메인.*도윤.*복귀/);
 await press('l');
 assert.equal(await ev(()=>review.c.book.tab),4);
 await press('Escape');
 assert.equal(await ev(()=>review.ui.mode),'play');
 await press('y');
 const focus=await ev(()=>{
   const {c,lines}=review,t=c.tale;
   const a=t.mark();Object.assign(c.hero,{x:a.x+5,y:a.y+13});
   c.tracking=true;const line=lines();c.tracking=false;
   const card=Contracts.jobs[0],who=Villagers.spot(card);
   Object.assign(c.hero,{x:who.x+1,y:who.y+9});
   if(!Requests.accept(c,card))throw Error('cannot take side case');
   return [line,lines(),t.current.id,card.name,card.id]
 });
 assert.match(focus[0],/추적 끄고 수진/);
 assert(focus[1].includes('서브')&&focus[1].includes(focus[3])&&focus[1].includes('메인')&&focus[2]==='reed');
 await press('y');const main=await inspect();
 assert(main.includes('메인')&&main.includes('주민 의뢰')&&main.includes(focus[3])&&!main.includes('별등이'));
 const landmarks=await ev(()=>{
   const {c,game,v,step,lines,ui}=review,t=c.tale;
   if(Requests.job(c).name!==Contracts.jobs[0].name)throw Error('lost contract');
   Expedition.save(c);
   const saved=Expedition.read().frontier;
   if(!saved.story.guide||saved.story.index!==0||!saved.active)throw Error('lost progress');
   const complete=[];
   c.frontier.permit=7;
   const original=t.q.chapter;
   for(let i=0;i<Storyline.chapters.length;i++){
     t.q.chapter=i;
     const header=lines();
     if(!header.includes(t.chapter.title)||!header.includes(t.current.hint))throw Error('chapter card '+i+' '+header);
   }
   t.q.chapter=original;
   for(const id of ['pages','silt','netShred','netJoin','den','resin','watch','tube','north','south','smallTracks','cabin','oldPost','post','charcoal','redLint']){
     const index=Storyline.chapters.findIndex(ch=>ch.steps.some(n=>n.id===id));
     t.q.chapter=index;t.q.index=t.chapter.steps.findIndex(n=>n.id===id);
     const a=t.mark(),name=t.current.name;
     Object.assign(c.hero,{x:a.x,y:a.y+16});step(.087);
     const before=v.scene.getObjectByName(name);
     if(!before)throw Error('missing prop '+name);
     game.act('KeyY');step(.063);
     if(t.guided||v.scene.getObjectByName(name)!==before||!before.visible)throw Error('disappeared '+name);
     const hint=lines();if(!hint.includes('복귀'))throw Error('no hint '+hint);
     game.act('KeyY');step(.062);
     if(!t.guided||v.scene.getObjectByName(name)!==before||!t.near())throw Error('lost interaction '+name);
     complete.push(name)
   }
   ui.touch=true;game.act('KeyY');const mobile=lines();
   if(!mobile.includes('안내')||!mobile.includes('복귀')||!ui.buttons.some(b=>b.id==='KeyY'))throw Error('mobile '+mobile);
   t.q.closed=true;
   const free=lines();if(free.includes('복귀')||free.includes('메인'))throw Error('stale objective '+free);
   return [complete,mobile,localStorage.getItem('goldmarsh.expedition.v1')]
 });
 assert.equal(landmarks[0].length,16);assert.equal(landmarks[2],'2D preserved');
 console.log('Daily, villager, main story and landmarks after changing guide',focus,main,landmarks)
};
