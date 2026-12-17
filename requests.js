// Regional contracts share the physical track index and individual animal IDs.
// Their objectives stay separate from the three original expedition hunts.
(() => {
  'use strict';
  const {abs,hypot,min,max,cos,sin,round:R}=Math;
  const {dist}=Ecology;
  // The selected ticket supplies the map and field guide. Interactions use
  // the actual owner of a print, animal, or hide, regardless of selection.
  const ongoing=(s,q)=>{
    if(s.tutorial)return null;
    const c=s.frontier;
    return !q||c.active?.id===q.id?c.active:c.otherJobs?.find(a=>a.id===q.id);
  };
  const tickets=s=>ongoing(s)?[s.frontier.active,...(s.frontier.otherJobs||[])]:[];
  const pin=s=>s.tutorial?null:Contracts.jobs[s.frontier.pin];
  const job=(s,a=ongoing(s))=>a?Contracts.find(a.id):null;
  const owner=(s,b)=>{
    if(!(b?.id>=10000)||s.tutorial)return null;
    const c=s.frontier;
    return c.active?.target===b.id?c.active:c.otherJobs?.find(a=>a.target===b.id);
  };
  const trust=(s,zone)=>Contracts.jobs.filter(q=>q.zone===zone&&s.frontier.cleared.includes(q.id)).length;
  const complete=(s,q)=>s.frontier.cleared.includes(q.id);
  const available=(s,q)=>Districts.open(s,q.zone)&&(!q.legend||trust(s,q.zone)>=5);
  const contact=q=>Villagers.spot(q);
  const able=(s,q)=>q.hour==='any'||q.hour===Fauna.period(s)||q.hour==='day'&&Fauna.period(s)==='dawn';
  const timeLabel=q=>q.hour==='day'?'새벽~낮':q.hour==='any'?'언제나':q.time;
  const waitUntil=q=>q.hour==='day'?'새벽':q.time;
  const confirm=a=>a.sites.every(b=>b.found);
  const target=(s,b)=>!!owner(s,b);
  const meat=s=>s.meals.stock.raw+s.meals.stock.roast;
  const ready=(s,q=job(s))=>{
    const a=q&&ongoing(s,q);
    return !!a&&(q.type==='food'?meat(s)>=q.amount:!!a.fulfilled);
  };
  const show=(s,msg,t=3)=>{s.alert=msg;s.hintTime=t;document.getElementById('notice').textContent=msg};
  const trait=q=>q.legend?Fauna.legends[q.zone].feature:q.coat?Contracts.name(q):
    Fauna.species[q.kind].name+'  ·  '+Trails.trait({kind:q.kind,id:10000+q.key});
  const watchSeconds=2;
  const handoff=q=>q.type==='food'?'고기 전달':q.type==='pelt'?'가죽 전달':
    q.type==='sample'||q.type==='plant'?'표본 전달':'보고';
  const reportTo=q=>q.who+'에게 '+handoff(q);
  const portions=(s,need)=>min(need,meat(s));
  const plants={waterdeer:'고라니가 뜯은 풀',ibex:'산양이 뜯은 풀',moose:'뜯다 남긴 물풀',pheasant:'꿩이 쪼던 이삭'};
  // Only food comes from the shared pack. A reserved hide or sample belongs
  // to one specific contract, even if other requests name the same species.
  function progress(s,q){
    const kind=Fauna.species[q.kind].name;
    const item=q.type==='pelt'?kind+' 가죽':q.type==='food'?'고기':
      q.type==='sample'?kind+' 배설물':q.type==='plant'?plants[q.kind]:null;
    const need=q.type==='food'?q.amount:1;
    const have=complete(s,q)?need:q.type==='food'?portions(s,need):Number(ready(s,q));
    return {delivery:!!item,label:item?'납품':q.hunt?'사냥':'관찰',name:item||Contracts.name(q),
      count:have+'/'+need,full:have===need};
  }
  function signsFor(q){
    if(q.type==='food')return [];
    const spec=Fauna.species[q.kind];
    const signs=['print'];
    if(q.type==='den'||q.legend)signs.push(spec.predator?'kill':'feed');
    if(q.type==='sample'||q.type==='plant')signs.push(q.type==='sample'?'scat':'feed');
    else if(q.type==='den'||q.legend)signs.push('bed');
    else signs.push(spec.bird?'feather':q.kind==='croc'?'soil':q.i%2?'fur':'grass');
    if(q.legend)signs.splice(1,0,q.kind==='croc'?'soil':spec.predator?'fur':'bark');
    else if(q.zone>0&&['rare','hunt','pelt'].includes(q.type)){
      signs.splice(1,0,spec.bird?'feed':spec.predator?'kill':spec.water?'soil':q.i%2?'branch':'feed');
    }
    return signs;
  }
  // A single checklist for the conversation, paper notebook and map. Read
  // existing saves from their actual sites, even when browsing another job.
  function objectives(s,q){
    const a=ongoing(s,q);
    const done=complete(s,q),report=done||ready(s,q),steps=[];
    const add=(text,met)=>steps.push({text,done:done||!!met});
    const kind=Fauna.species[q.kind].name;
    if(q.type==='food'){
      const left=q.amount-portions(s,q.amount);
      add(a&&left>0&&left<q.amount?'고기 '+left+'점 더 준비':'고기 '+q.amount+'점 준비',report);
    }else if(q.type==='sample'||q.type==='plant'){
      // Taking the last sample also examines the last sign.
      add(kind+' 발자국 조사',report||a?.sites[0]?.found);
      add(q.type==='sample'?'배설물 채취':q.kind==='pheasant'?'쪼다 남긴 이삭 채취':q.kind==='moose'?'물풀 채취':'뜯긴 풀 채취',report);
    }else{
      const total=a?.sites.length||signsFor(q).length;
      const found=a?.sites.filter(p=>p.found).length||0;
      const track=q.type==='den'?(q.kind==='croc'?'둥지':'굴')+'까지 ':q.type==='watch'?kind+' ':'';
      add(track+(a?'흔적 조사 '+found+'/'+total:'흔적 '+total+'곳 조사'),report||a?.caught||found===total);
      if(q.type==='watch')add('조준경으로 '+watchSeconds+'초 관찰',report);
      else{
        const animal=q.legend?kind+' '+Contracts.name(q):q.coat?Contracts.name(q):'추적한 '+kind;
        add(animal+' 사냥',a?.caught||report);
        if(q.type==='pelt')add('무두질',report);
      }
    }
    add(reportTo(q),done);
    return steps;
  }
  function plan(s,q){
    const seed=s.runSeed^Math.imul(q.key+100,0x2c1b3c6d);
    const rng=Ecology.random(seed),o=Districts.areas[q.zone],spec=Fauna.species[q.kind];
    const a={id:q.id,target:10000+q.key,sites:[],caught:false,fulfilled:false,watch:0};
    if(q.type==='food')return a;
    const signs=signsFor(q);
    const prior=[...s.frontier.log,...tickets(s)].filter(v=>v.home&&Contracts.find(v.id)?.zone===q.zone);
    const radius=q.zone?Math.min(Math.hypot(o.r-o.l,o.b-o.t)*.7,665+q.i*157+(q.legend?390:0)):460+q.i*107;
    // Give return trips a different approach and hunting ground. A narrow
    // shoreline may have fewer options, so relax spacing before terrain.
    const recent=(p,gap)=>prior.some(v=>{
      const first=v.first||v.sites?.[0];
      return dist(v.home,p)<gap||first&&dist(first,p)<gap*.74;
    });
    const wantsDen=signs.at(-1)==='bed';
    // Work backwards from a valid den or waterline, bending the spoor around
    // cliffs. Keep the site on the actual route rather than pinning a live NPC.
    for(let attempt=0;attempt<64;attempt++){
      const home=Ecology.spot(q.zone,q.kind,rng,o,radius);
      const gap=attempt<22?315:attempt<42?225:attempt<56?114:0;
      if(!home||recent(home,gap)||dist(home,o)<(q.legend?(q.zone?840:520):q.zone?320:220)&&attempt<43)continue;
      const line=[home];
      let angle=Math.atan2(o.y-home.y,o.x-home.x)+rng()*1.4-.7;
      for(let i=0;i<signs.length;i++){
        const p=line[0];let best,score=Infinity;
        for(let v=0;v<110;v++){
          const dir=angle+(rng()-.5)*(v<36?3.45:6.28);
          const d=wantsDen&&!i?31+rng()*27:66+rng()*(95+q.zone*12);
          const x=R(p.x+cos(dir)*d),y=R(p.y+sin(dir)*d);
          if(x<o.l+44||x>o.r-44||y<o.t+59||y>o.b-44||!Ecology.land(x,y)||Marsh.shore(x,y)<4||
            hypot(x-o.x,y-o.y)<100||line.slice(1).some(b=>hypot(x-b.x,y-b.y)<65))continue;
          let valid=true;
          for(let j=1;j<=d/4;j++){
            const u=p.x+(x-p.x)*j*4/d,b=p.y+(y-p.y)*j*4/d;
            if(Terrain.reserve(u,b)||!spec.water&&!spec.bird&&Marsh.wet(u,b)){valid=false;break}
          }
          if(!valid)continue;
          const weight=dist(o,{x,y})+rng()*120+(spec.water?min(80,Marsh.shore(x,y))*4:0);
          if(weight<score){score=weight;best={x,y}}
          if(v>22&&best)break;
        }
        if(!best)break;
        line.unshift(best);
        angle=Math.atan2(o.y-best.y,o.x-best.x)+rng()*1.9-.95;
      }
      if(line.length!==signs.length+1||recent(line[0],gap*.68))continue;
      a.home=home;
      a.sites=signs.map((type,i)=>{
        const p=line[i],to=line[i+1],d=dist(p,to)||1,dir=Quests.bearing(p,to);
        const evidence=type==='bed'?Dens.label(q.kind):Ecology.signs[type];
        return {...p,type,sign:evidence,found:false,place:(i?'다음 ':'첫 ')+evidence,dx:(to.x-p.x)/d,dy:(to.y-p.y)/d,
          note:({print:'발끝이 '+dir+'을 향한다.',feather:dir+' 풀 사이로 깃털이 흩어져 있다.',branch:dir+' 나뭇가지가 부러져 있다.',
            fur:dir+' 덤불에 같은 털이 걸렸다.',grass:'낮은 풀이 '+dir+'으로 누웠다.',
            feed:q.type==='plant'?'먹다 남긴 식물을 수첩에 붙였다.':'먹이 자국이 '+dir+'까지 이어진다.',
            scat:'표본을 감싸 연구원에게 가져가자.',bark:'긁힌 자국이 '+dir+'으로 이어진다.',
            kill:dir+'에 먹이를 끌고 간 흔적이 있다.',soil:'발을 디딘 흙이 '+dir+'으로 밀렸다.',
            bed:'자리를 뜬 지 얼마 안 됐다. '+dir+'에서 소리가 들리는지 기다려 보자.'})[type]};
      });
      return a;
    }
    return null;
  }
  function clearTrail(s){
    s.track=s.trace=s.compared=s.reading=null;
    s.trailGuide=null;
    s.heard='';s.explanation=0;
  }
  function track(s,q){
    const c=s.frontier,a=ongoing(s,q);
    if(!a)return false;
    if(c.active!==a){
      c.otherJobs.splice(c.otherJobs.indexOf(a),1);
      c.otherJobs.unshift(c.active);c.active=a;
      clearTrail(s);
    }
    c.pin=-1;s.tale?.guide(false);s.saveRequested=true;
    return true;
  }
  function accept(s,q){
    if(s.tutorial||ongoing(s,q)||!available(s,q)||complete(s,q)||dist(contact(q),s.hero)>36)return false;
    const a=plan(s,q);
    if(!a){s.book.notice='지금은 흔적을 찾을 수 없습니다. 다른 의뢰를 골라 주세요.';return false}
    const c=s.frontier,extra=!!c.active;
    if(extra)c.otherJobs.push(a);
    else{c.active=a;clearTrail(s);s.tale?.guide(false)}
    c.pin=-1;
    s.roaming.assign(a);
    s.quest.card=0;s.saveRequested=true;
    const hint=extra?(s.pointer.touch?'수첩에서 추적 선택':'N 수첩에서 추적 선택'):q.type==='food'?objectives(s,q).find(o=>!o.done).text:
      (s.pointer.touch?'지도':'M 지도')+'에서 첫 단서를 확인하세요.';
    MarshAudio.play('page');show(s,q.name+'  ·  '+hint,4);
    return true;
  }
  function remove(s,a,reported){
    const c=s.frontier;
    s.roaming.release(a,reported);
    if(s.trailGuide?.owner===a||s.track?.id===a.target||s.trace?.id===a.target||s.compared?.id===a.target)clearTrail(s);
    if(a===c.active){
      c.active=c.otherJobs.shift()||null;
      c.pin=-1;
    }else c.otherJobs.splice(c.otherJobs.indexOf(a),1);
    s.saveRequested=true;
  }
  function abandon(s,q=job(s)){
    const a=ongoing(s,q);
    if(!a||a.caught||ready(s,q))return false;
    remove(s,a,false);
    show(s,'의뢰를 보류했습니다. 주민에게 다시 받을 수 있습니다.');
    return true;
  }
  function claim(s,q=job(s)){
    const c=s.frontier,a=ongoing(s,q);
    if(!q||!ready(s,q)||complete(s,q)||dist(s.hero,contact(q))>36)return false;
    if(q.type==='food'){
      const st=s.meals.stock,raw=min(q.amount,st.raw);
      st.raw-=raw;st.roast-=q.amount-raw;
    }
    c.cleared.push(q.id);c.supply.wood+=q.bonus;
    const home=a.home,first=a.sites[0];
    c.log.unshift({id:q.id,day:c.days+1,weather:s.weather.name,home,first:first&&{x:first.x,y:first.y}});
    if(q.type==='sample'||q.type==='plant'||q.type==='watch'){
      if(!c.lessons.includes(q.kind))c.lessons.push(q.kind);
    }
    if(q.legend){
      c.permit=min(7,max(c.permit,q.zone+1));s.roaming.settle();
    }
    Gear.pay(s,q);remove(s,a,true);
    if(!c.active&&q.legend&&q.zone<7)c.pin=(q.zone+1)*10;
    s.wallet.gold+=q.gold;s.meals.persist();s.saveRequested=true;
    MarshAudio.play(q.legend?'win':'identify');
    show(s,q.name+' 완료  ·  +'+q.gold+' G  ·  목재 +'+q.bonus,4);return true;
  }
  function locked(s,animal){
    const a=owner(s,animal);
    if(!a)return '';
    const q=job(s,a);
    if(!q.hunt)return '조사 대상입니다. 쏘지 않고 기록하세요.';
    if(!confirm(a))return '먼저 지정된 흔적을 조사하세요.';
    return able(s,q)?'':'사냥 시간  ·  '+timeLabel(q);
  }
  function inspect(s,b){
    const a=owner(s,b);
    if(!a||b.site==null)return false;
    const q=job(s,a),site=a.sites[b.site];
    if(!site||site.found)return true;
    if(site!==a.sites.find(o=>!o.found)){show(s,'앞에서 놓친 흔적을 먼저 확인하세요.');return true}
    if(!able(s,q)&&!q.hunt&&b.site===a.sites.length-1){show(s,'쉼터에서 '+waitUntil(q)+'까지 기다렸다가 조사하세요.');return true}
    site.found=true;a.last=b.site;s.saveRequested=true;
    if(confirm(a)&&['sample','plant'].includes(q.type)){
      a.fulfilled=true;show(s,site.sign+' 채취 완료  ·  '+q.who+'에게 돌아가세요.',4);
    }else if(a!==s.frontier.active)show(s,site.note,2.5);
    else s.hintTime=0;
    MarshAudio.play(confirm(a)?'identify':'leaves');return true;
  }
  function capture(s,animal){
    const a=owner(s,animal);
    if(!a||a.caught)return false;
    const q=job(s,a);
    if(!q.hunt||!confirm(a))return false;
    a.caught=true;a.fulfilled=q.type!=='pelt';
    show(s,a.fulfilled?'사냥 완료  ·  '+reportTo(q):s.pointer.touch?'쓰러진 동물을 눌러 가죽을 벗기세요.':'쓰러진 동물 옆에서 E로 무두질하세요.',5);
    return true;
  }
  function pelt(s,item){
    const a=tickets(s).find(v=>v.caught&&!v.fulfilled&&item.uid===Frontier.identity(s,v.target));
    if(!a||job(s,a).type!=='pelt')return false;
    a.fulfilled=true;a.hide={...item};a.body=null;s.saveRequested=true;
    return true;
  }
  function watch(s,dt){
    const a=s.lens&&owner(s,s.hover);
    // Continuous observation cannot be split between animals.
    if(s.observingJob&&s.observingJob!==a&&!s.observingJob.fulfilled)s.observingJob.watch=0;
    s.observingJob=a||null;
    if(!a||a.fulfilled)return;
    const q=job(s,a);
    if(q.type!=='watch'||!confirm(a)||!able(s,q)){a.watch=0;return}
    if((a.watch+=dt)>=watchSeconds){
      a.fulfilled=true;s.saveRequested=true;MarshAudio.play('identify');
      show(s,'관찰 완료  ·  '+q.who+'에게 관찰 결과를 전하세요.',5);
    }
  }
  function next(s,a=ongoing(s)){
    if(!a)return null;
    const q=job(s,a);
    if(ready(s,q)||q.type==='food')return {...contact(q),place:q.who+'에게 가기',contact:true};
    if(a.caught){
      const p=s.bodies.find(b=>b.uid===Frontier.identity(s,a.target));
      if(p)return {x:p.x,y:p.y,place:'무두질',contact:true};
    }
    return a.sites.find(b=>!b.found)||{...a.home,place:'마지막 활동 구역',habitat:true};
  }
  function near(s,x,y,r=26){
    if(!ongoing(s))return null;
    let chosen=null,best=r;
    for(const a of tickets(s)){
      const b=a.sites.find(u=>!u.found);
      if(!b)continue;
      const d=hypot(x-b.x,y-b.y);
      if(d<=best){
        chosen=a;best=d;
        if(a===s.frontier.active)break;
      }
    }
    return chosen?s.roaming.near(x,y,r,chosen.target,true):null;
  }
  function status(s,a=ongoing(s)){
    const q=job(s,a);
    if(!q)return '';
    if(ready(s,q))return reportTo(q);
    if(q.type==='food')return '고기  '+progress(s,q).count;
    if(a.caught)return s.pointer.touch?'동물 터치  ·  무두질':'E  무두질';
    if(!confirm(a))return '단서  '+a.sites.filter(b=>b.found).length+' / '+a.sites.length;
    return !able(s,q)?waitUntil(q)+'까지 휴식':q.hunt?'지정 개체 사냥':watchSeconds+'초간 관찰';
  }
  function guide(s,brief=false,a=ongoing(s)){
    const q=job(s,a),p=next(s,a);
    const v=s.trailGuide;
    if(brief&&a===v?.ticket&&!a.caught&&!ready(s,q)){
      const hint=TrailGuide.detail(s,v);
      if(hint)return '흔적 '+a.sites.filter(b=>b.found).length+'/'+a.sites.length+'  ·  '+hint;
      if(!v.clue&&able(s,q)){
        if(v.tier==='quiet')return q.type==='watch'?'조준경으로 2초간 관찰':'은신하고 주변 살피기';
        if(v.tier==='listen')return '멈춰서 소리 듣기';
      }
    }
    const where=Quests.bearing(s.hero,p)+' '+Roaming.metres(s.hero,p)+' m';
    if(ready(s,q)){
      if(!brief)return reportTo(q)+'  ·  '+where;
      if(dist(s.hero,p)<=36)return reportTo(q);
      return q.who+'에게 '+(progress(s,q).delivery?'전달':'보고')+'  ·  '+where;
    }
    if(q.type==='food')return brief?'생고기 또는 잘 익은 고기':'생고기 또는 잘 익은 고기를 준비하세요.';
    if(a.caught)return brief?(dist(s.hero,p)<20?'쓰러진 동물 무두질':'무두질  ·  '+where):'쓰러진 동물  ·  '+where;
    if(!able(s,q)&&(confirm(a)||!q.hunt&&p===a.sites.at(-1)))
      return '쉼터에서 '+waitUntil(q)+(brief?'까지 대기':'까지 기다리세요.');
    if(!confirm(a)){
      const close=dist(s.hero,p)<=TrailGuide.reach;
      if(brief)return '흔적 '+a.sites.filter(site=>site.found).length+'/'+a.sites.length+'  ·  '+(close?p.sign+' 조사':where);
      return close?p.sign+(a===s.frontier.active?'  ·  잠시 멈추기':s.pointer.touch?'  ·  눌러서 조사':'  ·  E 조사'):p.sign+' 탐색  ·  '+where;
    }
    if(dist(s.hero,p)>164)return brief?'활동 구역  ·  '+where:where+' 부근에서 흔적 찾기';
    if(q.type==='watch')return (brief?'조준경으로 ':s.pointer.touch?'대상 터치  ·  ':'우클릭  ·  ')+watchSeconds+'초간 관찰';
    return brief?'추적한 개체 사냥  ·  '+timeLabel(q):Contracts.name(q)+'  ·  추적한 개체 사냥';
  }
  window.Requests={ongoing,tickets,track,owner,pin,job,trust,complete,available,contact,able,confirm,target,ready,meat,timeLabel,handoff,progress,objectives,trait,plan,
    accept,claim,abandon,locked,inspect,capture,pelt,watch,next,near,status,guide,show};
})();
