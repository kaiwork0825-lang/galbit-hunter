const assert=require('node:assert/strict');
module.exports=async function fen({page,ev,key,step}){
 const press=async(k,d=.108)=>{await key(k);await step(d)};
 const tap=async(a=null,d=.113)=>{
   const pos=await ev(pt=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     if(!pt){
       const b=review.c.tale.modal.buttons.find(b=>b.i===0);
       if(!b||b.x<0||b.y<0||b.x+b.w>960||b.y+b.h>540)throw Error('note bounds');
       pt=[b.x+b.w/2,b.y+b.h/2]
     }
     return [r.x+pt[0]*r.width/960,r.y+pt[1]*r.height/540]
   },a);
   await page.touchscreen.tap(...pos);await step(d)
 };
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=300;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const t=c.tale;
   Object.assign(t.q,{chapter:7,index:0,guide:true,rifle:true,read:['post','ridge','echo','charcoal'],visits:[],marks:[],pin:null});
   t.cat.bind();
   Object.assign(s,{time:21,stowed:true,down:1,pitch:-.075,permit:7});
   review.cues=[];
   for(const k of ['play','drip','grove']){
     const audio=MarshAudio[k];
     MarshAudio[k]=(...a)=>{review.cues.push(k==='drip'&&a[2]?'pearl':a[0]);return audio(...a)}
   }
   review.goSite=id=>{
     const a=t.cat.sites()[id];
     Object.assign(c.hero,{x:a.x+6,y:a.y+18});
     step(.124);
     if(t.near()?.id!==id)throw Error('site '+id+' out of reach')
   };
   const p=t.mark();Object.assign(c.hero,{x:p.x+4,y:p.y+19});step(.14)
 });
 await press('e',.197);
 assert(await ev(()=>{
   const {v,c}=review,board=v.scene.getObjectByName('미루의 범바위 지도');
   return c.tale.modal?.node?.id==='marsh'&&!board.visible&&!c.tale.cat.map().length
 }));
 await press('e',.144);
 const lecture=await ev(()=>{
   const {v,c,step}=review,paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   try{for(let j=0;j<101;j++)step(.052)}finally{v.paint=paint}
   review.draw(true);
   const board=v.scene.getObjectByName('미루의 범바위 지도'),map=board.getObjectByName('손에 펼친 지도');
   const target=map.userData.targets;
   return [board.visible,!!map.material.map,target.length,
     target.every(({id,x,y},i)=>{
       const p=c.tale.cat.sites()[id];
       return i===id&&x===Math.round((p.x-2772)*.4)&&y===Math.round((p.y+483)*.4)&&x>=30&&x<=626&&y>=30&&y<=394
     }),c.tale.q.visits.length,c.tale.q.pin,c.tale.cat.map().length,review.cues.filter(k=>k==='mapTap').length]
 });
 assert.deepEqual(lecture,[true,true,5,true,0,null,0,5]);
 await press('Escape',.676);
 assert(await ev(()=>{const {c,v}=review;return !v.scene.getObjectByName('미루의 범바위 지도').visible&&c.tale.current.id==='marsh'&&!c.tale.q.read.includes('marsh')}));
 await press('e');await press('e');await tap();await press('e');
 await ev(()=>{if(review.c.tale.current.id!=='lair'||review.c.tale.cat.map().length!==5)throw Error('missing territory');review.goSite(2)});
 async function inspect(id,record){
   await ev(id=>review.goSite(id),id);
   await press('e',.61);await step(.864);
   const state=await ev(()=>{
     const {c,v}=review,m=c.tale.modal;
     return [m?.site?.id,m?.at,m?.closeView?.length,m?.paper,
       !!(m?.lifted||m?.drag&&m.sweep||m?.groan),v.gpu.getContext().getError()]
   });
   assert.deepEqual(state,[id,0,2,true,[1,3,4].includes(id),0]);
   await tap();await step(1.271);
   assert.deepEqual(await ev(()=>{
     const m=review.c.tale.modal;
     return [m.at,!!m.dripped,review.v.gpu.getContext().getError()]
   }),[1,id===2,0]);
   if(record)await tap();
   else await press('Escape');
   assert(await ev(()=>!review.c.tale.modal&&!review.c.paused&&review.v.uniforms.pressed.value.w===0))
 }
 for(const id of [0,1,3,4,2])await inspect(id,false);
 assert(await ev(()=>!review.c.tale.q.visits.length&&review.c.tale.cat.blocked(review.c.tale.cat.actor)));
 const mapRow=async i=>tap([774,140+i*40]);
 await press('m');await mapRow(2);
 const pinned=()=>ev(()=>review.c.tale.q.pin);
 assert.equal(await pinned(),2,'touch pin');
 await press('Escape');await inspect(2,true);
 assert.equal(await pinned(),null);
 await press('m');await mapRow(2);
 assert.equal(await pinned(),null,'no revisiting before hunt');
 await mapRow(4);assert.equal(await pinned(),4);await press('m');
 await inspect(4,true);
 assert(await ev(()=>review.c.tale.cat.blocked(review.c.tale.cat.actor)),'protected at two');
 await press('l');
 assert(await ev(()=>review.c.book.opened&&review.c.book.tab===4&&review.c.book.index===7));
 await press('Escape');await inspect(3,true);
 // A third inspection is complete. A return marker is only useful here
 // when the hunter has placed one or actually read a fresh print.
 const field=()=>ev(()=>{
   const g=document.querySelector('#hud').getContext('2d'),fill=g.fillText,lines=[];
   g.fillText=function(str,x,y,...rest){
     if(x<330&&y>47&&y<57)lines.push(str);
     return fill.call(this,str,x,y,...rest)
   };
   try{review.draw()}finally{g.fillText=fill}
   return lines.join(' / ')
 });
 const waiting=await field();
 assert(!waiting.includes('조사')&&!waiting.includes(' m')&&waiting.includes('은신'),waiting);
 assert(await ev(()=>!/(?:Q로|우클릭|Shift)/.test(review.c.tale.cat.help())));
 await press('m');await mapRow(4);
 assert.equal(await pinned(),4,'revisit on hunt');
 await press('m');
 assert((await field()).includes('표시한 곳'),'pin hidden by last survey');
 assert.deepEqual(await ev(()=>{
   const {c}=review,t=c.tale;
   Expedition.save(c);
   const q=Expedition.read().frontier.story;
   return [q.visits,q.pin,t.current.id,!!t.cat.blocked(t.cat.actor),t.cat.map().filter(a=>a.seen).length,c.marks.filter(a=>a.storyAnimal).length]
 }),[[2,4,3],4,'hunt',false,3,1]);
 const cues=await ev(()=>review.cues);
 for(const k of ['oldWillow','dryBone','clearLeaves','pearl'])assert(cues.includes(k),k);
 assert.equal(cues.filter(k=>k==='clearLeaves').length,4);

 // All ten combinations, in all six orders, must pass exactly once.
 assert.equal(await ev(()=>{
   const {c,v}=review,t=c.tale,q=t.q,sites=t.cat.sites();
   let paths=0;
   for(const a of sites)for(const b of sites)for(const d of sites){
     const order=[d,b,a];
     if(new Set(order).size<3)continue;
     Object.assign(q,{index:1,guide:true,visits:[],read:['marsh'],pin:null});
     for(const [j,p] of order.entries()){
       Object.assign(c.hero,{x:p.x+8,y:p.y+11});
       if(t.current.id!=='lair'||!t.cat.blocked(t.cat.actor)||!t.interact())throw Error('unreachable '+p.name);
       t.key('KeyE');t.key('KeyE');
       if(q.visits[j]!==p.id||q.visits.length!==j+1||t.modal)throw Error('visit order');
     }
     if(t.current.id!=='hunt'||t.cat.blocked(t.cat.actor)||!q.read.includes('lair'))throw Error('hunt unlock');
     paths++
   }
   if(v.gpu.getContext().getError()||localStorage.getItem('goldmarsh.expedition.v1')!=='2D preserved')throw Error('render/save');
   return paths
 }),60);
 console.log('범바위 늪 · 다섯 현장과 취소 · 이슬 한 방울 · 낙엽 두 번 · 지도 터치 · 수첩과 저장 · 60개 조사 순서')
}
