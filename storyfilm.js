// Pixel-scale scenes draw at the field's 480x270 resolution. Captions and
// controls are composited at the same resolution as the notebook.
(() => {
  'use strict';
  const {sin,cos,max,min,round:R}=Math;
  const {draw,oval}=StoryArt;
  const {layer,stamp,ease,backdrop,clearing,radiance,fire,chair,thicket}=StoryVista;
  const canvas=layer(),light='#fff0c2',gold='#ffc276',mint='#bdeec4';
  const stage=layer(960,540);
  let staged=false;
  // Preserve the original grid for the scenery. Both companions and the
  // additive firelight use the finer grid over the same opaque backdrop.
  function composite(){
    const m=canvas.getTransform();
    stage.resetTransform();
    if(!staged)stage.clearRect(0,0,960,540);
    stage.drawImage(canvas.canvas,0,0,960,540);
    canvas.save();canvas.resetTransform();canvas.clearRect(0,0,480,270);canvas.restore();
    stage.scale(2,2);stage.transform(m.a,m.b,m.c,m.d,m.e,m.f);
    staged=true;
    return stage;
  }
  function present(g){
    if(staged)g.drawImage(stage.canvas,0,0);
    g.drawImage(canvas.canvas,0,0,960,540);
    staged=false;
  }
  const play=(name,pan=0)=>MarshAudio.play(name,pan);
  const script=[
    [.7,3.89,'도윤','커피가 식겠어. 오늘도 두 잔이야.'],
    [4.1,7.4,'도윤','숲에서 서로 놓치면, 언제처럼 두 번.'],
    [10.1,13.3,'나','먼저 부는 쪽이 내일 아침 커피 사기다.'],
    [15.1,17.92,'도윤','잠깐. 저 소리… 우리 발소리랑 겹치잖아.'],
    [18.05,19.85,'도윤','뒤로 물러서!'],
    [21.5,24.3,'나','도윤아.'],
    [25.2,29.45,'','그날 밤, 나는 혼자 돌아왔다.']
  ];
  function player(g,x,y,t,opt={}){
    if(g===canvas&&!staged)g=composite();
    const h={x,y,face:1,cast:0,moving:false,stride:t*8,...opt};
    if(opt.kneel)Hunter.inspect(g,h,t,opt.kneel);
    else Hunter.draw(g,h,t);
  }
  function mug(g,x,y,t,warm){
    const p=draw(g);
    p(x-2,y-6,5,5,'#392734');p(x-1,y-5,4,3,'#aa864d');p(x-1,y-5,3,3,'#352939');
    p(x,y-7,7,7,'#9c7152');p(x+1,y-6,5,5,'#d5c494');p(x+2,y-6,2,4,'#fff3c6');p(x,y-7,7,1,'#4b4340');
    if(warm)for(let i=0;i<13;i++){
      p(x+3+sin(i*.4-t*3)*1.7,y-9-i,2,1,i>7?'#fffedb26':'#fff3cc67');
    }
  }
  function campsite(g,t,options={}){
    const {night=0,empty=false,dawn=0,alarm=0,eyes=0,call=false,walk=0,noFire=0,close=0}=options;
    const p=draw(g);
    g.save();
    const zoom=1+close;
    g.translate(240,178);g.scale(zoom,zoom);g.translate(-240,-178);
    backdrop(g,0,t,{sx:213,sy:61});
    if(night>0){g.globalAlpha=night;backdrop(g,1,t,{sx:298,sy:62});g.globalAlpha=1}
    if(dawn>0){g.globalAlpha=dawn;backdrop(g,2,t,{sx:150,sy:82});g.globalAlpha=1}
    stamp('dusk',g,b=>clearing(b));
    if(dawn>0){g.globalAlpha=dawn;stamp('dawn',g,b=>clearing(b,true));g.globalAlpha=1}
    if(night>0)p(0,0,480,270,'rgba(3,5,24,'+(.38*night*(1-dawn))+')');
    if(eyes>0){
      g.save();g.globalAlpha=min(1,eyes*1.6);
      for(const x of [365,376]){
        p(x-1,140,6,4,'#16151d');p(x,141,4,2,'#e99232');p(x+1,141,2,1,'#fff98d');
      }
      g.restore();
      for(let j=0;j<12;j++)p(362+j*2+sin(t*8+j)*2,144+sin(j)*3,1,7,'#2e2a32');
    }
    const fx=246,fy=205;
    for(let i=0;i<2;i++){
      const x=i?295:192;
      chair(g,x,197,i?-1:1);
    }
    const shade=(x,y,w)=>oval(p,x,y,w,3,'#160f1880');
    shade(198,201,18);
    g.save();g.translate(R(199+walk*137),R(197-12*walk));g.scale(1.48,1.48);
    if(!walk){
      player(g,0,0,t,{unarmed:true,seated:true,
        call:call?ease(t,8.77,9.04)-ease(t,9.68,9.95):0});
    }else player(g,0,0,t,{moving:true,stride:t*9});
    g.restore();
    if(!empty){
      const x=R(291+alarm*26),y=R(199-alarm*15);
      shade(x,y,16);
      g.save();g.translate(x,y);g.scale(1.44,1.44);
      const rise=ease(t,15.55,16.55);
      Doyun.draw(g===canvas?composite():g,0,0,t,{
        face:rise<1?-1:1,sit:!rise,rise,dir:3,moving:rise===1&&alarm<1,stride:alarm*5.1,
        call:ease(t,7.17,7.55)-ease(t,8.21,8.66)
      });
      g.restore();
    }else{
      p(296,173,13,4,'#8c3126');p(300,174,6,17,'#ab3f29');p(300,180,4,8,'#d0582c');
      p(299,190,2,4,'#e27b35');p(304,190,2,2,'#e27b35');
    }
    if(night>.1)p(0,0,480,270,'rgba(7,12,33,'+(.28*night*(1-dawn))+')');
    fire(g===canvas?composite():g,fx,fy,t,1-noFire);
    shade(209,211,10);shade(283,211,10);
    mug(g,207,210,t,!noFire);mug(g,282,210,t+.56,!empty);
    for(let j=0;j<27;j++){
      g.globalAlpha=.75*(.5+.47*sin(j*1.63+t*1.1));
      p((j*77+sin(t*.9+j)*9+44)%450,114+j*29%98+cos(t+j)*3,2,1,'#ffed7f');
    }
    g.globalAlpha=1;
    thicket(g,t,dawn>.75);g.restore();
  }
  function prologue(g,m){
    const t=m.time,p=draw(g);
    if(t<20.28){
      campsite(g,t,{night:ease(t,10,15),alarm:ease(t,15.8,18.2),eyes:ease(t,16.4,17.8)*(1-ease(t,19.1,19.37)),
        call:t>8.77&&t<9.95,close:.024*t/10+.37*ease(t,13,19)});
      if(t>=19.71){
        const u=ease(t,19.71,20.28);
        g.save();g.translate(400-u*147,157+R(12*u-16*sin(u*3.14)));g.scale(-1.74,1.74);
        MoonCat.paint(g,'attack',t);g.restore();p(0,0,480,270,'#160d1e66');
      }
    }else if(t<22.1||t>=29.65)p(0,0,480,270,'#100f14');
    else{
      // Only the scarf and an unanswered call remain in the clearing.
      campsite(g,t,{night:1,empty:true,noFire:.65,close:.56});
      p(0,0,480,270,'#0c102148');
    }
    return script.find(([a,b])=>t>=a&&t<b);
  }
  const director=m=>m.film==='cabin'?SnowCabin:m.film==='ending'?Afterword:StoryWatch;
  const cues={
    prologue:[[.28,'kindle'],[2.7,'leaves'],[7.55,'whistleup',.38],[8.95,'whistledown',-.32],[13.43,'rustle',.61],[14.64,'step',.63],[16.76,'growl',.67],[18.22,'snap'],[19.56,'snarl'],[20.18,'wings'],[23.97,'whistledown',-.23],[29.9,'memory']]
  };
  function start(s,t,m){
    if(m.film==='prologue'){
      m.end=34.5;
      if(!m.replay){t.q.pending=m.film;s.saveRequested=true}
    }else director(m).start(s,t,m);
  }
  function finish(s,t,m){
    if(t.modal!==m)return;
    if(m.replay){t.close();return}
    if(m.film==='prologue'){
      t.q.pending=null;
      if(!t.q.memories.includes(m.film))t.q.memories.push(m.film);
      t.close();t.events.returnAlone();return;
    }
    t.advance();
  }
  function key(s,t,m,code){
    if(m.film==='prologue'){
      if(['Enter','Escape','Space','KeyE'].includes(code))finish(s,t,m);
    }else director(m).key(s,t,m,code);
  }
  function move(s,t,m,x,y){if(m.film!=='prologue')director(m).move(s,t,m,x,y)}
  function press(s,t,m,x,y,b){
    if(m.film==='prologue'){if(b)finish(s,t,m);return}
    director(m).press(s,t,m,x,y,b);
  }
  function tick(s,t,m,dt){
    if(m.film!=='prologue'){director(m).tick(s,t,m,dt);return}
    for(const [at,name,pan]of cues.prologue)if(m.time-dt<at&&m.time>=at)play(name,pan);
    if(m.time>=m.end)finish(s,t,m);
  }
  function leave(s,t,m){if(m.film!=='prologue')director(m).leave(s,t,m)}
  function caption(g,d,line,time){
    if(!line)return;
    const [a,b,who,text]=line;
    const col=who==='도윤'?mint:gold;
    const size=MenuArt.fit(g,text,692,20,14,'journal');
    const w=R(MenuArt.width(g,text,size,'journal'))+(who?111:54),x=R(480-w*.5);
    g.save();g.globalAlpha=min(ease(time,a,a+.16),1-ease(time,b-.16,b));
    d.cut(x,449,w,46,'#181318de',4);
    if(who){d.word(who,x+17,472,17,col,'left',2,'journal');d.rect(x+63,462,1,20,'#cca86565')}
    d.word(text,who?x+80:480,472,size,light,who?'left':'center',2,'journal');
    g.restore();
  }
  function button(g,d,m,x,y,w,h,label,i){
    m.buttons.push({x,y,w,h,i});const on=m.hot===i;
    d.cut(x,y,w,h,on?'#d4a863':'#171319a6',4);
    d.word(label,x+w/2,y+h/2,MenuArt.fit(g,label,w-12,15),on?'#2a1c16':'#f5ddb4','center',0);
  }
  function render(g,s,t,m,d){
    if(m.film!=='prologue'){director(m).render(g,s,t,m,d);return}
    const time=m.time;
    const line=prologue(canvas,m);
    present(g);
    d.rect(0,0,960,32,'#100f14');d.rect(0,508,960,32,'#100f14');
    caption(g,d,line,time);
    g.save();g.globalAlpha=max(1-ease(time,0,1.3),ease(time,20.15,20.28)*(1-ease(time,22.13,23.48)),ease(time,28.18,29.57));
    d.rect(0,0,960,540,'#100f14');g.restore();
    if(time>29.65){
      g.save();g.globalAlpha=ease(time,29.72,30.77)*(1-ease(time,33.63,34.48));
      d.word('마지막 발자국',480,242,42,light,'center',2,'journal');
      d.rect(390,283,180,1,'#d59a5f');d.word('몇 달 뒤  ·  황금 습지',480,323,18,gold,'center',2,'journal');g.restore();
    }
    button(g,d,m,801,9,147,30,s.pointer.touch?'건너뛰기':'Esc  건너뛰기',1);
  }
  window.StoryFilm={start,key,move,press,tick,render,leave,finish,caption,button,canvas,present,player,campsite,mug};
})();
