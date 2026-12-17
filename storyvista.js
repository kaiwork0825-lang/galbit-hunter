// A hand-layered miniature landscape shared by the two nights at the fire.
// Cached ink layers leave the water, breeze, coals and actors free to move.
(() => {
  'use strict';
  const {round:R,floor:F,abs,max,min,sin,cos,PI}=Math;
  const {draw,oval}=StoryArt;
  const layer=(w=480,h=270)=>{
    const a=document.createElement('canvas');a.width=w;a.height=h;
    const g=a.getContext('2d');g.imageSmoothingEnabled=false;return g;
  };
  const ease=(t,a,b)=>{let v=min(1,max(0,(t-a)/(b-a)));return v*v*(3-2*v)};
  function blend(a,b,k){
    let c='#';
    for(let i=1;i<=5;i+=2)c+=R(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0');
    return c;
  }
  const cache=new Map();
  function stamp(id,g,paint,x=0,y=0,w=480,h=270){
    let img=cache.get(id);
    if(!img){
      const hctx=layer(w,h);paint(hctx);img=hctx.canvas;
      if(cache.size>25)cache.delete(cache.keys().next().value);
      cache.set(id,img);
    }
    g.drawImage(img,R(x),R(y));
  }
  function radiance(g,x,y,r,c,end='#ffdca600'){
    const fill=g.createRadialGradient(x,y,0,x,y,r);fill.addColorStop(0,c);fill.addColorStop(1,end);
    g.fillStyle=fill;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function pine(g,x,y,h,c,rng,highlight){
    const p=draw(g),w=max(1,R(h*.023));
    p(x-w/2,y-h,w,h,c);
    for(let j=0;j<8;j++){
      const k=j/8,u=y-h+h*.72*k,r=h*(.02+.15*k);
      for(let k=0;k<r;k++){
        const dy=R(k*.57);
        p(x-k,u+dy,1,R(h*.11*(.25+rng()))+1,c);
        p(x+k,u+dy,1,R(h*.11*(.25+rng()))+1,c);
        if(highlight&&rng()<.6)p(x-k,u+dy,1,2,highlight);
      }
    }
  }
  const skies=[
    ['#616984','#e29a68','#ffe299','#a06862','#79535c','#514452','#75606a','#db955e','#fff3b7'],
    ['#111526','#2c3e58','#758499','#394963','#28334a','#182536','#243349','#6f879c','#fbefc7'],
    ['#66859a','#f1b178','#ffebad','#af8371','#796d69','#47484c','#a58473','#efca93','#fff8d3'],
    ['#5b8c9b','#c7cfb3','#f5dd9b','#93a88a','#627e70','#354f48','#528486','#a8c6a2','#fff2b6']
  ];
  function backdrop(g,id,t,options={}){
    const {sx=146,sy=79}=options;
    const night=id===1,colors=skies[id];
    stamp('sky'+id+'-'+sx+'-'+sy,g,b=>{
      const p=draw(b),rng=Ecology.random(6488);
      const sky=b.createLinearGradient(0,0,0,123);
      sky.addColorStop(0,colors[0]);sky.addColorStop(.58,colors[1]);sky.addColorStop(1,colors[2]);p(0,0,480,135,sky);
      if(night)for(let i=0;i<117;i++)p(rng()*480,rng()*82,1,1,i%3?'#a9b3cc':'#fff6dc');
      radiance(b,sx,sy,night?59:116,night?'#bddeff28':'#fff2c18e',night?'#c5eaff00':'#ffe1b200');
      oval(p,sx,sy,night?11:17,night?11:17,colors[8]);
      for(let i=0;i<15;i++){
        const x=rng()*509-24,y=28+rng()*75,c=night?'#1b293e7e':'#fff5c644';
        p(x,y,15+R(rng()*45),1,c);p(x+11,y-1,9+R(rng()*14),1,c);p(x-4,y+2,9,1,c);
      }
      for(let i=0;i<3;i++)for(let x=0;x<480;x++){
        const n=R(78+i*16+sin(x*.022+i*2.4)*12+sin(x*.054-i*3)*5+cos(x*.173+i)+rng()*2);
        p(x,n,1,130-n,colors[3+i]);
        if(i===1&&x%4===1)pine(b,x,n+4,3+F(rng()*16),colors[4],rng);
        if(i===2&&x%5===1)pine(b,x,n+3,5+F(rng()*22),colors[5],rng);
      }
      const lake=b.createLinearGradient(0,122,0,197);
      lake.addColorStop(0,colors[7]);lake.addColorStop(.85,colors[6]);p(0,125,480,83,lake);
      for(let x=0;x<480;x++){
        const height=R(8+6*cos(x/59)+5*sin(x/25)+8*abs(x-240)/240+rng()*6);
        p(x,125,1,height,colors[5]+'78');
      }
      for(let j=0;j<240;j++){
        const x=rng()*480,y=rng()*58;p(x,y+126,R(rng()*18)+1,1,colors[7]+'65');
      }
    });
    const p=draw(g);
    for(let i=0;i<45;i++){
      const y=(i*3.91)%62,open=sin(i*31+t*2.2);
      p(sx+sin(i*5.33+t*.8)*(y*.33+7)-7,125+y,max(1,R(9+8*open)),1,colors[8]+(i%4?'8a':'d5'));
      p((i*89.42+t*3)%512-18,124+(i*27)%53,5+R(4*open),1,colors[7]+'a8');
    }
    if(night)for(let i=0;i<13;i++){
      g.globalAlpha=.55+.44*sin(i*3+t*2);
      p(i*114%450+25,18+i*21%59,2,1,'#ffefb9');
    }
    g.globalAlpha=1;
  }
  function grass(g,palette,rng,n=230){
    const p=draw(g);
    for(let i=0;i<n;i++){
      const x=F(rng()*510-16),y=F(149+85*rng());
      const r=4+F(rng()*21);
      if(y<174&&x>120&&x<350)continue;
      for(let j=0;j<9;j++){
        const xx=x+rng()*r,yy=y+sin(j*2.4)*3,h=2+R(rng()*6),c=palette[F(rng()*palette.length)];
        p(xx,yy-h,1,h,c);p(xx+1,yy-h-1,1,2,c);
        if(i%5===0&&j===3){p(xx-1,yy-h,4,2,palette[0]);p(xx,yy-h-1,2,4,palette[0])}
      }
    }
  }
  function clearing(g,daylight=false){
    const p=draw(g),rng=Ecology.random(5411);
    const a=daylight?['#55564a','#727153','#968158','#bd9962','#cfac61']:['#212131','#33303b','#43333a','#604039','#815139'];
    for(let x=0;x<480;x++){
      const y=R(167-36*((x-240)/240)**2+sin(x*.083)*2+rng()*4);
      p(x,y,1,270-y,a[1]);p(x,y,1,2,a[0]);
    }
    for(let i=0;i<470;i++){
      const x=F(rng()*482),y=F(175+rng()*95);
      const w=F(1+rng()*27);
      p(x,y,w,2,a[F(rng()*3)]);p(x-3,y+2,w+5,1,a[F(rng()*3)]);
    }
    for(let i=0;i<50;i++){
      const x=rng()*58+(i%2?0:421),y=145+rng()*25;
      pine(g,x,y,100+rng()*170,a[i%2],rng,a[2]);
    }
    for(const [x,w,lean] of [[82,15,-5],[394,9,11],[29,17,-15],[110,6,19],[458,25,6],[361,12,16]]){
      for(let y=0;y<182;y++){
        const u=R(x+(1-y/174)*lean+sin(y*.049)*2);
        p(u,y,w,1,a[0]);p(u+2,y,R(w*.35),1,a[1]);
        p(x<241?u+w-2:u,y,2,1,rng()<.25?a[3]:a[2]);
        if(y%17===0)p(u-1,y,w*.7|0,2,a[0]);
      }
      for(let j=0;j<6;j++){
        const dir=j%2?1:-1,h=rng()*76;
        for(let m=0;m<39;m++){
          const step=R(m*dir*.76+sin(m*.14+j)*2),v=h-m*(.52+j*.07);
          p(x+lean+w/2+step,v,3,5,a[0]);
          if(m>17&&m%5===0)oval(p,R(x+lean+w/2+step),R(v),6+m%7,5+m%4,a[j%2]);
        }
      }
    }
    for(let i=0;i<520;i++){
      const x=rng()*512-16,y=44*((x-250)/240)**2+rng()*64-60;
      oval(p,R(x),R(y),6+F(rng()*17),3+F(rng()*9),a[i%3===0?2:0]);
    }
    grass(g,[a[3],a[0],a[2],a[1]],rng,179);
    // Yellow expedition tent, guy lines and a rolled sleeping mat.
    oval(p,122,190,59,8,'#17132066');
    for(let j=0;j<=61;j++){
      const w=R(j*.63),y=125+j;
      p(97-w,y,w*2+56,1,'#49242a');p(100-w,y,w+3,1,'#835038');
      p(100+w,y,52,1,'#ac5927');p(100-w,y,2,1,'#e9b254');
      p(112+w,y,2,1,'#824024');p(146+w,y,2,1,'#d07d30');
      if(j>7){
        const dx=R((j-7)*.42);
        p(100-dx,y,dx*2,1,'#332027');p(100,y,dx,1,'#211b24');
        p(100+dx,y,4,1,'#efa143');
      }
      if(j%7===3)p(136+w,y,2,3,'#ffc967');
      p(151+j,y+5,1,1,'#b48049');
    }
    p(100,125,53,2,'#f3b44b');p(100,122,2,67,'#422327');p(99,123,1,66,'#f5c270');
    p(207,182,3,13,'#45252a');p(206,182,2,5,'#dfa364');
    p(134,181,30,10,'#35242b');p(135,181,29,8,'#52634e');
    p(135,182,28,1,'#a48958');p(138,181,3,9,'#623b32');p(156,181,3,9,'#6d4232');
    for(let i=0;i<87;i++){
      const x=188+rng()*140,y=182+rng()*33;
      p(x,y,F(1+rng()*7),1,i%2?a[3]:a[2]);
    }
  }
  function fire(g,x,y,t,intensity=1){
    const p=draw(g);
    oval(p,x,y,30,5,'#140e1488');
    for(let i=0;i<12;i++){
      const a=i*.5236,u=R(x+cos(a)*20),v=R(y+sin(a)*4);
      oval(p,u,v,4,3,'#322126');oval(p,u,v-1,4,2,i%2?'#976348':'#644234');p(u-2,v-3,4,1,'#ddb473');
    }
    for(let j=0;j<29;j++){
      const u=R(j*.38);
      p(x-14+j,y-u,2,4,'#3b2425');p(x+13-j,y-u-1,2,3,'#543128');
      if(j%4===2)p(x-14+j,y-u,2,1,'#d6682a');
    }
    if(intensity<=0)return;
    const k=.93+.05*sin(t*7)+.02*sin(t*19);
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=intensity*k;
    radiance(g,x,y-15,110,'#ea611853','#f9983400');radiance(g,x,y-12,52,'#fba33a63','#f6390000');
    g.restore();
    g.save();g.translate(x,y);g.scale(1,max(.04,intensity));g.translate(-x,-y);
    for(let i=0;i<3;i++){
      const c=['#e64620','#ff9a20','#fff2a9'][i];
      for(let j=0;j<7;j++){
        const w=R(4-i),u=R(x+(j-3)*(3-i*.5)),h=R((14+(3-abs(j-3))*4+sin(j*3+t*8)*5+cos(j*9+t*11)*4)*(1-i*.25));
        for(let z=0;z<h;z++){
          const a=R(w*(1-z/h));
          p(u-a+sin(z/5+t*6+j)*z*.14,y-z-4,1+a*2,1,c);
        }
      }
    }
    g.restore();g.save();
    for(let i=0;i<24;i++){
      const z=(t*(14+i%6*4)+i*17)%70;
      g.globalAlpha=(1-z/70)*intensity;p(x+sin(i+t*3)*8+z*.2,y-14-z,1+i%2,2,i%2?'#ffab29':'#ffd978');
    }
    g.restore();
  }
  function chair(g,x,y,facing=1){
    g.save();g.translate(R(x),R(y));g.scale(facing,1);
    const p=draw(g);
    oval(p,0,0,16,3,'#221725aa');
    for(let i=0;i<12;i++){
      p(-10+R(i*1.5),-i,3,1,'#b37a47');p(9-R(i*1.5),-i,3,1,'#43282b');
    }
    p(-11,-25,3,16,'#573032');p(-10,-24,4,14,'#576048');p(-7,-26,2,18,'#868951');
    p(-12,-25,8,1,'#ce9d54');p(-10,-12,22,4,'#754431');p(-8,-13,20,2,'#bea058');p(7,-12,3,4,'#613834');
    g.restore();
  }
  function thicket(g,t,day=false){
    stamp('rim'+day,g,b=>{
      const p=draw(b),rng=Ecology.random(741);
      const a=day?['#33352e','#404637','#827043']:['#14131f','#1b1926','#33232b'];
      for(let j=0;j<220;j++){
        const x=rng()*492,y=245+rng()*20-64*((x-240)/240)**2;
        oval(p,R(x),R(y),R(rng()*22+3),R(rng()*12+3),a[j%2]);
        for(let i=0;i<6;i++){
          const h=10+rng()*28;
          p(x+i,y-h,1,R(h),a[j%2]);p(x+i+1,y-h-2,1,4,a[j%2]);
          if(j%9===0)p(x+i,y-h,2,2,a[2]);
        }
      }
    });
    const p=draw(g);
    for(let j=0;j<20;j++){
      const x=j*31%472,y=231-35*((x-240)/240)**2+6*sin(j*17),lean=sin(t*1.6+j*.3)*4;
      for(let z=0;z<22;z++)p(x+lean*z*z/490,y-z,1,2,'#211827');
    }
  }
  window.StoryVista={layer,stamp,ease,blend,radiance,pine,backdrop,grass,clearing,fire,chair,thicket};
})();
