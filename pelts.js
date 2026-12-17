// Field dressing, timing checks and trading. The work clock uses real seconds.
(() => {
  'use strict';
  const {round,min,max,floor,random,abs,hypot}=Math;
  const grades=['S','A','B','C'];
  const rates=[2,1.5,1,.5];
  const prices={...Fauna.prices,fox:140,rabbit:60,crane:80,boar:100,deer:120};
  const grade=d=>grades[d<=8?0:d<=24?1:d<=50?2:3];
  const price=item=>prices[item.kind]*rates[grades.indexOf(grade(item.damage))]*(Quests.coats[item.coat]?2:1);
  const duration=10, pack=1.4, pageSize=4;
  const key='goldmarsh.leather.1';
  function load(){
    try{
      const save=JSON.parse(localStorage.getItem(key));
      if(save&&Number.isSafeInteger(save.gold)&&save.gold>=0&&Array.isArray(save.items)){
        const filter=bag=>bag.filter(item=>item&&Object.hasOwn(prices,item.kind)&&Number.isInteger(item.damage)&&item.damage>=0&&item.damage<=100);
        save.items=filter(save.items);
        save.stores=Object.fromEntries(Object.entries(save.stores||{}).filter(([,a])=>Array.isArray(a)).map(([id,bag])=>[id,filter(bag)]));
        return save;
      }
    }catch{}
    return {gold:0,items:[],stores:{}};
  }
  function save(wallet){
    try{localStorage.setItem(key,JSON.stringify(wallet))}catch{}
  }
  function schedule(){
    const count=2+floor(random()*3);
    // Stagger prompts within separate time slots, leaving space after the last result.
    const slot=8.65/count;
    return Array.from({length:count},(_,i)=>({
      start:.67+i*slot+random()*(slot-1.56), sweep:(1.95+random()*.16)/1.2,
      center:.385+random()*.38, zone:.094, perfect:.017, pos:0, result:null, warned:false
    }));
  }
  function create(s,fx,report,hint){
    s.wallet=load();
    s.shop=false;s.page=0;s.receipt='';s.reward=null;
    function trade(i){
      const bag=s.wallet.items;
      if(!s.shop||!bag.length)return;
      if(i!==-1&&(i<0||i>=bag.length))return;
      const sold=i===-1?bag.splice(0):bag.splice(i,1);
      const amount=sold.reduce((sum,item)=>sum+price(item),0);
      s.wallet.gold+=amount;
      save(s.wallet);
      s.page=min(s.page,max(0,floor((bag.length-1)/pageSize)));
      s.receipt='가죽 '+sold.length+'장 판매   +'+amount.toLocaleString('ko-KR')+' G';
      fx('sell');report(s.receipt);
    }
    function down(a){
      const corpse={
        uid:a.uid,kind:a.kind,coat:a.coat,face:a.face,x:max(Land.west+20,min(Land.east-20,a.x)),y:max(Land.north+46,min(Land.south-30,a.y)),
        scale:a.scale||1,bare:Wildlife.bare(a),state:a.state,altitude:a.flight,fall:0,span:.78+a.flight*.008
      };
      s.bodies.push(corpse);
      return corpse;
    }
    function select(x,y,near){
      let best=near?32:Infinity, chosen=null;
      for(let b of s.bodies){
        const dx=abs(x-b.x),dy=abs(y-b.y+(near?0:5));
        if(!near&&(dx>(b.kind==='rabbit'?11:20)||dy>12))continue;
        const d=hypot(dx,dy);
        if(d<best){best=d;chosen=b}
      }
      return chosen;
    }
    function step(dt){
      for(let b of s.bodies){
        if(b.fall>=1)continue;
        const old=b.fall;
        b.fall=min(1,b.fall+dt/b.span);
        if(old<.74&&b.fall>=.74)fx(Marsh.wet(b.x,b.y)?'splash':'fall',b.x);
      }
      s.near=select(s.hero.x,s.hero.y,true);
    }
    function start(b){
      if(!b||!s.bodies.includes(b))return;
      const p=s.hero;
      p.face=b.x>=p.x?1:-1;p.up=p.down=p.sneak=p.moving=false;
      p.cool=p.cast=0;
      s.work={body:b,t:0,checks:s.tutorial?Tutorial.checks():schedule(),active:null,feedback:null,
        damage:0,strokes:0,side:b.x<240?1:-1};
      s.hintTime=0;s.reward=null;s.focus=0;s.hover=null;
      report(s.species[b.kind].name+' 무두질 시작. 바늘이 표시된 칸에 들어오면 E를 누르세요.');
    }
    function judge(timedOut=false){
      const w=s.work,c=w?.active;
      if(!c||c.result)return;
      const diff=abs(c.pos-c.center);
      const result=timedOut||diff>c.zone?'damage':diff<=c.perfect?'perfect':'good';
      if(s.tutorial&&result==='damage'){Tutorial.retry(w,c,fx);return}
      c.result=result;
      const penalty=result==='perfect'?0:result==='good'?.16+.08*(diff-c.perfect)/(c.zone-c.perfect):1;
      w.damage+=penalty*100*Gear.power(s,'knife')/w.checks.length;
      w.feedback={result,pos:c.pos,when:w.t,check:c};
      w.active=null;
      fx(result);
      report({damage:'실패 · 가죽 손상',perfect:'완벽',good:'성공'}[result]);
    }
    function workStep(dt){
      const w=s.work;
      w.t+=s.tutorial?Tutorial.workDelta(w,dt):dt;
      if(w.retry>0)return false;
      const b=w.body;
      for(let c of w.checks){
        if(c.result)continue;
        if(!c.warned&&w.t>=c.start-.26){c.warned=true;fx('check')}
        if(w.t<c.start)break;
        w.active=c;c.pos=(w.t-c.start)/c.sweep;
        if(c.pos>c.center+c.zone+.015)judge(true);
        break;
      }
      if(w.t>.54+w.strokes*.59&&w.t<9.91){
        w.strokes++;
        if(!w.active)fx('scrape',b.x);
      }
      if(w.t>=duration&&!w.item){
        w.item={uid:b.uid,kind:b.kind,coat:b.coat,damage:round(w.damage)};
      }
      if(w.t>=duration+.98&&!w.stored){
        w.item.meat=s.meals.harvest();
        if(!s.tutorial){
          if(!Requests.pelt(s,w.item))s.wallet.items.unshift(w.item);
          save(s.wallet);s.saveRequested=true;
        }
        w.stored=true;
        fx('bag',b.x);
        report(s.species[b.kind].name+' 가죽 '+grade(w.item.damage)+'등급 획득'+(w.item.meat?', 생고기 한 점 획득':''));
      }
      if(w.t<duration+pack)return false;
      s.bodies.splice(s.bodies.indexOf(b),1);
      if(s.tutorial)s.tutorial.pelt=w.item;
      else s.reward={...w.item,life:3};
      s.work=null;s.near=null;
      return true;
    }
    function reward(amount){s.wallet.gold+=amount;save(s.wallet)}
    function stored(id){
      if(id)return s.wallet.stores[id]?.length||0;
      return Object.values(s.wallet.stores).reduce((n,bag)=>n+bag.length,0);
    }
    function transfer(id,put){
      const w=s.wallet,bin=w.stores[id]??=[];
      const src=put?w.items:bin,dst=put?bin:w.items,n=src.length;
      if(n){dst.unshift(...src.splice(0));save(w)}
      return n;
    }
    function collect(){
      const count=stored(),w=s.wallet;
      for(const bag of Object.values(w.stores))w.items.unshift(...bag.splice(0));
      if(count)save(w);
      return count;
    }
    return {reward,stored,transfer,collect,trade,down,select,step,start,judge,workStep,save:()=>save(s.wallet)};
  }
  window.Pelts={create,grade,price,grades,prices,rates,pageSize,duration,pack};
})();
