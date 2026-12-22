// Real point, pose and page transitions. Fast travel is confined to this
// offline fixture; keyboard and touch go through the shipped handlers.
const assert=require('node:assert/strict');
module.exports=async function signs({page,ev,key,step}){
 const press=async(k,d=.087)=>{await key(k);await step(d)};
 const tap=async i=>{
   const [x,y]=await ev(i=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     if(!b||b.x<560||b.w<155||b.x+b.w>960||b.y+b.h>540)throw Error('field note tap target');
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(x,y);await step(.163)
 };
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {s,c}=review,t=c.tale;
   c.runSeed=917;c.frontier.permit=1;c.roaming.settle();
   c.peril.grace=120;
   Object.assign(s,{time:26,stowed:true,down:1,yaw:-.306,pitch:-.198});
   Object.assign(t.q,{chapter:1,index:1,read:['boat'],guide:true});
   for(const k in t.places)delete t.places[k]
 });
 const go=async id=>ev(id=>{
   const {c,step}=review,t=c.tale;
   if(t.current.id!==id)throw Error('expected '+id+' got '+t.current.id);
   const p=t.mark();Object.assign(c.hero,{x:p.x+5,y:p.y+16});step(.118);
   if(!t.near())throw Error('no clue '+id);
   return [c.hero.x,c.hero.y,review.s.yaw,review.s.pitch]
 },id);
 const close=async()=>{
   const check=await ev(()=>{
     const {c,e,ui}=review,m=c.tale.modal;
     if(ui.mode!=='panel'||!m?.closeView||m.buttons.length<2)throw Error('no focus');
     const a=m.closeView[Math.min(m.closeView.length-1,m.asking?0:m.at+(m.solved?1:0))];
     const p=e.position.clone().set(a.x,a.y,a.z).project(e);
     return [p.x,p.y,p.z]
   });
   assert(Math.abs(check[0]+.396)<.012&&Math.abs(check[1])<.012&&Math.abs(check[2])<1,'clue in open left half '+check)
 };
 const before=await go('bank');await press('e',.62);await close();
 assert(await ev(()=>!!review.v.scene.getObjectByName('목덜미의 이빨 자국')),'bite marks');
 await press('Escape');
 assert(await ev(()=>review.ui.mode==='play'&&!review.c.paused&&!review.c.tale.modal&&!review.c.tale.q.read.includes('bank')),'cancel investigation');
 assert.deepEqual(await ev(()=>[review.c.hero.x,review.c.hero.y,review.s.yaw,review.s.pitch]),before);
 await press('e');await press('e',.64);await close();await press('e');
 await go('reedbed');await press('e',.67);await close();
 assert(await ev(()=>{
   const {c,v}=review;
   const a=v.scene.getObjectByName(c.tale.current.name).userData.line;
   return c.tale.modal.asking&&a.len>0&&!Marsh.wet(a.px*8,a.pz*8)
 }),'actual dry impression');
 const drift=()=>ev(()=>{
   const {v,e,c}=review;
   const root=v.scene.getObjectByName(c.tale.current.name)?.getObjectByName('물살을 따라가는 꽃잎');
   if(!root?.visible)throw Error('missing current');
   return root.children.map(o=>{
     const {x,z}=o.position,p=o.position.clone().project(e);
     if(!Marsh.wet(x*8,z*8)||Crossings.at(x*8,z*8))throw Error('stranded petal');
     return [x,z,o.visible&&p.x>-.99&&p.x<.14&&Math.abs(p.y)<.98]
   })
 });
 // The first draw binds the field camera. Sample two running frames.
 await step(.106);await step(.139);
 const beforeFlow=await drift();
 assert(beforeFlow.length===6&&beforeFlow.some(a=>a[2]),'petals visible during investigation');
 const clock=await ev(()=>[review.s.time,review.c.now]);
 await tap(1);
 const laterFlow=await drift();
 assert(laterFlow.filter(([x],i)=>x>beforeFlow[i][0]).length>=4,'current continues east '+JSON.stringify({beforeFlow,laterFlow}));
 assert(await ev(()=>review.c.tale.modal.wrong&&!review.c.tale.q.read.includes('reedbed')),'retry wrong sketch');
 await tap(0);await step(.57);await close();
 assert(await ev(([a,b])=>review.c.tale.modal.solved&&review.c.now===b&&review.s.time>a+.5,clock),'animate the river without moving the hunt');
 await tap(0);
 const cap=await ev(()=>review.c.meals.capacity);
 await go('burr');await press('e',.59);await close();
 const examine=()=>ev(()=>{
   const {v,c,e}=review,f=k=>v.scene.getObjectByName(k);
   const root=f('가시에 걸린 황갈색 털'),stem=f('빠져나온 털'),slip=f('여울강 표본지'),finger=f('가시를 피하는 오른손');
   const q=stem.getWorldPosition(e.position.clone()).project(e);
   const m=c.tale.modal;
   return [root.visible,stem.parent===root,slip.visible,finger.visible,!!m?.pulledFur,!!m?.openedSlip,!!m?.fixedFur,q.x>-1&&q.x<.1&&Math.abs(q.y)<.94]
 });
 assert.deepEqual(await examine(),[true,true,false,true,false,false,false,true]);
 await step(1.64);
 assert.deepEqual(await examine(),[true,true,true,true,true,true,false,true]);
 await step(1.31);
 assert.deepEqual(await examine(),[true,true,true,false,true,true,true,true]);
 await press('Escape');
 assert.deepEqual((await examine()).slice(0,7),[true,true,false,false,false,false,false]);
 const sample=()=>ev(()=>review.v.scene.getObjectByName('가시에 걸린 황갈색 털')?.visible);
 assert(await sample(),'sample still at site');
 await press('e');await press('e',.673);await close();await press('e');
 assert.equal(await sample(),false);
 await ev(()=>review.followEvidence('netShred'));
 assert(await ev(cap=>{
   const {c}=review,t=c.tale;
   return t.modal?.summary&&t.q.chapter===2&&c.frontier.permit===2&&
    t.q.relics.includes('검은 띠가 있는 털')&&c.meals.capacity===cap+250
 },cap),'one sample, permit and canteen upgrade');
 await press('e');
 assert(await ev(()=>review.c.tale.current.id==='mill'&&review.ui.mode==='play'),'pine forest next');
 console.log('강굽이와 세 발가락 · 잘못 고른 그림 다시 대조 · 터치 · 시점 복귀 · 표본 1회 · 수통과 숲 허가');
 await require('./pine-check.cjs')({ev,press,step,go,tap,close});
}
