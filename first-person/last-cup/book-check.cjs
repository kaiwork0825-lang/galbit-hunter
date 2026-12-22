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
 // A memory should show what the hunter had in hand at the time,
 // including when the second feather is collected after returning home.
 const branches=[];
 for(const [count,portrait,hold] of [[2,false,false],[1,false,false],[1,true,false],[2,false,true]]){
    await ev(([count,wave])=>{
      review.begin();
      const q=review.c.tale.q;
      q.answers.ledge=1;q.portraitWave=wave;q.returnedQuill=count===2
    },[count,portrait]);
    const inspect=dt=>ev(dt=>{
       const {v,c,e,step}=review;
       step(dt);
       const k=v.scene.getObjectByName('마지막 수첩');
       const edge=k?.getObjectByName('구름재에서 받은 깃');
       const hands=k?.children.filter(a=>a.name==='마지막 인사')||[],hand=hands[0];
       const now=k?.getObjectByName('손을 드는 오른손');
       const pins=['연두','붉은'].map(color=>edge?.getObjectByName(color+' 실을 감은 깃'));
       const tips=pins.filter(n=>n?.visible).map(n=>{
         const top=n.getObjectByName('흰 날개깃'),p=e.position.clone().set(0,.02,.149);
         return top.localToWorld(p).project(e).toArray()
       });
       return {tips,number:hands.length,wave:!!hand?.visible,choice:c.tale.modal?.lastLook?.choice,
         stored:c.tale.q.finalQuills,hand:now?.getWorldPosition(e.position.clone()).project(e).toArray(),
         folded:k?.getObjectByName('안으로 접히는 깃 덮개')?.rotation.y,
         fingers:now?.children.filter(k=>k.name==='손가락 첫 마디').map(k=>k.rotation.z),
         gl:v.gpu.getContext().getError()}
    },dt);
    await key('e');const initial=await inspect(13.218),wave=count===2||portrait;
    assert.equal(initial.tips.length,count);assert(!initial.stored&&!initial.wave);
    assert(initial.tips.every(([u,v])=>Math.abs(u)<.996&&Math.abs(v)<.94),JSON.stringify(initial));
    if(hold)await tap(22);else await key('e');
    const one=await inspect(2.794),two=await inspect(.571);
    assert.equal(two.choice,hold?'hold':'show');
    assert.equal(one.wave,wave&&!hold);assert.equal(two.wave,one.wave);
    assert.equal(two.number,Number(wave));
    assert(!two.gl&&!two.stored);
    if(one.wave){
       assert.equal(two.fingers.length,4);assert(two.fingers[0]>two.fingers[3]);
       assert(Math.abs(one.hand[0])<.894&&Math.abs(one.hand[1])<.728);
       assert(Math.hypot(...two.hand.map((v,i)=>v-one.hand[i]))>.003);
       const before=await ev(()=>review.v.scene.getObjectByName('마지막 수첩').children.length);
       const after=await ev(()=>{
          const {v,draw}=review;for(let i=0;i<3;i++)draw(true);
          return v.scene.getObjectByName('마지막 수첩').children.length
       });
       assert.equal(after,before)
    }
    if(hold)assert(two.folded<-2.84);
    const end=await frame(hold?1.962:3.927);
    assert.equal(end.recorded,hold?'hold':'show');
    await key('Enter');const home=await frame(.209);
    assert(home.closed&&!home.gl&&!home.ref);
    const preserved=await ev(()=>{
       const {c}=review,q=c.tale.q;
       q.returnedQuill=true;
       delete q.portraitWave;
       Expedition.save(c);
       const stored=Expedition.read().frontier.story;
       c.frontier.story=stored;
       c.tale=Tale.create(c,c.tale.events,false);c.tale.preview('ending');
       return [stored.finalQuills,stored.answers.ledge,c.letters.pageFor(stored,7).join(' '),stored.bookWave]
    });
    assert.equal(preserved[3],wave&&!hold);
    assert.equal(preserved[0],count);assert.equal(preserved[1],1);
    if(hold)assert(preserved[2].includes('붉은 깃'));
    if(one.wave)assert(preserved[2].includes('흔들'));
    const playback=await inspect(10.348);
    assert.equal(playback.tips.length,count);
    assert.equal(playback.wave,one.wave);
    await key('Escape');const back=await frame(.337);
    assert(back.reward===home.reward&&!back.gl&&!back.ref);
    branches.push([count,portrait,hold,playback.wave])
 }
 console.log('마지막 두 장 · 그날의 깃 수, 손인사와 가슴에 안기, 재방문 뒤의 회상',branches);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('마지막 그림 · 두 자세, 방문 순서, 표지 경첩, 소리, 편지, 회상과 중단',results)
}
