// The dark teal coat, vermilion scarf and two-note whistle belong to Doyun.
(() => {
  'use strict';
  const {sin,abs,round:R,max,min,hypot}=Math;
  function draw(g,x,y,t,opt={}){
    const p=StoryArt.draw(g);
    const {face=1,moving=false,up=false,kneel=false,call=false,sit=false,stride=t*8,point=false}=opt;
    const k='#292231',deep='#22333b',shadow='#354744',teal='#39635b',leaf='#65907a',sun='#aeb585',
      scarf='#bd3a24',hot='#f9602b',wood='#874227',fur='#bf7346',skin='#f1b873',cream='#f7dd99';
    const step=moving?R(sin(stride)*3):0,bob=moving?-R(abs(step)*.42):sin(t*2)>.4?0:1;
    g.save();g.translate(R(x),R(y));g.scale(face,1);
    if(kneel||sit){
      p(-7,-5,14,5,k);p(-6,-7,12,5,wood);p(-6,-3,5,1,shadow);p(5,-5,4,4,deep);
    }else for(const j of [-1,1]){
      const dx=j*4-2+j*step,dy=step*j>0?-1:0;
      p(j*3-2,-8+bob,5,4,wood);p(dx,-6+dy,5,5,j===-1?'#533636':'#855237');
      p(dx,-3+dy,5,3,k);p(dx+1,-2+dy,5,2,k);p(dx+1,-3+dy,3,1,fur);
    }
    g.translate(0,bob+(kneel||sit?5:0));
    p(-7,-17,14,11,k);p(-6,-17,12,10,teal);p(-7,-16,15,4,leaf);p(-7,-16,14,1,sun);
    p(-4,-12,9,6,teal);p(4,-12,2,6,shadow);p(-6,-7,11,1,deep);p(-2,-11,1,4,leaf);
    p(-7,-8,14,1,wood);p(1,-8,2,2,cream);
    const arm=point?5:call?3:0;
    if(arm){
      p(5,-14,4,4,teal);p(6,-11-arm,3+arm,3,leaf);
      p(5+arm,-13-arm,4,3,skin);if(point)p(11,-18,4,1,cream);
    }else{
      p(5-step,-13,4,5,teal);p(5-step,-9,4,3,wood);p(5-step,-9,3,1,fur);
    }
    p(-8+step,-14,4,7,teal);p(-8+step,-11,1,3,leaf);p(-8+step,-8,4,3,wood);
    p(-6,-18,12,3,scarf);p(-4,-17,10,1,hot);
    const fly=R(sin(t*3.8)*1.2);
    p(-10,-17,6,2,scarf);p(-12,-16+fly,4,2,hot);
    p(-5,-24,10,6,k);p(-6,-23,12,4,wood);
    if(!up){
      p(-2,-24,8,6,skin);p(0,-20,6,2,fur);p(1,-19,4,2,wood);p(0,-20,4,1,cream);
      p(5,-21,2,2,skin);p(0,-23,1,2,k);p(4,-23,1,2,k);p(-4,-22,2,2,skin);
      p(-4,-23,1,1,cream);
      // Field glasses and worn brass strap.
      p(-3,-14,1,5,fur);p(3,-14,1,5,fur);
      for(let j=0;j<2;j++){p(-2+j*4,-12,3,4,k);p(-2+j*4,-12,2,1,sun)}
    }
    p(-6,-26,12,3,deep);p(-5,-29,10,4,teal);p(-3,-30,6,1,shadow);
    p(-3,-29,7,2,leaf);p(-6,-26,12,2,leaf);p(-5,-26,9,1,sun);p(3,-26,2,2,cream);
    if(call){p(5,-19,5,1,cream);p(7,-19,3,3,fur);p(7,-17,3,4,leaf)}
    if(up){
      p(-6,-16,12,10,k);p(-5,-15,10,8,'#79422d');p(-5,-14,10,4,'#ae6740');
      p(-4,-14,8,1,'#d5985a');p(-2,-12,4,3,wood);p(-1,-12,2,2,cream);
    }
    g.restore();
  }
  const lines=[
    '잠깐. 저기 풀잎이 눕는 거 보여?',
    '발자국 끝을 봐. 물 쪽으로 갔어.',
    '기다려. 저 녀석이 먼저 멈출 거야.',
    '어깨에 힘 빼고, 천천히.',
    '난 주변을 살필게. 서두르지 마.',
    '모닥불 피우는 건 자네 몫이야.',
    '두고 먹을 건 배낭에 넣어 둬.',
    '흐르는 물이 있네. 수통도 채우자.',
    '오늘 저녁은 근사하겠는데.'
  ];
  // On the return to the marsh the hunter is alone. These are remembered
  // lessons. Doyun only follows the player in the separate practice flashback.
  const memories=[
    '풀잎이 누운 자리를 봐. 발자국이 있을 거야.',
    '발굽 끝이 향한 쪽으로 따라가 봐.',
    '네가 먼저 멈추면 녀석도 걸음을 멈춰.',
    '어깨에 힘 빼고, 천천히.',
    '가죽은 서두르면 상해. 칼을 눕혀 봐.',
    '노래의 마지막 음이 들리면 고기를 꺼내.',
    '두고 먹을 건 배낭에 넣어 둬.',
    '흐르는 물을 만나면 수통도 채워 둬.',
    '목이 마르기 전에 한 모금씩 마셔.'
  ];
  function arrival(g,t){
    const u=min(1,max(0,(t-2.52)/1.62)),hop=min(1,max(0,(t-2.24)/.43));
    const x=-20-22*sin(u*2.4)+72*u*u,y=-3+hop*10-5*sin(hop*3.14)+11*u;
    if(t<2.24){g.save();g.beginPath();g.rect(-27,-29,15,10);g.clip();draw(g,-20,-3,t);g.restore()}
    else{
      if(hop>.55)StoryArt.oval(StoryArt.draw(g),R(x),R(y),9,2,'#221c1766');
      draw(g,x,y,t,{face:u<.36?-1:1,moving:u<1,stride:t*10,up:false});
    }
  }
  function tick(s,dt){
    const t=s.tutorial,part=Tutorial.stage(s),h=s.hero;
    if(t.first){
      const a=t.memory??={part:-1,time:0};
      if(part!==a.part){a.part=part;a.time=4.6}
      else a.time=max(0,a.time-dt);
      return;
    }
    const b=t.buddy??={x:215,y:496,face:1,up:true,moving:false,stride:0,part:-1,time:0};
    if(part!==b.part){
      b.part=part;b.time=4.6;
      if(part===1||part===7)MarshAudio.play('whistledown',-.18);
    }else b.time=max(0,b.time-dt);
    const d=hypot(h.x-b.x,h.y-b.y);
    if(d>48)b.moving=true;
    if(d<29)b.moving=false;
    const path=Land.route(b,h),dx=path.x-b.x,dy=path.y-b.y,len=hypot(dx,dy)||1;
    b.face=dx<0?-1:1;b.up=b.moving&&dy< -23;
    if(b.moving){
      const step=min(len,dt*(d>89?104:58));
      b.x+=dx*step/len;b.y+=dy*step/len;b.stride+=step*.155;
    }
    b.kneel=!b.moving&&!!(s.reading||s.work||s.meals.cook||s.meals.action);
    b.point=!b.kneel&&b.time>3.5&&!b.moving;
  }
  function append(s,actors){
    const b=s.tutorial?.buddy;
    if(!s.arriving&&b&&!s.meals.modal&&!s.work&&!s.lens)actors.push({...b,companion:true});
  }
  function prompt(g,s,{word,cut,rect}){
    const a=s.tutorial?.memory||s.tutorial?.buddy;
    if(!a||s.lens||s.meals.modal||s.work||a.time<=0||s.tracking&&s.reading)return;
    if(s.tutorial.first){
      if(s.meals.action||s.tracking&&s.trace)return;
      const line='“'+memories[a.part]+'”';
      const w=R(MenuArt.width(g,line,17,'journal'))+36,x=R(480-w/2);
      g.save();g.globalAlpha=min(1,a.time*2,(4.6-a.time)*3);
      cut(x,413,w,58,'#17151be0',4);
      word('도윤이 하던 말',480,428,14,'#bde2bc','center',1,'journal');
      word(line,480,453,17,'#fff0c9','center',1,'journal');
      g.restore();return;
    }
    const line=lines[a.part],mx=(a.x-s.cam.x)*2,my=(a.y-s.cam.y)*2;
    const w=R(MenuArt.width(g,line,15))+67,x=max(12,min(946-w,mx-w*.5));
    const hero=(s.hero.y-s.cam.y)*2;
    const y=max(my,hero)<461?max(156,max(my,hero)+23):min(my,hero)-119;
    if(y>380&&x<268)return;
    g.save();g.globalAlpha=min(1,a.time*2);
    cut(x,y,w,32,'#142725ef',4);rect(x+5,y,w-10,1,'#91bb8a');
    word('도윤',x+12,y+16,15,'#aee1af','left');word(line,x+54,y+16,15,'#fff1c4','left');
    g.restore();
  }
  window.Doyun={draw,tick,prompt,append,arrival};
})();
