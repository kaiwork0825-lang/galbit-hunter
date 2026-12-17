// Keys and pointer hits use the same 960 × 540 coordinates as the HUD.
(() => {
  'use strict';
  const {round:R,min,max,ceil}=Math;
  const amber='#ffd379',cream='#ffefd0',dim='#cca97b',ink='#211816';
  const choices={x:423,y:147,w:348,h:53,step:61};
  const backButton=[737,83,39,38];
  function hit(x,y){
    const [left,top,w,h]=backButton;
    if(x>=left&&x<left+w&&y>=top&&y<top+h)return 4;
    const b=choices,row=Math.floor((y-b.y)/b.step);
    return x>=b.x&&x<b.x+b.w&&row>=0&&row<4&&(y-b.y)%b.step<b.h?row:-1;
  }
  function move(j,x,y){
    let row=hit(x,y);
    if(row!==4&&row>=j.buttons().length)row=-1;
    if(row>=0&&row<4&&row!==j.choiceIndex)j.message='';
    j.hover=row;return row!==-1;
  }
  function keydown(j,k){
    if(k==='Escape'||k==='KeyJ'){k==='KeyJ'?j.close():j.back();return}
    if(k==='ArrowUp'||k==='KeyW'||k==='ArrowDown'||k==='KeyS'){
      j.hover=-1;j.message='';
      const len=j.buttons().length;
      j.choiceIndex=(j.choiceIndex+(k==='ArrowUp'||k==='KeyW'?len-1:1))%len;
    }else if(k==='Enter'||k==='Space'||k==='KeyE'){
      const row=j.hover>=0&&j.hover<4?j.hover:j.choiceIndex;
      j.hover=-1;j.choice(row);
    }else if(k.startsWith('Digit')&&+k[5]>0&&+k[5]<=4){j.hover=-1;j.choice(+k[5]-1)}
  }
  function press(j,x,y){
    const i=hit(x,y);
    if(i===4)j.back();
    else if(i>=0)j.choice(i);
  }
  function fuel(c,x,y,n,d){
    const {rect,cut}=d;
    cut(x,y,n,9,ink,2);
    for(let i=0;i<10;i++){
      const w=(n-5)/10;
      rect(x+3+i*w,y+2,w-1,5,i>=ceil(c.fuel*10)?'#674737':c.fuel<.18?'#fa7750':'#ffc460');
    }
  }
  // The card shows the current sky, or the light at the selected wake time.
  function postcard(g,s,d,o,when){
    const {cut,rect}=d,car=o===s.journey.car,base=o===s.camp;
    const hour=when==null?s.phase/s.dayLength:when;
    const night=hour>=.962,twilight=hour>=.78&&!night;
    const tint=night?['#2d3a44','#313840','#45535e','#747378']:twilight?
      ['#754c2e','#8a5b2e','#b07940','#ffc25e']:['#77713c','#918044','#bea55e','#eed087'];
    cut(189,147,215,236,ink,5);
    g.save();g.beginPath();g.rect(193,151,207,135);g.clip();
    Daylight.sky(g,when==null?s:{...s,sun:Daylight.path(hour)},193,151,207,86);
    rect(193,234,207,52,tint[0]);
    for(let i=0;i<69;i++){
      const x=193+3*i,y=232+R(4*Math.sin(i*.23)+Math.sin(i*1.2)*2);
      rect(x,y,3,282-y,tint[0]);
      rect(x,y,3,4,tint[2]);
      rect(x,y+4,3,8+(i%2),tint[1]);
    }
    for(let i=0;i<128;i++){
      const x=193+i*137%207,y=246+i*19%40;
      rect(x,y,2+i%7,i%2+1,tint[1+(i%6===0?2:i%2)]);
    }
    g.translate(296,264);
    if(car){
      g.scale(2.25,2.25);Arrival.vehicle(g,{...o,x:0,y:0,hx:1,hy:0},0);
    }else{
      const scale=o.level>=4?1.96:2.15;
      g.scale(scale,scale);
      if(base){Campsite.draw(g,0,0,s.now,night?1:.2);Campsite.trophy(g,s.frontier.trophy,-33,0)}
      else Campsite.outpost(g,{...o,x:0,y:0},s.now,night?1:.2);
    }
    g.restore();
    rect(193,285,207,1,'#a57947');
  }
  function advice(s,j,b){
    if(!b)return '';
    const o=j.panel;
    if(b.off)return b.why||({
      fuel:j.car.fuel>=.999?'연료가 가득 찼습니다.':'야영지에 지프를 세우면 주유할 수 있습니다.',
      drive:'연료를 보충한 뒤 탑승하세요.',take:'이곳에 맡긴 가죽이 없습니다.',
      put:'가죽 주머니가 비었습니다.',all:'맡겨 둔 가죽이 없습니다.'
    })[b.id]||'';
    const notes={
      drive:'움직이는 지프를 보면 동물이 달아납니다.',fuel:'야영지에서는 예비 연료통도 채울 수 있습니다.',
      time:'새벽부터 밤까지 쉴 시간을 고를 수 있습니다.',
      rest:'쉬는 동안 동물도 이동하고 오래된 흔적은 흐려집니다.',
      recover:'지프를 본부 서쪽으로 가져와 연료를 채웁니다.',
      base:Frontier.canTrade(s)?'맡겨 둔 가죽을 한 번에 불러와 거래할 수 있습니다.':'의뢰를 마친 뒤 이곳에서 가죽을 거래할 수 있습니다.',
      trade:'주민에게 건넬 가죽은 판매 목록에서 빠집니다.',
      trip:'본부와 4단계 이상 쉼터 사이를 이동합니다.',
      cross:'이동 중에도 시간이 흐릅니다. 지프는 두고 갑니다.',
      more:j.sub==='display'?'다음 전리품 목록을 펼칩니다.':'다른 쉼터와 거리를 확인합니다.',
      mount:'선택한 전리품을 이곳에 전시합니다.',clear:'전리품을 치워도 수집 기록은 유지됩니다.',
      fire:o.built?'장작을 얹어 모닥불을 다시 피웁니다.':'첫 텐트는 목재 없이도 설치할 수 있습니다.',
      cabin:'목재로 쉼터를 키우고 천막과 깃발의 색을 바꿉니다.',
      upgrade:'다음 단계  ·  '+Outposts.perks[Math.min(5,(o.level||0)+1)],
      put:'주머니에 든 가죽을 이곳에 모두 맡깁니다.',
      take:'이곳에 보관한 가죽을 모두 주머니로 옮깁니다.',
      all:'지프와 모든 쉼터에 맡긴 가죽을 가져옵니다.',
      food:'고기를 보관하거나 꺼내서 구울 수 있습니다.',chest:'가죽을 보관하고 붕대를 만들 수 있습니다.',
      decor:'천막과 깃발의 색을 한 가지씩 바꿔 봅니다.',
      craft:'가지고 있는 붕대  '+s.frontier.supply.bandage+'개',
      buyWood:'목재 한 묶음을 삽니다. 주민 의뢰로도 얻을 수 있습니다.',
      display:'사냥한 동물 중 전시할 전리품을 고르세요.',
      refill:'수통  '+s.meals.stock.water+' / '+s.meals.capacity+' mL',
      grill:'가락이 끝날 때 고기를 꺼내세요.',pantryPut:'생고기와 구운 고기를 모두 상자에 맡깁니다.',
      pantryTake:'보관한 고기를 모두 배낭으로 옮깁니다.'
    };
    return notes[b.id]||'';
  }
  function panel(g,s,d){
    const {word,plate,icon,rect,cut,key}=d,{fit,width,coins,line,shortcuts}=MenuArt;
    const j=s.journey,o=j.panel,car=o===j.car,base=o===s.camp,rows=j.buttons();
    const hovered=j.hover>=0&&j.hover<rows.length?j.hover:j.choiceIndex;
    const selected=rows[hovered];
    const title=Outposts.subs[j.sub]||(car?'야영 지프':base?'남쪽 본부':o.name);
    rect(0,0,960,540,'#1a140fb0');
    plate(165,61,630,399);
    word(title,191,101,24,amber,'left');
    const balance=coins(s.wallet.gold),walletX=709-width(g,balance,17);
    if(car){
      icon('hide',walletX-143,101,1.5);
      word('가죽 '+s.wallet.items.length+'장',walletX-44,101,16,cream,'right');
    }else word('목재 '+s.frontier.supply.wood, walletX-43,101,16,cream,'right');
    rect(walletX-31,92,1,18,'#896441');
    icon('coin',walletX-13,100,1.5);word(balance,709,101,17,amber,'right');
    cut(...backButton,j.hover===4?'#855333':ink,4);
    if(j.sub)word('↩',756,102,21,cream);else icon('cross',756,102,1.5);
    line(d,189,130,582);
    postcard(g,s,d,o,selected?.when);
    if(car){
      word('연료  '+ceil(o.fuel*100)+'%',201,306,16,cream,'left');
      word('예비 '+o.reserve+'통',391,306,16,dim,'right');
      fuel(o,202,323,190,d);
      word('짐칸의 가죽  '+(s.wallet.stores.jeep?.length||0)+'장',297,356,16,dim);
    }else{
      word(j.sub?(base?'남쪽 본부':o.name):base?'남쪽 야영지':o.built?o.level+'단계  ·  '+Outposts.levels[o.level]:'빈 야영지',297,311,16,amber);
      rect(206,331,181,1,'#604430');
      word('체온',209,354,16,cream,'left');
      for(let i=0;i<5;i++){
        g.globalAlpha=s.warmth*5>i?1:.27;icon('heart',270+i*27,353,1.5);
      }
      g.globalAlpha=1;
    }
    const {x,y:top,w,h,step}=choices;
    rows.forEach((b,i)=>{
      const y=top+i*step,hot=hovered===i;
      cut(x,y,w,h,hot?'#f3bb66':'#684932',4);
      cut(x+2,y+2,w-4,h-4,hot?'#674429':'#402c21',3);
      if(hot)rect(x+2,y+5,3,h-10,'#ffcb70');
      if(!s.pointer.touch){
        g.globalAlpha=b.off?.62:1;
        key(x+15,y+27,String(i+1));g.globalAlpha=1;
      }
      const labelX=x+(s.pointer.touch?16:50);
      const extra=b.id==='rest'?(Outposts.trip(s,b).newDay?'다음 날':'오늘'):b.extra;
      const right=x+w-17;
      const space=right-labelX-width(g,extra,16)-14;
      word(b.text,labelX,y+27,fit(g,b.text,space,17),b.off?'#bea487':cream,'left',1);
      word(extra,right,y+27,16,b.off?'#c5a889':amber,'right',1);
    });
    line(d,189,401,582);
    const msg=j.message||advice(s,j,selected);
    word(msg,480,427,fit(g,msg,574,16),j.message?amber:selected?.off?'#ffb08c':dim);
    if(!s.pointer.touch){
      cut(295,472,370,34,'#1c1513e8',4);
      shortcuts(g,d,[['↑ ↓','선택'],['E','확인'],['Esc',j.sub?'뒤로':'닫기'],['J','나가기']],480,489,false,15);
    }
  }
  function field(g,s,d){
    const {word,key,rect,cut}=d,j=s.journey,car=j.car;
    if(j.busy)return;
    if(car.driving){
      cut(332,475,296,43,'#201715ed',5);
      rect(338,475,284,1,'#c8934f');
      word('연료',349,497,16,cream,'left');fuel(car,391,492,99,d);
      word(ceil(car.fuel*100)+'%',517,497,16,car.fuel<.18?'#ff8861':amber);
      rect(547,486,1,22,'#835c3f');
      if(!s.pointer.touch)key(556,498,'J');
      word('하차',s.pointer.touch?585:599,497,16,cream);
      if(s.hintTime>0){
        cut(244,427,472,35,'#201715ed',5);word(s.alert,480,444,16,cream);
      }else if(s.evening){
        cut(346,432,268,31,'#201715e6',4);word('야영지에 차를 세우고 쉬세요.',480,448,16,amber);
      }
    }else{
      const o=j.prompt();if(!o||s.near||s.focus>.04||s.hover)return;
      const x=max(55,min(905,(o.x-s.cam.x)*2));
      const z=(o.y-s.cam.y)*2;
      const y=z<(o===car?178:154)?z+36:z-(o===car?113:85);
      const noun=o===car?'지프':o===s.camp?'본부':'야영';
      cut(x-40,y-14,80,28,'#251d17ec',4);
      if(!s.pointer.touch)key(x-33,y+1,'J');
      word(noun,s.pointer.touch?x:x+12,y,16,cream);
    }
  }
  function rest(g,s,d){
    const {word,rect,cut}=d,r=s.journey.rest;
    const label=r.sleep?r.trip.destination?r.t>=3.1?'목적지에 도착했습니다':'산길을 건너는 중':r.t>=3.1?r.trip.label+'에 일어나기':'불가에서 쉬는 중':r.t>1.57?'모닥불 피우기':r.established?'장작 놓기':'야영 준비';
    if(r.sleep){
      const a=min(1,max(0,1-Math.abs(3.1-r.t)*2));
      if(a){g.globalAlpha=a*.83;rect(0,0,960,540,'#191425');g.globalAlpha=1}
    }
    cut(347,469,266,38,'#221912dc',5);
    word(label,480,488,16,cream);
  }
  window.JourneyUI={panel,field,rest,keydown,press,hit,move};
})();
