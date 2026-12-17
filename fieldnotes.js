// Additional leaves of the stitched notebook. The controls share the same
// hit rectangles and keyboard paths as the resident dialogue.
(() => {
  'use strict';
  const {min,max,ceil,floor:F,round:R,sin,PI}=Math;
  const tabs=['장비','사냥 일지','길잡이'];
  const kinds=Object.keys(Fauna.species);
  const hours={dawn:'새벽',day:'낮',dusk:'해질녘',night:'밤'};
  const pages=[
    ['길을 여는 법','주민 의뢰와 신뢰',[
      ['의뢰 찾기','주민과 E로 대화해 여러 의뢰를 받으세요. N 수첩에서 Q로 목록을 바꾸고 T로 한 건을 추적하세요.','주민을 눌러 여러 의뢰를 받으세요. 왼쪽 위 의뢰를 눌러 수첩에서 한 건을 고르고 추적하기를 누르세요.'],
      ['첫 물살','갈대 나루의 윤호를 만나세요. 청둥오리의 흔적을 읽고 조준경으로 2초간 관찰하세요.'],
      ['다음 권역 열기','일반 의뢰 다섯 건을 마치면 전설 사냥이 열립니다. 사냥한 뒤 주민에게 보고하세요.']]],
    ['흔적을 읽는 법','발자국부터 보금자리까지',[
      ['단서 읽기','Q로 흔적을 살피세요. 자국 옆에서 멈춰 E로 조사하고 발끝이 향한 곳을 따라가세요.','관찰을 켜고 흔적 가까이 가세요. 자국을 눌러 조사하고 발끝이 향한 곳을 따라가세요.'],
      ['목표 구별하기','다른 동물의 흔적이라면 E를 한 번 더 눌러 대상을 바꿉니다. 발소리와 울음도 단서입니다.','다른 동물의 흔적이라면 근처의 다른 자국을 누르세요. 발소리와 울음에도 귀를 기울이세요.'],
      ['추적 숙련','새 흔적이나 개체를 기록하세요. 숙련 2에 성별, 5에 몸무게, 9에 성향을 알아봅니다.']]],
    ['사격과 관찰','은신과 호흡',[
      ['소리 낮추기','C를 누른 채 살금살금 다가가세요. 동물이 경계하면 잠깐 멈춰 기다리세요.','화면 왼쪽을 짧게 끌어 걸으세요. 동물이 경계하면 잠시 멈춰 기다리세요.'],
      ['숨을 고르고 사격하기','우클릭으로 조준하고 Shift로 숨을 참습니다. 초록은 명중, 노랑은 반반, 빨강은 사거리 밖입니다. 좌클릭으로 쏘세요.','동물을 누르면 조준경이 열립니다. 초록은 명중, 노랑은 반반, 빨강은 사거리 밖입니다. 원 안의 동물을 눌러 쏘세요.','조준하고 사격하기'],
      ['쌍안경으로 관찰하기','Z로 총을 들지 않고 관찰합니다. 사냥 의뢰에서는 지정 개체의 단서를 모두 읽으세요.','관찰할 때는 조준경으로 동물을 지켜보세요. 원 밖을 누르면 시야를 닫습니다.','조준경으로 관찰하기']]],
    ['가죽과 거래','사냥을 마친 뒤',[
      ['가죽 벗기기','쓰러진 동물 옆에서 E를 누릅니다. 바늘이 흰 칸을 지날 때 E를 누르면 가죽이 상하지 않습니다.','쓰러진 동물을 누르면 다가가 무두질합니다. 바늘이 흰 칸을 지날 때 화면을 누르세요.'],
      ['본부에서 거래하기','의뢰를 마치고 본부에서 B를 누르세요. 주민에게 전달할 가죽은 따로 보관합니다.','의뢰를 마친 뒤 본부를 누르고 보급소에서 거래하세요. 주민에게 줄 가죽은 따로 보관합니다.'],
      ['장비 개량하기','본부나 3단계 이상 쉼터에서 N으로 장비 탭을 엽니다. 개량권이 있으면 골드보다 먼저 씁니다.','본부나 3단계 이상 쉼터에서 수첩의 장비 탭을 여세요. 개량권이 있으면 골드보다 먼저 씁니다.']]],
    ['식량과 수통','여행에 필요한 식량',[
      ['배낭과 바로 먹기','I로 배낭을 엽니다. Alt를 누른 채 음식이나 수통을 가리키고 키를 놓으면 바로 먹거나 마십니다.','배낭에서 음식을 골라 먹을 수 있습니다. 바로 먹기를 누르면 음식과 수통이 주위에 펼쳐집니다.'],
      ['고기 굽기','무두질을 하면 가끔 고기가 나옵니다. G로 화로를 펼치고 다시 눌러 구우세요. 가락이 끝날 때 G로 꺼냅니다.','무두질하면 가끔 고기를 얻습니다. 굽기를 눌러 화로를 펼치고 고기를 구우세요. 가락이 끝날 때 꺼내세요.'],
      ['물 보충하기','물가에서 F를 길게 누르면 물을 마십니다. T로 수통을 채우세요. 목이 마르면 더 빨리 지칩니다.','물가에서 마시기를 길게 누르면 물을 마십니다. 채우기를 눌러 수통을 채우세요.']]],
    ['쉼터와 이동','숲에 두고 온 집',[
      ['텐트 치기','M으로 야영지를 찾아 J로 텐트를 칩니다. 모닥불 곁에서 원하는 시간대까지 쉴 수 있습니다.','지도에서 야영지를 찾아가세요. 빈터를 눌러 텐트를 치고 모닥불 곁에서 쉬세요.'],
      ['조리대와 창고','목재 한 묶음씩으로 2단계 조리대와 3단계 창고를 지으세요. 창고에서 붕대도 만들 수 있습니다.'],
      ['빠른 이동과 전시','4단계는 목재 하나가 들고 본부와 다른 쉼터로 이동할 수 있습니다. 목재 세 개로 5단계 오두막을 지어 전리품을 전시하세요.']]],
    ['밤과 부상','불가로 돌아올 시간',[
      ['강기슭의 악어','여울강과 범바위 늪에서 물을 마실 때는 물 위로 드러나는 눈과 잔물결을 살피세요.'],
      ['밤에 피할 곳','짐승이 몸을 낮추면 옆으로 달려 피하세요. 불을 피운 쉼터나 가까운 마을로 물러서세요.'],
      ['부상과 구조','H로 붕대를 감아 출혈을 멎게 하세요. 쉼터에서 쉬면 부상이 낫습니다. 쓰러지면 구조대가 본부로 옮깁니다.','붕대를 눌러 출혈을 멎게 하세요. 쉼터에서 쉬면 부상이 낫습니다. 쓰러지면 구조대가 본부로 옮깁니다.']]],
    ['탐험 기록','걷고 만난 곳들',[]],
    ['숲의 기억','풍경 기록',[]]
  ];
  // Small hand-set brass, glass, leather and canvas icons on a 28px grid.
  function tool(g,key,x,y,z){
    g.save();g.translate(R(x),R(y));g.scale(z,z);g.translate(-14,-14);
    const ink='#332726',leather='#81452f',orange='#bc6433',edge='#ffd073',gold='#da973b',
      iron='#4e5151',silver='#a5b6a6',coal='#283237',cream='#fff0b6',pine='#4d674c',lime='#98a35d';
    function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function pad(x,y,w,h,c,d){
      r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c);
      if(d){r(x+1,y+1,w-2,h-2,d);r(x+2,y+1,w-4,1,'#ffdf9e6f')}
    }
    if(key==='glass'){
      pad(7,9,14,7,ink,iron);pad(11,10,6,5,ink,gold);
      for(const j of [0,13]){
        pad(4+j,4,7,5,ink,iron);pad(3+j,7,9,10,ink,coal);r(4+j,9,7,3,gold);
        pad(2+j,13,11,10,ink,iron);pad(4+j,14,7,7,coal,'#45838b');
        r(5+j,16,2,2,'#e0f6e2');r(7+j,19,2,1,'#8fb7ab');r(6+j,7,2,6,'#fff2b545');
      }
    }else if(key==='rifle'||key==='knife'){
      for(let i=0;i<20;i++){
        const a=3+i,b=22-i;
        if(key==='knife'){
          if(i<8){r(a,b-2,3,5,ink);r(a,b-1,2,3,leather);r(a,b-1,1,1,i%3===0?edge:orange)}
          else{r(a,b-2,i<17?4:3,6,ink);r(a,b-1,i<17?3:2,4,silver);r(a,b-1,1,2,cream);r(a+2,b+1,1,1,iron)}
        }else{
          r(a,b-2,i<6?5:3,i<6?7:4,ink);
          r(a,b-1,i<6?4:2,i<6?5:2,i<12?leather:iron);
          r(a,b-1,1,1,i<12?gold:silver);
        }
      }
      if(key==='rifle'){pad(9,17,5,5,ink,edge);pad(12,9,5,4,ink,iron);r(19,4,2,2,edge)}
      else for(let i=0;i<6;i++){r(8+i,11+i,3,3,ink);r(8+i,11+i,2,2,gold)}
    }else if(key==='scope'){
      pad(3,9,21,9,ink,leather);pad(6,11,17,4,ink,iron);pad(1,8,7,11,ink,iron);pad(21,7,6,13,ink,iron);
      r(8,9,2,9,gold);r(19,9,2,9,gold);pad(12,5,5,6,ink,iron);r(12,18,5,3,leather);r(3,10,2,5,'#7bac9f');
    }else if(key==='boots'){
      for(const i of [0,1]){
        const x=2+i*9,y=4+i*4;
        pad(x,y,9,13,ink,leather);pad(x,y-1,10,5,ink,orange);pad(x,y+9,15,7,ink,leather);
        r(x,y+14,14,2,ink);r(x+8,y+10,5,2,orange);r(x+2,y+6,6,2,gold);r(x+3,y+6,2,2,edge);
      }
    }else if(key==='pack'||key==='aid'){
      pad(10,2,8,6,ink,leather);pad(3,10,22,12,ink,leather);pad(5,5,18,20,ink,key==='aid'?orange:pine);
      pad(5,5,18,8,ink,key==='aid'?leather:lime);pad(8,14,12,9,ink,key==='aid'?cream:leather);
      for(const i of [8,18]){r(i,5,2,10,leather);r(i,10,2,2,edge)}
      if(key==='aid'){r(13,15,2,7,'#a0402b');r(10,17,8,3,'#a0402b')}
      else r(12,16,4,2,gold);
    }else if(key==='lantern'){
      pad(9,1,10,10,ink);r(11,3,6,5,edge);
      pad(7,10,14,12,leather,gold);pad(5,7,18,5,ink,leather);pad(5,20,18,5,ink,leather);
      pad(9,11,10,9,gold,edge);r(12,13,4,6,cream);r(7,8,14,1,gold);r(9,21,10,2,orange);
    }else if(key==='coat'){
      pad(7,4,14,10,ink,leather);pad(1,9,26,11,ink,orange);
      pad(6,10,16,15,ink,leather);r(7,22,14,2,cream);r(13,11,2,12,edge);
      for(let j=0;j<4;j++)for(const x of [6+j*2,20-j*2])pad(x,5+j*2,4,4,'#d0ad75',cream);
      r(9,15,11,2,ink);r(13,15,3,2,gold);
    }else{
      pad(10,3,8,5,ink,gold);pad(7,7,14,17,ink,pine);pad(5,11,18,10,ink,pine);
      r(7,11,14,9,pine);pad(9,11,10,9,lime,pine);r(9,11,2,4,cream);r(19,9,1,12,leather);
    }
    g.restore();
  }
  function select(b,i){
    b.index=i;b.notice='';b.form=0;
  }
  function changePage(b,n){
    b.page=(b.page+n+3)%3;select(b,0);
  }
  function key(s,b,code,act){
    const n=b.tab===1?10:b.tab===2?min(9,kinds.length-9*b.page):pages.length;
    if(['KeyS','ArrowDown'].includes(code))select(b,(b.index+1)%n);
    else if(['KeyW','ArrowUp'].includes(code))select(b,(b.index+n-1)%n);
    else if(b.tab===3&&b.index===8&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(code))b.page=(b.page+(code==='KeyA'||code==='ArrowLeft'?7:1))%8;
    else if(b.tab===2&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(code))changePage(b,code==='KeyA'||code==='ArrowLeft'?-1:1);
    else if(code==='Enter'||code==='KeyE')act?.();
  }
  function left(b,d,i,y,h){
    const {hit,cut,cream,ink,green}=d;
    const hot=hit(98,y,348,h,()=>select(b,i)),on=b.index===i;
    if(on||hot)cut(98,y,348,h,on?green:'#dcaf6a',3);
    return on?cream:ink;
  }
  function gear(g,s,b,d){
    const {text,lines,rule,button,action,rect,cut,green,dull,cream,red,ink}=d,c=s.frontier;
    const value=Gear.all.reduce((v,it)=>v+Gear.rank(s,it.id),0);
    text('장비 개량',100,112,23);text(value+' / 40',441,113,16,green,'right');
    rule(100,132,341);
    Gear.all.forEach((it,i)=>{
      const y=139+31*i,n=Gear.rank(s,it.id);
      const color=left(b,d,i,y,30),on=b.index===i;
      tool(g,it.id,116,y+14,1);
      text(it.name,140,y+16,16,color);
      text(!n&&i===0?'없음':Gear.tiers[n],303,y+16,15,on?'#f8d890':dull,'right');
      for(let j=0;j<4;j++){
        cut(318+j*29,y+9,24,12,on?'#20362a':'#946038',2);
        rect(320+j*29,y+11,20,8,n>j?on?'#ffd071':green:on?'#748373':'#cda869');
        rect(320+j*29,y+11,20,2,n>j?'#fff1b095':'#f5d49e68');
      }
    });
    rule(100,458,341);d.shortcuts([['↑ ↓','선택'],['E','개량'],['Tab','다음 탭'],['N','닫기']]);
    const item=Gear.all[b.index],n=Gear.rank(s,item.id),price=Gear.cost(s,item),err=Gear.reason(s,item);
    text(Gear.field(s)?'작업대':'장비 목록',515,68,18,green);
    text(MenuArt.coins(s.wallet.gold)+'  ·  개량권 '+c.vouchers+'장',802,68,16,dull,'right',197);
    rule(516,91,345);
    cut(517,110,95,94,'#ae7540',6);cut(519,112,91,90,'#f6dfad',5);cut(521,114,87,86,'#cea875',5);
    tool(g,item.id,565,157,3);
    text(item.name,632,135,24);text(!n&&!item.index?'미보유':Gear.tiers[n]+'  ·  '+n+' / 4',632,171,17,green);
    lines(item.desc,519,233,341,16,21);
    cut(517,292,344,79,'#95653320',4);
    text('현재 효과',530,313,16,dull);text(item.effect(n),847,313,16,ink,'right',215);
    rule(530,331,318);
    text(n===4?'개량 완료':'다음 단계',530,351,16,green);
    text(n===4?'최고 단계':item.effect(n+1),847,351,17,green,'right',215);
    const message=b.notice||(n===4?'모든 개량을 마쳤습니다.':err||'개량한 장비는 바로 착용합니다.');
    text(message,688,398,16,b.notice||n===4?green:err?red:dull,'center',337);
    const doFit=()=>{if(!err)b.notice=Gear.fit(s,item)};
    action(doFit);
    button(517,427,343,41,n===4?'개량 완료':(n===0&&!item.index?'마련하기':'한 단계 개량')+'  ·  '+(price?price+' G':'개량권 1장'),doFit,true,!!err);
  }
  // Render the animal at an integer pixel scale on a little habitat card.
  function habitat(g,d,k,coat,time,left=517,top=106){
    g.save();g.translate(left-517,top-106);
    const {cut,rect}=d,water=Fauna.species[k].water,snow=Fauna.species[k].areas==='5';
    cut(517,106,344,124,'#ab784b',4);cut(519,108,340,120,'#ffe6b5',4);
    const sky=snow?'#bec9bb':water?'#bfc5a0':'#e0c690';
    const colors=snow?['#98a499','#798676','#d9d5bd']:water?['#989f76','#707a51','#87a696']:['#ba9e63','#878352','#b5a157'];
    g.save();g.beginPath();g.rect(522,111,334,114);g.clip();
    rect(522,111,334,114,sky);
    for(let i=-18;i<=18;i+=2){
      const r=R(Math.sqrt(340-i*i));rect(795-r,139+i,2*r,2,'#fff3bf');
    }
    const rand=Ecology.random(kinds.indexOf(k)+34);
    for(let j=0;j<3;j++)for(let i=0;i<168;i++){
      const h=R(158+18*j+sin(i*.053-j*2)*(14-6*j)+sin(i*.158+1.4)*3+rand()*5);
      rect(521+i*2,h,2,67,colors[j]);
      if(j===1&&rand()>.69){
        let y=h-6-F(rand()*23);const x=521+i*2;
        for(let t=0;t<8;t++)rect(x-F(t*.73),y+t*3,3+t,3,colors[j]);
        rect(x,y+5,2,40,colors[j]);
      }
    }
    for(let i=0;i<100;i++)rect(520+F(rand()*334),196+F(rand()*28),1+F(rand()*(water?22:7)),2,i%2?'#fff5ca71':'#574c3342');
    const [w,h]=Wildlife.sizes[k],z=min(4,198/w,91/h);
    const blob=R(w*z*.43);
    rect(689-blob,209,blob*2,4,'#50432751');rect(695-blob,213,blob*2-11,2,'#50432730');
    g.translate(689,211);g.scale(z,z);Wildlife.draw(g,k,0,0,-1,'idle',time*.45,0,0,'idle',coat);
    g.restore();g.restore();
  }
  const special={deer:['star'],boar:['ash'],fox:['moon'],rabbit:['soot'],crane:['silk']};
  const formsFor=k=>[k,...(special[k]||[]),...Fauna.archive.filter(v=>v[1]===k).map(v=>v[0])];
  function locate(b,target){
    if(b.tab===3&&target.point){b.index=8;b.page=target.id;return}
    const i=kinds.indexOf(target.kind);
    if(b.tab!==2||i<0)return;
    b.index=i%9;b.page=F(i/9);
    b.form=Math.max(0,formsFor(target.kind).indexOf(target.coat));
  }
  function journal(g,s,b,d){
    const {text,lines,button,rule,action,green,dull,red,ink,cream}=d;
    const c=s.frontier;
    button(99,95,33,30,'‹',()=>changePage(b,-1));button(409,95,33,30,'›',()=>changePage(b,1));
    text('사냥 일지   '+(b.page+1)+' / 3',271,111,21,ink,'center');
    text('기록 '+Object.keys(c.records).length+' / '+kinds.length+'  ·  빛깔 '+c.album.filter(k=>Quests.coats[k]).length+'종',102,145,15,green,'left',209);
    text('관찰',344,145,15,dull,'center');text('사냥',411,145,15,dull,'center');
    rule(100,160,341);
    const list=kinds.slice(9*b.page,9*b.page+9);
    list.forEach((k,i)=>{
      const y=165+i*32,col=left(b,d,i,y,31),on=b.index===i,entry=c.records[k];
      text(String(9*b.page+i+1).padStart(2,'0'),113,y+16,15,on?'#f6d682':red);
      text(Fauna.species[k].name,146,y+16,16,col,'left',160);
      const color=on?cream:entry?green:dull;
      if(!entry&&c.skills[k])text('흔적 확인',378,y+16,15,color,'center');
      else{
        text(entry?entry.observed:'-',344,y+16,16,color,'center',62);
        text(entry?entry.hunted:'-',411,y+16,16,color,'center',62);
      }
    });
    rule(100,458,341);d.shortcuts([['← →','쪽'],['↑ ↓','선택'],['E','빛깔'],['N','닫기']]);
    const k=list[b.index],entry=c.records[k],a=Fauna.species[k];
    const forms=formsFor(k);
    const j=b.form||0,form=forms[j]||k,seen=c.album.includes(form)||s.atlas.data.journal[form]?.level>=2;
    text(a.name,518,67,21,green);text((a.water?'물가  ·  ':'')+(a.nocturnal?'야행성':'주행성'),800,68,16,dull,'right');rule(516,91,345);
    habitat(g,d,k,!j||!seen?null:form,b.time);
    const turn=n=>{b.form=(j+forms.length+n)%forms.length};
    button(517,238,33,27,'‹',()=>turn(-1));button(828,238,33,27,'›',()=>turn(1));
    text((j?seen?Quests.coats[form]:'미발견 빛깔':'기본형')+'  ·  '+(j+1)+' / '+forms.length,689,253,17,ink,'center',266);
    action(()=>turn(1));
    rule(516,276,345);
    const lv=Gear.grade(s,k),skill=c.skills[k]||0;
    text('추적 숙련  '+skill,518,298,17,green);
    text(['발자국','성별 구분','몸무게 추정','성향 판별'][lv],858,298,16,green,'right');
    text('최대 몸무게',518,324,16,dull);text(entry?entry.best+' kg':'미확인',858,324,17,ink,'right');
    text('최근 만남',518,350,16,dull);text(entry?hours[entry.period]+'  ·  '+entry.last:'아직 관찰하지 않음',858,350,16,ink,'right',247);
    rule(516,371,345);
    const areas=[...a.areas].map(v=>Districts.areas[+v].name);
    lines('서식지   '+areas.join(' · '),518,393,342,15,20,dull);
    const facts=a.water?'새벽과 해 질 무렵 물가에 남은 자국을 살피세요.':a.predator?'사냥감의 잔해 뒤에 보금자리가 있을 수 있습니다.':a.bird?'떨어진 깃털 근처에서 날갯소리를 들어 보세요.':'풀잎이 누운 방향을 따라 먹이 터를 찾아보세요.';
    d.cut(518,425,51,50,'#ae814a',4);d.cut(520,427,47,46,'#d7b579',3);
    Trails.imprint(g,k,543,450,38);
    lines(c.lessons.includes(k)||lv?facts:s.pointer.touch?'관찰을 켜고 발자국 옆에서 자국을 눌러 보세요.':'발자국 옆에서 멈춘 뒤 E를 눌러 흔적을 조사하세요.',583,440,274,15,21,green);
  }
  function guide(g,s,b,d){
    const {text,lines,rule,green,dull,red,ink,cream,cut,rect}=d,c=s.frontier;
    text('야외 길잡이',100,112,23);
    text('제'+(b.index+1)+'장',441,113,16,green,'right');
    rule(100,135,341);
    pages.forEach(([name],i)=>{
      const y=141+i*31,color=left(b,d,i,y,30);
      text('0'+(i+1),116,y+17,16,i===b.index?'#ffdf8e':dull);
      text(name,151,y+17,17,color);
    });
    rule(100,430,341);
    text('목재 '+c.supply.wood+'   ·   붕대 '+c.supply.bandage+'   ·   체력 '+ceil(c.health),270,458,17,green,'center');
    if(b.index===8){Discoveries.spread(g,s,b,d);return}
    const [,name,paras]=pages[b.index];
    text('갈빛 사냥꾼',517,68,18,green);rule(516,91,345);
    text(name,517,125,24,ink);
    if(paras.length){
      paras.forEach(([title,body,touchBody,touchTitle],i)=>{
        const touch=s.pointer.touch;
        const y=161+95*i;
        cut(517,y-10,21,20,green,3);text(String(i+1),527,y,15,cream,'center');
        text(touch&&touchTitle||title,547,y,17,green);
        lines(touch&&touchBody||body,519,y+26,340,16,20,ink);
      });
      rule(516,441,345);
      d.shortcuts([['↑ ↓','선택'],['Tab','다음 탭'],['N','닫기']],689,465);
    }else{
      const sites=s.journey.camps,built=sites.filter(o=>o.built).length;
      const recent=c.log.slice(0,3);
      const scores=[['열린 권역',(1+c.permit)+' / 8'],['끝낸 주민 의뢰',c.cleared.length+' / 80'],['지은 쉼터',built+' / '+sites.length],
        ['전설의 기록',Fauna.legends.filter(a=>c.collection.includes(a.coat)).length+' / 8'],
        ['조사한 지도',s.atlas.data.seen.size+' 구역'],['구조 횟수',c.rescues+'회']];
      scores.forEach(([name,value],i)=>{
        text(name,518,164+27*i,16,dull);text(value,857,164+27*i,17,green,'right');
      });
      rule(516,326,345);text('최근 마친 의뢰',517,350,18,ink);
      if(!recent.length)text('갈대 나루에서 첫 의뢰를 받아 보세요.',518,390,16,dull);
      recent.forEach((v,i)=>{
        const q=Contracts.find(v.id);if(!q)return;
        text(q.name,518,383+i*29,16,green);text(q.who+'  ·  '+q.gold+' G',858,383+i*29,16,dull,'right');
      });
    }
  }
  function render(g,s,b,d){
    if(b.tab===1)gear(g,s,b,d);
    if(b.tab===2)journal(g,s,b,d);
    if(b.tab===3)guide(g,s,b,d);
  }
  window.FieldNotes={tabs,render,key,habitat,locate,reward:Gear.reward};
})();
