// Offline Chrome with isolated storage. Manual frames keep the timing checks
// deterministic even on a machine using software WebGL.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../art/hunter')]}));
const build=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),...args]);
async function main(){
 build('--check');
 const files=fs.mkdtempSync(path.join(os.tmpdir(),'galbit-first-'));
 const file=path.join(files,'check.html');
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader']});
 const errors=[];
 async function open(options={}){
  const page=await browser.newPage({viewport:{width:1280,height:720},...options});
  page.on('pageerror',e=>{errors.push(e.stack?.slice(0,650));console.error(errors.at(-1))});
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,330))});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('offline request '+r.url())});
  await page.addInitScript(()=>{
    window.manualFrames=true;
    for(const k of ['expedition.v1','survey.v1','leather.1','tutorial.v1','mute','lastRun']){
     localStorage.setItem('goldmarsh.'+k,'2D preserved');
    }
  });
  await page.goto(pathToFileURL(file).href);
  const ev=(f,a)=>page.evaluate(f,a);
  assert(await ev(()=>!!window.review&&document.getElementById('boot').hidden),'renderer startup '+errors.join());
  return {page,ev,step:n=>ev(n=>review.step(n),n),key:k=>page.keyboard.press(k)}
 }
 try{
  build('--test-page',file);
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  assert(!html.includes('globalThis.review')&&!html.includes('src="art/')&&!html.includes('src="opening/'));
  const {page,ev,key,step}=await open();
  assert(await ev(()=>{
   const {c}=review,d=Districts.areas[0];
   const local=p=>Districts.index(p.x,p.y)===0;
   return [d.l,d.t,d.r,d.b].join()==='-1440,-1620,2400,540'&&
    Crossings.spans.filter(local).length===27&&Terrain.falls.filter(local).length===3&&
    c.journey.camps.filter(local).length===10&&Villagers.folks.filter(local).length===3&&
    c.hero.x===230&&c.hero.y===455&&c.journey.car.x===178&&c.journey.car.y===478&&
    !c.wallet.gold&&!c.wallet.items.length&&review.ui.mode==='ready';
  }),'original boundaries and arrival');
  await page.mouse.click(640,614);await step(.2);
  assert(await ev(()=>review.c.tale.modal.film==='prologue'));
  await key('Enter');await step(.04);
  assert(await ev(()=>!!review.c.tutorial?.first&&review.c.marks.length===1),'first lesson');
  await page.keyboard.down('w');await step(.32);await page.keyboard.up('w');
  assert(await ev(()=>review.s.travel>.6&&review.c.hero.y<455),'W toward heading');
  await key('q');await step(.3);
  assert(await ev(()=>review.s.track));
  // Stage the two stops beside the bridge. All investigation timers,
  // collisions, the rifle ray and the knife use the actual play loop.
  await ev(()=>{
   const {s,c,step}=review;
   window.walkToTestPoint=(x,y)=>{Object.assign(c.hero,{x,y});step(.12)};
   for(const a of c.quest.sites){
    walkToTestPoint(a.x,a.y);step(.22);
    if(!c.reading||a.found)throw Error('premature clue');
    step(.42);
    if(!a.found)throw Error('clue not recorded');
   }
   const a=c.marks[0];
   window.faceTestAnimal=()=>{
    const {e,game}=review;
    const p=game.animals.center(a),dx=p.x-e.position.x,dz=p.z-e.position.z;
    s.pitch=Math.atan2(p.y-e.position.y,Math.hypot(dx,dz));s.yaw=Math.atan2(dx,-dz);
    game.camera(0);game.target()
   };
   for(let k=0;k<12;k++){
    const x=a.x+76*Math.sin(k*Math.PI/6),y=a.y+76*Math.cos(k*Math.PI/6);
    if(c.collider(x/8,y/8)||Marsh.wet(x,y))continue;
    walkToTestPoint(x,y);step(.28);faceTestAnimal();
    if(c.hover===a)break
   }
   if(c.hover!==a)throw Error('3D stag ray');
  });
  await page.mouse.click(640,360,{button:'right'});await step(.55);
  const fov=await ev(()=>review.e.fov);
  await page.mouse.wheel(0,-120);await page.keyboard.down('Shift');await step(1.3);
  assert(await ev(f=>review.e.fov<f&&review.s.breath<.9&&review.c.focus>.9,fov),'focus and zoom');
  await ev(()=>{faceTestAnimal();review.draw()});
  assert(await ev(()=>review.s.hit&&review.c.hover===review.c.marks[0]));
  await page.mouse.click(640,360);await page.keyboard.up('Shift');await step(2.35);
  assert(await ev(()=>review.c.bodies[0]?.fall===1&&review.s.ammo===4),'rifle shot');
  // Approach from a different angle than the overhead edition's fixed
  // dressing spot. A held movement key must not walk us to that spot.
  const position=()=>ev(()=>[review.c.hero.x,review.c.hero.y,review.s.x,review.s.z,review.s.travel]);
  await ev(()=>{const b=review.c.bodies[0];walkToTestPoint(b.x-19.5,b.y+16.5)});
  const beside=await position();
  await page.keyboard.down('w');await key('e');
  assert(await ev(()=>{
    const {c}=review;
    return c.work?.t===0&&c.work.body===c.bodies[0]&&!c.approach&&!c.walk
  }),'dressing starts immediately at the interaction point');
  await step(3);await page.keyboard.up('w');
  assert.deepEqual(await position(),beside,'no travel during dressing with W held');
  assert(await ev(()=>review.c.work?.active?.waiting),'practice knife stop');
  const grip=()=>ev(()=>review.v.handScene.getObjectByName('Skinning knife').position.toArray());
  const knifeReady=await grip();
  await key('e');
  await step(.14);
  assert.notDeepEqual(await grip(),knifeReady,'knife reacts to a successful stroke');
  await ev(()=>{const w=review.c.work,b=w.checks[1];review.step(b.start+b.sweep*b.center-w.t)});
  await key('e');await ev(()=>review.step(10.66-review.c.work.t));
  assert(await ev(()=>review.v.handScene.getObjectByName('Leather tie').visible),'roll and tie');
  await step(1.25);
  assert(await ev(()=>review.c.tutorial.pelt?.damage===0&&review.c.meals.stock.raw===1),'perfect practice hide');
  assert.deepEqual(await position(),beside,'dressing leaves the hunter at the same position');
  await key('g');await step(1.15);await key('g');await ev(()=>review.step(Supplies.ending+.2));await key('g');await step(4.3);
  assert(await ev(()=>review.c.tutorial.roasted),'cook');
  const gesture=async(key,type)=>{
   await step(.31);
   const before=await ev(([k,type])=>{
     const {s,v}=review,group=v.handScene.getObjectByName('Provisions');
     const visible=group.children.filter(n=>n.isGroup&&n.visible);
     if(s.meal?.type!==type||!group.visible||visible.length!==1||visible[0].name!==k||
       type==='eat'&&!visible[0].userData.bite.visible)throw Error('missing gesture '+k);
     return group.position.z
   },[key,type]);
   await step(type==='eat'?.33:.22);
   assert(await ev(([k,z])=>{
     const group=review.v.handScene.getObjectByName('Provisions');
     return group.position.z>z+.08&&!group.getObjectByName(k).userData.bite?.visible
   },[key,before]),'raise and consume '+key);
   await step(1);
   assert(await ev(()=>!review.c.meals.action&&!review.s.meal&&!review.v.handScene.getObjectByName('Field hands').visible),'lower hands '+key);
  };
  await key('i');await step(.1);await key('Enter');await gesture('roast','eat');
  assert(await ev(()=>review.c.tutorial.ate),'eat');
  await ev(()=>walkToTestPoint(Supplies.river.x,Supplies.river.y));
  await key('f');await gesture('drink','drink');await key('t');await step(2.1);
  assert(await ev(()=>review.c.tutorial.filled),'river');
  await page.keyboard.down('Alt');await step(.1);
  const pt=await ev(()=>review.c.meals.wheel.points.find(p=>p.key==='water'));
  await page.mouse.move(pt.x*4/3,pt.y*4/3);await page.keyboard.up('Alt');await gesture('water','sip');
  assert(await ev(()=>!!review.c.tutorial.result),'water wheel');
  await key('Enter');await step(.2);
  assert(await ev(()=>!review.c.tutorial&&review.c.hero.x===230&&review.c.tale.guided&&review.c.wallet.items.length===0),'practice isolated');
  for(const item of ['rice','berry','char']){
   await ev(k=>{
    const m=review.c.meals;
    m.stock[k]=2;m.fullness=50;m.act('pack');m.act('item-'+k)
   },item);
   await step(.08);await key('Enter');await gesture(item,'eat');
   assert.equal(await ev(k=>review.c.meals.stock[k],item),1,'consume only one '+item)
  }
  console.log('고기 두 종류 · 주먹밥 · 산딸기 · 손으로 물 뜨기 · 수통 · 칼질과 가죽 말기');
  await ev(()=>{review.s.yaw=0});
  await page.keyboard.down('w');await step(.4);await page.keyboard.up('w');
  assert(await ev(()=>review.c.mode==='play'&&review.c.hero.y<454),'walking out of lesson');
  await page.keyboard.down('s');await step(.4);await page.keyboard.up('s');
  assert(await ev(()=>review.c.journey.near()===review.c.journey.car),'walk back to jeep');
  console.log('연습 9단계 · 걷기 · 3D 조준과 무두질 · 요리와 물');
  await key('j');await step(.1);await key('1');await step(1);
  assert(await ev(()=>review.c.journey.car.driving),'mount');
  await ev(()=>{review.s.yaw=0;review.step(1.25,{x:0,z:1,shift:false})});
  assert(await ev(()=>review.c.journey.car.y<380&&review.c.journey.car.fuel<1),'drive across south bridge');
  await key('j');await step(1);
  assert(await ev(()=>!review.c.journey.mounted),'leave');
  await ev(()=>walkToTestPoint(102,-57));await key('j');await step(.1);await key('1');await step(3.1);
  assert(await ev(()=>review.c.journey.camps[0].fire>0),'make fire');
  await key('j');await key('2');await key('4');await step(5.9);
  assert(await ev(()=>review.v.mode===2&&Fauna.period(review.c)==='night'),'sleep');
  await ev(()=>walkToTestPoint(431,238));await key('e');await step(1);
  assert(await ev(()=>review.c.book.contact?.name==='윤호'),'resident');
  await key('e');await step(.1);
  assert(await ev(()=>Requests.job(review.c)?.name==='첫 물살'),'accept');
  await key('m');await step(.15);assert(await ev(()=>review.c.atlas.opened));
  await key('m');await key('n');await step(.15);assert(await ev(()=>review.c.book.opened));
  await key('n');await key('l');await step(.15);assert(await ev(()=>review.c.book.tab===4));
  await key('l');await step(.15);await key('p');await step(.15);
  assert(await ev(()=>review.c.paused&&review.ui.mode==='menu'),'pause');
  const seed=await ev(()=>review.c.runSeed);
  await page.reload();await key('Enter');await step(.2);
  assert(await ev(n=>{
   const {c}=review;
   return n===c.runSeed&&Requests.job(c)?.name==='첫 물살'&&!c.paused&&!c.tutorial&&c.journey.camps[0].built&&
    Object.keys(localStorage).filter(k=>k.startsWith('goldmarsh.')).every(k=>localStorage.getItem(k)==='2D preserved')&&
    localStorage.getItem('fp.goldmarsh.expedition.v1')&&!!localStorage.getItem('fp.goldmarsh.survey.v1')
  },seed),'save isolation and resume');
  await ev(()=>{
   const {s,c,step}=review;
   c.frontier.permit=1;Object.assign(c.hero,{x:-1439.9,y:65});s.yaw=-Math.PI/2;
   step(.4,{x:0,z:1,shift:false});
   if(c.hero.x< -1440||!c.alert.includes('통행 허가'))throw Error('next district access')
  });
  console.log('지프 · 다리 · 쉼터 · 시간대 · 의뢰와 이야기 수첩 · 저장 격리 · 경계');
  await page.close();
  const pc=await open();
  const mouseLock=on=>pc.page.waitForFunction(expected=>
   (document.pointerLockElement===document.querySelector('#field'))===expected,on,{timeout:4000});
  const view=()=>pc.ev(()=>[review.s.yaw,review.s.pitch]);
  await pc.page.mouse.click(640,614);await mouseLock(true);
  await pc.step(35); // Allow the prologue to end without a second gesture.
  assert(await pc.ev(()=>review.ui.playing&&!!review.c.tutorial));
  await mouseLock(true);
  const initial=await view();
  await pc.page.mouse.move(750,537,{steps:3});
  const turned=await view();
  assert(turned[0]>initial[0]&&turned[1]>initial[1],'button-free mouse look after prologue');
  await pc.key('k');await pc.key('m');await mouseLock(false);
  const reading=await view();
  await pc.page.mouse.move(455,530);
  assert.deepEqual(await view(),reading,'no camera movement on map');
  await pc.key('m');await mouseLock(true);
  await pc.page.mouse.move(550,530,{steps:3});
  assert.notEqual((await view())[0],reading[0],'button-free mouse look after map');
  // Chrome may release pointer lock on Escape. Check both edges of one
  // physical press, then verify the lock survives the following frame.
  const escapeToField=async label=>{
   const playing=()=>pc.ev(()=>review.ui.mode==='play'&&review.ui.playing&&!review.c.paused&&document.querySelector('#panels').hidden);
   await pc.page.keyboard.down('Escape');
   await pc.step(.05);
   assert(await playing(),label+' Escape closes without opening the pause menu');
   await pc.page.keyboard.up('Escape');await mouseLock(true);
   await pc.step(.1);
   assert(await playing(),label+' stays in play after keyup');
   assert(await pc.ev(()=>document.pointerLockElement===document.querySelector('#field')),label+' restores mouse capture')
  };
  for(const k of ['i','n','m','l','j']){
   await pc.key(k);await pc.step(.08);await mouseLock(false);
   assert(await pc.ev(k=>{
    const {c,ui}=review;
    return ui.mode==='panel'&&!!({i:c.meals.pack,n:c.book.opened&&c.book.tab===0,m:c.atlas.opened,
      l:c.book.opened&&c.book.tab===4,j:c.journey.panel===c.journey.car})[k]
   },k),k+' opens its own panel');
   await escapeToField(k)
  }
  await pc.key('Escape');await mouseLock(false);await pc.step(.08);
  assert(await pc.ev(()=>review.ui.mode==='menu'&&review.c.paused),'Escape in the field pauses');
  await escapeToField('pause menu');
  console.log('I · N · M · L · J 닫기와 마우스 고정 복구 · Esc 일시정지와 재개');
  await pc.key('p');await mouseLock(false);
  await pc.ev(()=>{document.querySelector('#field').requestPointerLock=undefined});
  await pc.key('Enter');await mouseLock(false);
  const unlocked=await view();
  await pc.page.mouse.move(690,467,{steps:3});
  assert.notDeepEqual(await view(),unlocked,'button-free mouse look without pointer lock support');
  const measured=await pc.ev(()=>{
    const {c,s,game}=review,p=c.hero;
    const sample=({run=false,hide=false,track=false,scope=false,focus=false,water=false,diagonal=false})=>{
      let x=230,y=455;
      if(water){
        for(y=410;y>370;y--)if(Marsh.wet(x,y)&&Marsh.wet(x,y-6)&&!c.collider(x/8,y/8)&&!c.collider(x/8,(y-6)/8))break;
        if(y===370)throw Error('missing shallow water')
      }
      Object.assign(p,{x,y,stamina:1,exhausted:false,stride:0});
      Object.assign(c,{tracking:track,lens:scope?{}:null,focus:focus?1:0});
      Object.assign(s,{x:x/8,z:y/8,yaw:0,crouch:hide,aim:scope?1:0,aiming:scope,focus:c.focus});
      for(let i=0;i<15;i++)game.update(1/60,{x:diagonal?1:0,z:1,shift:run||focus},true);
      const metres=Math.hypot(p.x-x,p.y-y)/8;
      if(!water&&!scope&&Math.abs(s.stride-metres*Math.PI/(run?1.18:hide||track?.72:.89))>.001)throw Error('stride');
      if(run&&Math.abs(p.stamina-(1-.106/4))>.0001)throw Error('sprint stamina');
      return +(metres*4).toFixed(4)
    };
    return [sample({}),sample({run:true}),sample({hide:true}),sample({track:true}),
      sample({hide:true,track:true}),sample({diagonal:true}),sample({water:true}),
      sample({scope:true}),sample({scope:true,focus:true})];
  });
  assert.deepEqual(measured,[2.92,5.43,1.46,1.46,1.46,2.92,1.9564,1.15,.368]);
  console.log('마우스 시점 · 프롤로그 자동 종료 · 지도 복귀 · 포인터 고정 미지원 · 속도(m/s)',measured);
  await pc.page.close();
  const mobile=await open({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const tap=async(x,y)=>{
   const [u,v]=await mobile.ev(([x,y])=>{
     const r=document.querySelector('#field').getBoundingClientRect();return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await mobile.page.touchscreen.tap(u,v);await mobile.step(.16)
  };
  await tap(480,460);await mobile.key('Enter');await mobile.step(.16);await tap(889,117);
  await tap(225,392);
  assert(await mobile.ev(()=>review.ui.touch&&review.s.track&&!review.c.tutorial),'touch tracking');
  await tap(841,47);assert(await mobile.ev(()=>review.c.atlas.opened),'touch map');
  await mobile.page.close();
  const quests=await open();
  const report=await require('./quest-check.cjs')(quests.page);
  assert.equal(report.regionalClues,22);
  assert.equal(report.localGold,1176);
  assert.deepEqual(errors,[]);
  console.log('1인칭 황금 습지 통과');
 }finally{
  await browser.close();fs.rmSync(files,{recursive:true,force:true})
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
