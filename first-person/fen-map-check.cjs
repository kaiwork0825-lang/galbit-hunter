const assert=require('node:assert/strict');
module.exports=async({ev,key,step,page})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
    const {c,s,v,step}=review;
    c.runSeed=917;
    c.frontier.permit=7;c.roaming.settle();c.peril.grace=300;
    c.tale=Tale.create(c,c.tale.events,false);const t=c.tale,q=t.q;
    Object.assign(q,{chapter:7,index:1,guide:true,rifle:true,read:['reed','name','ridge','post','echo','marsh'],marks:[],visits:[],pin:null});
    s.permit=7;t.cat.bind();
    v.paint=t=>v.uniforms.clock.value=t;
    review.walkIn=id=>{
      const a=t.cat.sites()[id];
      Object.assign(c.hero,{x:a.x+4,y:a.y+13});step(.14);
      if(t.near()?.id!==id)throw Error('approach '+id)
    };
    review.bool=()=>[q.visits.slice(),q.pin,t.modal?.bankMap?.focus,t.modal?.site?.id,t.current.id,t.modal?.marked];
    review.walkIn(3)
 });
 const hit=async(k='e')=>{await key(k);await step(.19)};
 const tap=async i=>{
   const pt=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i),r=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.x<0||b.x+b.w>960||b.y<0||b.y+b.h>540)throw Error('bad touch '+i);
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(...pt);await step(.141)
 };
 const state=()=>ev(()=>review.bool());
 const range=await ev(()=>{
   let gap=Infinity;
   for(let k=0;k<512;k++){
     const sites=Moontrail.territory((k*41993+1301)>>>0);
     const seen=[];
     for(const a of sites){
       const x=Math.round(Math.round((a.x-2772)*.4)*.77),y=Math.round(Math.round((a.y+483)*.4)*.77);
       if(x<27||x>478||y<27||y>299)throw Error('map margin '+[k,a.id,x,y]);
       for(const pt of seen)gap=Math.min(gap,Math.max(Math.abs(pt.x-x),Math.abs(pt.y-y)));
       seen.push({x,y})
     }
   }
   return gap
 });
 assert(range>=54,'tap targets '+range);console.log('범바위 지도 512장, 가장 가까운 두 터치 영역 중심 간격',range);
 const inspect=async id=>{
   await ev(id=>review.walkIn(id),id);
   await hit();await hit()
 };
 const stored=()=>ev(()=>{Expedition.save(review.c);const q=Expedition.read().frontier.story;return [q.visits,q.pin,q.index]});
 await inspect(3);
 await hit('f');await hit('1');
 assert.deepEqual((await state()).slice(0,4),[[],null,2,3]);
 await hit('Escape');assert.equal((await state())[2],undefined);
 assert(await ev(()=>!review.c.paused&&review.c.tale.modal.at===1),'only the map folds');
 await hit('f');await hit('1');await hit();
 assert.equal((await state())[5],2);
 await hit('Escape');
 assert.deepEqual(await stored(),[[],null,1],'abandoning the site does not write a route');
 await inspect(3);
 await tap(-8);await tap(12);await tap(-22);
 assert.deepEqual((await state()).slice(0,2),[[],null]);await hit();
 assert.deepEqual(await stored(),[[3],2,1]);
 await inspect(2);await hit('f');await hit('2');await hit('Backspace');
 assert.equal((await state())[5],null);
 assert.deepEqual(await stored(),[[3],2,1],'no early removal');
 await hit('f');await hit('2');await hit('4');
 assert.equal((await state())[2],0,'a visited site cannot replace the next investigation');
 await hit();await hit();assert.deepEqual(await stored(),[[3,2],0,1]);
 await inspect(0);await tap(-8);await tap(13);await tap(-22);await hit();
 assert.deepEqual(await stored(),[[3,2,0],3,2],'third mark survives the switch to hunting');
 assert(await ev(()=>{const t=review.c.tale;return t.current.id==='hunt'&&t.mark().id===3&&!t.cat.blocked(t.cat.actor)}));
 await page.reload();await key('Enter');await step(.28);
 const reopened=await ev(()=>{const t=review.c.tale,q=t.q;return [q.visits,q.pin,t.current.id,t.mark()?.id,review.c.runSeed]});
 assert.deepEqual(reopened,[[3,2,0],3,'hunt',3,917],'the chosen bank is still marked on reload');
 console.log('미루의 지도 · 취소와 터치, 방문한 곳 중복 방지, 저장 후 재입장',reopened)
}
