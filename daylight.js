// Sun path, sky ribbon, projected shadows and night lighting.
(() => {
  'use strict';
  const {sin,cos,PI,abs,min,max,round:R,floor}=Math;
  function ramp(x,lo,hi){
    const k=min(1,max(0,(x-lo)/(hi-lo)));
    return k*k*(3-2*k);
  }
  const mix=(a,b,p)=>a.map((v,i)=>R(v+(b[i]-v)*p));
  const rgb=(a)=>'rgb('+a.join(',')+')';
  function path(t){
    const p=min(1,.148+t*.94);
    const height=sin(PI*p),side=cos(PI*p);
    return {height,side,p,amber:ramp(t,.48,.8)*(1-ramp(t,.83,.99)),night:ramp(t,.81,1),
      dx:side*(.89-.4*height),dy:.16+.21*(1-height),strength:(1-ramp(t,.825,.948))};
  }
  // Render at the same low pixel density as the grass and trees.
  const ribbon=Object.assign(document.createElement('canvas'),{width:96,height:24});
  const h=ribbon.getContext('2d');
  function sky(ctx,s,left=396,top=20,width=168,height=36){
    const {p,amber,night}=s.sun;
    const t=s.now;
    const box=(x,y,w,H,color)=>{h.fillStyle=color;h.fillRect(R(x),R(y),w,H)};
    const tone=(day,sunset,dark)=>mix(mix(day,sunset,amber),dark,night);
    const high=tone([96,162,180],[170,93,97],[27,32,66]);
    const low=tone([255,223,148],[255,170,68],[91,95,146]);
    for(let j=0;j<24;j+=2)box(0,j,96,2,rgb(mix(high,low,min(1,j/18))));
    if(night>.25){
      h.globalAlpha=night;
      for(let i=0;i<15;i++)box((i*37)%96,(i*11)%13,1,1,i%3?'#fff4cf':'#9cbef1');
      h.globalAlpha=1;
    }
    const cloud=rgb(tone([240,231,194],[251,163,103],[79,78,116]));
    for(let i=0;i<3;i++){
      const xx=(16+i*37+t*.85)%116-10,yy=[9,6,10][i];
      box(xx,yy,16,1,cloud);box(xx+3,yy-1,9,1,cloud);box(xx+6,yy-2,4,1,cloud);
    }
    function disk(x,y,r,color){
      for(let j=-r;j<=r;j++){
        const half=R(Math.sqrt((r+.28)**2-j*j));
        box(x-half,y+j,half*2+1,1,color);
      }
    }
    const x=6+p*84,y=19-sin(PI*p)*12.5;
    h.globalAlpha=1-night;
    disk(x,y,8,'#fff5ad4d');disk(x,y,6,'#ffd44d');disk(x,y,5,'#fff2a7');disk(x-1,y-1,3,'#fffddd');
    h.globalAlpha=1;
    if(night>.02){
      h.globalAlpha=night;
      disk(27,14-night*7,5,'#fff2ca');disk(29,12-night*7,4,rgb(high));h.globalAlpha=1;
    }
    const far=rgb(tone([116,134,114],[158,85,67],[49,51,90]));
    const near=rgb(tone([57,81,65],[91,63,52],[28,35,60]));
    const pine=rgb(tone([41,60,46],[56,47,38],[16,24,42]));
    for(let i=0;i<96;i++){
      const q=R(13+sin(i*.25)*2+cos(i*.61)*.85+sin(i*.06)*1.6);
      box(i,q,1,14,far);
      box(i,17+sin(i*.21+2)*2+cos(i*.4),1,12,near);
      box(i,20+sin(i*.15)*1.5,1,9,pine);
    }
    for(const [a,b] of [[0,9],[4,13],[9,7],[13,5],[20,5],[24,7],[74,5],[79,6],[83,8],[89,10],[94,14]]){
      for(let j=0;j<b;j++){
        const r=floor(j*.27);
        box(a-r,21-b+j,1+r*2,1,pine);
      }
    }
    Weather.ribbon(h,s);
    ctx.drawImage(ribbon,left,top,width,height);
  }
  function shade(g,s,objects){
    const sun=s.sun,c=s.cam;
    if(sun.strength<.01)return;
    // One filled path prevents overlapping penumbras from darkening the clearing.
    const trees=new Path2D();
    for(const [x,y,h,w] of [...Marsh.trees,...Land.cache.shadows]){
      if(x<c.x-110||x>c.x+590||y<c.y-85||y>c.y+280)continue;
      const H=min(80,h*.79);
      for(let j=0;j<H;j+=1.6){
        const xx=x+sun.dx*j,yy=y+sun.dy*j;
        const width=max(2,R(w*(1-.34*j/H)));
        trees.rect(R(xx-width/2),R(yy),width,1);
      }
      const xx=x+sun.dx*H,yy=y+sun.dy*H;
      for(let j=-6;j<=6;j++){
        const r=R((11+.1*w+sin(j+x)*2)*Math.sqrt(1-j*j/45));
        trees.rect(R(xx)-r,R(yy)+j,r*2,1);
      }
    }
    g.save();
    g.globalAlpha=.148*sun.strength;g.fillStyle='#2d2c39';g.fill(trees);
    const shadows=new Path2D();
    const jeep=s.arriving?Arrival.park:s.journey.car;
    if(jeep.x>c.x-88&&jeep.x<c.x+555&&jeep.y>c.y-43&&jeep.y<c.y+325)
      Arrival.shadow(shadows,s.intro,sun,s.arriving?null:jeep);
    for(const a of objects){
      if(a.flight||a.x<c.x-35||a.x>c.x+515||a.y<c.y-22||a.y>c.y+295)continue;
      const self=a===s.hero||a===s.conversation?.actor||a.companion||a.village;
      const [w,h]=self?[13,(a===s.hero&&s.work||a.sneak||a.kneel?16:24)]:Wildlife.sizes[a.kind];
      for(let j=0;j<h;j++){
        const weight=self?(j<6?.29:j<16?.44:.3):(j<h*.23?.14:j<h*.63?.41:.15);
        const off=self?0:(j>=h*.63?R(a.face*w*.27):0);
        const r=max(1,R(w*weight));
        shadows.rect(R(a.x+off+sun.dx*j)-r,R(a.y+sun.dy*j),r*2+1,1);
      }
    }
    for(const camp of [s.camp,...s.journey.camps]){
      if(camp.x<c.x-64||camp.x>c.x+545||camp.y<c.y-42||camp.y>c.y+304)continue;
      for(let i=0;i<25;i++){
        const w=R(21-i*.72);
        if(!camp.field||camp.built)shadows.rect(R(camp.x-8+i*sun.dx)-w,R(camp.y+i*sun.dy),2*w,1);
        if(camp.field)shadows.rect(R(camp.x+30+i*sun.dx),R(camp.y+i*sun.dy),i>13?8:3,1);
      }
    }
    g.globalAlpha=.196*sun.strength;g.fill(shadows);g.restore();
  }
  const nightMask=Object.assign(document.createElement('canvas'),{width:480,height:270});
  const dark=nightMask.getContext('2d',{willReadFrequently:true});
  function glow(g,x,y,r,inner,outer){
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,inner);glow.addColorStop(1,outer);
    g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function weather(g,s){
    const {night,side,strength,amber,height}=s.sun,t=s.now;
    const x=s.camp.x-s.cam.x+19,y=s.camp.y-s.cam.y-3;
    const hunter=s.conversation?.actor||s.hero;
    const px=hunter.x-s.cam.x,py=hunter.y-s.cam.y-10;
    const car=s.journey.car;
    const fires=s.journey.camps.filter(c=>c.fire>0&&abs(c.x-s.hero.x)<560&&abs(c.y-s.hero.y)<400);
    function headlights(h,mask){
      if(!car.driving)return;
      // Two separate cones diverge slightly toward the tree line.
      for(const side of [-1,1]){
        h.save();h.translate(px,py);
        h.rotate(Math.atan2(car.hy,car.hx)+side*.13);
        h.scale(1,.75);h.translate(26,side*11);
        const beam=h.createLinearGradient(0,0,130,0);
        beam.addColorStop(0,mask?'#ffffffcc':'#ffd77380');
        beam.addColorStop(.32,mask?'#ffffffa0':'#ffe68b47');
        beam.addColorStop(1,mask?'#ffffff00':'#ffe48900');
        h.fillStyle=beam;h.beginPath();h.moveTo(0,-3);h.lineTo(130,-39);h.lineTo(130,39);h.lineTo(0,3);h.fill();
        glow(h,2,0,13,mask?'white':'#fff395e0','#fff49400');h.restore();
      }
    }
    g.save();
    if(strength>0){
      g.globalAlpha=strength;
      // Sunlight through gaps in the trees slopes the other way by sunset.
      const slope=side*1.07;
      const lighting=g.createLinearGradient(240-side*225,0,240+side*225,270);
      lighting.addColorStop(0,'rgba(255,217,127,'+(.082+amber*.29)+')');
      lighting.addColorStop(.64,'rgba(240,183,86,'+(.015+amber*.08)+')');
      lighting.addColorStop(1,'rgba(71,44,72,'+(.05+amber*.16)+')');
      g.fillStyle=lighting;g.fillRect(0,0,480,270);
      const shafts=g.createLinearGradient(0,0,0,270);
      shafts.addColorStop(0,'rgba(255,235,164,'+(.044+amber*.046)+')');
      shafts.addColorStop(1,'rgba(255,219,110,0)');
      g.fillStyle=shafts;
      for(let i=-4;i<=6;i++){
        const xx=i*133-(s.cam.x-slope*s.cam.y)%133+sin(i*23)*29+12*sin(t*.17+i);
        const w=8+14*(1-height)+sin(37*i)*5;
        for(let offset of [0,w+7]){
          const m=offset?w*.26:w;
          g.beginPath();g.moveTo(xx+offset,0);g.lineTo(xx+offset+m,0);
          g.lineTo(xx+offset+270*slope+1.75*m,270);g.lineTo(xx+offset+270*slope,270);g.fill();
        }
      }
    }
    if(amber>0){
      g.globalAlpha=amber;
      const late=g.createLinearGradient(0,270,470,0);
      late.addColorStop(0,'#582e565c');late.addColorStop(.48,'#bc543d46');late.addColorStop(1,'#ff8b3129');
      g.fillStyle=late;g.fillRect(0,0,480,270);
    }
    const flicker=sin(t*7.8)*2+sin(t*16.3);
    if(night>0){
      dark.globalCompositeOperation='source-over';
      dark.clearRect(0,0,480,270);
      const ink=dark.createLinearGradient(0,270,390,0);
      ink.addColorStop(0,'#111731e2');ink.addColorStop(.6,'#121936da');ink.addColorStop(1,'#2a2950d1');
      dark.fillStyle=ink;dark.fillRect(0,0,480,270);
      dark.globalCompositeOperation='destination-out';
      glow(dark,px,py,79+Gear.rank(s,'lantern')*18+2*sin(t*2),'#ffffffa4','#ffffff00');
      glow(dark,x-8,y,82+flicker,'#fffffff5','#ffffff00');
      const foe=s.threat;
      if(foe?.alive){
        // Reflected lantern light picks up moving fur just outside the pool.
        const strength=foe.pursuit?.stage==='prowl'?'#ffffff62':'#ffffff96';
        glow(dark,foe.x-s.cam.x,foe.y-s.cam.y-11,39,strength,'#ffffff00');
      }
      headlights(dark,true);
      for(const c of fires)glow(dark,c.x+11-s.cam.x,c.y-5-s.cam.y,89+flicker,'#fffffff8','#ffffff00');
      g.globalAlpha=night;g.drawImage(nightMask,0,0);
      g.globalAlpha=night*.64;
      for(let i=0;i<30;i++){
        const u=R(((i*177+17*sin(t*.41+i)-s.cam.x)%960+960)%960);
        const v=R(((i*293+9*cos(t*.73-i)-s.cam.y)%540+540)%540);
        if(u<0||u>480||v<0||v>270||sin(t*2.3+i*47)<-.1)continue;
        glow(g,u,v,5,'#d9f66563','#f7e25b00');g.fillStyle='#fffdba';g.fillRect(u,v,1,1);
      }
    }
    if(amber+night>0){
      g.globalAlpha=min(1,night+amber*.35);
      glow(g,x,y,50+flicker,'#ff9e3982','#ff842300');
      glow(g,x,y-3,15+flicker*.6,'#ffdf5690','#ffad3500');
      headlights(g,false);
      for(const c of fires){
        const u=c.x+19-s.cam.x,v=c.y-4-s.cam.y;
        glow(g,u,v,67+flicker,'#ff952e9d','#ff842300');
        glow(g,u,v-4,19+flicker*.6,'#ffdf56a1','#ffad3500');
      }
    }
    if(s.hurt>0){
      g.globalAlpha=s.hurt*.36;g.strokeStyle='#bd342d';g.lineWidth=9;g.strokeRect(0,0,480,270);
    }
    g.restore();
  }
  window.Daylight={path,sky,shade,weather};
})();
