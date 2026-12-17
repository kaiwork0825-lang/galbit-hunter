// Hand-pixelled hunter. Feet are the origin for movement and depth sorting.
(() => {
  'use strict';
  const inks={
    x:'#271c21', a:'#43262b', b:'#66342b', c:'#94452a', d:'#c05a26',
    e:'#e8801c', f:'#ffa925', h:'#ffd34b', l:'#fff198',
    k:'#4e261e', m:'#995234', n:'#d68949', o:'#ffc377', p:'#ffe1a1',
    q:'#2e2430', r:'#48313a', s:'#704238', v:'#bc7845', w:'#fff1c6',
    y:'#b22d19', z:'#f1511b',
    U:'#20202a', G:'#454854', S:'#929999', I:'#d9d5b7', T:'#edac50'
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
  // A single pixel silhouette across the coat in profile and over the
  // pack from behind. Shift whole columns to keep the outlines crisp.
  const rifle=rows([
    '......UU...UU............',
    '......USSSGSU............',
    '......UUUGUUU..........U.',
    '........UU.UUUUUUUUUUUUUU',
    'UUU..UUUGSSGGTSSSSSSSSSGU',
    'UvnvvvvmUGGGUUUUUUUUUUUUU',
    'UmmsUUUUTmmmvnmmU........',
    'UssU..UrUUUUUUUU.........',
    'UUU...UU.................'
  ]);
  function carry(put,x,y,tilt,etched=false){
    rifle.forEach((row,j)=>row.forEach((c,i)=>{
      if(c)put(x+i,y+j+Math.round((i-6)*tilt),1,1,c);
    }));
    if(etched){
      const dot=(i,j,c)=>put(x+i,y+j+Math.round((i-6)*tilt),1,1,c);
      for(const i of [0,3]){dot(i,5,'#ffe796');dot(i+1,6,'#c08031');dot(i+2,5,'#ffe796')}
      for(const i of [16,19,23]){dot(i,3,'#eabd67');dot(i,4,'#a56c39')}
      for(let i=25;i<29;i++){dot(i,3,inks.U);dot(i,4,inks.G)}
      dot(28,2,'#facf71');
    }
  }
  function draw(g,player,t){
    const p=player, {round,sin,abs,max}=Math;
    const x=round(p.x),y=round(p.y),moving=p.moving;
    const f=p.face;
    const kicking=p.cast>0;
    const art=p.up&&p.cast<.01?back:p.down&&p.cast<.01?face:turn;
    const running=moving&&p.running;
    const step=moving?sin(p.stride)*(running?4.2:2.65):0;
    const bob=moving?round(abs(step)*(running?.59:.45)):sin(t*2.7)>.5?1:0;
    g.save();g.translate(x,y);g.scale(f,1);
    const put=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)};
    const line=(x,y,xx,yy,col,w=1)=>{
      let d=max(1,abs(x-xx),abs(y-yy));
      for(let j=0;j<=d;j++)put(x+(xx-x)*j/d,y+(yy-y)*j/d,w,1,col);
    };
    for(let j of [-1,1]){
      const off=p.stepOff||0;
      const lift=off?round((j>0?6:3)*(1-off)):round(max(0,-j*step*.77))+(running&&bob===2?1:0);
      const tx=round(j*3+(p.up||p.down?0:j*step*.85));
      if(running)line(j*2-2,-9-bob,tx-2,-5-lift,inks.b,4);
      put(tx-2,-7-lift,4,5,inks.b);
      put(tx-2,-4-lift,4,3,inks.a);
      put(tx-2,-2-lift,4+(p.up?0:1),2,inks.x);
      put(tx-2,-4-lift,3,1,inks.m);
    }
    let yy=-26-bob+(p.sneak?3:0),xx=-8+(running&&art===turn?1:0);
    if(p.cast>.1)xx--;
    if(art!==face){
      let flap=round(sin((running?15:7)*t)*1.3);
      line(-2,yy+9,-7,yy+10+flap,inks.y,3);
      line(-6,yy+10+flap,-10-(running?5:moving?2:0),yy+(running?8:10),inks.z,3);
      put(-9,yy+11,4,2,inks.y);
    }
    art.forEach((row,j)=>row.forEach((c,i)=>{if(c)put(xx+i,yy+j,1,1,c)}));
    if(p.unarmed){g.restore();return}
    const swing=running?round(step*.22):0;
    if(art===back){
      carry(put,-10,yy+10+swing,-.61,p.etched);
      put(5,yy+13,4,4,inks.a);put(6,yy+13,3,2,inks.f);put(7,yy+15,2,1,inks.o);
    }else{
      const front=art===face;
      const ax=front?-10:kicking?-3:-2+swing,ay=yy+(kicking?6:front?12:10);
      const slope=kicking?0:front?-.24:running?-.14:-.2;
      const hand=(x,y)=>{
        put(x-1,y,4,3,inks.a);put(x,y,3,2,inks.n);put(x,y,2,1,inks.p);
      };
      const wrist=ay+6+round(9*slope);
      line(front?4:5,yy+15,ax+14,wrist+1,inks.b,3);
      line(front?4:5,yy+14,ax+14,wrist,inks.f,3);
      carry(put,ax,ay,slope,p.etched);
      hand(ax+14,wrist);
      const sx=front?-6:0;
      put(sx,yy+12,4,4,inks.e);put(sx,yy+12,3,2,inks.h);
      line(sx,yy+15,ax+5,ay+7,inks.b,3);line(sx,yy+14,ax+5,ay+6,inks.f,3);
      hand(ax+6,ay+6);
    }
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
  // The hands meet the turning handle, lift a finished joint overhead,
  // or let it droop as the hunter slumps. The boots stay planted.
  function cooking(g,c,open,lift){
    const {sin,round:R,max,min,PI}=Math;
    const r=(x,y,w,h,k)=>{g.fillStyle=inks[k]||k;g.fillRect(R(x),R(y),w,h)};
    const stamp=(a,x,y)=>a.forEach((row,j)=>row.forEach((v,i)=>{if(v)r(x+i,y+j,1,1,v)}));
    function arm(x,y,u,v,w=4){
      const n=max(1,Math.hypot(u-x,v-y));
      for(let j=0;j<=n;j++)r(x+(u-x)*j/n-2,y+(v-y)*j/n-1,w,w,'b');
      for(let j=0;j<=n;j++)r(x+(u-x)*j/n-1,y+(v-y)*j/n-1,w-1,w-1,'e');
      for(let j=0;j<=n;j++)r(x+(u-x)*j/n-1,y+(v-y)*j/n-1,2,1,'h');
      r(u-1,v-1,4,3,'k');r(u,v-1,3,2,'o');
    }
    const win=c.outcome==='roast',burn=c.outcome==='char',early=c.outcome==='early';
    const turning=c.stage==='song',cheer=win?lift:0,sad=burn?lift:0;
    const liftOff=cheer*max(0,sin((c.time-.2)*PI/.49))*(c.time<.71?1:0);
    const bend=R(4*open*(1-cheer)+sad*2),base=R(-liftOff*4);
    const x=R(open*(1-cheer)),y=-26+bend+base;
    r(-5,-1,10,2,'#331e226b');
    // Feet spread and knees bend when the cook crouches.
    for(const j of [-1,1]){
      const a=R(j*(3+open+cheer));
      r(a-2,base-7,4,6,'b');r(a-2,base-4,4,2,'a');r(a-2,base-4,3,1,'m');
      r(a-2,base-2,5,2,'x');
    }
    if(open>.25&&!cheer){
      r(-5,-3,5,3,'a');r(3,-6,4,2,'m');
    }
    if(cheer>.18){
      stamp(face,x-8,y);
      r(-5,y+8,10,2,'p');
      for(const i of [-3,2]){r(i-1,y+8,3,1,'x');r(i,y+7,1,1,'x')}
      r(-1,y+9,3,2,'a');r(0,y+10,2,1,'z');
      arm(-4,y+13,-6-4*cheer,y+15-8*cheer);
    }else{
      r(-10,y+10+sin(c.age*5),8,2,'z');
      stamp(turn.slice(10),x-8,y+10);
      if(sad>.3||early&&lift>.3){
        stamp(bowed,x-5,y+1);
        r(x+5,y+7,3,2,'o');r(x+6,y+8,2,1,'a');
        r(x+7,y+10,1,1,'b');
        if(sad>.6){
          const dy=R((c.time*6)%10);
          r(x+8,y+9+dy,1,2,'#94dbe0');r(x+7,y+11+dy,2,1,'#d7ebcb');
          for(let i=0;i<3;i++)r(x-7+i*3,y-4-(i%2)*2,1,4,'#756b8d');
        }
      }else stamp(turn.slice(0,10),x-8,y);
    }
    const grip=turning?sin(c.time*4.2):0;
    const handX=R(5+3*open+2*cheer+sad);
    const handY=R(y+15-8*open+grip-5*cheer+8*sad+(early?lift*5:0));
    if(lift>.18&&c.outcome){
      const tilt=win?-.41:burn?1.5:1;
      const px=handX+(win?3:7),py=handY+(win?-8:burn?1:-1);
      CampArt.icon(g,early?'raw':c.outcome,px,py,win?.92:.72,tilt);
      if(cheer>.78){
        for(let i=0;i<7;i++){
          const a=i*PI/4.4+c.time*.56;
          const xx=px+R(14*Math.cos(a)),yy=py+R(12*sin(a));
          if(sin(c.time*8+i*7)<-.36)continue;
          r(xx-1,yy,3,1,'h');r(xx,yy-1,1,3,'h');r(xx,yy,1,1,'w');
        }
      }
    }
    arm(x+(win?5:1),y+13,handX,handY);
  }
  function bandage(g,p,t){
    const {round:R,sin,cos}=Math;
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
    g.save();g.translate(R(p.x),R(p.y));g.scale(p.face,1);
    draw(g,{x:0,y:0,face:1,down:true,up:false,cast:0,moving:false,unarmed:true,sneak:true},t);
    const wrap=t*Math.PI*5;
    r(-7,-10,9,5,'#582a1b');r(-6,-10,7,3,'#d6802c');r(-3,-11,4,4,'#9c4831');
    for(let j=0;j<Math.min(4,1+t*3);j++)r(-3+j,-11+j%2,1,5,j%2?'#ffedb5':'#e4c997');
    const x=1+4*cos(wrap),y=-10+4*sin(wrap);
    r((6+x)*.5-2,y-2,5,5,'#6e3020');r(x-2,y-2,5,4,'#e5b06a');r(x-1,y-2,3,2,'#ffefce');
    for(let j=0;j<3;j++){
      const u=(t*.92+j/3)%1;
      const a=10+j*3,b=-16-u*18;
      if(u>.8)continue;
      r(a-2,b,5,1,'#fef5c3');r(a,b-2,1,5,'#fef5c3');
    }
    g.restore();
  }
  function provision(g,p,a){
    if(a.type==='bandage'){bandage(g,p,a.time);return}
    const {min,max,round:R,sin,PI}=Math,t=a.time;
    const r=(x,y,w,h,c)=>{g.fillStyle=inks[c]||c;g.fillRect(R(x),R(y),w,h)};
    const filling=a.type==='fill',drink=a.key==='water';
    const reach=min(1,t/.26,max(0,(a.duration-t)/.24));
    const swing=.5+.5*sin(t*14);
    const b=R((filling?4:-swing)*reach);
    g.save();g.translate(R(p.x),R(p.y));g.scale(p.face,1);
    draw(g,{x:0,y:0,face:1,down:!filling,up:false,cast:0,moving:false,unarmed:true,sneak:filling},0);
    const x=R(6+reach*(filling?5:-4)),y=R(-9+reach*(filling?6:-7)+b*.3);
    const sx=filling?3:5,sy=filling?-9:-12;
    for(let k=0;k<=6;k++){
      const xx=R(sx+(x-sx)*k/6),yy=R(sy+(y-sy)*k/6);
      r(xx-1,yy-1,3,4,'b');r(xx-1,yy-1,3,3,'f');r(xx-1,yy-1,2,1,'h');
    }
    CampArt.icon(g,a.key,x+(filling?1:2),y-1,drink?.43:.48,
      filling?.43:drink?-1.9*reach:reach*-.48);
    r(x-1,y+1,3,2,'a');r(x-1,y+1,2,1,'o');
    if(reach>.7)for(let i=0;i<4;i++){
      const u=(.3*i+t*2.1)%1;
      r(x+2+sin(i*5)*u*6,y+u*6+(filling?0:1),1,1,drink?'#afe9eb':'h');
    }
    g.restore();
  }
  window.Hunter={draw,drawWork,inspect,cooking,provision};
})();
