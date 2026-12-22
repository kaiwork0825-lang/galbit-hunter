const assert=require('node:assert/strict');
module.exports=async function inspect({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,n=.135)=>{await key(k);await step(n)};
 const pos=([x,y])=>ev(([x,y])=>{
   const r=document.querySelector('#field').getBoundingClientRect();
   return [r.x+x*r.width/960,r.y+y*r.height/540]
 },[x,y]);
 const tap=async(i,dt=.135)=>{
   const p=Array.isArray(i)?i:await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     if(!b)throw Error('missing button '+i);
     return [b.x+.5*b.w,b.y+.5*b.h]
   },i);
   await page.touchscreen.tap(...await pos(p));await step(dt)
 };
 const tips=await ev(()=>{
   const {c,game,step,core,v}=review,t=c.tale,q=t.q;
   c.peril.grace=300;
   review.toSite=()=>{
     const p=t.mark();Object.assign(c.hero,{x:p.x+7,y:p.y+18,moving:false});
     game.reset();step(.48)
   };
   review.toSite();
   const audio=[],play=MarshAudio.play;
   MarshAudio.play=(name,...args)=>{audio.push(name);return play(name,...args)};
   const k=(code,dt=.14)=>{core.key(code);step(dt)};
   const check=(ok,msg)=>{if(!ok)throw Error('reed '+msg)};
   const saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   const paint=v.paint;
   v.paint=clock=>v.uniforms.clock.value=clock;
   try{
     k('KeyE',.83);k('Digit2');k('KeyE',.11);
     check(t.modal.at===1&&t.modal.handEnd>5,'delivery');
     const board=v.scene.getObjectByName('수진이 간직한 그림');
     const wood=v.scene.getObjectByName('수진의 버드나무 가지');
     const path=[];
     for(let i=0;i<88;i++){
       step(.05);
       if(i===42||i===83){
         check(board.visible&&wood.visible&&wood.scale.y===1,'pointing');
         const {x,y,z}=board.worldToLocal(wood.localToWorld(wood.position.clone().set(0,0,0)));
         path.push([x,y,z].map(n=>+n.toFixed(2)));
         check(Math.abs(x-(i===42?-2.75:5.21))<.14&&Math.abs(y-.61)<.2&&Math.abs(z-.38)<.12,'tip '+JSON.stringify(path))
       }
     }
     check(audio.filter(k=>k==='sketchLine').length===2,'pencil '+audio);
     k('Escape',.76);const old=saved();
     check(!t.modal&&!old.read.includes('reed')&&!old.reedStudy&&!c.paused,'too early');
     q.keptGlove=true;
     k('KeyE',.63);check(t.modal.lines[0].includes('새 두 마리'),'glove');
     k('Digit1',.44);k('KeyE',.22);k('KeyE',.12);
     check(t.modal.at===1&&t.modal.buttons.some(b=>b.i===-8),'skip');
     k('KeyF');k('ArrowLeft',.55);
     check(t.modal.unfolded&&!t.modal.reedStudy,'fleeting glance');
     step(.41);
     check(t.modal.reedStudy===1&&!saved().reedStudy,'study before completion');
     return path
   }finally{v.paint=paint;MarshAudio.play=play}
 });
 console.log('장화 다음 앞발, 그림에 닿는 가지 끝',tips);
 await step(.11);await tap(-22,.94);
 assert.deepEqual(await ev(()=>{const m=review.c.tale.modal;return [m.trackPart,m.reedStudy]}),[2,3]);
 await tap(-22);assert.equal(await ev(()=>review.c.tale.modal.trackPart),0);
 await press('Escape');assert(await ev(()=>!review.c.tale.modal.unfolded&&!review.c.paused));
 await press('e');await press('e',.81);
 assert(await ev(()=>{
   const {c}=review;Expedition.save(c);
   const q=Expedition.read().frontier.story;
   return c.tale.current.id==='meal'&&q.read.join()==='reed'&&q.reedStudy===3&&q.answers.reed===0
 }));
 await press('l');await tap([610,172]);await press('ArrowRight',.96);
 assert(await ev(()=>review.c.sujinBook.part===2));
 await press('Escape');assert(await ev(()=>review.c.book.opened&&!review.c.sujinBook.active&&!review.c.paused));
 await press('Escape');
 await ev(()=>{
   const {c,toSite}=review;
   Object.assign(c.tale.q,{index:3,read:['reed','meal','pages'],traces:['first']});
   toSite()
 });
 await press('e');await press('1');
 const firstState=()=>ev(()=>{
   const m=review.c.tale.modal;
   return [!!m?.unfolded,!!m?.wrong,!!m?.solved,m?.cursor,review.c.frontier.permit]
 });
 assert.deepEqual(await firstState(),[false,true,false,0,0]);
 await tap(-8);await press('d');await press('2');
 assert.deepEqual(await firstState(),[true,true,false,0,0]);
 await tap(-8);assert.deepEqual(await firstState(),[false,true,false,0,0]);
 await press('2');assert.deepEqual(await firstState(),[false,false,true,0,0]);
 const supply=()=>ev(()=>{const {wood,bandage}=review.c.frontier.supply;return [wood,bandage]});
 const [wood,bandage]=await supply();
 for(let j=0;j<3;j++)await press('e');
 assert.equal(await ev(()=>review.followEvidence('silt',true)),'boat');
 assert.deepEqual(await supply(),[wood+2,bandage+1]);
 console.log('수첩에서 다시 펼치기, 접은 뒤 오답 유지, 1장 보상 한 번');
 await ev(()=>{
   const {c,toSite}=review;c.frontier.permit=4;c.roaming.settle();
   Object.assign(c.tale.q,{chapter:4,index:5,guide:true,read:['reed','name','watch','lake','north','south']});
   toSite()
 });
 const pair=()=>ev(()=>{
   const {c}=review,m=c.tale.modal;
   return [m?.carbon?.selected??null,!!m?.asking,!!m?.wrong,!!m?.solved,c.tale.current.id,c.paused]
 });
 for(const i of [0,1]){
   await ev(i=>review.c.tale.q.lake=i,i);
   await press('e');await press('e');await press(String(2-i));
   assert.deepEqual(await pair(),[null,true,true,false,'compare',false]);
   // The original glass remains available. It and the tracing never
   // draw over one another or share the same shortcut.
   await press('f');await press('t');await press('ArrowUp');
   assert(await ev(()=>{const m=review.c.tale.modal;return m.glass?.ear&&!m.unfolded&&!m.buttons.some(b=>b.i===-8)}));
   await press('Escape');
   if(i)await press('t',1.52);else await tap(-8,1.52);
   assert.deepEqual(await pair(),[1-i,true,true,false,'compare',false]);
   await press(i?'ArrowRight':'ArrowLeft',1.22);
   assert.deepEqual(await pair(),[i,true,true,false,'compare',false]);
   // Use the canvas transform, including black bars on a short phone.
   const from=await pos([i?695:280,254]),mid=await pos([487,292]),to=await pos([i?280:695,245]);
   await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(...mid);
   assert(await ev(()=>Math.abs(review.c.tale.modal.carbon.x-477)<12));
   await page.mouse.move(...to);await page.mouse.up();await step(1.23);
   assert.deepEqual(await pair(),[1-i,true,true,false,'compare',false]);
   await tap([i?714:238,248],1.08);
   assert.deepEqual(await pair(),[i,true,true,false,'compare',false]);
   await press(i?'e':'Escape');
   assert.deepEqual(await pair(),[null,true,true,false,'compare',false]);
   if(!i)await press('Escape',.9)
 }
 await press('e');assert.deepEqual(await pair(),[null,false,false,true,'compare',false]);
 for(let i=0;i<4;i++)await press('e');
 assert(await ev(()=>{
   const {c}=review;Expedition.save(c);const q=Expedition.read().frontier.story;
   return q.chapter===5&&q.read.includes('compare')&&q.lake===1&&c.frontier.permit===5&&
     q.relics.filter(k=>k==='호숫가의 탁본 두 장').length===1
 }));
 await press('l');await press('t');
 assert(await ev(()=>!review.c.sujinBook.active));
 await ev(()=>{const q=review.c.tale.q;q.read.push('cabin');delete q.reedStudy});
 await press('t');await tap([680,240],.97);
 assert(await ev(()=>review.c.sujinBook.part===2));
 await press('Escape');
 assert(await ev(()=>{
    const {c,v}=review;
    return c.book.opened&&c.book.index===5&&!c.sujinBook.active&&!c.tale.q.reedStudy&&
       v.gpu.getContext().getError()===0&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('5장 양쪽 물자리, 터치, 좌우 드래그, 설산 전후 옛 저장의 그림, 원본 보존')
}
