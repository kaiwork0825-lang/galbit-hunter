const assert=require('node:assert/strict');
module.exports=async function turnBack({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const routes=await ev(()=>{
   const {c,v,s,step,game}=review;
   if(c.tale.modal?.film==='prologue')review.core.key('Enter');
   c.runSeed=917;c.frontier.permit=2;c.roaming.settle();c.peril.grace=260;
   c.tale=Tale.create(c,c.tale.events,false);
   const t=c.tale,q=t.q;
   Object.assign(q,{chapter:2,index:1,guide:true,read:['reed','meal','pages','first','boat','bank','reedbed','burr','mill']});
   const which=new Set(),bad=[];
   let minHeight=1,maxHeight=0,flat=0,farthest=0;
   for(let n=0;n<360;n++){
      c.runSeed=917+1399*n;delete t.places.pack;
      const p=t.mark(),lane=c.backtrack.lane(p);
      which.add(p.x+','+p.y);
      if(!lane){bad.push([n,0]);continue}
      const y=lane.floor(-1.087,.382);
      farthest=Math.max(farthest,lane.distance);flat+=+lane.strict;
      const h=Math.abs(lane.floor(-.28,.417)-y);minHeight=Math.min(minHeight,h);maxHeight=Math.max(maxHeight,h);
      for(let j=0;j<84;j++){
         const x=-5.32+j*.142,z=x<-.31?-.566:.43;
         if(Marsh.wet(lane.X(x,z)*8,lane.Z(x,z)*8)){bad.push([n,1]);break}
      }
   }
   c.runSeed=917;delete t.places.pack;const p=t.mark();
   Object.assign(c.hero,{x:p.x+5,y:p.y+16});game.reset();
   Object.assign(s,{down:1,stowed:true,time:29,spent:25,pitch:-.296});
   step(.112);
   const sound=MarshAudio.grove;
   review.whines=[];
   MarshAudio.grove=(k,...a)=>{
     if(k.startsWith('wolfPup'))review.whines.push([k,...a.slice(0,3)]);
     sound(k,...a)
   };
   const read=()=>[c.hero.x,c.hero.y,c.frontier.health,s.yaw,s.pitch,c.tale.current.id,c.frontier.permit,c.frontier.vouchers,c.weather.rain,s.ammo];
   review.before=read();
   if(!Number.isFinite(c.frontier.health)||!Number.isFinite(s.ammo))throw Error('missing health or ammo');
   window.packState=()=>{
     const m=t.modal,film=c.backtrack.inspect();
     return {now:read(),before:review.before,age:film?.time,turn:Number.isFinite(film?.turn),paused:!!c.paused,
      active:!!film,heard:!!m?.heardTheCub,saved:!!q.heardTheCub,asking:m?.asking,solved:m?.solved,
      leaked:v.scene.children.filter(o=>o.name==='재인이 본 어젯밤').length,
      buttons:m?.buttons.map(b=>b.i)}
   };
   return {bad,flat,minHeight,maxHeight,farthest,count:which.size}
 });
 assert.deepEqual(routes.bad,[]);
 assert(routes.count>300&&routes.maxHeight<.2&&routes.farthest<=24);
 const press=async(k,n=.086)=>{await key(k);await step(n)};
 const state=()=>ev(()=>window.packState());
 const tap=async i=>{
    const at=await ev(i=>{
      const b=review.c.tale.modal.buttons.find(a=>a.i===i);
      const r=document.querySelector('#field').getBoundingClientRect();
      if(!b||b.x<0||b.x+b.w>960||b.y<0||b.y+b.h>540)throw Error('tap '+i);
      return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
    },i);
    await page.touchscreen.tap(...at);await step(.061)
 };
 const frames=async ([fps,limit])=>ev(([fps,limit])=>{
   const {c,v,step,draw}=review,film=c.backtrack.inspect(),paint=v.paint;
   if(!film)throw Error('scene missing');
   const width=film.wolf.adult.getObjectByName('Skull').position.z;
   let reach=0,error=0,n=0;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     while(c.backtrack.inspect()&&film.time<limit){
       step(1/fps);
       const u=film.time-film.turn,stat=film.wolf.stats;
       if(u<3.58||u>8.04)continue;
       if(n%9===0)draw(true);
       reach=Math.max(reach,stat.reach);
       error=Math.max(error,stat.grab);
       if(!(stat.minY>.129&&stat.minY<1.2))throw Error('pup lost '+u);
       n++
     }
   }finally{v.paint=paint}
   return {reach,error,n,width}
 },[fps,limit]);
 await press('e');await press('f');
 let a=await state();assert(a.asking&&!a.active&&!a.buttons.includes(53));
 await press('3');a=await state();assert(a.solved&&a.buttons.includes(53));
 await press('f');assert((await state()).active);
 await press('Escape');
 a=await state();assert(!a.active&&!a.heard&&!a.saved&&!a.leaked&&!a.paused&&a.solved);
 assert.deepEqual(a.before,a.now);
 await tap(53);await frames([17,2.62]);a=await state();assert(a.buttons.includes(55));
 await tap(55);assert((await state()).turn);
 const shots=[];
 for(const fps of [17,30,60]){
   if(fps!==17){await press('f');await frames([fps,3.17]);await press('e')}
   const cut=await frames([fps,11.73]);shots.push(cut);
   assert(cut.n>fps*4&&cut.error<.003&&cut.reach<24,JSON.stringify(cut));
   if(fps===17)await tap(54);else await press('Escape');
   a=await state();assert(a.heard&&!a.saved&&a.solved&&!a.leaked&&!a.paused);
   assert.deepEqual(a.before,a.now)
 }
 await press('f');await frames([13,19.7]);a=await state();
 assert(!a.active&&a.heard&&!a.leaked&&!a.saved);
 assert.deepEqual(a.before,a.now);
 await press('e');
 const result=await ev(()=>{
   const {c,whines}=review;
   Expedition.save(c);
   return [c.tale.current.id,Expedition.read().frontier.story.heardTheCub,whines.length,new Set(whines.map(a=>a[0])).size]
 });
 assert.deepEqual(result.slice(0,2),['den',true]);assert(result[2]>=16&&result[3]===4);
 assert(await ev(()=>{
   const {c,v}=review,q=c.tale.q,has=()=>c.letters.pageFor(q,2).join(' ').includes('새끼');
   const original=has();delete q.heardTheCub;
   const old=!has();q.heardTheCub=true;
   const seven=c.letters.pageFor({...q,chapter:6,read:[...q.read,'echo']},6).join(' ');
   return original&&old&&seven.includes('돌아왔')&&v.gpu.getContext().getError()===0&&
      localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('되돌아온 늑대 · 야간 길, 귀와 울음 방향, 목덜미 접촉, 다시 보기와 취소',routes,shots,result)
};
