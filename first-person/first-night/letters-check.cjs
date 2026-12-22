const assert=require('node:assert/strict');
module.exports=async({ev,page,step})=>{
 const key=async k=>{await page.keyboard.press(k);await step(.327)};
 const tap=async(x,y)=>{await page.touchscreen.tap(x,y);await step(.346)};
 const text=()=>ev(()=>words.join(' '));
 for(const k of ['Enter','Enter','k'])await page.keyboard.press(k);
 await ev(()=>{
   const {v,core,c,step}=review;
   c.peril.grace=300;v.paint=t=>v.uniforms.clock.value=t;
   step(.125);
   const ink=CanvasRenderingContext2D.prototype.fillText;
   window.words=[];window.notes=[];
   const play=MarshAudio.play;
   MarshAudio.play=(name,...args)=>{notes.push(name);return play(name,...args)};
   CanvasRenderingContext2D.prototype.fillText=function(str,...args){
     if(this.canvas===document.getElementById('game'))words.push(str);
     return ink.call(this,str,...args)
   };
   const render=core.render;
   core.render=()=>{words.length=0;return render()}
 });
 await key('l');await key('k');assert(await ev(()=>review.c.letters.active));
 let t=await text();assert(t.includes('조수석')&&!t.includes('반달귀')&&!t.includes('수진'),t);
 await ev(()=>{notes.length=0});await key('o');await step(1.497);await step(1.603);
 const ears=()=>ev(()=>notes.filter(v=>['whistleup','whistledown','reedGust'].includes(v)));
 assert.deepEqual(await ears(),['whistleup','whistledown','reedGust']);
 await key('ArrowRight');assert((await text()).includes('황금 습지'));
 await key('f');assert((await text()).includes('다시 접기'));
 await key('Escape');assert((await text()).includes('부치지 못한 편지'));
 await ev(()=>{notes.length=0});await key('o');
 await key('Escape');assert((await text()).includes('마지막 발자국'));
 await step(3.48);assert.deepEqual(await ears(),['whistleup']);
 await key('Escape');assert(await ev(()=>review.ui.mode==='play'&&!review.c.book.opened));
 const pages=await ev(()=>{
   const {c,core,step}=review,t=c.tale,q=t.q,ids=Storyline.chapters.flatMap(ch=>ch.steps);
   const output=[];
   function see(){
      // Ordinary navigation lazily locates the cabin and starts the living tiger clock.
      core.key('KeyL');step(.266);const prev=JSON.stringify(q);
      core.key('KeyK');step(.276);
      if(!c.letters.active)throw Error('page closed');
      const active=words.join(' ');
      const layout=c.letters.layout();
      if(layout.rows>9||layout.index!==q.chapter)throw Error('letter layout '+JSON.stringify(layout));
      core.key('Escape');step(.035);
      if(JSON.stringify(q)!==prev)throw Error('letter changed hunt '+q.chapter+'-'+q.index+' '+Object.keys(q).filter(k=>JSON.stringify(q[k])!==JSON.stringify(JSON.parse(prev)[k])).join(','));
      core.key('Escape');step(.04);
      return active
   }
   for(const chapter of Storyline.chapters){
     const i=Storyline.chapters.indexOf(chapter);
     for(const item of chapter.steps){
       const j=chapter.steps.indexOf(item);
       Object.assign(q,{chapter:i,index:j,read:ids.slice(0,ids.indexOf(item)).map(n=>n.id),
          room:i<6?[]:[0,1,2,3,4],visits:i===7&&j>1?[4,3,2]:[],ferryHelp:i||j>1?'oar':null});
       q.answers.reed=1;c.frontier.permit=i;
       const page=see();
       if(!page.includes(Districts.areas[i].name)||!page.includes('도윤아'))throw Error(page);
       output.push([item.id,page]);
       if(item.id==='pages'){q.ferryHelp='roast';output.push(['gift',see()])}
     }
   }
   q.closed=true;q.read.push('farewell');output.push(['closed',see()]);
   return output
 });
 const stories=Object.fromEntries(pages);
 await ev(()=>{
   const {pageFor}=review.c.letters;
   const text=(n,q)=>pageFor({chapter:n,read:[],...q},n).join(' ');
   const first=n=>text(0,{read:['reed'],reedStudy:n});
   if(!first(1).includes('나란히')||!first(2).includes('진흙')||!first(3).includes('포개져'))throw Error('reed');
   if(text(0,{read:['meal'],ferryHelp:'oar'}).includes('바느질')||!text(0,{read:['meal'],ferryHelp:'oar',redThread:true}).includes('바느질'))throw Error('thread');
   const net=q=>text(1,{read:['boat'],answers:{boat:1},...q});
   if(!net({}).includes('다리')||net({tiedNet:true}).includes('소매')||!net({tiedNet:true,netMemory:true}).includes('소매'))throw Error('net');
   if(!text(1,{read:['burr'],pairedFur:true}).includes('오른손')||text(1,{read:['burr']}).includes('오른손'))throw Error('both tufts');
   if(text(2,{read:['burr'],pairedFur:true}).includes('묶어 준')||!text(2,{read:['burr','mill'],pairedFur:true}).includes('묶어 준'))throw Error('mill');
   if(!text(2,{read:['burr','mill'],pairedFur:true,millStory:true,sawFlight:true}).includes('혼자서')||!text(2,{read:['mill'],millStory:true}).includes('우리'))throw Error('our story');
   if(!text(0,{portraitWave:true}).includes('널 죽인'))throw Error('lost purpose');
   if(!text(5,{room:[2],keptCarving:true}).includes('새긴'))throw Error('carving');
   if(!text(5,{room:[0,3],sparePhoto:true,heelMatch:true}).includes('오른발'))throw Error('map');
   if(text(6,{heelMatch:true,snowWalk:'turned'}).includes('바람'))throw Error('spoiler');
   if(text(8,{}).length||pageFor({chapter:1,read:[]},6).length)throw Error('future');
   if(localStorage.getItem('goldmarsh.expedition.v1')!=='2D preserved')throw Error('2D')
 });
 assert(stories.gift.includes('고기')&&!stories.pages.includes('고기'));
 assert(stories.pages.includes('보리의 노'));
 assert(stories.boat.includes('먼저였잖아')&&!stories.boat.includes('그물'));
 assert(stories.bank.includes('소매'));
 assert(!stories.name.includes('반달귀'));
 assert(!stories.cabin.includes('세 땀'));
 assert(!stories.charcoal.includes('한 걸음 더'));
 assert(stories.echo.includes('한 걸음 더'));
 assert(!stories.hunt.includes('잡았어'));assert(stories.farewell.includes('잡았어'));
 assert(stories.closed.includes('식은')||stories.closed.includes('식을'));
 await ev(()=>{review.c.tale.q.calledAtFalls=true});
 await key('l');await key('k');
 for(let i=0;i<4;i++)await key('ArrowLeft');
 assert((await text()).includes('폭포의 메아리'));
 await ev(()=>{notes.length=0});await key('o');await key('ArrowRight');await step(1.3);
 assert(!await ev(()=>notes.includes('canyonCall')));
 await key('ArrowLeft');await key('o');await step(1.47);
 assert.equal(await ev(()=>notes.filter(k=>k==='canyonCall').length),1);
 await key('Escape');await key('Escape');
 await key('l');await tap(388,111);assert((await text()).includes('부치지 못한 편지'));
 await tap(552,452);assert((await text()).includes('단풍령'));
 await tap(267,261);assert((await text()).includes('다시 접기'));
 await tap(480,489);await tap(749,451);assert(!await ev(()=>review.c.letters.active));
 await key('Escape');assert(await ev(()=>review.ui.mode==='play'));
 console.log('편지 · '+pages.length+'개 상황, 미래 내용 차단, 키보드와 터치, 수첩으로 복귀, 소리와 닫기, 진행 불변')
}
