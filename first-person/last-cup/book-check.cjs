const assert=require('node:assert/strict');
module.exports=async function bookCheck({ev,key,page,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,game,v,step}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=400;c.roaming.settle();
   const old=MarshAudio.play;
   review.sounds=[];MarshAudio.play=(k,...args)=>{review.sounds.push(k);old(k,...args)};
   review.begin=()=>{
     delete c.frontier.story;
     const t=c.tale=Tale.create(c,c.tale.events,false);
     Object.assign(t.q,{chapter:7,index:3,guide:true,rifle:true,grassMark:true,winterWindow:'pair',
       read:Storyline.chapters.flatMap(ch=>ch.steps).slice(0,-1).map(n=>n.id),
       marks:[],visits:[4,2,1],pin:null,
       fallen:{x:3538,y:333,id:25319,kind:'tiger',coat:'halfear',scale:1.08,face:-1,state:'idle',fall:1,altitude:0,name:'반달귀'}});
     t.cat.bind();Object.assign(c.hero,{x:3541,y:353,moving:false});game.reset();
     Object.assign(s,{down:1,stowed:true,time:21,permit:7});step(.23);
     review.sounds.length=0
   };
   review.snapshot=()=>{
     const t=c.tale,m=t.modal,a=m?.lastLook,find=name=>v.scene.getObjectByName(name);
     const face=find('도윤의 그림 옆에'),front=find('내가 그린 반달귀'),back=find('도윤이 그린 앞발');
     const p=review.e.position.clone();
     if(face)face.getWorldPosition(p).project(review.e);
     return {active:m?.film,choice:a?.choice,recorded:t.q.bookGoodbye,done:a?.done,age:a?.age,time:m?.time,yaw:a?.place?.yaw,
        visits:face?.userData.visits,center:[p.x,p.y],cover:front?.parent.rotation.y,visible:face?.visible,
        shared:!!front&&face.material.map===front.material.map&&front.material.map===back.material.map,
        buttons:m?.buttons.map(b=>b.i),closed:t.q.closed,ref:v.skipReflection.filter(n=>n.name==='마지막 수첩').length,
        cues:review.sounds.filter(k=>['bookCrease','bookCoat','emptySleeve'].includes(k)),
        reward:c.frontier.vouchers,count:t.q.memories.filter(a=>a==='ending').length,gl:v.gpu.getContext().getError()}
   }
 });
 const frame=dt=>ev(dt=>{review.step(dt);return review.snapshot()},dt);
 const enter=async()=>{
    await ev(()=>review.begin());await key('e');const wait=await frame(13.7);
    assert(wait.active==='ending'&&wait.time===12.297&&!wait.choice&&!wait.recorded&&wait.visible&&wait.ref===1&&!wait.gl,JSON.stringify(wait));
    assert.deepEqual(wait.visits,[4,2,1]);
    assert(wait.buttons.includes(21)&&wait.buttons.includes(22));return wait
 };
 const tap=async i=>{
   const xy=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i),r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540]
   },i);await page.touchscreen.tap(...xy)
 };
 const results=[];
 for(const act of ['r','Space','touch','skip']){
    const a=await enter();await key('o');await page.touchscreen.tap(5,4);
    const wait=await frame(3.17);assert.equal(wait.time,a.time);assert(!wait.choice&&!wait.cues.length);
    if(act==='touch')await tap(22);else await key(act==='skip'?'r':act);
    const give=act==='Space',want=give?'show':'hold',first=await frame(1.143);
    assert.equal(first.choice,want);assert(!first.recorded&&!first.done);
    if(act==='skip'){
       await key('Escape');const stop=await frame(.25);
       assert(stop.closed&&!stop.ref&&!stop.recorded&&!stop.gl);
       continue
    }
    await key(give?'r':'e');const mid=await frame(1.98);
    assert(!mid.recorded&&mid.choice===want&&!mid.gl&&Math.abs(mid.yaw)>1);
    if(give)assert(mid.visible&&mid.center.every(x=>Math.abs(x)<1)&&!mid.shared,JSON.stringify(mid));
    else assert(mid.cover<-3.01&&mid.shared&&!mid.visible,JSON.stringify(mid));
    const end=await frame(give?4.225:2.368);
    assert(end.done&&end.recorded===want&&!end.closed&&!end.gl);
    assert.deepEqual(end.cues,give?['emptySleeve','bookCrease','bookCoat','emptySleeve','bookCrease']:
       ['emptySleeve','bookCrease','bookCoat','bookCrease','emptySleeve']);
    await key('Enter');const home=await frame(.22);
    assert(home.closed&&home.ref===0&&home.reward===a.reward+2&&home.count===1&&!home.gl);
    const letter=await ev(()=>{
      const {c}=review;Expedition.save(c);const q=Expedition.read().frontier.story;
      return [q.bookGoodbye,c.letters.pageFor(q,7).join(' ')]
    });
    assert.equal(letter[0],want);assert(letter[1].includes(give?'두 마리까지':'가슴이'),letter[1]);
    await ev(()=>review.c.tale.preview('ending'));const replay=await frame(8.55);
    assert.equal(replay.choice,want);await key(give?'r':'e');const echo=await frame(6.42);
    assert.equal(echo.recorded,want);await key('Escape');const back=await frame(.33);
    assert(back.count===1&&back.reward===home.reward&&!back.ref&&!back.gl);
    results.push([act,want,mid.yaw,end.cues.length])
 }
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('마지막 그림 · 두 자세, 방문 순서, 표지 경첩, 소리, 편지, 회상과 중단',results)
}
