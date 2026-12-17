// Costs and effects live beside the field book labels. Every tier is active
// as soon as it is fitted, even when a new day rebuilds the expedition.
(() => {
  'use strict';
  const {min,max,round:R}=Math;
  const tiers=['기본','들판','산길','원정','장인'];
  const costs=[70,155,295,450];
  const permits=[0,1,3,5];
  const specs=[
    ['glass','쌍안경','Z로 새와 먼 동물을 관찰합니다. 총을 들지 않고 색과 행동을 기록할 수 있습니다.',n=>n?'배율 '+(1+n*.4).toFixed(1)+'배':'맨눈 관찰'],
    ['rifle','강선 총열','유효 사거리와 숨을 참았을 때의 확실한 명중 거리가 함께 늘어납니다.',n=>'사거리 '+(15+n*1.5)+' m'],
    ['scope','가죽 견착대','방아쇠를 당길 때 총을 어깨에 받쳐 줍니다. 들숨과 날숨의 흔들림을 줄입니다.',n=>'조준 흔들림 '+(100-12*n)+'%'],
    ['boots','사슴가죽 장화','축축한 갈대밭에서도 발소리가 작아집니다. 너무 가까우면 짐승이 눈치챕니다.',n=>'발소리 '+(100-7*n)+'%'],
    ['knife','무두질 칼','실수로 가죽을 잘못 긁었을 때 손상이 줄어듭니다. 바늘의 속도는 유지됩니다.',n=>'가죽 손상 '+(100-8*n)+'%'],
    ['pack','등짐 끈','배낭을 몸에 밀착시켜 달릴 때 기운을 아낍니다. 목이 마르면 더 빨리 지칩니다.',n=>'달리기 소모 '+(100-9*n)+'%'],
    ['canteen','수통','여울이나 폭포에서 더 많은 물을 담아 먼 길을 떠날 수 있습니다.',n=>'용량 '+(1000+n*250)+' mL'],
    ['lantern','황동 등불','밤에 발밑을 더 넓게 밝힙니다. 조준경의 어두운 그림자도 옅어집니다.',n=>'불빛 반경 '+(7.9+n*1.8).toFixed(1)+' m'],
    ['coat','모피 외투','밤이 깊어져도 체온이 천천히 떨어집니다. 불가에 다가가 몸을 녹일 수 있습니다.',n=>'추위 저항 '+(270+n*95)+'초'],
    ['aid','구급 주머니','H로 붕대를 감을 때 더 많은 체력을 회복합니다. 3단계 쉼터에서 붕대를 만듭니다.',n=>'붕대 회복 +'+(30+8*n)]
  ];
  const all=specs.map(([id,name,desc,effect],index)=>({id,name,desc,effect,index}));
  const rank=(s,key)=>s.tutorial?0:min(4,max(0,s.frontier?.profile?.[key]|0));
  const power=(s,key)=>1-({scope:.12,boots:.07,knife:.08,pack:.09}[key]||0)*rank(s,key);
  const range=s=>150+15*rank(s,'rifle');
  const volume=s=>1000+250*rank(s,'canteen');
  const field=s=>s.home||s.journey.camps.some(o=>o.built&&o.level>=3&&Ecology.dist(s.hero,o)<50);
  function apply(s,item){
    const c=s.frontier,l=rank(s,item.id);
    if(l>=4)return false;
    c.profile[item.id]=l+1;
    if(!c.gear.includes(item.id))c.gear.push(item.id);
    s.range=range(s);s.saveRequested=true;return true;
  }
  function cost(s,item){
    const l=rank(s,item.id);
    return l===4?0:(s.frontier.vouchers||0)>0?0:costs[l];
  }
  function reason(s,item){
    const n=rank(s,item.id);
    if(n===4)return '가장 높은 단계입니다.';
    if(s.frontier.permit<permits[n])return Districts.areas[permits[n]].name+' 개척 후 이용할 수 있어요.';
    if(!field(s))return '본부나 3단계 이상 쉼터에서 개량하세요.';
    return s.wallet.gold<cost(s,item)?'골드가 부족합니다. 가죽을 팔거나 의뢰를 마치세요.':'';
  }
  function fit(s,item){
    const error=reason(s,item);
    if(error)return error;
    const price=cost(s,item);
    if(!apply(s,item))return '';
    if(!price)s.frontier.vouchers--;else s.wallet.gold-=price;
    s.meals.persist();MarshAudio.play('identify');
    return item.name+'  ·  '+item.effect(rank(s,item.id))+' 적용';
  }
  const research=q=>['sample','plant','watch'].includes(q.type);
  function reward(q){
    if(q.key===0)return '쌍안경  ·  보유 시 개량권 1장';
    if(q.legend)return '장비 개량권 1장  ·  전설 기록';
    if(research(q))return '생태 수업  ·  '+Fauna.species[q.kind].name+' 추적 숙련 +2';
    if(q.type==='food')return '답례품  ·  주먹밥 1개와 붕대 1개';
    if(q.type==='pelt')return '무두질 연습  ·  장비 개량권 1장';
    return '사냥 보상  ·  '+Fauna.species[q.kind].name+' 추적 숙련 +1';
  }
  function pay(s,q){
    const c=s.frontier;
    if(q.type==='food'){
      s.meals.stock.rice++;c.supply.bandage++;
    }else{
      if(q.legend||q.type==='pelt'||q.key===0){
        if(q.key===0&&!rank(s,'glass'))apply(s,all[0]);
        else c.vouchers=(c.vouchers||0)+1;
      }
      study(s,q.kind,research(q)?2:1);
    }
  }
  function study(s,kind,n){
    if(s.tutorial||!kind)return;
    const c=s.frontier;
    c.skills[kind]=min(99,(c.skills[kind]||0)+n);s.saveRequested=true;
  }
  function mark(s,a,kill=false){
    if(s.tutorial||!a?.meta)return;
    const c=s.frontier,k=a.kind,form=a.coat||k;
    const r=c.records[k]??={observed:0,hunted:0,best:0};
    if(kill){
      r.hunted++;
      if(!c.collection.includes(form))c.collection.unshift(form);
    }else{
      if(a.journalled||a.id>=10000&&c.witnessed.includes(a.uid))return;
      if(a.id>=10000)c.witnessed.push(a.uid);
      a.journalled=true;r.observed++;
      study(s,k,1);
    }
    if(!c.album.includes(form))c.album.push(form);
    r.best=max(r.best,a.mass||a.meta.mass);
    r.last=Land.location(a.x,a.y);r.weather=s.weather.name;r.period=Fauna.period(s);
    s.saveRequested=true;
  }
  const grade=(s,k)=>[2,5,9].filter(n=>(s.frontier.skills[k]||0)>=n).length;
  function facts(s,a,glass=false){
    const v=grade(s,a.kind)+(glass?1:0);
    const chunks=[];
    if(v>=1)chunks.push(a.young?'새끼':a.sex||'성체');
    if(v>=2)chunks.push((a.mass||a.meta.mass)+' kg');
    if(v>=3)chunks.push(a.temperament>1.04?'예민함':a.temperament<.94?'느긋함':'신중함');
    return chunks.join(' · ');
  }
  window.Gear={all,tiers,permits,costs,rank,power,range,volume,field,cost,reason,fit,reward,pay,study,mark,grade,facts};
})();
