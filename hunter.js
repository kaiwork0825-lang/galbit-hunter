// Animated voxel miniatures rendered by art/hunter/bake.cjs. Keep all poses
// on the same foot pivot so depth sorting, reflections and hit tests agree.
(() => {
  'use strict';
  const {round:R,floor,sin,cos,PI,min,max}=Math;
  const {clips,rects}=window.HunterFrames;
  const image=document.getElementById('hunterSheet');
  const unit=t=>min(1,max(0,t));
  const ease=(t,a,b)=>{const v=unit((t-a)/(b-a));return v*v*(3-2*v)};

  // Five views plus their mirror images give eight compass directions.
  function direction(p){
    if(p.up)return p.diagonal?3:4;
    if(p.down)return p.diagonal?1:0;
    return 2;
  }
  // Turn one eighth of a circle along the shorter arc, without taking a step.
  function turnToward(p,other){
    const dx=other.x-p.x,dy=other.y-p.y;
    if(!dx&&!dy)return false;
    const from=direction(p)*p.face,to=R(Math.atan2(dx,dy)*4/PI);
    const delta=(to-from+12)%8-4;
    if(!delta)return false;
    const facing=(from+Math.sign(delta)+8)%8;
    if(facing!==0&&facing!==4)p.face=facing<4?1:-1;
    p.up=facing>=3&&facing<=5;
    p.down=facing<2||facing===7;
    p.diagonal=facing%2===1;
    return Math.abs(delta)>1;
  }
  function frame(name,t,dir=0,etched=false,loop=false){
    const {start,n,variants}=clips[name];
    const i=loop?floor((t-floor(t))*n):R(unit(t)*(n-1));
    return rects[start+(dir*n+i)*variants+(etched&&variants===2?1:0)];
  }
  function stamp(g,f){
    const [x,y,w,h,ox,oy]=f;
    g.drawImage(image,x,y,w,h,ox/2,oy/2,w/2,h/2);
  }
  function atBoots(g,p){
    g.save();g.translate(R(p.x),R(p.y));g.scale(p.face<0?-1:1,1);
  }
  function stance(p,t,lens){
    const dir=direction(p);
    if(p.driver)return frame('driver',0);
    if(p.closing!=null)return frame('door',p.closing);
    if(p.seated)return p.call?frame('call',p.call):frame('sit',t/3,0,false,true);
    if(p.stepOff>0)return frame('step',p.stepOff);
    if(lens){
      const u=min(lens.age/.32,lens.shot?lens.shot.fade:1);
      return frame(lens.glass?'glass':p.sneak?'brace':'raise',u,dir,p.etched);
    }
    if(p.cast>0)return frame(p.sneak?'brace':'raise',1,dir,p.etched);
    if(p.moving){
      const state=p.unarmed?'stroll':p.sneak?'sneak':p.running?'run':'walk';
      return frame(state,(p.stride||0)/(2*PI),dir,p.etched,true);
    }
    return frame(p.unarmed?'rest':p.sneak?'low':'idle',t/3,dir,p.etched,true);
  }
  function draw(g,p,t,lens){
    atBoots(g,p);
    const f=stance(p,t,lens);
    stamp(g,f);
    if(lens?.glass&&!p.up){
      const x=R((f[6]+f[8])/4),y=R((f[7]+f[9])/4);
      g.fillStyle='#312732';g.fillRect(x-3,y-1,7,2);
      for(let j of [-1,1]){
        g.fillStyle='#22202c';g.fillRect(x+j*2-1,y-2,3,4);
        g.fillStyle='#679897';g.fillRect(x+j*2,y-1,1,2);
      }
    }
    g.restore();
  }
  function listen(g,p,raise,clock){
    const dir=direction(p);
    atBoots(g,p);
    stamp(g,raise<1?frame('sling',raise,dir,p.etched):frame('listen',clock/3,dir,p.etched,true));
    g.restore();
  }
  function inspect(g,p,t,progress=0){
    if(progress<=.04||progress>=.96)return draw(g,p,t);
    atBoots(g,p);stamp(g,frame('inspect',(progress-.04)/.92));g.restore();
  }
  // The leather, scraped shavings and hip pouch remain on the field grid.
  // These prop positions follow the hands projected from the animated rig.
  const inks={x:'#271c21',a:'#43262b',b:'#66342b',k:'#4e261e',m:'#995234',
    n:'#d68949',o:'#ffc377',p:'#ffe1a1',v:'#bc7845',h:'#ffd34b',w:'#fff1c6'};
  const rows=art=>art.map(line=>[...line].map(k=>inks[k]));
  const hide=rows([
    '..aa.......aa..',
    '.aponaaaaaanpa.',
    'akpooooooooonka',
    '.anvnoooonnnva.',
    '..avvnnnnnvva..',
    '.avmmvvvvvmmva.',
    'akkbaaaaaabbkka',
    '.aa........aaa.'
  ]);
  const folded=rows([
    '.aaaaaaa.',
    'apppooona',
    'aonvvvvna',
    'avmabbmma',
    'apoooovna',
    'akvvmmmma',
    '.aaaaaaa.'
  ]);
  const pouch=rows([
    'xkkkkkkkx',
    'kbvvvvvbk',
    'kmnnnnnmk',
    'kmbbbbbmk',
    '.abbbbba.',
    '.aaaaaaa.'
  ]);
  function glint(g,x,y,r){
    g.fillStyle=inks.h;g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,r*2+1);
    g.fillStyle=inks.w;g.fillRect(x,y,1,1);
  }
  function drawWork(g,p,t){
    const cycle=(t-.5)*1.46+.08*(sin(t*4)-sin(2));
    const f=t<.5?frame('lower',t/.5):t<10?frame('scrape',cycle,0,false,true):frame('pocket',(t-10)/1.4);
    atBoots(g,p);
    const sprite=(art,x,y)=>art.forEach((row,j)=>row.forEach((c,i)=>{
      if(c){g.fillStyle=c;g.fillRect(x+i,y+j,1,1)}
    }));
    const hx=R(f[6]/2),hy=R(f[7]/2);
    if(t>.23&&t<10.25){
      const w=R(7*(ease(t,.23,.54)-ease(t,10,10.25)));
      g.save();g.beginPath();g.rect(13-w,-6,2*w+1,8);g.clip();
      sprite(hide,6,-6);g.restore();
    }
    stamp(g,f);
    if(t>.38&&t<10){
      const x=hx+1,y=hy+1;
      g.fillStyle='#46343b';g.fillRect(x-1,y-1,4,2);g.fillRect(x+1,y,4,1);
      g.fillStyle='#fff2ca';g.fillRect(x+1,y-1,4,1);
      if(sin(cycle*PI*2)>.55){
        g.fillStyle=inks.n;g.fillRect(x+5,y-3,1,1);
        g.fillStyle=inks.o;g.fillRect(x+6,y-1,1,1);
        if(cos(cycle*PI*2)<0)glint(g,x+4,y-1,1);
      }
    }
    // The folded hide drops behind the lip of the pouch at the near hip.
    if(t>=10.14&&t<11.35){
      const a=ease(t,10.14,10.55),b=ease(t,10.64,11.12);
      const hip=-1.5,top=-5.5-2*ease(t,10.46,11.1);
      if(t<11.12){
        const x=R(12+(hx-11)*a)*(1-b)+hip*b;
        const y=(-3+(hy+3)*a)*(1-b)+(top+3)*b;
        g.save();g.beginPath();g.rect(-10,-25,31,25+(b>.7?top+1:3));g.clip();
        g.translate(R(x*2)/2,R(y*2)/2);g.scale(.8,.8);
        sprite(folded,-4,-3);
        if(t>10.42&&t<10.9)glint(g,4,-3,t<10.68?1:2);
        g.restore();
      }
      if(t>10.44){
        g.save();g.translate(hip,R(top*2)/2);g.scale(.75,.75);
        sprite(pouch,-4,0);
        if(t>=11.1){
          g.fillStyle=inks.m;g.fillRect(-3,0,7,2);
          g.fillStyle=inks.h;g.fillRect(-1,1,2,1);
          glint(g,4,-1-R(5*ease(t,11.1,11.36)),t<11.26?2:1);
        }
        g.restore();
      }
    }
    g.restore();
  }
  function cooking(g,c,open,lift){
    const result=c.stage==='result'&&c.outcome;
    const turn=c.stage==='song',win=result==='roast',burn=result==='char';
    const f=result?frame(result,lift):turn?frame('turn',c.time*4.2/(2*PI),0,false,true):frame('unfold',open);
    const x=R(f[6]/2),y=R(f[7]/2);
    g.fillStyle='#331e226b';g.fillRect(-5,-1,10,2);
    if(open>.8&&!result){
      g.fillStyle='#472e2a';g.fillRect(7,-15,2,6);
      g.fillStyle='#b67b40';g.fillRect(7,-15,1,6);
      g.fillStyle='#9c5c38';g.fillRect(x,y,9-x,2);
    }
    stamp(g,f);
    if(!result||lift<.35)return;
    // Aim the bone back towards the glove, also when facing left.
    const px=win?x-3:x+(burn?6:4),py=win?y-8:y+(burn?3:-1);
    g.save();
    if(win)g.scale(-1,1);
    CampArt.icon(g,result==='early'?'raw':result,win?-px:px,py,win?.92:.72,win?-.41:burn?1.21:1);
    g.restore();
    if(win&&lift>.78){
      for(let i=0;i<7;i++){
        const a=i*PI/4.4+c.time*.56;
        if(sin(c.time*8+i*7)>-.36)glint(g,px+R(14*cos(a)),py+R(12*sin(a)),1);
      }
    }
    if(burn&&lift>.6){
      const dy=R((c.time*6)%10);
      g.fillStyle='#94dbe0';g.fillRect(11,-11+dy,1,2);
      g.fillStyle='#d7ebcb';g.fillRect(10,-10+dy,1,1);
      g.fillStyle='#756b8d';
      for(let i=0;i<3;i++)g.fillRect(i*3,-23-(i%2)*2,1,4);
    }
  }

  function provision(g,p,a){
    const fill=a.type==='fill',bandage=a.type==='bandage';
    const sip=a.key==='water'&&!fill,t=a.time;
    const reach=unit(min(t/.26,(a.duration-t)/.24));
    const f=frame(bandage?'bandage':fill?'fill':sip?'sip':'eat',
      a.type==='drink'?min(t/.92,max(.5,1-(a.duration-t)/.92)):t/a.duration);
    atBoots(g,p);
    stamp(g,f);
    const x=R(f[6]/2),y=R(f[7]/2);
    if(bandage){
      const bx=R(f[8]/2)-3,by=R(f[9]/2)-1;
      g.fillStyle='#933d2e';g.fillRect(bx-1,by,5,2);
      for(let j=0;j<min(4,t*4);j++){
        g.fillStyle=j%2?'#ffedb5':'#e4c997';g.fillRect(bx+j,by-1+j%2,1,4);
      }
      g.fillStyle='#fff1d4';g.fillRect(x,y-1,2,2);
      for(let i=0;i<3;i++){
        const u=(t*.92+i/3)%1;
        if(u<.8)glint(g,10+i*3,R(-16-u*18),2);
      }
    }else{
      CampArt.icon(g,a.key,x+(fill?2:3),y-1,sip||fill?.43:.48,fill?.43:sip?-1.9*reach:reach*-.48);
      if(reach>.7)for(let i=0;i<4;i++){
        const u=(.3*i+t*2.1)%1;
        g.fillStyle=sip||fill?'#afe9eb':'#ffdf92';
        g.fillRect(x+R(2+sin(i*5)*u*6),y+R(u*6),1,1);
      }
    }
    g.restore();
  }
  // Each person lifts a patch of the field onto the same finer grid.
  // Where patches overlap the transparent part of the field lets the person
  // already there show through, along with intervening branches and shadows.
  function layer(g){
    const base=g.canvas,W=base.width,H=base.height;
    const detail=Object.assign(document.createElement('canvas'),{width:W*2,height:H*2});
    const actor=detail.getContext('2d',{alpha:false,willReadFrequently:true});
    actor.imageSmoothingEnabled=false;
    let inset;
    function at(x,y,rx=34,ry=42){
      const m=g.getTransform(),cx=R(x+m.e),cy=R(y+m.f);
      const left=max(0,cx-rx),top=max(0,cy-ry);
      const w=min(W,cx+rx)-left,h=min(H,cy+ry)-top;
      if(w<=0||h<=0)return g;
      if(inset){
        inset.left=min(left,inset.left);inset.top=min(top,inset.top);
        inset.right=max(left+w,inset.right);inset.bottom=max(top+h,inset.bottom);
      }else inset={left,top,right:left+w,bottom:top+h};
      actor.setTransform(2,0,0,2,0,0);
      actor.drawImage(base,left,top,w,h,left,top,w,h);
      actor.translate(m.e,m.f);
      // Leave one common row at the cut edges to avoid seams at fractional zoom.
      const l=left>0?1:0,t=top>0?1:0;
      g.clearRect(left+l-m.e,top+t-m.f,w-l-(left+w<W?1:0),h-t-(top+h<H?1:0));
      return actor;
    }
    function blit(target,outW,outH,x=0,y=0,w=W,h=H){
      if(inset){
        const d=inset,sx=outW/w,sy=outH/h,dw=d.right-d.left,dh=d.bottom-d.top;
        target.drawImage(detail,d.left*2,d.top*2,dw*2,dh*2,(d.left-x)*sx,(d.top-y)*sy,dw*sx,dh*sy);
        inset=null;
      }
      target.drawImage(base,x,y,w,h,0,0,outW,outH);
    }
    return {at,blit};
  }
  window.Hunter={draw,turnToward,listen,drawWork,inspect,cooking,provision,layer};
})();
