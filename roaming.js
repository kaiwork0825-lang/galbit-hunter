// Routes, perception and tracks live in world space independently of the
// terrain cache. Evicting a chunk never resets its residents or their trails.
(() => {
  'use strict';
  const {sin,cos,atan2,abs,hypot,min,max,floor,PI}=Math;
  const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  const inBounds=(x,y)=>x>=Land.west+30&&x<=Land.east-30&&y>=Land.north+50&&y<=505;
  const habits={...Fauna.habits,
    fox:   {walk:12.5,range:166,stride:15,linger:10},
    deer:  {walk:10.4,range:230,stride:16,linger:11},
    boar:  {walk:8.2, range:174,stride:14,linger:16},
    rabbit:{walk:13,  range:102,stride:12,linger:7},
    crane: {walk:6.6, range:145,stride:14,linger:13}
  };
  const residents={
    meadow:['rabbit','rabbit','deer','deer','deer','boar'],
    pine:['boar','deer','fox','boar','rabbit','deer'],
    maple:['deer','boar','rabbit','fox','deer'],
    marsh:['rabbit','deer','boar','rabbit'],
    river:['deer','rabbit','boar'],
    falls:['deer','boar','deer'],
    lake:['rabbit','deer','rabbit','boar']
  };
  // One game metre spans ten world pixels.
  const metre=10;
  const metres=(a,b)=>Math.round(distance(a,b)/metre);
  function create(s,makeAnimal,{burst,ripple,fx}){
    const animals=[],traces=[],owners=new Map(),bins=new Map();
    const shore=(x,y)=>Marsh.shore(x,y);
    const allowed=(x,y)=>inBounds(x,y)&&!Terrain.reserve(x,y)&&
      hypot(x-s.camp.x,y-s.camp.y)>40&&hypot(x-178,y-477)>40&&
      !s.journey.camps.some(o=>abs(o.x-x)<48&&abs(o.y-y)<23);
    const good=(a,x,y)=>{
      if(!allowed(x,y)||a.home&&Districts.index(x,y)!==Districts.index(a.home.x,a.home.y))return false;
      const c=s.journey.car;
      if(abs(c.x-x)<40&&abs(c.y-y)<30&&hypot(c.x-x,c.y-y)<distance(a,c))return false;
      return Ecology.terrain(a.kind,x,y);
    };
    const onStage=a=>abs(a.x-s.cam.x-240)<264&&abs(a.y-s.cam.y-135)<170;
    let seed=(72179+s.day*761)^(s.runSeed||0);
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const range=(a,b)=>a+random()*(b-a);
    let now=0,alertAt=-5,tidyAt=1;
    // Spatial index for the observation overlay. Time is simulation time:
    // zoom, inventory and pauses cannot make evidence disappear early.
    const cell=n=>floor(n/120);
    const key=(x,y)=>y*96+x;
    const age=b=>max(0,now-b.time);
    const active=b=>!b.covered&&owners.get(b.id)?.alive&&age(b)<b.life;
    const animal=id=>owners.get(id);
    function scan(x0,y0,x1,y1,visit){
      const maxX=cell(x1),maxY=cell(y1);
      for(let y=cell(y0);y<=maxY;y++)for(let x=cell(x0);x<=maxX;x++){
        const list=bins.get(key(x,y));
        if(list)for(const b of list){
          if(b.x>=x0&&b.x<=x1&&b.y>=y0&&b.y<=y1&&active(b))visit(b);
        }
      }
    }
    function visible(cam,pad=10){
      const found=[];
      scan(cam.x-pad,cam.y-pad,cam.x+480+pad,cam.y+270+pad,b=>found.push(b));
      return found;
    }
    function near(x,y,r=26,id=null,siteOnly=false,accept=null){
      let nearest=null,best=r*r;
      scan(x-r,y-r,x+r,y+r,b=>{
        if(id!=null&&b.id!==id||siteOnly&&b.site==null||accept&&!accept(b))return;
        const d=(b.x-x)**2+(b.y-y)**2;
        if(d<best||d===best&&(!nearest||b.time>nearest.time)){best=d;nearest=b}
      });
      return nearest;
    }
    function tidy(){
      let write=0;
      for(const b of traces){
        if(active(b))traces[write++]=b;
        else{
          const bucket=bins.get(b.bin);
          bucket.delete(b);
          if(!bucket.size)bins.delete(b.bin);
        }
      }
      traces.length=write;
    }
    function leave(a,x,y,dx,dy,time,type,sign){
      // Repeated passes over a run should renew old prints rather than
      // burying the ground under many identical marks.
      const wet=shore(x,y)<0;
      if(!a.meta.water&&(wet||s.quest.plan&&Crossings.at(x,y)))return;
      const old=near(x,y,8,a.id);
      if(old?.sign!=null||old?.site!=null||old?.den)return;
      if(old)old.covered=true;
      const crossing=a.kind!=='crane'&&shore(x,y)<20;
      if(!type&&a.state==='run')type='print';
      if(!type){
        const n=(a.seq+a.id)%19;
        if(!wet&&n===14)type='scat';
        else if(!wet&&n===10)type=a.meta.predator?'kill':'feed';
        else if(!wet&&n===16)type='bed';
        else if(crossing)type='print';
        else if(a.meta.bird&&(n===1||n===5))type='feather';
        else if(!wet&&a.kind!=='crane'&&n===3)type=a.kind==='rabbit'?'grass':'branch';
        else if(!wet&&n===6)type='grass';
        else type='print';
      }
      const bin=key(cell(x),cell(y));
      // Some long pre-dawn journeys take longer than a normal print lasts.
      // Let players follow that trail at their own pace through the morning.
      const morning=time<0&&s.quest.plan&&a.id===s.quest.targetId;
      const life=(morning?480:wet?142:194)*(1-.24*(s.weather?.rain||0));
      const b={id:a.id,kind:a.kind,coat:a.coat,type,x,y,dx,dy,time,sign,
        life:sign!=null?Infinity:life-(morning?time:0),
        into:crossing&&(shore(x+dx*19,y+dy*19)<0||shore(x+dx*32,y+dy*32)<0),
        out:crossing&&shore(x-dx*19,y-dy*19)<0,
        running:a.state==='run',wet,seq:++a.seq,bin};
      traces.push(b);
      if(!bins.has(bin))bins.set(bin,new Set());
      bins.get(bin).add(b);
      return b;
    }
    // Space the prints by distance, interpolating along the actual segment.
    // Off-camera updates and fine-grained updates give matching results.
    function walk(a,x,y,dt){
      const d=hypot(x-a.x,y-a.y);
      if(d<.0001)return;
      const dx=(x-a.x)/d,dy=(y-a.y)/d;
      while(a.untilPrint<=d){
        const m=a.untilPrint;
        leave(a,a.x+m*dx,a.y+m*dy,dx,dy,now-dt*(1-m/d));
        a.untilPrint+=habits[a.kind].stride*(a.state==='run'?1.65:1);
      }
      a.untilPrint-=d;
      a.x=x;a.y=y;
    }
    function add(kind,x,y,id=animals.length+1){
      const a=makeAnimal(kind,x,y,random()<.5?-1:1);
      Object.assign(a,{id,uid:Frontier.identity(s,id),home:{x,y},region:Terrain.region(x,y),activity:'rest',
        temperament:range(.95,1.05),pace:habits[kind].walk*range(.88,1.12),
        seq:0,untilPrint:range(1,10),suspicion:0,leg:0,debt:0,
        pause:0,goal:null,routeTime:0,lod:range(.35,.7)});
      owners.set(id,a);animals.push(a);locate(a);
      return a;
    }
    function sentry(kind,id,x,y){
      if(owners.has(id))return;
      const a=add(kind,x,y,id);
      Ecology.individual(a,Ecology.random(s.runSeed^id));
      a.calm=0;a.time=52;
      if(kind==='croc')a.state='submerged';
    }
    function populate(){
      // Sample habitats once, including both sides of the old map boundary.
      // A mostly aquatic cell is deliberately quieter than a meadow.
      for(let row=0;row<6;row++)for(let col=0;col<8;col++){
        const count=2+(random()<.47?1:0),flock=random()<.43;
        for(let i=0;i<count;i++){
          let best=null;
          for(let n=0;n<22;n++){
            const x=-1440+col*480+range(32,448),y=-1620+row*360+range(25,335);
            if(!allowed(x,y)||x>=0&&x<960&&y>=0&&y<540)continue;
            if(animals.some(a=>(x-a.x)**2+(y-a.y)**2<145**2))continue;
            const d=shore(x,y);
            if(d< -19)continue;
            const wader=d<=5&&d>=-19;
            const region=Terrain.region(x,y);
            const score=(wader&&i===0&&flock?3:d>12?1:0)+random();
            if(!best||score>best.score)best={x,y,wader,region,score};
          }
          if(best){
            const pool=residents[best.region]||residents.meadow;
            add(best.wader?'crane':pool[floor(random()*pool.length)],best.x,best.y);
          }
        }
      }
    }
    function halt(a,activity,time){
      a.activity=activity;
      a.state=activity==='rest'?'idle':'graze';
      a.goal=null;a.vx=a.vy=a.flight=a.pause=0;a.time=time;
    }
    function headFor(a,point,mode,speed,task){
      a.goal=point;a.activity=mode==='walk'?'travel':'flee';a.state=mode;
      a.nextTask=task;a.velocity=speed;a.pause=0;
      a.routeTime=distance(a,point)/speed;a.time=a.routeTime*1.38+.35;
      a.breath=range(2.6,6.3);
    }
    // Test a short straight path. Routes that end at water are scored
    // separately so drinking animals stop on the bank.
    function clear(a,x,y){
      const length=hypot(x-a.x,y-a.y),steps=Math.ceil(length/7);
      if(!good(a,a.x+(x-a.x)/length,a.y+(y-a.y)/length))return false;
      for(let i=1;i<steps;i++){
        if(!good(a,a.x+(x-a.x)*i/steps,a.y+(y-a.y)*i/steps))return false;
      }
      return true;
    }
    // Spatial bins keep collision checks local while a whole night of
    // foraging is advanced. Do not persist this derived index in a save.
    const neighbours=new Map(),cellOf=new WeakMap();
    function locate(a){
      const cell=floor(a.x/112)+floor(a.y/112)*128;
      const was=cellOf.get(a);
      if(cell===was)return;
      if(was!==undefined)neighbours.get(was)?.delete(a);
      if(!neighbours.has(cell))neighbours.set(cell,new Set());
      neighbours.get(cell).add(a);cellOf.set(a,cell);
    }
    function occupied(a,x,y){
      const r=a.kind==='rabbit'?15:23;
      for(let j=floor((y-r)/112);j<=floor((y+r)/112);j++)for(let i=floor((x-r)/112);i<=floor((x+r)/112);i++){
        const group=neighbours.get(i+128*j);if(!group)continue;
        for(const b of group)if(a!==b&&b.alive&&b.state!=='fly'&&(b.x-x)**2+(b.y-y)**2<r*r)return true;
      }
      return false;
    }
    // A crane at the end of a reed bed can cross a neck of dry land
    // or deep water. It keeps its identity and descends at a valid bank.
    function crossInlet(a){
      let best=null;
      for(let i=0;i<60;i++){
        const theta=i*2.4,r=range(56,219);
        const x=a.x+cos(theta)*r,y=a.y+sin(theta)*r;
        if(!good(a,x,y)||occupied(a,x,y))continue;
        const score=hypot(x-a.home.x,y-a.home.y)+range(0,80);
        if(!best||score<best.score)best={x,y,score};
      }
      if(!best)return false;
      takeOff(a,best,a.meta.speed*.77);
      a.activity='travel';
      return true;
    }
    function travel(a){
      const h=habits[a.kind],night=s.sun?.night||0;
      a.leg++;
      const task=Fauna.task(s,a);
      const leader=owners.get(a.leader);
      const marked=s.quest.targetId===a.id||a.id>=10000&&!a.resident;
      const far=distance(a,a.home)>(marked?h.range*.52:h.range)&&(!a.detour||marked);
      let best=null;
      for(let n=0;n<14;n++){
        const r=range(.3,.92)*h.range;
        const angle=far?atan2(a.home.y-a.y,a.home.x-a.x)+range(-1.18,1.18):range(-PI,PI);
        const x=a.x+r*cos(angle),y=a.y+r*sin(angle);
        if(!good(a,x,y))continue;
        const d=shore(x,y),home=hypot(x-a.home.x,y-a.home.y);
        if(a.id>=10000&&!a.resident&&home>148&&home>=distance(a,a.home))continue;
        const group=leader?.alive?hypot(leader.x+a.offset.x-x,leader.y+a.offset.y-y):0;
        const den=a.lair||leader?.lair;
        const resting=den&&task==='rest'?hypot(x-den.x,y-den.y)*1.65:0;
        const score=resting+group*.92+(task==='drink'?abs(d-3):task==='rest'?home*.7:0)
          +max(0,home-h.range*(marked?.60:.82))*(marked?4:2)+random()*42;
        if((best&&score>=best.score)||!clear(a,x,y)||occupied(a,x,y))continue;
        best={x,y,score};
      }
      if(!best){
        if(a.meta.bird&&crossInlet(a))return;
        a.detour=true;halt(a,'rest',range(2,5));return;
      }
      const visit=task==='drink'&&shore(best.x,best.y)>11?'forage':task;
      const pace=a.pace*(a.kind==='boar'?1+night*.35:1-night*.13);
      headFor(a,best,'walk',pace,visit);
    }
    function alert(a,x,y,immediate){
      a.resume=a.activity==='travel'?'rest':a.activity;
      a.warnFrom=a.state;a.warnAge=0;a.worry=0;a.quiet=0;
      a.activity='alert';a.state='alert';a.from={x,y};
      a.vx=a.vy=0;
      a.face=x<a.x?-1:1;
      a.direct=immediate;a.warning=immediate ? .36 : 2;
      if(now>alertAt&&distance(a,s.hero)<285){fx('alert',a.x);alertAt=now+1.5}
    }
    function spook(x,y,r){
      for(const a of animals)if(a.alive&&!a.storyAnimal&&a.activity!=='flee'&&a.state!=='fly'&&hypot(x-a.x,y-a.y)<r){
        if(a.warning>0){a.direct=true;a.from={x,y};a.warning=min(a.warning,.3)}
        else alert(a,x,y,true);
      }
    }
    function takeOff(a,point,speed){
      const span=distance(a,point);
      leave(a,a.x,a.y,(point.x-a.x)/span,(point.y-a.y)/span,now,'feather');
      headFor(a,point,'fly',speed,'rest');
    }
    function escape(a){
      const flying=a.meta.bird,away=atan2(a.y-a.from.y,a.x-a.from.x);
      const run=range(1.95,2.85)*a.meta.speed;
      let best=null;
      for(let n=0;n<(flying?52:30);n++){
        const angle=away+((n%2?1:-1)*n*.101)+range(-.14,.14);
        const r=flying?range(122,270):run*range(.62,1.17);
        const x=a.x+cos(angle)*r,y=a.y+sin(angle)*r;
        if(a.id>=10000&&!a.resident&&hypot(x-a.home.x,y-a.home.y)>225)continue;
        const jeep=s.journey.car;
        const lateral=jeep.driving?min(85,abs((x-jeep.x)*jeep.hy-(y-jeep.y)*jeep.hx)):0;
        const score=r+cos(angle-away)*101+lateral*1.35;
        if((best&&best.score>=score)||!good(a,x,y)||(!flying&&!clear(a,x,y))||occupied(a,x,y))continue;
        best={x,y,score};
      }
      if(!best){
        // A steep, narrow inlet can leave only a short escape path.
        for(let i=0;i<16&&!best;i++){
          const angle=away+i*2.4;
          const x=a.x+34*cos(angle),y=a.y+34*sin(angle);
          if(good(a,x,y)&&(flying||clear(a,x,y)))best={x,y};
        }
      }
      a.warning=a.suspicion=0;a.calm=3.6;a.direct=false;
      if(!best){halt(a,'rest',2);return}
      if(onStage(a))burst(a.x,a.y,5,shore(a.x,a.y)<0?'water':'dust');
      if(distance(a,s.hero)<285)fx(flying?'wings':'scatter',a.x);
      const speed=a.meta.speed*(1+.04*(s.day-1));
      if(flying)takeOff(a,best,speed);
      else headFor(a,best,'run',speed,'rest');
    }
    function notice(a,dt,d){
      const p=s.hero;
      if(a.activity==='flee'||a.state==='fly')return false;
      const radius=metre*(a.meta.notice+.4*(s.day-1))*a.temperament;
      const close=metre*a.meta.space;
      const fast=p.running;
      const wet=p.moving&&d<radius*1.8&&shore(p.x,p.y)<0;
      const mask=1-s.weather.rain*.14-s.weather.wind*.08-s.weather.snow*.07;
      const noise=!p.moving?0:(fast?1.38:p.sneak?.5:1)*(wet?1.16:1)*mask*Gear.power(s,'boots');
      const audible=d<radius*noise;
      const unsafe=d<=close;
      if(d<130&&s.journey.shelter&&!a.direct&&!a.calm&&d<106){
        alert(a,p.x,p.y,true);return true;
      }
      if(a.warning>0){
        a.warnAge+=dt;
        if(a.direct){
          if((a.warning-=dt)<=0)escape(a);
          return true;
        }
        // A visible warning before flight. Repeated short steps accumulate.
        // Backing away or staying still lets the animal settle.
        a.face=p.x<a.x?-1:1;
        const change=distance(a,a.from)-d;
        a.from.x=p.x;a.from.y=p.y;
        const pressing=unsafe||audible&&(change>=-dt*4||fast);
        if(pressing){
          a.quiet=0;
          a.worry+=dt*(unsafe?2.7:fast?2.1:p.sneak?.72:1)+max(0,change)*.007;
          if(a.worry>=1.56||d<=close*.6&&a.warnAge>.25)escape(a);
        }else{
          a.quiet+=dt;
          a.worry=max(0,a.worry-dt*.79);
          if(a.quiet>=1.7){
            a.suspicion=a.warning=0;
            halt(a,a.resume,range(3.2,6.3));
          }
        }
        return true;
      }
      if(!unsafe&&a.calm>0)return false;
      if(!audible&&!unsafe){
        a.suspicion=max(0,a.suspicion-dt*1.6);
        return false;
      }
      a.suspicion+=dt;
      if(!unsafe&&a.suspicion<.085)return false;
      alert(a,p.x,p.y,unsafe);
      return true;
    }
    function advance(a,dt,live){
      if(!a.goal){
        a.time-=dt;
        if(a.time<=0)travel(a);
        return;
      }
      if(a.pause>0){
        a.pause-=dt;
        if(a.pause<=0)a.state='walk';
        return;
      }
      const dx=a.goal.x-a.x,dy=a.goal.y-a.y,d=hypot(dx,dy)||.0001;
      const fly=a.state==='fly',run=a.state==='run',m=min(d,dt*a.velocity);
      a.vx=dx/d;a.vy=dy/d;
      if(abs(a.vx)>.04)a.face=Math.sign(a.vx);
      a.time-=dt;
      const x=a.x+m*a.vx,y=a.y+m*a.vy;
      if(fly){
        a.x=x;a.y=y;
        const remaining=(d-m)/a.velocity;
        a.flight=42*sin(PI*min(1,remaining/a.routeTime));
      }else{
        if(!good(a,x,y)){
          if(a.meta.bird&&crossInlet(a))return;
          a.detour=true;
          halt(a,'rest',range(1,3));return;
        }
        if(!run&&occupied(a,x,y)&&!occupied(a,a.x,a.y)){
          halt(a,'rest',range(1,3));return;
        }
        a.detour=false;
        walk(a,x,y,dt);
        if(live&&onStage(a)){
          a.step-=dt;
          if(a.step<=0&&shore(x,y)<0){a.step=.74;ripple(x,y)}
          if(a.step<=0&&run){a.step=.18;burst(x,y,2,'dust')}
        }
      }
      if(m>=d||a.time<=0){
        if(fly)leave(a,x,y,a.vx,a.vy,now,'feather');
        const nap=habits[a.kind].linger*(a.nextTask==='rest'?2.4:a.meta.nocturnal&&s.sun?.night>.4?.65:1);
        halt(a,a.nextTask,range(.54,1.35)*nap);
      }else if(!run&&!fly&&(a.breath-=dt)<=0){
        a.pause=range(.8,2.9);a.state=random()<.44?'idle':'graze';
        a.breath=range(2.6,6.3);
      }
    }
    const encounter={fx,walk,ripple,burst,halt};
    let pendingRest=null;
    // Remote groups advance under the arrival fade, one interval per tick.
    // Use the skipped time for each footprint, even while the live clock runs.
    function advanceRest(){
      if(!pendingRest)return;
      const batch=pendingRest,live=now;
      const h=min(1.5,batch.left);
      now=batch.at+=h;
      for(const a of batch.group)if(a.alive){advance(a,h,false);locate(a)}
      now=live;batch.left-=h;
      if(batch.left<.00001)pendingRest=null;
    }
    function finishRest(){while(pendingRest)advanceRest()}
    function step(dt){
      advanceRest();
      now+=dt;Threats.begin(s,dt);
      for(const a of animals){
        if(!a.alive||a.storyAnimal)continue;
        a.debt+=dt;
        if(pendingRest?.group.has(a))continue;
        if(a.debt<1.75&&abs(a.x-s.hero.x)+abs(a.y-s.hero.y)>1150)continue;
        const d=distance(a,s.hero);
        // Stagger coarse updates outside the visible region. The route,
        // stride accumulator and alert state remain the same objects.
        if(d>460&&!onStage(a)&&a.debt<a.lod)continue;
        const elapsed=a.debt;a.debt=0;
        a.calm=max(0,a.calm-elapsed);
        const behavior=a.meta.predator&&Threats.step(s,a,elapsed,d,encounter);
        if(behavior!==true&&(behavior===null||!notice(a,elapsed,d)))advance(a,elapsed,true);
        locate(a);
      }
      if(now>=tidyAt){tidy();tidyAt=now+1.2}
    }
    // The contract animal walks every segment before dawn. Its stride,
    // heading and identity continue unchanged when play begins.
    const q=s.quest;
    const chosen=add(q.kind,q.habitat.x,q.habitat.y);
    chosen.coat=q.coat;q.targetId=chosen.id;
    if(s.tutorial){
      // One calm resident, with real tracks on both banks of the bridge.
      dawn(chosen,q.route.slice(0,-1),20,'forage');
      now=0;chosen.face=-1;
      return {animals,traces,near,visible,age,animal,
        step(dt){
          now+=dt;
          if(chosen.alive)chosen.state=now%10<6?'graze':'idle';
        }};
    }
    const deer=s.day===1?chosen:add('deer',158,202);
    const wader=add('crane',350,412);
    const hare=add('rabbit',142,333);
    const crossing=add('deer',408,310);
    for(const [kind,x,y] of [['boar',138,90],['rabbit',391,167],['crane',543,74],
      ['deer',622,284],['boar',724,74],['rabbit',794,397],['crane',847,160]]){
      if(good({kind},x,y))add(kind,x,y);
    }
    const fixed=animals.length;
    populate();
    for(const [kind,coat] of [['rabbit','soot'],['crane','silk']]){
      const candidates=animals.slice(fixed).filter(a=>a.kind===kind);
      if(candidates.length)candidates[floor(random()*candidates.length)].coat=coat;
    }
    for(let i=0;i<96;i++){
      now=(i-95)*.5;
      for(let j=0;j<animals.length;j++){
        const a=animals[j];
        if(a!==chosen&&a!==deer&&a!==wader&&a!==hare&&a!==crossing)advance(a,.5,false);
      }
    }
    function dawn(a,route,pause,activity,end=-3){
      const start=a.home;
      const path=route.concat([[start.x,start.y]]);
      let time=end;
      for(let i=1;i<path.length;i++)time-=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])/a.pace;
      a.x=route[0][0];a.y=route[0][1];a.untilPrint=0;
      for(let i=0;i<path.length-1;i++){
        const [x,y]=path[i+1];
        const sign=a===chosen?q.sites.findIndex(site=>site.step===i):-1;
        if(sign>=0){
          const len=hypot(x-a.x,y-a.y)||1;
          const type=q.sites[sign].type;
          q.sites[sign].evidence=leave(a,a.x,a.y,(x-a.x)/len,(y-a.y)/len,time,type,sign);
        }
        const duration=hypot(x-a.x,y-a.y)/a.pace;
        now=time+=duration;
        a.face=x<a.x?-1:1;
        walk(a,x,y,duration);
      }
      halt(a,activity,pause);
    }
    dawn(chosen,q.route.slice(0,-1),20,'forage');
    if(deer!==chosen)dawn(deer,[[239,447],[257,428],[258,389],[230,370],[206,348],[179,309],[168,270],[142,235]],19,'forage');
    dawn(wader,[[385,409],[367,415]],8,'drink');
    dawn(hare,[[132,356],[145,350]],6,'forage');
    dawn(crossing,[[147,310],[188,342],[244,336],[330,303]],10,'rest',-76);
    now=0;tidy();
    let populated=-1;
    function settle(){
      while(populated<Math.min(7,s.frontier.permit)){
        Ecology.populate(s,++populated,add,animals);
        Dens.settle(s,animals,populated,leave,now);
      }
    }
    const variation=Ecology.random(s.runSeed^s.day);
    for(const a of animals){Ecology.individual(a,variation);locate(a)}
    settle();
    function release(ticket,reported=false){
      const id=ticket.target,a=owners.get(id);
      if(reported&&a?.alive){
        for(const b of traces)if(b.id===id&&b.site!=null){
          delete b.site;b.life=age(b)+120;
        }
        a.resident=true;return;
      }
      if(a){a.alive=false;owners.delete(id);neighbours.get(cellOf.get(a))?.delete(a)}
      const i=animals.indexOf(a);
      if(i>=0)animals.splice(i,1);
      tidy();
    }
    function assign(ticket){
      if(!ticket?.home||ticket.caught)return;
      const detail=Contracts.find(ticket.id),{home,target,sites}=ticket;
      const a=add(detail.kind,home.x,home.y,target),rng=Ecology.random(s.runSeed^detail.key);
      Ecology.individual(a,rng);
      a.coat=detail.coat||undefined;a.young=false;a.scale=detail.legend?1.09:1;
      if(detail.legend&&['deer','moose','ibex'].includes(detail.kind)||[31,34].includes(detail.key))a.sex='수컷';
      a.mass=Math.round(10*a.meta.mass*(detail.legend?1.42:1.08+.17*rng()))/10;
      if(sites.at(-1).type==='bed')Dens.mark(a,sites.at(-1));
      a.calm=.5;a.time=12;
      let walked=0;
      for(let i=sites.length-1;i>=0;i--){
        const p=sites[i],end=sites[i+1]||home,d=distance(p,end);
        walked+=d;
        const b=leave(a,p.x,p.y,p.dx,p.dy,now-walked/a.pace,p.type);
        if(b){b.site=i;b.den=p.type==='bed';b.life=Infinity}
        for(let j=d-18;j>14;j-=17){
          leave(a,p.x+j*p.dx,p.y+j*p.dy,p.dx,p.dy,now-(walked-j)/a.pace,'print');
        }
      }
      a.face=sites.at(-1).dx>0?1:-1;
    }
    for(const ticket of Requests.tickets(s))assign(ticket);
    function pass(elapsed,spread=false){
      finishRest();
      // Age forgotten prints in a single pass, then model the last minute
      // of activity at the new time of day, retaining every marked clue.
      const recent=min(72,elapsed);
      now+=elapsed-recent;
      const local=[],far=new Set();
      tidy();
      for(const a of animals){
        if(a.storyAnimal)continue;
        const route=a.pursuit?.route||a.retreat;
        if(route?.length&&!Ecology.terrain(a.kind,a.x,a.y))Object.assign(a,route[0]);
        a.pursuit=a.retreat=null;a.hostileWait=0;a.direct=false;
        a.warning=a.calm=a.suspicion=a.debt=0;
        halt(a,'rest',range(.15,5));locate(a);
        if(!a.alive)continue;
        if(spread&&distance(a,s.hero)>680)far.add(a);
        else local.push(a);
      }
      if(far.size&&recent>0)pendingRest={at:now,left:recent,group:far};
      for(let i=0;i<recent;i+=1.5){
        const h=min(1.5,recent-i);
        now+=h;
        for(const a of local){advance(a,h,false);locate(a)}
      }
      tidy();tidyAt=now+1;
    }
    // Save each animal once. Trail references use its local step number so
    // inspected marks and those underfoot still share identity after a reload.
    function snapshot(){
      // Pausing during travel must also produce a complete, consistent save.
      finishRest();
      const r=n=>Math.round(n*1000)/1000;
      const snap=b=>[b.id,b.seq,b.type,r(b.x),r(b.y),r(b.dx),r(b.dy),r(b.time),b.sign,r(b.life),
        (+b.into)|(+b.out<<1)|(+b.running<<2)|(+b.wet<<3)|(+!!b.den<<4),b.site];
      const residents=animals.filter(a=>a.alive&&!a.storyAnimal).map(({meta,...a})=>a);
      return {now,seed,populated,residents,prints:traces.filter(active).map(snap)};
    }
    function restore(state){
      const valid=o=>Number.isFinite(o?.x)&&Number.isFinite(o.y)&&inBounds(o.x,o.y);
      if(!Number.isFinite(state.now)||!Array.isArray(state.residents)||!Array.isArray(state.prints))return false;
      const ids=new Set(state.residents.map(a=>a.id));
      if(ids.size!==state.residents.length||!state.residents.every(a=>valid(a)&&Number.isSafeInteger(a.id)&&a.id>0&&
        Object.hasOwn(s.species,a.kind)&&a.alive&&valid(a.home)&&(!a.goal||valid(a.goal))))return false;
      if(!q.done&&!state.residents.some(a=>a.id===q.targetId))return false;
      now=state.now;seed=state.seed;tidyAt=now+1;
      animals.length=0;
      // The saved census owns its IDs, including residents of an older
      // terrain revision. Never remap a print to a newly generated animal.
      owners.clear();neighbours.clear();
      for(const data of state.residents){
        const a={...data,uid:Frontier.identity(s,data.id),meta:s.species[data.kind]};
        if(!a.sex||!Number.isFinite(a.mass)||!Number.isFinite(a.area)){
          // v1 stored gait and temperament, but had no age, sex or mass.
          // Generate only missing traits; do not move or reroll the animal.
          Ecology.individual(a,Ecology.random(s.runSeed^Math.imul(a.id,0x9e3779b9)));
          Object.assign(a,data,{uid:Frontier.identity(s,data.id)});
        }
        owners.set(a.id,a);animals.push(a);locate(a);
      }
      populated=state.populated??-1;
      bins.clear();traces.length=0;
      const byStep=new Map();
      for(const [id,seq,type,x,y,dx,dy,time,sign,life,flags,site] of state.prints){
        const a=owners.get(id);
        if(!a?.alive||!valid({x,y})||!Ecology.kinds.includes(type))continue;
        if(sign!=null&&(!q.sites[sign]||id!==q.targetId))return false;
        const bin=key(cell(x),cell(y));
        const b={id,seq,type,x,y,dx,dy,time,bin,sign:sign??undefined,kind:a.kind,coat:a.coat,
          site:site??undefined,den:!!(flags&16),life:sign==null&&site==null&&!(flags&16)?life:Infinity,into:!!(flags&1),out:!!(flags&2),running:!!(flags&4),wet:!!(flags&8)};
        if(!bins.has(bin))bins.set(bin,new Set());
        bins.get(bin).add(b);traces.push(b);
        byStep.set(id+'-'+seq,b);
        if(sign!=null)q.sites[sign].evidence=b;
      }
      if(!q.done&&q.sites.some(o=>!traces.includes(o.evidence)))return false;
      // Old saves have no regional census. Populate it only after restoring
      // the old prints, so new dens stay indexed and can be investigated.
      settle();
      for(const [key,list] of s.followed){
        if(!Array.isArray(list))return false;
        if(!key.startsWith(s.day+'-'))continue;
        for(let i=0;i<list.length;i++){
          const b=list[i];list[i]=byStep.get(b.id+'-'+b.seq)||b;
        }
      }
      return true;
    }
    return {animals,traces,animal,step,sentry,spook,near,visible,age,snapshot,restore,pass,advanceRest,settle,assign,release,get now(){return now}};
  }
  window.Roaming={create,metres};
})();
