// Optional field sketches. A landmark is a quiet reason to leave the path,
// not a prerequisite for a resident contract or a regional permit.
(() => {
  'use strict';
  const {round:R,min,max,sin,cos,abs,hypot,PI}=Math;
  const list=[
    [607,-239,'황새 풍향계','첫배를 띄우던 나루지기가 강바람을 읽으려고 세웠다. 황새가 보는 쪽으로 갈대가 눕는다.','외로운 들판에서 바람을 기다리는 황새'],
    [-2398,-49,'버드나무 쪽배','복만이 묶어 둔 낡은 배다. 젖은 밧줄에는 어린 수달이 물고 놀던 자국이 남아 있다.','강이 넓어지는 곳에 묶인 작은 배'],
    [-2613,-1135,'숲지기의 망루','비운 망루에 솔방울만 쌓였다. 다람쥐들이 겨울을 나기에 이보다 좋은 곳은 없을 듯하다.','솔숲 사이로 솟은 지붕'],
    [-2910,-2470,'골짜기 물레방아','사람이 떠난 뒤에도 바퀴가 돈다. 물장구 소리가 고요해질 때면 바위 위로 산양이 내려온다.','폭포 아래 물길을 따라가는 바퀴'],
    [168,-2599,'초승달 낚시터','저녁마다 연구소 사람들이 등불을 켜 놓는다. 물안개 속에서 돌아갈 길을 잃지 않도록.','작은 섬 가장자리에 남은 불빛'],
    [2467,-2448,'바람 종탑','첫눈이 내린 날 구조대가 걸어 놓은 종이다. 돌 사이에는 돌아간 사람들의 이름이 새겨져 있다.','눈 쌓인 고갯마루의 종소리'],
    [3566,-1169,'단풍나무 벌통','붉은 잎이 지기 전 마지막 꿀을 모은다. 뚜껑 위에는 불곰의 발톱 자국이 깊이 패어 있다.','가을에도 분주한 작은 날갯소리'],
    [3562,203,'범바위 수호목','밤에 길을 잃은 이들을 지켜 주길 바라며 주민들이 흰 범의 얼굴을 새겼다. 발밑에 들꽃이 놓여 있다.','늪에서 동쪽 숲을 바라보는 흰 얼굴']
  ].map(([x,y,name,note,riddle],id)=>({x,y,name,note,riddle,id,point:true}));
  const found=(s,p)=>s.frontier.places.includes(p.id);
  function near(s,r=36){
    if(s.tutorial||s.arriving||s.journey.mounted||s.work||s.lens||s.threat||s.journey.busy||s.meals?.action)return;
    const p=list[Districts.index(s.hero.x,s.hero.y)];
    if(Ecology.dist(p,s.hero)<r)return p;
  }
  function read(s,p){
    if(!p||s.tutorial||p!==near(s))return false;
    if(!found(s,p)){
      const c=s.frontier;
      c.places.push(p.id);c.supply.wood++;
      if(c.places.length===8)c.vouchers+=2;
      s.saveRequested=true;MarshAudio.play('identify');
    }
    s.book.open(null,3);
    s.book.index=8;s.book.page=p.id;
    return true;
  }
  function append(s,listOut){
    if(s.tutorial)return;
    for(const p of list)if(Districts.open(s,p.id)&&abs(s.cam.x+240-p.x)<294&&abs(s.cam.y+135-p.y)<221)listOut.push(p);
  }
  function paint(g,p,t,night=0){
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
    const log=(x,y,w,h)=>{r(x-1,y,w+2,h,'#452c22');r(x,y,w,h,'#875236');r(x,y,1,h,'#c08a4a');r(x-1,y-1,w+1,2,'#e4b464')};
    const board=(x,y,w,h=4)=>{
      r(x-1,y-1,w+2,h+2,'#42281f');r(x,y,w,h,'#945837');r(x,y,w,1,'#daa45c');
      r(x+1,y+1,w*.62,1,'#b57c40');if(w>8){r(x+1,y+2,1,1,'#52261e');r(x+w-2,y+2,1,1,'#52261e')}
    };
    const stripe=(x,y,u,v,col,w=1)=>{
      let n=max(1,R(hypot(u-x,v-y)));for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col);
    };
    const banner=(x,y,n=13,c='#cb5227')=>{
      for(let j=0;j<n;j++){
        const v=sin(t*3-j*.36)*j*.16;
        r(x+j,y+v,1,6-j*.32,'#862f22');r(x+j,y+v,1,4-j*.24,c);r(x+j,y+v,1,1,'#ffc35a');
      }
    };
    const lamp=(x,y)=>{
      const a=sin(t*2)*1.6;
      stripe(x,y,x+a,y+5,'#46221b');x+=a;
      r(x-3,y+5,7,8,'#49261d');r(x-2,y+5,5,7,'#ed7735');r(x-1,y+6,3,5,'#fff0a9');r(x-3,y+4,7,2,'#723a2d');
      if(night){
        const l=g.createRadialGradient(x,y+8,1,x,y+8,22);
        l.addColorStop(0,'#ffd277bf');l.addColorStop(1,'#ff9a3000');r(x-22,y-14,44,44,l);
      }
    };
    const stone=(x,y,w,h,c,light)=>{
      r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c);r(x+2,y,w-4,2,light);r(x+1,y+1,3,h-2,light);
    };
    for(let j=-4;j<=4;j++)r(-19+abs(j)*2,1+j,39-abs(j)*4,1,'#3728204d');
    const ink='#392b25',brass='#df8d31',sun='#ffdd76',white='#f5ebc3';
    switch(p.id){
      case 0:{
        for(let i=-1;i<=1;i++)stone(-6+i*7,-4+abs(i)*2,10,6,'#6c5742','#b9a372');
        log(-2,-42,4,40);board(-13,-36,28,2);
        r(14,-38,3,7,ink);r(16,-37,2,5,brass);r(18,-36,2,3,sun);
        r(-14,-38,4,6,brass);r(-13,-37,1,4,sun);
        for(let i=0;i<8;i++){
          r(i-6,-42,2,6,'#b86823');r(i-6,-42,2,3,brass);r(i-6,-43,1,1,sun);
        }
        r(-1,-48,3,10,brass);r(-1,-47,1,7,sun);r(0,-50,5,4,brass);r(2,-49,1,1,ink);r(4,-48,7,1,sun);
        stripe(-3,-41,-10,-45,ink,2);stripe(-3,-42,-10,-46,sun);
        r(-8,-39,5,2,ink);banner(0,-29,21);banner(-1,-23,15,'#e4b346');break;
      }
      case 1:{
        for(let i=-5;i<=5;i++){
          const w=23-abs(i)*2;
          r(-w,i-3,2*w,1,i===5?ink:i>3?'#8b4c28':i>2?'#d7a164':i===-4?'#cda05b':'#4b3226');
        }
        for(const i of [-10,4]){r(i,-7,5,7,'#754423');r(i+1,-7,2,7,'#c38a45')}
        stripe(-16,5,14,-13,ink,2);stripe(-16,5,14,-13,'#d8a872');stripe(11,-10,17,-14,'#975b34',3);
        log(-21,-12,3,18);stripe(-21,-9,-12,-2,'#cfb985');lamp(-21,-11);
        for(let j=0;j<5;j++)r(-24+sin(t+j)*3,5+j*2,3+j%2*4,1,'#ffeebe94');break;
      }
      case 2:{
        for(const dx of [-14,12])log(dx,-42,4,42);
        stripe(-13,-23,13,-4,'#543527',3);stripe(-13,-23,13,-4,'#b89051');stripe(13,-23,-13,-4,'#754a33',3);
        board(-21,-26,43,5);
        r(-12,-42,24,15,'#38271f');r(-10,-42,1,12,'#e0ad66');lamp(6,-43);
        for(let i=-18;i<=18;i+=6)log(i,-33,2,8);
        board(-21,-34,43,2);
        log(7,-58,2,14);banner(9,-57,15);
        for(let i=0;i<13;i++){
          const w=6+i*1.55;
          r(-w,-54+i,2*w,1,i===12?ink:i%4===3?'#303833':i<7?'#6c805b':'#4a6149');
          r(-w,-54+i,w*.6,1,i%4?'#9d9754':'#c0a959');
        }
        log(-21,-24,2,27);log(-12,-24,2,27);for(let y=-20;y<3;y+=4)r(-20,y,9,2,'#d6a35d');
        break;
      }
      case 3:{
        log(-12,-23,5,28);log(9,-23,5,28);board(-17,-18,34);
        for(let k=0;k<12;k++){
          const a=k*PI/6+t*.63,c=cos(a),s=sin(a),x=R(18*c),y=R(-18+18*s);
          stripe(0,-18,x,y,'#543223',2);
          stripe(x,y,17*cos(a+.55),-18+17*sin(a+.55),ink,4);
          stripe(x,y,17*cos(a+.55),-18+17*sin(a+.55),'#a4693e',2);
          stripe(x-c*3,y-s*3,x+c*3,y+s*3,'#714029',3);
          stripe(x-c*3,y-s*3,x+c*3,y+s*3,'#e5ad5e');
          if(y> -6)r(x,y+4,3,1,'#fff6ce');
        }
        stone(-4,-22,10,10,ink,brass);stone(-1,-19,4,4,'#785142',sun);
        for(let i=0;i<8;i++){const q=(t*1.82+i/8)%1;r(-17+q*16,2-16*q*(1-q),2,1,'#fffbeaab')}
        break;
      }
      case 4:{
        for(const dx of [-18,15])log(dx,-7,5,17);
        for(let i=0;i<5;i++)board(-22+i%2,-14+i*4,44,3);
        log(-14,-36,4,40);board(-15,-35,18,2);lamp(0,-34);
        stripe(8,-1,22,-21,ink,2);stripe(8,-2,22,-22,'#d69c46');
        stripe(22,-21,28,4,'#e8be8a');r(27,4+sin(t*3),3,3,'#e45826');break;
      }
      case 5:{
        log(-13,-30,3,26);log(10,-30,3,26);board(-18,-32,36,4);
        r(-18,-34,35,3,'#f1f2d9');r(-14,-31,3,2,'#d2dbc5');banner(12,-29);
        const x=sin(t*2.6)*2;
        stripe(0,-28,x,-23,ink,2);
        stone(x-5,-23,11,9,'#7c5d3d',brass);r(x-7,-16,15,3,ink);r(x-7,-16,15,1,sun);r(x-1,-13,3,3,brass);
        for(let n=0;n<3;n++)for(let i=-1;i<=1;i++){
          if(i&&n>=2)continue;
          const w=i?9:15-3*n;
          stone(R(11*i-w/2+n),1-n*5-4+abs(i)*2,w,6,'#605950','#949383');
          r(R(11*i-w/2+n)+1,-4-n*5+abs(i)*2,w-2,2,'#fcf6da');
        }
        break;
      }
      case 6:{
        for(let i=0;i<3;i++){
          const x=i*14-22,y=(i%2)*5;
          log(x+1,y-10,2,12);log(x+9,y-10,2,12);
          for(let j=0;j<4;j++){board(x,y-7-j*4,13,3);r(x,y-7-j*4,13,2,'#dc9d4b')}
          board(x-1,y-23,15,3);r(x+4,y-9,6,3,ink);
        }
        for(let j=0;j<13;j++){
          const x=21*cos(j*2.2+t*(.46+j*.045)),y=-23+9*sin(j*5+t*1.17)+sin(j+t*7)*1.5;
          r(x,y,3,2,ink);r(x+1,y,1,2,sun);r(x,y-1,2,1,'#fff5cbc9');
        }
        break;
      }
      case 7:{
        log(-6,-48,13,52);
        for(let i=0;i<3;i++){const y=-33-i*4;r(-10+i,y,21-i*2,5,'#9f5a37');r(-10+i,y,15-i*2,1,'#db8853')}
        stone(-10,-39,21,19,ink,'#94542b');r(-8,-37,17,13,'#c3b99b');
        for(const side of [-1,1]){
          r(7*side-3,-43,7,7,ink);r(7*side-2,-41,4,4,'#c8aa86');
          for(let j=0;j<3;j++)r(side*(7-j)-2,-36+4*j,4,2,ink);
          r(side*5-1,-31,3,2,'#ffcf5a');
        }
        r(-1,-38,3,5,ink);r(-3,-35,7,1,ink);
        r(-3,-28,7,5,white);r(-2,-28,5,2,ink);r(0,-26,1,3,ink);
        r(-7,-19,15,4,'#b84426');banner(4,-18,17);
        for(let i=0;i<14;i++){
          const x=R(12*sin(i*2.44)),y=R(cos(i*2.2)*3);
          r(x,y-4,2,6,'#577034');r(x-1,y-4,4,3,i%2?white:'#ffa636');
        }
        break;
      }
    }
  }
  function draw(g,s,p){
    g.save();g.translate(p.x,p.y);
    const d=Ecology.dist(p,s.hero);
    if(s.hero.y<p.y&&d<40||s.hover?.y<p.y&&Ecology.dist(p,s.hover)<37)g.globalAlpha=.44;
    paint(g,p,s.now,s.sun.night);
    if(!found(s,p)&&!s.threat&&d<112){
      const x=R(17+sin(s.now*1.3)*5),y=R(-31+cos(s.now*1.9)*4);
      for(let i=-3;i<=3;i++){g.fillStyle=i?'#ffdc75':'#fff7c6';g.fillRect(x-Math.max(0,1-abs(i)),y+i,abs(i)>1?1:3,1)}
      g.fillStyle='#fff5c8';g.fillRect(x-3,y,7,1);
    }
    g.restore();
  }
  function field(g,s,{cut,word,key}){
    const p=near(s);
    if(!p||s.tracking||s.hover||s.near||s.returning)return;
    const x=min(853,max(107,(p.x-s.cam.x)*2)),sy=(p.y-s.cam.y)*2;
    const y=sy>205?sy-133:sy+47;
    cut(x-91,y-15,182,30,'#2c1e16ed',4);
    if(!s.pointer.touch)key(x-83,y+1,'E');
    word(p.name,s.pointer.touch?x:x+10,y,16,found(s,p)?'#c3dda2':'#ffe392');
  }
  function spread(g,s,b,d){
    const {text,lines,button,action,rule,green,dull,ink,red}=d;
    const c=s.frontier,p=list[b.page%8],o=Districts.areas[p.id],seen=found(s,p),accessible=Districts.open(s,p.id);
    const flip=()=>{b.page=(b.page+1)%8;MarshAudio.play('page')};
    text('숲의 기억',515,68,20,green);
    text('발견  '+c.places.length+' / 8',800,68,16,dull,'right');rule(516,91,345);
    text(o.name,688,120,19,green,'center');
    text(seen?p.name:accessible?'이름 없는 풍경':'미개척',688,150,22,ink,'center');
    if(seen){
      g.save();g.translate(688,276);g.scale(1.91,1.91);paint(g,p,b.time,s.sun.night);g.restore();
    }else{
      text('?',688,226,46,dull,'center');
    }
    rule(516,300,345);
    lines(seen?p.note:accessible?o.village+'에서 '+Quests.bearing(o,p)+'으로 길을 떠나 보세요. '+p.riddle+'. 가까이에서 E로 살펴보세요.':'이전 권역의 핵심 의뢰를 마치면 마을에서 풍경에 관한 이야기를 들을 수 있습니다.',519,324,337,16,22);
    text(c.places.length===8?'모든 풍경 기록 완료  ·  장비 개량권 2장':seen?'지도에 남겼습니다.  ·  목재 1개 획득':'발견하면 지도에 기록하고 목재를 얻습니다.',688,402,16,green,'center',338);
    button(518,427,56,39,'‹',()=>{b.page=(b.page+7)%8});
    button(583,427,211,39,(p.id+1)+' / 8   다음 풍경',flip,true);
    button(803,427,56,39,'›',flip);action(flip);
  }
  window.Discoveries={list,near,read,draw,paint,append,field,found,spread};
})();
