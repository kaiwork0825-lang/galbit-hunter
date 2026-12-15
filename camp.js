// Folded canvas, a roll of bedding and a small stone hearth. All units are world pixels.
(() => {
  'use strict';
  const {round:R, floor:F, sin, cos, abs, max}=Math;
  const fire=[
    ['....b...','...ab...','...ab..a','.a.ba..a','.abdb.ba','.bcdbbca','abdedbca','bceeedcb','.deedcb.'],
    ['........','....a...','..a.b...','..abb..a','a.bdb.ba','babdbcba','bcdedbdb','bcdeeeda','.cddedb.'],
    ['.....a..','....ba..','...ab...','..abb.a.','..bdb.ab','abbdccba','abdedcba','bceedddb','.cdeeca.'],
    ['........','...a....','...b..a.','.a.bbaa.','.babdbb.','abcddbba','acdedbcb','bdeeedca','.cdedcb.']
  ];
  const flame={a:'#cf451a',b:'#f5751d',c:'#ffa927',d:'#ffdc4b',e:'#fff9b0'};
  // Scan the sloping side panel once, retaining just the solid colour runs.
  const cloth=[];
  for(let i=0;i<=23;i++){
    const left=max(-30,-19-R(i*.53)),right=i<3?-19+i*5:-3-R((i-3)*.58);
    for(let j=left;j<=right;j++){
      const local=i-(j-left)*.19;
      if(local>20.3)continue;
      const tint=local+(j-left)*.18;
      const color=local<1?'#bfbd73':local<3?'#9fab62':tint<8?'#8d9e5e':
        tint<15?'#738d57':tint<20?'#5d7c52':'#46684b';
      const last=cloth[cloth.length-1];
      if(last&&last[1]===i-24&&last[4]===color)last[2]++;
      else cloth.push([j,i-24,1,1,color]);
    }
  }
  function draw(g,x,y,t,night=0,lit=true) {
    g.save();g.translate(R(x),R(y));
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
    const line=(x,y,u,v,c,w=1)=>{
      const n=max(1,abs(x-u),abs(y-v));
      for(let j=0;j<=n;j++)rect(x+(u-x)*j/n,y+(v-y)*j/n,w,1,c);
    };
    const oval=(x,y,w,h,c)=>{
      for(let j=-h;j<=h;j++){
        const span=R(w*Math.sqrt(1-j*j/(h+.35)**2));
        rect(x-span,y+j,span*2+1,1,c);
      }
    };
    const glow=(x,y,r,strength)=>{
      const light=g.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,'rgba(255,156,45,'+strength+')');
      light.addColorStop(1,'rgba(252,126,30,0)');
      rect(x-r,y-r,2*r,2*r,light);
    };
    const frame=F(t*9),flutter=.5+.25*sin(t*12)+.25*sin(t*23);
    const dark='#2e2826',timber='#70462b',peach='#dda766',rim='#e1cb83';
    // Ground contact, rear guy and ridge.
    oval(-8,-2,20,4,'#382e2457');oval(-7,0,15,2,'#322b2370');
    line(-18,-24,-31,-3,'#ccb279');
    rect(-32,-6,2,5,timber);rect(-32,-6,2,1,peach);
    // Side panel. The pale piping and a few broken seams catch the sun.
    for(const run of cloth)rect(...run);
    line(-19,-24,-30,-4,'#46593b');
    line(-17,-23,-28,-4,'#b7b868');
    line(-10,-21,-21,-3,'#557448');
    line(-9,-20,-20,-3,'#9ba761');
    line(-29,-5,-14,-2,'#3f593e');
    line(-30,-4,-14,-1,'#304833');
    line(-19,-24,-3,-21,rim);
    // Front panel and warm triangular entrance.
    for(let i=0;i<=21;i++){
      const r=R(i*.56),k=R(max(0,i-4)*.49);
      rect(-3-r,-21+i,2*r+1,1,i>18?'#263e32':'#345649');
      if(i>=4)rect(-3-k,-21+i,k*2+1,1,i<12?'#281d21':i<18?'#482924':'#6c3924');
    }
    line(-3,-21,-15,0,'#c5c375');
    line(-2,-21,9,0,'#233c33');
    line(-3,-19,7,0,'#698154',2);
    line(-3,-17,-11,-1,'#759054');
    line(-3,-16,5,0,'#bda45b');
    line(-3,-17,4,0,'#b17532');
    rect(-15,0,25,1,dark);
    // Bedding and the little rug at the threshold.
    rect(-7,-5,6,3,'#7e4329');rect(-7,-5,5,1,'#cf8347');
    rect(-7,-4,2,1,'#f2bf78');rect(-5,-3,7,3,'#ae4e23');
    rect(-5,-3,7,1,'#e89432');rect(-6,-1,9,3,'#8c4830');
    rect(-6,0,9,1,'#df9850');rect(-6,2,9,1,'#412f24');
    for(let i=-6;i<3;i+=2)rect(i,1,1,1,peach);
    // Lashings, guy lines and a pennant on the front pole.
    line(-4,-21,-19,1,'#c6b980');line(-3,-20,12,-2,'#bda870');
    for(let [a,b] of [[-19,1],[12,-2]]){
      rect(a,b-3,2,5,timber);rect(a,b-3,2,1,peach);rect(a,b-1,2,1,'#ecd6a0');
    }
    rect(-4,-28,1,10,timber);rect(-3,-28,1,10,'#aa783f');
    rect(-4,-22,2,2,rim);rect(-4,-28,2,1,'#f5cb73');
    for(let i=0;i<8;i++){
      const yy=-27+R(.55*sin(i*.7-t*3.8))+F(i/5);
      rect(i-2,yy,1,4-F(i/2),'#ac4623');rect(i-2,yy,1,1,'#f5932a');
    }
    // Rolled blanket lashed to the top of a leather pack.
    oval(-22,1,6,1,'#372a256e');
    rect(-26,-5,9,6,dark);rect(-25,-5,7,6,'#79422c');
    rect(-25,-4,7,2,'#9f5a30');rect(-24,-2,5,2,'#53332a');
    rect(-22,-3,1,2,'#e1b259');rect(-27,-8,10,4,'#48342a');
    rect(-27,-8,9,3,'#ac763d');rect(-26,-8,8,1,'#e8b668');
    rect(-26,-7,1,1,'#65422e');rect(-24,-8,1,3,'#60402c');rect(-20,-8,1,3,'#60402c');
    // Warm light inside the canvas and a lantern at the opening.
    rect(4,-10,1,6,dark);rect(5,-10,2,1,dark);
    rect(5,-9,3,5,'#603722');rect(5,-8,3,3,'#ec8723');
    rect(6,-8,1,2,'#fff7a3');
    glow(6,-7,7,.16+night*(.42+flutter*.12));
    glow(-1,-4,9,.06+night*.40);
    // Stone fire ring, split logs and a looping flame.
    oval(19,-3,8,3,'#42332b87');oval(19,-3,6,2,'#502820');
    if(lit)glow(19,-5,10,.21+.12*flutter+.22*night);
    for(let i=0;i<10;i++){
      const a=i*.628, xx=R(18+6*cos(a)),yy=R(-4+3*sin(a));
      rect(xx,yy,3,2,'#54423a');rect(xx,yy,2,1,i%2?'#c8b088':'#a38d69');
    }
    line(15,-5,22,-3,'#6e331d',2);line(16,-3,22,-6,'#533025',2);
    rect(15,-4,2,2,'#e89746');rect(21,-3,2,2,'#bb743c');
    if(!lit){g.restore();return}
    fire[frame%4].forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(flame[row[i]])rect(15+i,-12+j,1,1,flame[row[i]]);
    });
    for(let i=0;i<5;i++){
      const rise=(t*.54+i*.2)%1,side=rise*6+1.7*sin(t*2.4+i);
      rect(19+side,-10-rise*17,2+F(rise*3),2+F(rise*2),'rgba(242,229,203,'+(.34*(1-rise))+')');
      const ember=(t*1.4+i*.225)%1;
      if(ember<.78)rect(19+sin(t*3+i*2)*3+ember,-7-ember*14,1,1,ember<.38?'#fff376':'#ffa839');
    }
    g.restore();
  }
  function outpost(g,c,t,night=0){
    g.save();g.translate(R(c.x),R(c.y));
    const p=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(R(x),R(y),w,h)};
    const chest=()=>{
      p(-37,-1,16,3,'#36282069');p(-37,-9,14,10,'#402822');
      p(-36,-8,12,8,'#814328');p(-36,-6,12,2,'#b86b38');
      p(-36,-9,12,2,'#d1924f');p(-36,-9,12,1,'#f0c571');
      p(-36,-5,12,1,'#453126');
      for(const x of [-34,-27]){
        p(x,-9,2,9,'#57403a');p(x,-9,2,1,'#d4ad66');p(x,-6,1,2,'#b38a50');
      }
      p(-31,-6,2,3,'#eaae47');p(-31,-6,2,1,'#ffe19a');
    };
    // A carved trail sign and stacked split wood identify an unused site.
    p(29,0,9,2,'#2d251e64');p(30,-27,4,28,'#563724');p(30,-26,2,26,'#95663b');p(30,-27,4,1,'#d8ac69');
    p(22,-24,20,12,'#402e22');p(23,-24,18,10,'#885131');
    p(24,-24,15,1,'#efbf70');p(24,-23,16,1,'#aa7142');p(24,-15,16,1,'#643d2b');
    for(let i=0;i<6;i++){
      p(32-i,-21+i,i*2+1,1,'#ffdc7d');
      if(i>2)p(35-i,-21+i,i*2-5,1,'#603824');
    }
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
      const x=24+i*4+j*2,y=-3-j*3;
      p(x,y,7,4,'#503326');p(x+1,y,5,1,'#c1844b');
      p(x+3,y+1,3,3,'#ab6a39');p(x+3,y+1,2,2,'#f4c581');
    }
    if(c.built)draw(g,0,0,t,night,c.fire>0);
    else{
      for(let j=0;j<7;j++){
        p(-23-j,-7+j,31+2*j,1,j<2?'#c1a46849':'#43332648');
        if(j%2)p(-14,-7+j,14,1,'#c5a06647');
      }
      for(let i=0;i<6;i++){
        const x=-28+(i%3)*16,y=-8+F(i/3)*10;
        p(x,y,2,3,'#71482c');p(x,y,2,1,'#f6d890');
      }
      p(-16,-6,18,6,'#433025');p(-15,-7,16,6,'#797b48');p(-14,-7,14,2,'#bcb467');
      p(-15,-5,16,2,'#5b633d');
      for(const x of [-12,-4]){p(x,-7,2,6,'#5f3928');p(x,-7,2,2,'#b57c43')}
      p(13,-5,12,5,'#53372d');
      for(let i=0;i<10;i++){
        const a=i*.628,xx=R(17+6*cos(a)),yy=R(-4+3*sin(a));
        p(xx,yy,3,2,'#534238');p(xx,yy,2,1,i%2?'#c8b088':'#9f9275');
      }
    }
    chest();g.restore();
  }
  window.Campsite={draw,outpost};
})();
