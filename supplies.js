// Personal provisions, distinct from hides stored in the jeep or at camp.
// Quantities are whole items or mL. Fullness and hydration range from 0–100.
(() => {
  'use strict';
  const {max,min,round,ceil,abs,hypot,sin,cos,PI}=Math;
  const clamp=(x,a=0,b=100)=>max(a,min(b,x));
  const foods={
    roast:{name:'잘 익은 고기',food:55,drink:0,note:'모닥불에 노릇하게 구웠어요.'},
    raw:{name:'생고기',food:0,drink:0,note:'불에 구운 다음 먹을 수 있어요.'},
    char:{name:'탄 고기',food:8,drink:0,note:'겉이 까맣게 타서 조금 아쉬워요.'},
    rice:{name:'주먹밥',food:28,drink:0,note:'본부에서 챙겨 온 든든한 한 끼.'},
    berry:{name:'산딸기',food:14,drink:8,note:'달콤하고 과즙이 풍부해요.'},
    water:{name:'수통',food:0,drink:0,note:'물가에서 수통을 채울 수 있어요.'}
  };
  const order=Object.keys(foods),capacity=1000,dropRate=.75,beat=.3,ending=beat*16;
  const river={x:299,y:388};
  function source(p){
    for(const f of Terrain.falls){
      if(abs(p.x-f.x)<f.w+15&&abs(p.y-f.y)<f.h+19)return '폭포';
    }
    if(Marsh.shore(p.x,p.y)>14)return '';
    if(Land.isWetland(p.x,p.y))return p.y>=275&&p.x<620?'개울':'';
    return Terrain.region(p.x,p.y)==='lake'?'호숫가':'강가';
  }
  function create(s,{stop,fx,report,save,sync}){
    const t=s.tutorial;
    const stock={raw:0,roast:0,char:0,rice:1,berry:2,water:t?0:400};
    if(!t){
      const prior=s.wallet.stock;
      for(const key of order){
        if(Number.isSafeInteger(prior?.[key])&&prior[key]>=0)stock[key]=min(prior[key],key==='water'?Gear.volume(s):99999);
      }
      s.wallet.stock=stock;
    }
    // An empty canteen is still gear the hunter carries.
    const inPack=key=>key==='water'||stock[key]>0;
    const m={stock,inPack,fullness:t?22:82,hydration:t?32:76,pack:null,wheel:null,cook:null,action:null,
      notice:'',noticeTime:0,hot:'',held:false,source:'',persist:changed,step,act,bandage,keyDown,release,point,recover,harvest,interrupt,
      get capacity(){return Gear.volume(s)},
      get portion(){return [100,300,m.capacity][m.pack?.portion||0]},
      sipAmount(amount=200){return min(stock.water,amount,ceil((100-m.hydration)*10))},
      get modal(){return !!(m.pack||m.wheel||m.cook)},
      get thirsty(){return m.hydration<=20},get hungry(){return m.fullness<=20},
      get unlocked(){return !t||!!t.pelt},
      get available(){return m.unlocked&&!s.journey.mounted&&!s.journey.busy&&!s.work&&!s.lens&&!s.arriving},
      get window(){return t?1.26:.79},
      get ready(){return m.cook?.stage==='song'&&m.cook.time>=ending&&m.cook.time<=ending+m.window}
    };
    function changed(){
      if(!t){save();s.saveRequested=true}
    }
    function say(str,duration=2.4){
      m.notice=str;m.noticeTime=duration;
      report(str);
    }
    function harvest(){
      if(!t&&Math.random()>=dropRate)return false;
      stock.raw++;
      return true;
    }
    function recover(v){
      if(!v)return;
      for(const key of ['fullness','hydration'])if(Number.isFinite(v[key]))m[key]=clamp(v[key]);
    }
    function tickNeeds(dt){
      if(t||s.mode!=='play')return;
      const p=s.hero,wasHungry=m.hungry,wasThirsty=m.thirsty;
      const walking=p.moving&&!s.journey.mounted;
      m.fullness=clamp(m.fullness-dt*(p.running?.137:walking?.089:.064));
      m.hydration=clamp(m.hydration-dt*(p.running?.215:walking?.119:.081));
      if(!wasHungry&&m.hungry)say('허기짐  ·  스태미너가 천천히 회복돼요.',4);
      if(!wasThirsty&&m.thirsty)say('목마름  ·  달릴 때 더 빨리 지쳐요.',4);
    }
    function dismiss(){
      m.pack=m.wheel=null;m.hot='';sync();
    }
    function interrupt(){
      m.held=false;
      // Keep filling progress when the game is paused. Resuming also
      // finishes the tutorial objective if the last portion was poured.
      if(m.pack||m.wheel)dismiss();
    }
    function bag(){
      stop();
      const key=order.find(inPack);
      m.pack={key,portion:0,message:''};m.hot='';m.noticeTime=0;
      fx('bag');report('배낭. 방향키로 고르고 Enter로 사용하세요.');sync();
    }
    function moveInPack(arrow){
      const current=m.pack.key;
      let next;
      if(arrow==='ArrowLeft'||arrow==='ArrowRight'){
        const items=order.filter(inPack),step=arrow==='ArrowLeft'?-1:1;
        next=items[(items.indexOf(current)+step+items.length)%items.length];
      }else{
        // Both vertical arrows change rows. Prefer the same column, then the closest item.
        const i=order.indexOf(current),row=i<3?3:0,col=i%3;
        const columns=[0,1,2].sort((a,b)=>abs(a-col)-abs(b-col));
        next=columns.map(c=>order[row+c]).find(inPack);
      }
      if(next&&next!==current)act('item-'+next);
    }
    function ring(hold){
      const edible=order.filter(k=>k!=='raw'&&stock[k]>0);
      if(!edible.length){say('먹을 것이 없어요. 물가에서 수통을 채워 보세요.');return}
      stop();
      const x=clamp(round(2*(s.hero.x-s.cam.x)),172,788),y=clamp(round(2*(s.hero.y-s.cam.y))-23,174,345);
      const points=edible.map((key,i)=>{
        const rad=i*2*PI/edible.length-PI/2;
        return {key,x:x+round(120*cos(rad)),y:y+round(120*sin(rad))};
      });
      m.wheel={x,y,hold,points,selected:null};m.noticeTime=0;m.hot='';
      fx('page');report('바로 먹기. 원하는 음식을 가리키고 선택하세요.');sync();
    }
    function point(x,y){
      const w=m.wheel;
      if(!w)return;
      w.selected=null;
      const dx=x-w.x,dy=y-w.y,r=hypot(dx,dy);
      if(r<61||!w.hold&&r>169)return;
      let best=w.hold?-.01:.5;
      for(const p of w.points){
        const dot=((p.x-w.x)*dx+(p.y-w.y)*dy)/(120*r);
        if(dot>best){w.selected=p.key;best=dot}
      }
    }
    function use(key,from,amount=200){
      const food=foods[key];
      const mistake=msg=>{if(m.pack)m.pack.message=msg;else{dismiss();say(msg)}};
      if(!stock[key]){mistake(key==='water'?'수통이 비었어요.':'가방에 남아 있지 않아요.');return}
      if(key==='raw'){kitchen();return}
      if(t&&!t.ate&&key!=='roast'){mistake('먼저 잘 익은 고기를 골라 보세요.');return}
      if(t&&t.ate&&key!=='water'){mistake('물방울이 그려진 수통을 골라 보세요.');return}
      const water=key==='water';
      const sip=water?m.sipAmount(amount):0;
      if(water&&!sip){mistake('수분이 충분해요.');return}
      if(!water&&m.fullness>=99.95&&(!food.drink||m.hydration>=99.95)){mistake('지금은 배가 불러요.');return}
      dismiss();stop();
      const gain=water?sip/10:min(100-m.hydration,food.drink);
      const fullness=min(100-m.fullness,food.food);
      m.fullness=clamp(m.fullness+food.food);
      m.hydration=clamp(m.hydration+gain);
      stock[key]-=water?sip:1;
      m.action={type:water?'sip':'eat',key,time:0,duration:water?1:1.27,from};
      if(t&&key==='roast')t.ate=true;
      if(t&&water&&from==='wheel')t.quick=true;
      changed();fx(water?'sip':'munch');
      say(water?'수통에서 '+sip+' mL 마셨어요.':food.name+'  ·  포만감 +'+round(fullness)+(gain?'  수분 +'+round(gain):''));
    }
    function takeDrink(){
      const ml=min(100,ceil((100-m.hydration)*10));
      if(ml<=0)return;
      m.hydration=clamp(m.hydration+ml/10);
      m.action.amount+=ml;
      if(t)t.drank=true;
      changed();fx('sip');
    }
    function waterAction(fill){
      const location=source(s.hero);
      if(!location){say('강가나 폭포의 물가로 다가가세요.');return}
      if(fill?stock.water===m.capacity:m.hydration>=100){
        say(fill?'수통이 가득 찼어요.':'수분이 충분해요.');return;
      }
      stop();m.noticeTime=0;
      m.action={type:fill?'fill':'drink',key:'water',time:0,duration:fill?1.95:.92,amount:0,
        start:stock.water,next:.5,location};
      if(fill)fx('fill');
      else{m.held=!t;takeDrink()}
    }
    function bandage(){
      stop();m.noticeTime=0;
      m.action={type:'bandage',time:0,duration:1.32};
      fx('wrap');report('상처에 붕대를 감고 있습니다.');
    }
    function refresh(a,dt){
      a.time+=dt;
      if(a.type==='drink'&&m.held&&m.hydration<100&&a.time>=a.next){
        takeDrink();a.next+=.46;a.duration=a.time+.85;
      }
      if(a.type==='fill'){
        const n=min(10,Math.floor(a.time/.16));
        if(n!==a.amount){
          stock.water=round(a.start+(m.capacity-a.start)*n/10);
          a.amount=n;
          if(n%2===0)fx('fill');
        }
      }
      if(a.time<a.duration)return;
      m.action=null;m.held=false;
      if(a.type==='bandage'){Threats.heal(s);return}
      if(a.type==='fill'){
        stock.water=m.capacity;
        if(t)t.filled=true;
        say('수통을 가득 채웠어요.  ·  '+m.capacity.toLocaleString('ko-KR')+' mL');fx('bag');changed();
      }else if(a.type==='drink')say(a.location+'에서 '+a.amount+' mL 마셨어요.');
      if(t?.quick){
        t.result=t.pelt;fx('identify');sync();
      }
    }
    function kitchen(){
      if(s.threat?.alive){say('위험이 가실 때까지 기다리세요.');return}
      dismiss();stop();m.noticeTime=0;
      const face=s.hero.x-s.cam.x>255?-1:1;
      m.cook={stage:'setup',time:0,beat:-1,face,outcome:'',age:0,crackle:0};
      fx('bag');report('휴대용 화로를 펼칩니다.');sync();
    }
    function packUp(){
      const c=m.cook;
      if(!c||c.stage==='close')return;
      c.stage='close';c.time=0;fx('bag');sync();
    }
    function resolve(result){
      const c=m.cook;
      if(!c||c.stage!=='song')return;
      c.stage='result';c.outcome=result;c.time=0;
      if(result!=='early'){
        // Commit just once, after timing is resolved. Closing or reloading
        // during setup never consumes the raw portion.
        stock.raw--;stock[result]++;
        if(t&&result==='char')stock.raw++;
        if(t&&result==='roast')t.roasted=true;
        changed();
      }
      fx(result==='roast'?'wellDone':result==='char'?'scorch':'tick');
      report(result==='roast'?'잘익었다! 잘 익은 고기를 배낭에 담았어요.':
        result==='char'?'고기가 탔어요.':'아직 덜 익었어요. 생고기를 돌려받았어요.');
    }
    function grill(){
      const c=m.cook;
      if(!c){kitchen();return}
      if(c.stage==='idle'&&!stock.raw){packUp();return}
      if(c.stage==='idle'||c.stage==='result'&&c.time>.8&&c.outcome!=='roast'&&stock.raw){
        c.stage='song';c.beat=-1;c.time=0;c.outcome='';
        report('노래가 끝날 때 고기를 꺼내세요.');
      }else if(c.stage==='song'){
        resolve(c.time<ending?'early':m.ready?'roast':'char');
      }else if(c.stage==='result'&&c.time>.8)packUp();
    }
    function cookStep(dt){
      const c=m.cook;c.age+=dt;c.time+=dt;
      if(c.stage==='setup'&&c.time>=.94){
        c.stage='idle';c.time=0;fx('fire');
      }else if(c.stage==='song'){
        const current=min(16,Math.floor(c.time/beat));
        if(current>c.beat){
          c.beat=current;MarshAudio.cookBeat(current);
          if(current===16)report('지금 꺼내세요!');
        }
        if(c.time>ending+m.window)resolve('char');
      }else if(c.stage==='result'&&c.time>3.35)packUp();
      else if(c.stage==='close'&&c.time>=.56){
        m.cook=null;sync();
      }
      if(c.stage==='idle'&&(c.crackle-=dt)<=0){c.crackle=.75+Math.random();fx('sizzle')}
    }
    function step(dt){
      m.noticeTime=max(0,m.noticeTime-dt);
      if(m.cook){cookStep(dt);return}
      if(m.action){refresh(m.action,dt);return}
      tickNeeds(dt);
      m.source=!s.journey.mounted?source(s.hero):'';
    }
    function act(id){
      if(!id||!m.available||m.action||s.paused||s.shop||s.atlas.opened||s.tutorial?.result)return;
      const b=m.pack,w=m.wheel,c=m.cook;
      if(id==='close'){
        if(c)packUp();else dismiss();
        return;
      }
      if(w){
        if(id==='choose'&&w.selected)use(w.selected,'wheel');
        else dismiss();
        return;
      }
      if(b){
        if(id.startsWith('item-')){
          const key=id.slice(5);
          if(!inPack(key))return;
          b.key=key;b.message='';fx('tick');
        }else if(id.startsWith('size-')){
          b.portion=Number(id.slice(5));b.message='';fx('tick');
        }else if(id==='use')use(b.key,'pack',m.portion);
        return;
      }
      if(c){
        if(id==='grill')grill();
        if(id==='eatNow'&&!t&&c.stage==='result'&&c.time>.8&&c.outcome==='roast'){
          m.cook=null;use('roast','fire');
        }
        return;
      }
      if(t){
        if(!t.roasted&&id!=='grill')return;
        if(t.roasted&&!t.ate&&id!=='pack')return;
        if(t.ate&&!t.drank&&id!=='drink')return;
        if(t.drank&&!t.filled&&id!=='fill')return;
        if(t.filled&&id!=='wheel'&&id!=='hold')return;
      }
      if(id==='pack')bag();
      if(id==='hold'||id==='wheel')ring(id==='hold');
      if(id==='grill')grill();
      if(id==='drink'||id==='fill')waterAction(id==='fill');
    }
    function keyDown(k){
      if(m.modal){
        if(k==='Escape'){act('close');return true}
        if(m.pack){
          const b=m.pack;
          if(k==='KeyI')dismiss();
          else if(k==='Enter'||k==='KeyE')act('use');
          else if(k==='KeyG'&&b.key==='raw')act('use');
          else if(k.startsWith('Arrow'))moveInPack(k);
          else if(/^Digit[123]$/.test(k)&&b.key==='water')act('size-'+(Number(k.slice(-1))-1));
        }else if(m.cook){
          if(k==='KeyG'||k==='Space'||k==='Enter')act('grill');
          if(k==='KeyE')act('eatNow');
        }
        return true;
      }
      if(!m.available)return false;
      if(m.action)return k!=='Escape'&&k!=='KeyP';
      const id=({KeyI:'pack',KeyG:'grill',KeyF:'drink',KeyT:'fill',AltLeft:'hold',AltRight:'hold'})[k];
      if(!id)return false;
      act(id);return true;
    }
    function release(k){
      if(k==='KeyF')m.held=false;
      if(k.startsWith('Alt')&&m.wheel?.hold)act('choose');
    }
    return m;
  }
  window.Supplies={create,foods,order,source,river,ending,beat,capacity,dropRate};
})();
