// Pause settings and the three quick-reference pages share the HUD grid.
(() => {
  'use strict';
  const titles=['탐험','사냥','생존'];
  const ids=['keysField','keysHunt','keysCamp'];
  const positions={
    sound:[156,261,254,41],expand:[156,309,254,41],pause:[156,370,254,46],
    tutorial:[156,428,123,41],restart:[287,428,123,41],confirmRestart:[483,389,198,44]
  };
  ids.forEach((name,i)=>positions[name]=[462+i*116,106,110,36]);
  const cancel=[279,389,191,44];
  const keys=[
    [['걷기 · 운전','WASD / 방향키'],['달리기','Shift','이동 중'],['은신','C','길게'],['은신 켜기 · 끄기','Ctrl','짧게'],
     ['조사 · 대화','E'],['탐험 지도','M'],['이야기 수첩','L'],['주민 의뢰 · 장비','N'],['지프 · 야영지','J']],
    [['추적 켜기 · 끄기','Q','걸음 50%'],['자동 조사','0.6초 멈추기','3 m 이내'],['다른 흔적 조사','E'],['쌍안경','Z'],['조준경 열기 · 닫기','우클릭'],
     ['숨 참기','Shift','조준 중'],['사격','좌클릭','조준 중'],['무두질','E','동물 옆'],['바늘 멈추기','E','무두질 중']],
    [['배낭','I'],['바로 먹기','Alt','길게'],['화로 · 고기 굽기','G'],['물 마시기','F','물가에서 길게'],
     ['수통 채우기','T','물가에서'],['붕대 감기','H'],['걸어서 본부 복귀','R'],['가죽 거래','B','본부에서'],['하루 정산','Enter','목표 달성 후 본부에서']]
  ];
  const gestures=[
    [['이동','왼쪽 끌기'],['달리기','멀리 끌기'],['조사 · 대화','대상 터치'],['탐험 지도','지도 버튼'],
     ['이야기 · 의뢰','지도 아래 수첩'],['지프 · 야영지','가까이서 터치'],['일시정지','상단 풍경']],
    [['추적 켜기 · 끄기','추적 버튼','걸음 50%'],['자동 조사','0.6초 멈추기','3 m 이내'],['다른 흔적 조사','흔적 터치'],['조준경 열기','동물 터치'],['사격','원 안의 동물'],
     ['조준경 닫기','원 밖 터치'],['무두질','사체 터치'],['바늘 멈추기','화면 터치']],
    [['소지품 확인','배낭'],['음식 선택','바로 먹기'],['화로 펼치기','굽기'],['물 마시기','물가에서 마시기'],
     ['수통 보충','물가에서 채우기'],['치료','붕대'],['가죽 거래','본부 보급소']]
  ];
  const tips=[
    ['마을에서 주민을 만나 의뢰를 받으세요.','다섯 건을 마치면 전설을 추적할 수 있습니다.'],
    ['붉은 자국이 흐려지면 추적을 다시 켜세요.','동물이 가까우면 멈춰서 소리를 들어 보세요.'],
    ['밤이 오면 모닥불 곁에서 몸을 녹이세요.','쉼터를 4단계로 키우면 빠른 이동이 열립니다.']
  ];
  const gold='#ffcf6c',cream='#fff0cd',dim='#dfbd8b',mint='#b8dfb4';
  const shade='#241b16';
  function confirm(s,d){
    const {plate,word,cut,button}=d,{frontier:c}=s;
    plate(249,62,462,414);
    word('새 탐험을 시작할까요?',480,107,26,gold);
    word('열린 권역  '+(c.permit+1)+' / 8     주민 의뢰  '+c.cleared.length+' / 80',480,145,16,cream);
    MenuArt.line(d,278,170,404);
    for(const [y,head,one,two,color] of [
      [207,'초기화','이야기와 사냥, 주민 의뢰, 권역 개척 기록','장비와 개량권, 쉼터와 보관한 식량','#ffb28b'],
      [281,'유지','지도와 기존 희귀종 도감, 골드와 가죽','배낭의 음식과 수통',mint]]){
      cut(279,y-12,70,28,shade,3);
      word(head,314,y+2,16,color);
      word(one,362,y,16,cream,'left');
      word(two,362,y+24,16,dim,'left');
    }
    MenuArt.line(d,278,335,404);
    word('지운 기록은 되돌릴 수 없습니다.',480,362,16,'#ffb28b');
    button('restart','취소',true);
    button('confirmRestart','기록 지우고 새로 시작');
  }
  function draw(g,s,d,page,sound){
    if(s.resetAsked){confirm(s,d);return}
    const {plate,word,cut,rect,icon,button,hot}=d;
    const t=s.tutorial,touch=s.pointer.touch,a=Requests.job(s);
    const title=t?'튜토리얼':s.resuming?'탐험 이어하기':'일시정지';
    plate(126,40,708,460);
    cut(443,55,376,428,'#271d19',5);
    word(title,283,80,28,gold);
    const gap=MenuArt.width(g,title,28)/2+14;
    for(const sign of [-1,1]){
      const x=283+gap*sign;
      rect(sign<0?159:x,80,124-gap,1,'#916a40');
      for(let j=-3;j<=3;j++)rect(x-3+Math.abs(j),80+j,7-Math.abs(j)*2,1,'#e6a758');
    }
    cut(156,110,254,63,'#161310',4);
    Daylight.sky(g,s,160,114,246,55);
    const regionY=a?189:197;
    word(Districts.at(s.hero.x,s.hero.y).name,160,regionY,19,cream,'left');
    word(s.weather.name,406,regionY,16,dim,'right');
    if(t){
      word('연습  '+(Tutorial.stage(s)+1)+' / 9',160,229,15,gold,'left');
      const prompt=Tutorial.instruction(s).title;
      word(prompt,406,229,MenuArt.fit(g,prompt,160,15),cream,'right');
    }else if(a){
      const entry=Requests.progress(s,a);
      word(a.name,160,215,MenuArt.fit(g,a.name,246,16),gold,'left');
      const goal=entry.label+'  ·  '+entry.name;
      word(goal,160,238,MenuArt.fit(g,goal,197,15),cream,'left');
      word(entry.count,406,238,16,entry.full?mint:dim,'right');
    }else if(s.tale?.guided){
      const {q,chapter}=s.tale;
      word((q.chapter+1)+'장  '+chapter.title,160,229,16,gold,'left');
      word((q.index+1)+' / '+chapter.steps.length,406,229,15,mint,'right');
    }else if(s.frontier.settled){
      word('개척한 권역  '+(s.frontier.permit+1)+' / 8',160,229,15,dim,'left');
      word('의뢰 '+s.frontier.cleared.length+'건',406,229,15,mint,'right');
    }else{
      const name=s.day+'일차  ·  '+s.quest.name;
      const status=Quests.status(s.quest);
      const w=MenuArt.width(g,status,15);
      word(name,160,229,MenuArt.fit(g,name,236-w,16),gold,'left');
      word(status,406,229,15,mint,'right');
    }
    function toggle(id,sprite,label,active,retry){
      const [x,y,w,h]=positions[id];
      const pointed=hot(id);
      cut(x,y,w,h,pointed?'#e7ac65':'#79583c',4);
      cut(x+1,y+1,w-2,h-2,pointed?'#65462e':'#423026',3);
      icon(sprite,x+22,y+20,1.5);
      word(label,x+47,y+21,16,cream,'left');
      word(retry?'다시 켜기':active?'켜짐':'꺼짐',x+w-60,y+21,15,retry?gold:active?mint:dim,'right');
      cut(x+w-50,y+12,37,18,active?'#58815d':'#211a17',3);
      cut(x+w-(active?29:48),y+14,13,14,active?'#e3f3ce':'#c1a685',2);
    }
    toggle('sound',sound==='playing'?'sound':'muted','소리',sound==='playing',['failed','blocked'].includes(sound));
    toggle('expand',document.fullscreenElement?'shrink':'expand','전체 화면',!!document.fullscreenElement);
    button('pause',t?'연습 계속하기':s.resuming?'이어하기':'계속하기',true);
    button('tutorial',t?'처음부터 연습':'튜토리얼');
    button('restart',t?'연습 끝내기':'새 탐험');
    word(touch?'터치 안내':'키 가이드',465,80,20,cream,'left');
    if(!touch)word('←  →  또는  1 ~ 3',801,80,15,dim,'right');
    ids.forEach((id,i)=>{
      const [x,y,w,h]=positions[id],active=page===i;
      cut(x,y,w,h,active?'#f7c871':hot(id)?'#855534':'#443023',3);
      rect(x+3,y+h-2,w-6,2,active?'#c2853e':'#61412a');
      word(titles[i],x+w/2,y+h/2,16,active?'#3f2618':cream,'center',active?0:1);
    });
    const rows=(touch?gestures:keys)[page];
    rows.forEach(([action,key,when],i)=>{
      const y=Math.round(170+i*221/(rows.length-1));
      if(i%2)cut(462,y-14,342,28,'#34271f',3);
      word(action,471,y,16,cream,'left',1);
      const w=Math.max(27,Math.ceil(MenuArt.width(g,key,16))+14),x=795-w;
      if(when)word(when,x-11,y,14,dim,'right',1);
      cut(x,y-11,w,22,'#825f3c',3);cut(x+1,y-10,w-2,19,'#f4dfb9',2);
      word(key,x+w/2,y-1,16,'#452c1c','center',0);
    });
    MenuArt.line(d,463,418,341);
    const audio=sound==='failed'||sound==='blocked'?'소리 버튼을 눌러 다시 켜세요.':'';
    const alert=s.fullscreenError||audio||(!t&&s.saveError?'브라우저 저장 공간을 확인하세요.':'');
    const notes=alert?MenuArt.wrap(g,alert,335,15):t?
      ['연습 중에는 탐험 시간이 멈춥니다.','연습을 마치면 원래 위치로 돌아갑니다.']:
      !page&&Requests.tickets(s).length>1?(touch?
        ['왼쪽 위 의뢰를 누르면 수첩이 열립니다.','받은 의뢰를 고르고 추적하기를 누르세요.']:
        ['N으로 수첩을 열고 의뢰를 고르세요.','Q로 목록 전환  ·  T로 추적하기']):
      !page&&!touch&&!s.tale.q.closed?(s.tale.guided?
        ['L로 다음 단서를 확인하세요.','N에서는 주민 의뢰를 따로 맡을 수 있어요.']:
        ['L로 마지막 발자국을 펼쳐 보세요.','길잡이를 켜도 주민 의뢰는 유지됩니다.']):tips[page];
    notes.forEach((v,i)=>word(v,633,notes.length===1?450:440+21*i,MenuArt.fit(g,v,337,15),alert?'#ffa984':i?dim:gold));
  }
  window.PauseMenu={positions,ids,titles,cancel,draw};
})();
