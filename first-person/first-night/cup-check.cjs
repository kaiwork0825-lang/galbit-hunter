// Both routes use the live scene and original story modal. No pointer lock,
// file saves or shortcuts to the next step during the encounter.
const assert=require('node:assert/strict');
module.exports=async({page,ev,key,step})=>{
 const press=async(k,n=.092)=>{await key(k);await step(n)};
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step,v}=review;
   c.runSeed=917;c.peril.grace=300;c.frontier.permit=0;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(c.tale.q,{chapter:0,index:2,guide:true,read:['reed','meal']});
   Object.assign(s,{down:1,stowed:true,time:19,pitch:-.135,yaw:-.069});
   const p=c.tale.mark();
   Object.assign(c.hero,{x:p.x+5,y:p.y+18});
   const play=MarshAudio.play;
   review.callouts=[];
   MarshAudio.play=(k,...args)=>{review.callouts.push([k,...args]);return play(k,...args)};
   review.saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   review.still=()=>[c.hero.x,c.hero.y,review.readHealth(),s.yaw,s.pitch,c.frontier.vouchers,c.frontier.permit,c.weather.rain];
   review.start=review.still();step(.22);
   review.mem=()=>c.trailMemory.inspect();
   window.statusCup=()=>{
     const m=c.tale.modal,scene=review.mem(),a=scene?.a;
     return {current:c.tale.current.id,at:m?.at,recalled:m?.howFound,first:a?.first,
       age:a?.age,camera:a?.yaw,pitch:a?.pitch,meet:a&&isFinite(a.meet),toast:a&&isFinite(a.toast),
       gap:a?.separation,meters:scene?.distance(),saved:c.tale.q.firstSignal,
       location:review.still(),before:review.start,paused:!!c.paused,
       group:!!v.scene.getObjectByName('도윤과 둘이서 · 두 번 불기'),buttons:m?.buttons?.map(b=>b.i)}
   }
 });
 const state=()=>ev(()=>statusCup());
 const tap=async(i,n=.074)=>{
   const xy=await ev(i=>{
     const a=review.c.tale.modal.buttons.find(b=>b.i===i),r=document.querySelector('#field').getBoundingClientRect();
     if(!a||a.y<0||a.y+a.h>540||a.x<0||a.x+a.w>960)throw Error('button '+i+' '+JSON.stringify(a));
     return [r.x+(a.x+a.w*.5)*r.width/960,r.y+(a.y+a.h*.5)*r.height/540]
   },i);
   await page.touchscreen.tap(...xy);await step(n)
 };
 await press('e',1.61);
 assert((await state()).buttons.includes(26));
 await press('q',.451);
 assert((await state()).group);
 const paths=await ev(()=>{
   const {c,isBlocked}=review,t=c.tale,old=c.runSeed,p=t.places.pages;
   let shortest=100,longest=0,shallow=0,checked=0;
   const hazards=[],where=new Set();
   for(let n=0;n<340;n++){
     c.runSeed=917+1399*n;delete t.places.pages;
     const origin=t.mark();
     where.add(origin.x+','+origin.y);
     const {X,Z,x,z,walk}=c.trailMemory.cupTrail(origin);
     shortest=Math.min(walk,shortest);longest=Math.max(walk,longest);
     if(walk<4.6)shallow++;
     for(let j=0;j<=80;j++){
       const u=x+(X-x)*j/80,w=z+(Z-z)*j/80;
       if(Marsh.wet(8*u,8*w)||isBlocked(u,w,.256)){
         hazards.push([c.runSeed,j,walk]);break
       }
       checked++
     }
   }
   c.runSeed=old;t.places.pages=p;
   return {shortest,longest,shallow,hazards,checked,locations:where.size}
 });
 console.log('첫 약속 · 340개 지형',JSON.stringify(paths).slice(0,360));
 assert.equal(paths.hazards.length,0,'collision on approach');
 await ev(()=>{review.v.paint=t=>review.v.uniforms.clock.value=t});
 await press('o',.645);
 assert.equal((await state()).first,'me');
 await press('Escape');
 let m=await state();
 assert(!m.paused&&!m.group&&!m.recalled&&!m.saved&&m.buttons.includes(26));
 assert.deepEqual(m.location,m.before);
 await press('q',4.91);
 assert.equal((await state()).first,'him');
 await press('o',1.48);
 await press('f',.93);
 await page.keyboard.down('w');await step(4.44);await page.keyboard.up('w');
 assert((await state()).meet,'walk to the first signal');
 await step(5.28);await press('e',.895);
 m=await state();
 assert(m.toast&&m.gap>=.18&&m.gap<=.21,'rims meet');
 await step(5.02);
 m=await state();assert(!m.group&&!m.paused&&m.recalled==='him'&&!m.saved);
 assert.deepEqual(m.location,m.before);
 await page.setViewportSize({width:667,height:375});await step(.14);
 await tap(26,.411);await tap(28,2.475);await tap(29,.852);
 await ev(()=>{
    const field=document.querySelector('#field'),r=field.getBoundingClientRect();
    review.pad=(type,y)=>field.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:63,pointerType:'touch',
       clientX:r.x+r.width*.135,clientY:r.y+r.height*y,bubbles:true,cancelable:true}));
    review.pad('down',.76);review.pad('move',.586)
 });
 await step(5.1);await ev(()=>review.pad('up',.586));
 assert((await state()).meet,'touch movement');
 await step(5.31);await tap(28,.33);
 await tap(27);
 assert.equal((await state()).recalled,'him','cancel while raising a cup');
 await tap(26,.27);await tap(28,2.475);await tap(29,.882);
 await ev(()=>{review.pad('down',.76);review.pad('move',.591)});
 await step(5.12);await ev(()=>review.pad('up',.59));await step(5.419);await tap(28,5.93);
 m=await state();assert(!m.group&&!m.paused&&m.recalled==='me');
 await tap(0,4.14);await tap(0);
 m=await state();
 assert.equal(m.current,'first');assert.equal(m.saved,'me');
 assert.deepEqual(m.location,m.before);
 const result=await ev(()=>{
    const {callouts,saved,v}=review,q=saved();
    return {calls:callouts.filter(([k])=>['whistleup','whistledown','tinToast','tinSet','friendLaugh','ownLaugh'].includes(k)),
     signal:q.firstSignal,relic:q.relics.filter(r=>r==='기름종이 수첩').length,error:v.gpu.getContext().getError()}
 });
 assert.equal(result.signal,'me');assert.equal(result.relic,1);assert.equal(result.error,0);
 assert(result.calls.some(([k,p])=>k==='whistleup'&&p<-.61));
 for(const k of ['friendLaugh','ownLaugh','tinToast'])assert.equal(result.calls.filter(x=>x[0]===k).length,2);
 await press('l');await press('ArrowRight');await press('f',.821);
 const recall=()=>ev(()=>{
    const {c,s,ui}=review,t=c.tale;
    return [c.collection.item,c.trailMemory.fromBook,!!c.collection.supper,c.book.opened,ui.mode,!!c.paused,t.q.firstSignal,
      t.q.relics.length,c.hero.x,c.hero.y,s.yaw,s.pitch,c.frontier.vouchers,c.frontier.permit,t.current.id,c.runSeed]
 });
 const original=await recall();
 assert.deepEqual(original.slice(0,7),['기름종이 수첩',false,false,true,'panel',false,'me']);
 const spot=await ev(()=>{
    const r=document.querySelector('#field').getBoundingClientRect();
    return [r.x+385*r.width/960,r.y+48*r.height/540]
 });
 await page.touchscreen.tap(...spot);await step(.597);assert((await recall())[1]);
 await press('Escape');assert.deepEqual(await recall(),original);
 await press('r',4.31);assert.equal((await state()).first,'him');
 await press('o',.27);await step(1.416);
 assert(!(await ev(()=>review.mem().a.waitReply)));
 await press('f',.92);
 await page.keyboard.down('w');await step(4.56);await page.keyboard.up('w');
 assert((await state()).meet);
 await step(5.371);await press('e',5.79);
 assert.deepEqual(await recall(),original);
 assert(await ev(()=>review.c.trailMemory.coffee.includes('밀린 커피값')));
 await press('q',.58);assert((await recall())[2]);
 await press('Escape');assert.deepEqual(await recall(),original);
 await press('Escape');await press('Escape');assert(await ev(()=>!review.c.paused&&!review.c.book.opened));
 await ev(()=>{
    const {c}=review,q=c.tale.q;
    if(Expedition.read().frontier.story.firstSignal!=='me'||localStorage.getItem('goldmarsh.expedition.v1')!=='2D preserved')throw Error('save');
    if(!c.letters.pageFor(q,0).join(' ').includes('빚졌지'))throw Error('letter');
    q.firstSignal='him';
    if(!c.trailMemory.coffee.includes('네가 먼저')||!c.letters.pageFor(q,0).join(' ').includes('네가 먼저'))throw Error('friend');
    delete q.firstSignal;
    if(c.trailMemory.coffee!==null)throw Error('legacy')
 });
 await press('l');await press('ArrowRight');await press('f',.49);await press('r',.8);
 assert((await recall())[1]);await press('Escape');assert.equal((await recall())[6],undefined);
 console.log('양철잔 · 신호 순서, 거리, 키보드와 터치, 회상 취소와 한 번만 저장',result)
}
