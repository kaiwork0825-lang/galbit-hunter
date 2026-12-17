// Camp menus use the same four rows as the existing jeep menu.
(() => {
  'use strict';
  const cycle=1.32;
  const times=[['새벽',0,'이슬 맺힌 물가'],['한낮',.45,'숲 그늘의 휴식'],['해질녘',.82,'급수지로 이동'],['밤',1.015,'포식자 활동']];
  const levels=['빈터','간이 텐트','야외 조리대','보관 창고','정착 야영지','사냥 오두막'];
  const costs=[0,1,1,1,3];
  const perks=['','물가 옆에 작은 집을 지어 보세요.','식량 보관과 야외 요리','가죽 보관 · 치료 장비 제작','지프 없이 구간 이동 · 물 보급','전리품 전시 · 실내 난방'];
  const option=(id,text,extra='',off=false,why='')=>({id,text,extra,off,why});
  const managed=(j,o)=>o!==j.car&&o.field;
  const linked=(s,o)=>o===s.camp||o.built&&o.level>=4;
  const hubs=(s,o)=>[s.camp,...s.journey.camps].filter(c=>linked(s,c)&&c!==o);
  const subs={time:'시간 보내기',cabin:'쉼터 가꾸기',chest:'짐과 도구',food:'야외 조리대',trip:'빠른 이동',display:'전리품 전시',base:'본부 보급소'};
  function menu(s,j,o,pelts){
    const c=s.frontier,w=c.supply.wood,lv=o.level||0,stock=s.meals.stock;
    const bag=s.wallet.items.length,n=pelts.stored(o.id),meat=stock.roast+stock.raw;
    if(j.sub==='time')return times.map(([name,p,extra],i)=>({...option('rest',name+'까지',extra),when:p,label:name}));
    if(j.sub==='trip'){
      const to=hubs(s,o),p=j.subPage*3;
      const rows=to.slice(p,p+3).map(destination=>({...option('cross',destination.name||'남쪽 본부',Roaming.metres(o,destination)+' m'),destination}));
      if(to.length>3)rows.push(option('more','다음 목적지',(j.subPage+1)+' / '+Math.ceil(to.length/3)));
      return rows;
    }
    if(j.sub==='display'){
      const to=[...c.collection,null],p=j.subPage*3;
      const rows=to.slice(p,p+3).map(key=>key?{...option('mount',Quests.coats[key]||s.species[key]?.name||key,o.trophy===key?'전시 중':'선택'),key}:
        option('clear','전시대 비우기'));
      if(to.length>3)rows.push(option('more','다음 전리품',(j.subPage+1)+' / '+Math.ceil(to.length/3)));
      return rows;
    }
    if(j.sub==='chest')return [
      option('put','가죽 맡기기',bag+'장',!bag),option('take','맡긴 가죽 찾기',n+'장',!n),
      option('craft','붕대 제작','목재 1',w<1,'마른 나무껍질이 더 필요합니다.'),
      option('buyWood','목재 보충','20 G',s.wallet.gold<20,'지역 의뢰로 목재도 받을 수 있습니다.')
    ];
    if(j.sub==='food'){
      const p=o.pantry||{},stored=(p.roast||0)+(p.raw||0);
      return [option('grill','고기 굽기','생고기 '+stock.raw,!stock.raw,'생고기가 없습니다.'),
        option('pantryPut','고기 전부 맡기기',meat+'점',!meat,'배낭이 비어 있습니다.'),
        option('pantryTake','맡긴 고기 찾기',stored+'점',!stored,'식량 상자가 비었습니다.'),
        option('refill','수통 채우기','보급',lv<4,'4단계 야영지부터 보급할 수 있어요.')];
    }
    if(j.sub==='cabin'){
      return [lv<5?option('upgrade',levels[lv+1]+' 짓기','목재 '+costs[lv],w<costs[lv],'목재가 부족합니다. 의뢰나 본부 보급소를 이용하세요.'):
        option('display','전리품 전시',c.collection.length+'종',!c.collection.length,'사냥한 동물의 전리품을 모아 보세요.'),
        option('food','식량과 요리',lv>=2?'조리대':'2단계',lv<2,'먼저 야외 조리대를 지으세요.'),
        option('chest','가죽과 제작',lv>=3?'작업대':'3단계',lv<3,'먼저 보관 창고를 지으세요.'),
        option('decor','천막과 깃발 색', ['솔잎','단풍','물안개','황금빛'][o.decor||0])];
    }
    if(j.sub==='base')return [
      Frontier.canTrade(s)?option('trade','가죽 모아 거래',bag+pelts.stored()+'장'):
        option('all','가죽 모두 찾기',pelts.stored()+'장',!pelts.stored()),
      option('buyWood','목재 보충','20 G',s.wallet.gold<20,'지역 의뢰로 목재도 받을 수 있습니다.'),
      option('refill','수통 채우기','보급'),
      option('display','전리품 전시',c.collection.length+'종',!c.collection.length,'사냥한 동물의 전리품을 모아 보세요.')
    ];
    const ready=linked(s,o),count=hubs(s,o).length;
    const travel=option('trip','빠른 이동',ready?count+'곳':'4단계',!ready||!count,
      !ready?'시설을 4단계 정착 야영지로 키워 보세요.':'4단계 쉼터를 지으면 이동할 수 있습니다.');
    if(o===s.camp)return [option('time','시간 보내기','휴식'),option('recover','지프 회수 · 주유','본부 서쪽'),option('base','본부 보급소','보관 · 전시'),travel];
    return [
      option('fire',o.built?'장작 더 놓기':'텐트 치고 불 피우기','난방'),
      option('time','시간 보내기',o.built?'휴식':'텐트 필요',!o.built,'먼저 텐트를 치세요.'),
      option('cabin','쉼터 가꾸기',o.built?lv+'단계':'텐트 필요',!o.built,'먼저 텐트를 치세요.'),travel];
  }
  function choose(s,j,o,item,{fx,pelts,close,report}){
    const c=s.frontier,stock=s.meals.stock,id=item.id;
    if(Object.hasOwn(subs,id)){
      j.sub=id;j.message='';j.subPage=0;j.choiceIndex=0;j.hover=-1;fx('page');
      return true;
    }
    switch(id){
      case 'more':j.subPage=(j.subPage+1)%Math.ceil((j.sub==='trip'?hubs(s,o).length:c.collection.length+1)/3);j.choiceIndex=0;j.hover=-1;fx('page');return true;
      case 'upgrade':
        if(o.level>=5||c.supply.wood<costs[o.level])return true;
        c.supply.wood-=costs[o.level];o.level++;o.fire=240;
        j.message=o.level+'단계  ·  '+perks[o.level];fx('identify');break;
      case 'decor':o.decor=((o.decor||0)+1)%4;j.message='야영지의 색을 바꿨습니다.';break;
      case 'mount':o.trophy=item.key;if(o===s.camp)c.trophy=item.key;j.message='전시대에 올려 두었습니다.';break;
      case 'clear':o.trophy=null;if(o===s.camp)c.trophy=null;j.message='전시대를 비웠습니다.';break;
      case 'refill':stock.water=s.meals.capacity||Supplies.capacity;j.message='수통을 가득 채웠습니다.';break;
      case 'craft':if(c.supply.wood>0){c.supply.wood--;c.supply.bandage++;j.message='나무껍질을 다듬어 붕대를 만들었습니다.'}break;
      case 'buyWood':if(s.wallet.gold>=20){s.wallet.gold-=20;c.supply.wood++;j.message='목재 한 묶음을 마련했습니다.'}break;
      case 'pantryPut':case 'pantryTake':{
        const p=o.pantry??={raw:0,roast:0};
        const [src,dst]=id==='pantryPut'?[stock,p]:[p,stock];
        for(const key of ['raw','roast']){dst[key]=(dst[key]||0)+(src[key]||0);src[key]=0}
        j.message=id==='pantryPut'?'식량 상자에 고기를 맡겼습니다.':'배낭에 고기를 넣었습니다.';break;
      }
      case 'grill':close();s.meals.act('grill');return true;
      default:return false;
    }
    s.saveRequested=true;pelts.save();fx('bag');report(j.message);return true;
  }
  function trip(s,item){
    const now=s.phase/s.dayLength;
    let jump=item.id==='cross'?Math.max(.018,Ecology.dist(s.hero,item.destination)/36000):item.when-now;
    if(jump<=.001)jump+=cycle;
    const future=now+jump;
    return {to:future%cycle,newDay:future>=cycle,label:item.label,elapsed:jump*s.dayLength,destination:item.destination};
  }
  window.Outposts={cycle,times,levels,costs,perks,managed,linked,hubs,subs,menu,choose,trip};
})();
