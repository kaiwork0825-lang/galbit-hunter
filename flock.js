// High-flying swallows. The camera is sampled only when a flock enters the map.
(() => {
  'use strict';
  const {sin,cos,PI,min,max,round:R}=Math;
  const formations=[
    [[0,0],[18,10],[32,-6]],
    [[0,0],[22,-11]],
    [[0,0],[16,9],[24,-10],[37,17]],
    [[0,0],[19,-10],[34,-16]]
  ];
  const ink='#302933',wing='#52423e',back='#93765a',breast='#f2db9b';
  function swallow(g,x,y,dir,stroke,gliding,small,shade){
    const feather=shade?ink:wing;
    const dot=(u,v,w,h,color=ink)=>{
      g.fillStyle=color;
      g.fillRect(x+(dir>0?u:1-u-w),y+v,w,h);
    };
    // The far wing is foreshortened. The nearer one bends as it recovers.
    dot(0,-1,2,1,feather);
    if(gliding){
      dot(-1,-2,2,1,feather);
      dot(-2,-3,2,1);
      if(!small)dot(-3,-4,2,1);
    }else if(stroke>=1){
      dot(0,-2,2,1,feather);
      dot(1,-3,1,1,feather);
      if(stroke===2&&!small)dot(1,-4,1,1);
    }else if(stroke<=-1){
      dot(1,1,2,1,feather);
      dot(2,2,1,1,feather);
    }
    const tail=small?-4:-5;
    dot(tail,-1,2,1);
    dot(tail+1,1,2,1);
    dot(tail+1,0,4-tail,1);
    dot(-2,1,5,1,feather);
    dot(2,-1,2,1);
    dot(4,0,1,1,feather);
    if(!shade){
      dot(0,1,3,1,breast);
      dot(1,0,2,1,back);
    }
    if(gliding){
      dot(-2,1,2,1);
      dot(-3,2,3,1,feather);
      dot(-4,3,2,1);
      if(!small)dot(-5,4,2,1);
    }else if(stroke===0){
      dot(-3,-1,3,1,feather);
      dot(-4,-2,2,1);
    }else{
      const sign=stroke>0?-1:1;
      const offset=sign>0?1:0;
      dot(-2,offset+sign,3,1);
      dot(-3,offset+2*sign,3,1,feather);
      if(stroke===2||stroke===-2){
        dot(-3,offset+3*sign,2,1);
        if(!small)dot(-4,offset+4*sign,1,1);
      }else dot(-4,offset+2*sign,2,1);
    }
  }

  let hunter,next=5.7,index=0,pass=null;
  function draw(g,s){
    const {now:t,cam,sun}=s;
    if(hunter!==s.hero){
      next=hunter?t+5.7-s.intro:5.7;
      hunter=s.hero;index=0;pass=null;
    }
    if(s.arriving||sun.night>.93)return;
    if(t>=next){
      const i=index++,dir=i%2?-1:1;
      pass={start:t,x:cam.x+(dir===1?-13:493),y:cam.y+[100,124,68,157,101][i%5],
        dir,speed:[85,97,79,89][i%4],curve:i%3===1?1:-1,group:formations[i%formations.length]};
      next=t+[21,26,18,24,22][i%5];
    }
    if(!pass||s.work)return;
    const age=t-pass.start;
    if(age>14){pass=null;return}
    const {dir,speed,curve,group}=pass;
    g.save();
    for(let i=0;i<group.length;i++){
      const [lag,dy]=group[i],small=i%2===1;
      const flight=age-lag/speed;
      const x=pass.x+dir*(flight*speed+sin(age*1.6+i)*2);
      if(x<cam.x-60||x>cam.x+540)continue;
      const path=pass.y+dy+curve*(14*sin(.83*flight)+flight*2)+3*sin(2.24*age+i*1.7);
      // Several quick wingbeats followed by a glide between thermals.
      const phase=(age+.192*i)%(2.08+.13*i);
      const gliding=phase>=1.25;
      const beat=gliding?0:sin(phase*PI*8);
      const stroke=R(2*beat),y=path+.65*beat;
      const distance=s.pointer.inside?Math.hypot(s.pointer.x-x,s.pointer.y-y):90;
      const alpha=(1-sun.night)*(1-.5*s.focus)*min(1,.24+distance/47);
      const altitude=48+i*5;
      g.globalAlpha=.17*sun.strength*alpha;
      swallow(g,R(x+sun.dx*altitude),R(path+altitude*(.88+sun.dy)),dir,stroke,gliding,true,true);
      g.globalAlpha=alpha*(small?.84:.94);
      swallow(g,R(x),R(y),dir,stroke,gliding,small,false);
    }
    g.restore();
  }
  window.Flock={draw};
})();
