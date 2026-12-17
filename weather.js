// One slowly moving weather front drives the field, the sky ribbon, the
// first-person view and the soundscape. All drops and puddles are procedural.
(() => {
  'use strict';
  const {min,max,cos,sin,round:R,floor:F,abs,PI}=Math;
  const clamp=x=>min(1,max(0,x));
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const mix=(a,b,k)=>a+(b-a)*k;
  const mod=(x,m)=>x-m*F(x/m);
  const ink=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
  let seed=328743;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const drops=Array.from({length:290},()=>[random()*571,random()*325,random(),random()*11]);
  // Offsets in seconds followed by rain, fog, wind and cloud cover.
  const fronts=[
    [0,0,0,0,0],[23,0,0,.04,.04],[42,0,.05,.74,.27],[59,.13,.13,.48,.67],
    [78,.74,.14,.52,.82],[99,.98,.11,.84,1],[113,.65,.14,.48,.83],
    [135,0,.37,.13,.57],[154,0,.78,0,.37],[176,0,.46,.09,.14],
    [200,0,.11,.3,.04],[227,0,.01,.93,.24],[249,0,0,.42,.12],[282,0,0,0,0]
  ];
  // Layered translucent mist with wind-swept edges, cached once, at field resolution.
  const mist=document.createElement('canvas');
  mist.width=576;mist.height=84;
  const haze=mist.getContext('2d',{willReadFrequently:true});
  const tex=haze.createImageData(576,84);
  for(let x=0;x<576;x++){
    const t=x*PI/288;
    const center=42+sin(t*3)*8+sin(t*7+.4)*4+cos(t*16)*2.5;
    const width=17+7*sin(t*4)+5*sin(t*11+.27)+3*cos(t*21);
    const span=.72+.17*cos(t*3+.9)+.1*sin(t*17);
    for(let j=0;j<84;j++){
      const f=1-smooth(abs(j-center)/(width+random()*4));
      const k=(j*576+x)*4;
      tex.data.set([225,225,203,R(151*f*f*span)],k);
    }
  }
  haze.putImageData(tex,0,0);
  const api={gust:0,reset,step,ground,air,ribbon};
  function reset(s){
    api.gust=0;
    s.weather={rain:0,snow:0,wind:0,fog:0,cover:0,wet:0,cloud:0,drift:0,thunder:0,
      name:'맑음',pulse:0,delay:-1,elapsed:0,walk:0,fall:0};
    step(s,0,true);
  }
  function step(s,dt,initial=false){
    const w=s.weather,p=s.hero,t=s.now;
    const time=mod(s.phase+[0,143,47][s.day-1]+s.journey.mornings*58,282);
    const i=max(1,fronts.findIndex(a=>a[0]>=time)),a=fronts[i-1],b=fronts[i];
    const h=smooth((time-a[0])/(b[0]-a[0]));
    const val=n=>mix(a[n],b[n],h);
    const zone=Land.region(p.x,p.y);
    const hill=zone==='snow'?1:smooth((-p.y-1020)/245)*(Districts.index(p.x,p.y)===0?1:.14);
    const dew=zone==='falls'?.35:zone==='lake'?.31:zone==='pine'?.13:0;
    const wave=.78+.15*cos(t*.33-p.x*.001)+.07*sin(t*1.02+p.y*.004);
    const lerp=initial?1:1-Math.exp(-dt*.36);
    const rain=val(1)*(1-hill),snow=zone==='snow'?max(.19,val(1)):val(1)*hill;
    w.rain=mix(w.rain,rain,lerp);w.snow=mix(w.snow,snow,lerp);
    w.fog=mix(w.fog,min(.94,val(2)+dew*(.65+.35*cos(t*.022))),lerp);
    w.wind=mix(w.wind,val(3)*wave,initial?1:1-Math.exp(-dt*1.34));
    w.cover=mix(w.cover,val(4),lerp);
    w.wet=mix(w.wet,w.rain,initial?1:1-Math.exp(-dt*(w.rain>w.wet?.16:.028)));
    w.elapsed+=dt;w.drift+=dt*w.wind*42;
    w.cloud+=dt*(.42+2.46*w.wind);
    s.sun.strength*=1-.72*w.cover;
    const air=s.tale?.guided&&s.tale.q.chapter>=6?Moontrail.wind(s):null;
    w.leafX=(w.leafX||0)+dt*(18+w.wind*80)*(air?.x??1);
    w.leafY=(w.leafY||0)+dt*(18+w.wind*45)*(air?.y??0);
    api.gust=w.wind*(air?.x??1);
    w.walk+=dt*(1-.4*s.focus);
    w.fall+=dt*(1-.62*s.focus);
    w.name=w.snow>.21?'산눈':w.rain>.67?'소나기':w.rain>.12?'가랑비':w.fog>.42?'물안개':w.wind>.48?'강바람':w.cover>.42?'흐림':'맑음';
    // Distant thunder follows a muted illumination of the cloud bank.
    w.pulse=max(0,w.pulse-dt*.88);w.thunder=max(0,w.thunder-dt);
    if(w.rain>.84&&w.thunder<=0&&!initial){
      w.pulse=1;w.thunder=48;w.delay=2.65;
    }
    if(w.delay>0&&(w.delay-=dt)<=0)MarshAudio.play('thunder',-.37);
  }
  function ripple(g,x,y,size,life,blue){
    const w=R(1+size*life),h=R(w*.38);
    const c=blue?'#f8f6d8':'#d7dec9';
    if(life<.24){ink(g,x,y-1,1,2,c);ink(g,x+1,y-2,1,1,c)}
    for(const sign of [-1,1]){
      ink(g,x-w*.5,y+sign*h,w,1,c);
      ink(g,x+w*sign,y-1,1,2,c);
      ink(g,x+w*.8*sign,y,1,1,c);
    }
  }
  function ground(g,s){
    const {rain,wet,snow,fall}=s.weather,c=s.cam;
    if(rain+wet+snow<.018)return;
    g.save();
    for(let i=0;i<104;i++){
      const [x,y,k,v]=drops[i];
      const u=R(c.x-29+mod(x-c.x+29,566)),z=R(c.y-21+mod(y-c.y+21,315));
      if(u<c.x-19||u>c.x+496||z<c.y-6||z>c.y+276)continue;
      if(Crossings.at(u,z)||Terrain.wall(u,z))continue;
      const d=Marsh.shore(u,z),water=d<0;
      const age=mod(fall*(.74+.5*k)+v,1);
      const puddle=!water&&d>5&&k<.23&&wet>.12;
      if(puddle){
        const half=R(7+11*k+6*wet),h=R(2+wet*2);
        g.globalAlpha=wet*.61;
        for(let j=-h;j<=h;j++){
          const width=R(half*Math.sqrt(1-(j/(h+.28))**2)+1.4*sin(v+3*j));
          ink(g,u-width+2*sin(v+j*.6),z+j,width*2,1,j===h?'#c2c38d':j<0?'#566764':'#798983');
        }
        ink(g,u-half*.6,z+1,half*.65,1,'#cfd1bd');ink(g,u+2,z-2,half*.41,1,'#a0ada1');
      }
      if(rain>.04&&age<.61){
        g.globalAlpha=rain*(1-age/.61)*(water||puddle?.9:.65);
        if(water||puddle)ripple(g,u,z,4+k*4,age/.61,water);
        else if(age<.26){
          ink(g,u-1,z-R(3*age),1,1,'#e1e9db');ink(g,u+1,z-R(7*age),1,1,'#e6eee2');
          ink(g,u,z+1,2,1,'#52645c');
        }
      }
      if(snow>.25&&!water){
        g.globalAlpha=snow*.63;
        ink(g,u,z,3+k*4,1,'#edf2e2');ink(g,u+1,z-1,2,1,'#ffffff');
      }
    }
    g.restore();
  }
  function air(g,s,lens=false,detail=null){
    const w=s.weather,t=w.walk,f=w.fall,c=s.cam;
    if(w.cover+w.fog+w.wind+w.rain+w.snow<.01)return;
    const day=1-s.sun.night*.65;
    g.save();
    if(w.cover>.01){
      const grey=g.createLinearGradient(60,0,220,270);
      grey.addColorStop(0,'#577086a6');grey.addColorStop(.52,'#4964767d');grey.addColorStop(1,'#263b53a6');
      g.globalAlpha=w.cover*.68*day;ink(g,0,0,480,270,grey);
      if(w.pulse>.01){
        g.globalAlpha=w.pulse*.12*day;ink(g,0,0,480,270,'#d0e4fa');
      }
    }
    if(w.fog>.012){
      g.globalAlpha=w.fog*.21*day;
      ink(g,0,0,480,270,'#b7c5c5');
      for(let i=0;i<7;i++){
        const x=mod(i*175+t*(5+.79*i)+w.drift*.38-(lens?0:c.x*.33),576);
        const y=lens?s.lens.horizon+(i-3)*13-36+sin(t*.26+i)*6:
          mod(i*51+sin(t*.21+i)*7-c.y*.37,357)-84;
        g.globalAlpha=w.fog*day*(lens?.31:.59)*(.8+.2*sin(i+t*.39));
        g.drawImage(mist,R(x)-576,R(y));g.drawImage(mist,R(x),R(y));
      }
    }
    if(detail){g.globalAlpha=1;g.drawImage(detail,0,0)}
    if(w.rain>.025){
      const count=F(w.rain*(lens?174:265)),x0=lens?0:c.x*.79,y0=lens?0:c.y*.89;
      for(let i=0;i<count;i++){
        const [u,v,z,n]=drops[i];
        const x=R(mod(u+f*(24+z*12)+w.drift*1.51-x0+3*sin(f+n),545)-29);
        const y=R(mod(v+f*(154+156*z)-y0,325)-26);
        if(x<0||x>499||y<-2||y>288)continue;
        const length=R(3+z*(lens?11:6)),slant=R(length*(.06+w.wind*.32));
        g.globalAlpha=(.17+.45*z)*min(1,w.rain*3)*(lens?.69:1);
        for(let j=0;j<=slant;j++){
          const h=length/(slant+1);
          ink(g,x-j,y-h*j,1,Math.ceil(h),i%3?'#dcebef':'#ecedda');
        }
      }
    }
    if(w.snow>.02){
      const count=F(233*w.snow);
      for(let i=0;i<count;i++){
        const [u,v,z,k]=drops[i];
        const x=R(mod(u+9*sin(f*(1+z)+k)+f*(9+z*6)+w.drift-(lens?0:c.x*.94),548)-24);
        const y=R(mod(v+8*sin(f*.69+k)+f*(15+z*24)-(lens?0:c.y*.94),325)-22);
        const size=z<.72?1:z<.95?2:3;
        g.globalAlpha=(.53+z*.4)*min(1,w.snow*3);
        ink(g,x,y,size,size,'#f9fff6');if(size>1)ink(g,x+1,y+1,size,1,'#cedfe6');
      }
    }
    if(w.wind>.21){
      const leaves=F(41*min(1,1.3*w.wind)*(1-w.snow));
      for(let i=0;i<leaves;i++){
        const [u,v,z,k]=drops[i+92];
        const x=mod(u+(w.leafX??t*18)*(.87+z*.27)-(lens?0:c.x*.9),563)-50;
        const y=mod(v+10*sin(k+2*t)+t*4+(w.leafY||0)*(.87+z*.27)-(lens?0:c.y*.92),304)-17;
        const tilt=R(2*sin(t*(3+z)+k)),face=cos(t*7+k);
        g.globalAlpha=.82*min(1,(w.wind-.21)*3)*(.58+z*.42);
        ink(g,x-2,y+tilt,3,1,'#5b4d29');
        ink(g,x,y,3,face>0?2:1,i%2?'#c77227':'#978b39');
        ink(g,x+1,y-tilt*.5,2,1,face>.2?'#f2b945':'#c39d46');
      }
    }
    g.restore();
  }
  function ribbon(h,s){
    const w=s.weather;
    if(!w)return;
    h.save();
    h.globalAlpha=.55*w.cover;ink(h,0,0,96,24,'#495e77');
    if(w.cover>.05){
      h.globalAlpha=w.cover*.85;
      for(let i=0;i<4;i++){
        const x=mod(i*31+w.cloud*1.2,129)-32,y=5+2*sin(3*i);
        ink(h,x,y,30,3,'#626e77');ink(h,x+3,y-2,23,3,'#80909c');
        ink(h,x+8,y-4,15,3,'#94a2a8');ink(h,x+14,y-5,7,1,'#b9c3bd');
      }
    }
    if(w.fog>.05){
      h.globalAlpha=w.fog*.43;
      for(let i=0;i<4;i++)ink(h,mod(i*21+w.cloud,135)-40,10+i*3,63,2,'#ede8cd');
    }
    if(w.snow+w.rain>.09){
      h.globalAlpha=(w.snow+w.rain)*.78;
      for(let i=0;i<28;i++){
        const x=mod(i*31+w.drift*.18,96),y=mod(i*7+w.fall*(w.snow>.33?6:27),15);
        ink(h,x,y+6,1,w.snow>.3?1:2,'#dcecf0');
      }
    }
    h.restore();
  }
  window.Weather=api;
})();
