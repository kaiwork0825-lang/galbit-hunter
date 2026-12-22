'use strict';
const assert=require('node:assert/strict');
module.exports=async function quills({ev,page,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.124);
 await ev(()=>{
   const {c,s,v,game,step}=review,t=c.tale;
   c.frontier.permit=3;c.roaming.settle();c.peril.grace=900;
   Object.assign(t.q,{guide:true,chapter:3,index:0,read:Storyline.chapters.slice(0,3).flatMap(k=>k.steps.map(n=>n.id)),
     sawStone:true,mendedCuff:true,lake:1,answers:{name:1},relics:['기름종이 수첩']});
   const place=t.mark();
   Object.assign(c.hero,{x:place.x+3,y:place.y+16});game.reset();
   Object.assign(c.weather,{rain:0,wind:.35,snow:0,cover:.149});
   Object.assign(s,{stowed:true,down:1,time:19,spent:22,yaw:-.142,pitch:-.128});
   game.camera(0);step(.117);
   const paint=v.paint;
   const audio=MarshAudio.grove,sound=MarshAudio.play;
   review.sound=[];
   MarshAudio.grove=(name,...args)=>{review.sound.push(name);return audio(name,...args)};
   MarshAudio.play=(name,...args)=>{review.sound.push(name);return sound(name,...args)};
   const seen=g=>{if(!g)return false;for(;g;g=g.parent)if(!g.visible)return false;return true};
   review.rise=(duration,hz=24)=>{
      try{
        v.paint=t=>v.uniforms.clock.value=t;
        for(let i=0;i<duration-.0001;i+=1/hz)step(Math.min(1/hz,duration-i))
      }finally{v.paint=paint}
      step(.016)
   };
   review.quills=()=>{
     const t=c.tale,m=t.modal,root=v.scene.getObjectByName('은경이 집은 깃털'),read=v.articleScene?.getObjectByName('구름재에서 받은 깃');
     const staff=v.scene.getObjectByName('도윤을 기다리는 깃');
     const tips=p=>['연두 실을 감은 깃','붉은 실을 감은 깃'].map(k=>seen(p?.getObjectByName(k)));
     const stem=root?.getObjectByName('연두 실을 감은 깃');
     const book=v.scene.getObjectByName('기름종이의 가죽 고리');
     let thread;
     if(seen(stem)&&seen(book))thread=book.worldToLocal(stem.getWorldPosition(stem.position.clone())).toArray();
     const bs=m?.buttons||[];
     if(bs.some(b=>b.x<0||b.y<0||b.x+b.w>960||b.y+b.h>540))throw Error('off screen buttons');
     return {id:t.current.id,at:m?.at,choice:m?.choice,saved:t.q.answers.ledge,noted:t.q.read.filter(k=>k==='ledge').length,counts:tips(root),staff:seen(staff),held:tips(read),
        lean:m?.handTime!=null?c.now-m.handTime:null,reply:m?.answer,
        buttons:bs.map(k=>k.i),sound:review.sound,paused:!!c.paused,thread,
        permit:c.frontier.permit,losing:[c.wallet.gold,c.frontier.vouchers,s.ammo,c.frontier.supply],gl:v.gpu.getContext().getError()}
   }
 });
 const state=()=>ev(()=>review.quills());
 const run=(n=.111,hz=24)=>ev(([n,hz])=>review.rise(n,hz),[n,hz]);
 const press=async(k,d,hz)=>{await key(k);await run(d,hz)};
 const tap=async(i,d,hz)=>{
    const [x,y]=await ev(i=>{
       const r=document.querySelector('#field').getBoundingClientRect(),b=review.c.tale.modal.buttons.find(k=>k.i===i);
       if(!b)throw Error('missing choice '+i);
       return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
    },i);
    await page.touchscreen.tap(x,y);await run(d,hz)
 };
 const shelf=async expected=>{
    await press('l');await press('ArrowRight');await press('f',.824);
    assert.equal(await ev(()=>review.c.collection.item),'기름종이 수첩');
    assert.deepEqual((await state()).held,expected);
    await press('e',.58);await press('ArrowUp',.65);assert.deepEqual((await state()).held,expected);
    await press('Escape');await press('Escape');await press('Escape')
 };
 const before=(await state()).losing;
 await shelf([false,false]);
 await press('e',1.56);
 let x=await state();
 assert(x.buttons.includes(0)&&x.buttons.includes(1)&&!x.staff&&x.id==='ledge',JSON.stringify(x));
 assert.deepEqual(x.counts,[true,true]);
 await press('2',1.943);await press('e');
 x=await state();
 assert(x.reply.includes('묶어')&&x.at===0&&x.lean>7&&x.staff&&!x.noted&&x.saved==null,JSON.stringify(x));
 await press('Escape',.712);x=await state();
 assert(!x.staff&&!x.noted&&!x.paused&&x.saved==null&&x.id==='ledge');
 assert.deepEqual(x.losing,before);
 for(const [i,hz]of [[1,19],[0,60]]){
    await press('e',1.469,hz);
    if(i)await tap(i,2.622,hz);else await press('1',2.622,hz);
    x=await state();
    assert(x.choice===i&&!x.noted&&x.saved==null&&!x.staff&&!x.gl,JSON.stringify(x));
    await run(2.641,hz);x=await state();
    assert(x.staff===!!i&&x.lean>5.08&&x.lean<5.7&&x.permit===3&&!x.noted,JSON.stringify(x));
    assert.deepEqual(x.counts,[true,!i]);
    assert(Math.abs(x.thread[0]-(i?.062:.041))<.001&&Math.abs(x.thread[1]+.086)<.001&&Math.abs(x.thread[2]-.038)<.001);
    assert(['pinFeather','glovePick','oilWipe','openPacket'].every(k=>x.sound.includes(k)));
    await run(2.333,hz);x=await state();assert(x.reply.includes(i?'묶어':'둘 다')&&x.at===0);
    if(i)await tap(0,.563,hz);else await press('e',.526,hz);
    x=await state();assert(x.at===1&&x.saved==null&&!x.noted&&x.staff===!!i,JSON.stringify(x));
    if(i)await tap(0,.617,hz);else await press('e',.62,hz);
    x=await state();
    assert(x.id==='water'&&x.saved===i&&x.noted===1&&x.staff===!!i&&x.permit===3&&!x.gl,JSON.stringify(x));
    assert.deepEqual(x.losing,before);
    const data=await ev(()=>{
      const {c}=review;Expedition.save(c);
      c.frontier.story=Expedition.read().frontier.story;c.tale=Tale.create(c,c.tale.events,false);
      return [c.tale.q.answers.ledge,c.tale.current.id,c.tale.q.relics,localStorage.getItem('goldmarsh.expedition.v1')]
    });
    assert.deepEqual(data,[i,'water',['기름종이 수첩'],'2D preserved']);
    await run(.48,hz);assert.equal((await state()).staff,!!i);
    await shelf([true,!i]);
    console.log('은경과의 대답 · 깃대와 속표지',hz,x.staff,data);
    if(i)await ev(()=>{
       const q=review.c.tale.q;
       delete q.answers.ledge;q.read=q.read.filter(k=>k!=='ledge');q.index=0
    })
 }
 await ev(()=>{delete review.c.tale.q.answers.ledge});
 await shelf([false,false]);assert.equal((await state()).gl,0)
}
