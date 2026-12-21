const assert=require('node:assert/strict');
// A pre-watercolour notebook can still be solved on either shore. The
// lens must never be a shortcut past the question or repeat its reward.
module.exports=async function glass({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.107)=>{await key(k);await step(dt)};
 const tap=async(id,x,y)=>{
   const p=await ev(([i,x,y])=>{
     if(i!=null){
       const b=review.c.tale.modal.buttons.find(o=>o.i===i);
       if(!b||b.x<0||b.x+b.w>960||b.y+b.h>540)throw Error('missing lake button '+i);
       x=b.x+.5*b.w;y=b.y+.5*b.h
     }
     const r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[id,x,y]);
   await page.touchscreen.tap(...p);await step(.104)
 };
 const read=()=>ev(()=>{
   const {c}=review,m=c.tale.modal,a=m?.glass||c.collection.comparing;
   return [a?.place??null,!!a?.ear,!!m?.asking,m?.cursor??null,c.collection.item,!!c.book.opened]
 });
 const ledger=()=>ev(()=>{
   const {c}=review,q=c.tale.q;
   return [c.frontier.permit,Gear.rank(c,'coat'),q.relics,q.chapter,q.index,q.read,q.lake,q.studies??null]
 });
 const time=async n=>ev(n=>{
   const {v,step}=review,orig=v.paint;
   try{v.paint=t=>{v.uniforms.clock.value=t};for(let i=0;i<n;i++)step(.1)}
   finally{v.paint=orig}
   step(.09)
 },n);
 await ev(()=>{
   const {c,s,game,step}=review,t=c.tale,q=t.q;
   c.runSeed=917;c.frontier.permit=4;c.roaming.settle();c.peril.grace=380;
   Object.assign(q,{chapter:4,index:3,read:['reed','meal','pages','first','name','watch','lake','north','south'],
     guide:true,lake:0,relics:[]});
   delete q.studies;
   const p=t.mark();Object.assign(c.hero,{x:p.x+4,y:p.y+14});game.reset();
   Object.assign(s,{yaw:-.174,pitch:-.097,stowed:true,time:33,down:1});
   game.camera(0);step(.135);
   const old=MarshAudio.play,log=review.paper=[];
   MarshAudio.play=(name,...args)=>{log.push(name);return old(name,...args)}
 });
 await press('e');await press('e');
 const before=await ledger();
 await press('f');await time(10);await press('2');await press('w');
 assert.deepEqual(await read(),[1,true,true,0,null,false]);
 await press('Escape');
 assert.deepEqual(await read(),[null,false,true,0,null,false]);
 await press('2');
 assert(await ev(()=>review.c.tale.modal.wrong));
 await tap(-23);await tap(-24);await time(11);await tap(-26);
 assert.deepEqual(await read(),[0,true,true,1,null,false]);
 await tap(-27);
 assert.deepEqual(await read(),[null,false,true,0,null,false]);
 assert.deepEqual(await ledger(),before);
 await press('Escape');
 await ev(()=>{review.c.tale.q.lake=1});await step(.16);
 await press('e');await press('e');await tap(-23);await tap(-25);await tap(-26);await time(9);
 assert.deepEqual(await read(),[1,true,true,0,null,false]);
 await press('e');await press('e');await time(45);
 await press('e');await press('e');
 const prize='호숫가의 탁본 두 장';
 assert(await ev(()=>review.c.tale.modal?.summary));
 await press('e');
 const five=await ledger();
 assert.deepEqual(five.slice(0,4),[5,1,[prize],5]);
 await press('l');await press('ArrowRight');await press('f',.46);
 await press('q');await press('a');await press('ArrowDown');
 assert.deepEqual(await read(),[0,true,false,null,prize,true]);
 await press('Escape');assert.deepEqual(await read(),[null,false,false,null,prize,true]);
 await tap(null,634,45);await tap(null,533,486);
 assert.deepEqual(await read(),[1,true,false,null,prize,true]);
 await tap(null,780,491);await press('Escape');
 assert.deepEqual(await read(),[null,false,false,null,null,true]);
 await press('Escape');assert.deepEqual(await read(),[null,false,false,null,null,false]);
 assert.deepEqual(await ledger(),five);
 const [audio,save,gl]=await ev(()=>{
   Expedition.save(review.c);
   return [review.paper,localStorage.getItem('goldmarsh.expedition.v1'),review.v.gpu.getContext().getError()]
 });
 for(const v of ['page','sketchLine','oilWipe','marginWhistle'])assert(audio.includes(v),v);
 assert.equal(save,'2D preserved');assert.equal(gl,0);
 console.log('은달 호수 · 예전 수첩 양쪽 물자리, 돋보기 및 귀와 발 대조, 취소와 재도전, 터치와 보관함, 겹치지 않는 보상')
}
