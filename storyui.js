// Journal entries use the same paper, buttons and portrait palette as N.
(() => {
  'use strict';
  const {min,max,round:R,floor:F,sin,cos,abs}=Math;
  const {chapters}=Storyline;
  const pale='#ffeac0',amber='#ffd176',mint='#addeb2',ink='#2b1f19',rust='#94442c';
  const scenes={prologue:'불가의 약속',falls:'폭포의 반달귀',lakeA:'북쪽 물자리',lakeB:'동쪽 물자리',cabin:'산막의 기억',ending:'마지막 장'};
  const mealGoal=s=>'고기 '+(Requests.meat(s)>0?1:0)+'/1 전달 또는 노 손질 돕기';
  const hint=(s,step)=>step.id==='meal'?'보리에게 '+mealGoal(s):step.hint;
  function select(s,b,i){
    b.index=(i+s.tale.q.chapter+1)%(s.tale.q.chapter+1);b.page=b.form=0;b.notice='';
  }
  // Resolve E from the current page even when L or an arrow was pressed
  // in the same frame. The previous frame may still show a replay button.
  function activate(s,b,map){
    const t=s.tale,q=t.q;
    if(b.page){
      if(q.memories.length)t.preview(q.memories[b.form]);
      else if(q.read.includes('cabin'))rifle(s,b);
      return;
    }
    const i=min(b.index,q.chapter);
    if(!q.closed&&i===q.chapter){
      t.guide();b.close();map();s.atlas.focus();return;
    }
    const film=chapters[i].steps.at(-1).film;
    if(film&&q.memories.includes(film))t.preview(film);
    else if(q.closed)b.page=1;
    else select(s,b,q.chapter);
  }
  function key(s,b,code,map){
    const films=s.tale.films;
    if(b.page&&films.length){
      if(/^Digit[1-6]$/.test(code)){s.tale.preview(films[+code[5]-1]);return}
      if(code==='ArrowDown'||code==='KeyS'){b.form=(b.form+1)%films.length;return}
      if(code==='ArrowUp'||code==='KeyW'){b.form=(b.form+films.length-1)%films.length;return}
    }
    if(code==='ArrowDown'||code==='KeyS')select(s,b,b.index+1);
    if(code==='ArrowUp'||code==='KeyW')select(s,b,b.index-1);
    if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(code))b.page=1-b.page;
    if(['Enter','KeyE'].includes(code))activate(s,b,map);
    if(code==='KeyR'&&s.tale.q.read.includes('cabin'))rifle(s,b);
  }
  function rifle(s,b){
    const q=s.tale.q;
    q.rifle=!q.rifle;s.range=Gear.range(s);s.saveRequested=true;MarshAudio.play('page');
    b.notice=(q.rifle?'도윤의 엽총':'내 사냥총')+'  ·  사거리 '+(s.range/10)+' m';
  }
  // A miniature woodcut. Integer coordinates keep contours sharp on paper.
  function vignette(g,zone,x,y,frame=0){
    g.save();g.translate(x,y);g.scale(2,2);g.beginPath();g.rect(0,0,171,38);g.clip();
    const [sky,haze,mid,dark,ground,glint]=[
      ['#eee0ae','#d6bd7c','#ad9254','#69502e','#a9864c','#ffeaab'],
      ['#efd499','#c2ba87','#73948a','#41493c','#769b90','#eee1a2'],
      ['#ecce89','#c6ae68','#798051','#404937','#65805b','#f8da8d'],
      ['#e3d4a8','#baba8a','#74948b','#39525a','#6a867d','#f0e4bc'],
      ['#f4d396','#c7a983','#9a7971','#5a4551','#958386','#ffdc99'],
      ['#dcd9c3','#b2baba','#82919c','#464959','#e3dac1','#fff4d3'],
      ['#f2c776','#dda05b','#b85532','#61332b','#bb733c','#ffd888'],
      ['#aab7aa','#7e9582','#536958','#273b38','#48645e','#fbd18a']
    ][zone];
    const p=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
    const rng=Ecology.random(376+zone*374);
    p(0,0,171,38,sky);
    const sx=zone===5?45:119,sy=zone===7?10:13;
    for(let j=-8;j<=8;j++){const w=R(Math.sqrt(68-j*j));p(sx-w,sy+j,w*2,1,glint)}
    for(let i=0;i<16;i++)p(rng()*178-5,2+rng()*11,5+F(rng()*20),1,glint+'79');
    for(let i=0;i<2;i++){
      for(let x=0;x<171;x++){
        const h=R(16+6*i+5*sin(x/18+zone+i*3)+3*sin(x/7+i)+rng()*1.5-(zone===5?5:0));
        p(x,h,1,28,i?mid:haze);
        if(i&&zone===5&&h<16)p(x,h,1,18-h,glint);
        if(i&&zone===3&&x>73&&x<88){p(x,h,1,24,glint);p(x,h+rng()*10,1,4,'#fff5d3')}
      }
    }
    p(0,27,171,11,ground);
    for(let i=0;i<66;i++)p(rng()*170,27+rng()*10,2+F(rng()*9),1,rng()>.35?mid:glint+'aa');
    for(let i=0;i<37;i++){
      const x=rng()*171,h=4+rng()*12;
      if(x>55&&x<115)continue;
      const base=29+R(rng()*9);
      if([0,1,4,7].includes(zone)){
        p(x,base-h*.7,1,R(h*.8),dark);p(x,base-h,2,4,dark);p(x+1,base-h/3,2,2,dark);
      }else{
        p(x,base-h,1,Math.ceil(h),dark);
        for(let j=0;j<h-2;j++){const w=F(j*.4);p(x-w,base-h+j,w*2+1,1,dark)}
      }
    }
    if(zone===5||zone===0){
      const col=zone===5?glint:'#edb356';
      p(73,23,24,10,dark);
      for(let i=0;i<10;i++)p(83-i*1.4,14+i,3+R(i*2.8),1,dark);
      p(77,26,4,3,col);p(89,26,4,3,col);p(83,25,3,8,ground);
      if(zone===5){p(90,12,3,7,dark);p(90,11,4,1,glint);p(93,9,4,1,glint);p(96,7,7,1,glint)}
      else p(102,30,4,2,'#ffdb6c');
    }
    for(const [a,b] of [[32,8],[41,5],[48,9],[28,12]]){
      const f=R(sin(frame*2+a));
      p(a,b,1,1,dark);p(a-2,b-1+f,2,1,dark);p(a+1,b-1+f,2,1,dark);
    }
    for(let i=0;i<180;i++)p(rng()*171,rng()*39,1+F(rng()*2),1,glint+'29');
    p(0,0,171,1,dark+'77');p(0,37,171,1,dark+'66');g.restore();
  }
  function book(g,s,b,d,map){
    const {text,lines,hit,button,rule,shortcuts,cut,rect,ink,dull,cream,green,red}=d;
    const t=s.tale,q=t.q,i=min(b.index,q.chapter),ch=chapters[i],now=!q.closed&&i===q.chapter;
    const step=now?t.current:ch.steps[ch.steps.length-1];
    const go=()=>activate(s,b,map);
    const toggle=()=>{t.guide(!t.guided);b.close()};
    text('마지막 발자국',100,112,24,ink);
    text(q.closed?'완결':(q.chapter+1)+'장  /  8',441,111,16,green,'right');
    rule(100,134,341);
    for(let j=0;j<8;j++){
      const y=143+j*34,open=j<=q.chapter,done=q.closed||j<q.chapter;
      const hot=open&&hit(99,y,345,31,()=>select(s,b,j)),on=j===i;
      if(on||hot||j%2===0)cut(99,y,345,31,on?green:hot?'#dfb875':'#8e632918',3);
      text(done?'✓':String(j+1).padStart(2,'0'),119,y+16,16,on?amber:done?green:red,'center');
      text(open?chapters[j].title:'···',142,y+16,16,on?cream:ink,'left',192);
      text(Districts.areas[j].name,431,y+16,15,on?'#bde0b4':dull,'right',100);
    }
    button(99,424,168,29,'이야기',()=>b.page=0,b.page===0);
    button(275,424,168,29,'간직한 것들',()=>b.page=1,b.page===1);
    rule(100,461,342);
    shortcuts([['↑ ↓','선택'],['← →','기록'],['E','결정'],['L','닫기']]);
    if(b.page){
      text('간직한 것들',517,69,20,green);
      text('물건  '+q.relics.length,860,106,16,dull,'right');
      rule(517,123,344);
      for(let j=0;j<q.relics.length;j++){
        const x=517+j%2*174,y=145+F(j/2)*26;
        text('◆',x,y,14,rust);text(q.relics[j],x+18,y,15,ink,'left',148);
      }
      if(!q.relics.length)lines('도윤의 흔적을 찾을 때마다 이곳에 하나씩 담아 둔다.',518,154,320,16,23,dull);
      text('기억 다시 보기',517,324,18,green);rule(517,340,344);
      if(!q.memories.length)text('아직 떠올릴 수 있는 기억이 없다.',517,368,16,dull);
      for(const [j,f] of q.memories.entries()){
        if(!scenes[f])continue;
        const key=s.pointer.touch?'':(j+1)+'  ';
        button(517+j%2*174,350+F(j/2)*34,168,29,key+scenes[f],()=>t.preview(f),!s.pointer.touch&&b.form===j);
      }
      if(q.read.includes('cabin')){
        button(517,455,345,29,(s.pointer.touch?'':'R   ')+(q.rifle?'내 사냥총으로 교체':'도윤의 엽총으로 교체'),()=>rifle(s,b),true);
        text(b.notice||(q.rifle?'도윤의 엽총':'내 사냥총')+'  ·  사거리 '+(s.range/10)+' m',520,106,15,ink,'left',238,'ui');
      }
      return;
    }
    text((i+1)+'장  ·  '+Districts.areas[i].name,518,69,18,green);
    text(now?t.guided?'길잡이 켜짐':'길잡이 꺼짐':'기록 완료',859,109,15,now?red:green,'right',105,'ui');
    text(ch.title,518,108,23,ink,'left',235);
    vignette(g,i,518,134,b.time);
    lines(ch.lead,518,231,342,16,21,dull);
    rule(518,286,342);
    if(now){
      const a=t.lead(),n=step.id==='lair'?q.visits.length+' / 3':(q.index+1)+' / '+ch.steps.length;
      cut(518,297,49,24,green,3);
      text('목표',542,309,15,cream,'center',44,'ui');
      text(step.name,577,309,19,green,'left',219);
      text(n,860,309,16,dull,'right');
      const help=t.cat?.help()||hint(s,step);
      lines(help,518,337,344,16,21,ink);
      const close=t.near();
      const dest=a?.village?a.job+' '+a.name:a?.name||Districts.areas[i].name;
      const info=close?detail(s,t,a):a?dest+'  ·  '+Quests.bearing(s.hero,a)+'  '+Roaming.metres(s.hero,a)+' m':'발밑과 바람을 살핀다.';
      text(info,518,414,16,red,'left',342,'ui');
      button(517,438,152,36,t.guided?'길잡이 끄기':'길잡이 켜기',toggle);
      button(677,438,184,36,'지도에서 보기',go,true);
    }else{
      text('남겨 둔 기록',518,309,18,green);
      lines(step.lines.at(-1),518,337,340,16,21);
      text(ch.reward,518,413,16,red,'left',339);
      const replay=step.film&&q.memories.includes(step.film);
      button(517,438,344,36,replay?'기억 다시 보기':q.closed?'간직한 것들':'진행 중인 장으로',go,true);
    }
  }
  function detail(s,t,a){
    const item=t.current;
    if(t.near())return s.pointer.touch?'가까이 있는 대상을 눌러 보세요.':a.village?'E  '+a.name+'에게 말 걸기':'E  '+(item.art==='cabin'?'산막에 들어가기':'자세히 살펴보기');
    if(t.cat?.detail())return t.cat.detail();
    if(!a)return 'L  수첩을 펼친다';
    if(s.tracking&&a.village&&Ecology.dist(a,s.hero)<32)
      return (s.pointer.touch?'관찰 종료 후 ':'Q  관찰을 마치고 ')+a.name+'에게 말 걸기';
    if(a.search&&Ecology.dist(a,s.hero)<a.radius)return s.pointer.touch?'관찰하며 잠시 멈추기':'Q  관찰하고 잠시 멈추기';
    const name=a.village?a.name+' 찾기':a.search?'수색 구역':item.clue?'흔적 조사':Districts.areas[t.q.chapter].name;
    return name+'  ·  '+Quests.bearing(s.hero,a)+' '+Roaming.metres(s.hero,a)+' m';
  }
  function field(g,s,t,d){
    if(!t.guided||s.journey.mounted||s.work||s.lens||s.threat||s.reward||s.near||s.peril.status>0||s.journey.busy)return null;
    const {word,cut,rect}=d,a=t.lead(),near=t.near();
    const x=!d.below&&s.hero.x-s.cam.x<142&&s.hero.y-s.cam.y<88?278:16,y=d.below?d.below+7:s.placeTime>0?74:18;
    if(s.tracking&&!near&&!s.hintTime&&!s.fieldDone&&(StoryField.sense(s,t)||t.cat?.message()))return;
    const w=249,extra=t.current.id==='meal'?22:0;
    cut(x,y,w,57+extra,'#251c16ec',4);rect(x+6,y,w-12,1,'#daa659');
    word((t.q.chapter+1)+'장  '+t.current.name,x+12,y+16,16,amber,'left');
    word(s.pointer.touch?'›':'L',x+w-17,y+16,16,pale);
    if(extra)word(mealGoal(s),x+12,y+40,MenuArt.fit(g,mealGoal(s),w-24,15),mint,'left');
    const line=detail(s,t,a);
    word(line,x+12,y+40+extra,MenuArt.fit(g,line,w-21,16),near?mint:pale,'left');
    return [x,y,w,57+extra];
  }
  function panel(g,s,t,m,brush){
    const {cut,word,rect}=brush;
    const n=m.node;
    const label=(str,x,y,size=17,c=pale,align='center',w=700,face)=>
      word(str,x,y,MenuArt.fit(g,str,w,size,14,face),c,align,0,face);
    function btn(x,y,w,h,str,i){
      m.buttons.push({x,y,w,h,i});
      const on=m.cursor===i;
      cut(x,y+2,w,h,'#1d1714',4);
      cut(x,y,w,h,on?'#dda658':'#543e30',4);
      rect(x+4,y,w-8,1,on?'#ffe5a1':'#917353');
      label(str,x+w/2,y+h/2,16,on?ink:pale,'center',w-12);
    }
    function panel(x,y,w,h){
      cut(x-3,y-3,w+6,h+9,'#130f0de8',7);
      cut(x-1,y-1,w+2,h+2,'#c5955a',6);
      cut(x,y,w,h,'#2d211bfa',5);
      rect(x+10,y+4,w-20,1,'#725437');
    }
    if(m.summary){
      rect(0,0,960,540,'#151110a3');panel(266,78,428,383);
      label(m.chapter+'장  ·  '+m.title+'  마침',480,111,18,amber);
      vignette(g,m.chapter,309,144,m.time);
      label((m.chapter+1)+'장',480,252,17,mint);
      label(t.chapter.title,480,284,25);
      label(Districts.areas[m.chapter].name+'  ·  '+t.current.name,480,320,16,pale);
      rect(308,346,344,1,'#88613b');
      label(m.supplies,480,372,16,amber,'center',380);
      btn(339,401,282,37,'수첩에 남기고 계속  ›',0);return;
    }
    const line=m.answer||m.lines[m.at];
    const end=m.at===m.lines.length-1;
    const next=(s.pointer.touch?'':'E  ')+(m.test&&!m.solved?'그림 대조':end?'기록하기':'계속 읽기')+'  ›';
    if(m.person&&!m.asking){
      const choices=n.choices&&m.at===0&&m.choice===undefined?n.choices:[next];
      Conversation.panel(g,s,brush,{
        person:m.person,line,choices,cursor:m.cursor,page:(m.at+1)+' / '+m.lines.length,
        tag:(t.q.chapter+1)+'장  ·  '+n.name,
        objective:end?{title:'다음 목표',text:n.next}:{title:'현재 목표',text:hint(s,n)},
        hit(x,y,w,h,i){m.buttons.push({x,y,w,h,i});return false}
      });
      return;
    }
    if(!m.person){
      rect(0,0,960,540,'#1a120d35');
      rect(0,0,960,29,'#170f0dec');rect(0,513,960,27,'#170f0dec');
    }
    if(m.asking){
      rect(0,29,960,484,'#150f0c80');
      panel(188,77,584,386);
      label('도윤의 수첩   /   '+n.name,222,107,18,amber,'left',480,'journal');
      btn(720,95,29,27,'×',-1);
      label(m.test[0],480,153,22,pale,'center',517,'journal');
      const count=m.test[1].length,w=count===2?238:163,dx=w+12,x=480-(dx*count-12)/2;
      for(let i=0;i<count;i++){
        const cx=x+dx*i;
        cut(cx,190,w,113,'#e4c896',5);
        g.save();g.translate(R(cx+w/2),246);g.scale(4,4);
        StoryArt.comparison(g,t,n.test,i,m.time);g.restore();
        btn(cx,312,w,42,m.test[1][i],i);
        m.buttons.push({x:cx,y:190,w,h:120,i});
      }
      const msg=m.wrong?m.test[3]:'그림을 선택하세요.   ←  →  고르기     E  확인';
      const face=m.wrong?'journal':'ui';
      const rows=MenuArt.wrap(g,msg,517,16,face);
      rows.forEach((row,j)=>label(row,480,402+j*21-(rows.length-1)*10,16,m.wrong?amber:mint,'center',517,face));
      return;
    }
    panel(114,316,732,178);
    cut(135,337,108,132,'#92663e',5);cut(138,340,102,126,'#be9863',4);
    g.save();g.beginPath();g.rect(139,341,100,124);g.clip();
    g.translate(189,401);g.scale(3,3);StoryArt.icon(g,n.glyph,m.time);
    g.restore();
    label(n.name,265,346,19,amber,'left',450);
    btn(799,333,27,26,'×',-1);
    const lines=MenuArt.wrap(g,line,555,17);
    lines.forEach((row,i)=>label(row,265,379+21*i,17,pale,'left',556));
    label((m.at+1)+' / '+m.lines.length,265,460,15,'#caab7d','left');
    btn(632,442,191,34,next,0);
  }
  window.StoryUI={field,book,panel,select,key,vignette,hint};
})();
