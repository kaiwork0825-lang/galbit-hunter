// Tracks lie on the ground. Following a trail only reveals evidence that has
// already been left in the hunter's vicinity, never the animal's position.
(() => {
  'use strict';
  const {abs,min,max,atan2,round:R,hypot,sin,cos,PI}=Math;
  const heading=['동','남동','남','남서','서','북서','북','북동'];
  const shapes={
    scat:['###....','###.##.','....##.','..##...','..##..#'],
    bed:['..####...','.##...##.','##.###.##','.#.....#.','..#####..'],
    kill:['##.....##','.##...##.','...###...','.##...##.','##.....##'],
    feed:['..####.','.##..##','.#.#.#.','..###..','...#...','...#...'],
    fur:['......##','...#.##.','..#.##.#','.#.##.#.','..##.#..','.##.#...','###.....'],
    soil:['..#...#..','###.###..','..###.##.','.#.....##','##.####..','..##..##.'],
    bark:['.#..#..#','.#..#..#','.#.#..#.','#..#..#.','#.#..#..','..#.....'],
    branch:['......##','....##..','..##.#..','....#...','..#.....','##.###..'],
    feather:['....###','...####','..####.','..###..','.#.#...','.#.....','#......'],
    grass:['..#..#..#','.#..#..#.','.#..#..#.','#..#..#..']
  };
  const dots={};
  for(const [name,shape] of Object.entries(shapes)){
    dots[name]=shape.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='#'?[[x-(row.length>>1),(shape.length>>1)-y]]:[]));
  }
  const distance=(p,b)=>hypot(p.x-b.x,p.y-b.y);
  const bearing=(x,y)=>heading[(R(atan2(y,x)*4/PI)+8)%8]+'쪽';
  const sign=b=>({fur:'털 뭉치',bark:'긁힌 껍질',soil:'파인 흙',print:b.running?'뛴 자국':'발자국',grass:'눌린 풀',branch:'꺾인 가지',feather:'깃털'})[b.type]||Ecology.signs[b.type];
  const variants={
    bear:['넓은 발바닥','다섯 발톱','안쪽으로 굽은 발','깊은 앞발'],
    wolf:['긴 발톱','긴 앞발','모인 발가락','깊은 앞발'],
    tiger:['큰 발볼','긴 앞발','둥근 앞발','넓게 벌어진 앞발'],
    croc:['옆으로 뻗은 발','굵은 발가락','깊은 뒷발','길게 끌린 뒤꿈치'],
    duck:['모인 물갈퀴','긴 가운데 발가락','넓은 물갈퀴','깊은 물갈퀴'],
    badger:['다섯 발가락','깊은 발톱','긴 앞발톱','둥근 앞발'],
    otter:['작은 물갈퀴','모인 앞발','넓은 물갈퀴','긴 뒷발'],
    squirrel:['긴 뒷발','작은 앞발','벌어진 발가락','긴 발가락'],
    fox:['좁은 앞발','작은 발톱','가는 발볼','긴 발바닥'],
    deer:['좁은 발굽','넓은 발굽','끝이 뾰족한 발굽','갈라진 왼발굽'],
    boar:['짧은 발굽','둥근 발굽','넓은 발굽','긴 발굽'],
    rabbit:['작은 뒷발','긴 뒷발','둥근 뒷발','넓은 뒷발'],
    crane:['긴 가운데 발가락','좁은 발가락','넓게 벌어진 발가락','짧은 발가락']
  };
  function trait(b){
    const named={star:'넓은 발굽',ash:'둥근 발굽',moon:'가는 발볼'}[b.coat];
    if(named)return named;
    const f=Fauna.species[b.kind];
    const group=({swan:'duck',beaver:'otter',raccoon:'badger',buffalo:'boar',leopard:'tiger',lynx:'tiger'})[b.kind]||
      (f.bird?'crane':f.form==='hoof'?'deer':f.form==='hare'?'rabbit':'fox');
    return (variants[b.kind]||variants[group])[b.id%4];
  }
  // Same cut of the footprint in the notebook and on the shore. North
  // points up in the book. Ground impressions turn with the actual gait.
  function imprint(g,kind,x,y,size=40){
    Footprints.draw(g,{kind,x,y,dx:0,dy:-1},R(size/2)-1,['#70432b','#ffe5a9','#905531','#512c21'],2);
  }
  function describe(s,b){
    const age=s.roaming.age(b);
    const when=age<14?'방금 전':age<58?'조금 전':age<115?'한참 전':'희미함';
    const label=s.species[b.kind].name+(b.type==='print'||b.type==='feather'?' ':' · ')+sign(b);
    return label+'  ·  '+when+'  ·  '+bearing(b.dx,b.dy);
  }
  const record=(s,b)=>s.followed.get(s.day+'-'+b.id);
  const matches=(s,a)=>a.id===s.track?.id&&(record(s,a)?.length||0)>=2;
  function bonus(s,a){return [0,20,60,100][min(3,record(s,a)?.length||0)]}
  function findings(s,b){
    if(!b)return '';
    if(b.den)return '이곳에 자주 돌아온다. 멈춰서 바깥쪽 소리를 듣자.';
    if(b.type==='scat')return '배설물의 성분으로 최근 먹이를 알 수 있다.';
    if(b.type==='feed')return '잎 가장자리에 이빨 자국이 남았다.';
    if(b.type==='kill')return '먹이의 잔해가 있다. 주위를 살피자.';
    if(b.type==='bed')return '둥글게 눌린 풀 위에 체온이 남았다.';
    if(b.into)return '물가에서 끊겼다. 건너편 진흙을 살펴보자.';
    if(b.out)return '물기가 남아 있다. 여기서 뭍으로 올라왔다.';
    if(b.running)return '보폭이 길다. 놀라서 달아난 듯하다.';
    if(b.type==='feather')return '깃털이 떨어졌다. 물가에서 날갯소리를 들어 보자.';
    if(b.type==='grass')return '풀이 '+bearing(b.dx,b.dy)+'으로 누워 있다.';
    if(b.type==='branch')return '나뭇가지가 '+bearing(b.dx,b.dy)+'으로 꺾여 있다.';
    return trait(b)+'  ·  '+(s.roaming.age(b)>85?'가장자리가 무너졌다.':'가장자리가 또렷하다.');
  }
  function finish(s,b){
    s.reading=null;
    if(s.roaming.age(b)>=b.life||!s.marks.some(a=>a.id===b.id&&a.alive))return;
    if(!s.tutorial)s.atlas.record(b);
    const primary=Requests.inspect(s,b)||Quests.inspect(s,b);
    if(!primary&&s.track&&s.track.id!==b.id&&s.compared!==b){
      s.compared=b;s.explanation=6;
      return;
    }
    if(b.den&&(b.site==null||Requests.owner(s,b)?.sites[b.site]?.found))Dens.inspect(s,b);
    const key=s.day+'-'+b.id,seen=record(s,b)||[];
    // One patch of soil gives one clue, even if it contains several steps.
    if(seen.every(c=>distance(c,b)>32)){
      seen.push(b);Gear.study(s,b.kind,1);
    }
    s.followed.set(key,seen);
    s.track=b;s.compared=null;s.explanation=5;
    TrailGuide.finish(s,b);
  }
  function select(s,b){
    if(!b||distance(s.hero,b)>TrailGuide.reach)return false;
    if(s.reading?.b===b)return true;
    if(s.reading&&!s.reading.auto)return false;
    s.reading=null;
    s.tracking=true;s.hintTime=0;s.trace=b;s.listening=0;s.heard='';
    s.quest.readTime=0;
    if(b===s.track||b===s.compared){
      finish(s,b);
    }else{
      s.reading={b,progress:0};
      s.hero.face=b.x>s.hero.x?1:-1;
    }
    return true;
  }
  function listen(s,fx){
    const p=s.hero;
    let best=185,source;
    for(const a of s.marks){
      const tracked=(a.id===s.track?.id||Requests.target(s,a))&&Gear.grade(s,a.kind)>=1;
      if(!a.alive||a.storyAnimal||a.activity==='rest'&&!tracked||a.warning>0)continue;
      const d=distance(p,a);
      if(tracked&&d<(a.activity==='rest'?111:221)){best=d;source=a;break}
      if(d<best){best=d;source=a}
    }
    if(!source)return;
    const water=Marsh.wet(source.x,source.y);
    const flying=source.state==='fly';
    const sound=source.activity==='rest'?'나직한 숨소리':flying?'날갯짓':water?'물장구':source.activity==='flee'?'다급한 발소리':'풀잎 스치는 소리';
    const dir=bearing(source.x-p.x,source.y-p.y);
    s.heard=dir+'에서 '+(best>126?'희미한 ':'')+sound;
    fx(water?'splash':flying?'wings':'leaves',source.x);
    s.listenFor=2.5;
  }
  function step(s,real,fx){
    const watching=s.tracking&&!s.lens&&!s.work&&!s.returning&&!s.approach;
    s.observation=min(1,max(0,s.observation+(watching?real/.55:-real/.36)));
    s.trace=null;
    s.explanation=max(0,s.explanation-real);
    const automatic=TrailGuide.step(s,real,fx);
    if(s.reading?.auto&&s.reading.b!==automatic)s.reading=null;
    if(!watching){
      s.listening=0;s.heard='';
      if(!automatic){s.reading=null;return}
    }
    const p=s.hero,r=s.roaming,v=s.trailGuide;
    if(watching){
      const focused=v&&(v.gap<=TrailGuide.range||!v.clue&&(v.tier==='listen'||v.tier==='quiet'));
      s.trace=automatic||Requests.near(s,p.x,p.y,TrailGuide.reach)||Quests.near(s,p.x,p.y,TrailGuide.reach)||
        (focused?null:r.near(p.x,p.y,25));
    }
    if(automatic&&!s.reading&&real>0){
      s.reading={b:automatic,progress:0,auto:true};
      p.face=automatic.x>p.x?1:-1;
    }
    if(s.track&&!s.marks.some(a=>a.id===s.track.id&&a.alive))s.track=null;
    if(s.compared&&(distance(p,s.compared)>29||s.explanation<=0))s.compared=null;
    if(s.reading){
      const b=s.reading.b;
      if(p.moving||distance(p,b)>TrailGuide.reach)s.reading=null;
      else if((s.reading.progress+=real/TrailGuide.seconds)>=1-1e-6)finish(s,b);
    }
    if(!watching)return;
    if(p.moving||s.reading){
      s.listening=0;s.heard='';
    }else if(s.trailGuide?.tier==='listen'||s.trailGuide?.tier==='quiet'){
      s.heard=s.trailGuide.echo?.text||'';
      s.listening=0;
    }else{
      const last=s.listening;
      s.listening+=real;
      if(last<1.85&&s.listening>=1.85)listen(s,fx);
      if(s.listening>7)s.listening=0;
      if(s.heard&&(s.listenFor-=real)<=0)s.heard='';
    }
  }
  function message(s){
    const t=s.track,b=s.trace,v=s.compared,f=s.reading?.b;
    const button=s.pointer.touch?'터치':'E';
    const q=s.quest;
    if(f)return ['흔적을 살피는 중',sign(f)];
    const focus=s.trailGuide;
    if(focus&&!focus.clue&&!focus.flight&&(!b||b.id===focus.id)){
      const name=focus.job?.name||q.name;
      if(focus.tier==='quiet')return [name+'  ·  주변 살피기','발소리를 죽이고 주변을 살펴보자.'];
      if(focus.tier==='listen')return [name+'  ·  귀 기울이기',s.heard||'잠시 멈춰 풀잎과 발소리에 귀를 기울여 보자.'];
    }
    const ticket=Requests.owner(s,b||t)||Requests.ongoing(s),local=Requests.job(s,ticket);
    const site=b?.site!=null&&b.id===ticket?.target&&ticket.sites[b.site];
    if(site&&!site.found)return [local.name+'  ·  '+Requests.status(s,ticket),
      site.sign+'  ·  '+(ticket===s.frontier.active?'잠시 멈추기':button+' 조사')];
    if(q.readTime>0&&q.last)return [q.name+'  ·  '+q.last.sign+'  ·  '+Quests.status(q),q.last.note];
    if(b?.sign!=null&&!q.sites[b.sign].found)return [q.name+'  ·  의뢰 단서  '+(q.count+1)+' / '+q.sites.length,
      q.sites[b.sign].sign+'  ·  '+(!Requests.ongoing(s)&&Quests.next(q)===q.sites[b.sign]?'잠시 멈추기':button+' 조사')];
    if(v)return [describe(s,v),trait(v)+'  ·  다른 개체  ·  '+button+' 추적 변경'];
    if(t&&s.explanation>0&&(!b||b===t||distance(t,s.hero)<15)){
      const n=record(s,t).length;
      const a=s.marks.find(o=>o.id===t.id),extra=a?Gear.facts(s,a):'';
      return [extra?s.species[t.kind].name+'  ·  '+extra:describe(s,t),(n>1?'일치  ·  ':'')+findings(s,t)];
    }
    if(s.tale.guided&&!b&&!t){
      const a=s.tale.lead();
      return ['주변 관찰',s.heard||(a?s.tale.current.name+'  ·  '+Quests.bearing(s.hero,a)+' '+Roaming.metres(s.hero,a)+' m':'잠시 멈춰 주변 소리를 듣는다.')];
    }
    if(local&&(!b||b===t||b.id===ticket.target))return [local.name+'  ·  '+Requests.status(s,ticket),s.heard||Requests.guide(s,false,ticket)];
    if(!q.done&&(!b||b===t)&&(!t||Quests.target(s,t))){
      return [q.name+'  ·  '+Quests.status(q),s.heard||Quests.guide(s)];
    }
    if(b&&b!==t){
      const what=b.type==='print'?'발자국':sign(b);
      return [(t?trait(t)+' 추적 중':'흔적 추적')+'  ·  '+button+'  '+what+' 조사',
        s.heard||(t?'새 흔적의 방향과 남겨진 시간을 비교해 보자.':'흔적 가까이에서 멈춰 자세히 살펴보자.')];
    }
    if(t?.den)return [s.species[t.kind].name+' 보금자리',s.heard||'소리에 귀를 기울여 보자. 어두워지면 포식자가 움직인다.'];
    if(t)return [s.species[t.kind].name+'  ·  '+trait(t)+'  ·  단서 '+record(s,t).length,
      s.heard||(s.roaming.age(t)>=t.life?'흔적이 흐려졌다. 잠시 멈춰 소리를 들어 보자.':t.into?findings(s,t):'마지막 흔적은 '+bearing(t.dx,t.dy)+'으로 이어졌다.')];
    return ['흔적 추적',s.heard||'잠시 걸음을 멈추고 주변 소리를 들어 보자.'];
  }
  function ink(g,b,color,outline,bright){
    if(b.type==='print'){
      const n=bright?12:9;
      return Footprints.draw(g,b,n,[color,bright?outline:null,null,bright?null:outline]);
    }
    const pixels=dots[b.type];
    const x=R(b.x),y=R(b.y);
    const a=atan2(b.dy,b.dx),dx=cos(a),dy=sin(a);
    for(let j=0;j<2;j++){
      g.fillStyle=j?color:outline;
      for(const [u,v] of pixels){
        const xx=R(x+v*dx-u*dy), yy=R(y+v*dy+u*dx);
        if(j)g.fillRect(xx,yy,1,1);
        else if(bright)g.fillRect(xx-1,yy-1,3,3);
        else g.fillRect(xx,yy+1,1,1);
      }
    }
  }
  function paint(g,s){
    const mode=s.observation,cam=s.cam,p=s.hero,v=s.trailGuide;
    g.save();
    const openings=[];
    for(const b of s.roaming.visible(cam)){
      const d=distance(p,b),fade=min(1,3*(1-s.roaming.age(b)/b.life));
      if(s.tutorial&&b.sign!=null&&b.sign>s.quest.count)continue;
      const chosen=b===v?.clue||b===v?.flight||b===s.reading?.b;
      if(chosen&&d<=TrailGuide.range+28*mode){
        openings.push({x:b.x,y:b.y,rx:23,ry:20,amount:.94});
        continue;
      }
      const selected=b.id===v?.id,known=record(s,b)?.includes(b);
      const notable=b.type!=='print'||b.into||b.out||b.seq%3===1;
      const area=(b.den?63:40)+min(1,s.listening/1.55)*22+(s.frontier.lessons.includes(b.kind)?14:0);
      // The main clue and its revealed path are drawn once, after the
      // weather pass. Do not highlight older or later steps underneath.
      const dim=selected&&(v.clue||v.wave||v.tier==='quiet'||v.tier==='listen');
      const strength=dim?0:b===s.trace?1:known?.6:notable?.48:.08;
      const active=mode*min(1,max(0,(area-d)/16))*strength;
      if(active<.08){
        g.globalAlpha=fade*(b.wet?.21:.32);
        ink(g,b,b.wet?'#354e50':'#453225',b.wet?'#ddf2e9':'#d7bf82',false);
        continue;
      }
      g.globalAlpha=fade*min(1,active+.18);
      ink(g,b,selected||!v&&b===s.track?'#ff7165':'#e6cca2','#43242a',true);
      if(active>.28)openings.push({x:b.x,y:b.y,rx:18,ry:16,amount:active*.85});
    }
    if(v?.wave)for(const b of v.wave.marks)openings.push({x:b.x,y:b.y,rx:17,ry:16,amount:.83});
    g.restore();
    return openings;
  }
  window.Trails={ink,imprint,trait,step,select,describe,paint,message,matches,bonus};
})();
