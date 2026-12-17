// The shelter is an interactive room, not an inventory checklist. Doyun's
// possessions may be examined in any order, with the last page kept folded.
(() => {
  'use strict';
  const {min,max,sin,abs,cos,round:R,floor:F,PI,hypot}=Math;
  const {draw,oval}=StoryArt;
  const {layer,stamp,ease,pine,radiance,fire}=StoryVista;
  const names=Storyline.keepsakes;
  const ink='#291d21',dark='#4c2f29',wood='#805036',maple='#bb7645',bark='#623924',gold='#ffcb71',
    sheet='#ecd49c',ice='#f7f4dd',cloud='#c8d4ce',blue='#929faf',cold='#64758a',warm='#ffefbd';
  const objects=[
    [74,83,88,176,'사진'],[125,126,149,180,'양철잔'],[224,86,219,169,'엽총'],[318,117,301,182,'지도'],[404,150,378,194,'일지']
  ];
  const pages=[
    ['사진 뒷면에 그날의 날짜가 적혀 있다. 두 사람 모두 어깨 너머 눈송이를 보고 웃고 있다.','“사진에선 범을 보고도 웃는 것 같겠지?”'],
    ['나란히 쌓인 두 잔. 손잡이가 찌그러진 건 늘 내 몫이었다. 하나를 꺼내 옆에 놓았다.','“내일 커피는 내가 살게. 대신 잔은 네가 씻어.”'],
    ['총몸에 새긴 두 마리의 새. 얼어붙은 노리쇠에 기름을 먹이고 묵은 녹을 닦아 낸다.','무겁지만 멀리 닿는다. 숨을 참으면 흔들림이 더 빨리 잦아든다.'],
    ['단풍령의 숯가마로 이어지는 선. 돌아오는 길에는 화살표가 반대쪽으로 그어져 있다.','“발자국이 사라지면 네가 온 길을 봐.”'],
    ['내가 가만히 서면 놈도 멈췄다. 몇 걸음을 옮기면 뒤에서 다시 낙엽이 울렸다.','네가 내게 그랬지. 급할수록 한 호흡 더 기다리자고. 돌아가면 꼭 그 얘기를 해야겠다.']
  ];
  function outside(g,s,a){
    const p=draw(g),t=s.now;
    g.save();g.translate(a.x,a.y);
    if(s.hero.y<a.y-7&&Ecology.dist(a,s.hero)<54)g.globalAlpha=.41;
    oval(p,2,-1,56,9,'#41425268');
    p(-39,-40,79,39,ink);
    for(let j=0;j<7;j++){
      const y=-39+j*5;
      p(-41,y,82,4,j%2?wood:'#734933');p(-40,y,80,1,'#99603c');
      for(const x of [-39,37]){p(x,y,4,4,bark);p(x,y,3,2,maple)}
    }
    p(19,-63,10,29,ink);p(20,-62,7,29,'#655354');p(17,-65,14,4,cloud);p(18,-65,11,2,ice);
    for(let j=0;j<13;j++){
      const k=(t*.44+j*.079)%1;
      g.save();g.globalAlpha=(1-k)*.54;
      oval(p,R(24+17*k+3*sin(t*2+k*11)),R(-64-27*k),R(2+5*k),R(2+k*3),'#fcf5de');g.restore();
    }
    for(let j=0;j<26;j++){
      const w=R(j*1.45),y=-64+j;
      p(-21-R(w*.77),y,w+39,1,ink);
      p(-20-R(w*.77),y+1,w+38,1,cold);
      p(-20+R(w*.94),y,43,1,j>21?blue:j>15?cloud:ice);
      p(-19-R(w*.77),y+2,R(w*1.74),1,bark);p(-19-R(w*.77),y,6,1,ice);
      p(-19+R(w*.94),y,5,1,'#fffbea');
      if(j>8&&j%5===4)p(-20+R(w*.94),y+1,4,1,cloud);
    }
    p(-49,-39,103,5,ink);p(-49,-41,102,4,ice);
    for(let i=0;i<13;i++)p(-46+i*8,-39,2,2+i*7%6,cloud);
    p(-28,-29,16,26,dark);p(-26,-28,12,23,wood);
    p(-25,-27,1,21,maple);p(-17,-16,2,2,gold);
    for(const x of [-4,20]){
      p(x-2,-30,17,16,dark);p(x,-28,13,11,'#e98e3d');p(x,-28,13,6,'#ffcc73');
      p(x+6,-29,2,12,wood);p(x,-24,13,1,bark);p(x-2,-18,17,2,ice);
      radiance(g,x+6,-23,21,'#ffb64252','#ffb64200');
    }
    for(let j=0;j<3;j++){p(-37-j,-6+j*3,31+j*2,3,dark);p(-37-j,-6+j*3,31+j*2,2,j?blue:cloud)}
    for(let j=0;j<9;j++)oval(p,4+j*5,-3+R(sin(j)*2),5,3,j%2?cloud:ice);
    g.restore();
  }
  function air(g,s){
    if(s.tutorial||s.arriving||s.tale.modal||Land.region(s.hero.x,s.hero.y)!=='snow'||s.journey.mounted||s.lens)return;
    const p=draw(g),h=s.hero,t=s.now,dir=h.face||1,fast=h.running?2:1;
    g.save();
    for(let j=0;j<9;j++){
      const v=(t*fast+j*.072)%2.44;
      if(v>1.26||h.up&&j%2)continue;
      g.globalAlpha=.37*(1-v/1.26);
      const x=h.x+dir*(5+v*7)+sin(j*11)*v*3,y=h.y-(h.sneak?14:19)-v*(4+j%5);
      oval(p,R(x),R(y),R(1+2*v),R(1+1.4*v),'#fffef1');
    }
    g.restore();
  }
  function rifle(g,x,y,scale=1){
    g.save();g.translate(R(x),R(y));g.scale(scale,scale);
    const p=draw(g);
    p(-30,-2,62,4,'#211c20');p(4,-1,28,1,'#a5a796');p(30,-3,2,2,dark);
    p(-31,-2,4,11,ink);p(-29,1,10,7,dark);p(-28,1,13,5,wood);
    p(-25,0,22,3,maple);p(-16,3,3,3,ink);p(-13,4,6,1,ink);p(-8,2,2,3,ink);
    p(-8,-2,10,4,'#6a635c');p(-8,-2,10,1,'#bca989');p(2,2,15,2,wood);p(4,2,13,1,maple);
    p(-10,-6,20,3,ink);p(-7,-5,16,1,'#94948c');p(-11,-7,4,5,ink);p(8,-7,4,5,ink);
    for(const u of [-24,-18]){p(u-1,2,2,1,sheet);p(u+1,3,1,1,sheet);p(u+2,2,1,1,sheet)}
    p(-10,-7,1,2,gold);p(-4,-1,2,2,gold);p(9,-6,1,3,gold);g.restore();
  }
  function wall(g){
    const rng=Ecology.random(1982),p=draw(g);
    p(0,0,480,270,'#1c191e');
    for(let k=0;k<13;k++){
      const y=k*11;p(0,y,480,10,k%2?dark:'#5b3528');p(0,y,480,1,wood);
      for(let j=0;j<40;j++)p(rng()*470,y+1+rng()*7,F(rng()*42)+2,1,j%2?'#d28c4639':'#200e1445');
    }
    for(let k=0;k<13;k++){
      const y=143+k*11;
      p(0,y,480,10,k%2?'#593827':'#643c29');p(0,y,480,1,wood);
      for(let j=0;j<64;j++)p(rng()*480,y+1+rng()*7,F(rng()*32)+4,1,j%3?'#db985728':'#1a0b1345');
      for(let j=0;j<4;j++)p(150*j+R(rng()*80),y,1,11,ink);
    }
    for(const x of [8,93,168,279,351,462]){
      p(x-3,0,16,151,ink);p(x,0,11,147,bark);p(x+2,0,2,145,wood);
      for(let i=0;i<50;i++)p(x+rng()*9,rng()*140,1,R(2+rng()*18),i%2?'#2d151c77':'#bd7e3838');
      for(let i=0;i<4;i++){p(x+1,34*i+13,8,4,ink);p(x+3,34*i+14,3,1,'#93624b')}
    }
    // Woven rug and window looking out onto the snowy valley.
    for(let j=0;j<59;j++){
      const x=R(157-j*.58);p(x,162+j,479-x*2,1,j%21===3?'#a4663c':'#6b2d23');
      if(j%6===0)for(let k=0;k<23;k++)p(x+5+k*10,162+j,4,1,'#d59758');
    }
    for(let k=0;k<10;k++){
      const w=R(20-abs(5-k)*2);p(240-w,186+k,w*2,1,k%2?'#b77940':'#cf9752');
    }
    p(104,42,59,63,ink);
    for(let j=0;j<53;j++){p(108,46+j,51,1,j<26?'#516783':j<41?'#8796aa':'#9facb1')}
    for(let i=0;i<9;i++)pine(g,108+rng()*47,96,11+rng()*33,'#34404f',rng,'#94a2a8');
    p(100,99,65,4,'#b27844');p(104,103,58,3,ink);
    // A brass frame, mug shelf, gun pegs and fireplace.
    p(52,61,41,37,ink);p(53,62,39,33,maple);p(56,65,33,27,sheet);
    p(58,67,29,23,'#849384');p(58,77,29,13,'#444c3b');
    g.save();g.translate(66,88);g.scale(.6,.6);StoryFilm.player(g,0,0,2,{down:true,unarmed:true});Doyun.draw(g,18,0,2,{face:-1});g.restore();
    p(32,126,124,6,ink);p(33,126,121,3,maple);
    for(const x of [38,141]){p(x,132,8,27,ink);p(x,131,5,26,wood)}
    p(37,133,114,13,bark);
    for(let j=0;j<4;j++){p(43+27*j,135,26,10,wood);p(53+j*27,139,4,2,gold)}
    p(185,80,79,11,ink);p(185,81,79,6,wood);
    for(const x of [199,243])p(x,78,4,18,dark);
    rifle(g,225,84,1.24);
    p(188,105,80,43,'#422924');p(185,100,86,6,ink);p(185,101,86,3,maple);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=189+i*20,y=107+j*10;
      p(x,y,18,9,j%2?'#695448':'#695144');p(x+1,y,12,1,'#977256');
    }
    p(204,117,48,32,ink);p(202,144,51,7,dark);
    // Topographic sketch, folded quilt and diary.
    p(297,73,46,58,ink);p(298,72,44,57,'#d8ae6d');
    sketch(g,319,99,.48);
    for(let j=0;j<4;j++)p(j%2?339:300,j<2?75:126,2,2,ink);
    p(356,121,109,53,ink);p(357,124,105,35,'#5a4e3c');p(359,129,99,22,'#536456');
    for(let j=0;j<7;j++)p(360+j*14,128,3,24,'#778059');
    p(355,154,109,8,wood);p(355,154,109,2,maple);p(355,164,7,15,dark);p(456,160,8,19,bark);
    p(428,122,29,11,'#ac905b');p(430,121,24,9,sheet);
    g.save();g.translate(403,147);g.scale(1.15,.67);StoryArt.icon(g,'book');g.restore();
    for(let j=0;j<12;j++){p(43+j*5,114+j%3,4,10,j%3?wood:maple);p(44+j*5,118+j%3,3,1,sheet)}
    p(0,23,480,10,ink);p(0,27,480,3,bark);
  }
  function sketch(g,x,y,scale){
    g.save();g.translate(x,y);g.scale(scale,scale);
    const p=draw(g);
    for(let j=0;j<9;j++)for(let k=0;k<8;k++){
      const x=R(-31+j*8),y=R(-32+k*9+5*sin(j*.9+k*.7));
      p(x,y,3,1,'#b58a54');p(x+2,y-1,3,1,'#ba8853');
    }
    for(let j=0;j<87;j++){
      p(14*sin(j*.095+1)+6*cos(j*.19),j-39,3,1,'#69837a');
      if(j%8<5)p(22*sin(j*.089)-10,43-j,3,2,'#9b422d');
    }
    p(-28,-34,16,3,dark);p(-20,-41,3,16,dark);g.restore();
  }
  function room(g,s,t,m){
    const p=draw(g),time=m.time;
    stamp('wood',g,wall);
    for(let j=0;j<40;j++){
      const x=110+(j*12.9+sin(time+j)*3+4)%44,y=47+(j*4.41+time*12)%50;
      p(x,y,j%6?1:2,1,ice);
    }
    p(131,44,4,56,ink);p(106,71,54,3,ink);
    p(134,44,1,55,wood);p(107,73,54,1,wood);
    StoryFilm.mug(g,118,126,0,false);StoryFilm.mug(g,t.q.room.includes(1)?128:118,t.q.room.includes(1)?126:119,1,false);
    fire(g,228,146,time,.61);
    radiance(g,228,124,144,'#ff871839','#e37d2900');
    for(const x of [41,373]){
      p(x,18,1,60,ink);p(x-6,70,14,19,ink);p(x-5,73,12,14,maple);
      p(x-3,72,8,13,gold);p(x-2,75,6,9,warm);p(x,73,1,12,wood);
      radiance(g,x,80,52+sin(time*2)*3,'#ffb0306e','#ffba4400');
    }
    for(let i=0;i<32;i++){
      const x=50+i*83%377+cos(time+i)*4,y=66+(i*9+time*2)%90;
      p(x,y,1,1,'#ffd17e70');
    }
    const hero=m.hero;
    oval(p,R(hero.x),R(hero.y),19,4,'#1a121698');
    g.save();g.translate(R(hero.x),R(hero.y));g.scale(1.45,1.45);
    StoryFilm.player(g,0,0,time,{unarmed:true,face:hero.face,moving:m.walking,up:!m.walking,stride:hero.stride});g.restore();
  }
  function illustration(g,m){
    const p=draw(g);
    p(0,0,480,270,'#100e14a6');
    const i=m.index,k=m.age;
    if(i===0){
      p(82,66,143,135,dark);p(83,62,143,135,sheet);p(88,67,133,115,'#819aa6');
      const rng=Ecology.random(1982);
      g.save();g.beginPath();g.rect(88,67,133,115);g.clip();
      for(let j=0;j<9;j++)pine(g,85+rng()*144,154,35+rng()*75,'#37554d',rng,'#98ae9f');
      p(88,148,133,34,cloud);
      g.translate(125,173);g.scale(2.33,2.33);
      StoryFilm.player(g,0,0,2,{unarmed:true,face:1,down:true});Doyun.draw(g,24,-2,2,{face:-1,point:true});
      g.restore();
      for(let i=0;i<125;i++)p(89+R(rng()*129),69+R(rng()*110),i%2?1:2,1,'#ffebc595');
      p(88,67,133,115,'#e0a04f38');p(132,58,46,11,'#bc8548af');
    }else if(i===2){
      p(64,109,174,43,'#44352f');p(66,111,170,38,'#654737');rifle(g,151,130,2.6);
      const x=R(92+100*(.5-.5*cos(min(2.5,k)*PI*1.6)));
      if(k<2.5){
        p(x-14,117,28,20,'#9a7158');p(x-10,119,18,13,cloud);p(x-8,120,13,6,ice);
        p(x-10,103,18,19,bark);p(x-10,109,8,11,wood);
      }else{
        const v=R(min(130,(k-2.5)*67));
        if(v<123){p(91+v,119,1,11,ice);p(87+v,124,9,1,ice)}
      }
    }else if(i===3){
      p(92,62,118,137,bark);p(95,59,118,137,sheet);sketch(g,155,125,1.44);
      p(153,60,3,133,'#b77c4a80');p(95,123,118,3,'#b77c4a42');
    }else if(i===1){
      p(90,158,128,8,wood);p(90,157,128,1,maple);
      g.save();g.translate(118,156);g.scale(5.2,5.2);StoryFilm.mug(g,0,0,0,false);StoryFilm.mug(g,10,0,0,false);g.restore();
    }else{
      g.save();g.translate(150,128);g.scale(4.7,4.7);StoryArt.icon(g,'book');g.restore();
      p(195,87,10,82,maple);p(195,87,2,82,sheet);p(195,87,11,4,gold);
    }
  }
  function start(s,t,m){
    m.index=m.replay?0:max(0,objects.findIndex((o,i)=>!t.q.room.includes(i)));
    m.hero={x:242,y:214,face:1,stride:0};m.age=0;m.visited=m.replay?[]:t.q.room;
    MarshAudio.play('doorOpen');
  }
  function inspect(s,t,m,i){
    if(m.detail||m.memory)return;
    if(i===4&&m.visited.length<4){m.lock=2.6;m.index=i;return}
    m.lock=0;m.index=i;m.walking=true;m.age=0;
  }
  function next(s,t,m){
    if(m.detail){
      if(m.index===2&&m.age<2.5){m.age=2.51;return}
      const i=m.index;
      if(!m.visited.includes(i))m.visited.push(i);
      if(!m.replay){
        if(!t.q.relics.includes(names[i]))t.q.relics.push(names[i]);
        s.saveRequested=true;
      }
      m.detail=false;m.age=0;MarshAudio.play('page');
      if(i===4){m.memory=true;return}
      m.index=max(0,objects.findIndex((o,i)=>!m.visited.includes(i)));
    }else if(m.memory)StoryFilm.finish(s,t,m);
    else inspect(s,t,m,m.index);
  }
  function tick(s,t,m,dt){
    m.age+=dt;m.lock=max(0,(m.lock||0)-dt);
    if(m.memory){
      if(m.age-dt<1.3&&m.age>=1.3)MarshAudio.play('whistleup',.29);
      if(m.age-dt<4.2&&m.age>=4.2)MarshAudio.play('memory');
      if(m.age>=8.8)StoryFilm.finish(s,t,m);
      return;
    }
    if(!m.walking)return;
    const [,,x,y]=objects[m.index],h=m.hero,dx=x-h.x,dy=y-h.y,len=hypot(dx,dy)||.001;
    const step=min(len,dt*137);
    h.face=dx>0?1:-1;h.stride+=step*.12;h.x+=step*dx/len;h.y+=step*dy/len;
    if(F(h.stride/PI)!==F((h.stride-step*.12)/PI))MarshAudio.play('step',(h.x-240)/260);
    if(step>=len){
      m.walking=false;m.detail=true;m.age=0;
      MarshAudio.play(m.index===2?'wrap':'page');
    }
  }
  function key(s,t,m,code){
    if(code==='Escape'){if(m.detail)m.detail=false;else t.close();return}
    if(m.walking)return;
    if(['Enter','KeyE','Space'].includes(code)){next(s,t,m);return}
    if(m.detail||m.memory)return;
    if(['ArrowLeft','KeyA','KeyW','ArrowUp'].includes(code))m.index=(m.index+4)%5;
    if(['ArrowRight','KeyD','KeyS','ArrowDown'].includes(code))m.index=(m.index+1)%5;
    if(/^Digit[1-5]$/.test(code))inspect(s,t,m,+code[5]-1);
  }
  function move(){}
  function press(s,t,m,x,y,b){
    if(b?.i===9){key(s,t,m,'Escape');return}
    if(m.walking)return;
    if(m.detail||m.memory||b?.i===8)next(s,t,m);
    else if(b)inspect(s,t,m,b.i);
  }
  function render(g,s,t,m,d){
    const b=StoryFilm.canvas,btn=(x,y,w,h,str,i)=>StoryFilm.button(g,d,m,x,y,w,h,str,i);
    if(m.memory){
      StoryFilm.campsite(b,7.6+m.age*.06,{close:.45,night:.36});
      g.drawImage(b.canvas,0,0,960,540);d.rect(0,0,960,540,'#fcd28925');
      d.rect(0,0,960,31,'#1c1312');d.rect(0,505,960,35,'#1c1312');
      const row=m.age<4?[0,4,'도윤','한 호흡만 더 기다려. 발소리가 한 번 더 들릴 거야.']:[4,8.6,'나','그날 저녁, 넌 내 뒤의 소리를 먼저 들었구나.'];
      StoryFilm.caption(g,d,row,m.age);btn(788,10,143,30,'기억 접기  ›',8);return;
    }
    room(b,s,t,m);
    if(m.detail)illustration(b,m);
    g.drawImage(b.canvas,0,0,960,540);
    if(m.detail){
      d.cut(484,118,363,286,'#281d18f7',5);d.rect(491,118,349,1,'#d6a065');
      d.word(names[m.index],509,155,22,gold,'left',2,'journal');
      let y=199;
      const pagesHere=pages[m.index];
      for(let i=0;i<pagesHere.length;i++){
        for(const r of MenuArt.wrap(g,pagesHere[i],312,16,'journal')){
          d.word(r,509,y,16,i?sheet:warm,'left',2,'journal');y+=21;
        }
        y+=15;
      }
      const title=m.index===2&&m.age<2.5?'엽총 손질 중':m.index===4?'기억 떠올리기':'수첩에 담기';
      btn(510,345,311,36,(s.pointer.touch?'':'E   ')+(m.replay?'다시 보기 마침':title)+'  ›',8);
      if(m.index===2)d.rect(512,383,309*min(1,m.age/2.5),2,gold);
    }else{
      d.cut(19,17,283,44,'#1c1413dd',4);
      d.word('도윤의 산막',37,39,21,gold,'left');
      d.word('기억  '+m.visited.length+' / 5',280,39,16,sheet,'right');
      for(let i=0;i<objects.length;i++){
        const [x,y,,,name]=objects[i];
        const w=i===1?76:67;
        const on=m.index===i||m.hot===i;
        m.buttons.push({x:x*2-w*.64,y:y*2-92,w:w*1.28,h:119,i});
        const c=m.visited.includes(i)?'#90c297':on?gold:sheet;
        d.cut(x*2-w/2,y*2-85,w,26,on?'#f7c670':'#2a1b15dc',3);
        d.word((m.visited.includes(i)?'✓ ':'')+name,2*x,2*y-72,15,on?ink:c,'center',0);
        const h=R(2*sin(m.time*4));
        for(let j=0;j<5;j++)d.rect(2*x-5+j,2*y-50+j+h,11-j*2,2,c);
      }
      const info=m.lock?'다른 네 가지 기억을 살피면 일지를 펼칠 수 있습니다.':
        m.walking?'가까이 다가가는 중…':s.pointer.touch?'산막에 남은 물건을 눌러 보세요.':'←  →   살펴볼 물건 선택        E   다가가서 보기';
      d.cut(193,462,574,45,'#1e1512e8',4);d.word(info,480,485,17,warm);
    }
    btn(811,19,129,34,s.pointer.touch?'닫기':m.detail?'Esc  내려놓기':'Esc  나가기',9);
  }
  window.SnowCabin={start,move,press,key,tick,render,outside,air,rifle,leave(){MarshAudio.play('doorClose')}};
})();
