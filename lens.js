// Hunter-height view. Cast the ground onto the local shoreline and project the
// actual residents and vegetation in the direction the player was looking.
(() => {
  'use strict';
  const {sin,cos,abs,sqrt,hypot,max,min,round:R,floor:F,PI}=Math;
  const clamp=(v,l,h)=>min(h,max(l,v));
  const W=480,H=270,FOV=332;
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const backdrop=canvas(W,H),land=backdrop.getContext('2d',{willReadFrequently:true});
  const frame=canvas(W,H),view=frame.getContext('2d',{willReadFrequently:true});
  const clearField=canvas(W,H),detail=clearField.getContext('2d',{willReadFrequently:true});
  const sprite=canvas(64,64),wild=sprite.getContext('2d',{willReadFrequently:true});
  view.imageSmoothingEnabled=land.imageSmoothingEnabled=false;
  function box(g,x,y,w,h,color){
    g.fillStyle=color;g.fillRect(R(x),R(y),R(w),R(h));
  }
  function oval(g,x,y,w,h,c){
    for(let j=-h;j<=h;j++){
      const r=R(w*sqrt(1-(j/(h+.2))**2));
      box(g,x-r,y+j,r*2+1,1,c);
    }
  }
  function project(l,x,y){
    const dx=x-l.x,dy=y-l.y,z=l.dx*dx+l.dy*dy;
    if(z<4||z>(l.glass?470:338))return;
    const k=min(l.limit,l.fov/z),u=240+(-l.dy*dx+l.dx*dy)*l.fov/max(24,z);
    return {z,k,u,y:l.horizon+l.eye*k};
  }
  function build(s,l){
    const g=land,h=l.horizon;
    let seed=20924+(F(l.x)*1381+F(l.y)*23);
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const noise=(x,y)=>sin(x*.11+y*.08)+sin(x*.055-y*.13)+sin(y*.43+x*.67)*.49;
    const region=Land.region(l.x,l.y),maple=region==='maple',pine=region==='pine'||region==='falls'||region==='snow';
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#5897ae');sky.addColorStop(.62,'#ffc877');sky.addColorStop(1,'#fff2c0');
    box(g,0,0,W,H,sky);
    const sx=R(240-s.sun.side*65);
    oval(g,sx,h-56,38,36,'#ffebae40');oval(g,sx,h-56,24,24,'#ffed9880');
    oval(g,sx,h-56,17,17,'#ffedaf');oval(g,sx,h-56,14,14,'#ffface');
    for(let i=0;i<42;i++){
      const x=rand()*W,y=rand()*(h-22),w=12+rand()*30;
      box(g,x,y,w,2,'#fff3c275');box(g,x+w*.18,y-2,w*.5,2,'#ffeaca5e');
    }
    for(let j=0;j<3;j++){
      const c=['#a7a796','#778e80','#536e62'][j];
      for(let x=0;x<W;x++){
        const wave=sin(x*.023+j*2)*7+sin(x*.063+j*12)*3+sin(x*.12+.3*j)*1.6;
        const y=h-38+j*12+wave+rand()*2;
        box(g,x,y,1,h-y+2,c);
        if(j!==0&&rand()<.23){
          const n=R(rand()*(j+1)*4)+4;
          for(let b=0;b<n;b++)box(g,x-F(b*.23),y-n+b+2,1+F(b*.23)*2,1,c);
        }
      }
    }
    for(let j=0;j<160;j++){
      const x=rand()*W,y=h+rand()*4;
      const height=F(rand()*23)+8,base=j<70?'#485e47':pine?'#314d43':'#4b553c';
      if(rand()<.48||pine){
        for(let b=0;b<height;b++){
          const r=F(b*(.13+rand()*.18));
          box(g,x-r,y-height+b,2*r+1,1,base);
        }
      }else{
        const color=maple?'#a86436':'#8b7935';
        oval(g,x,y-height*.4,9,10,base);oval(g,x-2,y-height*.5,7,5,color);
        oval(g,x-4,y-height*.56,5,3,'#eec15968');
      }
    }
    const soil=region==='snow'?['#768497','#a2b2ba','#c2d1d8','#dce5e3','#f5f6e9']:pine?['#626243','#72774a','#8a8852','#a1995c','#bbb36e']:maple?
      ['#795432','#8f6836','#aa7b3c','#bb8f4e','#d3964a']:['#737045','#8f8545','#a89954','#b9a457','#d5bc6b'];
    l.water=[];l.grass=[];l.woods=[];
    for(let y=h;y<H;y++){
      const z=min(l.glass?450:315,l.eye*l.fov/max(1,y-h));
      for(let x=0;x<W;x+=3){
        const d=(x-240)*z/l.fov,wx=l.x+z*l.dx-l.dy*d,wy=l.y+z*l.dy+l.dx*d;
        const shore=Marsh.shore(wx,wy),wet=shore<0;
        const bridge=Crossings.at(wx,wy);
        if(bridge){
          const d=(wx-bridge.x)*bridge.dx+(wy-bridge.y)*bridge.dy;
          const edge=abs((wy-bridge.y)*bridge.dx-(wx-bridge.x)*bridge.dy)>bridge.r-3;
          box(g,x,y,3,1,d%5<1?'#66472c':edge?'#d5a161':d%5<2?'#c28a4f':'#9a673d');continue;
        }
        const v=noise(wx,wy);
        const c=wet?shore>-1.7?'#e9e7bc':shore>-5?'#a8c6ae':
          ['#699592','#78a6a3','#88b0a9','#92b9b1'][clamp(F(2+v*.72+rand()*.6),0,3)]:
          soil[clamp(F(1.7+v*.95+rand()),0,4)];
        box(g,x,y,3,1,c);
        if(wet&&rand()<.016)l.water.push({x,y,u:rand()*6,w:rand()*12+4});
        if(!wet&&rand()<.28){
          box(g,x,y,rand()*5+1,1,rand()<.55?'#ffeba04d':'#584f3466');
          if(rand()<.68){
            const size=R(rand()*max(1,(y-h)*.069));
            box(g,x,y-size,1,size,rand()<.48?'#ffec9166':'#57562f80');
            box(g,x-1,y-size-1,1,2,'#ffe98668');
          }
        }
        if(y>h+20&&rand()<(wet?.001:.009)&&shore>-6){
          l.grass.push({x,y,u:rand()*6,n:R(clamp((y-h)*.18,2,24)*(.26+rand())),flower:rand()>.55,wet});
        }
      }
    }
    const mist=g.createLinearGradient(0,h-40,0,h+37);
    mist.addColorStop(0,'#ffe8a600');mist.addColorStop(.58,'#ffe8b163');mist.addColorStop(1,'#fbeda400');
    box(g,0,h-40,W,77,mist);

    // A trunk and its crown are drawn at the same apparent depth.
    const roots=Marsh.visibleWoods().filter(b=>!b.half);
    for(const layer of Marsh.visibleWoods()){
      const bush=!!layer.half,anchor=bush?layer.x:layer.x+layer.img.width/2;
      const trunk=bush?roots.find(b=>b.root===layer.root&&abs(b.x+b.img.width/2-anchor)<14):layer;
      const x=trunk?trunk.x+trunk.img.width/2:anchor;
      const proj=project(l,x,layer.root);
      if(!proj||proj.z<25||abs(proj.u-240)>240+proj.k*55)continue;
      const relY=layer.y-layer.root-(layer.height||0);
      l.woods.push({...proj,layer,relY,relX:anchor-x-layer.img.width/2});
    }
    for(const f of Terrain.falls){
      const p=project(l,f.x,f.y+f.h);
      if(p&&l.y>f.y)l.woods.push({...p,falls:f});
    }
    for(const a of [s.camp,s.journey.car,...s.journey.camps]){
      const p=project(l,a.x,a.y);
      if(p&&p.z>24)l.woods.push({...p,poi:a});
    }
  }
  function reeds(g,list,t,lo,hi){
    for(const a of list){
      const {x,y,n,u,wet}=a;
      if(y<lo||y>=hi)continue;
      const lean=sin(u+t*1.22+x*.033)*.13+Weather.gust*.17;
      const dark=wet?'#4b5449':'#4c542f';
      for(let j=-1;j<=1;j++){
        const length=R(n*(j?.64:1));
        const dx=j*.42+lean;
        for(let k=0;k<length;k+=2){
          const xx=x+dx*k;
          box(g,xx,y-k,2,2,dark);
          box(g,xx,y-k,1,1,wet?'#9c984f':'#c8b941');
        }
        if(a.flower&&length>3){
          const xx=x+dx*length;
          box(g,xx-1,y-length-2,3,wet?6:4,wet?'#694338':'#dc8b24');
          box(g,xx-2,y-length-2,4,2,wet?'#ac6242':'#ffe254');
          box(g,xx,y-length-3,2,2,wet?'#cc825a':'#fff5b1');
        }
      }
    }
  }
  function tree(g,p,t,s){
    const {u,y,k,z,layer,relY,relX,falls,poi}=p;
    if(falls||poi){
      g.save();g.translate(R(u),R(y));g.scale(k,k);
      if(falls){
        g.translate(-falls.x,-falls.y-falls.h);
        Terrain.water(g,t,{x:falls.x-240,y:falls.y-130});
      }else if(poi===s.camp)Campsite.draw(g,0,0,t,s.sun.night);
      else if(poi.field)Campsite.outpost(g,{...poi,x:0,y:0},t,s.sun.night);
      else{g.translate(-poi.x,-poi.y);Arrival.vehicle(g,poi,t,s.sun.night)}
      g.restore();
      return;
    }
    const x=R(u+k*relX+(layer.half?sin(1.34*t+layer.y)*k*.51:0)),yy=R(y+k*relY);
    if(yy+k*layer.img.height<0)return;
    g.globalAlpha=clamp(1-(z-175)/310,.42,1);
    const look=s.lens,focus=look.position.x;
    if(z<(look.distance||100)+2&&x<focus+47&&x+k*layer.img.width>focus-47&&yy<look.position.y+48&&yy+k*layer.img.height>look.position.y-48)
      g.globalAlpha*=(look.glass?.12:.23)*(1-.77*s.focus);
    g.drawImage(layer.img,x,yy,R(k*layer.img.width),R(k*layer.img.height));g.globalAlpha=1;
  }
  // A pause in a stride should keep the last profile in this view, even
  // when the camera looks back across the animal's world-space heading.
  function faceAt(l,a){
    const side=a.vy*l.dx-a.vx*l.dy;
    const old=l.profiles.get(a.id);
    const face=abs(side)>.14?Math.sign(side):old||a.face;
    if(a.id!=null)l.profiles.set(a.id,face);
    return face;
  }
  function release(s,a){
    const l=s.lens;
    l.shot={time:0,contact:null,pose:faceAt(l,a),target:a,point:{...l.position},fade:1};
  }
  function vitals(s,a){
    const l=s.lens,p=project(l,a.x,a.y),k=p.k*a.scale;
    return {u:(l.position.x-p.u)*l.shot.pose/k,v:(p.y-l.position.y)/k,focus:s.focus};
  }
  function contact(s,body,miss){
    const l=s.lens,f=l?.shot;
    if(!f)return;
    f.contact=f.time;f.body=body;
    f.stop=f.time+(body?1.47:.94);
    if(!body&&miss){
      const proj=project(l,miss.x,miss.y);
      if(proj)f.ground={x:proj.u,y:proj.y,wet:Marsh.wet(miss.x,miss.y)};
    }
    if(body){
      const proj=project(l,body.x,body.y);
      if(proj){
        f.origin={x:proj.u,y:proj.y-(f.target.meta.center+body.altitude)*proj.k};
        f.point.x=clamp(f.point.x,proj.u-6*proj.k,proj.u+6*proj.k);
        f.point.y=clamp(f.point.y,f.origin.y-3.5*proj.k,f.origin.y+3.5*proj.k);
      }
    }
  }
  function advance(s,dt){
    const l=s.lens; l.age+=dt;
    const f=l.shot;
    if(!f)return false;
    f.time+=dt;
    if(!f.stop)return f.time>2.5;
    f.fade=clamp((f.stop-f.time)/.29,0,1);
    return f.fade<=0;
  }
  function response(g,l,f){
    const t=f.time,light=max(0,1-t/.12)**2;
    if(light){
      g.globalAlpha=light;
      const flare=g.createRadialGradient(247,260,12,245,260,203);
      flare.addColorStop(0,'#fff5b7e6');flare.addColorStop(.52,'#ffbe4a72');flare.addColorStop(1,'#ffe7a600');
      box(g,0,0,W,H,flare);
    }
    // Small puffs and a contact burst drawn in the same pixel grid as the scene.
    if(t<.64){
      for(let i=0;i<26;i++){
        const x=240+sin(i*16.4)*(27+t*64)+39*t;
        const y=268-t*(46+32*(i%5))-cos(i*7)*9;
        const size=R(4+(i%4)*3+t*16);
        g.globalAlpha=(1-t/.64)*.083;oval(g,x,y,size,R(size*.7),'#f9efd8');
      }
    }
    if(f.contact!=null&&!f.body&&f.ground){
      const u=(t-f.contact)/.52;
      if(u<1){
        const {x,y,wet}=f.ground;
        g.globalAlpha=.67*(1-u);
        if(wet){
          const r=R(6+28*u);
          for(let i=0;i<36;i++)if(i%5){
            const a=PI*i/18;box(g,x+cos(a)*r,y+sin(a)*r*.29,2,1,'#fff4d7');
          }
        }else{
          for(let j=0;j<6;j++){
            g.globalAlpha=.19*(1-u);
            oval(g,x+sin(7*j)*(6+u*25)+u*14,y-u*(8+3*j),R(4+u*13),R(5+u*5),'#dbc28e');
          }
        }
        g.globalAlpha=.89*(1-u);
        for(let i=0;i<15;i++){
          const a=i*6.7;
          const dx=sin(a)*u*(12+i*1.8),dy=-u*(1-u)*(25+i*4.6);
          box(g,x+dx,y+dy,2,2+i%3,wet?'#d6e5e2':i%2?'#643e22':'#b6823e');
        }
      }
    }
    if(f.contact!=null&&f.body){
      const a=t-f.contact;
      const {x,y}=f.point;
      const wet=Marsh.wet(f.body.x,f.body.y);
      if(a<.13){
        const flash=1-a/.13;
        g.globalAlpha=flash*.86;
        for(let j=-10;j<=10;j++){
          const r=R((1-abs(j)*.093)**4*12);
          box(g,x-r,y+j,1+2*r,1,'#fff3ca');
        }
      }
      for(let i=0;i<32;i++){
        const u=a/(.26+(i%6)*.065);
        if(u>=1)continue;
        const angle=i*2.4,r=5+(i%9+2)*4*(1-(1-u)**3);
        const stain=i%4===0?'#fff6cd':i%4===1?'#d78141':i%4===2?'#924334':'#5d362b';
        const xx=x+cos(angle)*r,yy=y+sin(angle)*r*.71+u*u*22-9*u;
        g.globalAlpha=min(1,(1-u)*2);
        box(g,xx,yy,2+i%3,1+i%2,stain);
        if(i%3===0)box(g,xx+cos(angle)*2,yy+sin(angle)*2,2,2,stain);
      }
      if(f.origin&&f.body.fall>.51){
        const u=(f.body.fall-.51)*2.05;
        const p=project(l,f.body.x,f.body.y);
        if(p&&u<1){
          for(let j=0;j<24;j++){
            g.globalAlpha=.8*(1-u);
            box(g,p.u+sin(j*11)*(16+u*48),p.y-4*u*(1-u)*(4+j%17),3+j%3,2,wet?'#e7f7f0':'#dfb977');
          }
        }
      }
    }
    g.globalAlpha=1;
  }
  function animal(g,p,t){
    const {a,k,u,y}=p;
    const down=a.fall!=null,shot=p.l.shot,fall=shot?.body===a;
    const face=fall?shot.pose:faceAt(p.l,a);
    const kick=fall?Math.max(0,1-(shot.time-shot.contact)/.25):0;
    const altitude=down?a.altitude*(1-a.fall*a.fall):a.flight;
    const yy=R(y-altitude*k-kick*3);
    const size=Wildlife.sizes[a.kind];
    wild.clearRect(0,0,64,64);
    if(down)Wildlife.drawFallen(wild,a.kind,32,48,face,a.fall,a.state,a.coat,a.scale,a.bare);
    else Wildlife.draw(wild,a.kind,32,48,face,a.state,t,a.phase,a.warnAge,a.warnFrom,a.coat,a.scale,Wildlife.bare(a));
    if(kick>0){
      wild.save();wild.globalCompositeOperation='source-atop';wild.globalAlpha=kick*.69;
      box(wild,0,0,64,64,'#ffba73');wild.restore();
    }
    oval(g,u+3,y,R(size[0]*k*.54),max(1,R(k*1.1)),'#37271e51');
    if(Marsh.wet(a.x,a.y)&&!altitude){
      g.save();g.globalAlpha=.27;g.translate(R(u),R(y));g.scale(1,-.55);
      g.drawImage(sprite,-R(32*k),-R(48*k),R(64*k),R(64*k));g.restore();
      box(g,u-size[0]*k*.5,y-1,size[0]*k,1,'#e2efdf');
    }
    g.drawImage(sprite,R(u-32*k),R(yy-48*k),R(64*k),R(64*k));
    if(a.warning>0){
      const x=u+face*size[0]*k*.39,top=yy-k*(size[1]+4);
      for(let j=-1;j<=1;j++)box(g,x+j*6,top-6+abs(j)*2,2,4,'#fff4bf');
    }
  }
  function enter(s,a,glass=false){
    const h=s.hero,p=s.pointer;
    let dx=(a||p).x-h.x,dy=(a||p).y-h.y;
    if(!p.inside&&!a||hypot(dx,dy)<3){dx=h.up||h.down?0:h.face;dy=h.up?-1:h.down?1:0}
    const distance=hypot(dx,dy)||1,eye=h.sneak?13:17;
    const mag=glass?1+.4*Gear.rank(s,'glass'):1,fov=FOV*mag,limit=glass?6.8:4.68;
    const horizon=clamp(R(135-(eye-(a?.meta.center||12)*(a?.scale||1)-(a?.flight||0))*min(limit,fov/distance)),66,175);
    const l={x:h.x,y:h.y,dx:dx/distance,dy:dy/distance,eye,horizon,distance,glass,mag,fov,limit,
      startX:p.sx,startY:p.sy,age:0,profiles:new Map(),position:{x:240,y:135}};
    s.lens=l;
    build(s,l);
    return l;
  }
  function aim(s){
    const l=s.lens,p=s.pointer;
    if(l.shot)return null;
    const x=p.touch?p.sx-240:(p.sx-l.startX)*.67;
    const y=p.touch?p.sy-135:(p.sy-l.startY)*.67;
    const k=min(1,108/(hypot(x,y)||1));
    const t=s.now;
    const drift=clamp((l.distance-64)/87,.16,1)*15*(1-s.focus)*(s.tale?.special&&!l.glass?1-.73*s.focus:1)*(l.glass?.21:Gear.power(s,'scope'));
    const u=l.position.x=240+x*k+drift*(.73*sin(2.34*t)+.3*cos(t*1.38));
    const v=l.position.y=135+y*k+drift*(.69*cos(2.1*t)+.36*sin(t*1.34));
    let best=Infinity,subject=null;
    for(const a of s.marks){
      if(!a.alive)continue;
      const q=project(l,a.x,a.y);
      if(!q)continue;
      const [w,h]=Wildlife.sizes[a.kind];
      const dx=(u-q.u)/q.k,dy=(q.y-v)/q.k-a.flight;
      if(abs(dx)>w*.52*(a.scale||1)||dy<0||dy>h*(a.scale||1))continue;
      const d=hypot(dx,dy-a.meta.center)+q.z*.003;
      if(d<best){best=d;subject=a}
    }
    return subject;
  }
  function paint(main,s){
    const l=s.lens,t=s.now;
    const g=view;
    g.drawImage(backdrop,0,0);
    for(const {x,y,u,w} of l.water){
      const light=sin(t*1.6+u);
      if(light>-.4)box(g,x+light*4,y,w*(.55+.45*light),1,light>.9?'#fffadcba':'#e6efe69a');
    }
    const list=l.woods.slice();
    const visible=s.marks.concat(s.bodies);
    if(s.tale?.q.fallen)visible.push(s.tale.q.fallen);
    for(const a of visible){
      if(a.alive===false)continue;
      const p=project(l,a.x,a.y);
      if(p&&p.u>-80&&p.u<560)list.push({...p,l,a});
    }
    list.sort((a,b)=>b.z-a.z);
    let last=0;
    for(const p of list){
      if(p.y-last>2){reeds(g,l.grass,t,last,p.y);last=p.y}
      if(p.a)animal(g,p,t);else tree(g,p,t,s);
    }
    reeds(g,l.grass,t,last,300);
    for(let i=0;i<54;i++){
      const phase=i*1.692,xx=(i*137+t*(4+i%4))%500-10,yy=(i*37+t*4+sin(t+phase)*9)%280;
      const glow=.54+.46*sin(t*1.54+phase);
      g.globalAlpha=glow;
      if(i%6){
        box(g,xx,yy,1,1,'#fffbcf');
      }else{
        box(g,xx,yy,3,2,'#efab36');box(g,xx+2,yy+sin(t*2+phase),3,1,'#ffe16b');
      }
    }
    g.globalAlpha=1;
    // Bring back local contrast as the hunter settles. Rain and floating
    // leaves pass in front of this plane, and darkness still limits vision.
    const clarity=clamp(s.weather.cover*.72+s.weather.fog*.83,0,.67)*
      (l.glass?.25+s.focus*.75:s.focus*s.focus)*(1-s.sun.night)**2;
    if(clarity>.015){
      const {x,y}=l.position;
      const edge=detail.createRadialGradient(x,y,19,x,y,111);
      edge.addColorStop(0,'#fff');edge.addColorStop(.43,'#ffffffa8');edge.addColorStop(1,'#ffffff00');
      detail.save();
      detail.globalCompositeOperation='copy';detail.drawImage(frame,0,0);
      detail.globalCompositeOperation='destination-in';detail.globalAlpha=clarity;
      box(detail,0,0,W,H,edge);detail.restore();
    }
    const sunlight=g.createRadialGradient(180,l.horizon-68,8,180,l.horizon-68,149);
    sunlight.addColorStop(0,'#fff5b43b');sunlight.addColorStop(1,'#fff7b400');
    box(g,0,0,W,H,sunlight);
    g.globalAlpha=s.sun.amber;box(g,0,0,W,H,'#df712764');
    g.globalAlpha=s.sun.night*(1-Gear.rank(s,'lantern')*.08-(l.glass?.1:0));box(g,0,0,W,H,'#07132de0');
    g.globalAlpha=1;
    Weather.air(g,s,true,clarity>.015?clearField:null);
    const f=l.shot;
    if(f)response(g,l,f);
    main.save();
    const u=clamp(l.age/.48,0,1),alpha=u*u*(3-2*u);
    main.globalAlpha=alpha*(f?.fade??1);
    const shake=f?Math.min(1,(f.time+.013)*29)*Math.exp(-8*f.time):0;
    main.translate(960+shake*16,540+(f?shake*(66+13*sin(f.time*49)):0));
    const zoom=1.14-.14*alpha+.016*s.focus;
    main.scale(zoom,zoom);
    main.drawImage(frame,-960,-540,1920,1080);
    main.restore();
  }
  const glass=frame.getContext('2d').createRadialGradient(480,270,80,480,270,440);
  glass.addColorStop(0,'#17160f00');glass.addColorStop(.4,'#1f18115c');
  glass.addColorStop(.436,'#0f0e0caa');glass.addColorStop(.444,'#0c1111f1');glass.addColorStop(1,'#070b0bf8');
  // Two intersecting objective lenses, with a single unobstructed image.
  const binocularMask=new Path2D(),rim=new Path2D(),angle=Math.acos(91/213);
  rim.arc(571,270,213,-PI+angle,PI-angle);rim.arc(389,270,213,angle,2*PI-angle);rim.closePath();
  binocularMask.rect(0,0,960,540);binocularMask.addPath(rim);
  function observe(g,s,word,rect){
    const l=s.lens,a=s.hover,tag='#efd091',lit='#fff1c9';
    g.fillStyle='#0c1010fa';g.fill(binocularMask,'evenodd');
    for(const [wid,color] of [[15,'#181813'],[10,'#594934'],[7,'#2e2920'],[2,'#c6a469']]){
      g.strokeStyle=color;g.lineWidth=wid;g.stroke(rim);
    }
    for(let i=-8;i<=8;i++){
      const h=i%4?5:10;rect(479+i*15,399,2,h,'#2f302ec4');rect(480+i*15,399,1,h,'#f7fff396');
    }
    const u=l.position.x*2,v=l.position.y*2,col=a?'#feffce':'#fff6d8c2';
    for(const i of [-1,1])for(const j of [-1,1]){
      rect(u+i*19,v+j*14,i*9,2,'#231f1ab0');rect(u+i*28,v+j*14,2,-j*8,'#231f1ab0');
      rect(u+i*19,v+j*14,i*9,1,col);rect(u+i*28,v+j*14,1,-j*8,col);
    }
    word('갈빛 관측소',480,27,20,tag);
    word('쌍안경  ×'+l.mag.toFixed(1),93,243,16,tag);word('Z  접기',93,271,16,lit);
    if(a){
      const name=Quests.title(s,a),subject=Requests.owner(s,a);
      word(name,864,216,min(19,F(150/name.length)),lit);
      word(Roaming.metres(s.hero,a)+' m',864,245,18,tag);
      word(a.warning?'경계 중':a.activity==='rest'?'쉬는 중':a.activity==='flee'?'도주 중':a.activity==='drink'?'물을 마시는 중':a.state==='walk'?'이동 중':'먹이 활동',864,274,15,'#e0dcb3');
      if(a.journalled)word('일지에 기록됨',864,307,16,'#bad6a2');
      if(subject&&Requests.job(s,subject).type==='watch'){
        const t=subject.watch;
        rect(389,60,182,5,'#674423');rect(389,60,R(182*min(1,t/2)),5,'#d3eabb');
      }
      const info=Gear.facts(s,a,true);
      if(info)word(info,480,504,17,lit);
    }
    if(s.hintTime>0)word(s.alert,480,528,15,tag);
    else word('N  사냥 일지   ·   관찰 전용',480,527,14,tag);
  }
  function overlay(g,s,{word,rect,key}){
    const l=s.lens,q=l.position;
    g.save();
    const alpha=clamp(l.age/.48,0,1)*(l.shot?.fade??1);
    g.globalAlpha=alpha;
    if(l.glass){observe(g,s,word,rect);g.restore();return}
    rect(0,0,960,540,glass);
    for(const [radius,c,width] of [[242,'#110f0cff',9],[243,'#956839',2],[239,'#f7db99',1],[248,'#5e4935',1]]){
      g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.arc(480,270,radius,0,2*PI);g.stroke();
    }
    for(let i=0;i<48;i++){
      g.save();g.translate(480,270);g.rotate(i*PI/24);
      const w=i%12?1:2;
      rect(-w,224+(i%12?8:0),w*2,i%12?4:12,'#ffedb5ad');g.restore();
    }
    if(l.shot){
      const f=l.shot;
      if(f.contact!=null&&f.time>f.contact+.17){
        const hit=!!f.body;
        word(Quests.title(s,f.target),122,251,22,'#fff1d0');
        word(f.outcome||(hit?'명중':'빗나감'),122,281,16,hit?'#efc278':'#c3b9a5');
        if(hit&&!s.tutorial){
          if(Quests.target(s,f.target))word('의뢰 완료',833,268,20,'#ffdc8d');
          else if(Requests.target(s,f.target))word(Requests.status(s,Requests.owner(s,f.target)),833,268,16,'#ffdc8d');
        }
      }
      g.restore();return;
    }
    const u=q.x*2,v=q.y*2,color=s.band?.color||'#ffe7ab';
    for(const d of [-1,1]){
      const x=u+(d<0?-25:9),y=v+(d<0?-25:9);
      rect(x-1,v-2,18,4,'#1f1814');rect(u-2,y-1,4,18,'#1f1814');
      rect(x,v-1,16,2,color);rect(u-1,y,2,16,color);
    }
    rect(u-3,v-3,6,6,'#321c12');rect(u-2,v-2,4,4,color);

    if(s.band&&s.hover){
      const active=Requests.owner(s,s.hover);
      if(active){
        const mission=Requests.job(s,active);
        word(Requests.status(s,active),122,209,16,'#ffdc89');
        if(mission.type==='watch'&&Requests.confirm(active)){
          rect(65,348,114,7,'#453825');rect(65,348,R(114*min(1,active.watch/2)),7,'#b2d490');
        }
      }else if(s.hover.storyAnimal){
        const a=s.hover,ready=s.tale.current.id==='hunt';
        const seen={listen:'고개를 들었다',stalk:'기척을 눈치챘다',escape:'멀어지고 있다',snarl:'몸을 낮췄다',rush:'달려든다'};
        word(!ready?'관찰 중':seen[a.mode]||(a.injured?'상처를 입었다':'반달 모양의 왼쪽 귀'),122,208,16,'#f7d47f');
        if(!l.glass&&ready&&!s.threat)word('앞다리 바로 위를 노린다',122,340,15,'#dcb98c');
      }else if(s.tutorial)word('연습 대상',122,210,16,'#f7d47f');
      else if(Quests.target(s,s.hover))word(Quests.locked(s,s.hover)?'의뢰 · '+Quests.status(s.quest):'의뢰 대상 확인',122,210,16,'#f7d47f');
      else if(Trails.matches(s,s.hover))word('추적 중',122,210,16,'#f7d47f');
      word(Quests.title(s,s.hover),122,243,min(24,Math.floor(214/Quests.title(s,s.hover).length)),'#fff1d0');
      word(Roaming.metres(s.hero,s.hover)+' m',122,268,16,'#e5cb9c');
      if(s.hover.warning>0)word('경계 중',122,320,16,'#ffb35d');
      word(s.band.label,122,288,16,color);
      if(!s.tutorial){
        const notes=Gear.facts(s,s.hover);
        if(notes)word(notes,835,324,min(16,F(209/notes.length)),'#e3cf9a');
      }
      if(Quests.locked(s,s.hover))word('먼저 흔적을 조사하세요',122,353,16,'#f9c979');
    }
    if(s.focus>.01){
      word('숨 참기',835,259,16,'#ffedb9');
      rect(784,280,102,3,'#795535');rect(784,280,s.focus*102,3,'#ffe496');
    }
    if(s.hintTime>0){const w=MenuArt.width(g,s.alert,16)+26;rect(480-w/2,449,w,30,'#181312d9');word(s.alert,480,464,16,'#fff0c8')}
    g.restore();
  }
  window.Lens={vitals,enter,aim,release,contact,advance,paint,overlay};
})();
