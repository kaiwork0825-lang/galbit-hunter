// The last bend of the southern track. Coordinates share the field's pixel grid.
(() => {
  'use strict';
  const {round:R,sin,cos,PI,min,max,abs}=Math;
  const park={x:178,y:478},spawn={x:230,y:455};
  const stop=1.75, duration=5.1;
  const cues=[[1.89,'doorOpen'],[2.73,'step'],[3.16,'doorClose'],[3.53,'step'],[3.83,'step'],[4.13,'step'],[4.43,'step'],[4.73,'step']];
  const progress=(t,a,b)=>min(1,max(0,(t-a)/(b-a)));
  const ease=u=>u*u*(3-2*u);
  const tween=(t,a,b)=>ease(progress(t,a,b));
  function route(t){
    const u=progress(t,0,stop);
    const remaining=(1-u)*(1-u)*(1+.32*u);
    return {x:park.x-130*remaining,y:park.y+remaining*(23+45*remaining),speed:1-u};
  }
  function camera(t){
    const pt=route(t),pull=tween(t,3.13,duration);
    return {x:124+pt.x*.31+pull*61,zoom:2.05+.21*tween(t,.2,2.32)-1.26*pull};
  }
  function tracks(g,t){
    const end=route(t).x;
    g.save();
    for(let i=0;i<138;i++){
      const x=park.x-12-i,u=i/130;
      if(x>end-12)continue;
      const y=R(park.y+u*(23+45*u));
      for(const lane of [-7,0]){
        if((i*23+lane*3)%41<4)continue;
        g.fillStyle='#593e2845';g.fillRect(x,y+lane-1,1,4);
        g.fillStyle=i%5<3?'#47342159':'#ead19e45';g.fillRect(x,y+lane,1,2);
      }
    }
    g.restore();
  }
  const k='#282121',tire='#373034',rubber='#51413c',glint='#796153';
  const deep='#25322a',pine='#354a36',dark='#46583a',green='#667647',sage='#929954',sun='#c5bf70',pale='#efdb91';
  const nut='#623b2a', hide='#a55d30', brass='#d58d3e', honey='#ffca60';
  const metal='#82765a',steel='#b9b080',glass='#547073',sky='#9cbaaa';
  let ctx;
  const p=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(R(x),R(y),w,h)};
  function cut(x,y,w,h,c,n=1){
    p(x+n,y,w-2*n,h,c);p(x,y+n,w,h-2*n,c);
    if(n>1)p(x+1,y+1,w-2,h-2,c);
  }
  function wheel(x,spin){
    const y=-7;
    cut(x-7,y-7,15,15,k,3);
    cut(x-6,y-6,13,13,tire,3);
    cut(x-5,y-5,11,11,k,2);
    for(let i=0;i<12;i++){
      const a=i*PI/6+spin,dx=cos(a),dy=sin(a);
      p(x+6*dx,y+6*dy,2,1,dy<0?glint:rubber);
    }
    cut(x-4,y-4,9,9,rubber,2);
    cut(x-3,y-3,7,7,green,2);p(x-2,y-3,4,1,steel);
    p(x-3,y-2,2,3,sage);p(x-2,y+2,5,1,dark);
    cut(x-2,y-2,5,5,deep);p(x-1,y-1,3,3,metal);
    p(x+cos(spin)-1,y+sin(spin)-1,2,1,pale);
  }
  function chassis(){
    cut(-31,-12,67,7,k,2);
    cut(-22,-14,55,11,k,2);
    cut(23,-13,12,11,k,2);p(30,-6,4,2,tire);p(29,-4,4,1,rubber);
    p(-28,-6,9,2,tire);p(-12,-8,26,2,rubber);
  }
  function rack(){
    // Spare tyre, rolled canvas, and tie-down straps.
    cut(-36,-29,8,19,k,2);cut(-35,-28,6,17,tire,2);
    p(-34,-28,4,1,glint);
    for(let y=-26;y<-11;y+=3){
      p(-35,y,2,2,rubber);p(-32,y-1,3,2,rubber);p(-33,y-1,1,1,glint);
    }
    cut(-28,-35,40,5,k,2);
    p(-26,-34,36,2,dark);p(-25,-34,31,1,sun);
    p(-25,-37,2,3,k);p(-8,-37,2,3,k);p(5,-37,2,3,k);
    cut(-25,-43,19,8,nut,2);cut(-24,-42,17,6,hide);
    p(-22,-42,14,2,brass);p(-21,-42,11,1,honey);
    cut(-25,-42,6,6,brass);p(-24,-40,4,3,hide);p(-23,-39,2,2,nut);
    for(let x of [-18,-10]){p(x,-43,2,8,nut);p(x,-42,1,2,'#805237');p(x,-39,2,1,pale)}
    cut(-4,-41,12,6,k);p(-3,-40,10,5,nut);p(-2,-40,8,2,brass);
    p(1,-40,2,5,hide);p(1,-39,2,1,pale);
    p(-28,-37,39,2,k);p(-26,-37,19,1,metal);p(-5,-37,14,1,metal);
    p(-27,-38,2,3,k);p(8,-38,2,3,k);
  }
  function cabin(){
    cut(-30,-32,43,23,k,2);
    p(-29,-31,19,17,dark);p(-28,-31,17,14,green);
    p(-28,-30,17,12,deep);p(-27,-29,15,10,glass);
    p(-27,-29,15,2,'#405657');
    p(-27,-23,15,4,'#394b49');p(-27,-20,15,1,deep);
    for(let i=0;i<6;i++){p(-20-i,-28+i,3,1,'#7e9990');p(-16-i,-28+i,1,1,sky)}
    p(-26,-28,4,1,sky);p(-19,-30,1,12,dark);p(-18,-30,1,12,pine);
    // Inside of cab and seat.
    p(-9,-31,19,12,'#374640');p(-8,-30,16,8,glass);
    p(-8,-23,17,11,tire);p(-8,-13,17,3,rubber);
    cut(-8,-24,5,12,nut);p(-7,-23,3,7,hide);
    p(-11,-32,3,15,dark);p(-10,-30,1,12,sage);
    p(-7,-32,17,2,k);
    p(8,-31,3,14,pine);
    for(let i=0;i<13;i++){
      const x=9+Math.floor(i*.43);
      p(x,-31+i,9,1,k);p(x+1,-31+i,6,1,glass);p(x+2,-31+i,4,1,i<6?sky:'#6d908c');
      p(x-1,-31+i,1,1,sage);
    }
    p(13,-29,2,3,'#d8e0b6');p(15,-26,1,2,pale);
    p(12,-21,6,1,deep);p(15,-22,4,1,deep);p(19,-23,2,2,k);
    p(6,-20,5,1,metal);p(6,-21,2,3,k);p(5,-22,1,2,k);
    p(-30,-18,22,9,deep);p(-30,-18,21,6,green);
    p(-28,-18,19,1,sun);p(-28,-17,19,1,sage);
    p(-29,-16,3,5,k);p(-29,-16,2,3,'#c04429');p(-29,-16,2,1,'#ff9852');
    p(-11,-19,2,10,pine);p(-11,-17,1,6,sage);
    p(-12,-10,25,2,k);p(-10,-10,20,1,metal);
    p(-31,-11,4,3,k);p(-31,-11,4,1,metal);
    rack();
  }
  function hood(lights){
    cut(9,-20,28,12,k,2);p(10,-19,25,9,dark);p(10,-18,20,5,green);
    p(10,-20,22,2,sage);p(14,-21,17,1,sun);p(21,-21,8,1,pale);
    p(11,-18,17,1,sun);p(22,-17,7,1,sage);
    p(12,-16,2,3,nut);p(12,-16,2,1,brass);
    for(let i=0;i<4;i++)p(17+i*2,-16,1,2,pine);
    // Recessed vertical grille, round lamps, amber side marker and tow loops.
    p(29,-18,7,9,deep);
    for(let i=0;i<3;i++){p(30+2*i,-17,1,6,green);p(30+2*i,-17,1,1,sun)}
    for(const x of [27,35]){
      cut(x,-18,5,6,k);cut(x,-17,4,4,brass);
      p(x+1,-17,2,4,lights?'#ffe780':steel);p(x,-16,4,2,lights?'#fff8c1':pale);
      p(x+1,-17,1,2,'#fffbd6');
      p(x+1,-12,2,1,'#ff9433');
    }
    p(27,-11,13,4,k);p(29,-11,10,2,metal);p(33,-11,6,1,steel);
    p(30,-10,2,3,nut);p(30,-10,2,1,brass);
    for(const x of [-19,20]){
      p(x-9,-14,18,2,deep);p(x-8,-15,16,2,green);
      p(x-7,-15,13,1,sage);p(x-6,-15,5,1,sun);
      for(const dir of [-1,1]){
        p(x+dir*9-1,-13,3,3,dir===1?dark:green);
        p(x+dir*10,-12,1,2,dir===1?pine:sage);
        p(x+dir*9,-11,2,3,deep);
      }
    }
    p(9,-22,4,1,k);cut(11,-26,5,5,k);
    p(12,-25,3,3,green);p(12,-25,3,1,sun);p(12,-24,1,2,sage);
  }
  function door(open){
    // Sweep the rear edge of the door out towards the viewer on a front hinge.
    const left=R(9-17*cos(1.15*open)),width=10-left;
    for(let i=0;i<width;i++){
      const u=i/(width-1),x=9-i,y=R(-19+sin(open*1.15)*13*u);
      const edge=i===width-1||i===0;
      p(x,y,1,11,k);
      if(edge)continue;
      p(x,y,1,1,open>.2?pale:sun);
      p(x,y+1,1,1,sage);
      p(x,y+2,1,5,green);
      p(x,y+7,1,2,dark);
      if(i%2===0&&open>.15)p(x,y+6,1,1,sage);
      if(u>.55&&u<.86){p(x,y+2,1,2,deep);p(x,y+2,1,1,steel)}
      if(u<.18)p(x,y+5,1,1,brass);
    }
    if(open<.1){
      p(-7,-11,14,1,dark);p(-6,-12,9,1,sage);
      p(8,-17,2,1,metal);p(8,-13,2,1,metal);
    }
  }
  function dust(t){
    if(t>2.32)return;
    ctx.save();
    for(let i=0;i<52;i++){
      const birth=i*.032,age=(t-birth)/(.45+.18*sin(i*11));
      if(age<0||age>1)continue;
      const shot=route(birth);
      const dx=shot.x-(i%4===0?-17:23)-age*(7+4*sin(i));
      const dy=shot.y-1-age*(8+8*cos(i*3.7));
      ctx.globalAlpha=(1-age)*(.18+.42*shot.speed);
      const size=R(1+shot.speed*3+age*4);
      cut(dx,dy,size+3,size,i%3===0?'#fae8b8':i%3===1?'#b49965':'#e4cd91');
    }
    ctx.restore();
  }
  function driver(t,x,y,down,moving=false,stride=0,up=false,unarmed=true){
    const stepOff=t>=2.2&&t<2.8?progress(t,2.2,2.8):0;
    Hunter.draw(ctx,{x,y,face:1,down,moving,stride,up,unarmed,stepOff},t);
  }
  function draw(g,t,companion=false){
    ctx=g;
    const pt=route(t),hop=tween(t,2.2,2.76),open=tween(t,1.89,2.28)-tween(t,2.92,3.18);
    const bounce=R(pt.speed*(sin(t*22)+.7*sin(t*38))+(t>1.48&&t<1.94?.8*sin((t-1.48)*14):0));
    g.save();
    g.translate(R(pt.x),R(pt.y));
    cut(-36,-7,79,11,'#392e2351',3);cut(-29,-6,63,9,'#30251e60',3);
    p(-22,0,10,2,'#25191c80');p(17,0,10,2,'#25191c80');
    chassis();
    g.translate(0,bounce);
    cabin();
    if(t<2.2){
      g.save();g.beginPath();g.rect(-8,-30,17,20);g.clip();
      driver(t,0,-3,t>1.94);
      if(t<1.94){p(2,-19,5,2,brass);p(5,-21,2,3,honey);p(6,-21,2,2,'#ffd18c')}
      g.restore();
    }
    hood(t<1.84);
    g.save();
    g.translate(0,-bounce);
    wheel(-19,pt.x/7);wheel(20,pt.x/7);
    g.restore();
    if(t>=2.2&&t<duration){
      const walk=progress(t,3.22,4.83);
      const walkX=progress(walk,0,.7),walkY=progress(walk,.54,1);
      const x=R(-4*tween(t,2.2,2.53)+(spawn.x-park.x+4)*walkX);
      const y=R(-3+14*hop-3*sin(hop*PI)+(spawn.y-park.y-11)*walkY+1.5*tween(t,2.73,2.8)*(1-tween(t,2.8,2.9)));
      if(hop>.2)cut(x-8,9+R((spawn.y-park.y-11)*walkY),17,4,'#35272269');
      if(t>=2.86)door(open);
      driver(t,x,y,t<2.86,walk>0&&walk<1,walk*PI*6,walk>.7,t<3.24);
      if(t<2.86)door(open);
      if(t>=2.86&&t<3.19){
        const lift=R(tween(t,2.91,3.15)*5);
        p(-1,-2,4,3,brass);p(0,-3,3,2,honey);
        p(1,-3-lift,2,2+lift,brass);
        p(1,-4-lift,2,3,nut);p(1,-4-lift,2,1,'#ffc375');
      }
    }else door(open);
    if(companion)Doyun.arrival(g,t);
    g.restore();
    dust(t);
  }
  // Field views of the same jeep. Tyre treads follow distance travelled.
  function endView(c,inside,lights,open,bob){
    const front=c.hy>0;
    cut(-19,-14,39,17,'#32291e58',4);
    cut(-14,-9,29,10,'#25191c88',3);
    for(const j of [-1,1]){
      const x=j*13-4;
      cut(x,-19,9,20,k,2);
      p(x+1,-12,7,10,tire);
      for(let i=0;i<4;i++){
        const y=-12+i*3+Math.floor(c.spin*5)%3;
        p(x+1,y,3,1,rubber);p(x+4,y-1,4,1,glint);
      }
    }
    ctx.save();ctx.translate(0,bob);
    cut(-16,-39,33,34,k,3);cut(-15,-38,31,25,pine,2);
    p(-16,-27,33,15,sage);p(-15,-26,31,11,green);
    cut(-15,-36,31,14,deep,2);p(-13,-35,27,11,glass);
    p(-13,-35,27,2,'#405657');p(-13,-27,27,3,'#3d534b');
    for(let i=0;i<6;i++){
      p(-6-i,-34+i,4,1,'#78988d');p(12-i,-34+i,2,1,sky);
    }
    const side=front?1:-1;
    if(inside){
      ctx.save();ctx.beginPath();ctx.rect(-13,-35,27,12);ctx.clip();
      ctx.translate(side*7,-12);ctx.scale(.81,.81);
      Hunter.draw(ctx,{x:0,y:0,face:side,down:front,up:!front,unarmed:true,cast:0},0);
      ctx.restore();
      if(front){p(4,-25,7,1,k);p(3,-24,2,2,k);p(9,-24,2,2,k)}
    }
    p(-1,-35,2,12,deep);p(0,-35,1,11,sage);
    p(-15,-37,31,2,dark);p(-14,-37,29,1,sun);
    for(const i of [-1,1]){
      cut(i*18-2,-28,5,6,k);p(i*18-1,-27,3,3,front?dark:sky);p(i*18-1,-27,3,1,pale);
      cut(i*14-5,-18,11,9,k,2);
      p(i*14-4,-17,9,3,green);p(i*14-4,-17,9,1,sun);
      p(i*14-4,-14,9,3,dark);
    }
    if(open>.15){
      const w=R(12*open),left=front?15:-15-w;
      cut(left,-24,w+1,13,k);p(left+1,-23,w-1,9,green);
      p(left,-23,w,1,sun);p(left+1,-21,w-1,1,sage);p(left+1,-15,w-1,2,dark);
      p(left+(front?w-4:1),-20,3,1,metal);
    }
    // Luggage bars, oilskin bedroll and leather straps.
    cut(-16,-43,33,7,k,2);p(-14,-42,29,4,sage);p(-14,-42,25,1,sun);
    cut(-14,-49,18,8,nut,2);cut(-13,-48,16,6,hide);
    p(-12,-48,14,2,brass);p(-10,-48,9,1,honey);
    cut(5,-47,9,6,nut);p(6,-46,7,3,hide);p(6,-46,7,1,honey);
    for(const i of [-10,0,8]){p(i,-48,2,7,nut);p(i,-46,2,1,pale)}
    p(-15,-42,31,2,k);p(-13,-42,17,1,steel);p(5,-42,8,1,metal);
    if(front){
      cut(-14,-23,29,16,k,2);p(-13,-22,27,13,dark);p(-13,-22,27,5,green);
      p(-13,-22,27,2,sage);p(-11,-22,19,1,sun);p(-13,-17,27,1,sun);
      for(let i=-6;i<=6;i+=2){p(i,-15,1,6,deep);p(i,-15,1,1,sage)}
      for(const j of [-1,1]){
        const x=j*10;
        cut(x-3,-16,7,7,k,2);cut(x-2,-15,5,5,brass,1);
        cut(x-2,-15,5,4,lights?'#fff8b7':steel);p(x-1,-15,3,2,'#fffbd6');
        p(x-1,-10,3,1,'#ff9c37');
      }
    }else{
      p(-14,-23,29,13,dark);p(-14,-22,29,7,green);p(-13,-22,27,1,sage);
      for(const j of [-1,1]){
        const x=j*12;
        cut(x-2,-17,5,7,k);p(x-1,-16,3,5,'#a43220');
        p(x-1,-16,3,2,lights?'#ff9d46':'#f07542');
        p(x-1,-12,3,1,pale);
      }
      ctx.save();ctx.translate(-2,-11);ctx.scale(1.25,1.25);wheel(0,0);ctx.restore();
      cut(6,-23,5,10,k);p(7,-22,3,8,hide);p(7,-21,3,1,brass);
    }
    cut(-17,-10,35,5,k,1);p(-16,-9,33,2,metal);p(-14,-9,27,1,steel);
    p(-5,-9,11,4,k);p(-4,-9,9,3,'#e7ce82');p(-2,-8,5,1,dark);
    for(const j of [-11,11]){p(j,-9,3,5,k);p(j+1,-8,1,3,rubber)}
    ctx.restore();
  }
  function vehicle(g,c,t,night=0){
    const bob=R(min(1,c.speed/85)*(.75*sin(c.spin*3)+.42*sin(c.spin*5)));
    const ride=c.ride,amt=ride?(ride.enter?ride.t:1-ride.t):+c.driving;
    const open=ride?tween(amt,0,.25)-tween(amt,.7,.96):0;
    const inside=amt>.68,lit=(c.driving||amt>.8)&&night>.08;
    const vertical=abs(c.hy)>.82;
    ctx=g;
    g.save();g.translate(R(c.x),R(c.y));
    if(vertical)endView(c,inside,lit,open,bob);
    else{
      g.save();g.scale(c.hx>=0?1:-1,1);
      cut(-36,-7,79,11,'#392e2351',3);cut(-29,-6,63,9,'#30251e60',3);
      p(-22,0,10,2,'#25191c80');p(17,0,10,2,'#25191c80');
      chassis();g.translate(0,bob);cabin();
      if(inside){
        g.save();g.beginPath();g.rect(-8,-30,17,20);g.clip();
        driver(0,0,-3,false);p(2,-19,5,2,brass);p(5,-21,2,3,honey);p(6,-21,2,2,'#ffd18c');
        g.restore();
      }
      hood(lit);door(open);
      g.translate(0,-bob);wheel(-19,c.spin);wheel(20,c.spin);
      g.restore();
    }
    if(ride&&!inside){
      const u=tween(amt,0,.46),v=tween(amt,.42,.7);
      const ex=vertical?(c.hy>0?24:-24):0;
      const xx=(ride.x-c.x)*(1-u)+ex*u*(1-v*.72);
      const yy=(ride.y-c.y)*(1-u)+(vertical?5:11)*u-18*v-4*sin(v*PI);
      cut(R(xx)-7,R(yy)+1,15,3,'#36292066');
      g.save();g.globalAlpha*=min(1,(.69-amt)*11);
      Hunter.draw(g,{x:xx,y:yy,unarmed:true,up:amt>.42,down:!ride.enter,
        face:xx>ex?-1:1,stepOff:v,stride:u*PI*3,moving:amt<.45,cast:0},t);
      g.restore();
    }
    g.restore();
  }
  function shadow(path,t,sun,car){
    const {x,y}=car||route(t);
    if(car&&abs(car.hy)>.82){
      for(let i=0;i<43;i++)path.rect(R(x-16+sun.dx*i),R(y+sun.dy*i),33,2);
      return;
    }
    for(let z=0;z<36;z++){
      const left=z<28?-33:-26,right=z<19?36:z<31?16:9;
      path.rect(R(x+left+z*sun.dx),R(y+z*sun.dy),right-left,2);
    }
  }
  window.Arrival={duration,cues,park,spawn,camera,tracks,draw,vehicle,shadow};
})();
