(() => {
  'use strict';
  const canvas=document.getElementById('game'), main=canvas.getContext('2d',{alpha:false});
  const field=Object.assign(document.createElement('canvas'),{width:480,height:270});
  const g=field.getContext('2d',{willReadFrequently:true});
  const {at:hunterLayer,blit}=Hunter.layer(g);
  main.imageSmoothingEnabled=g.imageSmoothingEnabled=false;
  const {hypot,abs,min,max,sin,cos,round:R,ceil,floor:F,random}=Math;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const rand=(a,b)=>a+(b-a)*random();
  const pick=a=>a[F(random()*a.length)];
  const dist=(a,b)=>hypot(b.x-a.x,b.y-a.y);
  const stick={x:0,y:0,id:null,dx:0,dy:0,run:false};
  const pointer={x:286,y:128,sx:286,sy:128,inside:true,touch:matchMedia('(pointer:coarse)').matches};
  const keys=new Set();
  const sound=MarshAudio;
  const {west:X,north:Y,east:W,south:H}=Land;
  const VW=480,VH=270;
  const cam={x:0,y:0,rawX:0,rawY:0},camp={x:265,y:221};
  const fx=(key,x=cam.x+240,soft=false)=>sound.play(key,clamp((x-cam.x-240)/300,-1,1),soft);
  const storage={
    get(key){try{return Number(localStorage.getItem('goldmarsh.'+key))||0}catch{return 0}},
    set(key,v){try{localStorage.setItem('goldmarsh.'+key,String(v))}catch{}}
  };
  const species={
    fox:{name:'여우',points:190,center:8,notice:18,space:3.6,speed:68},
    deer:{name:'사슴',points:150,center:14,notice:17,space:4,speed:57},
    rabbit:{name:'토끼',points:100,center:6,notice:13,space:3,speed:66},
    boar:{name:'멧돼지',points:120,center:9,notice:15,space:3.5,speed:44},
    crane:{name:'두루미',points:180,center:14,notice:19,space:4,speed:55}
  };
  for(const [kind,meta] of Object.entries(Fauna.species))species[kind]={...meta,...species[kind]};
  const range=150;
  const bands=[
    {chance:0,label:'사정거리 밖',color:'#ff5549'},
    {chance:.5,label:'50%',color:'#ffdc36'},
    {chance:1,label:'100%',color:'#54f48e'}
  ];
  const bandFor=a=>{
    if(!Districts.allowed(scene,a.x,a.y))return bands[0];
    const d=dist(hero,a);
    return bands[d>scene.range?0:d<=103+30*smooth(scene.focus)+.72*(scene.range-range)?2:1];
  };
  const scene={pointer,stick,species,range,cam,camp,best:storage.get('best'),muted:!!storage.get('mute'),paused:false,mode:'ready',phase:0,now:0,labels:[],alert:'',hintTime:0};
  Object.assign(scene,{keys,tutorial:null,tutorialDue:!storage.get('tutorial.v1')});
  sound.mute(scene.muted);
  let hero, animals, particles, missiles, rings, roaming, sparks, walkTo, inputClock=0, stageAge=0, freeze=0, groundHeld=false;
  let ui, ctrlTap=0, stealthLock=false, silence=0;
  const atlas=scene.atlas=Atlas.create(scene);
  scene.onDiscover=c=>{hint(c.name+" 발견  ·  지도에 기록했습니다.",3.2);fx("page",c.x)};
  const pelts=Pelts.create(scene,fx,report,hint);
  const makeJourney=()=>Journey.create(scene,{fx,hint,report,pelts,trade:()=>shop(true),
    enter(){clearInput();begin();hero.moving=false;ui.sync()},
    resume(){clearInput();ui.sync()},
    dawn(trip,o){
      stageAge=scene.phase=trip.to*scene.dayLength;
      scene.evening=trip.to>=.8;scene.cold=trip.to>=1;
      Object.assign(hero,{x:o.x-2,y:o.y+3,stamina:1,exhausted:false,recovery:0});
      scene.warmth=1;scene.hurt=0;scene.sun=Daylight.path(trip.to);
      scene.threat=null;scene.peril.status=0;scene.peril.flash=0;
      const meals=scene.meals;
      meals.fullness=max(0,meals.fullness-trip.elapsed*.018);
      meals.hydration=max(0,meals.hydration-trip.elapsed*.021);
      if(!trip.destination){
        scene.frontier.health=min(100,scene.frontier.health+45);
        scene.frontier.injury=scene.frontier.bleed=0;
      }
      cam.x=cam.rawX=R(clamp(hero.x-240,X,W-VW));
      cam.y=cam.rawY=R(clamp(hero.y-hero.viewY,Y,H-VH));
      scene.region=Land.location(o.x,o.y);scene.placeTime=4.2;
      scene.track=scene.trace=scene.compared=null;scene.labels=[];scene.pointer.inside=false;
      Weather.reset(scene);scene.roaming.pass(trip.elapsed,true);scene.tale.cat?.pass(trip.elapsed);ui.sync();
    }
  });
  let journey=scene.journey=makeJourney(),car=journey.car,expedition;
  const held=(k)=>keys.has(k+'Left')||keys.has(k+'Right');
  const sneaking=()=>stealthLock||keys.has('KeyC')||held('Control');
  // Browser-reserved Ctrl+W may bypass the page's keydown handler.
  // Request confirmation only while the stealth modifier is physically down.
  function confirmShortcutExit(e){
    if(!held('Control')||!playMode()||scene.shop||scene.paused)return;
    e.preventDefault();e.returnValue=true;
  }
  const smooth=t=>t*t*(3-2*t);
  const scope=main.createRadialGradient(960,540,240,960,540,1104);
  scope.addColorStop(0,'#16151a00');scope.addColorStop(.48,'#15141920');scope.addColorStop(1,'#110c19c9');
  function report(msg){document.getElementById('notice').textContent=msg}
  function playMode(){return scene.mode==='ready'||scene.mode==='play'}
  function clearInput(){
    window.removeEventListener('beforeunload',confirmShortcutExit);
    keys.clear();groundHeld=false;scene.lens=null;scene.reading=null;ctrlTap=0;stealthLock=false;
    scene.approach=null;scene.returning=false;stick.id=null;stick.dx=stick.dy=0;stick.run=false;
    if(hero){hero.running=false;hero.moving=false}
    scene.walk=walkTo=null;
  }
  function makeAnimal(kind,x,y,face,arrive=false) {
    return {kind,x,y,face,meta:species[kind],phase:rand(.1,7),state:'idle',time:rand(.55,2.9),vx:0,vy:0,flight:0,
      warning:0,calm:arrive?1.4:0,spawn:arrive?.32:0,step:0,alive:true};
  }
  function prepare(day,savedSeed,plan,deferStart=false,archive) {
    clearInput();
    if(!scene.tutorial&&day>1&&scene.frontier)Frontier.saveCamps(scene);
    scene.frontier=Frontier.create(archive??(day>1?scene.frontier:null));
    Threats.reset(scene);
    // Zero explicitly identifies an expedition from before randomized routes.
    if(savedSeed!==undefined)scene.runSeed=savedSeed;
    else if(day===1||!scene.runSeed){
      scene.runSeed=TrailPlan.newSeed(scene.runSeed||storage.get('lastRun'));
      storage.set('lastRun',scene.runSeed);
    }
    Object.assign(cam,{x:0,y:H-VH,rawX:0,rawY:H-VH});
    pointer.x=pointer.sx+cam.x;pointer.y=pointer.sy+cam.y;
    scene.resuming=scene.resetAsked=false;scene.saveRequested=false;
    if(day===1||!scene.totals)Object.assign(scene,{score:0,total:0,totals:{deer:0,boar:0,rabbit:0,crane:0,fox:0},record:false,followed:new Map()});
    stageAge=0;inputClock=0;freeze=0;scene.range=Gear.range(scene);
    hero={...Arrival.spawn,viewY:164,face:1,up:true,down:false,cast:0,cool:0,moving:false,stride:0,
      stamina:1,recovery:0,exhausted:false,running:false,sneak:false};
    particles=[];missiles=[];rings=[];sparks=[];
    Object.assign(scene,{day,mode:'ready',paused:false,dayLength:18*60,sun:Daylight.path(0),
      cold:false,hurt:0,warmth:1,home:false,evening:false,returning:false,band:null,quest:Quests.make(day,scene.runSeed,plan),caught:0,
      bodies:[],near:null,bodyHover:null,work:null,reward:null,fieldDone:false,focus:0,shop:false,
      trace:null,bonus:0,marks:animals,hero,labels:[],alert:'',hintTime:0,phase:0,hover:null});
    scene.observingJob=scene.trailGuide=null;
    for(const a of Requests.tickets(scene))if(a.body&&!a.fulfilled)scene.bodies.push({...a.body});
    scene.arriving=false;scene.awaitDeparture=false;scene.intro=0;scene.fullscreenError='';
    Object.assign(scene,{reading:null,compared:null,explanation:0,listening:0,heard:'',listenFor:0});
    scene.tracking=false;scene.lens=null;scene.track=null;scene.region=Land.location(hero.x,hero.y);
    scene.placeTime=0;scene.regionWait=0;scene.observation=0;
    if(scene.tutorial)Object.assign(scene.quest,{name:'연습 사슴',feature:'다리 건너편의 사슴',coat:undefined,reward:0});
    scene.meals=Supplies.create(scene,{fx,report,save:pelts.save,sync:()=>ui?.sync(),
      stop(){
        clearInput();begin();scene.focus=0;scene.hintTime=0;scene.reward=null;
        hero.up=hero.diagonal=hero.sneak=false;hero.down=true;
      }
    });
    scene.book=FieldBook.create(scene,{
      enter(){clearInput();inputClock=0;begin()},resume(){ui?.sync()},map:toggleMap
    });
    scene.conversation=Conversation.create(scene);
    journey.reset();Frontier.loadCamps(scene);Weather.reset(scene);
    roaming=Roaming.create(scene,makeAnimal,{burst,ripple,fx});
    scene.roaming=roaming;animals=scene.marks=roaming.animals;
    scene.tale=Tale.create(scene,{enter(){clearInput();inputClock=0;begin()},sync(){ui?.sync()},hint,report,fx,burst,ripple,makeAnimal,
      homecoming(){
        const elapsed=max(0,Outposts.cycle*scene.dayLength-stageAge);
        stageAge=scene.phase=0;scene.sun=Daylight.path(0);scene.cold=scene.evening=false;
        const c=scene.frontier;c.days++;journey.mornings++;c.health=100;c.injury=c.bleed=0;
        scene.warmth=1;Threats.reset(scene);scene.tracking=false;
        Object.assign(hero,{x:camp.x,y:camp.y+17,up:false,down:true,diagonal:false,stamina:1,sneak:false,exhausted:false,recovery:0});
        Object.assign(car,{x:camp.x-64,y:camp.y+27,hx:1,hy:0,speed:0,fuel:1,reserve:1,vx:0,vy:0});
        Object.assign(cam,{x:camp.x-240,y:camp.y-143,rawX:camp.x-240,rawY:camp.y-143});
        scene.meals.fullness=max(scene.meals.fullness,76);scene.meals.hydration=max(scene.meals.hydration,84);
        scene.home=true;scene.fieldDone=scene.quest.done&&!c.settled;
        scene.region=Land.location(hero.x,hero.y);scene.placeTime=4.2;scene.track=scene.trace=scene.compared=null;
        Weather.reset(scene);roaming.pass(elapsed,true);ui.sync();
      },
      returnAlone:arrive
    },archive!==undefined||day>1);
    if(!scene.tutorial)atlas.reset();
    if(deferStart)ui.sync();
    else startDay();
  }
  // The title waits for a gesture. The first night happens before the
  // expedition, so neither the jeep nor the field clock runs during it.
  function startDay(){
    if(!scene.tutorial&&scene.day===1&&!scene.tale.films.includes('prologue')){
      sound.drive();
      scene.tale.play('prologue');
      report('프롤로그 · 불가의 약속. Esc로 건너뛰기.');
    }else arrive();
  }
  function arrive(){
    scene.arriving=true;scene.intro=0;
    sound.drive(0);
    report(scene.day+'일차, 남쪽 습지에 도착 중입니다. Enter로 건너뛰기.');
    ui.sync();
  }
  function depart(){
    if(!scene.awaitDeparture)return;
    scene.awaitDeparture=false;
    storage.set('opening.v1',1);
    sound.unlock();
    requestAnimationFrame(frame);
    if(scene.resuming){pause(false);return}
    startDay();
  }
  function disembark(){
    sound.drive();
    scene.intro=Arrival.duration;
    const first=!scene.tutorial&&scene.tutorialDue&&scene.day===1;
    // A closed tab during practice resumes at the end of this one arrival.
    // Never write the practice inventory or route into the expedition.
    if(first)Expedition.save(scene);
    scene.arriving=false;scene.placeTime=3.8;
    scene.quest.card=7;
    if(first){startLesson(true);return}
    if(scene.tutorial){
      scene.mode='play';
      Tutorial.tick(scene,0,report);Doyun.tick(scene,0);
      updateAim();ui.sync();return;
    }
    scene.saveRequested=true;
    report(scene.tale.guided?'이야기 수첩은 L, 지도는 M으로 펼칩니다. '+scene.tale.current.hint:
      scene.day+'일차 의뢰, '+scene.quest.name+'. 붉은 흔적 옆에서 멈추면 조사합니다. Q로 추적 모드를 켜세요.');
    updateAim();ui.sync();
  }
  // Keep the live expedition in memory, including in-progress work and the
  // vehicle. A lesson never clears, reloads or writes the player's save.
  function startLesson(first=false){
    if(!scene.tutorial){
      expedition={state:{...scene},camera:{...cam},particles,missiles,rings,sparks,
        inputClock,stageAge,freeze,gust:Weather.gust};
    }
    scene.tutorial=Tutorial.create(first||scene.tutorial?.first||
      (expedition.state.arriving&&expedition.state.day===1&&expedition.state.tutorialDue));
    journey=scene.journey=makeJourney();car=journey.car;
    prepare(1,1,scene.tutorial.plan,scene.tutorial.first);
    if(scene.tutorial.first)disembark();
  }
  function leaveLesson(){
    if(!scene.tutorial||!expedition)return;
    const done=!!scene.tutorial.result,first=scene.tutorial.first;
    storage.set('tutorial.v1',done?2:storage.get('tutorial.v1')||1);
    clearInput();sound.drive();
    const {state,camera,gust}=expedition;
    ({particles,missiles,rings,sparks,inputClock,stageAge,freeze}=expedition);
    expedition=null;
    const muted=scene.muted;
    Object.assign(scene,state,{muted,tutorial:null,tutorialDue:false});
    Object.assign(cam,camera);Weather.gust=gust;
    journey=scene.journey;car=journey.car;
    hero=scene.hero;animals=scene.marks;roaming=scene.roaming;
    pointer.x=pointer.sx+cam.x;pointer.y=pointer.sy+cam.y;pointer.inside=false;
    if(first||scene.arriving){
      scene.awaitDeparture=scene.paused=scene.resuming=false;
      disembark();
    }else{
      if(!scene.work&&!journey.busy&&!scene.meals.cook){scene.paused=false;scene.resuming=false}
      updateAim();ui.sync();
      report(done?'연습을 마쳤습니다. 탐험으로 돌아왔습니다.':'튜토리얼은 Esc 메뉴에서 다시 시작할 수 있습니다.');
    }
  }
  function begin(){
    if(scene.mode==='ready'){scene.mode='play';ui.sync()}
  }
  function toggleMap(){
    if(scene.tale.modal||scene.tutorial?.result||scene.book?.opened||!playMode()||scene.shop||scene.paused||scene.work||scene.arriving||scene.lens?.shot||journey.panel||journey.busy)return;
    const close=atlas.opened;
    clearInput();if(close)atlas.close();else atlas.open();
    sound.play('page');report(close?'지도를 접었습니다.':'탐험 지도와 의뢰 수첩');ui.sync();
  }
  function readFromMap(){
    if(atlas.bookTab<0||atlas.editing)return;
    const tab=atlas.bookTab,target=tab===0?Requests.pin(scene):atlas.bookTarget;
    toggleMap();scene.book.open(null,tab,target);
  }
  function pause(value) {
    if(!playMode()||scene.shop||scene.tutorial?.result)return;
    if(!value)scene.resuming=scene.resetAsked=false;
    if(value)scene.meals.interrupt();
    if(value)Expedition.save(scene);
    const lens=scene.tutorial&&scene.lens;
    scene.paused=value;scene.fullscreenError='';clearInput();
    if(lens)scene.lens=lens;
    ui.sync();
    if(scene.arriving&&!scene.awaitDeparture)sound.drive(value?undefined:scene.intro);
    report(value?'일시정지':'계속하기');
    if(!value&&!scene.tutorial&&scene.tale.q.pending==='prologue'&&!scene.tale.modal)scene.tale.play('prologue');
  }
  function proceed(){
    if(scene.paused)pause(false);
    else if(scene.mode==='play'&&!scene.work&&(scene.fieldDone||scene.evening)){
      if(!scene.home)returnHome();
      else if(scene.frontier.settled)scene.book.open();
      else if(scene.fieldDone)finish();
      else hint('야영지에서 몸을 녹일 수 있습니다. 사냥 목표를 채워 돌아오세요.',3);
    }
    else if(scene.mode==='next')prepare(scene.day+1);
    else if(scene.mode==='win'){
      scene.mode='play';scene.fieldDone=false;scene.hintTime=0;ui.sync();
      scene.book.open();scene.saveRequested=true;
    }else if(!playMode())prepare(1);
  }
  function setMuted(value){
    scene.muted=value;
    sound.mute(scene.muted);
    storage.set('mute',+scene.muted);
  }
  function toggleSound(){
    setMuted(sound.state()==='playing');
    if(!scene.muted){
      sound.unlock();
      sound.play('soundOn');
    }
    ui.sync();
    report(scene.muted?'음소거 중입니다.':'소리를 켭니다.');
  }
  function hint(msg,sec=1.45){scene.alert=msg;scene.hintTime=sec}
  async function fullscreen(){
    scene.fullscreenError='';
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{scene.fullscreenError='이 브라우저에서는 F11로 전체 화면을 이용하세요.'}
  }
  function shop(value) {
    if(scene.work||scene.paused||!playMode())return;
    if(value&&!Frontier.canTrade(scene)){
      hint(scene.quest.done?'야영지에 돌아가면 거래할 수 있습니다.':'오늘의 목표를 채우고 야영지에서 거래하세요.',2.5);
      return;
    }
    const brought=value?pelts.collect():0;
    scene.shop=value;scene.receipt=brought?'보관한 가죽 '+brought+'장을 함께 가져왔습니다.':'';scene.page=0;
    clearInput();ui.sync();report(value?'야영지 거래':'야영지로 돌아왔습니다.');
  }
  function sell(index){pelts.trade(index);ui.sync()}
  ui=MarshUI(main,scene,{
    atlas:toggleMap,observe:toggleTracking,campTrade:()=>shop(true),closeShop:()=>shop(false),settle:proceed,endDay:proceed,
    backPage:()=>{scene.page--;ui.sync()},forwardPage:()=>{scene.page++;ui.sync()},
    ...Object.fromEntries([0,1,2,3].map(i=>['sell'+i,()=>sell(scene.page*Pelts.pageSize+i)])),
    all:()=>sell(-1),
    sound:toggleSound,menu:()=>pause(true),pause:()=>pause(false),expand:fullscreen,
    tutorial:()=>startLesson(),skipLesson:leaveLesson,finishLesson:leaveLesson,
    next:proceed,
    restart:()=>{
      if(scene.tutorial){leaveLesson();return}
      scene.resetAsked=!scene.resetAsked;ui.sync();
    },
    confirmRestart:()=>{
      if(scene.tutorial||!scene.paused||!scene.resetAsked)return;
      Expedition.clear();scene.tutorialDue=!storage.get('tutorial.v1');prepare(1);
    }
  });
  const restoreGame=()=>{
    const snapshot=Expedition.read();
    if(!snapshot){prepare(1,undefined,undefined,true);return}
    try{
      prepare(snapshot.day+Number(snapshot.next),snapshot.runSeed||(snapshot.next?undefined:0),snapshot.plan,true,snapshot.frontier||{});
      if(Expedition.restore(scene,snapshot)){
        scene.tale.cat?.bind();
        stageAge=scene.phase;
        if(!snapshot.next){sound.drive();report(scene.day+'일차  ·  '+scene.quest.name+' 의뢰를 이어갑니다.')}
        ui.sync();return;
      }
    }catch{}
    // Discard only the incompatible expedition, never the map or the wallet.
    Expedition.clear();scene.tutorialDue=!storage.get('tutorial.v1');prepare(1,undefined,undefined,true);
  };
  restoreGame();
  // Show the opening on initial launch, never between days or after a
  // restart from the pause menu. Older saves get the new film once.
  const seenOpening=!!storage.get('opening.v1');
  if(!scene.resuming||!seenOpening){
    scene.awaitDeparture=true;
    ui.sync();
    showOpening({
      muted:scene.muted,still:scene.day>1&&seenOpening,
      onMute:setMuted,onPlay:depart,report
    });
  }
  window.addEventListener('pagehide',()=>{if(!scene.awaitDeparture)Expedition.save(scene)});
  function remember(){
    if(scene.score<=scene.best)return;
    scene.record=true;scene.best=scene.score;storage.set('best',scene.best);
  }
  function endHunt(){
    scene.fieldDone=scene.home;
    hint('목표 달성  ·  R로 본부에 돌아갈 수 있어요.',4.5);
    ui.sync();report('목표 달성. 해가 지기 전에 야영지로 돌아오세요.');
  }
  function finish(){
    const win=scene.warmth>0&&scene.home&&scene.fieldDone;
    scene.mode=win?(scene.day===3?'win':'next'):'lost';
    if(win){
      scene.frontier.settled=scene.day===3;
      if(!scene.frontier.settled){
        scene.frontier.days++;
        for(const a of Requests.tickets(scene)){
          if(a.caught&&!a.fulfilled)a.body=scene.bodies.find(b=>b.uid===Frontier.identity(scene,a.target));
        }
      }
    }
    scene.bonus=win&&!scene.cold?300:0;
    if(win)pelts.reward(scene.quest.reward);
    scene.score+=scene.bonus;
    remember();clearInput();Expedition.save(scene);ui.sync();
    fx(win?'win':'lose');report((win?'야영지 복귀':'추위로 쓰러졌습니다')+' · '+scene.score+'점');
  }
  function returnHome(){
    if(!playMode()||scene.shop||scene.paused||scene.work||journey.busy||journey.panel)return;
    if(car.driving){hint('J로 내린 뒤 R을 눌러 본부로 복귀하세요.',2.6);return}
    if(scene.home){hint('야영지 안에 있습니다.');return}
    clearInput();begin();scene.returning=true;
    walkTo=Districts.home(scene,hero,{x:camp.x,y:camp.y+10});
    report('야영지로 이동 중');
  }
  function follow(dt){
    const k=1-Math.exp(-10*dt);
    cam.rawX+=(clamp(hero.x-240,X,W-VW)-cam.rawX)*k;
    // Lead the walking direction so a wary animal remains visible at the
    // top or bottom of the field. Hold the composition when we stop.
    if(hero.moving){
      const lead=car.driving?139-33*hero.travelY:hero.travelY<0?154-48*hero.travelY:154-66*hero.travelY;
      hero.viewY+=(lead-hero.viewY)*(1-Math.exp(-1.65*dt));
    }
    cam.rawY+=(clamp(hero.y-hero.viewY,Y,H-VH)-cam.rawY)*k;
    cam.x=R(cam.rawX);cam.y=R(cam.rawY);
    pointer.x=cam.x+pointer.sx;pointer.y=cam.y+pointer.sy;
  }
  function daytime(dt){
    const phase=stageAge/scene.dayLength;
    scene.sun=Daylight.path(phase);
    Weather.step(scene,dt);
    const location=Land.location(hero.x,hero.y);
    if(location===scene.region)scene.regionWait=0;
    else if((scene.regionWait+=dt)>1.2){
      scene.region=location;scene.placeTime=4.2;scene.regionWait=0;
    }
    if(phase>=.8&&!scene.evening){
      scene.evening=true;fx('dusk');ui.sync();
      report('해가 기울고 있습니다. R로 야영지에 복귀하세요.');
    }
    if(phase>=1&&!scene.cold){
      scene.cold=true;fx(scene.home?'home':'danger');ui.sync();
      report(scene.home?'야영지의 불가에서 안전합니다.':'밤이 되었습니다. 추위에 주의하세요.');
    }
    const near=dist(hero,camp)<=38&&!journey.mounted;
    if(scene.home!==near){
      scene.home=near;scene.fieldDone=near&&scene.quest.done&&!scene.frontier.settled;ui.sync();
      if(near&&(scene.evening||scene.fieldDone||scene.returning)){
        fx('home');report('야영지 도착');
      }
    }
    scene.hurt=max(0,scene.hurt-dt*1.6);
    const previous=ceil(scene.warmth*5);
    if(near||journey.shelter)scene.warmth=min(1,scene.warmth+dt*.2);
    else if(scene.cold)scene.warmth=max(0,scene.warmth-dt*(car.driving?.55:1)/(270+95*Gear.rank(scene,'coat')));
    if(ceil(scene.warmth*5)<previous){scene.hurt=1;fx('cold')}

  }
  function toggleTracking(){
    if(!playMode()||scene.arriving||scene.work||scene.shop||scene.paused||scene.lens)return;
    if(scene.tutorial&&Quests.confirmed(scene.quest))return;
    begin();scene.tracking=!scene.tracking;
    scene.trace=scene.compared=null;scene.hintTime=0;scene.explanation=0;
    if(!scene.reading?.auto)scene.reading=null;
    if(scene.tracking){
      scene.returning=false;scene.approach=null;walkTo=null;
      if(scene.tutorial)scene.tutorial.triedTracking=true;
      Trails.step(scene,0);TrailGuide.recall(scene);
      if(scene.tale.guided)StoryField.recall(scene,scene.tale);
    }
    report(scene.tracking?'추적 모드. 걸음이 절반으로 느려집니다. 붉은 흔적 옆에서 잠시 멈추세요.':'추적 모드를 끕니다. 가까운 흔적은 계속 자동으로 조사합니다.');
  }
  function readTrack(b){
    if(Trails.select(scene,b)){
      begin();scene.returning=false;scene.approach=null;walkTo=null;
      groundHeld=false;fx('leaves',b.x);
      report('흔적 조사');return true;
    }
  }
  function closeLens(){
    scene.lens=null;scene.hintTime=0;updateAim();ui.sync();
  }
  function toggleLens(glass=false){
    if(scene.lens){closeLens();return}
    if(scene.fieldDone||scene.approach||hero.cool>0||scene.reading)return;
    const subject=pointer.inside?underCursor(pointer.x,pointer.y):null;
    if(scene.tutorial&&!Tutorial.canView(scene,subject))return;
    begin();walkTo=null;groundHeld=false;scene.returning=false;
    scene.hintTime=0;
    for(const k of movement)keys.delete(k);
    stick.id=null;stick.dx=stick.dy=0;stick.run=false;
    hero.running=hero.moving=false;
    const l=Lens.enter(scene,subject,glass);
    if(pointer.touch){pointer.sx=VW/2;pointer.sy=VH/2}
    if(scene.tutorial&&pointer.touch)scene.focus=1;
    pointFace(l.dx,l.dy);updateAim();ui.sync();
  }
  function lensClick(){
    if(!scene.lens||scene.lens.released||hero.cool>0||scene.fieldDone)return;
    if(scene.lens.glass){hint('관찰 전용입니다. Z로 쌍안경을 내리세요.',2);return}
    const animal=Lens.aim(scene);
    if(!animal)return;
    if(scene.tutorial&&!Tutorial.ready(scene,animal,bandFor(animal)))return;
    if(!Districts.allowed(scene,animal.x,animal.y)){hint(Districts.boundary(scene,animal.x,animal.y),2);return}
    const reason=scene.tale.cat?.blocked(animal)||Requests.locked(scene,animal);
    if(reason){hint(reason,3);return}
    if(Quests.locked(scene,animal)){hint('조사하지 않은 의뢰 단서가 남아 있습니다.',2);return}
    const band=bandFor(animal);
    if(!band.chance){hint('사정거리 밖입니다.',1.35);return}
    Lens.release(scene,animal);shoot(animal,band);
    scene.lens.released=true;
  }
  function updateAim(){
    if(scene.lens){
      scene.hover=Lens.aim(scene);
      scene.band=scene.hover?bandFor(scene.hover):null;scene.bodyHover=null;
      return;
    }
    const over=pointer.inside&&!pointer.touch&&!scene.work&&!journey.mounted;
    scene.hover=over&&!scene.fieldDone?underCursor(pointer.x,pointer.y):null;
    scene.band=scene.hover?bandFor(scene.hover):null;
    scene.bodyHover=over&&!scene.hover?pelts.select(pointer.x,pointer.y,false):null;
  }
  function underCursor(x,y) {
    let best=Infinity, result=null;
    for(let a of animals) {
      if(!a.alive)continue;
      const [w,h]=Wildlife.sizes[a.kind], xx=abs(a.x-x),yy=y-(a.y-a.flight);
      const pad=pointer.touch?7:3;
      if(xx>w*(a.scale||1)*.5+pad+1||yy>pad+1||yy< -h*(a.scale||1)-pad-1)continue;
      const s=hypot(xx,yy+a.meta.center);
      if(s<best){result=a;best=s}
    }
    return result;
  }
  function aim(a){
    return {x:a.x,y:a.y-(a.meta?.center||0)-(a.flight||0)};
  }
  function pointFace(vx,vy) {
    if(abs(vx)>.08)hero.face=vx>0?1:-1;
    hero.up=vy<-.37;hero.down=vy>.68;
    hero.diagonal=abs(vx)>.38&&abs(vy)>.38;
  }
  // The only release path is a click inside the first-person view.
  function shoot(animal,band){
    const p=hero;
    p.sneak=sneaking();
    const hit=band.chance===1||random()<band.chance;
    const to=aim(animal);
    const ax=to.x-p.x,ay=to.y-p.y+13;
    const span=hypot(ax,ay)||1,dx=ax/span,dy=ay/span;
    pointFace(dx,dy);
    if(!hit){
      const offset=(random()>.5?1:-1)*(Wildlife.sizes[animal.kind][0]*.5+11);
      to.x-=dy*offset;to.y+=dx*offset;
    }
    const x=p.x+dx*8,y=p.y-13+dy*6;
    missiles.push({x,y,sx:x,sy:y,tx:to.x,ty:to.y,age:0,hit:hit?animal:null,
      duration:.065+min(span,scene.range)/1140,dx,dy,stealth:p.sneak,
      vital:animal.storyAnimal?Lens.vitals(scene,animal):null});
    p.cast=.21;p.cool=scene.tale.special?2.38:.47;
    fx('report',p.x);
  }
  function approach(b){
    if(!b){hint('쓰러진 동물 가까이에서 E를 누르세요');return}
    if(scene.work||scene.shop||scene.paused||!playMode())return;
    if(scene.threat?.alive){hint('추격을 벗어난 뒤 무두질하세요.',2.8);return}
    let face=hero.x<=b.x?1:-1;
    if(b.x<X+36)face=-1;if(b.x>W-36)face=1;
    clearInput();scene.hintTime=0;scene.reward=null;
    scene.approach=b;
    if(Terrain.wall(b.x-14*face,b.y+1))face*=-1;
    walkTo=Land.route(hero,{x:b.x-14*face,y:b.y+1});
  }
  function workIfReady(){
    const b=scene.approach;
    if(b&&scene.threat?.alive){clearInput();hint('추격을 벗어난 뒤 무두질하세요.',2.6);return}
    if(!b||!walkTo||walkTo.next||dist(hero,walkTo)>1.6||b.fall<1||missiles.length)return;
    hero.x=walkTo.x;hero.y=walkTo.y;
    clearInput();pelts.start(b);scene.work.side=b.x-cam.x<240?1:-1;ui.sync();
  }
  // Rest starts after a short delay. An empty bar must refill by a third
  // before the next run, even if the movement modifier stays held.
  function stamina(dt){
    const p=hero;
    if(p.running){
      p.stamina=max(0,p.stamina-dt/7.5*(scene.meals.thirsty?1.55:1)*Gear.power(scene,'pack'));p.recovery=.85;
      if(p.stamina<=0){p.exhausted=true;p.running=false}
    }else if(p.recovery>0)p.recovery=max(0,p.recovery-dt);
    else if(p.stamina<1){
      p.stamina=min(1,p.stamina+dt/(p.moving?12:8)*(scene.meals.hungry?.52:1));
      if(p.stamina>=1/3)p.exhausted=false;
    }
  }
  function moveDir(){
    let x=+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.dx;
    let y=+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'))+stick.dy;
    const scale=hypot(x,y)||1;return [x/scale,y/scale];
  }
  function playerStep(dt){
    const p=hero;
    let [x,y]=moveDir();
    if(p.cool>1&&p.cool-dt<=1)fx('bolt',p.x);
    p.cool=max(0,p.cool-dt);p.cast=max(0,p.cast-dt);
    p.sneak=sneaking();
    if(groundHeld)walkTo=Land.route(hero,pointer);
    if(x||y){walkTo=null;scene.returning=false;scene.approach=null}
    const dest=walkTo;
    if(dest&&!x&&!y){
      const d=dist(p,dest);
      if(d>1.5){x=(dest.x-p.x)/d;y=(dest.y-p.y)/d}
      else if(dest.next){walkTo=dest.next}
      else if(!scene.approach){walkTo=null;scene.returning=false}
    }
    const water=Marsh.wet(p.x,p.y);
    const run=(held('Shift')||stick.run)&&!p.exhausted&&!p.sneak&&!scene.lens&&!scene.reading&&!scene.approach;
    let speed=(run?94:p.sneak?26:scene.returning?65:55)*(water?.69:1);
    const tracking=scene.tracking&&!scene.returning;
    if(tracking)speed*=.5;
    if(scene.frontier.injury>0)speed*=.82;
    p.running=p.moving=false;p.travelY=y;
    if(x||y){
      if(p.cast<=0)pointFace(x,y);
      const px=p.x,py=p.y;
      const nx=clamp(p.x+x*dt*speed,X+18,W-18),ny=clamp(p.y+y*dt*speed,Y+46,H-20);
      const barrier=Districts.boundary(scene,nx,ny);
      if(barrier){
        if(scene.hintTime<.5)hint(barrier,2.7);
        walkTo=null;scene.returning=false;scene.approach=null;
      }
      if(!Terrain.wall(nx,p.y)&&Districts.allowed(scene,nx,p.y))p.x=nx;
      if(!Terrain.wall(p.x,ny)&&Districts.allowed(scene,p.x,ny))p.y=ny;
      p.moving=px!==p.x||py!==p.y;p.running=run&&p.moving;
      // The boots land at 1/4 and 3/4 of the animated stride. Crossings
      // follow actual travel, even when Q changes pace halfway through a step.
      const previous=p.stride;
      p.stride+=hypot(p.x-px,p.y-py)*(run?.206:.245);
      if(F(p.stride/Math.PI+.5)!==F(previous/Math.PI+.5)){
        const wet=Marsh.wet(p.x,p.y);
        if(!p.sneak)fx(wet?'splash':'step',p.x,tracking);
        if(wet)ripple(p.x,p.y);
        if(!p.sneak)burst(p.x,p.y,p.running?4:2,wet?'water':'dust');
      }
    }else if(!scene.lens&&!scene.reading&&p.cast<=0&&inputClock>0){
      const dx=pointer.x-p.x,dy=pointer.y-p.y+13,d=hypot(dx,dy)||1;
      pointFace(dx/d,dy/d);
    }
    scene.walk=walkTo;
  }
  function ripple(x,y){rings.push({x,y,life:.7})}
  const colors={
    leaves:['#8d983d','#db9a38','#f4d34c'],dust:['#dec583','#ffdfa1','#b99662'],
    water:['#fff7d3','#d1edda','#e5f0dc'],score:['#ffcc38','#fff5c0','#fffbe2','#f78f2b']
  };
  function burst(x,y,n,kind){
    for(let i=0;i<n;i++){
      const k=kind==='score'?2:1, life=rand(.18,.42)*k;
        particles.push({x,y,vx:rand(-25,25)*k,vy:rand(-38,-9)*k,l:life,life,color:pick(colors[kind]),size:rand(.6,2.6),ground:k===1,star:k===2&&i%4===0});
    }
  }
  function capture(a,stealth){
    scene.saveRequested=true;
    a.alive=false;
    if(!scene.tutorial){atlas.observe(a,3);Gear.mark(scene,a,true)}
    const body=pelts.down(a);Lens.contact(scene,body);
    const pt=aim(a);
    burst(pt.x,pt.y,10,'score');
    sparks.push({x:pt.x,y:pt.y,age:0});
    fx('impact',pt.x);freeze=.042;
    if(scene.tutorial){
      scene.track=scene.trace=null;scene.tracking=false;
      report('연습 사슴 곁에서 무두질을 시작하세요.');
      return;
    }
    const points=a.meta.points+Trails.bonus(scene,a)+(stealth?40:0);
    if(scene.track?.id===a.id){scene.track=scene.trace=null;scene.tracking=false}
    scene.score+=points;scene.caught++;scene.total++;scene.totals[a.kind]=(scene.totals[a.kind]||0)+1;remember();
    scene.labels.push({x:pt.x,y:pt.y-6,str:'+'+points,life:1.05,stealth});
    report(Quests.title(scene,a)+' '+points+'점. '+Quests.status(scene.quest));
    roaming.spook(hero.x,hero.y,245);
    if(Requests.capture(scene,a))return;
    if(Quests.finish(scene,a))endHunt();
    else if(!scene.quest.done)hint('일반 사냥  ·  '+scene.quest.name+' 의뢰는 진행 중입니다.',2.8);
  }
  function tickEffects(dt){
    for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=104*dt;p.life-=dt}
    particles=particles.filter(p=>p.life>0);
    rings=rings.filter(a=>(a.life-=dt)>0);sparks=sparks.filter(a=>(a.age+=dt)<.26);
    scene.labels=scene.labels.filter(a=>{a.y-=dt*18;return (a.life-=dt)>0});
  }
  function rescue(dt){
    const p=scene.peril,c=scene.frontier;
    if(!p.revive){
      clearInput();scene.tracking=false;scene.threat=null;
      scene.meals.action=null;scene.meals.held=false;scene.work=null;scene.focus=0;
      p.revive={t:0,cold:scene.warmth<=0};Land.prepareArrival(camp,146);
      scene.warmth=max(.001,scene.warmth);c.health=0;
      car.driving=false;missiles=[];hero.cast=hero.cool=0;hero.unarmed=true;
      fx('cold');scene.saveRequested=true;ui.sync();
    }
    const r=p.revive;
    r.t+=dt;scene.now+=dt;
    if(r.t>=1.65&&!r.returned){
      r.returned=true;c.rescues++;c.days++;journey.mornings++;c.health=72;c.bleed=c.injury=0;
      const skipped=max(0,Outposts.cycle*scene.dayLength-stageAge);
      stageAge=scene.phase=0;scene.sun=Daylight.path(0);scene.evening=scene.cold=false;scene.warmth=1;
      Object.assign(hero,{x:camp.x,y:camp.y+14,up:false,down:true,diagonal:false,sneak:false,stamina:1,exhausted:false});
      Object.assign(cam,{x:camp.x-240,y:camp.y-143,rawX:camp.x-240,rawY:camp.y-143});
      p.flash=p.strike=p.grace=p.status=0;scene.home=true;
      scene.fieldDone=scene.quest.done&&!c.settled;scene.hintTime=0;scene.track=scene.trace=scene.compared=null;
      scene.labels=[];scene.meals.fullness=max(35,scene.meals.fullness);scene.meals.hydration=max(40,scene.meals.hydration);
      Weather.reset(scene);roaming.pass(skipped,true);scene.tale.cat?.pass(skipped);
      scene.region=Land.location(hero.x,hero.y);ui.sync();
    }
    if(r.returned)roaming.advanceRest();
    if(r.t>=4){
      p.revive=null;hero.unarmed=false;scene.placeTime=3.8;scene.saveRequested=true;
      hint('본부에서 아침을 맞았습니다. 하던 의뢰를 계속할 수 있어요.',4);
      fx('home');ui.sync();
    }
  }
  function update(real){
    scene.conversation.tick(real);
    if(scene.tale.modal){scene.tale.tickModal(real);return}
    if(scene.book.opened){scene.book.tick(real);return}
    if(scene.paused||scene.shop||atlas.opened||journey.panel||!playMode())return;
    const meals=scene.meals;
    if(meals.pack||meals.wheel)return;
    if(scene.arriving){
      const before=scene.intro;
      scene.intro+=real;scene.now+=real;
      for(const [at,event] of Arrival.cues){
        if(before<at&&scene.intro>=at)fx(event,Arrival.park.x);
      }
      if(scene.intro>=Arrival.duration)disembark();
      return;
    }
    if(scene.tutorial?.result)return;
    if(scene.tutorial)Doyun.tick(scene,real);
    if(!scene.tutorial&&(scene.peril.revive||scene.frontier.health<=0||scene.warmth<=0)){rescue(real);return}
    if(!scene.tutorial&&!journey.busy&&!scene.work&&!meals.cook)Threats.tick(scene,real);
    if(meals.cook||meals.action){
      if(!scene.tutorial&&meals.action){
        roaming.step(real);daytime(real);pelts.step(real);
        if(!meals.action)ui.sync();
      }
      scene.now+=real;stamina(real);tickEffects(real);meals.step(real);
      if(scene.tutorial){
        Tutorial.tick(scene,real,report);
        if(scene.tutorial.result)storage.set('tutorial.v1',2);
      }
      return;
    }
    // A device can also suspend an already running game. Allow the next
    // gesture a chance to recover before offering the sound menu.
    const audio=sound.state();
    if(audio==='blocked'||audio==='failed'){
      if(silence>=0&&(silence+=real)>1.5&&!scene.work&&!scene.lens){
        hint((pointer.touch?'상단 풍경':'Esc')+' 메뉴에서 소리를 다시 켜세요.',4);
        silence=-1;
      }
    }else silence=0;
    if(freeze>0){freeze-=real;return}
    const focusKey=held('Shift')||scene.tutorial&&pointer.touch;
    const wantFocus=scene.lens&&focusKey&&!scene.lens.shot;
    scene.focus=clamp(scene.focus+(wantFocus?real/1.15:-real/.68),0,1);
    const dt=real*(1-.72*smooth(scene.focus));
    scene.now+=dt;
    scene.hintTime-=real;scene.placeTime-=real;scene.quest.card-=real;scene.quest.readTime-=real;
    if(scene.reward&&(scene.reward.life-=real)<=0)scene.reward=null;
    if(scene.mode==='ready'){hero.sneak=sneaking();updateAim();return}
    tickEffects(dt);pelts.step(dt);
    if(scene.work||journey.busy||car.driving)stamina(real);
    if(scene.work){
      if(pelts.workStep(real)){
        clearInput();
        if(scene.tutorial?.pelt)fx('identify');
        ui.sync();
      }
      if(scene.tutorial)Tutorial.tick(scene,real,report);
      return;
    }
    if(journey.busy){
      journey.step(real);roaming.step(dt);follow(real);atlas.step(dt);
      if(!journey.busy)daytime(0);
      return;
    }
    journey.step(real);
    if(!scene.tutorial){
      const checkpoint=F(stageAge/30);
      stageAge+=real;
      if(stageAge>=Outposts.cycle*scene.dayLength){
        stageAge-=Outposts.cycle*scene.dayLength;
        scene.frontier.days++;journey.mornings++;
        scene.evening=scene.cold=false;scene.saveRequested=true;
        hint('새벽입니다. 물가로 향하는 발자국을 살펴보세요.',3);
      }
      scene.phase=stageAge;
      if(checkpoint!==F(stageAge/30))scene.saveRequested=true;
    }
    if(scene.lens&&Lens.advance(scene,real))closeLens();
    if(car.driving)journey.travel(real,...moveDir());
    else{
      playerStep(real);
      stamina(real);
      Trails.step(scene,real,fx);
      if(scene.tutorial&&scene.tracking&&Quests.confirmed(scene.quest))scene.tracking=false;
    }
    follow(real);
    meals.step(real);
    if(scene.tutorial)Weather.step(scene,real);
    else{daytime(real);atlas.step(real)}
    if(!playMode())return;
    Requests.watch(scene,real);
    workIfReady();
    if(scene.work)return;
    roaming.step(dt);
    scene.tale.step(dt,real);
    for(let m of missiles){
      m.age+=real;
      const s=min(1,m.age/m.duration);
      if(m.hit){const pos=aim(m.hit);m.tx=pos.x;m.ty=pos.y}
      m.x=m.sx+(m.tx-m.sx)*s;m.y=m.sy+(m.ty-m.sy)*s-5*sin(Math.PI*s);
      if(s>=1){
        const struck=m.hit;
        if(m.vital){scene.tale.cat.resolve(m.vital,m);roaming.spook(hero.x,hero.y,245)}
        else if(struck)capture(struck,m.stealth);
        else{
          Lens.contact(scene,null,m);fx('miss',m.x);const wet=Marsh.wet(m.x,m.y);
          burst(m.x,m.y,6,wet?'water':'dust');if(wet)ripple(m.x,m.y);
          roaming.spook(hero.x,hero.y,245);
          if(scene.focus<.7)hint('먼 거리에서는 Shift를 길게 눌러 숨을 참으세요',2.1);
        }
      }
    }
    updateAim();
    missiles=missiles.filter(m=>m.age<m.duration);
    for(let i=animals.length-1;i>=0;i--)if(!animals[i].alive)animals.splice(i,1);
    if(scene.tutorial)Tutorial.tick(scene,real,report);
  }
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
  function oval(x,y,w,h,c){
    for(let dy=-h;dy<=h;dy++){
      const dx=R(w*Math.sqrt(1-dy*dy/(h+.1)**2));
      box(x-dx,y+dy,dx*2+1,1,c);
    }
  }
  function drawActor(a,t){
    const self=a===hero,x=R(a.x),y=R(a.y),wet=Marsh.wet(x,y),fly=a.flight||0,w=self?10:Wildlife.sizes[a.kind][0]/2;
    const kneeling=self&&journey.rest&&!journey.rest.sleep;
    if(self)a.etched=scene.tale.special;
    const ending=self&&scene.tale.modal?.film==='ending'&&!scene.tale.modal.replay;
    function draw(ctx){
      if(!self)return Wildlife.draw(ctx,a.kind,x,y-fly,a.face,a.state,t,a.phase,a.warnAge,a.warnFrom,a.coat,a.scale,Wildlife.bare(a));
      if(ending)return Afterword.drawActor(ctx,scene,scene.tale.modal);
      Threats.hunter(ctx,scene,()=>{
        if(scene.meals.action)Hunter.provision(ctx,a,scene.meals.action);
        else if(kneeling)Hunter.inspect(ctx,a,t,clamp((journey.rest.t-.69)/1.85,0,1));
        else if(scene.reading)Hunter.inspect(ctx,a,t,scene.reading.progress);
        else Hunter.draw(ctx,a,t,scene.lens);
      });
    }
    if(wet&&!fly){
      g.save();g.translate(0,y*1.6);g.scale(1,-.6);g.globalAlpha=.19;draw(g);g.restore();
      box(x-w*.84,y,R(w*1.72),1,'#f9f8ddbf');
      box(x-w*.5,y+2,R(w*.85),1,'#f9f8ddaf');
    }
    oval(x+2,y,w,2,wet?'#27434c40':'#372c274a');
    if(!fly)oval(x,y-1,w*.62,1,wet?'#34444c40':'#34262460');
    const ctx=ending?hunterLayer(cam.x+240,cam.y+135,240,135):self?hunterLayer(x,y):g;
    ctx.save();
    if(a.spawn)ctx.globalAlpha=min(1,1-a.spawn/.36);
    if(wet&&!fly){ctx.beginPath();ctx.rect(X,Y,W-X,y-Y-1);ctx.clip()}
    if(a.sneak)ctx.globalAlpha=.79;
    draw(ctx);ctx.restore();
    if(a.warning>0&&scene.hover!==a){
      const top=y-Wildlife.sizes[a.kind][1]-15;
      const color=a.direct||a.worry>1?'#ff935c':'#ffdf75';
      box(x-2,top,5,10,'#402824');
      box(x-1,top+1,3,5,color);
      box(x-1,top+7,3,2,color);
    }
    if(wet&&!fly)box(x-4,y-1,9,1,'#e8eacebf');
  }
  function drawBody(b){
    const y=b.y-b.altitude*(1-b.fall*b.fall);
    const working=scene.work?.body===b;
    g.save();
    if(working)g.globalAlpha=clamp((10.45-scene.work.t)/.45,0,1);
    else if(scene.work)g.globalAlpha=.45;
    oval(b.x+1,b.y,Wildlife.sizes[b.kind][0]*.57,2,'#2a241c56');
    Wildlife.drawFallen(g,b.kind,b.x,y,b.face,b.fall,b.state,b.coat,b.scale,b.bare);
    if(Marsh.wet(b.x,b.y))box(b.x-6,b.y+1,13,1,'#f3f6de97');
    g.restore();
  }
  function opening(a){
    if(a===hero)return {x:a.x,y:a.y-11,rx:30,ry:42,amount:.97};
    if(a===car)return {x:a.x,y:a.y-19,rx:55,ry:45,amount:journey.mounted?.96:.71};
    if(a.companion)return {x:a.x,y:a.y-14,rx:23,ry:32,amount:.91};
    if(a.point===true)return {x:a.x,y:a.y-19,rx:42,ry:51,amount:.87};
    if(a.lair===true)return {x:a.x,y:a.y-8,rx:38,ry:31,amount:.87};
    if(a.village)return {x:a.x,y:a.y-14,rx:a.house?48:19,ry:a.house?48:30,amount:.92};
    if(a.field)return {x:a.x,y:a.y-9,rx:44,ry:32,amount:.65};
    if(a.taleProp||a===Arrival.park||a===camp||a.flight)return;
    const [w,h]=Wildlife.sizes[a.kind];
    const fallen=a.fall!==undefined;
    const focus=a===scene.hover||a===scene.bodyHover||a===scene.near||a===scene.approach;
    return {x:a.x,y:a.y-(fallen?5:h*.45),rx:w+7,ry:fallen?20:h+8,amount:focus?.92:fallen?.76:.64};
  }
  function blitField(x,y,w,h){
    blit(main,1920,1080,x,y,w,h);
  }
  function drawView(shot){
    const w=scene.work;
    if(shot){
      blitField(shot.x,shot.y,shot.w,shot.h);
    }else if(scene.arriving){
      const view=Arrival.camera(scene.intro);
      const pull=smooth(clamp(scene.intro/1.48,0,1));
      const zoom=1.2+(view.zoom-1.2)*pull;
      const width=VW/zoom,height=VH/zoom;
      const left=clamp(276+(view.x-cam.x-276)*pull-width/2,0,VW-width);
      blitField(left,(VH-height)*pull,width,height);
    }else if(scene.tale.modal?.film==='ending'&&scene.tale.q.fallen&&!scene.tale.modal.replay){
      const film=scene.tale.modal,a=scene.tale.q.fallen;
      const z=1+1.92*smooth(clamp(film.time/3.45,0,1)),w=480/z,h=270/z;
      const left=clamp(a.x-cam.x+(film.start.x<a.x?-8:8)-w/2,0,480-w);
      const top=clamp(a.y-cam.y-h*.56,0,270-h);
      blitField(left,top,w,h);
    }else if(scene.meals.wheel||scene.meals.cook){
      const v=CampArt.view(scene);
      blitField(v.x,v.y,v.w,v.h);
    }else if(journey.rest){
      const {o,t,sleep}=journey.rest;
      const z=1+(sleep?1.36:.68)*smooth(clamp(min(t/.9,((sleep?5.36:2.6)-t)/.7),0,1));
      const w=480/z,h=270/z;
      const left=clamp(o.x-cam.x-w/2,0,480-w),top=clamp(o.y-cam.y-h*.57,0,270-h);
      blitField(left,top,w,h);
    }else if(!w){
      blitField(0,0,VW,VH);
    }else{
      const zoom=1+2.25*smooth(clamp(min(w.t/.56,(11.4-w.t)/.26),0,1));
      const width=480/zoom,height=270/zoom;
      const left=clamp(hero.x-cam.x-(.5-.19*w.side)*width,0,480-width);
      const top=clamp(hero.y-cam.y-height*.585,0,270-height);
      blitField(left,top,width,height);
    }
    if(scene.lens)Lens.paint(main,scene);
    else if(!w&&!shot){
      TrailLight.paint(main,scene);
      if(scene.observation)TrailLight.vignette(main,scene.observation);
    }
    if(scene.focus||w){
      main.save();main.globalAlpha=w?.65:smooth(scene.focus);
      main.fillStyle=scope;main.fillRect(0,0,1920,1080);main.restore();
    }
  }
  function paint(){
    sound.setNight(scene.sun.night,journey.warmth);
    sound.setEnvironment(scene);
    // Full-screen memories already paint every pixel. Only the opening
    // seconds beside the fallen animal still use the live terrain.
    const m=scene.tale.modal;
    if(m?.film&&(m.film!=='ending'||m.time>=5.1)){ui.render();return}
    // A northward approach can leave too little ground below the speaker
    // for the text box. Shift only the rendered patch, never the field camera.
    const shot=scene.conversation.view();
    const extra=shot?max(0,ceil(shot.y+shot.h-VH)):0;
    if(extra){
      const y=cam.y;
      cam.y+=extra;shot.y-=extra;
      try{paintField(shot)}finally{cam.y=y}
    }else paintField(shot);
    ui.render();
  }
  function paintField(shot){
    const t=scene.now;
    g.save();g.translate(-cam.x,-cam.y);
    Marsh.paint(g,t,cam,scene.sun.p);
    Weather.ground(g,scene);
    Crossings.draw(g,cam);
    journey.ground(g);
    const portrait=scene.meals.wheel||scene.meals.cook;
    const dialogue=scene.conversation;
    const local=[];
    Doyun.append(scene,local);Villagers.append(scene,local);
    const shaded=[...animals,...local.filter(a=>!a.house&&dialogue.weight<.6)];
    if(dialogue.person)shaded.push(dialogue.person);
    if(!scene.arriving&&!journey.mounted&&!journey.rest&&!portrait)shaded.push(dialogue.actor||hero);
    Daylight.shade(g,scene,shaded);
    if(cam.x<Arrival.park.x+50&&cam.y+VH>Arrival.park.y-8)Arrival.tracks(g,scene.intro);
    const gaps=scene.arriving||scene.work?[]:Trails.paint(g,scene);
    if(dialogue.actor){
      gaps.push(opening(dialogue.person),{x:dialogue.actor.x,y:dialogue.actor.y-12,rx:30,ry:42,amount:.96});
    }
    scene.tale.ground(g,gaps);
    if(scene.tale.modal?.film==='ending'&&scene.tale.q.fallen){
      const a=scene.tale.q.fallen;
      gaps.push({x:a.x,y:a.y-12,rx:85,ry:48,amount:1});
    }
    for(let r of rings){
      let w=R(3+(1-r.life/.7)*12);
      g.globalAlpha=max(0,r.life*.95);
      for(let a=0;a<42;a++){
        if(a%7<5)box(r.x+cos(a*.15)*w,r.y+sin(a*.15)*w*.37,2,1,'#fffbe0');
      }
      g.globalAlpha=1;
    }
    const target=scene.approach;
    if(target&&!scene.paused){
      const d=dist(target,hero);
      for(let k=18+(t*14)%6;k<d-17;k+=6){
        const xx=hero.x+(target.x-hero.x)*k/d,yy=hero.y+(target.y-hero.y)*k/d;
        box(xx,yy,2,1,'#fff3baa4');
      }
    }
    if(walkTo){
      const {x,y}=walkTo;
      for(let k=0;k<18;k++)box(x+cos(k*.35)*6,y+sin(k*.35)*3,2,1,'#fff5cb');
    }
    for(const p of particles)if(p.ground){
      const q=max(1,R(p.size*p.life/p.l));
      box(p.x,p.y,q,q,p.color);
    }
    const actors=animals.filter(a=>a.x>cam.x-25&&a.x<cam.x+505&&a.y>cam.y-6&&a.y<cam.y+310+a.flight&&(!(scene.work||scene.meals.cook)||dist(a,hero)>40));
    for(const b of scene.bodies)if(b!==scene.work?.body)actors.push(b);
    const sleeping=journey.rest?.sleep&&journey.rest.t>.78&&journey.rest.t<4.4;
    if(!scene.arriving&&!journey.mounted&&!sleeping&&!dialogue.actor)actors.push(hero);
    const vehicle=scene.arriving?Arrival.park:car;
    if(vehicle.x>cam.x-75&&vehicle.x<cam.x+555&&vehicle.y>cam.y-48&&vehicle.y<cam.y+335)actors.push(vehicle);
    for(const o of journey.camps){
      if(o.x>cam.x-50&&o.x<cam.x+530&&o.y>cam.y-28&&o.y<cam.y+330)actors.push(o);
    }
    actors.push(camp,...local);
    scene.tale.append(actors);Dens.append(scene,actors);Discoveries.append(scene,actors);
    Marsh.depth(g,t,cam,actors,a=>{
      if(a===vehicle){
        g.save();
        const behind=o=>o&&o.y<a.y&&o.y>a.y-44&&abs(o.x-a.x)<44;
        if(!scene.arriving&&!journey.mounted&&(behind(hero)||behind(scene.hover)||scene.bodies.some(behind)))g.globalAlpha=.42;
        if(scene.arriving)Arrival.draw(hunterLayer(a.x-54,a.y,171,92),scene.intro,!!scene.tutorial&&!scene.tutorial.first);
        else Arrival.vehicle(journey.mounted?hunterLayer(a.x,a.y,90,82):g,car,t,scene.sun.night+scene.sun.amber*.27);
        g.restore();
      }else if(a.companion){
        oval(a.x,a.y,9,2,'#35282355');
        Doyun.draw(hunterLayer(a.x,a.y-14,24,24),a.x,a.y,t,a);
      }
      else if(a.taleProp)scene.tale.prop(g,a);
      else if(a.point===true)Discoveries.draw(g,scene,a);
      else if(a.lair===true)Dens.paint(g,scene,a);
      else if(a.village)Villagers.paint(a.house?g:hunterLayer(a.x,a.y-18,19,25),scene,a);
      else if(a.field){
        g.save();
        if(!journey.rest&&hero.y<a.y&&dist(hero,a)<36)g.globalAlpha=.52;
        Campsite.outpost(g,a,t,scene.sun.night);
        g.restore();
      }else if(a===camp){
        g.save();
        if(!journey.rest&&hero.y<camp.y&&dist(hero,camp)<31)g.globalAlpha=.53;
        Campsite.draw(g,camp.x,camp.y,t,scene.sun.night);
        if(!scene.tutorial)Campsite.trophy(g,scene.frontier.trophy,camp.x-36,camp.y+4);
        g.restore();
      }else if(a.fall!==undefined)drawBody(a);
      else if(a!==hero||!scene.work&&!portrait)drawActor(a,t);
    },opening,scene.arriving||sleeping?null:journey.mounted?car:hero,gaps);
    Marsh.canopy(g,t,scene.day,hero,cam,scene.sun.p);
    Flock.draw(g,scene);
    scene.tale.cat?.air(g);SnowCabin.air(g,scene);
    if(dialogue.actor)dialogue.actors(g,hunterLayer);
    if(scene.meals.wheel){
      const {dx,dy}=CampArt.view(scene);
      g.save();g.translate(dx,dy);drawActor(hero,t);g.restore();
    }
    if(scene.meals.cook)CampArt.draw(g,scene,hunterLayer);
    if(scene.work){
      drawBody(scene.work.body);
      oval(hero.x,hero.y,10,2,'#36292066');
      Hunter.drawWork(hunterLayer(hero.x,hero.y),hero,scene.work.t);
    }
    for(let m of missiles){
      for(let j=13;j>=0;j--){
        box(m.x-j*m.dx,m.y-j*m.dy,2,1,j<6?'#fff4bb':j<10?'#ffd15c':'#feda7759');
      }
      box(m.x-1,m.y-1,3,3,'#fff9df');
    }
    for(let s of sparks){
      const w=R(4+s.age*62);
      for(let a=0;a<32;a++){
        if(a%4!==0)box(s.x+cos(a*.196)*w,s.y+sin(a*.196)*w,1,1,s.age<.13?'#fffce7':'#ffe183a1');
      }
    }
    for(let p of particles){
      if(p.ground)continue;
      const q=max(1,R(p.size*p.life/p.l));
      if(p.star){box(p.x-q,p.y,q*2+1,1,p.color);box(p.x,p.y-q,1,q*2+1,p.color)}
      else box(p.x,p.y,q,q,p.color);
    }
    g.restore();Daylight.weather(g,scene);Weather.air(g,scene);
    drawView(shot);
  }
  function aimEvent(e){
    const r=canvas.getBoundingClientRect();
    const view=scene.conversation.view();
    pointer.sx=(view?.x||0)+(e.clientX-r.left)*(view?.w||480)/r.width;
    pointer.sy=(view?.y||0)+(e.clientY-r.top)*(view?.h||270)/r.height;
    pointer.x=cam.x+pointer.sx;pointer.y=cam.y+pointer.sy;
    pointer.inside=true;pointer.touch=e.pointerType==='touch';
    if(scene.mode==='play')inputClock=1;
  }
  function guiPoint(e){
    const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*540/r.height];
  }
  canvas.addEventListener('wheel',e=>{
    if(atlas.opened){e.preventDefault();atlas.wheel(...guiPoint(e),e.deltaY)}
  },{passive:false});
  canvas.addEventListener('pointermove',e=>{
    if(scene.tale.modal){canvas.style.cursor=scene.tale.move(...guiPoint(e))?'pointer':'default';return}
    if(scene.book.opened){canvas.style.cursor=scene.book.move(...guiPoint(e))?'pointer':'default';return}
    if(journey.panel){canvas.style.cursor=JourneyUI.move(journey,...guiPoint(e))?'pointer':'default';return}
    if(atlas.opened){atlas.move(...guiPoint(e));return}
    if(!scene.paused&&!scene.shop&&!scene.arriving&&playMode()){
      const m=scene.meals,[x,y]=guiPoint(e);
      m.hot=ui.mealAt(x,y);
      if(m.wheel)m.point(x,y);
      if(m.modal||m.action||m.hot){pointer.inside=false;return}
    }
    if(stick.id===e.pointerId){
      const r=canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)*480/r.width-stick.x,y=(e.clientY-r.top)*270/r.height-stick.y;
      let d=hypot(x,y);
      stick.run=d>32;
      if(d>3){stick.dx=x/d;stick.dy=y/d;begin()}else stick.dx=stick.dy=0;
    }else aimEvent(e);
  });
  canvas.addEventListener('pointerleave',()=>{
    pointer.inside=false;scene.meals.hot='';
    if(scene.meals.wheel)scene.meals.wheel.selected=null;
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  // A touch that closes a canvas panel must not click the newly exposed
  // HTML button underneath it. The pointer handlers already consumed it.
  canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  canvas.addEventListener('pointerdown',e=>{
    e.preventDefault();
    if(!playMode()||scene.paused||scene.shop||scene.tutorial?.result||scene.peril.revive)return;
    if(scene.tale.modal){scene.tale.press(...guiPoint(e),e.button);return}
    if(atlas.opened){
      canvas.setPointerCapture(e.pointerId);
      const action=atlas.press(...guiPoint(e),e.button);
      if(action==='close')toggleMap();
      else if(action==='book')readFromMap();
      return;
    }
    if(scene.book.opened){
      if(e.button===2)scene.book.close();else scene.book.press(...guiPoint(e));return;
    }
    if(journey.panel){JourneyUI.press(journey,...guiPoint(e));return}
    if(journey.busy)return;
    if(scene.arriving){aimEvent(e);disembark();return}
    const meals=scene.meals;
    if(meals.action)return;
    const [x,y]=guiPoint(e),mealButton=ui.mealAt(x,y);
    if(e.button===0&&Threats.press(scene,x,y))return;
    if(meals.modal||mealButton&&e.button===0){
      pointer.touch=e.pointerType==='touch';
      if(meals.wheel)meals.point(x,y);
      if(e.button===2)meals.act('close');
      else if(meals.wheel)meals.act('choose');
      else if(mealButton){
        if(mealButton==='drink')canvas.setPointerCapture(e.pointerId);
        meals.act(mealButton);
      }
      return;
    }
    if(scene.work){if(e.button===0)pelts.judge();return}
    ctrlTap=0;aimEvent(e);
    if(scene.lens){
      if(e.button===2||pointer.touch&&hypot(pointer.sx-240,pointer.sy-135)>117)closeLens();
      else if(e.button===0)lensClick();
      return;
    }
    if(e.button===2){
      if(car.driving)hint('관찰하려면 먼저 지프에서 내리세요.');
      else toggleLens();
      return;
    }
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    if(car.driving){
      if(pointer.sx>166&&pointer.sx<314&&pointer.sy>237&&pointer.sy<260)journey.open();
      else if(pointer.touch&&stick.id===null){stick.id=e.pointerId;stick.x=pointer.sx;stick.y=pointer.sy}
      return;
    }
    if(!scene.tutorial){
      if(scene.book.clickField(x,y)||scene.tale.clickField(x,y))return;
      const person=!scene.tracking&&Villagers.at(scene,pointer.x,pointer.y);
      if(person&&person!==scene.tale.near()){scene.book.open(person);return}
      if(scene.tale.interact(pointer.x,pointer.y))return;
      const point=Discoveries.near(scene);
      if(point&&!scene.tracking&&abs(pointer.x-point.x)<40&&pointer.y<=point.y+14&&pointer.y>=point.y-76&&Discoveries.read(scene,point))return;
      const resident=!scene.tracking&&Villagers.near(scene);
      if(resident&&abs(pointer.x-resident.x)<27&&abs(pointer.y-resident.y+18)<28){
        scene.book.open(resident);return;
      }
    }
    let target=scene.fieldDone?null:underCursor(pointer.x,pointer.y);
    const body=pelts.select(pointer.x,pointer.y,false);
    if(e.button===0&&body&&!target){approach(body);return}
    if(e.button===0&&target){
      if(pointer.touch)toggleLens();
      else hint('우클릭으로 1인칭 시야를 열어 관찰하세요.',2);
      return;
    }
    const place=!scene.tutorial&&journey.prompt();
    if(place&&e.button===0){
      const dy=place.y-cam.y;
      const y=dy<(place===car?89:77)?dy+18:dy-(place===car?56.5:42.5);
      const pressed=Math.abs(pointer.x-place.x)<21&&Math.abs(pointer.sy-y)<9;
      if(pressed||Math.abs(pointer.x-place.x)<36&&pointer.y>=place.y-(place===car?45:31)&&pointer.y<=place.y+6){
        journey.open(place);return;
      }
    }
    const mark=!scene.tutorial&&scene.homeMarker;
    if(e.button===0&&mark&&abs(pointer.sx*2-mark.x)<23&&abs(pointer.sy*2-mark.y)<20){returnHome();return}
    if(!scene.tutorial&&e.button===0&&!target&&dist(pointer,camp)<28){returnHome();return}
    if(scene.tutorial&&scene.tracking){
      const site=Quests.next(scene.quest);
      if(site&&dist(pointer,site)<(pointer.touch?21:14)&&readTrack(Tutorial.evidence(scene)))return;
    }
    if(!scene.tutorial&&pointer.touch&&scene.tracking&&!target&&readTrack(roaming.near(pointer.x,pointer.y,11)))return;
    if(pointer.touch&&!target){
      scene.approach=null;
      scene.returning=false;
      if(pointer.sx<160&&stick.id===null){stick.id=e.pointerId;stick.x=pointer.sx;stick.y=pointer.sy;return}
      walkTo=Land.route(hero,pointer);begin();return;
    }
    if(!scene.tutorial&&e.button===0&&!target&&scene.tracking){
      const b=roaming.near(pointer.x,pointer.y,pointer.touch?12:8);
      if(b){
        if(!readTrack(b))hint('붉은 흔적에서 3 m 안쪽에 잠시 멈추세요.',1.8);
        return;
      }
    }
    // All field interactions above take priority over walking.
    scene.approach=null;scene.returning=false;
    walkTo=Land.route(hero,pointer);
    groundHeld=true;begin();
  });
  function release(e){
    if(atlas.opened){atlas.drop(...guiPoint(e));return}
    if(canvas.hasPointerCapture(e.pointerId))scene.meals.release('KeyF');
    if(stick.id===e.pointerId){stick.id=null;stick.dx=stick.dy=0;stick.run=false}
    else groundHeld=false;
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'];
  window.addEventListener('keydown',e=>{
    if(scene.awaitDeparture||scene.peril.revive&&!scene.paused)return;
    if(scene.tale.modal){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();if(!e.repeat)scene.tale.key(e.code);return;
    }
    if(scene.book.opened){
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();if(!e.repeat)scene.book.keyDown(e.code,e.shiftKey);return;
    }
    if(atlas.opened){
      if(atlas.editing){atlas.keyDown(e);return}
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();
      if(!e.repeat&&e.code==='KeyN'){readFromMap();return}
      if(!e.repeat&&e.code==='KeyL'&&!scene.tutorial&&!journey.mounted){toggleMap();scene.book.open(null,4);return}
      if(!e.repeat&&(e.code==='KeyM'||e.code==='Escape'))toggleMap();
      else atlas.keyDown(e);
      return;
    }
    if(e.metaKey)return;
    const k=e.code,m=scene.meals;
    if(!scene.paused&&!scene.shop&&playMode()&&!scene.arriving&&!scene.tutorial?.result&&
       !journey.panel&&(m.modal||m.action||['KeyI','KeyG','KeyF','KeyT','AltLeft','AltRight'].includes(k))){
      if(e.repeat){e.preventDefault();return}
      if(!e.ctrlKey&&(!e.altKey||k.startsWith('Alt')||m.wheel)&&m.keyDown(k)){
        e.preventDefault();return;
      }
      if(m.modal)return;
    }
    if(e.altKey)return;
    if(journey.panel){
      if(e.ctrlKey)return;
      e.preventDefault();if(!e.repeat)JourneyUI.keydown(journey,e.code);
      return;
    }
    if(e.target.tagName==='BUTTON'&&(k==='Enter'||k==='Space'))return;
    if(scene.paused&&!scene.resetAsked&&!e.ctrlKey&&!e.repeat&&ui.switchHelp(k)){
      e.preventDefault();return;
    }
    if(![...movement,'ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyC','KeyP','Escape','Space','KeyM','Enter','KeyE','KeyB','KeyR','KeyQ','KeyN','KeyL','KeyJ','KeyZ','KeyH'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    if(scene.tutorial?.result){
      if(k==='Enter'||k==='Escape'||k==='Space')leaveLesson();
      return;
    }
    if(k==='KeyM'){if(scene.arriving&&!scene.paused)disembark();toggleMap();return}
    if(scene.shop){
      if(k==='Escape'||k==='KeyB'){shop(false);return}
      if(k==='ArrowLeft'&&scene.page>0){scene.page--;ui.sync()}
      if(k==='ArrowRight'&&(scene.page+1)*Pelts.pageSize<scene.wallet.items.length){scene.page++;ui.sync()}
      return;
    }
    if(scene.paused&&scene.resetAsked){
      if(k==='Escape'||k==='KeyP'||k==='Enter'){scene.resetAsked=false;ui.sync()}
      return;
    }
    if(k==='Escape'||k==='KeyP'){pause(!scene.paused);return}
    if(scene.arriving&&!scene.paused){
      disembark();
      if(scene.tale.modal||k==='Enter'||k==='Space'||k==='KeyE')return;
    }
    if(!scene.paused&&playMode()&&journey.busy)return;
    if(!scene.paused&&playMode()&&car.driving){
      if(k==='KeyJ'||k==='KeyE')journey.open();
      else if(movement.includes(k))keys.add(k);
      else if(k==='KeyR')returnHome();
      return;
    }
    if(k==='Enter'){
      if(scene.paused||!playMode()||scene.fieldDone||scene.evening)proceed();else if(!scene.work)begin();
      return;
    }
    if(scene.paused||!playMode())return;
    if(scene.work){if(k==='KeyE')pelts.judge();return}
    if(scene.tutorial&&['KeyJ','KeyB','KeyR','Space'].includes(k))return;
    if(k==='KeyH'&&!scene.tutorial){Threats.aid(scene);return}
    if(scene.lens?.glass&&k==='KeyN'){closeLens();scene.book.open(null,2);return}
    if(k==='KeyZ'&&!scene.tutorial){
      if(Gear.rank(scene,'glass'))toggleLens(true);
      else hint('첫 관찰 의뢰를 마치거나 N 장비에서 쌍안경을 마련하세요.',3);
      return;
    }
    if(scene.lens){
      if(movement.includes(k)||k==='KeyR'||k==='KeyB')closeLens();
      else if(!k.startsWith('Shift')&&!k.startsWith('Control')&&k!=='KeyC')return;
    }
    if(k==='KeyL'){scene.book.open(null,4);return}
    if(k==='KeyN'){scene.book.open();return}
    if(k==='KeyJ'){journey.open();return}
    if(k==='KeyB'){shop(true);return}
    if(k==='KeyR'){returnHome();return}
    if(k==='KeyQ'){toggleTracking();return}
    if(k==='KeyE'){
      const body=pelts.select(hero.x,hero.y,true);
      if(scene.tutorial){
        if(body)approach(body);
        else readTrack(Tutorial.evidence(scene));
        return;
      }
      if(!body&&scene.tale.interact())return;
      if(!body&&!scene.tracking&&Discoveries.read(scene,Discoveries.near(scene)))return;
      if(!body&&!scene.tracking&&Villagers.near(scene)){scene.book.open(Villagers.near(scene));return}
      if(!body&&!scene.tracking&&!Requests.near(scene,hero.x,hero.y,26)&&!Quests.near(scene,hero.x,hero.y,26)&&journey.near()){journey.open();return}
      if(!body&&readTrack(Requests.near(scene,hero.x,hero.y,26)||Quests.near(scene,hero.x,hero.y,26)||scene.compared||scene.trace||roaming.near(hero.x,hero.y,26)))return;
      if(!body&&scene.tracking){hint('주변의 흔적에 더 가까이 다가가세요.');return}
      approach(body);return;
    }
    if(k.startsWith('Control')){
      ctrlTap=performance.now();
      window.addEventListener('beforeunload',confirmShortcutExit);
      hint('Ctrl + W는 탭 닫기예요. 은신 이동은 C로 하세요.',2.6);
    }else ctrlTap=0;
    if(k.startsWith('Shift')&&scene.lens&&!held('Shift'))fx('focus');
    keys.add(k);
    if(movement.includes(k))begin();
  });
  window.addEventListener('keyup',e=>{
    if(e.code.startsWith('Alt')&&scene.meals.wheel?.hold)e.preventDefault();
    scene.meals.release(e.code);
    if(e.code.startsWith('Control')&&keys.has(e.code)&&ctrlTap&&performance.now()-ctrlTap<240){
      stealthLock=!stealthLock;
    }
    keys.delete(e.code);
    if(e.code.startsWith('Control')&&!held('Control')){
      window.removeEventListener('beforeunload',confirmShortcutExit);
      if(scene.alert.startsWith('Ctrl + W'))scene.hintTime=0;
    }
  });
  function blur(){
    if(scene.awaitDeparture||scene.tale.modal||atlas.opened||scene.book.opened||journey.panel||scene.tutorial?.result)return;
    if(scene.mode==='play'&&!scene.shop)pause(true);
    else clearInput();
  }
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  document.addEventListener('fullscreenchange',()=>{
    if(scene.awaitDeparture)return;
    if(!document.fullscreenElement&&!scene.tale.modal&&!scene.paused&&playMode()&&!scene.shop&&!atlas.opened&&!scene.book.opened&&!journey.panel)pause(true);
    ui.sync();
  });
  // The game clock starts with the first playable frame, independently
  // of how long the film was loading or the title was on screen.
  let prev;
  function frame(now){
    let dt=prev===undefined?0:min(.12,max(0,(now-prev)/1000));prev=now;
    while(dt>.00001){const part=min(dt,1/60);update(part);dt-=part}
    if(scene.saveRequested)Expedition.save(scene);
    paint();requestAnimationFrame(frame);
  }
  // Start loading all three faces during the opening, before the first HUD frame.
  for(const font of [MenuArt.font(16),MenuArt.font(24),MenuArt.font(20,'journal')]){
    document.fonts.load(font,'갈빛 사냥꾼').catch(()=>{});
  }
  if(!scene.awaitDeparture)requestAnimationFrame(frame);
})();
