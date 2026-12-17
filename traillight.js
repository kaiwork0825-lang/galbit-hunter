// Draw on the finished scene, before the vignette and HUD. Lifting a
// second actor patch through translucent night fog would double its edge.
(() => {
  'use strict';
  const {sin,cos,round:R,min,max,PI,abs}=Math;
  const {dist}=Ecology;
  const smooth=x=>{const t=min(1,max(0,x));return t*t*(3-2*t)};
  let falloff;
  function vignette(g,amount){
    if(!falloff){
      falloff=document.createElement('canvas');
      falloff.width=960;falloff.height=540;
      const layer=falloff.getContext('2d');
      layer.scale(480,270);
      const h=layer.createRadialGradient(1,1,.19,1,1,1.34);
      for(const [r,c] of [[0,'#0c141900'],[.24,'#11182117'],[.5,'#11151f52'],[.71,'#0c101a9c'],[1,'#080916e3']])h.addColorStop(r,c);
      layer.fillStyle=h;layer.fillRect(0,0,2,2);
    }
    g.save();g.globalAlpha=smooth(amount);g.drawImage(falloff,0,0,1920,1080);g.restore();
  }
  function glow(g,x,y,r,k){
    const h=g.createRadialGradient(x,y,1,x,y,r);
    h.addColorStop(0,'#ffaba0');h.addColorStop(.29,'#ff3b39ef');
    h.addColorStop(.52,'#ff163988');h.addColorStop(.76,'#f908252f');h.addColorStop(1,'#e6072000');
    g.globalAlpha=k*.10;g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2);
  }
  // A crushed tuft lies with the animal's stride. Draw along its bearing,
  // leaving space between the blades and a break in a snapped twig.
  function brush(g,b,t,bright){
    const pixel=(u,v,size,hue,dy=0)=>{
      g.fillStyle=hue;
      g.fillRect(R((b.dx*u-b.dy*v-size/2)*2)*.5,R((b.dy*u+b.dx*v-size/2)*2)*.5+dy,size,size);
    };
    const light=bright?'#ffd399':'#ff9975',red=bright?'#ff6445':'#d9442c';
    if(b.type==='grass'){
      for(let pass=0;pass<2;pass++)for(let j=-3;j<=3;j++){
        const n=9+R(2*cos(j*5+b.x)),base=sin(j*7)*2-5;
        const angle=.8*sin(j*3+t*2.3)+j*.7;
        for(let i=0;i<n;i++){
          const f=i/(n-1),u=base+i,v=j*1.6+angle*f*f;
          const c=i===n-1?light:f<.3?'#a3a046':j%2===0?red:'#e3b548';
          pixel(u,v,pass?1:1.7,pass?c:'#573421',pass?0:.5);
        }
      }
    }else{
      const segments=[[-6,3,-1,0],[-4,2,-3,5],[.5,1,6,-2],[3,0,4,-4],[4,-4,6,-5]];
      for(let pass=0;pass<2;pass++)for(const [u,v,x,y] of segments){
        const length=max(abs(x-u),abs(y-v));
        for(let j=0;j<=length;j++){
          const f=j/length;
          pixel(u+(x-u)*f,v+(y-v)*f,pass?1.25:2.5,pass?red:'#50271b');
        }
      }
      pixel(-1,0,1.5,light);pixel(.5,1,1.5,light);
      pixel(6,-5,2,'#92562c');pixel(7,-5,1.5,'#efd060');
    }
  }
  function stamp(g,b,t,k,bright,index=0){
    if(k<=.01)return;
    const side=index?index%2?-3:3:0,x=R(b.x-b.dy*side),y=R(b.y+b.dx*side);
    g.save();
    glow(g,x,y,bright?17:14,k*(.86+.11*sin(t*4)));
    if(b.type==='print'){
      g.globalAlpha=k;
      // Alternate the toe angle slightly while keeping the travel heading.
      const toe=side*.046;
      const mark={kind:b.kind,x,y,dx:b.dx-toe*b.dy,dy:b.dy+toe*b.dx};
      Footprints.draw(g,mark,index%2?22:24,bright?Footprints.warm:Footprints.red,.5);
    }else if(b.type==='grass'||b.type==='branch'){
      g.translate(x,y);g.globalAlpha=k;
      brush(g,b,t,bright);
    }else{
      g.translate(x,y);g.globalAlpha=k;
      g.scale(1.5,1.5);
      Trails.ink(g,{...b,x:0,y:0},bright?'#ff9874':'#ec564c','#651c29',true);
    }
    g.restore();
  }
  function circle(g,x,y,progress){
    g.save();
    for(let pass=0;pass<2;pass++){
      const width=pass?2:3;
      for(let i=0;i<46;i++){
        const th=2*PI*i/46-PI*.5;
        g.fillStyle=!pass?'#4f1820eb':i/46<=progress?'#ffe5c9':'#db3941';
        g.fillRect(R(x+14*cos(th))-1,R(y+12*sin(th))-1,width,width);
      }
    }
    g.restore();
  }
  function stir(g,b,age){
    const k=sin(PI*min(1,age/1.54));
    if(k<=0)return;
    g.save();g.translate(b.x,b.y);
    if(b.wet){
      for(let i=0;i<48;i++){
        const angle=i*PI/24,r=age*14+4;
        g.globalAlpha=k*.83;g.fillStyle='#fffce0';
        if(i%5<4)g.fillRect(R(cos(angle)*r),R(sin(angle)*r*.41),2,1);
      }
    }else{
      for(let j=-5;j<=5;j++){
        const swing=sin(age*15+j*.7)*3*k;
        for(let i=0;i<8+R(3*sin(j*4));i++){
          g.globalAlpha=k;g.fillStyle=i<3?'#4c4d2f':i<7?'#92954a':'#e7c25d';
          g.fillRect(j*3+R(i*.21*swing),-i+R(sin(j*9)*3),2,1);
        }
        g.globalAlpha=k;g.fillStyle=j%2?'#fff7c9':'#edbb60';
        g.fillRect(R(j*4+swing),R(-age*(j%3+14)-7+2*sin(j)),2,1);
      }
    }
    g.restore();
  }
  function paint(g,s){
    if(!TrailGuide.free(s))return;
    const v=s.trailGuide,t=s.now;
    g.save();g.scale(4,4);g.translate(-s.cam.x,-s.cam.y);
    if(s.tale.guided)StoryField.highlight(g,s,s.tale);
    if(v){
      const b=v.clue||v.flight;
      if(b&&s.reading?.b!==b){
        const d=dist(s.hero,b),alpha=smooth((TrailGuide.range+28*s.observation+8-d)/16);
        stamp(g,b,t,alpha,true);
      }
      if(v.wave){
        const wave=v.wave,brush=wave.style==='brush';
        wave.marks.forEach((p,i)=>{
          const age=t-wave.start-i*(brush?.35:.26);
          // Let the hunter pass in front of the trail on the ground.
          const gap=Math.hypot((p.x-s.hero.x)/11,(p.y-s.hero.y+11)/17);
          const k=smooth((age+.03)/.2)*smooth((2.56-age)/1.12)*smooth((gap-.38)/.8);
          if(k<=0)return;
          const type=brush&&i?(i%2?'grass':'branch'):i?'print':p.type;
          if(brush&&i&&p.wet){stir(g,p,age);return}
          stamp(g,{...p,type},t,k*(age<.58?1:.83),age<.58,brush?0:i);
        });
      }
      if(v.echo)stir(g,v.echo,t-v.echo.at);
      if(v.done&&!v.wave&&v.tier!=='quiet'&&dist(s.hero,v.done.spot)>11)
        stamp(g,v.done.spot,t,smooth((.85-t+v.done.at)/.85),true);
    }
    if(s.reading){
      const {b,progress}=s.reading;
      stamp(g,b,t,1,true);circle(g,b.x,b.y,progress);
    }
    g.restore();
  }
  function label(g,s,{word,cut}){
    const v=s.trailGuide;
    if(!v||!TrailGuide.free(s)||s.threat||s.near||s.tale.near()||s.hover||s.reading)return;
    let spot=v.clue||v.flight,alpha=1,caption;
    if(spot&&dist(s.hero,spot)<76){
      alpha=smooth((76-dist(s.hero,spot))/16);
      caption=TrailGuide.title(s,spot);
    }else if(v.done?.final&&s.now-v.done.at<1.55&&dist(s.hero,v.done.spot)<65&&!s.tutorial){
      spot=v.done.spot;alpha=smooth((1.55-s.now+v.done.at)/.45);
      caption=v.job&&Requests.ready(s,v.job)?'채취 완료':v.tier==='quiet'?'이 근처에 있다.':'흔적 확인';
    }else if(v.echo&&!s.tracking){
      spot=v.echo;caption=spot.text;alpha=smooth((2.1-s.now+spot.at)/.52);
    }else return;
    const w=R(MenuArt.width(g,caption,15))+22,px=(spot.x-s.cam.x)*2,py=(spot.y-s.cam.y)*2;
    const x=R(min(944-w/2,max(16+w/2,px)));
    const hx=(s.hero.x-s.cam.x)*2,hy=(s.hero.y-s.cam.y)*2,base=py<155?py+43:py-69;
    const overlap=smooth((w/2+48-abs(x-hx))/24)*smooth((hy+50-base)/30);
    const y=R(base+min(0,hy-84-base)*overlap);
    g.save();g.globalAlpha*=alpha;
    cut(R(x-w/2)-1,y-14,w+2,29,'#cd765e',4);
    cut(R(x-w/2),y-13,w,27,'#2b1a19f5',3);
    g.fillStyle='#2b1a19';
    for(let i=0;i<5;i++)g.fillRect(R(px)+i-5,y+(py<155?-14-i:13+i),11-i*2,1);
    word(caption,x,y+1,15,'#fff0ce','center',0);
    g.restore();
  }
  window.TrailLight={paint,label,vignette,stamp,circle,glow};
})();
