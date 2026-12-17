// A two-part field observation. Moving the binoculars affects what the
// hunter learns. The right forefoot is left behind as a distinct print.
(() => {
  'use strict';
  const {min,max,abs,sin,cos,round:R,floor:F,PI,hypot}=Math;
  const {draw,oval}=StoryArt;
  const {backdrop,ease,stamp,layer,pine,radiance}=StoryVista;
  const clamp=(x,l,h)=>max(l,min(x,h));
  const lake=m=>m.film!=='falls';
  const reference=m=>m.film==='lakeA'?'북쪽 물자리':m.film==='lakeB'?'동쪽 물자리':'구름 폭포';
  const mint='#bce6bb',light='#ffe6ac',gold='#ffc26c';
  const ink='#15201e',pool='#588682',deep='#304d46',snow='#f0f6d8';
  function scenery(g,falls,t,east){
    const p=draw(g),id=east?2:3;
    backdrop(g,id,t,{sx:east?162:314,sy:66});
    stamp('watch'+falls+east,g,b=>{
      const p=draw(b),rng=Ecology.random(east?37:873);
      if(falls){
        for(let j=0;j<5;j++){
          for(let k=0;k<22;k++){
            const x=(j%2?24*k-9:k*26-26)+R(rng()*16-8),y=R(20+j*21+rng()*14),w=R(24+rng()*32);
            const shade=['#54635a','#606856','#716d50','#485848'][F(rng()*4)];
            oval(p,x+R(w/2),y+17,R(w/2)+4,21,'#3a5147');
            for(let i=0;i<31;i++){
              const v=R(4*sin(i*.39+x)+4*rng()+max(0,9-i));
              p(x+v,y+i,w-v,1,i<3?'#8d895d':shade);
              p(x+v+2,y+i,3,1,'#71755a');
              if(i%8===5)p(x+v+7,y+i,6+R(rng()*15),1,'#36493d');
            }
            for(let z=0;z<7;z++){
              const u=R(x+rng()*w*.78),v=R(y+rng()*9);
              oval(p,u,v,z+2,3,z%2?'#7a8648':'#5f723f');
              p(u,v-3,4,2,'#a0a356');p(u+1,v+2,2,2+F(rng()*11),'#62743d');
            }
          }
        }
        for(let j=0;j<32;j++)pine(b,rng()*480,42+rng()*12,20+rng()*47,'#344e3f',rng,'#688149');
        p(0,137,480,28,pool);
        for(let i=0;i<84;i++)p(rng()*480,139+rng()*25,4+F(rng()*22),1,i%2?'#bcd6c1':'#80a693');
      }else{
        for(let j=0;j<40;j++){
          const x=j%2?408+rng()*90:rng()*82;
          pine(b,x,135,52+rng()*92,'#354c41',rng,'#777f50');
        }
      }
    });
    if(falls){
      const streams=[[83,11,34],[99,40,30],[142,8,37],[306,8,26],[319,54,24],[376,15,33],[409,5,29]];
      for(const [x,w,y]of streams){
        for(let j=0;j<w;j++){
          const c=sin(j*1.15+x)>.1?'#c2e1d8':sin(j*2.31)>.2?'#8eaea7':'#eef3da';
          p(x+j,y+(j%4),1,143-y,c);
          for(let k=0;k<3;k++){
            const v=(k*41+t*(39+j%4*6)+sin(j*.52)*8)%(128-y);
            p(x+j,y+v,1,6+k*4,k%2?'#d8eee9':'#fbfff0a3');
          }
        }
        for(let i=0;i<19;i++){
          const u=R(x+w*.5+cos(i*1.76+t*1.5)*(w*.5+8)),h=R(139+cos(i*2.95+t*2.6)*6);
          oval(p,u,h,6+i%5,4+i%3,i%3?'#d7ebe4a5':'#f5ffed90');
        }
      }
      g.save();g.globalAlpha=.48;
      for(let j=0;j<6;j++)radiance(g,61+j*69+sin(t*.66+j)*17,143+sin(t+j)*8,64,'#f2ffebc0','#f4fff000');
      g.restore();
    }
    stamp('spit'+falls+east,g,b=>{
      const p=draw(b),rng=Ecology.random(917);
      for(let x=0;x<480;x++){
        const y=R(158+sin(x*.031)*7+sin(x*.12)-abs(x-238)*.22+rng()*3);
        p(x,y,1,192-y,'#79804e');
        p(x,y+8,1,186-y,'#968449');
        p(x,179+rng()*4,1,11,'#b49565');p(x,190+rng()*5,1,5,'#614938');
      }
      for(let i=0;i<420;i++){
        const x=rng()*480,y=rng()*27+165;
        p(x,y,R(1+rng()*10),1,['#c3ae6b','#84683d','#d1b680','#686438'][i%4]);
      }
      for(let j=0;j<50;j++){
        const x=j%2?rng()*112:375+rng()*103,y=R(156+rng()*39);
        const w=R(5+rng()*15),h=R(w*(.41+rng()*.8));
        oval(p,R(x),y,w,h,'#444b3a');oval(p,R(x),y-2,w-1,h-1,'#727246');p(x-w*.7,y-h,R(w*1.1),3,'#c3af60');
        for(let k=0;k<7;k++){
          const u=x+rng()*20,v=y-rng()*21;
          p(u,v,2,18,deep);p(u-2,v,5,4,k%2?'#e6b834':'#96a049');p(u,v,2,2,'#ffe379');
        }
      }
      p(0,198,480,72,deep);
    });
    for(let j=0;j<13;j++){
      const x=(j*57+t*4)%470;
      p(x,198+j*3,13+j%5,1,j%2?'#92b7a0':'#587b6c');
    }
    for(let i=0;i<32;i++){
      const x=(i*41+t*(i%6+2))%480,y=110+sin(t+i*4)*(18+i*.8);
      p(x,y,1+i%2,1,i%2?'#ffe89e':'#fff5bc');
    }
  }
  function veil(g,t){
    const p=draw(g);
    for(let j=0;j<23;j++){
      const x=j%2?j*5:482-4*j,y=230+(j*93)%40;
      for(let k=0;k<64+j%7*8;k++)p(x+sin(j+t*.8)*k*.16,y-k,2,2,k<58?'#2f4533':'#5d642e');
    }
    const rim=g.createRadialGradient(240,134,80,240,134,198);
    rim.addColorStop(0,'#10141200');rim.addColorStop(1,'#020709dd');p(0,0,480,270,rim);
    g.save();g.beginPath();g.rect(0,0,480,270);
    g.moveTo(240,41);g.arc(168,134,118,-.914,.914,true);g.arc(312,134,118,2.228,-2.228,true);
    g.closePath();g.fillStyle='#0c1010';g.fill('evenodd');g.strokeStyle='#3c463b';g.lineWidth=2;g.stroke();g.restore();
  }
  function start(s,t,m){
    const moon=(!lake(m)||(m.film==='lakeA'?0:1)===t.q.lake);
    Object.assign(m,{moon,step:0,x:240,y:135,focus:0,follow:false,age:0,seen:false});
    MarshAudio.play(lake(m)?'leaves':'wake');
  }
  function target(m){
    if(m.step===1)return {x:222,y:175};
    return {x:301-90*ease(m.age,0,3.6),y:125+(m.age>7&&m.age%12<10?17:0)};
  }
  function tick(s,t,m,dt){
    m.age+=dt;
    if(m.step>=2)return;
    const a=target(m);
    if(m.follow){
      m.x+=(a.x-m.x)*(1-Math.exp(-dt*4));m.y+=(a.y-m.y)*(1-Math.exp(-dt*4));
    }
    const near=hypot(a.x-m.x,a.y-m.y)<(m.step?24:43);
    const can=m.step?m.age>2.7:m.age>2.1;
    m.focus=clamp(m.focus+dt*(near&&can?.55:-.42),0,1);
    if(m.focus===1){
      m.step++;m.age=0;m.focus=0;m.follow=false;MarshAudio.play('identify');
      if(m.step===2)MarshAudio.play('page');
    }
  }
  function key(s,t,m,code){
    if(code==='Escape'){t.close();return}
    if(['KeyE','Enter','Space'].includes(code)){
      if(m.step===2)StoryFilm.finish(s,t,m);
      else m.follow=true;
      return;
    }
    m.follow=false;
    if(['KeyA','ArrowLeft'].includes(code))m.x-=22;
    if(['KeyD','ArrowRight'].includes(code))m.x+=22;
    if(['KeyW','ArrowUp'].includes(code))m.y-=19;
    if(['KeyS','ArrowDown'].includes(code))m.y+=19;
    m.x=clamp(m.x,83,404);m.y=clamp(m.y,72,202);
  }
  function move(s,t,m,x,y){
    if(y<96||y>426||m.step===2)return;
    m.follow=false;m.x=clamp(x*.5,65,410);m.y=clamp(y*.5,63,206);
  }
  function press(s,t,m,x,y,b){
    if(b?.i===5){t.close();return}
    if(b||m.step===2)key(s,t,m,'KeyE');
    else move(s,t,m,x,y);
  }
  function render(g,s,t,m,d){
    const b=StoryFilm.canvas,tm=m.time,p=draw(b);
    scenery(b,!lake(m),tm,m.film==='lakeB');
    const a=target(m);
    if(m.step>=1){
      b.save();b.translate(222,175);b.scale(1.34,1.11);
      StoryArt.paw(b,m.moon?'moon':'plain','#5e3d2a');b.restore();
      for(let j=0;j<4;j++)p(238+sin(tm+j)*3,178+j,1,1,'#ead690');
    }
    const x=m.step===0?a.x+39:211-(m.step===1?ease(m.age,0,4.7):1)*268+39;
    const y=172;
    if(m.step<2){
      const scale=2.72;
      const state=m.step?'walk':m.age<3.6?'walk':m.age<7.1?'idle':m.age%12<10?'drink':'idle';
      oval(p,R(x),y+1,52,6,'#35221f6c');
      b.save();b.translate(R(x),y);b.scale(-scale,scale);MoonCat.paint(b,state,tm,0,!m.moon);b.restore();
      if(!m.step&&state==='drink'){
        for(let k=0;k<3;k++){
          const w=R(((tm*12+k*9)%22)+5);
          p(x-54-w/2,y+7+k*3,w,1,'#f4d487');
        }
      }
    }
    veil(b,tm);
    if(m.step<2){
      const c=m.focus>0?'#c7f5b9':'#ffe7a2',r=m.step?17:27;
      for(let i=0;i<44;i++){
        const angle=i*PI/22-PI*.5;
        if(i%11<4)continue;
        const x=m.x+r*cos(angle),y=m.y+r*sin(angle);
        p(x-1,y-1,3,3,'#273329ab');p(x,y,1,1,c);
      }
      p(m.x-1,m.y,3,1,c);p(m.x,m.y-1,1,3,c);
      for(let j=0;j<50;j++)p(m.x-25+j,m.y+r+5,1,2,j/50<m.focus?'#c0e2a8':'#2f3027aa');
    }
    g.drawImage(b.canvas,0,0,960,540);
    d.word(reference(m)+'  ·  쌍안경',26,33,18,gold,'left');
    StoryFilm.button(g,d,m,803,15,132,32,s.pointer.touch?'접기':'Esc  접기',5);
    if(m.step===2){
      d.cut(231,135,498,268,'#241d16f5',6);d.rect(237,135,486,1,'#cda25e');
      d.word(reference(m)+'의 탁본',480,170,21,light,'center',2,'journal');
      d.cut(275,201,159,121,'#e5c48d',5);g.save();g.translate(354,262);g.scale(4,4);
      StoryArt.comparison(g,t,'pair',m.moon?t.q.lake:1-t.q.lake,tm);g.restore();
      d.word(m.moon?'반달처럼 패인 귀':'온전한 두 귀',462,230,17,light,'left',2,'journal');
      d.word(m.moon?'어깨의 흰 흉터 두 줄':'흉터가 없는 어깨',462,263,17,light,'left',2,'journal');
      d.word(m.moon?'오른쪽 앞발 세 발가락':'오른쪽 앞발 네 발가락',462,296,17,mint,'left',2,'journal');
      StoryFilm.button(g,d,m,350,343,260,40,(s.pointer.touch?'':'E  ')+(m.replay?'돌아가기':'수첩에 그리기'),1);
    }else{
      const what=m.step?'오른쪽 앞발이 남긴 자국':'범의 귀와 어깨';
      d.cut(163,430,634,78,'#111812db',4);
      d.word((m.step+1)+' / 2    '+what+(m.step?'을':'를')+' 가까이에서 관찰하세요.',480,453,18,light);
      StoryFilm.button(g,d,m,298,470,364,30,s.pointer.touch?'대상을 누르거나 여기를 눌러 따라보기':'마우스로 따라보기    ·    E  초점 맞추기',0);
    }
  }
  window.StoryWatch={start,tick,key,move,press,render,leave(){}};
})();
