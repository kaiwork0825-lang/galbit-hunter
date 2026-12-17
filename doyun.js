// The dark teal coat, vermilion scarf and two-note whistle belong to Doyun.
(() => {
  'use strict';
  const {sin,abs,round:R,max,min,hypot}=Math;
  const sheet=document.getElementById('doyunSheet');
  const clamp=u=>min(1,max(0,u));
  function draw(g,x,y,t,opt={}){
    if(!sheet.naturalWidth)return;
    const {face=1,moving=false,dir=2,kneel=0,point=0,call=0,rise=0,sit=false,stride=t*8}=opt;
    // Row order follows art/hunter/doyun.mjs. Loops wrap, while a gesture
    // can be scrubbed backwards to put the hand or knee back at rest.
    let row=dir,cycle=t/3,pose=null;
    if(rise>0&&rise<1){row=22;pose=rise}
    else if(call){row=21;pose=call}
    else if(sit)row=20;
    else if(moving){row=5+dir;cycle=stride/(2*Math.PI)}
    else if(kneel){row=15+dir;pose=kneel}
    else if(point){row=10+dir;pose=point}
    const frame=pose===null?Math.floor((cycle-Math.floor(cycle))*16):R(clamp(pose)*15);
    g.save();g.translate(R(x),R(y));g.scale(face,1);
    g.drawImage(sheet,frame*80,row*80,80,80,-20,-34,40,40);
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
      const back=u<.29;
      const stride=(back?-20-x:31+x)*.245+hop*2;
      draw(g,x,y,t,{face:back?-1:1,moving:u<1,stride,dir:u<.42?1:2});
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
    const b=t.buddy??={x:215,y:496,face:1,dir:2,kneel:0,point:0,moving:false,stride:0,part:-1,time:0};
    if(part!==b.part){
      b.part=part;b.time=4.6;
      if(part===1||part===7)MarshAudio.play('whistledown',-.18);
    }else b.time=max(0,b.time-dt);
    const d=hypot(h.x-b.x,h.y-b.y);
    if(d>48)b.moving=true;
    if(d<29)b.moving=false;
    const path=Land.route(b,h),dx=path.x-b.x,dy=path.y-b.y,len=hypot(dx,dy)||1;
    if(b.moving){
      const step=min(len,dt*(d>89?104:58));
      b.x+=dx*step/len;b.y+=dy*step/len;b.stride+=step*.245;
    }
    const reading=s.reading||s.work||s.meals.cook||s.meals.action;
    b.kneel=b.moving?0:clamp(b.kneel+dt*(reading?3.2:-3.8));
    b.point=b.kneel||b.moving?0:clamp(min((4.6-b.time)*3.5,(b.time-3.15)*3.5));
    // Point towards the actual next clue. While walking, face the next
    // waypoint around the water, then turn to the hunter when stopped.
    const look=b.moving?path:(b.point||b.kneel)&&Tutorial.goal(s)||h;
    const vx=look.x-b.x,vy=look.y-b.y;
    if(abs(vx)>2)b.face=vx<0?-1:1;
    if(abs(vx)+abs(vy)>2)b.dir=R(Math.atan2(abs(vx),vy)*4/Math.PI);
  }
  function append(s,actors){
    const b=s.tutorial?.buddy;
    if(!s.arriving&&b&&!s.meals.modal&&!s.work&&!s.lens)actors.push({...b,companion:true});
  }
  function prompt(g,s,{word,cut,rect}){
    const a=s.tutorial?.memory||s.tutorial?.buddy;
    if(!a||s.lens||s.meals.modal||s.work||a.time<=0||s.reading)return;
    if(s.tutorial.first){
      if(s.meals.action||s.tracking&&s.trace)return;
      const line='“'+memories[a.part]+'”';
      const w=R(MenuArt.width(g,line,17,'journal'))+36,x=R(480-w/2);
      g.save();g.globalAlpha=min(1,a.time*2,(4.6-a.time)*3);
      if(a.part<2)g.translate(0,28);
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
