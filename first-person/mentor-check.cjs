const assert=require('node:assert/strict');
module.exports=async function mentor({page,ev,key,step},touch=false){
 const press=async(k,t=.08)=>{await key(k);await step(t)};
 const click=async id=>{
    const p=await ev(id=>{
      const r=document.querySelector('#field').getBoundingClientRect(),b=review.ui.buttons.find(v=>v.id===id);
      if(!b)throw Error('button missing '+id+' '+review.ui.buttons.map(b=>b.id));
      return [r.x+(b.x+b.w*.5)*r.width/960,r.y+(b.y+b.h*.5)*r.height/540]
    },id);
    if(touch)await page.touchscreen.tap(...p);else await page.mouse.click(...p);
    await step(.08)
 };
 await press('Enter');await press('Enter');
 const sample=()=>ev(()=>{
   const {c,s,ui,step}=review;
   review.words.length=0;step(.061);
   return {lines:review.words.join('/'),sight:[s.yaw,s.pitch],lesson:!!c.tutorial,actor:!!c.tutorial?.buddy,
      arrows:!!c.tutorial?.memory,panel:ui.mode,ammo:s.ammo,shots:s.shots,quiet:s.stowed,
      progress:[...c.tale.q.read],vitals:[c.hero.x,c.hero.y,c.frontier.health],walked:c.tale.q.walks?.[0]?.metres}
 });
 const words=await ev(()=>{
    const {v}=review,g=document.querySelector('#hud').getContext('2d'),paint=g.fillText;
    v.paint=t=>v.uniforms.clock.value=t;review.words=[];
    g.fillText=function(t,...args){
      review.words.push(t);return paint.call(this,t,...args)
    };
    return [Doyun.lines,Doyun.memories]
 });
 assert.deepEqual(words.map(x=>x.length),[9,9]);
 await step(.581);const initial=await sample();
 assert(initial.lesson&&initial.arrows&&!initial.actor&&initial.lines.includes(words[1][0])&&initial.lines.includes('오른쪽 뒤'));
 const seen=await ev(()=>{
   const {c,s,step}=review,m=c.tutorial.memory;
   const list=[];
   for(let i=0;i<9;i++){
      m.part=i;m.time=3.71;review.words.length=0;c.mentor.update(0,review.ui);review.draw();
      list.push(review.words.includes(Doyun.memories[i]))
   }
   m.part=0;s.yaw=1.84;s.pitch=-.173;
   return list
 });
 assert(seen.every(Boolean),'all past lines');
 if(touch)await click('KeyK');else await press('k');
 await step(.99);const real=await sample();
 assert(!real.lesson&&!real.actor&&real.lines.includes('널 죽인 놈')&&real.lines.includes('수진'));
 assert.deepEqual(real.sight,[1.84,-.173]);
 assert(await ev(()=>{
    const {s,draw,words}=review,old=s.near;
    s.near='나뭇가지 줍기';words.length=0;draw();s.near=old;
    return words.some(line=>String(line).includes('널 죽인 놈'))&&words.some(line=>String(line).includes('나뭇가지 줍기'))
 }),'opening line and simultaneous interaction');
 await step(5.6);
 assert(!(await sample()).lines.includes('널 죽인 놈'));
 await ev(()=>{
    const {c,s,step}=review;
    s.yaw=.39;s.pitch=.046;s.ammo=2;s.shots=3;s.stowed=true;
    step(.471,{x:0,z:1,shift:false})
 });
 const before=await sample();await press('p');await click('practice');await step(.92);
 const then=await sample();
 assert(then.lesson&&then.actor&&!then.arrows&&then.lines.includes(words[0][0]));
 assert(!then.walked&&then.ammo===5);
 await ev(()=>{review.s.yaw=-1.6;review.s.pitch=-.293;review.s.ammo=1});
 if(touch)await click('KeyK');else{await press('p');await click('practice')}
 const end=await sample();
 for(const k of ['sight','progress','quiet','ammo','shots','vitals','walked'])assert.deepEqual(end[k],before[k],k+' restored');
 assert(!end.lesson&&!end.actor&&!end.lines.includes('널 죽인 놈'));
 assert.equal(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')),'2D preserved');
 console.log('도윤의 말과 연습 · 새 탐험, 조작 연습 전후 시점과 탄약',touch?'터치':'키보드',end.sight,end.ammo)
}
