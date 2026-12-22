const assert=require('node:assert/strict');
module.exports=async function bank({page,key,ev,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const initial=await ev(()=>{
    const {c,game,s,step}=review;
    c.runSeed=917;c.peril.grace=500;c.frontier.permit=1;c.roaming.settle();
    const t=c.tale=Tale.create(c,c.tale.events,false);
    Object.assign(t.q,{guide:true,chapter:1,index:1,read:['reed','meal','pages','first','boat'],
      traces:['first','bank'],sawPass:true,words:[2],grassMark:true});
    const p=t.mark();Object.assign(c.hero,{x:p.x+10,y:p.y-12});game.reset();
    Object.assign(s,{stowed:true,down:1});game.act("KeyC");
    const heard=review.bankCalls=[],call=MarshAudio.grove;
    MarshAudio.grove=function(n,...args){
       if(n==='fordBreath')heard.push(args.slice(0,2));
       return call.call(this,n,...args)
    };
    step(.154);
    const a=review.guard=c.marks.find(a=>a.id===8711);
    review.stillHere=()=>[c.hero.x,c.hero.y,review.readHealth(),s.yaw,s.pitch,s.ammo,a.x,a.y,a.state,a.alive];
    return review.stillHere()
 });
 assert.deepEqual(initial.slice(-2),['submerged',true]);
 const fast=n=>ev(n=>{
   const {step,v}=review,paint=v.paint;
   try{
      v.paint=t=>v.uniforms.clock.value=t;
      for(let i=0;i<n-.00005;i+=.05)step(Math.min(n-i,.05))
   }finally{v.paint=paint}
 },n);
 const press=async(k,d=.11)=>{await key(k);await fast(d)};
 const tap=async i=>{
   const xy=await ev(i=>{
      const m=review.c.tale.modal,r=document.querySelector('#field').getBoundingClientRect();
      const a=m.buttons.find(b=>b.i===i);
      if(i!==null&&(!a||!m.buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=960&&b.y+b.h<=540)))throw Error('button '+i);
      const [x,y]=i===43?[m.tide.cx,m.tide.cy]:a?[a.x+a.w/2,a.y+a.h/2]:[8,273];
      return [r.x+x*r.width/960,r.y+y*r.height/540]
   },i);
   await page.touchscreen.tap(...xy);await fast(.118)
 };
 await fast(5.116);
 assert(await ev(()=>review.c.hero.sneak&&!review.guard.pursuit&&review.guard.state==='submerged'));
 await press('e');await press('q');
 assert(await ev(()=>review.c.tale.modal?.at===0&&!review.c.tale.modal.tide));
 await press('e');
 assert(await ev(()=>!!review.c.tale.modal.bankOffer));
 await press('q',.93);await press('e');
 assert(await ev(()=>review.c.tale.modal.tide?.missed>0&&!review.c.tale.modal.sawEyes));
 await press('Escape');
 assert(await ev(()=>!review.c.tale.modal.tide&&review.c.tale.modal.at===1));
 await tap(42);await fast(3.11);await step(.078);
 const proof=await ev(()=>{
   const {c,e,v,game,guard,bankCalls}=review,w=c.tale.modal.tide;
   const r=v.uniforms.fordNose.value,d=game.animals.ridgeStag(guard);
   const muzzle=e.position.clone().set(0,5.89,22.19).applyMatrix4(d.mouth.matrixWorld);
   return [w.canSee,d.a===guard,w.nose.distanceTo(muzzle),Math.hypot(r.x-w.source.x,r.y-w.source.z),
      bankCalls.some(([x,z])=>x===w.source.x&&z===w.source.z),w.left.y,w.right.y]
 });
 assert.ok(proof[0]&&proof[1]&&proof[2]<.001&&proof[3]<.001&&proof[4]&&Math.min(...proof.slice(-2))>.017,JSON.stringify(proof));
 await tap(null);
 assert(await ev(()=>!review.c.tale.modal.sawEyes));
 await tap(43);
 assert(await ev(()=>review.c.tale.modal.sawEyes&&!review.c.tale.q.sawEyes));
 await tap(0);
 assert.deepEqual(await ev(()=>review.stillHere()),initial);
 // Abandon the observation. A missing guard must never be substituted
 // with a second animal or leave a stale confirmation hot spot.
 await ev(()=>{const {c,guard}=review;guard.alive=false});
 await fast(.111);
 assert(await ev(()=>!review.c.tale.modal.bankOffer&&!review.c.tale.modal.buttons.some(b=>b.i===42)));
 await press('q');
 assert(await ev(()=>!review.c.tale.modal.tide&&!review.c.tale.q.sawEyes));
 await ev(()=>review.guard.alive=true);await fast(.162);
 await press('q',6.98);
 assert(await ev(()=>review.c.tale.modal.tide&&!review.c.tale.modal.tide.canSee));
 await fast(4.478);
 await press('e');
 assert(await ev(()=>review.c.tale.modal.tide.found>0));
 await press('Escape');
 assert(await ev(()=>review.c.tale.modal.at===1&&!review.c.tale.q.sawEyes));
 await press('e');
 assert(await ev(()=>{
    const {c,v}=review;
    Expedition.save(c);
    const q=Expedition.read().frontier.story;
    return q.sawEyes&&q.sawPass&&q.read.includes('bank')&&c.tale.current.id==='reedbed'&&!v.gpu.getContext().getError()
 }));
 await press('c',.19);
 assert(await ev(()=>!review.c.hero.sneak&&review.guard.pursuit?.stage==='guard'));
 await press('c',.829);
 assert(await ev(()=>review.c.hero.sneak&&review.guard.pursuit?.stage==='guard'));
 await fast(2.84);
 assert(await ev(()=>review.guard.pursuit?.stage==='warn'));
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('여울강 · 악어의 숨과 파문, 눈의 위치, 잠수와 재시도, 터치와 키보드, 기록',proof)
}
