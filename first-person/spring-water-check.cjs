// Observe the local spring only, after Sanho has accepted the photograph.
const assert=require('node:assert/strict');
module.exports=async function springWaterCheck({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const [tx,ty]=await ev(()=>{
   const {c,s,game,step,draw,ui,v}=review;
   c.frontier.permit=7;c.runSeed=917;c.peril.grace=600;c.roaming.settle();
   const q=Contracts.jobs[33],home=Requests.plan(c,q).home;
   c.frontier.log.unshift({id:q.id,home});c.frontier.cleared.push(q.id);
   Object.assign(c.hero,home);game.reset();game.camera(0);game.animals.update(0);
   const p=game.animals.spring();
   const place=(side,along,turn=0)=>{
      const x=p.x+side*p.dz+along*p.dx,z=p.z+along*p.dz-side*p.dx;
      Object.assign(c.hero,{x:x*8,y:z*8});
      game.reset();c.phase=.035*c.dayLength;
      const yaw=Math.atan2(p.x+p.dx*1.066-x,z-p.z-p.dz*1.066);
      Object.assign(s,{yaw:yaw+turn,pitch:-.596,stowed:true,down:1,spent:22,time:24});
      c.hintTime=0;c.meals.stock.water=68;c.meals.hydration=52;
      game.camera(0);
   };
   place(-.4,-.08);
   const samples=[],events=[];
   for(const method of ['start','stop']){
    const proto=AudioBufferSourceNode.prototype,run=proto[method];
    proto[method]=function(...args){
      const clip=this.buffer;
      if(clip?.sampleRate===20000&&[39000,60000].includes(clip.length)){
        if(!samples.includes(clip))samples.push(clip);
        events.push([method,samples.indexOf(clip),args[1],clip.length]);
      }
      return run.apply(this,args)
    }
   }
   const m=c.meals;
   window.springTest={p,events,x:c.hero.x,y:c.hero.y,ring:v.uniforms.springRing.value};
   if(!c.collider(p.x+p.dx*1.82,p.z+p.dz*1.82))throw Error('spout collision');
   for(const [side,distance] of [[0,2.317],[.1,-2]]){
     place(side,distance);step(.05);
     if(m.source)throw Error('reached through rock or too far');
   }
   place(-.4,-.08);step(.05);
   if(m.source!=='옹달샘')throw Error('missing source');
   m.stock.water=m.capacity;m.hydration=100;
   game.act('KeyT');step(.05);
   if(m.action||!m.notice.includes('가득'))throw Error('already full');
   game.act('KeyF');step(.05);
   if(m.action||!m.notice.includes('충분')||events.length)throw Error('already hydrated');
   m.stock.water=68;m.hydration=52;ui.touch=true;draw(true);
   const r=document.querySelector('#field').getBoundingClientRect();
   if(!ui.buttons.some(b=>b.id==='KeyF'))throw Error('missing water button');
   const b=ui.buttons.find(b=>b.id==='KeyT');
   return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
 });
 await page.touchscreen.tap(tx,ty);await step(.631);
 const partial=await ev(()=>{
   const {s,c,step,v}=review,{p,events,x,y,ring}=springTest,f=s.fill,m=c.meals;
   if(!f?.dip||f.rise||!f.surface||Math.abs(f.spot.y-p.water)>.0001)throw Error('spring contact');
   if(Math.hypot(ring.x-f.spot.x,ring.y-f.spot.z)>.018||ring.z<24)throw Error('dip ripple');
   if(v.uniforms.wakes.value.some(w=>Math.hypot(w.x-ring.x,w.y-ring.y)<.01))throw Error('sea-level wake');
   if(c.hero.x!==x||c.hero.y!==y)throw Error('forced movement');
   const before=m.stock.water;
   c.paused=true;step(.34);
   if(events.at(-1)?.[0]!=='stop'||m.stock.water!==before)throw Error('pause failed');
   c.paused=false;step(.05);
   const [method,take,offset,len]=events.at(-1);
   if(method!=='start'||take!==events[0][1]||offset<.61||len!==39000)throw Error('resumed a different recording');
   const amount=m.stock.water;
   m.action=null;step(.037);step(.35);
   if(s.fill||m.stock.water!==amount||events.at(-1)?.[0]!=='stop')throw Error('interrupted action');
   return amount
 });
 assert(partial>68&&partial<1000,'kept the partial fill only');
 await key('t');await step(.58);
 await ev(()=>{
   const {c,s,step}=review,{ring,events}=springTest;
   if(!s.fill?.dip||events[0][1]===events.at(-1)?.[1])throw Error('alternate recording');
   const dip=ring.z;
   step(.812);
   if(!s.fill?.rise||ring.z<=dip)throw Error('second ripple on lift');
   step(.72);
   if(s.fill||c.meals.stock.water!==c.meals.capacity)throw Error('resume fill');
   c.meals.hydration=52
 });
 await key('f');await step(.22);
 const result=await ev(()=>{
   const {s,v,c,e,step,ui}=review,{p,events,x,y,ring}=springTest;
   const W=v.handScene.getObjectByName('Provisions'),h=s.meal?.spot;
   if(!h||s.meal.duration!==3||Math.abs(h.y-p.water)>.001||Math.hypot(h.x-ring.x,h.z-ring.y)>.001)throw Error('cup contact');
   for(const dt of [.01,.03,.037]){
     step(dt);
     const q=W.position.clone().set(h.x,h.y,h.z).project(e);
     const a=W.localToWorld(W.position.clone().set(0,.014,0)),f=-270/a.z/Math.tan(28*Math.PI/180);
     if(Math.hypot(q.x*480-a.x*f,q.y*270-a.y*f)>1.5)throw Error('hands miss the pool')
   }
   MarshAudio.mute(true);
   if(events.at(-1)?.[0]!=='stop')throw Error('mute');
   step(.391);MarshAudio.mute(false);step(.053);
   if(events.at(-1)?.[3]!==60000||events.at(-1)[2]<.7)throw Error('drink resume');
   // Half a metre suffices to leave the low lip at the slow drinking pace.
   ui.move.z=-1;step(2.17);
   if(!s.meal||c.meals.source||Math.hypot(c.hero.x-x,c.hero.y-y)<4)throw Error('unable to walk away with water '+[s.meal?.time,c.meals.source,c.hero.x-x,c.hero.y-y,ui.move.x,ui.move.z,ui.mode]);
   step(.21);ui.move.z=0;
   if(s.meal||events.at(-1)?.[0]!=='stop')throw Error('drink kept playing');
   if(!Object.keys(localStorage).filter(k=>k.startsWith('goldmarsh.')).every(k=>localStorage[k]==='2D preserved'))throw Error('2D save');
   return [c.meals.stock.water,c.meals.capacity,c.meals.hydration]
 });
 assert(result[0]===result[1]&&Math.abs(result[2]-62)<.15,'one handful without drawing on the canteen');
 console.log('옹달샘 · 뒷바위와 접근 거리 · 접촉 · 터치 · 중단 · 일시정지와 음소거 후 같은 녹음 이어 듣기 · 걸으며 한 모금');
 await page.close()
}
