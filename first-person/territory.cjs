// Injected into the private 3D copy of Threats. Map units are 8 per metre.
// Reuse its valid ground, footprints, safety, damage and committed strike.
function territory(){
  // Look radius, time before a stationary hunter is pursued, outer
  // territory measured from first contact, rush speed in metres / second.
  const species={
    wolf:[14.8,3.75,24,10.6],bear:[12.8,4.17,21,9.8],
    croc:[10.65,3.36,15,11.7],tiger:[17.6,3.61,27,11.8],
    leopard:[16,3.54,25,11.4],boar:[5.6,2.74,13,8.6]
  };
  const reserve=(s,a)=>Quests.target(s,a)&&Quests.locked(s,a)||Requests.target(s,a)&&Requests.locked(s,a);
  const clear=(s,a)=>!s.grovePaths||s.grovePaths.sight(a,s.hero,.135);
  function leave(s,a,io,cooldown=5){
    const b=a.pursuit;
    if(b&&b.stage!=='recover'&&!s.threat&&!s.peril.strike&&!s.peril.safe){
      s.peril.report=a.meta.name+'  ·  경계를 풀고 돌아섭니다';s.peril.status=1.74
    }
    retire(a,io,cooldown);
    a.provoked=0
  }
  function returnHome(a,dt,io,croc){
    const point=a.retreat.at(-1),len=dist(point,a);
    if(len<.5)a.retreat.pop();
    else if(dt>0){
      const speed=min(croc?5.6:17.6,len/dt);
      a.state=croc&&Marsh.wet(a.x,a.y)?'submerged':'walk';
      a.activity='return';
      a.vx=(point.x-a.x)/len;a.vy=(point.y-a.y)/len;
      if(!move(a,speed,dt,io,croc))a.retreat.length=0;
      if(len<=speed*dt+.01)a.retreat.pop()
    }
    if(!a.retreat.length){a.retreat=null;io.halt(a,'rest',2.87)}
  }
  return function step(s,a,elapsed,d,io){
    const spec=species[a.kind];
    if(!spec||s.tutorial||a.storyAnimal)return false;
    const p=s.hero,u=s.peril,dt=min(.075,elapsed),croc=a.kind==='croc';
    const b=a.pursuit,par=table[a.kind];
    if(a.hostileWait>0)a.hostileWait=max(0,a.hostileWait-elapsed);
    if(a.provoked>0)a.provoked=max(0,a.provoked-elapsed);
    const struck=a.provoked>0;
    if(a.retreat?.length&&!struck){returnHome(a,dt,io,croc);return true}
    if(d>326&&!b)return false;
    const active=croc||a.kind==='wolf'||a.kind==='bear'||struck||
      (a.kind==='boar'?a.area>0&&(Fauna.night(s)||p.running):Fauna.night(s));
    const unsafe=active&&!u.safe&&!a.young&&!reserve(s,a)&&Districts.allowed(s,a.x,a.y)&&
      Districts.index(p.x,p.y)===Districts.index(a.home.x,a.home.y);
    const water=croc&&Marsh.shore(a.x,a.y)<1;
    const bank=croc?Marsh.shore(p.x,p.y):0;
    if(b){
      // Older saves can resume in the middle of a pursuit. Its former
      // first step also marks its original territory.
      const start=b.route?.[0]||a.home;
      if(!unsafe||d>spec[2]*8||dist(p,start)>spec[2]*8||dist(a,a.home)>343||
        croc&&bank>27||a.direct&&a.warning>0&&!struck){
        leave(s,a,io);return true
      }
    }
    if(!b){
      if(unsafe&&(!a.hostileWait||struck)&&!a.direct&&a.activity!=='flee'&&(!a.calm||struck)&&u.count<2){
        // A quiet hunter can watch the eyes from the story bank. Entering
        // the water, touching the muzzle or firing ends this opportunity.
        const story=s.tale?.guided&&s.tale.current?.id;
        // These two wolves are already fleeing a greater predator or
        // returning to their mate. Do not displace that behaviour from
        // the observation spot. Running up to them still draws a warning.
        const pack=(a.id===8712&&story==='pack'||a.id===8713&&story==='den')&&
          !Fauna.night(s)&&d>32&&!p.running;
        const quiet=!struck&&(pack||croc&&a.id===8711&&water&&bank>2&&d>26&&p.sneak&&!p.running&&!s.meals.action);
        const loud=p.running?1.12:p.sneak?.76:1;
        const reach=8*spec[0]*(1+.57*((a.temperament||1)-1))*loud;
        if(!quiet&&d<(struck?8*spec[2]*.91:reach)&&(!croc||bank<17)&&clear(s,a)){
          a.pursuit={stage:'guard',route:[{x:a.x,y:a.y}],t:0,swivel:a.id%2?1:-1,stuck:0,
            first:d,near:d,limit:reach,previous:d,pressure:0};
          a.activity='stalk';a.goal=null;a.warning=a.suspicion=a.worry=0;a.direct=false;
          a.state=water?'submerged':'alert';a.face=p.x<a.x?-1:1;a.vx=a.vy=0;
          if(!u.noise){
            if(a.kind==='wolf')s.wolfAlert(a);
            else io.fx(croc?'wake':'growl',a.x);
            u.noise=2.76
          }
          if(water)io.ripple(a.x,a.y);
          announce(s,a,'이쪽을 노려봅니다');
          u.count++;return true
        }
      }
      if(unsafe&&croc&&water&&d<235&&!a.hostileWait&&a.activity!=='flee'&&!a.direct&&!struck){
        if(a.state!=='submerged')io.ripple(a.x,a.y);
        a.state='submerged';a.vx=a.vy=0;a.goal=null;a.activity='rest';
        if((a.step-=elapsed)<0){a.step=2.8+sin(a.id);io.ripple(a.x,a.y)}
        return true
      }
      if(a.state==='submerged')io.halt(a,'rest',.75);
      // Do not let a predator pick up prey's much longer flight radius.
      // A missed shot can still startle it.
      if(unsafe&&!a.direct&&a.activity!=='flee')return null;
      return false
    }
    if(b.stage==='recover'){
      if((b.t-=dt)<=0)leave(s,a,io,croc?11:8);
      return true
    }
    if(u.count>=2){leave(s,a,io);return true}
    u.count++;
    if(b.stage==='guard'){
      b.t+=dt;
      b.near=min(d,b.near);
      const retreat=d-b.near,press=b.first-d,backing=d>b.previous+dt*2;
      b.previous=d;
      b.hidden=clear(s,a)?0:(b.hidden||0)+dt;
      if(!struck&&(retreat>17.6||d>b.limit+8.8||b.hidden>.75||croc&&bank>21)){
        leave(s,a,io,3.68);return true
      }
      a.face=p.x<a.x?-1:1;
      b.pressure=max(0,b.pressure+dt*(backing?-1.8:b.hidden?-.8:1));
      const wait=struck?.51:d<20?.81:press>11.6?1.07:spec[1];
      if(b.pressure<wait||b.t<.49||b.hidden){
        announce(s,a);return true
      }
      b.stage='prowl';b.t=0;
      a.activity='stalk'
    }
    if(b.stage==='prowl'){
      b.t+=dt;
      if(d<par[2]&&b.t>.16&&clear(s,a)){strike(s,a,io,par);return true}
      if(b.t>(croc?11.3:8.52)||b.stuck>1.16){leave(s,a,io);return true}
      const v=atan2(p.y-a.y,p.x-a.x)+(croc?0:min(.27,max(0,(d-par[2])*.007))*b.swivel);
      a.vx=cos(v);a.vy=sin(v);a.state=water?'submerged':croc?'walk':'run';
      const speed=croc?6.38+.45*sin(b.t*3.11):par[1]*(d>82?1.092:.89);
      if(d>=par[2]||!clear(s,a)){
        if(!move(a,speed*min(1,b.t*2.85),dt,io,croc)){b.stuck+=dt;b.swivel*=-1}
        else b.stuck=0
      }
    }else if(b.stage==='warn'){
      if((b.t-=dt)<=0){
        b.stage='rush';a.state='rush';a.vx=b.dx;a.vy=b.dy;b.burst=0;
        io.fx(croc?'splash':'scatter',a.x)
      }
    }else if(b.stage==='rush'){
      b.burst=(b.burst||0)+dt;
      const speed=8*spec[3]*min(1,.55+4.4*b.burst),moved=move(a,speed,dt,io);
      b.span-=speed*dt;
      // The nose is ahead of the moving centre. A hunter clear of the
      // shoulders cannot be struck by the tail or the flank.
      const dx=p.x-a.x,dy=p.y-a.y,front=dx*b.dx+dy*b.dy;
      const along=min(croc?14.8:a.kind==='wolf'?7.4:10.3,max(0,front));
      const bite=hypot(dx-along*b.dx,dy-along*b.dy)<(croc?6.42:a.kind==='wolf'?6.2:7.46)&&clear(s,a);
      if(bite)wound(s,a,io);
      if(!moved||b.span<=0||bite){
        b.stage='recover';b.t=1.76;a.state='snarl';a.vx=a.vy=0;
        if(!bite){u.report=a.meta.name+'의 돌진을 피했습니다.';u.status=1.75}
      }
    }
    announce(s,a);return true
  }
}

module.exports=function encounters(file,s,patch,edit){
 if(file==='supplies.js'){
   s=patch(s,'    function waterAction(fill){',`    function waterAction(fill){
      if(s.threat?.alive||s.peril.strike){say('위험합니다. 물가에서 물러서세요.');return}`);
 }
 if(file==='threats.js'){
   s=edit(s,'  function step(s,a,elapsed,d,io){','  function heal(s){',
     '  const step=('+territory.toString()+')();');
 }
 if(file==='roaming.js'){
   // Keep the 2D census seed stable. Limit an actual swimming animal
   // during play, including an animal fleeing a gunshot or an old save.
   s=patch(s,'if(!a.goal){\n        a.time-=dt;',`if(live&&a.goal&&a.kind==='croc'&&a.velocity>6.36){
        a.time*=a.velocity/6.36;a.velocity=6.36
      }
      if(!a.goal){
        a.time-=dt;`);
 }
 return s
};
