// The jeep and the small forestry shelters are physical places in the field.
// Their storage shares a single transaction with the hunter's leather bag.
(() => {
  'use strict';
  const {hypot,min,max,round:R,abs,sin,cos,PI}=Math;
  const clamp=(x,a,b)=>min(b,max(a,x));
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  const unit=(x,y)=>{const d=hypot(x,y)||1;return [x/d,y/d]};
  const locations=[
    ['brook',102,-71,'꽃여울 쉼터'],['mist',-603,-800,'안개 폭포 쉼터'],
    ['lake',607,-760,'물안개 호숫가'],['east',1257,-267,'동쪽 고갯길'],
    ['maple',1603,-880,'단풍숲 빈터'],['willow',-1154,-295,'버들 언덕'],
    ['pine',-1244,-1143,'솔바람 산장'],['birch',2050,-1115,'하얀 자작나무 숲'],
    ['ford',1394,374,'여울강 나루터'],['sky',-147,-1201,'하늘재 쉼터'],...Districts.camps
  ];
  const clearing=(x,y)=>locations.some(([id,u,v])=>abs(x-u)<45&&abs(y-v-12)<44);
  function create(s,{fx,hint,report,pelts,enter,resume,dawn,trade}){
    const car={id:'jeep'},camps=locations.map(([id,x,y,name])=>({id,x,y,name,field:true}));
    const treads=[];
    let noise=0,track=0;
    const api={car,camps,reset,near,open,close,back,choice,buttons,travel,step,prompt,ground,campfire,
      get mounted(){return car.driving||!!car.ride},get busy(){return !!(car.ride||api.rest)},
      get shelter(){return camps.find(c=>(c.fire>0||c.level===5)&&dist(c,s.hero)<49)},
      get warmth(){
        let v=dist(s.camp,s.hero);
        for(const c of camps)if(c.fire>0)v=min(v,dist(s.hero,c));
        return clamp(1-v/115,0,1);
      }
    };
    function reset(){
      Object.assign(car,{x:Arrival.park.x,y:Arrival.park.y,hx:1,hy:0,driving:false,ride:null,
        fuel:1,reserve:1,speed:0,spin:0,vx:0,vy:0,stop:0});
      for(const c of camps){c.built=false;c.fire=c.level=c.decor=0;c.pantry={};c.trophy=null}
      Object.assign(api,{panel:null,sub:null,rest:null,message:'',hover:-1,choiceIndex:0,mornings:0});
      treads.length=0;noise=track=0;
    }
    function near(){
      if(car.driving)return car;
      const candidates=[car,...camps,s.camp].filter(o=>dist(o,s.hero)<(o===car?66:o.field?50:38));
      return candidates.sort((a,b)=>dist(a,s.hero)-dist(b,s.hero))[0];
    }
    function prompt(){
      if(api.busy||s.work||s.lens||s.reading||s.returning||s.approach||s.tracking||s.reward)return;
      if(car.driving)return car;
      const o=near();
      if(o===s.camp&&s.fieldDone)return;
      return o;
    }
    function open(o=near()){
      if(api.busy||s.work||s.lens||s.atlas.opened||s.shop||s.arriving||s.paused)return;
      if(car.driving){leave();return}
      if(s.threat?.alive&&o!==car&&!Threats.safe(s)){hint('먼저 짐승의 추격을 벗어나세요.',2);return}
      if(!o){hint('지프나 야영지 옆에서 J를 누르세요.  ·  M 지도',2.6);return}
      if(dist(s.hero,o)>(o===car?66:o.field?50:38)){hint('조금 더 가까이 다가가세요.');return}
      api.panel=o;api.sub=null;api.subPage=0;api.message='';api.hover=-1;api.choiceIndex=0;
      s.tracking=false;s.focus=s.observation=0;s.trace=s.hover=s.bodyHover=null;
      enter();fx('page');report(o===car?'지프 관리':o.name||'남쪽 야영지');
    }
    function close(){
      api.panel=api.sub=null;resume();fx('click');
    }
    function back(){
      if(!api.sub){close();return}
      const prev=api.sub;
      api.sub=['chest','food','display'].includes(prev)?api.panel===s.camp?'base':'cabin':null;
      api.choiceIndex=0;api.hover=-1;api.message='';fx('page');
    }
    function bring(){
      // A base-only recovery point avoids trapping a jeep after an empty tank.
      Object.assign(car,{x:s.camp.x-64,y:s.camp.y+27,hx:1,hy:0,fuel:1,reserve:1,speed:0,vx:0,vy:0});
      api.message='지프를 야영지 서쪽에 세웠습니다.';fx('doorClose');
    }
    function buttons(){
      const o=api.panel,bag=s.wallet.items.length;
      if(!o)return [];
      const n=pelts.stored(o.id),canFuel=[s.camp,...camps].some(c=>dist(c,car)<94);
      const options=[
        {id:'put',text:(o===car?'짐칸':'상자')+'에 가죽 맡기기',extra:bag+'장',off:!bag},
        {id:'take',text:'보관한 가죽 찾기',extra:n+'장',off:!n}
      ];
      if(o!==car)return Outposts.menu(s,api,o,pelts);
      return [
        {id:'drive',text:'운전석 탑승',extra:'WASD',off:car.fuel<=0},
        {id:'fuel',text:canFuel?'주유 · 예비통 채우기':'예비 연료 사용',extra:canFuel?'야영지':car.reserve?'한 통':'비었음',
          off:(car.fuel>=.999&&car.reserve)||(!canFuel&&!car.reserve)},
        ...options
      ];
    }
    function choice(i){
      const o=api.panel,item=buttons()[i];
      if(!o||!item)return;
      api.choiceIndex=i;
      if(item.off){
        api.message=item.why||({drive:'주유가 필요합니다.',rest:'먼저 텐트를 치세요.',put:'가죽 주머니가 비었습니다.',
          take:'이곳에 맡긴 가죽이 없습니다.',all:'맡겨 둔 가죽이 없습니다.',
          fuel:car.fuel>=.999?'연료가 가득 찼습니다.':'야영지에서 주유하거나 본부에서 지프를 회수하세요.'})[item.id];
        return;
      }
      if(Outposts.choose(s,api,o,item,{fx,pelts,close,report}))return;
      s.saveRequested=true;
      switch(item.id){
        case 'drive':close();startRide(true,s.hero);break;
        case 'fuel':{
          const nearPump=[s.camp,...camps].some(c=>dist(c,car)<94);
          car.fuel=nearPump?1:min(1,car.fuel+.5);car.reserve=+nearPump;
          api.message=nearPump?'연료와 예비통을 모두 채웠습니다.':'예비통으로 연료를 보충했습니다.';
          fx('bag');break;
        }
        case 'put':case 'take':{
          const put=item.id==='put',n=pelts.transfer(o.id,put);
          api.message='가죽 '+n+'장을 '+(put?'맡겼습니다.':'찾았습니다.');fx('bag');break;
        }
        case 'trade':close();trade();break;
        case 'all':api.message='가죽 '+pelts.collect()+'장을 찾았습니다.';fx('bag');break;
        case 'recover':bring();break;
        case 'fire':case 'rest':case 'cross':{
          if(s.threat){api.message='위험에서 벗어난 뒤 다시 시도하세요.';return}
          close();const sleep=item.id!=='fire';
          api.rest={o,sleep,trip:sleep?Outposts.trip(s,item):null,t:0,established:o.built,started:s.phase/s.dayLength,from:{x:s.hero.x,y:s.hero.y}};
          if(item.destination)Land.prepareArrival(item.destination,s.hero.viewY);
          Object.assign(s.hero,{running:false,unarmed:true,moving:false,sneak:false});
          s.roaming.spook(o.x,o.y,114);
          s.quest.card=0;s.hintTime=0;s.placeTime=0;
          fx(sleep?'page':'bag');resume();break;
        }
        default:close();
      }
      if(api.message)report(api.message);
    }
    function startRide(entering,p){
      car.ride={t:0,enter:entering,x:p.x,y:p.y};car.speed=car.vx=car.vy=0;
      Object.assign(s.hero,{sneak:false,moving:false,running:false});
      s.homeMarker=s.walk=null;s.quest.card=0;s.focus=0;s.hintTime=0;
      fx('doorOpen',car.x);resume();
    }
    function leave(){
      if(!car.driving||car.ride)return;
      // Try the door side, then the back. Never drop the player into a cliff.
      const vertical=abs(car.hy)>.82,sign=car.hy>0?1:-1;
      let p=car;
      for(const [ix,iy] of [[vertical?28*sign:4,vertical?7:17],[-26*sign,4],[13,13],[0,15],[0,-13],[-8,6]]){
        const x=car.x+ix,y=car.y+iy;
        if(Districts.allowed(s,x,y)&&!Terrain.wall(x,y)&&!Marsh.wet(x,y)&&x>Land.west+18&&x<Land.east-18&&y>Land.north+46&&y<Land.south-20){
          p={x,y};break;
        }
      }
      startRide(false,p);
    }
    function travel(dt,dx,dy){
      const p=s.hero;
      car.stop=max(0,car.stop-dt);
      const bridge=Crossings.at(car.x,car.y,4);
      if(bridge){
        // Guide a held cardinal direction along oblique bridge decks.
        const {x,y,dx:a,dy:b}=bridge;
        const align=dx*a+dy*b,side=(car.y-y)*a-(car.x-x)*b;
        if(abs(align)>.56){
          const guide=clamp(side*.11,-.53,.53);
          [dx,dy]=unit(Math.sign(align)*a+guide*b,Math.sign(align)*b-guide*a);
        }
      }
      const road=Terrain.trail(car.x,car.y)<22||bridge;
      const vmax=(road?161:126)*(1-.12*(s.weather?.wet||0));
      const k=1-Math.exp(-(dx||dy?6.8:11)*dt);
      car.vx+=(dx*vmax-car.vx)*k;car.vy+=(dy*vmax-car.vy)*k;
      if(hypot(car.vx,car.vy)<1)car.vx=car.vy=0;
      if(dx||dy){car.hx=dx;car.hy=dy}
      let reason='';
      // Slow for wildlife on the track and let it clear the bonnet.
      const pace=hypot(car.vx,car.vy);
      if(pace>0){
        let allowed=pace;
        for(const a of s.marks){
          if(!a.alive||a.flight>8)continue;
          const x=a.x-car.x,y=a.y-car.y;
          if(abs(x)>103||abs(y)>103)continue;
          const along=(x*car.vx+y*car.vy)/pace;
          if(along<0||abs(y*car.vx-x*car.vy)>pace*32)continue;
          allowed=min(allowed,max(0,(along-47)*3.7));
        }
        if(allowed<pace){car.vx*=allowed/pace;car.vy*=allowed/pace}
      }
      function accessible(x,y){
        if(x<Land.west+41||x>Land.east-41||y<Land.north+53||y>Land.south-22||Terrain.reserve(x,y)){
          reason='앞은 지나갈 수 없습니다.';return false;
        }
        if(!Districts.allowed(s,x,y)){reason=Districts.boundary(s,x,y);return false}
        if(Crossings.at(x,y,-1))return true;
        if(Marsh.shore(x,y)<2.5){
          reason='물가입니다. 다리를 찾거나 내려서 건너세요.';return false;
        }
        const kind=Land.region(x,y),track=Terrain.trail(x,y);
        if((kind==='pine'||kind==='maple'||kind==='falls')&&track>28&&!clearing(x,y)){
          reason='숲이 빽빽합니다. 길을 따르거나 걸어가세요.';return false;
        }
        if([s.camp,...camps].some(a=>abs(a.x-x)<36&&abs(a.y-y)<16)){
          reason='야영지 옆에 지프를 세우세요.';return false;
        }
        return true;
      }
      const x=car.x,y=car.y;
      if(accessible(x+car.vx*dt,y))car.x+=car.vx*dt;else car.vx=0;
      if(accessible(car.x,y+car.vy*dt))car.y+=car.vy*dt;else car.vy=0;
      const d=hypot(car.x-x,car.y-y);
      car.speed=d/dt;
      if(reason&&(dx||dy)&&car.speed<25&&car.stop<=0){
        car.stop=2.2;hint(reason,2);
      }
      Object.assign(p,{x:car.x,y:car.y,moving:d>.01,travelY:(car.y-y)/(d||1)});
      car.spin+=d/7;
      car.fuel=max(0,car.fuel-d/(road?5600:4300));
      if(car.fuel<=0){leave();return}
      noise-=dt;
      if(noise<=0){
        s.roaming.spook(car.x,car.y,car.speed>12?220+car.speed*.42:148);
        noise=.44;
      }
      track+=d;
      if(track>3){
        track%=3;
        const ax=-(car.y-y)/(d||1),ay=(car.x-x)/(d||1);
        treads.push({x:car.x,y:car.y,ax,ay,life:14});
        if(treads.length>320)treads.shift();
      }
    }
    function ground(g){
      for(const a of treads){
        const x=R(a.x),y=R(a.y);
        if(x<s.cam.x-11||y<s.cam.y-4||x>s.cam.x+491||y>s.cam.y+284)continue;
        g.save();g.globalAlpha=clamp(a.life*.33,0,1);
        for(let i of [-1,1]){
          const u=x+R(i*a.ax*10),v=y-3+R(i*a.ay*4);
          g.fillStyle='#57361e55';g.fillRect(u-2,v-1,5,3);g.fillStyle='#452e244f';g.fillRect(u-1,v,2,1);
          const age=14-a.life;
          if(age<.75&&x%3===0&&!Crossings.at(u,v)){
            const scale=R(2+age*5);
            g.fillStyle=s.weather?.wet>.45?'#60676568':'#e1bc806e';
            g.globalAlpha=(.75-age)*.97;
            g.fillRect(R(u+cos(v)*age*6),R(v-1-age*17),scale+2,scale);
          }
        }
        g.restore();
      }
    }
    function campfire(dt){
      const r=api.rest,p=s.hero;
      if(!r)return;
      const o=r.o;
      const t=r.t+=dt;
      const u=clamp(t/.71,0,1),a=u*u*(3-2*u);
      const xx=o.x+(r.sleep?-2:7),yy=o.y+(r.sleep?3:1);
      p.x=r.from.x+(xx-r.from.x)*a;p.y=r.from.y+(yy-r.from.y)*a;
      p.face=r.sleep?-1:1;p.moving=u<1;p.stride=u*PI*4;
      p.up=r.sleep;p.down=p.diagonal=false;
      if(r.sleep){
        // The sunset fades through a short night instead of skipping the whole scene.
        if(t>.92&&t<3.1){
          const night=clamp((t-.92)/1.95,0,1);
          const aim=r.trip.newDay?1.08:r.trip.to;
          s.sun=Daylight.path(r.started+(aim-r.started)*night);
        }
        if(t>=3.1&&!r.switched){
          r.switched=true;
          if(r.trip.newDay){api.mornings++;s.frontier.days++}
          if(r.trip.destination)r.o=r.trip.destination;
          if(r.o.field)r.o.fire=240;
          dawn(r.trip,r.o);
          fx('home',r.o.x);
        }
        if(t>=3.1){
          const fade=clamp((t-3.1)/1.95,0,1);
          p.x=r.o.x-2;p.y=r.o.y+3;
          s.sun=Daylight.path(r.trip.to);
          if(r.trip.newDay){
            s.sun.night=max(s.sun.night,1-fade);s.sun.strength*=fade;
            s.sun.amber=max(1-fade,s.sun.amber);
          }
          if(t>4.4){p.up=false;p.down=true;p.moving=true;p.stride=t*12;p.y+=min(1,(t-4.4)/.9)*12}
        }
      }else{
        if(t>=1.12&&!o.built){o.built=true;o.level=1;fx('leaves',o.x)}
        if(t>=1.62&&!r.lit){o.fire=180;r.lit=true;fx('fire',o.x);report('모닥불을 피웠습니다.')}
      }
      if(t>=(r.sleep?5.36:2.6)){
        s.saveRequested=true;api.rest=null;p.unarmed=false;p.moving=false;
        if(!r.sleep)s.warmth=min(1,s.warmth+.3);
        hint(r.sleep?r.trip.destination?(r.o.name||'남쪽 본부')+' 도착  ·  지프는 주차한 곳에 있습니다.':
          r.trip.label+'입니다. 조사한 단서를 이어서 추적하세요.':'모닥불 곁에서 체온을 회복합니다.',3.2);
        resume();
      }
    }
    function step(dt){
      for(const c of camps)c.fire=max(0,c.fire-dt);
      for(const a of treads)a.life-=dt;
      while(treads.length&&treads[0].life<=0)treads.shift();
      if(car.ride){
        const r=car.ride;r.t+=dt/.84;
        if(r.t>=1){
          s.saveRequested=true;car.ride=null;car.driving=r.enter;noise=0;fx('doorClose',car.x);
          const p=r.enter?car:r;
          Object.assign(s.hero,{x:p.x,y:p.y,moving:false,up:false,down:true,diagonal:false,viewY:154});
          if(!car.driving&&car.fuel<=0)hint('연료가 떨어졌습니다. J로 보충하거나 R로 복귀하세요.',4.5);
          resume();
        }
      }
      if(api.rest)campfire(dt);
    }
    return api;
  }
  window.Journey={create,clearing};
})();
