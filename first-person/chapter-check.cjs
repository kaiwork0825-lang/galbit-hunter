const assert=require('node:assert/strict');
module.exports=async function chapter({ev,page,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async k=>{await key(k);await step(.08)};
 const tap=async(x,y)=>{
   const pos=await ev(([x,y])=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await page.touchscreen.tap(...pos);await step(.08)
 };
 const state=()=>ev(()=>{
    const {c}=review;
    return [c.book.opened,c.chapterPath.active,...c.chapterPath.selection,c.book.page]
 });
 const prior=await ev(()=>{
    const {c,v,step}=review;
    v.paint=t=>v.uniforms.clock.value=t;step(.031);
    delete c.tale.q.walks;
    return JSON.stringify(c.tale.q)
 });
 await press('l');await press('f');
 assert.deepEqual(await state(),[true,true,0,-1,0]);
 await press('Escape');
 assert.deepEqual(await state(),[true,false,0,-1,0]);
 assert.equal(await ev(()=>JSON.stringify(review.c.tale.q)),prior);
 await press('Escape');
 const marks=await ev(()=>{
   const {c}=review,t=c.tale,q=t.q,h=c.hero,pen=c.chapterPath;
   const original={x:h.x,y:h.y,moving:h.moving};
   h.moving=true;t.guide(true);
   function line(x,y){
     const a=h.x,b=h.y;Object.assign(h,{x,y});
     pen.walk(a/8,b/8,Math.hypot(x-a,y-b)/8)
   }
   const walk=n=>{for(let k=0;k<n;k++)line(h.x+1,h.y)};
   walk(80);pen.stamp(t.current,{});pen.stamp(t.current,{});
   t.guide(false);walk(44);t.guide(true);walk(80);
   line(h.x+400,h.y-40);walk(80);
   c.peril.revive=1;walk(20);c.peril.revive=0;walk(80);
   const first=structuredClone(q.walks[0]);
   q.index=1;pen.stamp(t.current,{replay:true});
   for(let n=0;n<3400;n++){
     if(n%26===2)pen.lift();
     line(h.x+(n%64<32?4:-4),h.y+(n%64<16?-2:n%64<48?2:-2))
   }
   pen.stamp(t.current,{});q.index=2;pen.stamp(t.current,{});
   q.index=3;pen.stamp(t.current,{});
   const packed=structuredClone(q.walks[0]);
   const copy=structuredClone(q);
   copy.chapter=1;copy.index=0;copy.read=['reed','meal','pages','first'];
   copy.walks[2]={metres:3,points:[[0,null,99],[0,-3]]};
   c.frontier.permit=1;c.frontier.story=copy;
   Object.assign(h,original);
   c.tale=Tale.create(c,t.events,false);
   const restored=pen.get(0),bad=pen.get(2);
   return [first,packed,restored,bad]
 });
 const [first,packed,restored,bad]=marks;
 assert.equal(first.metres,40);
 assert.equal(first.points.filter(p=>p===null).length,3);
 assert.equal(first.points.filter(p=>p?.length>2).length,1);
 assert(packed.points.length<=240);
 assert.deepEqual(packed.points.filter(p=>p?.length>2).map(p=>p[2]),[0,1,2,3]);
 assert.equal(bad,null);assert.deepEqual(restored,packed);
 await press('l');await tap(254,439);
 assert.deepEqual(await state(),[true,true,0,3,0]);
 await tap(641,131);
 assert.deepEqual(await state(),[true,true,0,0,0]);
 await press('ArrowUp');
 assert.deepEqual(await state(),[true,true,0,3,0]);
 await tap(364,451);
 assert.deepEqual(await state(),[true,true,1,-1,0]);
 await press('ArrowRight');
 assert.deepEqual(await state(),[true,true,1,-1,0]);
 await press('ArrowLeft');
 await press('2');
 assert.deepEqual(await state(),[true,true,0,1,0]);
 await tap(781,70);await tap(387,439);
 assert.deepEqual(await state(),[true,false,0,1,1]);
 await press('Escape');
 assert(!((await state())[0]));
 console.log('8장 수첩 · 구간 분리, 지도 압축, 빈 장, 지난 저장, 터치와 키보드',first.metres,packed.points.length)
}
