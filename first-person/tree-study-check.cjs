const assert=require('node:assert/strict');
module.exports=async function study({ev,page,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.05);
 const mark=await ev(()=>{
   const {v,c,s,e,game,step,ui}=review;
   const check=(ok,msg)=>{if(!ok)throw Error('tree study '+msg)};
   c.runSeed=917;c.frontier.permit=2;c.roaming.settle();c.peril.grace=120;
   const q=c.tale.q;
   Object.assign(q,{chapter:2,index:2,guide:true,read:Storyline.chapters.flatMap(a=>a.steps.map(n=>n.id)).slice(0,16)});
   const deer=c.marks.find(a=>a.kind==='deer'&&a.id===2624);
   const x=deer.x/8,z=deer.y/8;
   Object.assign(deer,{face:-1,time:11});
   Object.assign(c.hero,{x:(x-2.925)*8,y:(z-5.497)*8});game.reset();
   Object.assign(s,{yaw:Math.atan2(2.925,-5.497),pitch:-.104,crouch:true,stowed:true,creep:1,time:23,spent:21,down:1});
   const paint=v.paint,ctx=document.createElement('canvas').getContext('2d');
   ctx.canvas.width=342;ctx.canvas.height=76;
   const strip=(q)=>c.studyStrip(ctx,q,2,0,0);
   check(!strip(q)&&!strip({...q,treeStudy:{low:52,high:81,zone:2,edge:['x']}}),'old saves');
   check(strip({...q,read:['den']}),'height comparison');
   try{
     v.paint=t=>{v.uniforms.clock.value=t};
     for(let j=0;j<135;j++)step(.05);
     const m=game.rubs.at(-1);check(m,'no bark');
     const dx=2.13,dz=.34;
     Object.assign(c.hero,{x:(m.x-dx)*8,y:(m.z-dz)*8});
     Object.assign(s,{yaw:Math.atan2(dx,-dz),pitch:-.03});
     const look=n=>{
       for(let j=0;j<n;j++){
         c.hintTime=0;
         s.pitch=Math.atan2(m.y-e.position.y,Math.hypot(dx,dz));
         step(.05)
       }
     };
     look(55);
     check(!c.tracking&&!q.treeStudy,'a glance should not be recorded');
     check(v.stepSeen?.bark,'Q prompt');
     game.act('KeyQ');look(24);
     check(c.tracking&&v.stepSeen?.m===m,'read the mark');
     const p=q.treeStudy;
     check(p&&p.zone===2&&p.low===Math.round(100*(m.lo-m.tree.y))&&p.high===Math.round(100*(m.hi-m.tree.y)),'height');
     check(strip(q)&&q.read.length===16&&c.tale.current.id==='den','side effects');
     check(p.edge.length===12&&JSON.stringify(p).length<160,'size');
     const copy=structuredClone(p);
     look(15);
     check(p===q.treeStudy,'duplicate reading');
     Expedition.save(c);
     check(JSON.stringify(copy)===JSON.stringify(Expedition.read().frontier.story.treeStudy),'save');
     const pos=c.tale.mark();
     Object.assign(c.hero,{x:pos.x+5,y:pos.y+16});
     game.reset();c.tracking=false;step(.09);
     check(c.tale.near()&&ui.mode==='play','cannot study den');
     return copy
   }finally{ui.move.x=ui.move.z=0;v.paint=paint}
 });
 await key('e');await step(.2);
 const tap=async i=>{
   const p=await ev(i=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     const b=review.c.tale.modal.buttons.find(a=>a.i===i);
     if(!b||b.y<0||b.y+b.h>540||b.x<570||b.x+b.w>960)throw Error('touch area');
     return [(b.x+b.w*.5)*r.width/960+r.x,(b.y+b.h*.5)*r.height/540+r.y]
   },i);
   await page.touchscreen.tap(...p);await step(.05)
 };
 await tap(0);await step(.83);
 assert(await ev(()=>review.c.tale.modal.cutAge>.7&&review.v.inspectTool));
 await tap(-1);
 assert(await ev(()=>!review.c.tale.modal&&review.c.tale.current.id==='den'));
 await key('e');await step(.09);await tap(0);await step(2.93);await tap(0);
 const report=await ev(()=>{
    const {c}=review;Expedition.save(c);
    return [c.tale.current.id,c.tale.q.read.length,Expedition.read().frontier.story.treeStudy]
 });
 assert.deepEqual(report,['resin',17,mark]);
 console.log('숲에서 읽은 뿔 자국 · 높이와 모양 저장 · 옛 수첩과 터치 조작',mark.low,mark.high)
};
