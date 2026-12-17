// The final encounter stops at the fallen animal. The player opens this
// sequence from the field. A replay never moves the expedition or grants loot.
(() => {
  'use strict';
  const {sin,cos,PI,abs,min,max,hypot,round:R,floor:F}=Math;
  const {draw,oval}=StoryArt;
  const {ease,stamp,pine,backdrop,radiance}=StoryVista;
  const light='#ffefc4',gold='#eabd79',ink='#54301f',faint='#956738';
  const cues=[[.4,'step'],[1.93,'page'],[5.43,'page'],[6.75,'charcoal'],[8.48,'charcoal'],[10.22,'charcoal'],[13.1,'page'],
    [14.3,'kindle'],[19.6,'whistledown',-.29],[25.9,'leaves'],[28.3,'doorClose'],[29.25,'motor'],[32.7,'wings'],[35.1,'memory']];
  const captions=[
    [1.46,5.1,'나','도윤아, 네가 그린 모습 그대로야.'],
    [10.12,13.8,'','도윤의 그림 옆에 오늘 본 얼굴을 남겼다.'],
    [15.18,18.76,'나','내일 아침 커피는 내가 살게.'],
    [23.35,27.4,'','숲은 오래도록 아무 대답도 하지 않았다.'],
    [30.2,34.32,'','산길에 두 줄의 바퀴 자국이 길게 남았다.']
  ];
  function engraving(g){
    const p=draw(g),rng=Ecology.random(2111),l='#6f442b',mid='#a47240',paper='#eace98';
    function stroke(points,c=ink,w=1){
      for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[u,v]=points[j],n=max(abs(x-u),abs(y-v))||1;
        for(let i=0;i<=n;i++)p(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c);
      }
    }
    function mirror(pts){stroke(pts);stroke(pts.map(([x,y])=>[100-x,y]))}
    // A graphite field study, front view, with the same damaged ear.
    stroke([[17,31],[11,19],[13,12],[22,10],[34,18],[41,16],[49,15],[60,16],[67,18],[74,11],[87,12],[85,16],[79,20],[88,20],[84,31]],ink,2);
    mirror([[17,30],[12,38],[15,36],[10,49],[13,46],[13,56],[17,53],[20,62],[22,60],[30,70],[37,72],[42,77],[50,78]]);
    for(const s of [-1,1]){
      g.save();g.translate(50,0);g.scale(s,1);
      for(let j=0;j<75;j++){
        const x=10+F(rng()*23),y=R(25+rng()*33);
        const len=R(rng()*4);
        stroke([[x,y],[x+3,y+len]],rng()>.4?'#b98a5866':'#956a3841');
      }
      for(let i=0;i<3;i++){
        stroke([[28+i,30],[31+i,18+i],[25,15+i],[18,21+i]],l);
        stroke([[3+i,25],[8+i,23],[18+i,25],[24,24+i]],l);
        stroke([[5+i,30],[12+i,28],[16+i,30],[25,31+i]],ink);
        stroke([[16,34+i],[24,36+i],[32,33+i]],l);
        stroke([[11+i,44],[19+i,41],[31,38+i]],ink);
        stroke([[14+i,48],[24,46+i],[33,42+i]],l);
        stroke([[23,52+i],[31,50+i],[35,47+i]],ink);
        stroke([[21,57+i],[27,57+i],[33,54+i]],l);
      }
      stroke([[8,42],[14,38],[21,39],[17,43],[13,44],[8,42]],ink,2);
      p(12,40,5,3,ink);p(14,40,1,1,paper);
      stroke([[4,47],[6,42],[8,40],[16,37],[19,34]],mid);
      stroke([[4,45],[7,50],[8,55],[15,57],[18,61],[17,66],[12,69],[7,68],[0,65]],ink);
      stroke([[2,68],[6,71],[12,71]],l);
      for(let i=0;i<4;i++){
        p(7+i*2,58+i%2*3,1,1,ink);
        stroke([[11+i,58+i*2],[24+i,58+i*3],[42+i,56+i*5]],l);
      }
      g.restore();
    }
    stroke([[50,18],[50,35]],ink,2);
    for(let i=0;i<4;i++)stroke([[41+i,54+i],[59-i,54+i],[50,62],[41+i,54+i]],ink);
    p(47,55,6,1,mid);p(50,60,1,6,ink);
  }
  function notebook(g,time){
    const p=draw(g);
    stamp('leaf',g,b=>{
      const p=draw(b),rng=Ecology.random(41);
      p(0,0,480,270,'#211815');
      for(let i=0;i<1500;i++)p(rng()*480,rng()*270,1+F(rng()*33),1,i%2?'#6e36233d':'#120d0f44');
      p(43,48,403,186,'#100d0e');p(41,39,399,190,'#72412a');p(43,40,395,186,'#a46239');
      p(46,42,389,182,'#ae7543');p(48,44,384,177,'#dcad6e');
      const page=b.createLinearGradient(48,50,431,50);
      for(const [k,c]of [[0,'#c69d5f'],[.1,'#eacf91'],[.39,'#efd599'],[.49,'#c39759'],[.5,'#7d4e2c'],[.52,'#be8b4c'],[.59,'#e7c68c'],[.9,'#ead19d'],[1,'#be8b4d']])page.addColorStop(k,c);
      p(51,46,378,170,page);
      for(let i=0;i<7000;i++)p(51+rng()*377,45+rng()*170,F(rng()*2)+1,1,i%3?'#80552818':'#fdf2ba37');
      for(let j=0;j<4;j++){p(230,62+j*45,20,4,'#67391f');p(232,62+j*45,17,1,'#ecc37d')}
      p(389,211,12,23,'#993322');p(391,211,2,23,'#c84d29');
      b.save();b.translate(142,127);b.scale(3.32,3.32);b.rotate(.08);StoryArt.paw(b,'moon','#7d502d');b.restore();
      for(let j=0;j<40;j++)p(103+rng()*77,93+rng()*70,2,1,'#f4d9a84d');
    });
    const k=ease(time,5.65,11.64);
    g.save();g.translate(263,67);g.scale(1.47,1.47);
    g.beginPath();g.rect(0,0,102,81*k);g.clip();stamp('graphite',g,engraving,0,0,102,84);g.restore();
    if(k>0&&k<1){
      const x=R(328+sin(time*7)*37),y=R(69+117*k);
      for(let j=0;j<58;j++){
        p(x+j,y-j,6,6,j<3?ink:j<7?'#dbb573':'#75432c');
        if(j>6)p(x+j,y-j,1,3,'#cd8751');
      }
      p(x+22,y-22,19,15,'#4b2e26');p(x+24,y-23,11,5,'#db9560');
      p(x+34,y-21,29,26,'#9c4f24');p(x+35,y-20,26,7,'#ec9231');
    }
    radiance(g,137,67,205,'#ffb64b21','#ffc35800');
  }
  function depart(g,time){
    const p=draw(g),age=time-28,roll=ease(time,29,35);
    backdrop(g,2,time,{sx:174,sy:63});
    stamp('track',g,b=>{
      const p=draw(b),rng=Ecology.random(808);
      for(let i=0;i<130;i++){
        const x=i%2?rng()*62:410+rng()*83;
        pine(b,x,171+rng()*28,65+rng()*118,i%3?'#383934':'#343337',rng,'#866339');
      }
      for(let x=0;x<480;x++){
        const h=R(167-16*((x-240)/240)**2+sin(x/33)*4+rng()*2);
        p(x,h,1,270-h,'#585033');p(x,h,1,3,'#bb8944');
        p(x,186-1+sin(x/38)+rng()*3,1,27,'#957046');
      }
      for(let i=0;i<650;i++){
        const x=rng()*485,y=163+rng()*82;
        p(x,y,R(1+rng()*11),1,(y>188&&y<209)?i%2?'#6d523a':'#b48752':i%3?'#50462e':'#d19847');
      }
      p(54,147,4,52,'#3c2e27');p(56,147,2,52,'#ac6d45');
      p(45,150,39,14,'#6f432b');p(45,150,38,1,'#cca15f');
      for(let j=0;j<9;j++)p(84+j,150+j*.75,1,14-R(1.5*j),'#6f432b');
      p(57,155,19,2,light);for(let j=0;j<5;j++)p(76-j,152+j,1,j*2,light);
    });
    const x=139+448*roll;
    for(let j=113;j<x;j+=4){
      p(j,195+sin(j/19),3,1,'#5c3d2d');p(j-2,202+sin(j/19),3,2,'#533a2a');
    }
    g.save();g.translate(R(x),199+R(sin(age*4)));g.scale(1.63,1.63);
    Arrival.vehicle(g,{x:0,y:0,speed:roll?80:0,spin:roll*22,hx:1,hy:0,driving:true},time,.01);g.restore();
    if(roll>0&&roll<1)for(let i=0;i<22;i++){
      const a=(age+i*.132)%1;
      g.globalAlpha=.43*(1-a);oval(p,R(x-45-a*75),R(199-a*(i%6*4+4)),2+R(a*8),2+R(a*4),'#eed99e');
    }
    g.globalAlpha=1;
    for(let j=0;j<2;j++){
      const u=R(100+j*18+age*29),y=R(89+7*j-5*age+sin(age*2.4+j)*3);
      for(let k=0;k<7;k++)for(const d of [-1,1])p(u+k*d,y+k*sin(age*7+j)*.56,2,2,'#302d31');
    }
    StoryVista.thicket(g,time,true);
  }
  function drawActor(g,s,m){
    const time=m.time,from=m.start,a=s.tale.q.fallen;
    if(m.replay||!a)return;
    const f=from.x<a.x?1:-1,k=ease(time,0,1.38);
    const x=from.x+(a.x-f*39-from.x)*k,y=from.y+(a.y+4-from.y)*k;
    StoryFilm.player(g,x,y,time,{face:f,unarmed:true,moving:k<1,stride:time*8,kneel:.5*ease(time,1.4,2.6)});
    if(time>2.21){
      g.save();g.translate(R(x+f*12),R(y-7));g.scale(.36,.34);
      StoryArt.icon(g,'book');g.restore();
    }
  }
  function start(s,t,m){
    m.start={x:s.hero.x,y:s.hero.y};
    m.time=m.replay?5.1:0;m.end=46;
  }
  function tick(s,t,m,dt){
    for(const [at,fx,pan]of cues)if(m.time>=at&&m.time-dt<at)MarshAudio.play(fx,pan);
    if(m.time>=m.end)StoryFilm.finish(s,t,m);
  }
  function key(s,t,m,code){
    if(['Enter','Escape','Space','KeyE'].includes(code))StoryFilm.finish(s,t,m,true);
  }
  function press(s,t,m,x,y,b){if(b)key(s,t,m,'Enter')}
  function move(){}
  function leave(){}
  function render(g,s,t,m,d){
    const u=m.time,b=StoryFilm.canvas;
    if(u<5.1){
      const fill=g.createRadialGradient(480,310,80,480,310,570);
      fill.addColorStop(0,'#120f0d00');fill.addColorStop(1,'#100c12c0');d.rect(0,0,960,540,fill);
    }else if(u<35){
      if(u<14)notebook(b,u);
      else if(u<28)StoryFilm.campsite(b,u,{empty:true,night:1,dawn:ease(u,21.8,28),close:.24-.22*ease(u,15,28),
        noFire:ease(u,17,27),call:u>19.36&&u<20.68});
      else depart(b,u);
      g.drawImage(b.canvas,0,0,960,540);
      if(u<14){
        d.word('도윤의 그림',285,128,20,ink,'center',0,'journal');
        d.word('오른쪽 앞발  ·  바깥 발가락이 없다',285,389,16,faint,'center',0,'journal');
        d.word('반달귀',671,128,21,ink,'center',0,'journal');
        if(u>10.85)d.word('왼쪽 귀에 반달이 졌다',672,391,16,faint,'center',0,'journal');
      }
    }else{
      d.rect(0,0,960,540,'#151416');
      const p=draw(g);
      for(let j=0;j<90;j++){
        const x=R((j*27+u*7)%960),y=R(520-(j*71+u*13)%490);
        p(x,y,2,2,j%4?'#dd914326':'#ffa8436e');
      }
      d.word('갈빛 사냥꾼',480,132,36,light);
      d.word('마지막 발자국',480,188,21,gold);
      d.rect(356,225,248,1,'#b88752');
      if(u<40){
        d.word('황금 습지에서 범바위 늪까지',480,273,19,light);
        d.word('수진   보리   복만   재인   한솔   은경',480,319,16,gold);
        d.word('유림   백준   가을   미루',480,354,16,gold);
      }else{
        d.word('도윤과 함께 걸은 길을 기억하며',480,269,19,light,'center',2,'journal');
        d.word('여덟 지역을 함께 걸어 주셔서 감사합니다.',480,315,17,gold);
        const str=m.replay?'수첩을 덮고 돌아가기':'본부에서 자유 탐사 계속하기';
        StoryFilm.button(g,d,m,319,390,322,45,(s.pointer.touch?'':'E   ')+str,2);
      }
    }
    d.rect(0,0,960,33,'#151416');d.rect(0,506,960,34,'#151416');
    StoryFilm.caption(g,d,captions.find(([a,b])=>u>=a&&u<b),u);
    for(const k of [5.1,14,28,35]){
      if(abs(u-k)>.66)continue;
      g.save();g.globalAlpha=1-ease(abs(u-k),0,.65);d.rect(0,0,960,540,'#151416');g.restore();
    }
    if(u<40)StoryFilm.button(g,d,m,747,10,197,31,m.replay?'다시 보기 닫기':s.pointer.touch?'기록 후 건너뛰기':'Esc  기록 후 건너뛰기',4);
  }
  window.Afterword={start,tick,press,key,move,render,leave,drawActor};
})();
