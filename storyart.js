// Original field marks and woodcut studies. One unit in the world = four screen pixels.
(() => {
  'use strict';
  const {round:R,floor:F,sin,cos,abs,min,max}=Math;
  const ink='#563723',light='#fbe4a0',ochre='#d59b4b',mid='#a76833',dark='#36251e';
  const draw=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
  const oval=(p,x,y,a,b,c)=>{
    for(let i=-b;i<=b;i++){
      const w=R(a*Math.sqrt(1-i*i/(b+.35)**2));p(x-w,y+i,w*2+1,1,c);
    }
  };
  function paw(g,type='moon',c=ink){
    const p=draw(g);
    if(type==='hoof'){
      for(const k of [-1,1]){
        oval(p,4*k,1,2,6,c);p(k===1?2:-4,-7,3,4,c);p(k===1?2:-4,4,3,3,c);p(k*5,9,2,2,c);
      }
      return;
    }
    if(type==='boot'){
      p(-4,-10,9,11,c);p(-5,-8,11,6,c);p(-4,4,9,6,c);
      for(let i=-7;i<=8;i+=3)p(-4,i,9,1,'#d7ac72');
      return;
    }
    oval(p,0,4,type==='wolf'?4:6,3,c);oval(p,0,1,3,3,c);
    p(-6,4,2,4,c);p(5,4,2,4,c);p(-1,6,3,3,c);
    for(const [x,y] of [[-8,-3],[-3,-7],[3,-7],[8,-3]]){
      if(x===8&&type==='moon')continue;
      oval(p,x,y,2,3,c);
      if(type==='wolf'){p(x-1,y-5,2,2,c);p(x,y-6,1,1,c)}
    }
  }
  function icon(g,type,time=0){
    const p=draw(g);
    if(type==='paw'||type==='wolf'){paw(g,type==='wolf'?'wolf':'moon');return}
    if(type==='reeds'||type==='fur'||type==='feather'){
      for(let j=0;j<5;j++){
        let y=R(10-j*3.5),x=-12+j*4;
        for(let i=0;i<14;i++)p(x+R(i*i/24),y-i,1,2,j%2?ink:'#795d2e');
        p(x+7,y-15,3,5,ink);p(x+9,y-16,2,3,light);
      }
      return;
    }
    if(type==='carcass'||type==='den'){
      p(-9,-7,19,12,ink);p(-6,-9,13,15,ink);p(-4,6,9,4,ink);
      p(-8,-6,17,9,light);p(-5,-8,11,13,light);p(-3,4,7,5,light);
      p(-8,-4,5,5,dark);p(4,-4,5,5,dark);p(-1,2,3,2,ink);p(-2,7,1,3,mid);p(2,7,1,3,mid);
      for(const k of [-1,1]){p(8*k,-11,2,7,light);p(10*k,-14,2,6,light)}
      return;
    }
    p(-11,-13,22,28,dark);p(-10,-12,20,25,mid);p(-9,-11,18,22,ink);p(-8,11,17,2,light);
    p(-8,-11,1,22,'#c5834a');p(-10,-10,2,21,'#7e4826');p(4,11,2,5,'#99402f');
    g.save();g.scale(.62,.62);paw(g,'moon',ochre);g.restore();
  }
  function comparison(g,t,id,i,time){
    const p=draw(g);
    if(id==='pair'){
      const moon=i===t.q.lake;
      g.save();g.translate(-11,1);g.scale(.7,.7);paw(g,moon?'moon':'plain');g.restore();
      p(2,-5,17,10,ink);p(4,-7,13,14,ink);p(2,-10,5,6,ink);p(14,-10,5,6,ink);
      if(moon)p(17,-9,3,3,'#e4c896');
      p(3,-4,15,7,ochre);p(6,-6,8,11,ochre);p(6,3,10,3,light);
      p(5,-1,4,1,ink);p(12,-1,4,1,ink);p(9,2,3,2,ink);p(10,-6,2,4,ink);
    }else if(id==='stream'){
      for(let j=0;j<8;j++){
        const x=-14+j%3*3,y=j*3-10;
        p(x,y,18-j%4,1,'#81997f');p(x+17,y-1,3,1,'#81997f');
      }
      if(!i){
        for(let j=0;j<5;j++){
          const y=6-j*3;
          for(let k=0;k<12;k++)p(11-k,y-k*.4,1,1,ink);
          p(-5,y-5,6,2,mid);p(-5,y-5,4,1,ink);
        }
      }else if(i===1)for(const [x,y]of [[-8,-3],[3,7],[6,-6]]){
        for(let z=0;z<6;z++)p(x-3+z,y+z*.6,2,3,mid);
        p(x+2,y+3,3,1,ink);p(x+4,y+4,2,1,ink);
      }else for(let a=0;a<18;a+=.15){
        const r=a*.76;p(sin(a)*r,cos(a)*r*.65,2,1,ink);
      }
    }else if(id==='echo'){
      g.save();g.translate(-4,-2);paw(g,i?'boot':'moon','#997852');
      g.translate(7,5);paw(g,i?'moon':'boot',ink);g.restore();
    }else paw(g,(id==='pad'?['wolf','moon','hoof']:['wolf','hoof','moon'])[i]);
  }
  function floor(g,s,t,holes){
    const a=t.mark();
    if(!a||a.village||!t.current.at||abs(a.x-s.cam.x-240)>275||abs(a.y-s.cam.y-135)>172)return;
    const d=Ecology.dist(s.hero,a),full=t.current.art;
    holes.push({x:a.x,y:a.y-(full?16:4),rx:full?56:21,ry:full?45:16,amount:full?.95:d<90||s.tracking?.93:.54});
    if(d>45&&(!s.tracking||t.lead()?.search))return;
    const p=draw(g);
    for(let i=0;i<32;i++){
      if(i%4===0)continue;
      const f=i*.19635+s.now*.4;
      p(a.x+cos(f)*16,a.y+sin(f)*7,2,1,i%3?light:'#e8ad58');
    }
  }
  function prop(g,s,a){
    const p=draw(g),n=a.taleProp;
    g.save();g.translate(R(a.x),R(a.y));
    if(n.art==='ruin'){
      oval(p,0,-1,33,7,'#37261e77');
      for(let j=0;j<18;j++){
        const w=R(j*.9);
        p(-12-w,-20+j,w*2+7,1,j%4?mid:ochre);p(-10-w,-20+j,w,1,j%4?ochre:'#e3be76');
        p(-11-w,-20+j,2,1,light);p(-7+w,-20+j,2,1,ink);
      }
      p(-13,-24,2,23,ink);p(-15,-10,7,8,dark);
      oval(p,16,-2,9,4,'#493328');oval(p,16,-3,5,2,'#876b52');
      p(10,-3,11,2,dark);p(14,-2,10,2,ink);p(21,-5,5,4,'#98866d');p(21,-5,5,1,'#f6dda8');
      g.translate(3,0);g.scale(.4,.4);icon(g,'book');
    }else {g.scale(.53,.53);icon(g,n.glyph,s.now)}
    g.restore();
  }
  window.StoryArt={icon,paw,comparison,prop,floor,oval,draw};
})();
