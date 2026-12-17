// A suspended expedition belongs to this browser. The atlas and leather
// ledger deliberately outlive it, even when the player starts a new run.
(() => {
  'use strict';
  const key='goldmarsh.expedition.v1';
  const version=2;
  const inWorld=o=>Number.isFinite(o?.x)&&o.x>=Land.west&&o.x<=Land.east&&
    Number.isFinite(o.y)&&o.y>=Land.north&&o.y<=Land.south;
  function validPlan(plan,day){
    const {route,steps,entrance}=plan;
    return Array.isArray(route)&&route.length>day+2&&route.length<=512&&
      route.every(a=>Array.isArray(a)&&a.length===2&&inWorld({x:a[0],y:a[1]}))&&
      Array.isArray(steps)&&steps.length===day+2&&steps[0]===0&&
      steps.every((v,i)=>Number.isInteger(v)&&v<route.length-1&&(!i||v>steps[i-1]))&&
      (entrance===undefined||typeof entrance==='string'&&entrance.length<=24);
  }
  function read(){
    try{
      const p=JSON.parse(localStorage.getItem(key));
      if(![1,version].includes(p?.version)||![1,2,3].includes(p.day)||!p.career||!Array.isArray(p.career.followed))return null;
      // The stored path keeps old routes stable across terrain updates. A
      // damaged copy can still be recreated from the same expedition seed.
      if(p.next||p.plan&&!validPlan(p.plan,p.day))delete p.plan;
      if(p.next)return p.day<3?p:null;
      if(!inWorld(p.hero)||!inWorld(p.car)||!Array.isArray(p.found)||!Array.isArray(p.camps)||
        !Number.isFinite(p.phase)||p.phase<0||!Number.isFinite(p.warmth)||p.warmth<=0||p.warmth>1)return null;
      return p;
    }catch{return null}
  }
  function clear(){try{localStorage.removeItem(key)}catch{}}
  function save(s){
    s.saveRequested=false;
    if(s.tutorial)return;
    s.atlas.flush();
    if(s.mode==='lost'){clear();return}
    if(s.mode==='ready'&&s.day===1)return;
    const {day,score,total,totals,record,followed,quest,hero,phase,now,caught,bodies,warmth,journey}=s;
    const career={score,total,totals,record,followed:[...followed]};
    Frontier.saveCamps(s);
    const p={version,day,career,frontier:s.frontier,runSeed:s.runSeed,next:s.mode==='next'};
    if(!p.next){
      if(s.arriving)p.arrival=s.intro;
      const {x,y,hx,hy,fuel,reserve,driving,spin}=journey.car;
      Object.assign(p,{phase,now,caught,warmth,plan:quest.plan,done:quest.done,found:quest.sites.map(a=>a.found),
        needs:{fullness:s.meals.fullness,hydration:s.meals.hydration},
        hero:{x:hero.x,y:hero.y,face:hero.face,viewY:hero.viewY,up:hero.up,down:hero.down,
          stamina:hero.stamina,recovery:hero.recovery,exhausted:hero.exhausted},
        car:{x,y,hx,hy,fuel,reserve,driving,spin},mornings:journey.mornings,
        camps:journey.camps.map(c=>({id:c.id,built:c.built,fire:c.fire})),
        bodies:bodies.filter(b=>!s.work?.stored||b!==s.work.body),
        // An unfinished timing challenge resumes at the fallen animal.
        weather:s.weather,population:s.roaming.snapshot()});
    }
    try{localStorage.setItem(key,JSON.stringify(p));s.saveError=false}
    catch{s.saveError=true}
  }
  function restore(s,p){
    const {career}=p,q=s.quest,j=s.journey;
    Object.assign(s,{score:career.score,total:career.total,totals:career.totals,record:career.record,followed:new Map(career.followed)});
    if(p.next)return true;
    if(q.sites.length!==p.found.length||!p.bodies.every(b=>inWorld(b)&&Object.hasOwn(s.species,b.kind)))return false;
    q.sites.forEach((a,i)=>a.found=!!p.found[i]);
    q.count=q.sites.filter(o=>o.found).length;
    q.done=!!p.done&&Quests.confirmed(q);
    if(!s.roaming.restore(p.population))return false;
    Object.assign(j.car,p.car);
    for(const c of j.camps){
      const prev=p.camps.find(a=>a.id===c.id);
      if(prev){c.built=!!prev.built;if(c.built&&!c.level)c.level=1;c.fire=Math.max(0,Math.min(240,prev.fire||0))}
    }
    j.mornings=p.mornings||0;
    s.meals.recover(p.needs);
    Object.assign(s.hero,p.hero);
    for(const [key,fallback] of [['stamina',1],['recovery',0]]){
      const n=s.hero[key];
      if(!Number.isFinite(n)||n<0||n>1)s.hero[key]=fallback;
    }
    s.hero.exhausted=s.hero.stamina===0||!!s.hero.exhausted&&s.hero.stamina<1/3;
    if(j.car.driving)Object.assign(s.hero,{x:j.car.x,y:j.car.y});
    const h=s.hero,c=s.cam;
    c.rawX=c.x=Math.round(Math.max(Land.west,Math.min(Land.east-480,h.x-240)));
    c.rawY=c.y=Math.round(Math.max(Land.north,Math.min(Land.south-270,h.y-h.viewY)));
    s.pointer.inside=false;
    Object.assign(s,{mode:'play',arriving:false,intro:Arrival.duration,paused:true,resuming:true,
      now:p.now,phase:p.phase,caught:p.caught,warmth:p.warmth,bodies:p.bodies,
      region:Land.location(h.x,h.y),placeTime:3.4,
      home:!j.car.driving&&Math.hypot(h.x-s.camp.x,h.y-s.camp.y)<=38});
    if(s.tale.q.pending==='prologue')s.intro=0;
    else if(Number.isFinite(p.arrival)&&p.arrival>=0&&p.arrival<=Arrival.duration){
      s.arriving=true;s.intro=p.arrival;
    }
    s.fieldDone=s.home&&q.done&&!s.frontier.settled;
    s.evening=p.phase/s.dayLength>=.8;s.cold=p.phase/s.dayLength>=1;
    s.sun=Daylight.path(p.phase/s.dayLength);
    Weather.reset(s);
    if(p.weather)Object.assign(s.weather,p.weather);
    s.atlas.reset();
    if(!q.done&&!j.car.driving)q.card=4.6;
    return true;
  }
  window.Expedition={read,clear,save,restore};
})();
