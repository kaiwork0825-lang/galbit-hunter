// Bald crescent on the left ear, paired shoulder scars, missing outer toe.
// Each leg carries its own contact phase. Falls lower the shoulder before
// the hip, so the body stays planted even in the magnified rifle view.
(() => {
  'use strict';
  const {round:R,max,min,sin,cos,abs,PI}=Math;
  const lerp=(a,b,k)=>a+(b-a)*k;
  const ease=(v,l=0,r=1)=>{const p=min(1,max(0,(v-l)/(r-l)));return p*p*(3-2*p)};
  function paint(g,state,t,fall=0,other=false){
    const p=StoryArt.draw(g),oval=(x,y,a,b,c)=>StoryArt.oval(p,R(x),R(y),a,b,c);
    const black='#241d20',ink='#402328',shade='#7e3524',red=other?'#b9662a':'#ae4521',
      fox=other?'#e99545':'#d96525',coat=other?'#f8b658':'#ed8730',gold=other?'#ffd378':'#ffad43',
      grey='#ba8660',bone='#e3bd8b',white='#ffedbc',eye='#ffe05a';
    const run=['run','flee','charge','attack'].includes(state),drink=state==='drink'||state==='graze',
      walk=run||state==='walk'||state==='stalk',angry=state==='snarl'||state==='attack',
      still=state==='sit'||state==='rest',low=state==='stalk'||angry;
    const collapse=ease(fall,.04,.55),drop=ease(fall,.25,.87),flat=ease(fall,.57,1);
    const beat=t*(run?12:state==='stalk'?3.8:5.1),step=walk&&!fall?1:0;
    const arc=step*(run?max(0,sin(beat*2-1))*3:abs(cos(beat))*1.3);
    const ribs=R(-14-arc+(still?5:low?2:0)+drop*(still?3:8));
    const shoulder=R(lerp(ribs+(low?1:0)+R(sin(beat)*step),-6,collapse));
    const hip=R(lerp(ribs-R(sin(beat)*step),-6,drop));
    const body=R((shoulder+hip)*.5);
    function stroke(x0,y0,x1,y1,w,c){
      const n=max(1,abs(R(x1-x0)),abs(R(y1-y0)));
      for(let j=0;j<=n;j++)p(lerp(x0,x1,j/n),lerp(y0,y1,j/n),w,w,c);
    }
    // The last black ring curls upwards on a slow walk.
    let tx=-13,ty=hip-1;
    for(let j=1;j<=21;j++){
      const a=j/21,x=-13-15*sin(a*2.04)+flat*2*a,
        y=lerp(hip-1+(still?4:run?2:6)*a+sin(a*5-t*2)*2+sin(a*PI)*3, -2-4*(1-a),drop);
      stroke(tx,ty,x,y,3,black);
      if(j%5<3&&j<19)stroke(tx,ty,x,y,2,j<11?fox:coat);
      tx=x;ty=y;
    }
    function leg(front,far){
      const root=front?9:-10,y=front?shoulder:hip;
      const angle=beat+(far?PI:0)+(front?(run?.74:PI*.69):0),swing=sin(angle);
      let toeX=root+(far?(front?-4:-5):1)+step*swing*(run?8:5),toeY=-3-step*max(0,cos(angle))*(run?5:3);
      let jointX=root+(front?-2:3)+step*swing*2,jointY=y+5;
      const down=front?collapse:drop;
      if(still||down){
        const k=still?1:down;
        jointX=lerp(jointX,root+(front?-2:3),k);jointY=lerp(jointY,-4,k);
        toeX=lerp(toeX,root+(front?9:-6)+(far?-4:0),k);
        toeY=lerp(toeY,-3-(far?2:0),k);
      }
      const hock=front?lerp(jointX,toeX,.64):lerp(jointX,toeX,.54)-2,
        hockY=lerp(jointY,toeY,.62);
      stroke(root-2,y,jointX-2,jointY-1,5,far?shade:red);
      stroke(jointX-2,jointY-2,hock-2,hockY-2,4,far?ink:fox);
      stroke(hock-2,hockY-2,toeX-2,toeY-1,4,far?shade:coat);
      p(toeX-1,toeY,5,3,far?ink:grey);p(toeX,toeY,4,2,far?red:bone);
      if(!far){
        p(toeX+2,toeY,2,1,white);p(toeX-2,toeY+2,6,1,shade);
        p(jointX-2,jointY-1,3,1,black);p(hock-2,hockY-1,3,1,ink);
      }
    }
    leg(false,true);leg(true,true);
    oval(0,body,14,6,shade);
    p(-11,body-5,22,10,fox);
    oval(0,body+2,11,4,bone);
    p(-7,body+3,14,2,white);
    oval(-10,hip,6,6,red);
    oval(9,shoulder,6,7,red);
    leg(false,false);leg(true,false);
    // Pelt follows a curved spine.
    for(let x=-15;x<=14;x++){
      const y=R(lerp(hip,shoulder,(x+15)/29)-5+sin((x+8)*.3)-(!walk&&fall===0?.47*sin(t*2.7):0));
      const n=R(8+(abs(x)>6?2:0)-(abs(x)>12?2:0));
      p(x,y,1,n,coat);p(x,y+n-2,1,2,fox);p(x,y,1,1,abs(x)<11?gold:red);
      if(abs(x)>10)p(x,y+2,1,3,fox);
    }
    for(const [x,d,l] of [[-14,1,4],[-10,1,8],[-6,-1,5],[-3,1,6],[2,-1,5],[6,-1,8],[10,-1,5],[13,-1,4]]){
      const y=R(lerp(hip,shoulder,(x+15)/29)-5+sin((x+8)*.3));
      p(x,y,2,3,black);p(x+d,y+2,2,2,black);p(x+2*d,y+3,1,l-3,ink);
      if(l>6)p(x+2*d+d,y+l-2,1,2,ink);
    }
    p(-11,hip+2,3,1,ink);p(-10,hip+3,3,1,ink);p(-6,body+1,2,3,ink);p(1,body,1,4,shade);
    if(!other){
      stroke(4,shoulder+1,10,shoulder-4,1,shade);
      stroke(4,shoulder+2,10,shoulder-3,1,white);
      stroke(7,shoulder+3,11,shoulder,1,bone);
    }
    const headY=R(lerp(shoulder+(drink?8:low?0:run?-2:-5)+(!walk?.6*cos(t*2.7):0),-5,collapse));
    const headX=R(16+(drink||low||run?2:0)+flat*2);
    g.save();g.translate(headX,headY);
    // Mark the silhouette as well as the inside of the torn ear.
    const blink=fall>.2||!angry&&t%4.17<.105;
    p(1,-7,4,4,black);p(2,-6,2,2,bone);
    oval(-3,0,5,5,red);
    p(-7,-4,4,5,black);p(-5,-5,9,10,coat);
    p(-6,-5,5,3,black);p(-4,-8,3,4,black);p(-4,-5,2,2,grey);if(other){p(-6,-7,3,3,black);p(-5,-6,2,2,grey)}
    if(!other){
      p(-7,-5,3,1,black);p(-5,-8,2,1,black);
      p(-4,-7,1,2,white);
    }
    p(-7,-2,1,5,ink);p(-6,2,3,3,grey);p(-5,4,3,2,bone);p(-5,-3,2,3,fox);p(-3,-4,6,2,gold);p(0,-5,1,3,ink);p(2,-4,1,2,ink);
    p(-1,-2,2,1,shade);p(0,-1,5,3,black);p(0,-2,3,1,ink);
    if(!blink){p(2,0,2,1,eye);p(3,-1,1,1,white)}
    p(-4,-2,2,1,ink);p(-5,0,4,1,black);p(-4,1,2,1,black);
    p(-6,2,6,1,ink);p(-4,3,4,2,bone);p(-3,4,5,2,white);
    p(-2,1,3,2,white);p(3,1,4,2,coat);p(6,2,2,2,black);
    p(1,2,5,3,white);p(0,4,4,1,white);p(2,2,2,1,grey);
    if(angry&&!fall){
      p(1,4,6,3,black);p(5,4,1,2,white);p(2,6,2,1,'#e07758');p(0,7,5,1,bone);
    }else{p(2,5,5,1,ink);if(headY< -6)p(1,6,4,1,white)}
    p(4,3,1,1,grey);p(2,4,1,1,grey);
    g.restore();
  }
  window.MoonCat={paint};
})();
