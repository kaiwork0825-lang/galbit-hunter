const assert=require('node:assert/strict');
module.exports=async function collection({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.071)=>{await key(k);await step(dt)};
 const tap=async(x,y,dt=.053)=>{
   const xy=await ev(([x,y])=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...xy);await step(dt)
 };
 const state=()=>ev(()=>{
   const {c,ui}=review;
   return [c.collection.item,c.collection.zoomed,c.book.opened,ui.mode]
 });
 const inventory=()=>ev(()=>{
   const {c,s}=review,q=c.tale.q;
   return [c.phase,c.now,c.hero.x,c.hero.y,s.pitch,s.yaw,q.relics,q.read,q.rifle,
    q.memories,c.frontier.permit,c.meals.stock,c.frontier.supply]
 });
 const all=await ev(()=>{
   const {c,step}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=400;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const steps=Storyline.chapters.flatMap(ch=>ch.steps);
   Object.assign(c.tale.q,{chapter:7,index:3,guide:false,closed:true,relics:[],
     read:steps.map(v=>v.id),memories:['prologue','falls','lakeA','lakeB','cabin','ending']});
   Object.assign(c.hero,{x:-2067,y:-949});step(.126);
   const sounds=review.cues=[],old=MarshAudio.play;
   MarshAudio.play=(name,...args)=>{sounds.push(name);old(name,...args)};
   return steps.flatMap(o=>o.relic?[o.relic]:o.id==='cabin'?Storyline.keepsakes:[])
 });
 assert.equal(all.length,13);
 await press('l');await press('ArrowRight');await press('f');
 assert.deepEqual(await state(),[null,false,true,'panel']);
 await ev(a=>{review.c.tale.q.relics=a.slice(0,1)},all);
 await step(.096);await press('f',.61);await press('d',.66);
 assert.deepEqual(await state(),[all[0],false,true,'panel']);
 await press('Escape');
 await ev(a=>{review.c.tale.q.relics=a},all);
 await step(.09);const before=await inventory();
 const seen=()=>ev(()=>{
   const v=review.v,holder=v.articleScene.getObjectByName('손에 든 물건');
   const current=holder.children.filter(o=>o.visible),m=[];
   holder.traverseVisible(o=>{if(o.isMesh)m.push(o.name)});
   return [current.map(o=>o.name),m,holder.rotation.y,holder.position.x,v.gpu.getContext().getError()]
 });
 let pieces=0;
 for(let i=0;i<all.length;i++){
   await tap(547+i%2*175,145+Math.floor(i/2)*26,1.61);
   assert.deepEqual(await state(),[all[i],false,true,'panel']);
   const [models,meshes,yaw,x,err]=await seen();
   assert.deepEqual(models,['수집품 · '+all[i]]);
   assert.equal(err,0);
   assert(meshes.some(n=>n.includes('장갑'))&&meshes.length>1,all[i]+' empty model '+meshes);
   if(i===6)assert(meshes.includes('눈을 올려다보는 두 사람'));
   if(i===8)assert(meshes.some(n=>n.includes('도윤의 엽총')));
   if(i===9)assert.equal(meshes.filter(n=>n==='도윤이 남긴 방향').length,2);
   pieces+=meshes.length;
   if(i===0){
     await tap(94,425,.88);
     assert((await seen())[2]>yaw+.19,'touch wrist rotation');
     await tap(481,490,.75);
     assert((await seen())[3]>x+.216,'touch zoom');
     assert.deepEqual(await state(),[all[0],true,true,'panel']);
     await tap(860,45)
   }
   await tap(866,45);assert.deepEqual(await state(),[null,false,true,'panel'])
 }
 await press('f',.55);
 assert.deepEqual(await state(),[all[12],false,true,'panel']);
 await press('e',.67);await press('ArrowRight',.206);await step(.65);
 assert.deepEqual(await state(),[all[0],true,true,'panel']);
 await press('ArrowLeft',.045);await press('ArrowRight',.51);
 assert.deepEqual(await state(),[all[0],true,true,'panel']);
 await press('Escape');
 assert.deepEqual(await state(),[all[0],false,true,'panel']);
 await press('Escape');
 assert.deepEqual(await state(),[null,false,true,'panel']);
 assert.deepEqual(await inventory(),before,'inspection must not run the simulation or grant rewards');
 // The folded slip belongs to an optional visit. An older save should
 // still open the old last page, and must never invent a first leaf.
 await tap(542,303,.51);await press('q',1.71);
 assert.deepEqual((await seen())[0],['수집품 · 마지막 장']);
 await press('Escape');
 await ev(()=>{
   review.c.tale.q.leafRace='willow';
   const labels=review.slipLabels=[],f=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(str,...a){
     if(this.canvas.width===420&&this.canvas.height===422)labels.push(str);
     return f.call(this,str,...a)
   }
 });
 await tap(733,145,.62);await press('e',.55);await press('q',1.49);
 assert.deepEqual((await seen())[0],['수집품 · 여울강 쪽지']);
 assert((await seen())[1].includes('버들잎 세 장'));
 assert(await ev(()=>review.slipLabels.includes('오늘은 네 버들잎부터.')));
 const ink=()=>ev(()=>review.v.articleScene.getObjectByName('버들잎 세 장').material.map.version);
 const first=await ink();await step(1.13);assert((await ink())>first,'picture should move');
 await press('Escape',.61);
 assert.deepEqual(await state(),[all[1],true,true,'panel']);
 assert.deepEqual((await seen())[0],['수집품 · '+all[1]]);
 await press('Escape');await press('Escape');
 await ev(()=>{review.c.tale.q.leafRace='maple'});
 await tap(542,303,.59);await tap(622,47,1.5);
 assert.deepEqual((await seen())[0],['수집품 · 다시 펼친 여울강 쪽지']);
 assert(await ev(()=>review.slipLabels.includes('내 잎을 먼저 놓고도')));
 assert.equal((await seen())[4],0);
 await tap(854,37,.63);await press('Escape');
 assert.deepEqual(await state(),[null,false,true,'panel']);
 assert.deepEqual(await inventory(),before);
 const audio=await ev(()=>review.cues);
 for(const cue of ['lodgeKey','tinLift','tinSet','oilWipe','mapFold'])assert(audio.includes(cue),cue);
 await press('4');
 assert(await ev(()=>review.c.tale.modal?.film==='lakeB'&&review.c.tale.modal?.replay));
 await press('Escape');
 assert.deepEqual(await state(),[null,false,false,'play']);
 await press('l');await press('ArrowRight');await press('f',.46);
 await ev(()=>{review.c.tale.q.relics=[]});await step(.074);
 assert.deepEqual(await state(),[null,false,true,'panel']);
 await press('Escape');
 assert.deepEqual(await state(),[null,false,false,'play']);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('수첩 · 13개 유품과 표본, 손목과 확대, 회상, 시간 보존, 취소',{pieces})
}
