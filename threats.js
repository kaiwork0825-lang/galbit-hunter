// Encounters stay in the wildlife simulation. A rush commits to a direction
// before the first stride, so leaving the line of attack actually works.
(() => {
  'use strict';
  const {min,max,round:R,hypot,abs,sin,cos,atan2}=Math;
  const {dist}=Ecology;
  // alert radius, stalking speed, reach, length of warning, damage, rush speed
  const table={
    wolf:[163,46,53,1.26,21,130],bear:[132,34,59,1.53,36,122],
    tiger:[188,50,67,1.25,35,155],leopard:[176,47,62,1.19,29,149],
    croc:[113,23,57,1.32,29,155],boar:[43,29,48,1.27,19,116]
  };
  const safe=s=>s.tutorial||s.arriving||s.mode!=='play'||s.journey.mounted||s.journey.busy||
    s.home||s.journey.shelter||Districts.reserve(s.hero.x,s.hero.y)||dist(s.hero,s.camp)<60;
  const reset=s=>{
    s.threat=null;s.peril={flash:0,grace:0,strike:0,pan:1,noise:0,report:'',status:0,aid:null,revive:null,calm:0};
  };
  function begin(s,dt){
    s.threat=null;
    const p=s.peril;
    p.safe=!!safe(s);p.count=0;
    p.noise=max(0,p.noise-dt);
  }
  function announce(s,a,action){
    const p=s.peril;
    if(!s.threat||dist(a,s.hero)<dist(s.hero,s.threat))s.threat=a;
    if(!action)return;
    p.report=a.meta.name+'  ·  '+action;p.status=2.4;
    // Give a player at the water's edge control as soon as danger is visible.
    if(s.meals.action&&['drink','fill'].includes(s.meals.action.type)){
      s.meals.held=false;s.meals.action=null;s.meals.persist();
    }
    document.getElementById('notice').textContent=p.report;
  }
  function wound(s,a,io){
    const p=s.peril,c=s.frontier;
    if(p.grace||p.safe||p.revive||s.lens?.shot)return;
    const hurt=table[a.kind][4];
    c.health=max(0,c.health-hurt);
    c.bleed=max(c.bleed,a.kind==='boar'?0:18);
    c.injury=max(c.injury,a.kind==='croc'||a.kind==='bear'?35:12);
    p.grace=2.4;p.strike=.42;p.pan=s.hero.x<a.x?-1:1;p.flash=1;p.status=3;
    p.report=a.meta.name+'에게 다쳤습니다.  −'+hurt;
    if(s.meals.action){s.meals.held=false;s.meals.action=null}
    if(s.lens){s.lens=null;s.focus=0}
    s.tracking=false;s.reading=s.approach=null;
    s.saveRequested=true;
    io.fx('maul',s.hero.x);io.burst(s.hero.x,s.hero.y-5,6,Marsh.wet(s.hero.x,s.hero.y)?'water':'dust');
    document.getElementById('notice').textContent=p.report;
  }
  function strike(s,a,io,par){
    const p=s.hero,b=a.pursuit,r=hypot(p.x-a.x,p.y-a.y)||1;
    b.stage='warn';b.t=par[3];b.dx=(p.x-a.x)/r;b.dy=(p.y-a.y)/r;
    b.span=min(par[2]+23,r+23);a.face=b.dx<0?-1:1;a.state='snarl';a.vx=a.vy=0;
    if(a.kind==='croc'){io.burst(a.x,a.y,8,'water');io.ripple(a.x,a.y)}
    io.fx(a.kind==='croc'?'snap':'snarl',a.x);
    announce(s,a,'옆으로 피하세요');
  }
  function retire(a,io,time=6){
    const data=a.pursuit;
    a.warning=a.suspicion=a.worry=0;
    a.pursuit=null;a.direct=false;a.hostileWait=time;a.calm=max(a.calm,time*.55);
    io.halt(a,'rest',1.5);
    if(data?.route.length)a.retreat=data.route;
  }
  function passable(a,x,y){
    if(x<Land.west+31||x>Land.east-31||y<Land.north+51||y>504||Terrain.reserve(x,y)||
       Districts.index(x,y)!==Districts.index(a.home.x,a.home.y)||Districts.reserve(x,y))return false;
    const d=Marsh.shore(x,y);
    return a.kind==='croc'?d>=-58&&d<22:d> -7;
  }
  function move(a,speed,dt,io,submerged=false){
    const x=a.x+speed*dt*a.vx,y=a.y+speed*dt*a.vy;
    if(!passable(a,x,y))return false;
    if(abs(a.vx)>.05)a.face=a.vx<0?-1:1;
    const route=a.pursuit?.route;
    if(route&&(!route.length||dist(route.at(-1),a)>5))route.push({x:a.x,y:a.y});
    io.walk(a,x,y,dt);
    if((a.step-=dt)<=0){
      const wet=Marsh.wet(x,y);
      if(wet)io.ripple(x,y);
      if(speed>60)io.burst(x,y,2,wet?'water':'dust');
      a.step=submerged?1.25:speed>60?.12:.42;
    }
    return true;
  }
  function step(s,a,elapsed,d,io){
    const par=table[a.kind];
    if(!par||s.tutorial)return false;
    const p=s.hero,u=s.peril,dt=min(.075,elapsed),croc=a.kind==='croc';
    if(a.hostileWait>0)a.hostileWait=max(0,a.hostileWait-elapsed);
    if(a.retreat?.length){
      const point=a.retreat.at(-1),len=dist(point,a);
      a.state=croc&&Marsh.wet(a.x,a.y)?'submerged':'walk';
      a.activity='return';
      if(len<.5)a.retreat.pop();
      else{
        const speed=min(22,len/dt);
        a.vx=(point.x-a.x)/len;a.vy=(point.y-a.y)/len;
        if(!move(a,speed,dt,io,croc))a.retreat.length=0;
        if(len<=speed*dt+.01)a.retreat.pop();
      }
      if(!a.retreat.length){a.retreat=null;io.halt(a,'rest',3)}
      return true;
    }
    const b=a.pursuit;
    if(d>326&&!b)return false;
    const awake=croc?!Fauna.night(s):a.kind==='boar'?a.area>0&&(Fauna.night(s)||p.running):Fauna.night(s);
    const reserved=Quests.target(s,a)||Requests.target(s,a)&&!!Requests.locked(s,a);
    const unsafe=!reserved&&!u.safe&&awake&&Districts.allowed(s,a.x,a.y)&&!a.young&&
      Districts.index(p.x,p.y)===Districts.index(a.home.x,a.home.y);
    const water=croc&&Marsh.shore(a.x,a.y)<1;
    if(b&&(!unsafe||d>273||dist(a,a.home)>340||a.direct&&a.warning>0)){
      retire(a,io,4);return true;
    }
    if(!b){
      if(unsafe&&!a.hostileWait&&!a.direct&&a.activity!=='flee'&&!a.calm&&u.count<2){
        const bank=croc?Marsh.shore(p.x,p.y):0;
        const loud=p.moving?(p.running?1.23:p.sneak?.53:1)*Gear.power(s,'boots'):.69;
        const reach=par[0]*a.temperament*(croc?s.meals.action||p.running?1:.78:loud);
        if(d<reach&&(!croc||bank<17)){
          a.pursuit={stage:'prowl',route:[{x:a.x,y:a.y}],t:0,swivel:a.id%2?1:-1,stuck:0};
          a.activity='stalk';a.goal=null;a.warning=a.suspicion=a.worry=0;a.direct=false;
          a.state=croc&&water?'submerged':'walk';a.face=p.x<a.x?-1:1;
          if(!u.noise){
            io.fx(croc?'wake':a.kind==='wolf'?'howl':'growl',a.x);
            u.noise=3;
          }
          announce(s,a,croc?'물결이 다가옵니다':'인기척을 눈치챘습니다');
          u.count++;return true;
        }
      }
      if(unsafe&&croc&&d<235&&!a.hostileWait&&a.activity!=='flee'){
        if(water){
          if(a.state!=='submerged')io.ripple(a.x,a.y);
          a.state='submerged';a.goal=null;a.activity='rest';
          if((a.step-=elapsed)<0){a.step=2.8+sin(a.id);io.ripple(a.x,a.y)}
          return true;
        }
        // A basking crocodile can still drift back into the river.
        if(d>42)return null;
      }else if(a.state==='submerged')io.halt(a,'rest',.75);
      if(unsafe&&!croc&&!a.hostileWait&&a.activity!=='flee'&&d>par[0]*.4){
        // Outside detection range continue to forage, rather than using
        // the prey's much larger flight response.
        return null;
      }
      return false;
    }
    if(b.stage==='recover'){
      if((b.t-=dt)<=0)retire(a,io,croc?11:8);
      return true;
    }
    if(u.count>=2){retire(a,io);return true}
    u.count++;announce(s,a);
    if(b.stage==='prowl'){
      b.t+=dt;
      if(d<par[2]&&b.t>.4){strike(s,a,io,par);return true}
      if(b.t>8||croc&&Marsh.shore(p.x,p.y)>25||b.stuck>1.35||d>par[0]*1.48){
        retire(a,io);return true;
      }
      const v=atan2(p.y-a.y,p.x-a.x)+(croc?0:min(.48,max(0,(d-par[2])*.009))*b.swivel);
      a.vx=cos(v);a.vy=sin(v);a.state=water?'submerged':d>82&&!croc?'run':'walk';
      const stride=croc?par[1]:par[1]*(d>82?1.29:1);
      if(b.t>.32&&d>=par[2]&&!move(a,stride,dt,io,croc)){
        b.stuck+=dt;b.swivel*=-1;
      }
    }else if(b.stage==='warn'){
      if((b.t-=dt)<=0){
        b.stage='rush';a.state='rush';a.vx=b.dx;a.vy=b.dy;
        io.fx(croc?'splash':'scatter',a.x);
      }
    }else if(b.stage==='rush'){
      const speed=par[5],moved=move(a,speed,dt,io);
      b.span-=speed*dt;
      const bite=dist(p,a)<(croc?21:a.kind==='wolf'?15:19);
      if(bite)wound(s,a,io);
      if(!moved||b.span<=0||bite){
        b.stage='recover';b.t=1.76;a.state='snarl';a.vx=a.vy=0;
        if(!bite){u.report=a.meta.name+'의 돌진을 피했습니다.';u.status=1.75}
      }
    }
    return true;
  }
  function heal(s){
    const c=s.frontier;
    if(c.supply.bandage<=0)return;
    c.supply.bandage--;c.injury=c.bleed=0;
    c.health=min(100,c.health+30+Gear.rank(s,'aid')*8);
    s.saveRequested=true;MarshAudio.play('bag');
    s.peril.report='붕대로 상처를 감쌌습니다.';s.peril.status=2.5;
  }
  function aid(s){
    const c=s.frontier;
    if(s.tutorial||!s.meals.available||s.meals.modal||s.meals.action||s.peril.revive)return false;
    const hint=m=>Requests.show(s,m,3);
    if(c.health>=100&&!c.bleed&&!c.injury){hint('현재 다친 곳이 없습니다.');return false}
    if(c.supply.bandage<1){hint('3단계 쉼터에서 붕대를 만들거나 불가에서 쉬세요.');return false}
    s.meals.bandage();return true;
  }
  function tick(s,dt){
    if(s.tutorial||s.mode!=='play')return;
    const c=s.frontier,u=s.peril;
    for(const key of ['status','strike','grace','flash'])u[key]=max(0,u[key]-dt);
    if(c.bleed>0){
      c.health=max(0,c.health-.8*min(dt,c.bleed));c.bleed=max(0,c.bleed-dt);
    }
    c.injury=max(0,c.injury-dt);
    if(c.health<=0||s.warmth<=0)return;
    if(s.home||s.journey.shelter){
      c.health=min(100,c.health+dt*2.2);c.bleed=0;
      c.injury=max(0,c.injury-3*dt);
    }
  }
  function hunter(g,s,draw){
    const p=s.hero,h=s.peril;
    if(!h.strike&&!h.revive){draw();return}
    const bend=h.revive?1:sin(h.strike/.42*Math.PI);
    g.save();g.translate(R(p.x),R(p.y));g.translate(R(h.pan*bend*4),0);
    g.rotate(h.pan*bend*(h.revive?1.44:.39));g.translate(-R(p.x),-R(p.y));draw();g.restore();
  }
  const aidRect=[710,71,235,41];
  function press(s,x,y){
    const p=s.peril;
    return p.aid&&x>=p.aid[0]&&x<p.aid[0]+p.aid[2]&&y>=p.aid[1]&&y<p.aid[1]+p.aid[3]&&aid(s);
  }
  function overlay(g,s,d){
    const p=s.peril,c=s.frontier,a=s.threat;
    if(!p||s.tutorial)return;
    p.aid=null;
    const {word,cut,rect,key}=d;
    if(p.revive){
      const r=p.revive,t=r.t;
      g.save();g.globalAlpha=min(1,t*.9,(4-t)*1.5);rect(0,0,960,540,'#140f14ed');
      word(r.cold?'꺼져 가는 온기':'멀어지는 숲의 소리',480,214,29,'#f2d99e');
      word('구조대가 본부로 데려갑니다.',480,271,20,'#fff2d6');
      word('의뢰와 짐은 그대로 보관됩니다.',480,309,16,'#d5c3a0');
      g.restore();return;
    }
    const wounded=c.health<99.99||c.bleed||c.injury;
    if(p.flash||wounded&&c.bleed){
      const grad=g.createRadialGradient(480,270,140,480,270,565);
      grad.addColorStop(0,'#6d190000');grad.addColorStop(.68,'#68110035');grad.addColorStop(1,'#ba2409dd');
      g.globalAlpha=min(1,p.flash+(c.bleed?.22+.08*sin(s.now*5):0));rect(0,0,960,540,grad);g.globalAlpha=1;
    }
    if(a?.alive||p.status>0){
      const active=a?.alive&&(a.storyAnimal?{stage:a.mode==='snarl'?'warn':a.mode}:a.pursuit),stage=active?.stage;
      const danger=stage==='warn'||stage==='rush';
      const str=active?Quests.bearing(s.hero,a)+'  ·  '+a.meta.name+'  '+max(1,Roaming.metres(s.hero,a))+' m':p.report;
      const prompt=danger?'옆으로 피하세요':active?a.kind==='croc'?'물가에서 물러서세요':'짐승이 다가옵니다':'';
      const full=!!prompt;
      const x=s.lens?368:702,y=s.lens?19:s.pointer.touch?122:72,w=242;
      cut(x,y,w,full?56:37,'#241913ed',5);
      rect(x+6,y,w-12,2,danger?'#ff743a':'#d9a756');
      const n=min(17,Math.floor(224/str.length));
      word(str,x+w/2,y+19,n,'#ffe6b3');
      if(full)word(prompt,x+w/2,y+40,16,danger?'#ff9264':'#f7cb8f');
    }
    if(s.lens||!wounded||s.meals.modal)return;
    const [x,,w,h]=aidRect,y=(s.pointer.touch?50:0)+(a?.alive||p.status>0?135:72);
    cut(x,y,w,h,'#291c18ef',4);rect(x+5,y,w-10,1,'#c99156');
    const col=c.bleed?'#ff9664':'#b8d091';
    word(c.bleed?'출혈':c.injury?'부상':'체력',x+11,y+15,15,col,'left');
    rect(x+11,y+26,113,6,'#614539');rect(x+11,y+26,R(c.health*1.13),6,col);
    word(Math.ceil(c.health)+' / 100',x+124,y+15,14,'#fce9c8','right');
    const on=s.meals.action?.type==='bandage';
    if(!on&&!s.pointer.touch)key(x+137,y+22,'H');
    word(on?'감는 중':'붕대 '+c.supply.bandage,x+189,y+21,15,'#ffeabb');
    p.aid=[x,y,w,h];
  }
  window.Threats={reset,begin,step,tick,wound,aid,heal,hunter,overlay,press,safe};
})();
