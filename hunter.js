// Hand-pixelled hunter. Feet are the origin for movement and depth sorting.
(() => {
  'use strict';
  const inks={
    x:'#271c21', a:'#43262b', b:'#66342b', c:'#94452a', d:'#c05a26',
    e:'#e8801c', f:'#ffa925', h:'#ffd34b', l:'#fff198',
    k:'#4e261e', m:'#995234', n:'#d68949', o:'#ffc377', p:'#ffe1a1',
    q:'#2e2430', r:'#48313a', s:'#704238', v:'#bc7845', w:'#fff1c6',
    y:'#b22d19', z:'#f1511b'
  };
  const rows=arr=>arr.map(line=>[...line].map(k=>inks[k]));
  const back=rows([
    '.......bfffb.....',
    '......dhlhhfe....',
    '.....dhhhfffe....',
    '.....fhfffffed...',
    '....bfhffffeec...',
    '....cfeeeedddd...',
    '...bddccbbccccc..',
    '....cbbkkkkkbo...',
    '.....bbbbbbbm....',
    '....yzzzzzzzy....',
    '...hhbbaaabbeh...',
    '..hfvvvvvvvvbfh..',
    '.hefssssssssbef..',
    '.feavvvvvvvvbde..',
    '.ebrsrrvvrrrsbc..',
    '.barrrrrrrrrrab..',
    '.aarsrrnnrrsraa..',
    '..arsrrrrrrsrba..',
    '...rqqqqqqqqq....',
    '...cbbbbbbbbbb...',
    '...bbbaaaabbbb...'
  ]);
  const turn=rows([
    '......bfffb......',
    '.....dhlhhfe.....',
    '....dhhhfffe.....',
    '....fhfffffed....',
    '...bfhffffeee....',
    '...cfeeeeffffhh..',
    '...bddccbbcccd...',
    '....cbbkbmopx....',
    '....bbbbknppno...',
    '....ayzzzzzny....',
    '..vvsbbbeeeec....',
    '.vsssvbbhffed....',
    '.vsvvvbahhfeeb...',
    '.rsrrrbbffeeec...',
    '.rsnrradeeeecc...',
    '.rsrrrbccdcccc...',
    '.rsrrrattaavab...',
    '.qrrrqbcbcbcab...',
    '..qqqacbbbbbb....',
    '...bbbbbaaabb....',
    '...abbaaaabb.....'
  ].map(s=>s.replace(/t/g,'a')));
  const face=rows([
    '......bfffb......',
    '.....dhlhhfe.....',
    '....dhhhfffe.....',
    '....fhfffffed....',
    '...bfhffffeeed...',
    '...cfffffffefe...',
    '...dhhhhhhhhhfe..',
    '....bkoppppok....',
    '....bopxppxoo....',
    '.....moppppn.....',
    '....yzzzzzzzy....',
    '...fheyyyzyhf....',
    '..ffbbfeeeebfe...',
    '..eebefevdebed...',
    '..dcbeeeddebcd...',
    '..bbdddddddcbb...',
    '..aaabbbvvbbaa...',
    '...bcccaaaacc....',
    '...cbbbbbbbbb....',
    '...bbbaaaabbb....'
  ]);
  function draw(g,player,t){
    const p=player, {round,cos,sin,abs,max}=Math;
    const x=round(p.x),y=round(p.y),moving=p.moving;
    const f=p.face;
    const kicking=p.cast>0;
    const art=p.up&&p.cast<.01?back:p.down&&p.cast<.01?face:turn;
    const step=moving?sin(p.stride)*2.65:0;
    const bob=moving?round(abs(step)*.45):sin(t*2.7)>.5?1:0;
    g.save();g.translate(x,y);g.scale(f,1);
    const put=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)};
    const line=(x,y,xx,yy,col,w=1)=>{
      let d=max(1,abs(x-xx),abs(y-yy));
      for(let j=0;j<=d;j++)put(x+(xx-x)*j/d,y+(yy-y)*j/d,w,1,col);
    };
    const rise=round(6*sin(p.roll*Math.PI));
    if(p.roll>0) {
      g.translate(0,-10-rise);g.rotate(-Math.round(p.roll*10)*Math.PI/5);g.translate(0,10);
    }
    for(let j of [-1,1]){
      const off=p.stepOff||0;
      const lift=off?round((j>0?6:3)*(1-off)):round(max(0,-j*step*.77));
      const tx=round(j*3+(p.up||p.down?0:j*step*.85));
      put(tx-2,-7-lift,4,5,inks.b);
      put(tx-2,-4-lift,4,3,inks.a);
      put(tx-2,-2-lift,4+(p.up?0:1),2,inks.x);
      put(tx-2,-4-lift,3,1,inks.m);
    }
    let yy=-26-bob+(p.sneak?3:0),xx=-8;
    if(p.cast>.1)xx--;
    if(art!==face){
      let flap=round(sin(7*t)*1.3);
      line(-2,yy+9,-7,yy+10+flap,inks.y,3);
      line(-6,yy+10+flap,-10-(moving?2:0),yy+10,inks.z,3);
      put(-9,yy+11,4,2,inks.y);
    }
    art.forEach((row,j)=>row.forEach((c,i)=>{if(c)put(xx+i,yy+j,1,1,c)}));
    if(p.unarmed){g.restore();return}
    const grip=art===back?8:art===face?7:7;
    let handX=grip+(kicking?3:0),handY=yy+15+(kicking?-2:1);
    if(art===turn) {
      put(0,yy+12,4,4,inks.e);put(0,yy+12,3,2,inks.h);
      line(3,yy+14,handX,handY-1,inks.b,3);
      line(3,yy+13,handX-1,handY-2,inks.f,2);
    }
    // Small recurved silhouette and gold tips.
    let topX=handX-2,lowX=handX-(kicking?2:4);
    line(topX,handY-8,handX-(kicking?6:3),handY, '#ffefb2');
    line(lowX,handY+8,handX-(kicking?6:3),handY, '#ffefb2');
    for(let j=-7;j<=7;j++){
      let a=handX+round(1.5-j*j*.079-(kicking?0:j*.14));
      put(a,handY+j,2,1,inks.a);
      if(abs(j)>2)put(a,handY+j,1,1,inks.n);
    }
    put(topX,handY-8,2,2,inks.h);put(lowX,handY+7,2,2,inks.h);
    put(handX-1,handY-1,4,3,inks.k);put(handX,handY-1,2,1,inks.o);
    if(kicking){put(1,handY,14,1,inks.w);put(13,handY-1,2,3,inks.w)}
    g.restore();
  }
  // The work pose is assembled from independently animated head, sleeves,
  // legs, hip bag and leather layers. All pieces are anchored at the boots.
  const bowed=rows([
    '....bfffb......',
    '...dhlhhfe.....',
    '..dhhhfffe.....',
    '..fhfffffed....',
    '.bfhffffeee....',
    '.cfeeeeeeffe...',
    '.bddccbbccffhh.',
    '..cbbkbmopccffh',
    '..bbbbknppx....',
    '...yybbnooo....',
    '....zyyymm.....'
  ]);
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
  function drawWork(g,player,elapsed) {
    const {round:R,abs,min,max,sin,cos,PI}=Math;
    const t=elapsed;
    function ease(from,to) {
      const n=min(1,max(0,(t-from)/(to-from)));
      return n*n*(3-2*n);
    }
    g.save();
    g.translate(R(player.x),R(player.y));
    g.scale(player.face,1);
    const put=(x,y,w,h,c)=>{g.fillStyle=inks[c]||c;g.fillRect(R(x),R(y),w,h)};
    const sprite=(art,x,y)=>{
      art.forEach((row,j)=>row.forEach((c,i)=>{if(c)put(x+i,y+j,1,1,c)}));
    };
    function stroke(x,y,u,v,diam,c) {
      const n=max(1,abs(u-x),abs(v-y)),r=diam>>1;
      for(let i=0;i<=n;i++)put(x+(u-x)*i/n-r,y+(v-y)*i/n-r,diam,diam,c);
    }
    function glint(x,y,size) {
      put(x-size,y,size*2+1,1,'h');put(x,y-size,1,size*2+1,'h');
      put(x,y,1,1,'w');
    }
    const low=ease(0,.5)-ease(10.14,11.36);
    const reach=ease(.16,.54)-ease(10.14,10.7);
    const phase=2*PI*((t-.5)*1.46+.08*sin(t*4));
    const push=.5-.5*cos(phase);
    const lean=R(reach*(2+2*push)),dip=R(reach*push);
    const gather=ease(10,10.27),lift=ease(10.25,10.62);
    const tuck=ease(10.58,10.93),drop=ease(10.93,11.15);
    const hip=-8+R(low*4),bagX=-2,bagY=hip-2-R(tuck);
    const headX=lean+R(reach*2),headY=-26+R(7*low)+dip;
    const shoulder=lean+1,sy=hip-5+dip;

    // Open the hide flat during the kneel, then gather its edges for lifting.
    if(t>.28&&t<10.25) {
      const spread=ease(.28,.54)-gather;
      const w=R(4+spread*3),h=R(5+2*spread);
      g.save();g.beginPath();g.rect(13-w,-h+1,2*w+1,h+1);g.clip();
      sprite(hide,6,-6);g.restore();
    }
    // Rear heel turns out as the knee touches the ground.
    const heel=-3-R(5*low),knee=3+R(low*2);
    stroke(-2,hip+1,heel+1,-3,4,'b');
    stroke(-1,hip,-2+R(low*2),-3,4,'c');
    put(heel-2,-4,4,3,'a');put(heel-2,-2,5,2,'x');put(heel-2,-4,3,1,'m');
    if(low>.3)put(heel,-3,R(9*low),3,'a');
    stroke(1,hip,knee,-6,4,'c');put(knee-1,-7,3,2,'m');
    put(knee-2,-5,4,4,'a');put(knee-2,-2,5,2,'x');put(knee-2,-4,4,1,'m');

    // The far sleeve holds the leather in place.
    const farX=R(5+reach*10),farY=R(hip-1+reach);
    stroke(shoulder+2,sy,farX,farY,3,'b');
    stroke(shoulder+1,sy-1,farX-1,farY-1,2,'d');
    put(farX-1,farY-1,4,2,'a');put(farX,farY-1,2,1,'o');
    stroke(0,hip-2,lean,sy-2,7,'d');put(-4,hip,9,2,'b');put(-4,hip-1,9,1,'a');
    // Backpack and fluttering scarf keep the familiar silhouette.
    const bx=R(lean*.46)-7,by=hip-10+dip;
    put(bx,by+1,6,9,'q');put(bx+1,by,5,8,'r');put(bx,by+1,6,1,'v');
    put(bx,by+3,6,1,'s');put(bx+2,by+4,2,1,'n');
    stroke(headX-1,headY+9,bx-2,by+R(1.5*sin(t*7)),2,'y');
    put(bx-3,by+R(1.5*sin(t*7))-1,4,1,'z');
    put(headX-4,headY+9,8,3,'y');put(headX-3,headY+9,7,1,'z');
    if(reach>.45)sprite(bowed,headX-7,headY);
    else sprite(turn.slice(0,10),headX-8,headY);

    // Work on the downstroke, lift the hand slightly on the return.
    const bundleX=R(13-lift*4-tuck*(9-bagX));
    const bundleY=R(-3-lift*9-tuck*3+drop*(bagY+17));
    const hx=t<10?R(4+reach*(4+6*push)):bundleX-2;
    const hy=t<10?R(hip-1+reach*(1+min(0,2*sin(phase)))):bundleY+2;
    const ex=R((shoulder+hx)*.5-1),ey=R((sy+hy)*.5+1);
    put(bagX-4,bagY-1,9,4,'x');
    if(t>=10.72&&t<11.16)put(bagX-3,bagY-3,7,2,'m');
    if(t<10&&reach>.65){
      put(hx+1,hy+1,2,2,'s');put(hx+1,hy+2,4,1,'q');
      put(hx+1,hy+1,4,1,'w');
      if(sin(phase)>.5) {
        put(hx+5,hy,1,1,'p');put(hx+6,hy-2,1,1,'n');
        if(push>.48&&push<.74)glint(hx+4,hy-1,1);
      }
    }
    const handX=R(hx+(5-hx)*ease(11.13,11.36));
    const handY=R(hy+(-10-hy)*ease(11.13,11.36));
    stroke(shoulder,sy,ex,ey,5,'b');stroke(shoulder,sy-1,ex,ey-1,4,'e');
    stroke(shoulder,sy-1,ex,ey-1,2,'h');
    stroke(ex,ey,handX,handY,3,'b');stroke(ex,ey-1,handX,handY-1,2,'f');
    if(t>=10.15&&t<11.15){
      sprite(folded,bundleX-4,bundleY-3);
      if(t>10.43&&t<10.88)glint(bundleX+4,bundleY-3,t<10.65?1:2);
    }
    put(handX-1,handY-1,3,2,'k');put(handX,handY-1,2,1,'o');
    sprite(pouch,bagX-4,bagY);
    if(t<10.72||t>11.15){
      put(bagX-3,bagY,7,2,'m');put(bagX-1,bagY+1,2,2,'a');put(bagX-1,bagY+1,2,1,'h');
    }
    if(t>11.08){
      glint(bagX+4,bagY-1-R(5*ease(11.08,11.4)),t<11.27?2:1);
      if(t<11.31)glint(bagX-5,bagY-2,1);
    }
    g.restore();
  }
  // Looking almost straight down, with the brim tilted toward the print.
  const peering=rows([
    '....bffb.......',
    '..dfhlhfe......',
    '.dhhhfffed.....',
    '.fhfffffeed....',
    'bfeffffffed....',
    'cedddceeeffe...',
    'bcbbbbbcdeffh..',
    'cbkkkbmmnceffh.',
    '.bbkkbnopncefh.',
    '..yybbnopxmeffh',
    '...zyynooo..dhh',
    '......bmm......'
  ]);
  const tippedPack=rows([
    '....vvv..',
    '...vsssv.',
    '..vsvvvsb',
    '.vsvrrrvb',
    '.rsrnrrsb',
    'qrsrrrrb.',
    'qrrsrrb..',
    'qrrrrb...',
    '.qqqb....'
  ]);
  const profile=turn.slice(0,10);
  function inspect(g,player,t,progress=0) {
    if(progress<=.04||progress>=.96)return draw(g,player,t);
    const {round:R,abs,min,max,sin}=Math;
    function ease(a,b) {
      const v=max(0,min(1,(progress-a)/(b-a)));
      return v*v*(3-2*v);
    }
    const low=ease(.04,.36)-ease(.68,.96);
    const lean=ease(.1,.43)-ease(.62,.89);
    const reach=ease(.15,.45)-ease(.57,.79);
    const brush=ease(.42,.61);
    const start=player.sneak?3:0;
    const hip=-8+R(start+(4-start)*low);
    const shoulder=1+R(5*lean),sy=hip-5+R(lean);
    const hx=R(7*lean),hy=-26+R(start+(6-start)*low+lean);
    g.save();g.translate(R(player.x),R(player.y));g.scale(player.face,1);
    const put=(x,y,w,h,c)=>{g.fillStyle=inks[c]||c;g.fillRect(R(x),R(y),w,h)};
    const stamp=(image,x,y)=>image.forEach((row,j)=>row.forEach((c,i)=>{if(c)put(x+i,y+j,1,1,c)}));
    function stroke(x,y,u,v,w,c) {
      const n=max(1,abs(u-x),abs(v-y)),r=w>>1;
      for(let i=0;i<=n;i++)put(x+(u-x)*i/n-r,y+(v-y)*i/n-r,w,w,c);
    }
    // One knee rests on the ground. The far hand braces on the other knee.
    const heel=-3-R(5*low),knee=3+R(2*low);
    stroke(heel,-3,-2,-3,4,'a');
    stroke(-2,hip,-2,-3,4,'b');
    if(low>.62){put(-4,-3,5,2,'b');put(-3,-1,4,1,'a')}
    put(heel-2,-3,4,1,'m');put(heel-2,-2,5,2,'x');
    stroke(0,hip,knee,-6,4,'c');
    put(knee-1,-7,3,2,'m');put(knee-2,-5,4,4,'a');
    put(knee-2,-4,4,1,'m');put(knee-2,-2,5,2,'x');
    stroke(shoulder+1,sy,knee+1,-7,3,'b');
    stroke(shoulder+1,sy,knee+1,-8,2,'d');
    put(knee+1,-7,2,1,'n');
    stroke(0,hip-2,shoulder,sy-2,7,'d');
    put(-4,hip-1,8,2,'b');put(-4,hip-1,7,1,'a');
    const flap=R(sin(t*7));
    stroke(hx-1,hy+10,-8,hip-8+flap,2,'y');
    put(-10,hip-9+flap,4,1,'z');
    stamp(tippedPack,-8+R(lean),hip-11);
    put(hx-5,hy+9,8,3,'y');put(hx-4,hy+9,7,1,'z');
    if(lean>.68)stamp(peering,hx-7,hy);
    else if(lean>.14)stamp(bowed,hx-7,hy);
    else stamp(profile,hx-8,hy);

    // Part the grass once with two fingertips, then pause before standing.
    const wrist=R(6+(4+2*brush)*reach);
    const wy=R((hip-2)*(1-reach)-2*reach);
    const elbow=R((shoulder+wrist)*.5-1),ey=R((sy+wy)*.5+1);
    stroke(shoulder-2,sy,elbow,ey,5,'b');
    stroke(shoulder-2,sy-1,elbow,ey-1,4,'e');
    stroke(shoulder-2,sy-1,elbow,ey-1,2,'h');
    stroke(elbow,ey,wrist,wy,3,'b');
    stroke(elbow,ey-1,wrist,wy-1,2,'f');
    put(wrist-1,wy-1,3,2,'a');put(wrist,wy-1,2,1,'n');
    put(wrist+1,wy,2,1,'o');put(wrist+2,wy+1,1,1,'p');
    g.restore();
  }
  window.Hunter={draw,drawWork,inspect};
})();
