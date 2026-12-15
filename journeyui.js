// Keys and pointer hits use the same 960 × 540 coordinates as the HUD.
(() => {
  'use strict';
  const {round:R,min,max,ceil}=Math;
  const amber='#ffd379',cream='#ffefd0',dim='#cca97b',ink='#211816';
  function hit(x,y){
    if(x>=690&&x<=730&&y>=111&&y<150)return 4;
    const row=Math.floor((y-171)/54);
    return x>=438&&x<723&&row>=0&&row<4&&(y-171)%54<47?row:-1;
  }
  function keydown(j,k){
    if(k==='Escape'||k==='KeyJ'){j.close();return}
    if(k==='ArrowUp'||k==='KeyW'||k==='ArrowDown'||k==='KeyS'){
      j.hover=-1;
      j.choiceIndex=(j.choiceIndex+(k==='ArrowUp'||k==='KeyW'?3:1))%4;
    }else if(k==='Enter'||k==='Space'||k==='KeyE')j.choice(j.choiceIndex);
    else if(k.startsWith('Digit')&&+k[5]>0&&+k[5]<=4)j.choice(+k[5]-1);
  }
  function press(j,x,y){
    const i=hit(x,y);
    if(i===4)j.close();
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
  function panel(g,s,d){
    const {word,plate,icon,rect,cut,key}=d;
    const j=s.journey,o=j.panel,car=o===j.car,base=o===s.camp;
    rect(0,0,960,540,'#1a140fc0');
    plate(216,96,528,348);
    const title=car?'야영 지프':base?'남쪽 야영지':o.name;
    word(title,241,133,24,amber,'left');
    icon('hide',520,132,1.5);word('주머니  '+s.wallet.items.length+'장',541,132,16,cream,'left');
    cut(692,113,36,36,j.hover===4?'#815134':ink,4);icon('cross',710,130,1.5);
    rect(237,156,484,1,'#956940');
    cut(235,171,190,209,'#241a16',6);
    // A vignette of the actual vehicle or camp, including its current fire.
    const sky=g.createLinearGradient(240,174,240,293);
    sky.addColorStop(0,'#51443a');sky.addColorStop(1,'#79633e');
    cut(238,174,184,123,sky,4);
    for(let i=0;i<85;i++){
      const x=243+(i*137)%171,y=186+(i*19)%105;
      rect(x,y,i%5+1,1,i%2?'#edc68928':'#30201a30');
    }
    g.save();g.translate(330,276);
    if(car){
      g.scale(2,2);
      Arrival.vehicle(g,{...o,x:0,y:0,hx:1,hy:0},0);
    }else{
      g.scale(2.1,2.1);
      if(base)Campsite.draw(g,0,0,s.now,.28);
      else Campsite.outpost(g,{...o,x:0,y:0},s.now,.28);
    }
    g.restore();
    if(car){
      word('연료  '+ceil(o.fuel*100)+'%',247,315,16,cream,'left');
      word('예비 '+o.reserve,410,315,16,dim,'right');
      fuel(o,247,330,166,d);word('짐칸  '+(s.wallet.stores.jeep?.length||0)+'장',330,360,16,dim);
    }else{
      word(base?'본부':o.fire>0?'모닥불이 타는 중':o.built?'불씨가 꺼진 텐트':'빈 야영지',330,320,16,amber);
      word('체온',251,354,16,cream,'left');
      for(let i=0;i<5;i++){
        g.globalAlpha=s.warmth*5>i?1:.27;icon('heart',302+i*24,353,1.5);
      }
      g.globalAlpha=1;
    }
    j.buttons().forEach((b,i)=>{
      const y=171+i*54,hot=(j.hover<0?j.choiceIndex:j.hover)===i;
      cut(438,y,285,47,hot?'#e5a964':'#62442e',4);
      cut(440,y+2,281,43,hot?'#785138':'#432e23',4);
      g.globalAlpha=b.off?.56:1;
      key(451,y+24,String(i+1));
      word(b.text,484,y+24,16,cream,'left');word(b.extra,709,y+24,16,amber,'right');
      g.globalAlpha=1;
    });
    rect(237,393,484,1,'#805c3d');
    const help=car?'지프 소리에 놀란 동물은 멀리 달아납니다.':base?'의뢰를 마치고 돌아오면 거래할 수 있습니다.':'아침까지 쉬어도 조사한 단서는 남습니다.';
    word(j.message||help,480,416,16,j.message?amber:dim);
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
    const label=r.sleep?r.t>=3.1?'다시 아침이 밝습니다':'불가에서 하룻밤':r.t>1.57?'모닥불 피우기':r.established?'장작 놓기':'야영 준비';
    if(r.sleep){
      const a=min(1,max(0,1-Math.abs(3.1-r.t)*2));
      if(a){g.globalAlpha=a*.83;rect(0,0,960,540,'#191425');g.globalAlpha=1}
    }
    cut(347,469,266,38,'#221912dc',5);
    word(label,480,488,16,cream);
  }
  window.JourneyUI={panel,field,rest,keydown,press,hit};
})();
