// Run the actual demo simulation, controls, renderer and persistence in a
// disposable Chrome profile. Only the test build exposes the manual clock.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../first-person')]}));
const {assemble,url}=require('./build.cjs');

function isolate(){
  window.manualFrames=true;
  let lock=null;
  const changed=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);
  Object.defineProperty(document,'pointerLockElement',{get:()=>lock});
  Element.prototype.requestPointerLock=async function(){lock=this;changed()};
  document.exitPointerLock=()=>{lock=null;changed()};
  // Keep the OS clipboard and share sheet untouched.
  Object.defineProperty(navigator,'share',{value:undefined});
  Object.defineProperty(navigator,'clipboard',{value:{async writeText(t){window.copied=t}}});
  const start=AudioBufferSourceNode.prototype.start;
  window.roars=[];
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer;
    if(b?.sampleRate===20000&&b.length===22080&&b.getChannelData(0).some(a=>Math.abs(a)>.001)){
      roars.push([this.context.state,document.getElementById('demo-ending').open])
    }
    return start.apply(this,args)
  };

  // Use synthetic sentinels only. Record reads as well as overwrites.
  const legacy=['fp.view.v1'];
  for(const prefix of ['goldmarsh.','fp.goldmarsh.']){
    for(const key of ['leather.1','expedition.v1','survey.v1','tutorial.v1','mute','best','lastRun'])legacy.push(prefix+key);
  }
  for(const key of legacy)if(localStorage.getItem(key)===null)localStorage.setItem(key,'protected');
  const bad=[],get=Storage.prototype.getItem;
  for(const op of ['getItem','setItem','removeItem','clear']){
    const original=Storage.prototype[op];
    Storage.prototype[op]=function(key,...args){
      if(this===localStorage&&!String(key).startsWith('demo.'))bad.push(op+' '+key);
      return original.call(this,key,...args)
    }
  }
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name,...args){
    if(name!=='demo.goldenMarsh.photos')bad.push('database '+name);
    return open.call(this,name,...args)
  };
  window.check=(ok,reason)=>{if(!ok)throw Error(reason)};
  window.checkStorage=()=>{
    check(!bad.length,'본편 저장 키 접근 '+bad);
    check(legacy.every(k=>get.call(localStorage,k)==='protected'),'본편 저장 키 변경')
  };
  window.place=(o,dx=0,dy=0)=>Object.assign(review.c.hero,{x:o.x+dx,y:o.y+dy});
  window.key=code=>review.core.key(code);
  window.use=()=>key('KeyE');
  window.tick=n=>{for(let i=0;i<n;i++)review.core.update(1/60)};
  window.locked=()=>{
    const {c}=review;
    check(c.frontier.permit===0&&c.tale.q.chapter===0,'외부 지역 또는 다음 장 해금');
    check(Districts.index(c.hero.x,c.hero.y)===0,'황금 습지 이탈');
    check(Districts.open(c,0)&&Districts.areas.length===8,'황금 습지 통행');
    for(const a of Districts.areas.slice(1)){
      check(!Districts.open(c,a.id)&&!Districts.allowed(c,a.x,a.y),'통행 허용 '+a.name);
      const note=Districts.boundary(c,a.x,a.y);
      check(note&&!/전설 사냥|[0-9]장 또는/.test(note),'잘못된 개방 안내 '+a.name);
      check(!c.waypost.describe({...a,point:true}),'지도 길 표시 '+a.name)
    }
    check(!Contracts.jobs.some(q=>q.zone&&Requests.available(c,q)),'다른 지역 의뢰 수락 가능');
    check(!Requests.pin(c)?.zone&&!Requests.job(c)?.zone,'다른 지역으로 안내')
  }
}

function chapter(){
  const {c,core,step}=review;
  TrailPlan.newSeed=()=>917;
  review.start(true);
  check(c.tale.modal?.film==='prologue','프롤로그');
  key('Enter');
  check(c.tutorial?.first&&c.tutorial.memory,'첫 연습');
  core.leaveLesson();tick(2);
  core.startLesson();
  check(c.tutorial?.buddy,'도윤과 연습');
  core.leaveLesson();tick(2);
  const t=c.tale,f=c.frontier,{wood,bandage}=f.supply,vouchers=f.vouchers;
  check(t.guided&&!t.q.demoComplete,'새 탐험');
  for(const id of ['reed','meal','pages','first','silt','overlay','crossingWord']){
    locked();
    check(t.current.id===id,'진행 순서 '+id);
    if(id==='first'||id==='silt'){
      const area=t.lead();
      check(area.search,'수색 구역 '+id);
      place(area);tick(72);
      check(t.q.traces.includes(id),'발자국 조사 '+id)
    }
    place(t.mark(),8,7);use();
    check(t.modal?.node?.id===id,'상호작용 '+id);
    if(id==='first'||id==='overlay'){
      if(id==='overlay')use();
      key('Digit1');check(t.modal.wrong,'오답 처리 '+id);
      key('Digit2');check(t.modal.solved,'다시 대조 '+id)
    }
    check(!t.q.demoComplete&&f.vouchers===vouchers,'수진에게 보고하기 전 보상');
    for(let i=0;i<10&&t.modal?.node;i++)use();
    check(t.q.read.includes(id),'미완료 '+id)
  }
  check(t.q.demoComplete&&t.q.relics.includes('기름종이 수첩'),'1장 완료');
  check(f.supply.wood===wood+2&&f.supply.bandage===bandage+1&&f.vouchers===vouchers+1,'1장 보상');
  locked();
  step(.05);
  checkStorage();
  return [c.runSeed,f.supply.wood,f.supply.bandage,f.vouchers]
}

function freely(expected){
  const {c,game,step}=review,f=c.frontier;
  step(.12);game.act('KeyY');step(.08);
  check(!c.paused&&!c.tale.guided&&!c.tale.modal&&c.mode==='play'&&c.tale.q.demoComplete,'엔딩 뒤 자유 탐험');
  check([c.runSeed,f.supply.wood,f.supply.bandage,f.vouchers].join()===expected.join(),'중복 보상 또는 진행 손실');
  check(!c.tale.current||c.tale.current.region===0,'2장 목표');
  locked();checkStorage()
}

function books(){
  const {c,core}=review,words=[];
  const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText;
  proto.fillText=function(text,...args){words.push(String(text));return draw.call(this,text,...args)};
  try{
    key('KeyL');core.render();
    check(c.book.opened&&c.book.tab===4,'수첩 열기');
    key('ArrowDown');core.render();
    check(c.book.index===0,'잠긴 장 선택');
    key('Escape');
    key('KeyN');key('ArrowRight');core.render();
    check(c.book.opened&&c.book.zone===0,'외부 권역 의뢰');
    key('Escape');
    key('KeyM');core.render();
    check(c.atlas.opened,'지도 열기');key('KeyM');
    const stale=words.filter(t=>/복만|2장 시작|반달귀를 잡았|통행 허가를 받/.test(t));
    check(!stale.length,'잘못된 목표 '+stale);
    check(!c.book.opened&&!c.atlas.opened&&!c.paused,'수첩과 지도 닫기')
  }finally{proto.fillText=draw}
  const first=Contracts.jobs[0];
  place(Villagers.spot(first),0,11);use();use();
  check(Requests.ongoing(c,first),'엔딩 뒤 주민 의뢰 수락')
}

function gear(){
  const {c,s,game,step}=review;
  const input=document.getElementById('look-sensitivity');
  input.value=115;input.dispatchEvent(new Event('input'));input.dispatchEvent(new Event('change'));
  place(c.trader,0,20);game.reset();s.yaw=0;step(.14);game.act('KeyE');
  check(Armory.counter(c),'태수 상점');
  const prices=[7200,18600,38400];
  // A chapter voucher pays for the first fitting, then the regular rates apply.
  let remaining=c.wallet.gold=prices.reduce((a,b)=>a+b,1870);
  for(const [i,price] of prices.entries()){
    check(Armory.guns[i+1].price===price,'소총 가격');
    Armory.select(c,i+1);
    remaining-=price;
    check(Armory.current(c)===i+1&&c.wallet.gold===remaining,'구매와 장착')
  }
  for(const id of ['optic','rifle']){
    const part=Gear.all.find(g=>g.id===id);
    for(let level=1;level<=4;level++){
      Gear.fit(c,part);
      check(Gear.rank(c,id)===level,'소총 개조 '+id+' '+level)
    }
  }
  check(!c.frontier.vouchers&&c.wallet.gold===0,'개량권과 골드');
  check(JSON.parse(localStorage.getItem('demo.goldmarsh.leather.1')).gold===0,'지갑 저장');
  check(localStorage.getItem('demo.goldmarsh.survey.v1'),'지도 저장');
  checkStorage()
}

function crossings(){
  const {game,c,s,core}=review,j=c.journey;
  // Cover all seven neighbours, including the three north of the marsh.
  const border=[[-1439.9,65,-1],[-1439.9,-902,-1],[-988,-1619.9,0],[42,-1619.9,0],
    [1660,-1619.9,0],[2399.9,-920,1],[2399.9,37,1]];
  for(const [x,y,turn] of border)for(const jump of [false,true]){
    core.clearInput();place({x,y});game.reset();s.yaw=turn*Math.PI/2;
    if(jump){game.act('Space');check(c.airborne,'점프 시작')}
    for(let i=0;i<62;i++){
      game.update(1/60,{x:0,z:1,shift:true},true);
      check(Districts.index(c.hero.x,c.hero.y)===0,'경계 통과 '+[x,y,jump,i])
    }
  }
  game.update(1/60,{x:0,z:0,shift:false},true);
  locked();
  const rescued=c.frontier.rescues;
  c.frontier.health=0;tick(250);
  check(c.home&&!c.peril.revive&&c.frontier.rescues===rescued+1,'구조 복귀');
  for(const o of j.camps)Object.assign(o,{built:true,level:4});
  const hubs=Outposts.hubs(c,c.camp);
  check(hubs.length===10&&hubs.every(o=>Districts.allowed(c,o.x,o.y)),'빠른 이동 후보');
  j.open(c.camp);j.choice(j.buttons().findIndex(o=>o.id==='trip'));
  const destination=j.buttons()[0]?.destination;
  check(destination===hubs[0],'이동 메뉴');
  j.choice(0);tick(370);
  check(!j.busy&&Ecology.dist(c.hero,destination)<29,'습지 안에서 빠른 이동');
  tick(2);core.returnHome();
  check(c.returning,'본부 복귀 시작');
  for(let i=0;i<2500&&c.returning;i++){
    tick(1);check(Districts.index(c.hero.x,c.hero.y)===0,'복귀 경로 이탈')
  }
  check(c.home&&!c.returning,'본부 도착');locked()
}

function camp(){
  const {c,s,game}=review;
  const j=c.journey;
  j.open(c.camp);j.choice(j.buttons().findIndex(b=>b.id==='time'));j.choice(3);tick(540);
  check(c.cold&&c.phase>c.dayLength&&!j.busy&&c.weather.name,'본부에서 밤까지 휴식');
  place({x:230,y:455});game.reset();Object.assign(s,{yaw:0,pitch:-.12,spent:24});
  Object.assign(c.meals.stock,{raw:1,roast:0});c.meals.fullness=35;
  game.act('KeyG');tick(70);key('KeyG');tick(300);key('KeyG');tick(80);
  check(c.meals.cook?.outcome==='roast'&&c.meals.stock.roast===1,'고기 굽기');
  key('KeyE');tick(290);
  check(!c.meals.cook&&!c.meals.action&&c.meals.fullness>35,'구운 고기 먹기');locked()
}

// As in the upstream quest regression, stage walking distance, aim and
// weather windows. Let the simulation create, resolve and pay every job.
function hunting(){
  const {c,core,s}=review;
  TrailPlan.newSeed=()=>917;
  core.restart();key('Enter');tick(2);
  const f=c.frontier,base=c.wallet.gold,jobs=Contracts.jobs.filter(q=>q.zone===0);
  check(!c.tale.q.demoComplete&&jobs.length===10&&jobs[9].legend,'스토리와 별개인 전설 경로');
  c.tale.guide(false);locked();
  let clues=0;
  function inspect(b){
    check(b&&Districts.index(b.x,b.y)===0,'습지 단서');
    place(b);check(Trails.select(c,b),'단서 선택');
    Trails.step(c,.5);Trails.step(c,.11);
    check(c.track===b,'단서 판독');clues++
  }
  function listen(a){
    c.reward=null;c.tale.guide(false);
    place(Requests.ongoing(c)?.home||c.quest.habitat);c.hero.moving=false;
    TrailGuide.step(c,.02);
    check(a.awaitCall&&c.trailEar.prompt(),'귀 기울이기 '+a.id);
    c.trailEar.begin();TrailGuide.step(c,.59);TrailGuide.step(c,.68);
    for(let i=0;i<12&&c.trailGuide.ear?.turn;i++){
      s.yaw+=.54*c.trailGuide.ear.turn;TrailGuide.step(c,.12)
    }
    check(!a.awaitCall&&c.marks.includes(a)&&c.trailGuide.ear?.heard,'개체 출현 '+a.id)
  }
  function hunt(a){
    place(a,a.x<0?68:-68);
    check(core.bandFor(a).chance===1&&!Quests.locked(c,a)&&!Requests.locked(c,a),'사격 잠김 '+a.id);
    for(let i=0;a.alive&&i<5;i++){core.shoot(a,core.bandFor(a));tick(85)}
    const body=c.bodies.find(b=>b.uid===a.uid);
    check(!a.alive&&body?.fall===1,'사냥 '+a.id);return body
  }
  function visit(q){
    place(Villagers.spot(q),0,11);
    if(c.tracking)key('KeyQ');
    use();check(c.book.contact===Villagers.spot(q)&&c.book.row===q.i,'주민 대화 '+q.name);use()
  }
  for(const q of jobs){
    check(Requests.trust(c,0)===q.i&&Requests.available(c,jobs[9])===(q.i>=5),'전설 조건 '+q.name);
    visit(q);
    const ticket=Requests.ongoing(c,q);
    check(ticket&&!Requests.claim(c,q),'의뢰 수락 '+q.name);
    if(q.type==='food'){
      for(let i=0;i<100&&!Requests.ready(c);i++)c.meals.harvest()
    }else{
      const a=c.roaming.animal(ticket.target);
      check(a?.alive&&Requests.locked(c,a),'의뢰 대상 '+q.name);
      c.phase=c.dayLength*({day:.4,dawn:.075,dusk:.86,night:1.08,any:.3})[q.hour];
      for(const pt of ticket.sites){
        inspect(Requests.near(c,pt.x,pt.y,2));check(pt.found,'의뢰 단서 '+q.name)
      }
      if(q.hunt){
        listen(a);
        const body=hunt(a);
        if(q.type==='pelt'){
          place(body,-14,1);tick(3);use();tick(5);
          check(c.work?.body===body,'무두질 시작');
          for(let i=0;c.work&&i<720;i++){
            const bar=c.work.active;
            if(bar&&bar.pos>=bar.center)use();
            tick(1)
          }
          check(!c.work&&ticket.hide?.uid===a.uid,'가죽 획득')
        }
      }else if(q.type==='watch'){
        listen(a);place(a,-74);c.lens={};c.hover=a;
        Requests.watch(c,1.95);check(!Requests.ready(c),'관찰 시간');
        Requests.watch(c,.06);c.hover=c.lens=null;Requests.watch(c,.01)
      }
    }
    check(Requests.ready(c),'보고 준비 '+q.name);
    const gold=c.wallet.gold;
    visit(q);
    check(c.book.receipt===q&&Requests.complete(c,q)&&!Requests.claim(c,q)&&c.wallet.gold===gold+q.gold,'지급 '+q.name);
    key('KeyN');locked()
  }
  check(c.wallet.gold-base===1176&&clues===22&&f.log.length===10,'의뢰 정산');
  const names=['별등이','은갈기','달꼬리'];
  for(const [i,name] of names.entries()){
    const q=c.quest,a=c.roaming.animal(q.targetId),gold=c.wallet.gold;
    check(q.name===name&&Quests.locked(c,a),'지정 개체 '+name);
    for(const pt of q.sites)inspect(pt.evidence);
    listen(a);hunt(a);place(c.camp,0,9);tick(3);
    check(q.done&&c.fieldDone,'본부 정산 '+name);
    key('Enter');
    check(c.wallet.gold===gold+[80,140,220][i]&&c.mode===(i===2?'win':'next'),'사냥 보상 '+name);
    locked();key('Enter');tick(2)
  }
  if(c.book.opened)key('Escape');
  check(c.mode==='play'&&c.frontier.settled&&c.frontier.cleared.length===10&&clues===34,'지정 사냥 이후 자유 탐험');
  locked();checkStorage()
}

async function main(){
  const {html}=await assemble({test:true});
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hunter-demo-')),file=path.join(dir,'demo.html');
  const errors=[];
  let browser;
  try{
    fs.writeFileSync(file,html);
    browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome',
      args:['--enable-webgl','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-compositing']});
    const page=await browser.newPage({viewport:{width:960,height:540}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350))});
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('외부 요청 '+r.url())});
    await page.addInitScript(isolate);
    await page.goto(pathToFileURL(file).href);
    const ev=(fn,arg)=>page.evaluate(fn,arg);
    assert(await ev(()=>!!window.review&&document.getElementById('boot').hidden),errors.join());
    const expected=await ev(chapter);
    const ending=page.locator('#demo-ending');
    await ending.waitFor({state:'visible',timeout:5000});
    for(const line of ['도윤을 죽인 놈이 돌아왔다.','이번에는… 내가 쫓아갈 차례다.','여울강 하류에서 이야기가 계속됩니다.']){
      assert((await ending.textContent()).includes(line),line)
    }
    const shot=name=>page.screenshot({path:path.join(os.tmpdir(),'galbit-demo-'+name+'.png')});
    if(process.argv.includes('--screens')){
      await page.locator('#demo-card').waitFor();
      await page.waitForTimeout(1200);
      await shot('end');
      await page.setViewportSize({width:844,height:390});
      await shot('end-mobile');
      await page.setViewportSize({width:960,height:540})
    }
    await page.locator('#demo-share').click({timeout:22000});
    assert.deepEqual(await ev(()=>roars),[['running',true]],'엔딩 범 울음');
    assert.equal(await ev(()=>copied),url);
    await page.locator('#demo-write').click();
    await page.locator('#demo-note').fill('테스트 후기');
    await page.locator('#demo-copy').click();
    assert.equal(await ev(()=>copied),'테스트 후기\n\n'+await page.title()+'\n'+url);
    await page.locator('#demo-back').click();
    await page.locator('#demo-continue').click();
    await ev(freely,expected);
    if(process.argv.includes('--screens'))await shot('free');
    await ev(books);
    console.log('프롤로그, 도윤과 연습, 1장 7단계, 보상, 엔딩과 범 울음, 링크·후기 복사, 자유 탐험 통과');
    await ev(()=>{review.game.act('KeyK');review.step(.36)});
    await page.waitForFunction(()=>review.game.photos.load().ready);
    await ev(()=>{review.game.act('fire');review.step(.04)});
    await page.waitForFunction(()=>!review.game.photos.load().saving);
    await ev(()=>{review.game.act('KeyK');review.step(.2)});
    await ev(gear);
    expected[3]=0; // Spent the single chapter voucher at the counter.
    await page.reload();
    await page.keyboard.press('Enter');
    await ev(freely,expected);
    await page.waitForFunction(()=>review.game.photos.load().ready);
    await ev(()=>{
      const {c,game,ui}=review;
      const photos=game.photos.load().frames;
      check(Requests.job(c)?.name==='첫 물살','엔딩 뒤 주민 의뢰 재개');
      check(photos.length===1&&photos[0].photo.place==='황금 습지'&&!photos[0].unsaved,'사진 재개');
      check(Armory.current(c)===3&&Gear.rank(c,'optic')===4&&Gear.rank(c,'rifle')===4&&ui.sens===115,'장비 및 감도 재개');
      checkStorage()
    });
    console.log('저장과 이어하기, 소총 3종 구매·개조, 사진, 설정, 지도와 지갑 분리 통과');
    await ev(crossings);
    await ev(camp);
    console.log('일곱 경계 도보·점프, 지도, 빠른 이동, 구조와 본부 복귀, 밤까지 휴식과 요리 통과');
    await ev(hunting);
    console.log('습지 의뢰 10건·단서 22개·1,176 G, 전설 후 잠금, 별등이·은갈기·달꼬리 및 정산 후 자유 탐험 통과');
    await ev(()=>{
      const {c}=review;
      Expedition.save(c);c.awaitDeparture=true;
      const key='demo.goldmarsh.expedition.v1',p=JSON.parse(localStorage.getItem(key));
      const a=Districts.areas[1];
      Object.assign(p.hero,{x:a.x,y:a.y});p.frontier.permit=7;
      p.frontier.story.chapter=1;p.frontier.waypost={x:a.x,y:a.y,label:a.name};
      localStorage.setItem(key,JSON.stringify(p))
    });
    await page.reload();await page.keyboard.press('Enter');
    await ev(()=>{
      const {c,step}=review;
      step(.08);locked();checkStorage();
      check(!c.waypost.place()&&c.frontier.cleared.length===10&&c.frontier.settled,'잠긴 지역 저장 복구')
    });
    console.log('잠긴 지역의 좌표·허가·장·지도 표시가 들어간 데모 저장 복구 통과');
    assert.deepEqual(errors,[])
  }finally{
    await browser?.close();fs.rmSync(file,{force:true});fs.rmdirSync(dir)
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
