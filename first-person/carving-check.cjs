// Run in the same isolated page as bunting-check. The photo belongs
// to the actual in-game roll above. Never open or modify a user profile.
const assert=require('node:assert/strict');
module.exports=async function carving({page,ev,key,step}){
 const press=async(code,n=.097)=>{await key(code);await step(n)};
 const tap=async(id,n)=>{
   const xy=await ev(id=>{
     const m=review.c.tale.modal,b=m.buttons.find(b=>b.i===id);
     const r=document.getElementById('field').getBoundingClientRect();
     if(!b||b.x<0||b.y<0||b.x+b.w>960||b.y+b.h>540)throw Error('hit target '+id);
     return [r.x+(b.x+b.w*.5)*r.width/960,r.y+(b.y+b.h*.5)*r.height/540]
   },id);
   await page.touchscreen.tap(...xy);await step(n)
 };
 await ev(()=>{
   const {s,c,v,e,step,game}=review;
   const roll=game.photos.load();
   if(roll.frames.length!==1||!roll.frames[0].img.naturalWidth)throw Error('actual file missing');
   c.frontier.permit=5;c.roaming.settle();c.peril.grace=371;
   const t=c.tale;
   Object.assign(t.q,{chapter:5,index:2,read:['reed','pages','watch','name','compare','drift'],guide:true,room:[]});
   const h=t.mark();Object.assign(c.hero,{x:h.x,y:h.y+30});step(.183);
   window.engraved=()=>{
     const m=t.modal,room=m?.roomView;
     const scene=v.lodge?.stage;
     const card=scene?.getObjectByName('야영지에서 찍은 두 마리');
     const print=scene?.getObjectByName('멧새 인화지');
     return {
        album:roll.frames.length,detail:!!m?.detail,active:!!room?.carving,
        playing:!!room?.stopBirds,duet:room?.birdEcho?.notes?.length||0,
        chosen:!!room?.birds,print:!!card?.visible,loaded:!!print,
        original:!!print&&roll.frames[0]?.img===print.material.uniforms.image.value.image,
        cabin:m?.film==='cabin',paused:c.paused,buttons:m?.buttons?.map(b=>b.i),
        room:t.q.room.slice(),issue:v.gpu.getContext().getError(),copies:scene?.children.filter(o=>o===card).length
     }
   };
   window.engravedTrail=()=>[s.shots,s.ammo,c.hero.x,c.hero.y,c.frontier.permit,c.frontier.vouchers];
   window.beforeShot=engravedTrail()
 });
 const look=()=>ev(()=>engraved());
 await press('e',4.67);
 await press('3',.961);
 await press('f',.117);
 assert(!(await look()).active,'no interrupt while wiping');
 await step(2.597);
 let a=await look();
 assert(a.chosen&&a.original&&!a.print&&a.buttons.includes(13));
 await press('f',1.621);
 a=await look();
 assert(a.active&&a.detail&&a.original&&a.print&&a.copies===1&&a.buttons.join()==='13,14'&&a.duet===2);
 await press('r',.067);assert((await look()).playing,'play at the cabin');
 await press('r',.081);assert(!(await look()).playing,'pause at the cabin');
 const coverage=await ev(()=>{
   const {v,step}=review,{stage,eye}=v.lodge;
   const stock=stage.getObjectByName('도윤의 엽총'),print=stage.getObjectByName('멧새 인화지');
   const frame=(object,x,y,z)=>object.localToWorld(eye.position.clone().set(x,y,z)).project(eye);
   let minX=1,maxX=-1,minY=1,maxY=-1,gap=1;
   for(let i=0;i<9;i++){
     const q=[frame(stock,-.559,-.051,.042),frame(stock,-.363,.016,.042)];
     const p=[frame(print,-.185,-.104,0),frame(print,.185,-.104,0),
              frame(print,-.185,.104,0),frame(print,.185,.104,0)];
     for(const a of [...p,...q]){
        if(a.z>1||a.z<0)throw Error('depth');
        minX=Math.min(minX,a.x);maxX=Math.max(maxX,a.x);
        minY=Math.min(minY,a.y);maxY=Math.max(maxY,a.y)
     }
     gap=Math.min(gap,...p.flatMap(f=>q.map(g=>f.y-g.y)));
     step(.643)
   }
   return [minX,maxX,minY,maxY,gap].map(n=>+n.toFixed(3))
 });
 assert(coverage[0]>-.98&&coverage[1]<.147&&coverage[2]>-.89&&coverage[3]<.93&&coverage[4]>.043,'print above carving '+coverage);
 await press('Escape',.568);a=await look();
 assert(a.detail&&!a.active&&!a.print&&!a.paused&&a.cabin&&!a.room.length);
 await page.setViewportSize({width:844,height:390});await step(.063);
 await tap(13,1.653);a=await look();
 assert(a.active&&a.original&&a.copies===1&&a.print);
 await tap(14,.047);assert((await look()).playing,'tap the two calls');
 await tap(13,.64);
 assert(!(await look()).playing,'silence on exit');
 await press('Escape',.394);
 await press('Escape',.31);
 a=await look();assert(!a.loaded&&!a.cabin&&!a.paused);
 assert.deepEqual(await ev(()=>engravedTrail()),await ev(()=>beforeShot));
 await press('Tab',.114);await ev(()=>{const p=review.game.photos;p.action('remove');p.action('remove')});
 await page.waitForFunction(()=>!review.game.photos.load().frames.length);
 await press('Escape',.13);await press('e',2.03);await press('3',4.1);
 await tap(13,4.693);a=await look();
 assert(a.active&&a.detail&&!a.chosen&&!a.print&&!a.loaded&&!a.album&&!a.issue&&!a.duet&&!a.buttons.includes(14));
 await press('e',.717);assert(!(await look()).room.length,'only return from the memory');
 await press('e',.521);
 assert.deepEqual((await look()).room,[2]);
 await press('Escape');
 assert(await ev(()=>{
    const {c}=review;
    Expedition.save(c);
    const q=Expedition.read().frontier.story;
    return q.room.join()==='2'&&q.chapter===5&&!JSON.stringify(q).includes('data:image')&&!c.paused
 }));
 console.log('두 마리의 각인 · 촬영한 원본, 좌우 여백과 높이, 터치, 사진 삭제 후 재입장, 단일 수첩 기록',coverage)
}
