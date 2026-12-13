(() => {
  'use strict';
  const canvas=document.getElementById('game'), main=canvas.getContext('2d',{alpha:false});
  const field=Object.assign(document.createElement('canvas'),{width:480,height:270});
  // Composite the many small CPU-backed sprite slices locally, then send
  // a single low-resolution field to the full-size display each frame.
  const g=field.getContext('2d',{alpha:false,willReadFrequently:true});
  main.imageSmoothingEnabled=g.imageSmoothingEnabled=false;
  const {hypot,abs,min,max,sin,cos,round:R,ceil,floor:F,random}=Math;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const rand=(a,b)=>a+(b-a)*random();
  const pick=a=>a[F(random()*a.length)];
  const dist=(a,b)=>hypot(b.x-a.x,b.y-a.y);
  const stick={x:0,y:0,id:null,dx:0,dy:0};
  const pointer={x:286,y:128,sx:286,sy:128,inside:true,touch:matchMedia('(pointer:coarse)').matches};
  const keys=new Set();
  const sound=MarshAudio;
  const W=960,H=540,VW=480,VH=270;
  const cam={x:0,y:0,rawX:0,rawY:0},camp={x:265,y:221};
  const fx=(key,x=cam.x+240)=>sound.play(key,clamp((x-cam.x-240)/300,-1,1));
  const storage={
    get(key){try{return Number(localStorage.getItem('goldmarsh.'+key))||0}catch{return 0}},
    set(key,v){try{localStorage.setItem('goldmarsh.'+key,String(v))}catch{}}
  };
  const species={
    deer:{name:'사슴',points:150,center:14,notice:87,speed:57},
    rabbit:{name:'토끼',points:100,center:6,notice:71,speed:66},
    boar:{name:'멧돼지',points:120,center:9,notice:72,speed:44},
    crane:{name:'두루미',points:180,center:14,notice:91,speed:55}
  };
  const maps=[
    [['crane',76,146,1],['crane',107,167,-1],['deer',320,106,-1],['boar',149,83,1],['rabbit',159,211,1],['rabbit',357,194,-1]],
    [['crane',397,91,-1],['deer',151,94,1],['boar',332,143,-1],['deer',379,208,-1],['rabbit',248,80,-1],['rabbit',124,192,1]],
    [['deer',201,91,1],['boar',98,207,-1],['rabbit',149,140,1],['deer',307,198,-1],['crane',405,104,-1],['boar',329,95,-1]]
  ];
  const range=150;
  const bands=[
    {chance:0,label:'사정거리 밖',color:'#ff5549'},
    {chance:.5,label:'50%',color:'#ffdc36'},
    {chance:1,label:'100%',color:'#54f48e'}
  ];
  const bandFor=a=>{
    const d=dist(hero,a);
    return bands[d>range?0:d<=103+30*smooth(scene.focus)?2:1];
  };
  const wildlifeSpots=[
    ['deer',603,180],['rabbit',700,103],['boar',778,104],['rabbit',741,214],['deer',907,97],
    ['boar',665,307],['rabbit',889,420],['deer',759,452],['rabbit',554,360],
    ['rabbit',304,333],['deer',149,344],['boar',89,455],['rabbit',370,490],
    ['crane',531,76],['crane',840,223],['crane',900,304],['crane',163,408],['crane',350,430],['crane',506,501],['crane',44,312]
  ];
  const scene={pointer,stick,species,range,cam,camp,best:storage.get('best'),muted:!!storage.get('mute'),paused:false,mode:'ready',phase:0,now:0,labels:[],alert:'',hintTime:0};
  sound.mute(scene.muted);
  let hero, animals, particles, missiles, rings, respawns, sparks, goal, walkTo, inputClock=0, stageAge=0, shotQueue=0, freeze=0, rightHeld=false;
  let ui, ctrlTap=0, stealthLock=false;
  const pelts=Pelts.create(scene,fx,report,hint);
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
    keys.clear();rightHeld=false;ctrlTap=0;stealthLock=false;
    scene.approach=null;scene.returning=false;stick.id=null;stick.dx=stick.dy=0;
    goal=walkTo=null;scene.target=null;shotQueue=0;
  }
  function makeAnimal(kind,x,y,face,arrive=false) {
    return {kind,x,y,face,meta:species[kind],phase:rand(.1,7),state:'idle',time:rand(.55,2.9),vx:0,vy:0,flight:0,
      warning:0,calm:arrive?1.4:0,spawn:arrive?.32:0,step:0,alive:true};
  }
  function prepare(day) {
    clearInput();
    Object.assign(cam,{x:0,y:H-VH,rawX:0,rawY:H-VH});
    pointer.x=pointer.sx+cam.x;pointer.y=pointer.sy+cam.y;
    if(day===1)Object.assign(scene,{score:0,total:0,totals:{deer:0,boar:0,rabbit:0,crane:0},record:false,peak:0});
    stageAge=0;inputClock=0;freeze=0;scene.range=range;
    hero={...Arrival.spawn,face:1,up:true,down:false,cast:0,cool:0,moving:false,stride:0,roll:0,rest:0,sneak:false,step:0,dx:1,dy:0};
    animals=maps[day-1].map(a=>makeAnimal(...a));
    for(const [kind,x,y] of wildlifeSpots){
      if(animals.some(a=>hypot(x-a.x,y-a.y)<34))continue;
      animals.push(makeAnimal(kind,x,y,random()<.5?-1:1));
    }
    particles=[];missiles=[];rings=[];respawns=[];sparks=[];
    Object.assign(scene,{day,mode:'ready',paused:false,dayLength:[90,84,78][day-1],sun:Daylight.path(0),
      cold:false,hurt:0,warmth:1,home:false,evening:false,returning:false,band:null,quota:[8,10,12][day-1],caught:0,
      bodies:[],near:null,bodyHover:null,work:null,reward:null,fieldDone:false,focus:0,sight:{...pointer},shop:false,
      combo:0,chain:0,bonus:0,marks:animals,hero,labels:[],alert:'',hintTime:0,phase:0,hover:null});
    scene.arriving=true;scene.intro=0;scene.fullscreenError='';
    report(day+'일차, 남쪽 습지에 도착 중입니다. Enter로 건너뛰기.');
    sound.drive(0);
    ui?.sync();
  }
  function disembark(){
    sound.drive();
    scene.intro=Arrival.duration;scene.arriving=false;
    report(scene.day+'일차, 목표 '+scene.quota+'마리. 이동하거나 사냥하면 시작합니다.');
    updateAim();ui.sync();
  }
  function begin(){
    if(scene.mode==='ready'){scene.mode='play';fx('start');ui.sync()}
  }
  function pause(value) {
    if(!playMode()||scene.shop)return;
    scene.paused=value;scene.fullscreenError='';clearInput();ui.sync();
    if(scene.arriving)sound.drive(value?undefined:scene.intro);
    report(value?'일시정지':'계속하기');
  }
  function proceed(){
    if(scene.paused)pause(false);
    else if(scene.mode==='play'&&!scene.work&&(scene.fieldDone||scene.evening)){
      if(!scene.home)returnHome();
      else if(scene.fieldDone)finish();
      else hint('야영지에서 몸을 녹일 수 있습니다. 사냥 목표를 채워 돌아오세요.',3);
    }
    else if(scene.mode==='next')prepare(scene.day+1);
    else if(!playMode())prepare(1);
  }
  function toggleSound(){
    scene.muted=!scene.muted;sound.mute(scene.muted);
    if(scene.arriving&&!scene.paused)sound.drive(scene.intro);
    storage.set('mute',+scene.muted);ui.sync();fx('click');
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
    scene.shop=value;scene.receipt='';scene.page=0;
    clearInput();ui.sync();report(value?'습지 상인':'현장으로 돌아왔습니다.');
  }
  function sell(index){pelts.trade(index);ui.sync()}
  ui=MarshUI(main,scene,{
    merchant:()=>shop(true),closeShop:()=>shop(false),settle:proceed,
    backPage:()=>{scene.page--;ui.sync()},forwardPage:()=>{scene.page++;ui.sync()},
    ...Object.fromEntries([0,1,2,3].map(i=>['sell'+i,()=>sell(scene.page*Pelts.pageSize+i)])),
    all:()=>sell(-1),
    sound:toggleSound,menu:()=>pause(true),pause:()=>pause(false),expand:fullscreen,
    next:proceed,restart:()=>prepare(1)
  });
  prepare(1);
  function remember(){
    if(scene.score<=scene.best)return;
    scene.record=true;scene.best=scene.score;storage.set('best',scene.best);
  }
  function endHunt(){
    if(scene.fieldDone)return;
    scene.fieldDone=true;respawns=[];clearInput();
    scene.hover=null;scene.band=null;scene.chain=0;scene.hintTime=0;
    ui.sync();report('목표 달성. 해가 지기 전에 야영지로 돌아오세요.');
  }
  function finish(){
    const win=scene.warmth>0&&scene.home&&scene.fieldDone;
    scene.mode=win?(scene.day===3?'win':'next'):'lost';
    scene.bonus=win&&!scene.cold?300:0;
    scene.score+=scene.bonus;
    remember();clearInput();ui.sync();
    fx(win?'win':'lose');report((win?'야영지 복귀':'추위로 쓰러졌습니다')+' · '+scene.score+'점');
  }
  function returnHome(){
    if(!playMode()||scene.shop||scene.paused||scene.work)return;
    if(scene.home){hint('야영지 안에 있습니다.');return}
    clearInput();begin();scene.returning=true;
    walkTo={x:camp.x,y:camp.y+10};
    report('야영지로 이동 중');
  }
  function follow(dt){
    const k=1-Math.exp(-10*dt);
    cam.rawX+=(clamp(hero.x-240,0,W-VW)-cam.rawX)*k;
    cam.rawY+=(clamp(hero.y-164,0,H-VH)-cam.rawY)*k;
    cam.x=R(cam.rawX);cam.y=R(cam.rawY);
    pointer.x=cam.x+pointer.sx;pointer.y=cam.y+pointer.sy;
  }
  function daytime(dt){
    const phase=stageAge/scene.dayLength;
    scene.sun=Daylight.path(phase);
    if(phase>=.71&&!scene.evening){
      scene.evening=true;fx('dusk');ui.sync();
      report('해가 기울고 있습니다. R로 야영지에 복귀하세요.');
    }
    if(phase>=1&&!scene.cold){
      scene.cold=true;fx(scene.home?'home':'danger');ui.sync();
      report(scene.home?'야영지의 불가에서 안전합니다.':'밤이 되었습니다. 추위에 주의하세요.');
    }
    const near=dist(hero,camp)<=38;
    if(scene.home!==near){
      scene.home=near;ui.sync();
      if(near&&(scene.evening||scene.fieldDone||scene.returning)){
        fx('home');report('야영지 도착');
      }
    }
    scene.hurt=max(0,scene.hurt-dt*1.6);
    const previous=ceil(scene.warmth*5);
    if(near)scene.warmth=min(1,scene.warmth+dt*.2);
    else if(scene.cold)scene.warmth=max(0,scene.warmth-dt/22);
    if(ceil(scene.warmth*5)<previous){scene.hurt=1;fx('cold')}
    if(!scene.warmth)finish();
  }
  function updateAim(){
    const over=pointer.inside&&!pointer.touch&&!scene.work;
    scene.hover=over&&!scene.fieldDone?underCursor(pointer.x,pointer.y):null;
    scene.band=scene.hover?bandFor(scene.hover):null;
    scene.sight=scene.fieldDone?pointer:sightAt(pointer);
    scene.bodyHover=over&&!scene.hover?pelts.select(pointer.x,pointer.y,false):null;
  }
  function spawn(kind){
    const spots=kind==='crane'?[[405,85],[61,175],[105,145],[390,110],[71,137],[424,111],[49,201]]:
      [[93,79],[179,64],[247,69],[319,64],[356,122],[135,145],[416,165],[390,222],[110,217],[194,221],[294,224],[61,98],[439,182],[174,119],[284,94]];
    for(const [type,x,y] of wildlifeSpots)if((type==='crane')===(kind==='crane'))spots.push([x,y]);
    let best=-1,pt;
    for(let [sx,sy] of spots){
      const x=sx+rand(-9,9),y=sy+rand(-6,5),loc={x,y};
      if(dist(loc,camp)<47||kind!=='crane'&&Marsh.shore(x,y)<0)continue;
      let space=min(...animals.filter(a=>a.alive).concat(scene.bodies).map(a=>dist(a,loc)),80);
      let value=min(dist(hero,loc),162)+space*1.8+random()*27;
      if(x>cam.x-12&&x<cam.x+492&&y>cam.y-8&&y<cam.y+286)value-=96;
      if(value>best){best=value;pt=loc}
    }
    if(!pt)pt={x:193,y:75};
    const a=makeAnimal(kind,pt.x,pt.y,pt.x<W/2?1:-1,true);
    animals.push(a);burst(a.x,a.y,6,Marsh.wet(a.x,a.y)?'water':'leaves');
  }
  function underCursor(x,y) {
    let best=Infinity, result=null;
    for(let a of animals) {
      if(!a.alive)continue;
      const [w,h]=Wildlife.sizes[a.kind], xx=abs(a.x-x),yy=y-(a.y-a.flight);
      const pad=pointer.touch?7:3;
      if(xx>w*.5+pad+1||yy>pad+1||yy< -h-pad-1)continue;
      const s=hypot(xx,yy+a.meta.center);
      if(s<best){result=a;best=s}
    }
    return result;
  }
  function nearest(){
    let a=null,d=Infinity;
    for(let b of animals)if(b.alive&&dist(b,hero)<d){a=b;d=dist(b,hero)}
    return a;
  }
  function aim(a){
    return {x:a.x,y:a.y-(a.meta?.center||0)-(a.flight||0)};
  }
  function pointFace(vx,vy) {
    if(abs(vx)>.08)hero.face=vx>0?1:-1;
    hero.up=vy<-.37;hero.down=vy>.68;
  }
  // One band controls both the hover feedback and the roll at release.
  function sightAt(point){
    const d=hypot(point.x-hero.x,point.y-hero.y+13);
    const instability=smooth(clamp((d-75)/85,0,1));
    const sway=instability*11*(1-scene.focus),t=scene.now;
    return {x:point.x+sway*(.78*sin(t*4.9+.5)+.32*cos(t*2.2)),
      y:point.y+sway*(.66*cos(t*4.1)+.44*sin(t*2.8)),instability};
  }
  function shoot({animal,point,band}){
    const p=hero;
    p.sneak=sneaking();
    const hit=band&&(band.chance===1||band.chance===.5&&random()<.5);
    const to=animal?aim(animal):sightAt(point);
    const ax=to.x-p.x,ay=to.y-p.y+13;
    const span=hypot(ax,ay)||1,dx=ax/span,dy=ay/span;
    pointFace(dx,dy);
    if(animal&&!hit){
      const offset=(random()>.5?1:-1)*(Wildlife.sizes[animal.kind][0]*.5+11);
      to.x-=dy*offset;to.y+=dx*offset;
    }else if(!animal&&span>range){
      to.x=p.x+dx*range;to.y=p.y-13+dy*range;
    }
    const x=p.x+dx*8,y=p.y-13+dy*6;
    missiles.push({x,y,sx:x,sy:y,tx:to.x,ty:to.y,age:0,hit:hit?animal:null,
      duration:.065+min(span,range)/1140,dx,dy,stealth:p.sneak,far:!!animal});
    p.cast=.21;p.cool=.47;
    fx('cast',p.x);goal=null;walkTo=null;shotQueue=0;
  }
  function requestShot(target){
    if(!target||!playMode()||scene.paused||scene.shop||scene.work||scene.fieldDone)return;
    const animal=target.kind?target:underCursor(target.x,target.y);
    const band=animal?bandFor(animal):null;
    if(band?.chance===0){
      fx('click');hint('사정거리 밖입니다. 더 가까이 이동하세요.',1.35);
      goal=null;shotQueue=0;return;
    }
    // Keep the probability shown on click for queued shots, even during a camera pan.
    begin();walkTo=null;scene.returning=false;scene.approach=null;
    goal={animal,point:target,band};shotQueue=.68;
    if(hero.cool<=0&&hero.roll<=0)shoot(goal);
  }
  function approach(b){
    if(!b){hint('쓰러진 동물 가까이에서 E를 누르세요');return}
    if(hero.roll>0||scene.work||scene.shop||scene.paused||!playMode())return;
    let face=hero.x<=b.x?1:-1;
    if(b.x<36)face=-1;if(b.x>W-36)face=1;
    clearInput();scene.hintTime=0;scene.reward=null;
    scene.approach=b;
    walkTo={x:b.x-14*face,y:b.y+1};
  }
  function workIfReady(){
    const b=scene.approach;
    if(!b||!walkTo||dist(hero,walkTo)>1.6||b.fall<1||missiles.length||hero.roll)return;
    hero.x=walkTo.x;hero.y=walkTo.y;
    clearInput();pelts.start(b);scene.work.side=b.x-cam.x<240?1:-1;ui.sync();
  }
  function roll(){
    if(!playMode()||scene.paused||hero.rest>0||scene.work||scene.shop)return;
    scene.approach=null;scene.returning=false;
    begin();let [x,y]=moveDir();
    if(!x&&!y){x=pointer.x-hero.x;y=pointer.y-hero.y+12}
    if(!x&&!y)x=hero.face;
    const length=hypot(x,y);hero.dx=x/length;hero.dy=y/length;
    hero.roll=1;hero.rest=1.6;pointFace(hero.dx,hero.dy);
    walkTo=null;goal=null;fx('dash',hero.x);
    burst(hero.x,hero.y,8,Marsh.wet(hero.x,hero.y)?'water':'dust');
  }
  function moveDir(){
    let x=+(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.dx;
    let y=+(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'))+stick.dy;
    const scale=hypot(x,y)||1;return [x/scale,y/scale];
  }
  function playerStep(dt){
    const p=hero;
    let [x,y]=moveDir();
    p.cool=max(0,p.cool-dt);p.cast=max(0,p.cast-dt);p.rest=max(0,p.rest-dt);p.step-=dt;
    p.sneak=sneaking()&&!p.roll;
    if(rightHeld)walkTo={x:clamp(pointer.x,18,W-18),y:clamp(pointer.y,46,H-20)};
    if(goal&&((goal.animal&&!goal.animal.alive)||(shotQueue-=dt)<0))goal=null;
    if(goal&&!p.roll&&!p.cool&&!scene.fieldDone)shoot(goal);
    if(x||y){walkTo=null;scene.returning=false;scene.approach=null}
    const dest=walkTo;
    if(dest&&!x&&!y){
      const d=dist(p,dest);
      if(d>1.5){x=(dest.x-p.x)/d;y=(dest.y-p.y)/d}
      else if(!scene.approach){walkTo=null;scene.returning=false}
    }
    const water=Marsh.wet(p.x,p.y);
    let speed=(p.sneak?27:64)*(water?.65:1);
    if(p.roll>0){
      speed=146*(.55+.7*sin(p.roll*Math.PI));x=p.dx;y=p.dy;
      p.roll=max(0,p.roll-dt/.31);
    }
    p.moving=!!(x||y);
    if(p.moving){
      if(p.cast<=0)pointFace(x,y);
      p.stride+=dt*speed*.245;
      p.x=clamp(p.x+x*dt*speed,18,W-18);p.y=clamp(p.y+y*dt*speed,46,H-20);
      if(p.step<=0){
        p.step=p.roll?.064:p.sneak?.45:.238;
        if(!p.roll&&!p.sneak)fx(water?'splash':'step',p.x);
        if(water)ripple(p.x,p.y);
        if(!p.sneak)burst(p.x,p.y,p.roll?4:2,water?'water':'dust');
      }
    }else if(p.cast<=0&&inputClock>0){
      const dx=pointer.x-p.x,dy=pointer.y-p.y+13,d=hypot(dx,dy)||1;
      pointFace(dx/d,dy/d);
    }
    scene.walk=walkTo;
  }
  function flee(a,from){
    if(a.state==='run'||a.state==='fly')return;
    const angle=Math.atan2(a.y-from.y,a.x-from.x)+rand(-.57,.57);
    a.state=a.kind==='crane'?'fly':'run';a.time=rand(1.05,1.75);a.warning=0;
    a.vx=cos(angle);a.vy=sin(angle)*.79;
    if(a.kind==='crane'){a.vx=a.x<W/2?-1:1;a.vy=rand(-.6,.18);a.time=5}
    a.calm=a.time+1.2;
    burst(a.x,a.y,6,Marsh.wet(a.x,a.y)?'water':'dust');
  }
  function spook(x,y,r){
    for(let a of animals)if(a.alive&&hypot(x-a.x,y-a.y)<r&&!a.calm&&!a.warning){
      a.warning=.4;a.state='idle';a.time=.48;a.from={x,y};
    }
  }
  function animalStep(a,dt){
    a.spawn=max(0,a.spawn-dt);a.calm=max(0,a.calm-dt);a.step-=dt;
    if(a.state==='fly')a.time=max(1,a.time);
    if(a.warning>0){
      a.warning-=dt;
      if(a.warning<=0)flee(a,a.from);
      return;
    }
    const alarm=(a.meta.notice+9*(scene.day-1))*(hero.sneak?.32:hero.roll?1.43:1);
    if(!a.calm&&dist(hero,a)<alarm&&(hero.moving||dist(hero,a)<alarm*.65)){
      a.warning=.52-.06*scene.day;a.from={x:hero.x,y:hero.y};a.state='idle';
      if(!animals.some(b=>b!==a&&b.warning>0))fx('alert',a.x);
      return;
    }
    a.time-=dt;
    if(a.time<=0){
      if(a.state==='walk'||a.state==='run'||random()<.23){
        a.state=pick(['idle','graze']);a.time=rand(1,3);a.vx=a.vy=0;
      }else{
        a.state='walk';a.time=rand(.75,2.25);let angle=rand(0,6.28);
        a.vx=cos(angle);a.vy=sin(angle)*.7;
      }
    }
    const fly=a.state==='fly', run=a.state==='run';
    if(!fly&&!run&&a.state!=='walk')return;
    const speed=(run||fly?a.meta.speed*(1+.16*(scene.day-1)):a.kind==='rabbit'?16:8)*dt;
    if(fly){
      a.flight=min(a.flight+dt*21,42);
      if(a.x< -18||a.x>W+18||a.y-a.flight<0||a.y>H+18){a.alive=false;respawns.push({wait:1,kind:'crane'});return}
    }else{
      let xx=a.x+a.vx*speed,yy=a.y+a.vy*speed;
      if(xx<33||xx>W-33)a.vx=xx<33?abs(a.vx):-abs(a.vx);
      if(yy<56||yy>H-39)a.vy=yy<56?abs(a.vy):-abs(a.vy);
      if(a.kind!=='crane'&&Marsh.shore(xx,yy)<1.2){
        let dx=Marsh.shore(xx+2,yy)-Marsh.shore(xx-2,yy),dy=Marsh.shore(xx,yy+2)-Marsh.shore(xx,yy-2);
        const d=hypot(dx,dy)||1;
        a.vx=dx/d;a.vy=dy/d;
      }
      if(a.kind==='crane'&&Marsh.shore(xx,yy)>7){
        const dx=Marsh.shore(xx-5,yy)-Marsh.shore(xx+5,yy);
        const dy=Marsh.shore(xx,yy-5)-Marsh.shore(xx,yy+5);
        const d=hypot(dx,dy)||1;
        a.vx=dx/d;a.vy=dy/d;
      }
      if(hypot(xx-camp.x,yy-camp.y)<43){
        const d=dist(a,camp)||1;
        a.vx=(a.x-camp.x)/d;a.vy=(a.y-camp.y)/d;
      }
      for(let b of animals)if(b!==a&&b.alive&&!b.flight&&dist(a,b)<23){
        let ang=Math.atan2(a.y-b.y,a.x-b.x);
        if(a.vx*cos(ang)+a.vy*sin(ang)<0){a.vx=cos(ang);a.vy=sin(ang)}
      }
    }
    if(abs(a.vx)>.05)a.face=Math.sign(a.vx);
    a.x+=speed*a.vx;a.y+=speed*a.vy;
    if(!fly){
      a.x=clamp(a.x,31,W-31);a.y=clamp(a.y,55,H-37);
      if(a.step<0&&Marsh.wet(a.x,a.y)){a.step=.65;ripple(a.x,a.y)}
      if(a.step<0&&run){a.step=.15;burst(a.x,a.y,2,'dust')}
    }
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
    a.alive=false;pelts.down(a);
    const pt=aim(a);
    burst(pt.x,pt.y,10,'score');
    sparks.push({x:pt.x,y:pt.y,age:0});
    fx('catch',pt.x);freeze=.042;
    scene.combo=scene.chain>0?scene.combo+1:1;scene.chain=4.5;
    scene.peak=max(scene.peak,scene.combo);
    const points=a.meta.points+min(5,scene.combo-1)*30+(stealth?40:0);
    scene.score+=points;scene.caught++;scene.total++;scene.totals[a.kind]++;remember();
    scene.labels.push({x:pt.x,y:pt.y-6,str:'+'+points,life:1.05,stealth});
    report(a.meta.name+' '+points+'점. '+scene.caught+' / '+scene.quota);
    respawns.push({wait:rand(1.35,2.4),kind:a.kind});
    spook(a.x,a.y,stealth?22:60);
    if(scene.caught>=scene.quota)endHunt()
  }
  function tickEffects(dt){
    for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=104*dt;p.life-=dt}
    particles=particles.filter(p=>p.life>0);
    rings=rings.filter(a=>(a.life-=dt)>0);sparks=sparks.filter(a=>(a.age+=dt)<.26);
    scene.labels=scene.labels.filter(a=>{a.y-=dt*18;return (a.life-=dt)>0});
  }
  function update(real){
    if(scene.paused||scene.shop||!playMode())return;
    if(scene.arriving){
      const before=scene.intro;
      scene.intro+=real;scene.now+=real;
      for(const [at,event] of Arrival.cues){
        if(before<at&&scene.intro>=at)fx(event,Arrival.park.x);
      }
      if(scene.intro>=Arrival.duration)disembark();
      return;
    }
    if(freeze>0){freeze-=real;return}
    const wantFocus=held('Shift')&&!scene.work&&!scene.fieldDone&&!hero.roll;
    scene.focus=clamp(scene.focus+(wantFocus?real/.8:-real/.46),0,1);
    const dt=real*(1-.72*smooth(scene.focus));
    scene.now+=dt;
    scene.hintTime-=real;
    if(scene.reward&&(scene.reward.life-=real)<=0)scene.reward=null;
    if(scene.mode==='ready'){hero.sneak=sneaking();updateAim();return}
    tickEffects(dt);pelts.step(dt);
    if(scene.work){
      if(pelts.workStep(real)){clearInput();ui.sync()}
      return;
    }
    stageAge+=real;scene.phase=stageAge;
    scene.chain=max(0,scene.chain-real);
    playerStep(real);
    follow(real);daytime(real);
    if(!playMode())return;
    workIfReady();
    if(scene.work)return;
    for(let a of animals)if(a.alive)animalStep(a,dt);
    for(let m of missiles){
      m.age+=real;
      const s=min(1,m.age/m.duration);
      if(m.hit){const pos=aim(m.hit);m.tx=pos.x;m.ty=pos.y}
      m.x=m.sx+(m.tx-m.sx)*s;m.y=m.sy+(m.ty-m.sy)*s-5*sin(Math.PI*s);
      if(s>=1){
        const struck=m.hit;
        if(struck)capture(struck,m.stealth);
        else{
          fx('miss',m.x);const wet=Marsh.wet(m.x,m.y);
          burst(m.x,m.y,6,wet?'water':'dust');if(wet)ripple(m.x,m.y);
          spook(m.x,m.y,47);scene.chain=0;
          if(m.far&&scene.focus<.7)hint('먼 거리에서는 Shift를 길게 눌러 숨을 참으세요',2.1);
        }
      }
    }
    updateAim();
    missiles=missiles.filter(m=>m.age<m.duration);
    for(let i=animals.length-1;i>=0;i--)if(!animals[i].alive)animals.splice(i,1);
    respawns=respawns.filter(e=>{if((e.wait-=dt)>0){return true}spawn(e.kind);return false});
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
    const draw=()=>self?Hunter.draw(g,a,t):Wildlife.draw(g,a.kind,x,y-fly,a.face,a.state,t,a.phase);
    if(wet&&!fly){
      g.save();g.translate(0,y*1.6);g.scale(1,-.6);g.globalAlpha=.19;draw();g.restore();
      box(x-w*.84,y,R(w*1.72),1,'#f9f8ddbf');
      box(x-w*.5,y+2,R(w*.85),1,'#f9f8ddaf');
    }
    oval(x+2,y,w,2,wet?'#27434c40':'#372c274a');
    if(!fly)oval(x,y-1,w*.62,1,wet?'#34444c40':'#34262460');
    g.save();
    if(a.spawn)g.globalAlpha=min(1,1-a.spawn/.36);
    if(wet&&!fly){g.beginPath();g.rect(0,0,W,y-1);g.clip()}
    if(a.sneak)g.globalAlpha=.79;
    draw();g.restore();
    if(a.warning>0){
      box(x-2,y-Wildlife.sizes[a.kind][1]-11,5,10,'#402824');
      box(x-1,y-Wildlife.sizes[a.kind][1]-10,3,5,'#ffc23e');
      box(x-1,y-Wildlife.sizes[a.kind][1]-4,3,2,'#ffc23e');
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
    Wildlife.drawFallen(g,b.kind,b.x,y,b.face,b.fall,b.state);
    if(Marsh.wet(b.x,b.y))box(b.x-6,b.y+1,13,1,'#f3f6de97');
    g.restore();
  }
  function opening(a){
    if(a===hero)return {x:a.x,y:a.y-11,rx:30,ry:42,amount:.97};
    if(a===Arrival.park||a===camp||a.flight)return;
    const [w,h]=Wildlife.sizes[a.kind];
    const fallen=a.fall!==undefined;
    const focus=a===scene.hover||a===scene.bodyHover||a===scene.near||a===scene.approach;
    return {x:a.x,y:a.y-(fallen?5:h*.45),rx:w+7,ry:fallen?20:h+8,amount:focus?.92:fallen?.76:.64};
  }
  function drawView(){
    const w=scene.work;
    if(scene.arriving){
      const view=Arrival.camera(scene.intro);
      const width=VW/view.zoom,height=VH/view.zoom;
      const left=clamp(view.x-cam.x-width/2,0,VW-width);
      main.drawImage(field,left,VH-height,width,height,0,0,1920,1080);
    }else if(!w){
      main.drawImage(field,0,0,1920,1080);
    }else{
      const zoom=1+2.25*smooth(clamp(min(w.t/.56,(11.4-w.t)/.26),0,1));
      const width=480/zoom,height=270/zoom;
      const left=clamp(hero.x-cam.x-(.5-.19*w.side)*width,0,480-width);
      const top=clamp(hero.y-cam.y-height*.585,0,270-height);
      main.drawImage(field,left,top,width,height,0,0,1920,1080);
    }
    if(scene.focus||w){
      main.save();main.globalAlpha=w?.65:smooth(scene.focus);
      main.fillStyle=scope;main.fillRect(0,0,1920,1080);main.restore();
    }
  }
  function paint(){
    const t=scene.now;
    sound.setNight(scene.sun.night,clamp(1-dist(hero,camp)/115,0,1));
    g.save();g.translate(-cam.x,-cam.y);
    Marsh.paint(g,t,cam,scene.sun.p);
    Daylight.shade(g,scene,scene.arriving?animals:[hero,...animals]);
    if(cam.x<Arrival.park.x+50&&cam.y+VH>Arrival.park.y-8)Arrival.tracks(g,scene.intro);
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
    const actors=animals.filter(a=>a.x>cam.x-25&&a.x<cam.x+505&&a.y>cam.y-6&&a.y<cam.y+310+a.flight&&(!scene.work||dist(a,hero)>40));
    for(const b of scene.bodies)if(b!==scene.work?.body)actors.push(b);
    if(!scene.arriving)actors.push(hero);
    if(cam.x<Arrival.park.x+50&&cam.y+VH>Arrival.park.y-50)actors.push(Arrival.park);
    actors.push(camp);
    Marsh.depth(g,t,cam,actors,a=>{
      if(a===Arrival.park){
        g.save();
        const behind=o=>o&&o.y<a.y&&o.y>a.y-44&&abs(o.x-a.x)<44;
        if(!scene.arriving&&(behind(hero)||behind(scene.hover)||scene.bodies.some(behind)))g.globalAlpha=.42;
        Arrival.draw(g,scene.intro);
        g.restore();
      }else if(a===camp){
        g.save();
        if(hero.y<camp.y&&dist(hero,camp)<31)g.globalAlpha=.53;
        Campsite.draw(g,camp.x,camp.y,t,scene.sun.night);
        g.restore();
      }else if(a.fall!==undefined)drawBody(a);
      else if(a!==hero||!scene.work)drawActor(a,t);
    },opening,scene.arriving?null:hero);
    Marsh.canopy(g,t,scene.day,hero,cam,scene.sun.p);
    Flock.draw(g,scene);
    if(scene.work){
      drawBody(scene.work.body);
      oval(hero.x,hero.y,10,2,'#36292066');
      Hunter.drawWork(g,hero,scene.work.t);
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
    g.restore();Daylight.weather(g,scene);
    drawView();
    ui.render();
  }
  function aimEvent(e){
    const r=canvas.getBoundingClientRect();
    pointer.sx=(e.clientX-r.left)*480/r.width;pointer.sy=(e.clientY-r.top)*270/r.height;
    pointer.x=cam.x+pointer.sx;pointer.y=cam.y+pointer.sy;
    pointer.inside=true;pointer.touch=e.pointerType==='touch';
    if(scene.mode==='play')inputClock=1;
  }
  canvas.addEventListener('pointermove',e=>{
    if(stick.id===e.pointerId){
      const r=canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)*480/r.width-stick.x,y=(e.clientY-r.top)*270/r.height-stick.y;
      let d=hypot(x,y);
      if(d>3){stick.dx=x/d;stick.dy=y/d;begin()}else stick.dx=stick.dy=0;
    }else aimEvent(e);
  });
  canvas.addEventListener('pointerleave',()=>pointer.inside=false);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    e.preventDefault();sound.unlock();
    if(!playMode()||scene.paused||scene.shop)return;
    if(scene.arriving){aimEvent(e);disembark();return}
    if(scene.work){if(e.button===0)pelts.judge();return}
    ctrlTap=0;aimEvent(e);
    canvas.setPointerCapture(e.pointerId);
    let target=scene.fieldDone?null:underCursor(pointer.x,pointer.y);
    const body=pelts.select(pointer.x,pointer.y,false);
    if(e.button===0&&body&&!target){approach(body);return}
    const mark=scene.homeMarker;
    if(e.button===0&&mark&&abs(pointer.sx*2-mark.x)<23&&abs(pointer.sy*2-mark.y)<20){returnHome();return}
    if(e.button===0&&!target&&dist(pointer,camp)<28){returnHome();return}
    if(e.button===2||scene.fieldDone&&!pointer.touch){
      scene.approach=null;scene.returning=false;
      walkTo={x:clamp(pointer.x,18,W-18),y:clamp(pointer.y,46,H-20)};
      rightHeld=true;goal=null;begin();return;
    }
    if(pointer.touch&&!target){
      scene.approach=null;
      scene.returning=false;
      if(pointer.sx<160&&stick.id===null){stick.id=e.pointerId;stick.x=pointer.sx;stick.y=pointer.sy;return}
      walkTo={x:clamp(pointer.x,18,W-18),y:clamp(pointer.y,46,H-20)};goal=null;begin();return;
    }
    if(e.button===0)requestShot(target||{x:pointer.x,y:pointer.y});
  });
  function release(e){
    if(stick.id===e.pointerId){stick.id=null;stick.dx=stick.dy=0}
    else rightHeld=false;
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'];
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey)return;
    if(e.target.tagName==='BUTTON'&&e.code==='Enter')return;
    const k=e.code;
    if(![...movement,'ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyC','KeyP','Escape','Space','KeyF','KeyM','Enter','KeyE','KeyB','KeyR'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    sound.unlock();
    if(k==='KeyM'){toggleSound();return}
    if(scene.shop){
      if(k==='Escape'||k==='KeyB'){shop(false);return}
      if(k==='ArrowLeft'&&scene.page>0){scene.page--;ui.sync()}
      if(k==='ArrowRight'&&(scene.page+1)*Pelts.pageSize<scene.wallet.items.length){scene.page++;ui.sync()}
      return;
    }
    if(k==='Escape'||k==='KeyP'){pause(!scene.paused);return}
    if(scene.arriving&&!scene.paused){
      disembark();
      if(k==='Enter'||k==='Space'||k==='KeyF'||k==='KeyE')return;
    }
    if(k==='Enter'){
      if(scene.paused||!playMode()||scene.fieldDone||scene.evening)proceed();else if(!scene.work)begin();
      return;
    }
    if(scene.paused||!playMode())return;
    if(scene.work){if(k==='KeyE')pelts.judge();return}
    if(k==='KeyB'){shop(true);return}
    if(k==='KeyR'){returnHome();return}
    if(k==='KeyE'){approach(pelts.select(hero.x,hero.y,true));return}
    if(k.startsWith('Control')){
      ctrlTap=performance.now();
      window.addEventListener('beforeunload',confirmShortcutExit);
      hint('Ctrl + W는 탭 닫기입니다. 은신 이동은 C를 누르세요.',2.6);
    }else ctrlTap=0;
    if(k.startsWith('Shift')&&!scene.fieldDone&&!held('Shift'))fx('focus');
    keys.add(k);
    if(movement.includes(k))begin();
    if(k==='Space')roll();
    if(k==='KeyF'&&!scene.fieldDone){
      const a=nearest();
      if(a&&dist(hero,a)<=range)requestShot(a);
      else hint('조금 더 가까이 이동하세요.');
    }
  });
  window.addEventListener('keyup',e=>{
    if(e.code.startsWith('Control')&&keys.has(e.code)&&ctrlTap&&performance.now()-ctrlTap<240){
      stealthLock=!stealthLock;
    }
    keys.delete(e.code);
    if(e.code.startsWith('Control')&&!held('Control')){
      window.removeEventListener('beforeunload',confirmShortcutExit);
      if(scene.alert.startsWith('Ctrl + W'))scene.hintTime=0;
    }
  });
  function blur(){clearInput();if(scene.mode==='play'&&!scene.shop)pause(true)}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  document.addEventListener('fullscreenchange',()=>{
    if(!document.fullscreenElement&&!scene.paused&&playMode()&&!scene.shop)pause(true);
    ui.sync();
  });
  let prev=performance.now();
  function frame(now){
    let dt=min(.12,max(0,(now-prev)/1000));prev=now;
    while(dt>.00001){const part=min(dt,1/60);update(part);dt-=part}
    paint();requestAnimationFrame(frame);
  }
  document.fonts.load('32px Neo').catch(()=>{});
  requestAnimationFrame(frame);
})();
