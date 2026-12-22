const assert=require('node:assert/strict');
module.exports=async function west({page,key,ev,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.124);
 const locations=await ev(()=>{
    const {c,v,game,s}=review;
    c.frontier.permit=0;c.roaming.settle();c.peril.grace=570;
    const sites=new Set(),directions=new Set();
    const cues=review.westCues=[],call=MarshAudio.grove;
    MarshAudio.grove=function(name,...args){
       cues.push([name,args[0],args[1]]);return call.call(this,name,...args)
    };
    for(let i=0;i<103;i++){
       // The trunk near seed 18523 obscures both banks from the first
       // eye position. The camera should find room beside that trunk.
       c.runSeed=[18523,1911,714][i]??(i===102?917:27+i*578);
       const t=c.tale=Tale.create(c,c.tale.events,false);
       Object.assign(t.q,{chapter:0,index:3,guide:true,read:['reed','meal','pages'],traces:['first'],grassMark:true});
       const p=t.mark();Object.assign(c.hero,{x:p.x+6,y:p.y+14});
       v.denReview.tick();
       const root=v.scene.getObjectByName(t.current.name),site=root?.userData.inspect?.[2]?.fringe;
       if(!site||site.count<9||!site.path.some(o=>o.open&&o.i<4))throw Error('no sight '+c.runSeed);
       sites.add(p.x+'/'+p.y);directions.add(site.turn)
    }
    game.reset();Object.assign(s,{stowed:true,down:1});
    review.stillWest=()=>[c.hero.x,c.hero.y,s.yaw,s.pitch,review.readHealth(),s.ammo];
    return [sites.size,directions.size]
 });
 assert.ok(locations[0]>96&&locations[1]===2);
 const fast=(n)=>ev(n=>{
   const {step,v}=review,paint=v.paint;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(let i=0;i<n-.00005;i+=.05)step(Math.min(n-i,.05))
   }finally{v.paint=paint}
 },n);
 const press=async(k,d=.105)=>{await key(k);await fast(d)};
 const tap=async i=>{
    const xy=await ev(i=>{
       const {c}=review,m=c.tale.modal,r=document.querySelector('#field').getBoundingClientRect();
       const a=m.buttons.find(b=>b.i===i);
       if(!a||!m.buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=960&&b.y+b.h<=540))throw Error('tap '+i);
       return [r.x+(a.x+.5*a.w)*r.width/960,r.y+(a.y+.5*a.h)*r.height/540]
    },i);
    await page.touchscreen.tap(...xy);await fast(.122)
 };
 await step(.259);
 const still=await ev(()=>review.stillWest());
 await press('e');await press('q');
 assert(await ev(()=>!!review.c.tale.modal?.asking&&!review.c.tale.modal.west));
 await press('2',1.463);await step(.05);
 const proof=await ev(()=>{
   const {c,v,e}=review,root=v.scene.getObjectByName(c.tale.current.name);
   const tip=root.getObjectByName('오른손 검지 끝');
   const p=tip.getWorldPosition(e.position.clone()).project(e);
   const blot=tip.getObjectByName('묻어난 흙');
   return [tip.visible&&blot.visible,p.x,p.y]
 });
 assert.ok(proof[0]&&proof[1]<.19&&proof[1]>-.68&&Math.abs(proof[2])<.89);
 await fast(1.59);await press('e');await press('q',1.24);
 const left=await ev(()=>review.c.tale.modal.closeView[2].fringe.turn<0);
 assert.equal(left,true);
 await press('ArrowRight',2);
 assert(await ev(()=>review.c.tale.modal.west.aim===1&&!review.c.tale.modal.sawPass));
 await press('Escape');
 assert(await ev(()=>!review.c.tale.modal.west&&review.c.tale.modal.at===1));
 await tap(39);await fast(1.32);await tap(40);await fast(1.9);
 await step(.076);
 assert(await ev(()=>!!review.c.tale.modal.sawPass&&review.c.tale.modal.west.aim===-1));
 await tap(-1);
 assert(await ev(()=>!review.c.tale.q.sawPass&&!review.c.frontier.permit));
 await ev(()=>{
   const t=review.c.tale;
   t.key('KeyQ');review.c.pointer.touch=false;
   t.move(480,266);t.move(122,241)
 });
 await fast(3.68);
 assert(await ev(()=>review.c.tale.modal.west.player&&review.c.tale.modal.west.seen>.81));
 assert.deepEqual(await ev(()=>review.stillWest()),still);
 const cues=await ev(()=>review.westCues.map(a=>a[0]));
 for(const n of ['soilScrape','reedDrop','reedBrush','bramble'])assert.ok(cues.includes(n),n);
 await press('e');
 await ev(()=>review.followEvidence('silt'));
 assert(await ev(()=>{
   const {c,v}=review;Expedition.save(c);
   const q=Expedition.read().frontier.story;
   return q.sawPass&&q.chapter===1&&c.frontier.permit===1&&c.tale.modal.summary&&!v.gpu.getContext().getError()
 }));
 await press('e');await ev(()=>{
   const {c,step}=review;
   const p=c.tale.mark();Object.assign(c.hero,{x:p.x+6,y:p.y+14});step(.351)
 });
 await press('e');
 assert(await ev(()=>{
   const m=review.c.tale.modal;
   return m.node.id==='boat'&&m.lines[0].includes('풀밭이')
 }));
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('서쪽 진흙길 · 손끝과 무너지는 흙, 방향, 터치, 마우스, 재관찰, 복만의 그물',locations)
}
