const assert=require('node:assert/strict');
module.exports=async({ev,key,page,step})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,v,step}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=365;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const t=c.tale,q=t.q;
   Object.assign(q,{chapter:7,index:3,guide:true,rifle:true,
      read:Storyline.chapters.flatMap(ch=>ch.steps).slice(0,-1).map(n=>n.id),
      marks:[],visits:[4,3,2],pin:null,firstSignal:'me',lastBite:'half',leafRace:'maple',
      fallen:{x:3538,y:333,id:25319,kind:'tiger',coat:'halfear',scale:1.08,face:-1,state:'idle',fall:1,altitude:0,name:'반달귀'}});
   t.cat.bind();Object.assign(c.hero,{x:3541,y:353});review.game.reset();Object.assign(s,{down:1,stowed:true,time:21,permit:7});
   step(.2);
   review.where=()=>[c.frontier.days,c.frontier.vouchers,c.frontier.supply.wood,c.frontier.supply.bandage,q.closed,
     q.memories.filter(m=>m==='ending').length,c.hero.x,c.hero.y];
   review.home=review.where();
   const original=MarshAudio.play;review.music=[];
   MarshAudio.play=(name,...a)=>{review.music.push(name);original(name,...a)};
   review.cut=()=>{const m=c.tale.modal,g=n=>v.scene.getObjectByName(n);
      return {visits:g('도윤의 그림 옆에')?.userData.visits,cup:g('도윤의 커피')?.position.y,steam:g('두 잔의 김')?.count,open:!!m?.offered,
       liquid:g('좁아지는 커피 줄기')?.visible,pot:g('그을린 커피 주전자')?.visible,
       bird:v.scene.getObjectByProperty('name','마지막 발자국 · 돌아가는 길')?.getObjectByName('crane')?.visible,
       send:!!g('내 황동 호루라기')?.visible,film:m?.film,hold:m?.hold,
       closed:q.closed,t:m?.time,heat:m?.clearing?.heat,got:review.where(),
       notes:review.music.filter(a=>a==='whistledown').length,
       active:!!g('마지막 발자국 · 돌아가는 길'),gl:v.gpu.getContext().getError()}
   }
 });
 const frame=(dt=.12)=>ev(dt=>{review.step(dt);return review.cut()},dt);
 const tap=async i=>{
   const xy=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i),r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(...xy)
 };
 await key('e');
 const start=await frame(.53);assert.equal(start.film,'ending');
 const pageOpen=await frame(5.978);assert.deepEqual(pageOpen.visits,[4,3,2]);
 const choice=await frame(6.138);assert.equal(choice.t,12.297);
 const delay=await frame(3.711);
 assert.equal(delay.t,choice.t);assert.deepEqual(delay.got,choice.got);
 await tap(21);
 const around=await frame(2.35);assert.equal(around.t,12.297);
 assert(await ev(()=>review.c.tale.modal.lastLook.choice==='show'&&!review.c.tale.q.bookGoodbye));
 await key('r');await key('e');const returnBook=await frame(5.026);
 assert(await ev(()=>review.c.tale.q.bookGoodbye==='show'));
 const before=await frame(15.11-returnBook.t),mid=await frame(1.31),full=await frame(1.37);
 assert(before.steam===14&&mid.pot&&mid.liquid&&mid.steam===28&&before.cup<mid.cup&&mid.cup<full.cup&&!full.liquid,JSON.stringify([before,mid,full]));
 const wait=await frame(2.18),held=await frame(6.48);
 assert(wait.open&&!held.send&&!held.pot&&held.notes===0&&held.hold>6&&held.t===wait.t);
 assert.deepEqual(wait.got,held.got);
 await page.touchscreen.tap(2,2);assert((await frame(.19)).open);
 await tap(3);
 const sent=await frame(1.067);assert(sent.send&&!sent.open&&sent.notes===1);
 await key('e');const silence=await frame(3.176);
 assert(silence.notes===1&&silence.film==='ending'&&!silence.send);
 const away=await frame(1.93);assert(away.bird&&away.notes===1);
 const done=await frame(21.32);assert(done.closed&&!done.active&&!done.film&&!done.gl);
 assert.deepEqual(done.got.slice(0,6),[held.got[0]+1,held.got[1]+2,held.got[2]+2,held.got[3]+1,true,1]);
 for(const input of ['Escape','Enter','KeyE','KeyO','Space','touch','early']){
    await ev(()=>review.c.tale.preview('ending'));
    const b=await frame((input==='early'?13.261:15.809));
    const afterBook=await frame(6.99);
    if(input==='early')assert(!afterBook.open);else assert(afterBook.open);
    if(input==='touch')await tap(4);
    else await key(input==='early'||input==='KeyE'?'e':input==='KeyO'?'o':input);
    if(!['touch','Escape','Enter'].includes(input)){
       const note=await frame(1.469);assert(note.send&&note.notes===b.notes+1,input+' answer '+JSON.stringify(note));
       await frame(22);await key('o');assert(await ev(()=>!!review.c.tale.modal));await key('e')
    }
    const back=await frame(.19);assert.deepEqual(back.got,done.got,input+' replay bonus');
    assert(!back.active&&!back.film&&!back.gl,'replay reset '+input)
 }
 const saved=await ev(()=>{
    Expedition.save(review.c);
    const q=Expedition.read().frontier.story;
    return [q.closed,q.memories.filter(a=>a==='ending').length,!!q.fallen]
 });
 assert.deepEqual(saved,[true,1,false]);
 const cases=await ev(()=>{
    const {v,c,step}=review,q=c.tale.q,paint=v.paint;
    const rows=[],g=n=>v.scene.getObjectByName(n);
    try{
      v.paint=t=>v.uniforms.clock.value=t;
      for(const bite of [undefined,'half','whole'])for(const leaf of [undefined,'maple','willow']){
        q.lastBite=bite;q.leafRace=leaf;
        c.tale.preview('ending');
        // Seek past the already tested notebook gesture for the cup combinations.
        Object.assign(c.tale.modal,{time:17.985,lastLook:{done:true,choice:'show'}});
        step(.123);
        const cup=g('도윤의 커피'),a=g('커피에 빠진 단풍잎'),b=g('커피에 빠진 버들잎'),dinner=g('반합 두 개가 놓인 빈자리');
        if(!cup||!!a?.visible!==(leaf==='maple')||!!b?.visible!==(leaf==='willow')||!!dinner!==!!bite)throw Error('memory mismatch '+[bite,leaf]);
        const xyz=(a||b)?.parent.position;
        if(xyz&&xyz.distanceTo(cup.parent.position)>.001)throw Error('floating leaf '+[bite,leaf,xyz.toArray(),cup.parent.position.toArray()]);
        rows.push([bite,leaf]);review.game.core.key('Escape');step(.22);
        if(g('마지막 발자국 · 돌아가는 길'))throw Error('scene leaked')
      }
      for(const bite of [undefined,'half','whole'])for(const stone of ['third','kept']){
        q.lastBite=bite;q.bringStone=stone;q.sawStone=true;
        const count=()=>review.music.filter(n=>n==='stoneWood').length;
        const before=count(),held=stone==='kept',rock=()=>g('폭포에서 챙긴 붉은 돌');
        const home=()=>g('마지막 발자국 · 돌아가는 길');
        c.tale.preview('ending');
        const m=c.tale.modal;
        Object.assign(m,{time:13.898,lastLook:{done:true,choice:'show'}});
        // Check the moving glove against both rims in the real table
        // layout. A still of the stone alone misses a sleeve in the coffee.
        let frames=0;
        const clearance=()=>{
          const arm=rock()?.parent.getObjectByName('조약돌을 집는 오른손');
          if(!arm?.visible)return;
          frames++;
          const point=arm.position.clone(),centre=point.clone();
          arm.updateWorldMatrix(true,true);
          for(const name of ['찌그러진 양철잔','도윤의 양철잔']){
             const mug=g('커피 끓이기 전').parent.getObjectByName(name);
             mug.getWorldPosition(centre);
             arm.traverse(o=>{
                if(!o.isMesh)return;
                const verts=o.geometry.attributes.position;
                for(let i=0;i<verts.count;i++){
                   point.fromBufferAttribute(verts,i).applyMatrix4(o.matrixWorld).sub(centre);
                   if(point.y>-.001&&point.y<.181&&Math.hypot(point.x,point.z)<.102)throw Error('잔에 닿은 소매 '+[name,bite,m.byCup,o.name,point.toArray()])
                }
             })
          }
        };
        const follow=d=>{
          if(!held||bite==='whole'){step(d);return}
          for(let i=0;i<d-.00001;i+=1/30){step(Math.min(d-i,1/30));clearance()}
        };
        follow(2.392);
        if(!!rock()?.visible!==held||held&&rock().position.y<.025||count()!==before)throw Error('돌을 꺼낸 손 '+[bite,stone,m.byCup,rock()?.position.y]);
        follow(1.376);
        if(count()!==before+Number(held)||held&&Math.abs(rock().position.y)>.001)throw Error('돌이 나무에 닿는 순간 '+[bite,stone,m.byCup,rock()?.position.y]);
        if(held&&!bite){
          const s=rock(),stump=s.parent.parent.getObjectByName('도윤의 잔 받침');
          const at=stump.worldToLocal(s.getWorldPosition(s.position.clone()));
          if(Math.abs(at.y-.451)>.0001||Math.hypot(at.x,at.z)>.173)throw Error('돌 받침 '+at.toArray())
        }
        follow(2.333);
        if(held&&bite!=='whole'&&frames<85)throw Error('missing wrist '+[bite,stone,frames]);
        if(held&&!(m.byCup>=4.53&&m.time>14.3)||!held&&m.byCup||count()!==before+Number(held))throw Error('기억이 이어지는 시간 '+[bite,stone,m.byCup,m.time]);
        review.game.core.key('Escape');step(.22);
        if(home()||rock())throw Error('돌이 야영지에 남음')
      }
    }finally{v.paint=paint}
    return rows.length
 });
 assert.equal(cases,9);assert.deepEqual(await ev(()=>review.where()),done.got);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('두 번째 잔 · 한 번의 답신, 대기와 새벽, 입력 7종, 돌과 식사 6가지 조합, 보상 1회',saved)
}
