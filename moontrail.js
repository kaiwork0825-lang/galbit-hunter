// One persistent animal. The map can see the player's notebook and the last
// observed print, never the hunter's quarry or its current destination.
(() => {
  'use strict';
  const {sin,cos,round:R,floor:F,sqrt,hypot,abs,min,max,PI}=Math;
  const {dist}=Ecology;
  const names=['굴','먹이터','물자리','숨긴 먹이','영역의 경계'];
  const evidence=[
    ['마른 솔잎이 눌려 있다. 뺨을 비빈 돌기에 흰 수염 한 올이 남았다.','볕이 높을 때는 그늘 아래 긴 몸을 누이는 모양이다.'],
    ['긴 이빨 자국이 있는 사슴 뼈와 흙을 채 덮지 못한 발자국.','해가 기울 무렵 이쪽으로 드나든다.'],
    ['웅덩이 가장자리의 발바닥은 둥글고 바깥 발가락 하나가 없다.','해가 막 떠오른 뒤에 물을 마시는 곳이다.'],
    ['낙엽을 걷어 내자 발톱으로 그은 흙과 잘라 둔 먹이가 나왔다.','밤에 먹다 남긴 것을 가지러 올 것이다.'],
    ['나무껍질이 휘었다. 내 어깨보다 높이 긁어 놓았다.','어둠이 내려앉으면 이곳을 지나 다시 굴로 향한다.']
  ];
  const bearing=({x,y})=>['동','남동','남','남서','서','북서','북','북동'][(R(Math.atan2(y,x)*4/PI)+8)%8]+'쪽';
  const printBearing=m=>bearing({x:m.dx,y:m.dy});
  const xy=a=>({x:a.x,y:a.y});
  function wind(s){
    const t=s.phase+(s.runSeed%211)*3+s.day*49;
    const angle=t*.012+1.37*sin(t*.056)+.33*cos(t*.077);
    return {x:cos(angle),y:sin(angle),strength:.22+s.weather.wind*.78};
  }
  function territory(seed){
    const rng=Ecology.random(seed^0x7cf1864b);
    const sites=[];
    const lines=[[3180,-254],[3660,-276],[4100,231],[3080,354],[3650,176]];
    const order=[0,1,2,3,4];
    for(let i=4;i>0;i--){const j=F(rng()*(i+1));[order[j],order[i]]=[order[i],order[j]]}
    for(const id of [2,0,1,3,4]){
      const [cx,cy]=lines[order[id]];
      let best,cost=Infinity;
      for(let j=0;j<950;j++){
        const a=rng()*2*PI,r=(j<450?186:390)*sqrt(rng()),x=R(cx+cos(a)*r),y=R(cy+sin(a)*r);
        if(x<2960||x>4230||y< -383||y>468||!Ecology.land(x,y)||sites.some(p=>dist(p,{x,y})<258))continue;
        const h=Marsh.shore(x,y);
        if(h<(id===2?3:21))continue;
        const score=(id===2?abs(h-6)*14:0)+rng()*166+r*.29;
        if(score<cost){cost=score;best={x,y}}
      }
      const a=best||Ecology.spot(7,'tiger',rng,{x:cx,y:cy},320,true);
      sites.push({...a,id,name:names[id],radius:78});
    }
    return sites.sort((a,b)=>a.id-b.id);
  }
  function create(s,t){
    const {q,events:io}=t;
    const id=25319,bootInterval=14;
    let actor,spots,beat=0,glimmer=0,scatter=null,still=0,listen=0,heard='';
    let examining,progress=0;
    const sites=()=>spots??=territory(s.runSeed);
    const current=()=>t.current.id;
    const pursuit=()=>q.chapter===6&&['charcoal','echo'].includes(current())&&!q.closed;
    const live=()=>q.chapter===7&&['lair','hunt'].includes(current())&&!q.closed;
    function nextRandom(){
      q.seed=((q.seed??(s.runSeed^0x91ab5f69))*1664525+1013904223)>>>0;
      return q.seed/4294967296;
    }
    function closest(list,from=s.hero){
      let a,d=Infinity;
      for(const b of list){
        const v=dist(from,b);
        if(v<d){d=v;a=b}
      }
      return a;
    }
    function nearest(){return closest(sites().filter(v=>!q.visits.includes(v.id)))}
    function pin(a){
      if(!live()||current()==='lair'&&q.visits.includes(a.id))return;
      q.pin=q.pin===a.id?null:a.id;
      s.saveRequested=true;
    }
    function describe(a){
      return {...t.current,name:a.name+'   ·   '+(q.visits.length+1)+' / 3',glyph:['den','carcass','paw','reeds','fur'][a.id],lines:evidence[a.id]};
    }
    function map(){
      if(!t.guided||!live())return [];
      return sites().map(v=>({...v,seen:q.visits.includes(v.id),pinned:q.pin===v.id}));
    }
    function goal(node){
      if(node==='echo')return q.overlap||q.boots?.[0]||t.mark(Storyline.chapters[6].steps[1]);
      if((node==='lair'||node==='hunt')&&Number.isInteger(q.pin)&&sites()[q.pin])return sites()[q.pin];
      if(node==='lair')return nearest();
      if(node==='farewell')return q.fallen;
      if(node==='hunt'){
        if(q.last)return q.last;
        const revisit=q.visits.at(-1);
        if(revisit!=null)return sites()[revisit];
      }
    }
    function help(){
      if(current()==='lair')return '다섯 곳 중 세 곳을 살핀다. 지도에서 물음표를 누르면 길이 표시된다. E로 조사하고 Q로 방향을 읽는다.';
      if(current()==='hunt')return q.beast?.injured?'마른 핏방울 사이에 반달귀의 새 발자국이 있다. 가까워지면 속도를 늦추고 옆으로 비킬 곳을 찾는다.':'Q로 흔적을 찾거나 C로 잠복해 소리를 듣는다. 우클릭으로 조준하고 Shift로 숨을 고른 뒤 앞다리 위를 노린다.';
      if(current()==='echo'&&!q.overlap)return '지프에서 내려 단풍길을 걸어 보자. 장화 자국을 남긴 뒤 멈춰 서면 낙엽 밟는 소리가 들려온다.';
    }
    function detail(){
      const node=current();
      if(node==='echo'&&!q.overlap)return (q.boots?.length||0)<9?'단풍길에 장화 자국 남기기':'발소리에 귀 기울이기';
      if(node==='lair'){
        const a=goal(node);
        return q.visits.length+' / 3  '+a.name+'  ·  '+Quests.bearing(s.hero,a)+' '+Roaming.metres(s.hero,a)+' m';
      }
      if(node==='hunt'&&still>2&&heard)return '잠복  ·  '+heard;
      if(node==='hunt'&&Number.isInteger(q.pin)){
        const a=goal(node);
        return a.name+'  ·  '+Quests.bearing(s.hero,a)+' '+Roaming.metres(s.hero,a)+' m';
      }
      if(node==='hunt')return '바람  '+bearing(wind(s))+'으로  ·  '+(q.beast?.injured?'핏자국':'Q 흔적');
    }
    function atPrint(){
      let best;
      for(let i=q.marks.length-1;i>=0;i--){
        const a=q.marks[i],d=dist(a,s.hero);
        if(d<=TrailGuide.reach&&(!best||a.age<best.age))best=a;
      }
      return best;
    }
    function message(){
      if(!t.guided)return null;
      const n=current(),a=t.mark();
      if(live()){
        const p=atPrint();
        const dir='바람은 '+bearing(wind(s))+'으로';
        if(still>2&&heard)return ['잠복  ·  '+heard,dir+' 분다'];
        if(p)return [p.blood?'반달귀  ·  핏방울':p.age<25?'세 발가락  ·  갓 찍힌 자국':'반달귀  ·  '+(p.age<100?'조금 전':'흐릿한 흔적'),printBearing(p)+'으로 이동  ·  '+dir+' 분다'];
        return ['바람 읽기  ·  '+dir+' 분다',s.hero.sneak?'가만히 멈춰 낙엽과 새소리를 듣는다.':helpTime()];
      }
      if(pursuit())return [n==='echo'&&q.overlap?'장화 위에 겹친 자국':'낙엽 사이 발소리','바람  '+bearing(wind(s))+'으로   ·   '+(n==='echo'?'걸어온 길을 되짚기':'경계목에서 숯가마까지 걷기')];
      if(a&&t.current.clue&&dist(s.hero,a)<166)return [t.current.name,'주변의 흔적을 살핀다  ·  '+Quests.bearing(s.hero,a)+' '+Roaming.metres(s.hero,a)+' m'];
      return null;
    }
    function routine(){
      const p=s.phase/s.dayLength;
      return p<.23?2:p<.61?0:p<.86?1:p<1.08?3:4;
    }
    function helpTime(){
      return ['해가 높을 때는 굴 근처를 맴돈다.','해 질 무렵에는 먹이터를 살핀다.','아침에는 물자리를 오간다.','어두워지면 숨겨 둔 먹이를 찾는다.','깊은 밤에는 영역의 경계를 돈다.'][routine()];
    }
    function print(p,dx,dy,extra={}){
      const wet=Marsh.shore(p.x,p.y)<0,span=hypot(dx,dy)||1;
      const blood=!!q.beast?.injured&&!wet;
      q.marks.push({...xy(p),x:R(p.x),y:R(p.y),dx:dx/span,dy:dy/span,age:0,wet,blood,
        life:wet?14:blood?360:205,...extra});
      if(q.marks.length>330)q.marks.splice(0,q.marks.length-330);
    }
    function spawn(){
      if(!q.beast){
        const source=sites()[routine()];
        q.beast={...xy(source),id,uid:'halfear-'+s.runSeed,home:xy(sites()[0]),kind:'tiger',coat:'halfear',
          storyAnimal:true,phase:1.7,sex:'수컷',mass:224,area:7,step:0,face:-1,vx:0,vy:0,flight:0,alive:true,warning:0,
          scale:1.08,state:'idle',mode:'patrol',spot:routine(),stride:0,wait:1,time:0,alert:0,injured:false,flee:0};
        // Walk yesterday's last short circuit using the same stride model.
        actor=q.beast;
        for(let i=0;i<240;i++){age(.32);patrol(.32)}
      }
      actor=q.beast;
      if(!Object.hasOwn(actor,'meta'))Object.defineProperty(actor,'meta',{value:{...s.species.tiger,name:'반달귀'}});
      if(!s.marks.includes(actor))s.marks.push(actor);
    }
    function bind(){if(live())spawn()}
    function changed(node){
      if(node==='post'){q.boots=[];q.overlap=null;q.shadow=null;q.marks=[];q.heard=false}
      if(node==='charcoal'){
        io.fx('step',q.shadow?.x);glimmer=1.5;
        if(q.shadow)q.shadow.sound=.85;
      }
      if(node==='echo'){q.shadow=null;q.boots=[];q.marks=[];q.overlap=null;glimmer=0;scatter=null}
      if(node==='marsh')spawn();
      if(node==='lair'){q.pin=null;q.last=null;actor.alert=0;actor.wait=5}
      if(node==='farewell'){q.fallen=null;q.marks=[];q.beast=null;actor=null}
    }
    function age(dt){
      const weather=1+s.weather.rain*2.2+s.weather.snow*.85+s.weather.wind*.14;
      let j=0;
      for(const m of q.marks){
        m.age+=dt*(m.blood?1+(weather-1)*.25:weather);
        if(m.age<m.life)q.marks[j++]=m;
      }
      q.marks.length=j;
      if(q.last&&(q.last.age+=dt)>300)q.last=null;
    }
    function walk(a,to,speed,dt,style='walk'){
      const dx=to.x-a.x,dy=to.y-a.y,d=hypot(dx,dy)||.001,travel=min(d,speed*dt);
      a.vx=dx/d*speed;a.vy=dy/d*speed;
      if(abs(dx)>.18)a.face=dx>0?1:-1;
      a.state=style;
      // Emit physical prints between the two points, even on coarse rest ticks.
      const every=a.injured?9:style==='flee'?22:13;
      for(let at=every-a.stride%every;at<=travel;at+=every){
        const leg=(a.step++%2?1:-1)*2.3;
        print({x:a.x+(dx*at+dy*leg)/d,y:a.y+(dy*at-dx*leg)/d},dx,dy);
      }
      a.stride=(a.stride+travel)%every;
      a.x+=dx*travel/d;a.y+=dy*travel/d;
      return travel>=d-.01;
    }
    function patrol(dt){
      const a=actor;
      if(a.wait>0){
        a.wait-=dt;a.vx=a.vy=0;
        a.state=a.spot===2&&Marsh.shore(a.x,a.y)<15?'drink':a.spot===0?'rest':'idle';
        if(a.wait<=0){
          const other=F(nextRandom()*4);
          a.spot=a.spot!==routine()&&nextRandom()<.69?routine():other+(other>=a.spot?1:0);
        }
        return;
      }
      if(walk(a,sites()[a.spot],a.injured?15:22,dt)){
        a.wait=(a.spot===routine()?14:5)+nextRandom()*9;
      }
    }
    function pass(elapsed){
      if(!live())return;
      bind();actor.mode='patrol';actor.alert=0;actor.wait=0;
      const span=min(elapsed,240);
      if(elapsed>span){age(elapsed-span);actor.spot=F(nextRandom()*5)}
      for(let i=0;i<span;i+=.5){const dt=min(span-i,.5);age(dt);patrol(dt)}
    }
    function rustle(a){
      scatter={...xy(a),age:0,dir:a.x>s.hero.x?1:-1};io.fx('wings',a.x);
    }
    // A shadow crosses only footprints it has physically reached. Leaving
    // the road in the jeep cannot manufacture the clue at the charcoal kiln.
    function followBoots(dt){
      const h=s.hero,boots=q.boots??=[];
      if(!t.guided||s.journey.mounted||Districts.index(h.x,h.y)!==6)return;
      if(!boots.length||dist(h,boots.at(-1))>=bootInterval){
        const prev=boots.at(-1)||h;
        boots.push({...xy(h),dx:h.x-prev.x,dy:h.y-prev.y});
        if(boots.length>170){boots.shift();if(q.shadow)q.shadow.at=max(0,q.shadow.at-1)}
      }
      if(!q.shadow&&boots.length>=9){
        const b=boots[0];
        q.shadow={x:b.x-57,y:b.y+31,at:0,t:0,sound:2};rustle(b);
      }
      const shadow=q.shadow;
      if(!shadow)return;
      shadow.t+=dt;
      if(q.heard){
        if(shadow.vanish>0){
          shadow.vanish-=dt;
          shadow.x-=dt*21;shadow.y+=dt*13;
          glimmer=max(0,shadow.vanish-1.12);
        }
        return;
      }
      const target=boots[shadow.at];
      if(target&&(boots.length-shadow.at>11||current()==='echo'&&!q.overlap)){
        const d=dist(target,shadow)||.001,k=min(1,(d>115?99:48)*dt/d);
        shadow.x+=(target.x-shadow.x)*k;shadow.y+=(target.y-shadow.y)*k;
        if(k===1){
          target.over=true;
          if(!q.overlap||current()==='charcoal'&&shadow.at%4===0&&!Marsh.wet(target.x,target.y))q.overlap={...xy(target),name:'되짚을 길',radius:65};
          shadow.at++;
          if(shadow.at%3===1){io.fx('step',shadow.x);glimmer=1.8}
          if(shadow.at%11===2)rustle(target);
        }
      }
      if((shadow.sound-=dt)<=0){
        shadow.sound=3.7+nextRandom()*3;
        if(dist(h,shadow)<235){io.fx('rustle',shadow.x);glimmer=2.4}
      }
      if(current()==='echo'&&q.overlap&&dist(q.overlap,h)<78&&!q.heard){
        q.heard=true;io.fx('growl',shadow.x);glimmer=3.1;
        shadow.vanish=2.9;rustle(shadow);
      }
    }
    function change(mode,seconds){
      actor.mode=mode;actor.time=seconds;
      if(mode==='rush'){
        const d=dist(actor,s.hero)||1,r=min(104,d+22)/d;
        actor.attack={x:actor.x+(s.hero.x-actor.x)*r,y:actor.y+(s.hero.y-actor.y)*r};
      }
      if(mode==='escape'){
        // Prefer a real piece of cover away from the hunter.
        const h=s.hero,a=actor;
        const cover=v=>dist(v,h)-dist(v,a)*.55+(a.x-h.x)*(v.x-a.x)*.001+(a.y-h.y)*(v.y-a.y)*.001;
        a.spot=sites().filter(v=>dist(v,a)>203).sort((a,b)=>cover(b)-cover(a))[0]?.id??0;
        a.wait=0;a.alert=0;
        rustle(a);
      }
    }
    function react(dt){
      const a=actor,h=s.hero,d=dist(a,h),w=wind(s);
      const down=((a.x-h.x)*w.x+(a.y-h.y)*w.y)/max(1,d);
      const scent=max(0,down)*w.strength*(1-s.weather.rain*.48);
      const hearing=(h.running?229:h.moving?h.sneak?68:139:44)*Gear.power(s,'boots');
      const sight=(h.sneak?48:86)*(a.face*(h.x-a.x)>0?1:.6)*(1-s.weather.fog*.3);
      const wake=max(hearing*(1-s.weather.rain*.25),sight,(still>2?43:64)+173*scent);
      const aware=d<wake&&t.guided&&!Threats.safe(s)&&!s.peril.grace&&!s.peril.revive;
      a.time-=dt;
      a.alert=min(1.1,max(0,a.alert+dt*(aware?(h.running||d<38?1.7:.23+.62*(1-d/wake)):-.33)));
      if(a.mode==='patrol'){
        if(a.alert<.49){patrol(dt);return}
        if(current()==='lair'){change('escape',4);return}
        a.face=h.x>a.x?1:-1;a.vx=a.vy=0;a.state='idle';
        change('listen',1.8);io.fx('rustle',a.x);
      }
      if(a.mode==='escape'){
        if(walk(a,sites()[a.spot],a.injured?79:103,dt,'flee')||a.time<0){
          change('patrol',0);a.alert=0;
        }
        return;
      }
      if(!t.guided||Threats.safe(s)||d>338){change('escape',2.5);return}
      if(a.mode==='listen'){
        if(a.time<=0){
          if(a.alert<.66){a.wait=0;change('patrol',0)}
          else if(d>181&&!a.injured)change('escape',4);
          else {change('stalk',9.5);rustle(a);io.fx('growl',a.x)}
        }
        return;
      }
      if(a.mode==='stalk'){
        if(d<65){
          a.face=h.x>a.x?1:-1;a.state='snarl';a.vx=a.vy=0;
          change('snarl',1.48);io.fx('snarl',a.x);s.peril.status=1.38;s.peril.report='반달귀  ·  옆으로 피하세요';
        }else if(a.time<=0)change('escape',3);
        else{
          const k=sin(a.time*.7)*min(60,d*.32);
          walk(a,{x:h.x+(a.y-h.y)*k/d,y:h.y-(a.x-h.x)*k/d},a.injured?47:39,dt,'stalk');
        }
      }
      if(a.mode==='snarl'&&a.time<=0)change('rush',.81);
      if(a.mode==='rush'){
        const target=a.attack;
        const end=walk(a,{x:max(2940,min(4276,target.x)),y:min(489,max(-405,target.y))},155,dt,'attack');
        if(dist(a,h)<20&&!s.lens?.shot){
          Threats.wound(s,a,io);io.sync();change('escape',4.8);
        }else if(end||a.time<=0)change('escape',3.5);
      }
      if(['stalk','snarl','rush'].includes(a.mode))s.threat=a;
    }
    function step(dt,real){
      glimmer=max(0,glimmer-dt);
      if(scatter&&(scatter.age+=dt)>3.7)scatter=null;
      if(q.closed)return;
      if(pursuit()){followBoots(dt);return}
      if(current()==='farewell'){
        if(q.fallen)q.fallen.fall=min(1,q.fallen.fall+dt/.76);
        return;
      }
      if(!live())return;
      if(!actor||!s.marks.includes(actor))spawn();
      age(dt);
      if(!s.lens?.shot||s.lens.shot.contact!=null)react(dt);
      if(t.guided&&current()==='hunt'&&s.hero.sneak&&!s.hero.moving&&!s.journey.mounted&&!s.lens&&!s.threat){
        still+=dt;listen-=dt;
        if(still>=2&&listen<=0){
          const d=dist(s.hero,actor);
          const dir=Quests.bearing(s.hero,actor);
          if(d<355){
            const wet=Marsh.wet(actor.x,actor.y),walking=abs(actor.vx)+abs(actor.vy)>1;
            heard=dir+' '+(wet?'물 튀는 소리':walking?'낙엽 밟는 소리':'낮은 숨소리');
            io.fx(wet?'splash':walking?'rustle':'growl',actor.x);
          }else{
            const m=atPrint();
            heard=m?printBearing(m)+'으로 이어진 발자국':names[routine()]+'에서 기다려 보자';
          }
          listen=4+nextRandom()*1.3;
        }
      }else{still=listen=0;heard=''}
      const p=t.guided&&TrailGuide.free(s)&&!s.hero.moving&&!s.threat&&!s.reading&&atPrint();
      if(examining!==p){examining=p;progress=0}
      if(p&&(!q.last||q.last.x!==p.x||q.last.y!==p.y)){
        progress=min(1,progress+real/TrailGuide.seconds);
        if(progress>=1-1e-6){
          q.last={...xy(p),age:0,radius:48,name:p.blood?'핏자국':'마지막 단서'};
          s.saveRequested=true;
        }
      }
      if(s.lens&&!s.lens.glass&&s.hover===actor&&t.guided&&(beat-=real)<=0){
        beat=.72+s.focus*.59;io.fx('pulse',s.hero.x);
      }
    }
    function blocked(a){
      if(a!==actor)return '';
      if(current()!=='hunt')return '발자국을 대조하려면 활동지 세 곳을 먼저 조사하세요.';
      if(!t.guided)return 'L로 이야기 길잡이를 켜고 마지막 추적을 계속하세요.';
      return '';
    }
    // Coordinates are in the animal's sprite, in the direction it is facing.
    // A clean hit can end the encounter immediately, with no health meter.
    function resolve(shot,missile){
      const {u,v,focus}=shot;
      const d=hypot((u-7)/5.8,(v-13)/4.8);
      const chest=d<.80+focus*.26;
      const direct=chest||u>13&&u<20&&v>15&&v<21;
      const body=u>=-14&&u<21&&v>7&&v<20;
      const miss=!missile.hit||(!direct&&!body);
      const done=!miss&&(direct||actor.injured&&body&&v>9);
      const a=actor,film=s.lens?.shot;
      if(!done){
        if(!miss){
          a.injured=true;
          print(a,a.vx||a.face,a.vy,{blood:true,life:500});
          q.last={...xy(a),age:0,radius:48,name:'핏자국'};
          io.burst(a.x,a.y-10,5,'dust');io.fx('impact',a.x);
          Lens.contact(s,{...a,altitude:0},missile);
          if(film){film.outcome='스침  ·  핏자국';film.stop=film.time+1.05}
        }else{
          Lens.contact(s,null,missile);
          io.fx('miss',missile.x);if(film)film.outcome='빗나감';
        }
        if(nextRandom()<(miss?.39:.67)){change('escape',5.2)}
        else{change('stalk',7);io.fx('growl',a.x)}
        s.saveRequested=true;return;
      }
      a.alive=false;
      if(s.threat===a)s.threat=null;
      const fallen=q.fallen={...xy(a),id:a.id,kind:a.kind,coat:a.coat,scale:a.scale,face:a.face,state:a.state,altitude:0,fall:0,name:'반달귀'};
      Lens.contact(s,fallen);
      if(film)film.outcome='마지막 한 발';
      io.fx('impact',a.x);io.burst(a.x,a.y-11,9,'dust');
      s.total++;s.caught++;s.totals.tiger=(s.totals.tiger||0)+1;
      t.advance();s.saveRequested=true;
    }
    function visible(a){return a&&abs(a.x-s.cam.x-240)<290&&abs(a.y-s.cam.y-135)<180}
    function ground(g,holes){
      if(q.closed||!t.guided)return;
      const p=StoryArt.draw(g),marks=pursuit()?q.boots||[]:q.marks;
      for(const m of marks){
        if(!visible(m))continue;
        if(s.tracking&&holes.length<65)holes.push({x:m.x,y:m.y,rx:13,ry:14,amount:.68});
        const boot=m.over!==undefined||m.life===undefined;
        g.save();g.translate(R(m.x),R(m.y));
        if(m.wet){
          g.globalAlpha=max(0,.82-m.age/m.life);p(-5,0,8,1,'#fffaeb');p(1,2,5,1,'#def8ef');
        }else{
          const fade=boot?1:max(0,1-m.age/m.life);
          g.globalAlpha=(s.tracking?.92:.56)*fade;
          g.rotate(Math.atan2(m.dy,m.dx)+PI*.5);
          if(boot){
            if(s.tracking&&!m.over){p(-1,-8,2,2,'#fff3ac');p(-2,-6,4,1,'#ffdf71')}
            p(-3,-5,6,5,'#4d3429');p(-3,2,6,3,'#543528');p(-2,-4,4,1,'#b79b61');
            p(-2,-2,4,1,'#b79b61');p(-2,3,4,1,'#b79b61');
          }
          if(m.over||!boot){
            if(m.over)g.translate(1,1);
            g.rotate(-Math.atan2(m.dy,m.dx)-PI*.5);
            const close=dist(s.hero,m)<=TrailGuide.range;
            const lit=close||s.tracking;
            if(lit)g.globalAlpha=.95*fade;
            Footprints.draw(g,{kind:'moon',x:0,y:0,dx:m.dx,dy:m.dy},lit?12:9,lit?Footprints.red:['#432e26']);
            if(m===examining&&progress>0&&progress<1-1e-6)TrailLight.circle(g,0,0,progress);
          }
          if(m.blood){g.globalAlpha=.96*fade;p(-6,-1,3,2,'#a42614');p(-5,2,1,1,'#8f1616');p(-5,-1,1,1,'#ee6541')}
        }
        g.restore();
      }
      if(live())for(const a of sites()){
        if(!visible(a))continue;
        holes.push({...xy(a),rx:34,ry:34,amount:.75});
        if(current()==='lair'&&!q.visits.includes(a.id)&&(s.tracking||dist(s.hero,a)<43)){
          for(let i=0;i<21;i++)p(a.x+cos(i*.299+s.now*.3)*19,a.y+sin(i*.299+s.now*.3)*8,2,1,'#fee395');
        }
      }
    }
    function append(actors){
      if(q.closed)return;
      if(t.guided&&live())for(const a of sites()){
        if(visible(a))actors.push({...a,taleProp:{art:['lair','prey','drink','cache','scrape'][a.id],glyph:'paw'}});
      }
      if(visible(q.fallen))actors.push(q.fallen);
    }
    function air(g){
      if(q.closed||!t.guided)return;
      const p=StoryArt.draw(g),a=q.shadow;
      if(visible(a)&&glimmer>.01&&pursuit()&&dist(a,s.hero)>27){
        g.save();g.globalAlpha=min(1,glimmer*1.7);
        const w=s.sun.night,leaf=R(3*sin(s.now*4.2));
        StoryArt.oval(p,R(a.x),R(a.y-10),13,6,'#2f2e20bd');
        for(let j=0;j<6;j++){
          const x=a.x+sin(j*3.73)*13+leaf*.32,y=a.y-15+cos(j*1.48)*3;
          StoryArt.oval(p,R(x),R(y),4+j%4,3,w>.65?'#242c21':'#504b28');
          p(x-2,y-3,5,2,w>.65?'#3d4225':'#918142');
        }
        for(const d of [-1,1]){
          p(a.x+d*4-2,a.y-12,5,3,'#241b1a');p(a.x+d*4-1,a.y-11,3,1,'#ffbc42');p(a.x+d*4,a.y-11,1,1,'#ffffcb');
        }
        for(let j=0;j<15;j++){
          const x=a.x+sin(j*37)*16,y=a.y-5+cos(j)*2;
          p(x+leaf*.34,y-2,3,4,w>.65?'#26351f':'#667134');
          p(x+leaf*.34+1,y-4,2,3,w>.65?'#53653c':'#a89545');
        }
        g.restore();
      }
      if(scatter){
        const h=scatter.age;
        for(let i=0;i<6;i++){
          const x=scatter.x+scatter.dir*(i*7+h*(34+i*4))+5*sin(i*2),y=scatter.y-22+sin(i*12)*13-h*(29+i*5);
          const rise=R(sin(i*1.2+h*(13+i*.6))*3);
          p(x,y,4,2,'#312825');
          for(let k=1;k<=4;k++){
            p(x-k,y-k*rise/4,2,2,'#44312d');p(x+2+k,y-k*rise/4,2,2,'#44312d');
          }
        }
      }
    }
    return {step,ground,air,append,map,pin,nearest,describe,goal,changed,bind,pass,blocked,resolve,help,detail,message,sites,
      get hush(){return t.guided&&((pursuit()&&q.shadow&&!q.heard)?min(1,q.shadow.t/3):live()&&actor?max(0,1-dist(s.hero,actor)/257):0)},
      get actor(){return actor},get shadow(){return q.shadow}};
  }
  window.Moontrail={create,wind,territory};
})();
