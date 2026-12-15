// One continuous wetland. Paint the terrain once and keep the flexible
// foliage on separate pixel layers, so wind never distorts the ground.
(() => {
  'use strict';
  const VW=480,VH=270,W=VW*2,H=VH*2, {round:R, floor:F, abs:A, sin:S, cos:K, sqrt:Q, min, max}=Math;
  let seed=8312;
  const rand=()=> ((seed=Math.imul(1664525, seed)+1013904223>>>0) / 4294967296);
  const rnd=(a,b)=>a+F(rand()*(b-a+1)), choose=t=>t[F(rand()*t.length)];
  const bound=(x,a,b)=>x<a?a:x>b?b:x;
  const noiseTable=Float32Array.from({length:65536},()=>rand()-.5);
  function noise(x,y) {
    const i=F(x), j=F(y), u=i&255, v=(i+1)&255, p=(j&255)<<8, q=((j+1)&255)<<8;
    let a=x-i, b=y-j; a=a*a*(3-2*a); b=b*b*(3-2*b);
    return (noiseTable[u+p]*(1-a)+noiseTable[v+p]*a)*(1-b)+(noiseTable[u+q]*(1-a)+noiseTable[v+q]*a)*b;
  }
  const layer=(width=W,height=H)=>Object.assign(document.createElement('canvas'),{width,height});
  const base=layer(), front=layer(), shade=layer(VW,VH);
  // Rasterize the many tiny, static paint strokes in a CPU canvas, then reuse it.
  let g=base.getContext('2d',{willReadFrequently:true});
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
  function stroke(x,y,xx,yy,c,w=1) {
    let d=max(A(xx-x),A(yy-y),1);
    g.fillStyle=c;
    for(let i=0;i<=d;i++)g.fillRect(R(x+i*(xx-x)/d),R(y+i*(yy-y)/d),w,1);
  }
  function oval(x,y,a,b,c) {
    g.fillStyle=c;
    for(let j=-b;j<=b;j++) {
      const r=R(a*Q(1-j*j/((b+.35)*(b+.35))));
      g.fillRect(R(x)-r,R(y)+j,r*2+1,1);
    }
  }
  function clod(x,y,w,h,c) {
    oval(x,y,w,h,c);
    for(let j=0;j<5;j++){
      let a=j*1.256+rand(), r=max(1,F(w*(.14+rand()*.24)));
      box(x+K(a)*w-r*.6,y+S(a)*h-r*.45,r+1,max(1,r*.75),c);
    }
  }
  const soil=new Float32Array(W*H);
  const oldShore=(x,y)=>soil[bound(R(y),0,H-1)*W+bound(R(x),0,W-1)];
  let ready=false;
  const shore=(x,y)=>!ready||Land.isWetland(x,y)?oldShore(x,y):Terrain.shore(x,y);
  const wet=(x,y)=>shore(x,y)<0&&(!ready||!Crossings.at(x,y));
  const pools=[[-16,142,109,58],[30,188,80,47],[-14,239,65,54],[79,155,46,28],
    [476,83,108,53],[416,61,67,33],[488,127,52,39],[385,91,37,27],
    // The two bays of the eastern lake.
    [865,219,69,67],[815,236,51,39],[892,284,59,50],[922,305,57,39],
    [914,184,53,34],[954,163,47,28],[802,262,44,25],
    // A stream linking the western marsh to the southern lake.
    [12,297,57,31],[56,319,50,28],[79,355,39,31],[104,388,43,26],
    [162,404,76,32],[225,406,50,21],[282,414,48,19],[351,436,70,41],
    [402,412,32,35],[428,439,54,33],[465,474,59,40],[516,507,74,47],
    [553,556,101,52],[423,542,96,51],[968,502,58,47]];
  const ground=['#5b5c46','#68684d','#797652','#85805a','#938a5a','#a0935c','#ad9c5d','#bba15e','#c9a860','#d7b36b','#dfc37a'];
  const meadow=['#565d47','#656d50','#717957','#7d845e','#8b9066','#999a6b','#a5a674','#b2af77','#c0b87f','#cec28a','#dcca90'];
  const path=['#60574b','#6e6351','#796d54','#837556','#928262','#a28f69','#b09b72','#bfa77e','#cbb287','#dabe8d','#e7ce9c'];
  const water=['#4f6860','#58746a','#638279','#6f9086','#7f9e94','#8eaca0','#a3bbae','#b4c6b7','#c4cdbb','#d6d7c4','#e6e2cb'];
  const frost=['#7b8268','#91977e','#a4a98f','#b8bba4','#c6c8b3','#d7d6c1','#e5e1ce','#eae9d6','#f7efda'];
  function terrain(){
    const im=g.createImageData(W,H), px=new Uint32Array(im.data.buffer);
    const table=new Map();
    for(let pal of [ground,meadow,path,water,frost])for(let s of pal) {
      const c=parseInt(s.slice(1),16);table.set(s,0xff000000|(c&255)<<16|(c&65280)|(c>>16));
    }
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++) {
      const n=noise(x/33,y/20), m=noise(x/11,y/7), s=noise(x/4,y/3), q=noise(x/2,y/1.6);
      let dis=999;
      for(let p of pools){
        const dx=(x-p[0])/p[2],dy=(y-p[1])/p[3];
        dis=min(dis,(Q(dx*dx+dy*dy)-1)*p[3]);
      }
      dis+=n*18+m*8+s*4+q*1.5;
      soil[i]=dis;
      const shadeN=noise((x-y*1.25)/43,y/85)*2+noise(x/81,y/45)*1.25;
      const edge=max((A(x-477)-417)/54,(A(y-271)-216)/53,0);
      const grove=max(0,1-A(x-478-34*noise(y/60,2))/73,1-A(y-270-22*noise(x/61,8))/53);
      const sun=1.45+shadeN*1.42-2.35*max(edge,grove*.67)-bound((x-y-168)/14,0,1)*.55;
      let tile;
      if(dis<0) {
        let ref=noise(x/21,y/28)*2.1+noise(x/13,y/3)*1.6+noise(x/50,y/7)*1.8;
        let value=4.9+sun*.7+ref+s*.75;
        if(dis>-5)value+=(dis+5)*.56;
        if(dis>-1.2)value+=1;
        if(dis<-6&&dis>-12)value+=.6;
        tile=water[bound(F(value),0,10)];
      }else{
        const road=min(A(x-(217+S(y/58-1)*57)),A(y-(160+46*S((x-250)/100)))+max(0,248-x),
          A(y-90-x*.15)+max(0,x-195),A(x-(705+S(y/56)*53)),A(y-(372+37*S(x/80)))+max(0,213-x));
        const a=noise(x/63+4,y/39)*2.45+n*1.6+m*.66+s*.3;
        let pal=road+n*23+m*12+s*4+q*3<13?path:a<-.17||dis<7?meadow:ground;
        let value=4.03+sun+noise(x/45+9,y/31)*1.37+n*1.62+m*1.48+s*.88+q*.58;
        const snow=noise(x/28+16,y/16)*2.7+noise(x/10+8,y/6)*1.3+s*.75+q*.5;
        if(dis<1.4)value-=2.1;
        if(dis<10&&snow>.3||snow>1.35&&a<0||snow>1.1&&y>208&&x<240||dis<2.5&&snow>-.4) {
          pal=frost;value=3.8+sun*.84+m*1.4+s*.6+q*.48;
        }
        tile=pal[bound(F(value),0,pal.length-1)];
      }
      px[i]=table.get(tile);
    }
    g.putImageData(im,0,0);
  }
  const sparkles=[], drift=[],trees=[],blades=[],bulrushes=[],crowns=[],edgeCrowns=[],woods=[];
  // Pack the original hand-painted flowers into sheets without changing
  // the order in which their colours and positions are generated.
  const herbs=[];
  const sheetSize=1280;
  function herbSlot(x,y,s){
    const i=herbs.length%2048;
    const img=i?herbs[herbs.length-1].img:layer(sheetSize,640);
    const u=(i%64)*20,v=F(i/64)*20;
    herbs.push({x,y,s,img,u,v});
    g=img.getContext('2d',{willReadFrequently:true});
    g.setTransform(1,0,0,1,u+10-x,v+15-y);
  }
  function groundcover(ox,oy) {
    // Broken ribbons of light on the water, rough brush strokes in the clearings.
    for(let i=0;i<9200;i++) {
      let x=ox+rnd(0,VW),y=oy+rnd(0,VH),d=shore(x,y);
      if(d<0) {
        if(rand()<.58)continue;
        box(x,y,rnd(1,7),1,choose(['#faf8da42','#fff8d624','#3e696730','#446a6521']));
        if(rand()<.16)sparkles.push([x,y,rand()*9,rnd(2,9)]);
      } else {
        const ink=rand()<.5?'#fff2aa1a':'#55493519';
        box(x,y,rnd(1,4),1,ink);
        if(rand()<.25)box(x-1,y+1,2,1,ink);
      }
    }
    for(let i=0;i<510;i++){
      let x=ox+rnd(1,VW),y=oy+rnd(1,VH);
      if(wet(x,y))continue;
      let col=choose(['#dac27d68','#edd28673','#eabf5b88','#74694159','#fff3c54d','#6b643b66']);
      for(let j=0,n=rnd(4,21);j<n;j++){
        let xx=x+rnd(-9,9),yy=y+rnd(-5,5),k=rnd(0,3);
        if(!wet(xx,yy)) {
          if(k>=2&&(j+i)%3===0){blades.push([xx,yy,k,col]);continue}
          box(xx,yy,1,k+1,col);
          if(k>=2)box(xx+1,yy-1,1,1,col);
        }
      }
    }
    for(let i=0;i<230;i++){
      let x=ox+rnd(0,VW),y=oy+rnd(0,VH);
      if(wet(x,y))continue;
      const k=rnd(1,3);
      box(x-1,y+1,k+1,1,'#514e3d66');box(x,y,k,1,choose(['#d2bc86','#baaf83','#ddd2a0','#928061']));
    }
  }
  function rock(x,y,a) {
    const b=R(a*.61);
    oval(x+2,y+1,a+2,F(b/2),'#35383358');
    oval(x,y-1,a,F(b*.65),'#575345');
    clod(x-1,y-F(b*.67),a-1,F(.55*b),'#817c69');
    oval(x-2,y-b,a-2,F(.36*b),'#b9af8f');
    box(x-a+1,y-b,2,2,'#d7cba6');box(x+1,y-b-1,3,2,'#969070');
    if(rand()<.8){
      clod(x+R(a/2),y-2,R(a/2),2,'#777941');
      box(x+2,y-4,R(a/2),1,'#a9a44a');
    }
  }
  const leaves=[
    ['#3c442e','#505936','#626c39','#808540','#9f9f4a'],
    ['#404734','#545d39','#697642','#939548','#b4ab55'],
    ['#46462e','#636338','#7e793d','#9d8c43','#c2a44b'],
    ['#363f32','#485639','#5b6940','#818748','#979b57']
  ];
  const petals=[['#ba7c23','#ecb51b','#ffda35','#ffed78'],['#cbb88b','#eddfb4','#fff5d0','#fffae9'],['#874837','#d67430','#fa9741','#ffc34c']];
  function herb(x,y,s,f=-1,pal=choose(leaves)){
    const dest=g;
    herbSlot(x,y,s);
    let n=rnd(5,10),len=F(4*s);
    oval(x+2,y+1,R(4*s),R(1*s),'#3f3b2f40');
    for(let j=0;j<n;j++){
      let dx=rnd(-len,len),h=max(1,rnd(1,len+1)-F(A(dx)*.3)), tx=x+dx, ty=y-h;
      const color=pal[rnd(1,3)];
      stroke(x,y,tx,ty,pal[0],2);
      box(tx,ty,rnd(1,2),rnd(1,3),color);box(tx,ty-1,1,1,choose([color,pal[4]]));
    }
    if(f>=0){
      let q=petals[f];
      for(let j=0,nf=rnd(1,3);j<nf;j++) {
        let dx=rnd(-len,len),h=R((4+rand()*4)*s),tx=x+dx,ty=y-h;
        stroke(x+R(dx/2),y-2,tx,ty,pal[1]);
        box(tx,ty,2,2,q[0]);
        if(s>.76) {
          box(tx-1,ty,4,1,q[1]);box(tx,ty-1,2,2,q[2]);
          box(tx,ty-2,1,2,q[3]);box(tx-1,ty-1,1,1,q[2]);
        }else box(tx,ty-1,1,2,q[3]);
        // Keep the existing random sequence for neighbouring flowers.
        if(rand()<.42)rand();
      }
    }
    g=dest;
  }
  function bush(x,y,w,h,pal=choose(leaves),jitter=0) {
    oval(x+w*.23,y+1,w+1,F(h*.36),'#34332750');
    for(let i=0;i<9;i++){
      let xx=x+rnd(-w,w)*.8, yy=y-rnd(0,F(h/3));
      clod(xx,yy,F(w*.32),F(h*.32),pal[0]);
    }
    for(let k=1;k<=4;k++){
      let n=R(w*h*.12)+4;
      for(let i=0;i<n;i++){
        let a=rand()*Math.PI*2, rad=Q(rand()), dx=R(K(a)*rad*w*.93),dy=R(S(a)*rad*h*(.5-k*.045));
        let xx=x+dx-k*.64,yy=y-h*(.08+k*.174)+dy;
        let size=rnd(1,k>2?3:4);
        if(rand()<jitter)continue;
        box(xx,yy,size,size*.7,pal[k]);box(xx+1,yy-1,size*.63,size,pal[k]);
      }
    }
  }
  function reed(x,y) {
    const h=rnd(6,16),dx=rnd(-5,1);
    const head=rnd(3,5),c=choose(['#59383b','#743f35','#654048','#72434a']);
    bulrushes.push({x,y,h,dx,head,c,blade:rand()<.5,water:wet(x,y)});
  }
  function reeds() {
    for(let [cx,cy,count] of [[14,123,32],[48,110,14],[99,132,8],[42,210,14],[15,226,12],[95,205,10],
      [361,70,9],[382,105,9],[451,127,25],[484,150,15],[26,169,10],[428,59,12]]) {
      for(let i=0;i<count;i++){
        const x=cx+rnd(-14,14),y=cy+rnd(-10,9);
        if(shore(x,y)<7)reed(x,y);
      }
    }
  }
  function plants(){
    // Leave clear space around the starting positions.
    const clear=[[76,146,21],[107,166,17],[149,83,19],[320,106,26],[238,161,28],[159,211,15],[357,194,15]];
    const crowded=(x,y)=>clear.some(([a,b,r])=>(a-x)**2+(b-y)**2<r*r);
    for(let i=0;i<190;i++){
      let x=rnd(0,VW),y=rnd(0,VH);
      if(shore(x,y)<1||crowded(x,y))continue;
      let v=rand();
      if(v<.5&&y>45&&y<231&&x>90&&x<400)continue;
      herb(x,y,rand()*.7+.4,rand()<.37?1:-1);
    }
    let gardens=[
      [31,80,27,14,22,0],[82,98,21,8,12,0],[114,60,17,10,11,1],[124,112,18,8,11,0],
      [180,44,27,13,16,0],[188,65,11,6,4,0],[227,80,19,10,10,0],[278,48,38,10,26,0],
      [327,52,12,6,8,1],[347,103,16,9,11,0],[376,132,16,9,12,0],[435,163,31,11,21,0],
      [404,190,19,8,12,1],[398,226,34,12,23,0],[331,161,12,8,6,0],[294,183,8,5,4,1],
      [144,175,17,8,9,0],[140,188,21,7,11,0],[180,147,12,5,5,1],[217,223,13,6,6,1],
      [104,224,21,12,15,0],[68,245,20,12,10,2],[132,260,23,11,17,0],[288,259,30,10,15,0],
      [474,197,28,11,16,2],[39,38,45,17,37,0],[205,117,8,4,3,0],[258,199,8,6,3,1]
    ];
    for(let [x,y,w,h,n,f] of gardens){
      let pal=choose(leaves);
      for(let k=0;k<n;k++){
        let xx=x+rnd(-w,w),yy=y+rnd(-h,h);
        if(shore(xx,yy)>-1&&!crowded(xx,yy))
          herb(xx,yy,rand()*.82+.68,rand()<.76?f:-1,pal);
      }
    }
  }
  function birch(x,y,h,w,lean) {
    trees.push([x,y,h,w,lean]);
    const bg=['#41343c','#63505a','#a08c81','#e6d5b3','#fff1ce'];
    const head=x+lean;
    oval(x+2,y,w+3,2,'#292e2a5e');
    // Keep the contact shadow on the ground. The bark and its branches
    // share a depth with the foliage, measured at the tree's roots.
    const dest=g,img=layer(72,h+12);
    woods.push({x:x-36,y:y-h-10,root:y,img});
    g=img.getContext('2d',{willReadFrequently:true});
    g.translate(36-x,h+10-y);
    for(let i=0;i<h;i++) {
      let a=F(i*lean/h+S(i/17)*.9), ww=max(2,w-F((i/h)*w*.5))+max(0,3-i);
      const xx=x+a-F(ww/2);
      box(xx,y-i,ww,1,bg[i<6?1:2]);
      box(xx,y-i,F(ww*.7),1,bg[i<6?2:3]);
      if(i>8)box(xx,y-i,1,1,bg[4]);
      if(rand()<(i<10?.55:.2)){
        let ww2=rnd(1,ww-1);
        box(xx+(rand()<.5?0:ww-ww2),y-i,ww2,rnd(1,3),bg[i<16?0:1]);
      }
    }
    for(let i=0;i<3;i++){
      const k=rnd(14,32), dx=choose([-1,1])*rnd(7,21), yy=y-h+k;
      stroke(head-lean*.23,yy,head+dx*.6,yy-8,bg[1],3);
      stroke(head-lean*.23,yy-1,head+dx*.6,yy-9,bg[3],2);
      stroke(head+dx*.6,yy-8,head+dx,yy-17,bg[1],2);
    }
    g=dest;
  }
  const autumn=[
    ['#494634','#686035','#86702e','#a98331','#d2a042','#f4c55b'],
    ['#40452e','#58572b','#726a2a','#99822f','#bb9a35','#dfbc51'],
    ['#48382b','#6b482b','#904e2a','#bb6426','#dc8434','#f9ae47'],
    ['#313d31','#444d2f','#63652e','#818032','#9f963e','#b8ab4d']
  ];
  function crown(x,y,r,pal,dark=0,root=y+r) {
    const dest=g, half=F(1.6*r)+8, height=F(1.12*r)+8;
    const layers=dest.canvas===front?edgeCrowns:crowns;
    function branch(level){
      const img=layer(half*2,height*2);
      const part={x,y,half,height,img,level,root};
      layers.push(part);
      if(layers===crowns)woods.push(part);
      g=img.getContext('2d',{willReadFrequently:true});
      g.translate(half-x,height-y);
    }
    branch(0);
    let clumps=[];
    for(let j=0;j<25;j++){
      let a=rand()*6.28, f=Q(rand()), dx=F(K(a)*r*f),dy=F(S(a)*r*f*.73), w=rnd(F(r*.19),F(r*.45));
      clumps.push([x+dx,y+dy,w]);
    }
    clumps.sort((a,b)=>b[1]-a[1]);
    for(let [xx,yy,w] of clumps) {
      let h=F(w*.8);
      clod(xx+2,yy+2,w,h,pal[0]);
    }
    let id=0;
    for(let [xx,yy,w] of clumps){
      if(id===9||id===18)branch(id/9);
      id++;
      let h=F(w*.7),level=bound(F(1.5+(y-yy)/r+rand()*1.25)-dark,0,3);
      clod(xx,yy,w,h,pal[level]);
      clod(xx-1,yy-2,F(w*.85),F(h*.85),pal[level+1]);
      for(let j=0;j<w*1.65;j++){
        let dx=rnd(-w,w),dy=rnd(-h,1);
        if(dx*dx+dy*dy>w*w*1.2)continue;
        let c=pal[bound(level+rnd(0,2)+(dy<-h*.6?1:0),0,5)];
        box(xx+dx,yy+dy,rnd(1,4),rnd(1,3),c);
        if(rand()<.25)box(xx+dx+2,yy+dy-2,2,2,c);
      }
    }
    g=dest;
  }
  function forest(){
    for(let [x,y,w] of [[83,89,10],[95,91,6],[180,55,6],[126,179,8],[134,177,5],[373,123,8],[383,128,4],[420,190,9],[72,232,11],[188,245,4],[8,75,12],[450,208,12],[456,198,8],[301,47,8]])rock(x,y,w);
    for(let i=0;i<55;i++)bush(rnd(-10,VW+10),rnd(4,38),rnd(7,25),rnd(8,16));
    for(let [x,y,w,h] of [[6,90,26,14],[25,70,22,17],[61,56,23,15],[101,54,10,10],[340,57,11,8],
      [467,172,29,17],[470,203,22,12],[435,205,15,11],[386,239,11,9],[118,257,16,13],[61,256,21,17],
      [94,236,12,9],[205,265,24,10],[309,264,24,11],[140,186,7,5],[435,40,20,11]]) bush(x,y,w,h);
    const pondBirches=[[473,211,96,9,-7],[453,193,101,6,7],[463,205,100,4,1]];
    const birches=[[12,96,113,10,9],[38,72,97,6,-6],[54,78,114,8,8],[95,58,88,5,-5],[108,49,112,9,2],
      [160,37,95,5,9],[181,45,90,7,-8],[265,37,74,5,3],[274,42,76,5,-1],[316,47,86,9,4],[342,54,90,6,7],
      [391,35,74,6,-6],[434,47,80,8,1],[465,61,85,10,-6],[455,54,86,4,-10],
      ...pondBirches];
    for(let t of birches){
      birch(...t);
      for(let i=0;i<3;i++)herb(t[0]+rnd(-6,7),t[1]+rnd(0,5),rand()+.5,rand()<.25?0:-1);
    }
    // Protect the camp clearing while preserving the original random flower layout.
    g.save();g.beginPath();g.rect(0,0,W,H);g.ellipse(265,215,31,24,0,0,Math.PI*2);
    g.clip('evenodd');plants();reeds();g.restore();
    for(let [x,y,r,p] of [[9,3,49,3],[47,0,36,0],[95,-17,39,1],[147,-17,37,0],[177,-19,34,1],
      [211,-17,28,3],[308,-10,31,0],[362,-18,52,1],[414,-18,42,2],[463,-7,47,0]])crown(x,y,r,autumn[p]);
    // The old map edge now crosses a pond. Anchor these three overhanging
    // crowns to the birches on its south bank instead of the open water.
    for(const [i,r,p,dx,dy] of [[1,31,3,6,-8],[0,37,1,8,0],[2,25,0,-6,3]]){
      const [x,root,h,,lean]=pondBirches[i];
      crown(x+lean+dx,root-h+dy,r,autumn[p],0,root);
    }
    for(let i=0;i<42;i++){
      let x=rnd(5,478),y=rnd(269,281);
      if(A(x-232)<54)x+=x<232?-65:76;
      bush(x,y+R(S(x*.062)*9),rnd(10,23),rnd(9,16));
    }
    for(let [x,y,r,p] of [[-4,212,28,3],[0,257,48,1],[34,270,33,0],[73,275,27,3],[475,244,38,3],[440,272,33,1],[399,282,31,0]]) crown(x,y,r,autumn[p],1);
    for(let i=0;i<35;i++)herb(rnd(48,411),rnd(264,279),rand()+.66,rand()<.5?0:-1);
    g=shade.getContext('2d',{willReadFrequently:true});
    let gradient=g.createRadialGradient(239,137,86,240,136,279);
    gradient.addColorStop(0,'rgba(65,37,42,0)');gradient.addColorStop(.62,'rgba(58,34,43,.055)');gradient.addColorStop(1,'rgba(36,24,39,.34)');
    g.fillStyle=gradient;g.fillRect(0,0,VW,VH);
  }
  // Crowns and trunks painted along the perimeter and in small groves.
  function copse(x,y,h,n,pal){
    let tops=[];
    bush(x,y,rnd(10,19),rnd(8,13));
    for(let i=0;i<n;i++){
      const xx=x+R((i-(n-1)/2)*rnd(9,14)),yy=y+rnd(-7,4);
      const lean=rnd(-6,6),t=h+rnd(-12,6);
      birch(xx,yy,t,i===0?7:rnd(4,6),lean);
      tops.push([xx+lean,yy-t+4,rnd(18,27),autumn[i===0?pal:choose([pal,0,1,3])],0,yy]);
      for(let j=0;j<3;j++)herb(xx+rnd(-5,5),yy+rnd(0,5),rand()+.6,rand()<.42?0:-1);
    }
    for(let a of tops)crown(...a);
  }
  function flowers(x,y,w,h,n,f){
    const p=choose(leaves);
    for(let i=0;i<n;i++){
      const dx=rnd(-w,w),dy=rnd(-h,h),xx=x+dx,yy=y+dy;
      if(dx*dx*h*h+dy*dy*w*w>w*w*h*h||wet(xx,yy))continue;
      herb(xx,yy,.63+rand()*.95,rand()<.68?f:-1,p);
    }
  }
  function log(x,y,w){
    const slope=(x%3-1)*.23+.04;
    oval(x,y+1,w,3,'#43302060');
    for(let j=-w;j<=w;j++){
      const k=y+R(j*slope);
      box(x+j,k-6,1,7,'#50362a');box(x+j,k-5,1,4,choose(['#965b35','#875330']));
      box(x+j,k-6,1,2,choose(['#b27e4b','#c89656','#9e743e']));
      if(rand()<.45)box(x+j,k-3,3,1,'#663927');
      if(rand()<.4)box(x+j,k-8,4,2,choose(['#777841','#9e9937']));
    }
    const k=y+R(w*slope)-3;
    oval(x+w,k,3,4,'#53372d');oval(x+w,k,2,3,'#d7a05a');oval(x+w,k,1,2,'#996439');
    stroke(x-4,y-7,x-9,y-12,'#643a27',2);box(x-9,y-12,2,1,'#c08749');
    herb(x-w,y-R(w*slope),1.4);herb(x+w+3,k+5,.85,2);
  }
  function extendedMarsh(){
    g=base.getContext('2d');
    for(let i=0;i<55;i++)bush(rnd(492,970),rnd(4,38),rnd(7,25),rnd(8,16));
    for(let x=492;x<980;x+=rnd(26,46))crown(x,rnd(-14,1),rnd(25,43),choose(autumn));
    const groves=[
      [545,40,61,2,0],[618,68,77,3,1],[657,45,68,2,0],[738,60,62,3,2],
      [805,45,55,2,0],[882,51,65,3,1],[940,110,70,3,3],[951,151,64,2,1],
      [540,197,44,2,1],[796,183,49,2,2],[697,277,58,3,0],[640,261,42,1,3],
      [42,396,50,3,0],[10,452,52,2,1],[117,329,57,2,3],[89,337,44,1,1],
      [344,368,51,2,0],[479,323,56,3,1],[463,338,64,2,3],[579,472,51,3,2],
      [657,440,49,2,1],[773,367,47,2,3],[928,423,51,2,0],[953,448,70,3,2],
      [73,516,46,3,3],[261,534,35,2,0],[730,516,44,2,2],[853,523,42,2,3]
    ];
    // Stone shelves between sedge beds and clearings.
    for(let [x,y,n] of [[600,57,4],[562,134,3],[622,207,3],[771,76,3],[836,138,6],
      [761,266,4],[924,342,3],[106,364,4],[289,310,4],[35,421,4],[290,485,4],[395,390,3],
      [501,317,5],[587,447,3],[661,392,5],[698,489,2],[768,359,3],[850,489,4],[907,395,3]]){
      bush(x,y-3,rnd(9,18),rnd(6,12));
      for(let i=0;i<n;i++)rock(x+rnd(-13,13),y+rnd(-4,5),rnd(4,11));
      flowers(x-7,y+6,19,8,12,choose([0,1,2]));
    }
    for(let p of [[676,78,18],[903,140,14],[554,230,16],[238,347,13],[58,430,16],
      [461,372,19],[820,355,17],[700,469,12],[186,498,17]])log(...p);

    // Small, irregular wildflower patches, with open space along the trails.
    for(let i=0;i<680;i++){
      const x=rnd(0,W),y=rnd(0,H);
      if((x<VW&&y<VH)||wet(x,y))continue;
      if(rand()<.48)herb(x,y,rand()*.7+.45,rand()<.4?1:-1);
      else if(rand()<.44){
        const bank=shore(x,y)<18;
        if(bank||rand()<.18)bush(x,y,rnd(6,15),rnd(4,10));
        flowers(x,y,rnd(9,26),rnd(5,14),bank?24:rnd(4,11),choose([0,0,0,1,2]));
      }
    }
    for(let p of [
      [526,53,23,11,19,0],[578,142,24,12,19,0],[569,201,22,8,14,1],[702,42,31,14,25,0],
      [671,161,20,11,13,0],[810,152,30,12,22,0],[863,76,21,8,14,1],[933,152,33,13,21,0],
      [786,197,22,15,28,0],[824,293,28,13,31,0],[889,349,33,11,26,0],[930,438,20,14,18,0],
      [764,327,27,14,26,0],[669,264,22,10,14,2],[518,295,18,12,17,1],[572,322,23,10,16,0],
      [640,455,32,13,27,0],[577,472,24,13,24,2],[792,471,35,9,28,0],[896,491,30,16,33,1],
      [146,313,30,14,16,0],[42,369,30,16,24,0],[180,377,34,10,28,0],[72,408,18,13,12,1],
      [114,445,24,12,23,0],[265,433,22,10,16,0],[384,357,24,11,14,1],[418,397,22,14,29,0],
      [249,298,23,9,17,1],[466,311,21,12,18,0],[199,477,17,8,9,1],[384,507,22,12,19,0]
    ])flowers(...p);
    for(let [x,y] of [[566,104],[511,159],[756,253],[799,210],[841,162],[923,208],[914,321],[863,290],
      [787,261],[828,271],[951,337],[45,283],[37,326],[80,346],[97,398],[138,389],[194,424],[239,418],
      [307,421],[335,403],[392,433],[429,461],[446,520],[526,483],[556,522],[927,481]]){
      for(let i=0;i<22;i++){
        const xx=x+rnd(-16,16),yy=y+rnd(-10,10),d=shore(xx,yy);
        if(d<5&&d>-21)reed(xx,yy);
      }
    }
    // Broken shallows crossing the southern stream.
    for(let i=0;i<11;i++){
      const x=258+R(5*S(i*.9)),y=377+6*i;
      if(!wet(x,y))continue;
      const r=rnd(3,7);
      oval(x+1,y+1,r+1,2,'#4e645f');oval(x,y-1,r,2,'#8f8873');oval(x-1,y-2,r-1,1,'#c7bda0');
      box(x-r,y+1,r-1,1,'#fff9dd');
    }
    for(let [x,y] of [[838,188],[886,242],[816,250],[927,306],[551,83],[163,414],[381,430],[477,467],[554,504]]){
      for(let i=0;i<15;i++){
        const xx=x+rnd(-14,14),yy=y+rnd(-8,8);
        if(shore(xx,yy)>-6)continue;
        const w=rnd(2,4);
        oval(xx+1,yy+1,w,1,'#547267');
        oval(xx,yy,w,1,choose(['#899953','#98a55c','#75925a']));
        box(xx-w+1,yy-1,w,1,'#b5bb76');
        if(i%9===0){box(xx-1,yy-2,4,2,'#f2e6c0');box(xx,yy-3,2,2,'#fcfae0')}
      }
    }
    // Finish with the birch crowns above the smaller plants.
    for(let a of groves)copse(...a);
    g=front.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<80;i++)bush(rnd(5,W),rnd(H-1,H+12),rnd(10,23),rnd(9,16));
    for(let x=-9;x<W+10;x+=rnd(21,57)){
      if(!wet(x,H-1)&&rand()<.69)crown(x,H+rnd(2,12),rnd(21,37),choose(autumn),1);
    }
    for(let y=17;y<H;y+=rnd(23,48)){
      crown(W+rnd(3,13),y,rnd(19,37),choose(autumn),1);
      if(y>275)crown(-rnd(5,12),y,rnd(22,39),choose(autumn),1);
    }
  }
  // A travelling front with short eddies. A long gust catches the reeds,
  // then the lighter flowers and individual tips settle at different rates.
  function breeze(x,y,t){
    const a=t*1.54-x*.031-y*.024;
    const b=t*.82-x*.014+y*.019;
    return Weather.gust*(.77+.52*S(a*.75))+.33+.41*S(a)+.25*S(b)+.16*S(2.12*a-b*.37)+.8*max(0,K(b*.71+a*.26))**4;
  }
  function groundWind(t,left,top,right,bottom){
    for(const [x,y,k,col] of blades){
      if(x<left-5||x>right+5||y<top-5||y>bottom+5)continue;
      const sway=breeze(x,y,t)+.25*K(3.7*t+x*1.31);
      const tip=R(sway*(k===3?1.55:1.16));
      box(x,y+k-1,1,2,col);
      box(x+R(tip*.45),y+1,1,k-1,col);
      box(x+tip,y-1,1,2,sway>1.05?'#ffe097a1':col);
      if(tip>1)box(x+tip+1,y-1,1,1,'#ffe29c8c');
    }
    // Preserve the empty ground under the tent.
    g.save();g.beginPath();g.rect(left,top,VW,VH);g.ellipse(265,215,31,24,0,0,Math.PI*2);
    g.clip('evenodd');
    for(const h of herbs){
      const {x,y}=h;
      if(x<left-14||x>right+13||y<top-4||y>bottom+16)continue;
      const wind=breeze(x,y,t)+.21*S(x*5.23+y+t*3.6);
      const bend=R(wind*h.s*1.27),mx=R(bend*.45);
      const {img,u,v}=h;
      const band=(off,height,dx)=>g.drawImage(img,u,v+off,20,height,x-10+dx,y-15+off,20,height);
      if(!bend)band(0,20,0);
      else{
        const crown=15-R(max(3,h.s*4));
        band(0,crown,bend);
        band(crown,13-crown,mx);
        band(13,7,0);
      }
    }
    for(const r of bulrushes){
      const {x,y,h,dx}=r;
      if(x<left-10||x>right+9||y<top-10||y>bottom+19)continue;
      const sway=breeze(x,y,t-.11)+.18*S(3.2*t+y*1.43+x*.18);
      const tip=R(dx+sway*h*.22);
      const ty=y-h+(A(tip)>5?1:0);
      const bend=R(dx*.38+sway*h*.072),mid=y-F(h*.66);
      if(r.water){
        box(x-2,y,5,1,'#eeeacba6');
        stroke(x,y+1,x+tip*.7+S(t*2+x)*1.4,y+F(h/2),'#52443d52');
      }
      if(r.blade)stroke(x-1,y,x-4+2*sway,ty+4,'#797847');
      stroke(x,y,x+bend,mid,'#645849');
      stroke(x+bend,mid,x+tip,ty,'#564138');
      box(x+tip,ty-2,2,r.head,r.c);box(x+tip,ty-2,1,2,'#a36b52');
    }
    g.restore();
  }
  const cover=layer(VW,VH), foliage=cover.getContext('2d',{willReadFrequently:true});
  const reveal=layer(96,96), mask=reveal.getContext('2d',{willReadFrequently:true});
  // Small irregular steps keep the edge of the opening in the same
  // pixel scale as the surrounding leaves.
  const pixels=mask.createImageData(96,96);
  for(let y=0;y<96;y++)for(let x=0;x<96;x++){
    const radius=Math.hypot(x-47.5,y-47.5)/48;
    const edge=.17*noise(x/8,y/6)+.09*noise(x/3,y/3);
    const u=bound((.93-radius+edge)/.48,0,1);
    pixels.data[4*(y*96+x)+3]=R(255*u*u*(3-2*u));
  }
  mask.putImageData(pixels,0,0);
  // Interleave actors with trees by foot position. Merge overlapping
  // branches first so a dense grove never stacks opacity over the hunter.
  let lastTrees,sorted;
  function visibleWoods(){
    if(lastTrees!==Land.cache.trees){
      lastTrees=Land.cache.trees;
      sorted=[...woods,...lastTrees].sort((a,b)=>a.root-b.root);
    }
    return sorted;
  }
  function depth(ctx,t,camera,actors,draw,visibility,hunter,holes=[]){
    const woods=visibleWoods();
    const {x:left,y:top}=camera;
    const right=left+VW,bottom=top+VH;
    let x0=right,y0=bottom,x1=left,y1=top,i=0;
    foliage.setTransform(1,0,0,1,-left,-top);
    foliage.imageSmoothingEnabled=false;
    function branch({x,y,img,half,height,level}){
      if(half){
        if(x+half<left-4||x-half>right+4||y+height<top-3||y-height>bottom+3)return;
        const w=breeze(x,y,t-.28*level);
        const lean=w*(.68+.48*level)+.39*S(t*2.21+level*.7+y*.2);
        y+=R(.56*S(.09*x+t*1.59+level*.85)+w*.24)-height;
        x+=R(lean)-half;
      }
      if(x+img.width<=left||x>=right||y+img.height<=top||y>=bottom)return;
      foliage.drawImage(img,x,y);
      x0=max(left,min(x0,x));y0=max(top,min(y0,y));
      x1=min(right,max(x1,x+img.width));y1=min(bottom,max(y1,y+img.height));
    }
    function flush(root){
      if(x1<=x0||y1<=y0)return;
      foliage.globalCompositeOperation='destination-out';
      // When stepping out in front, let the bark return over a few
      // steps instead of switching the whole trunk back on in one frame.
      const ahead=hunter&&hunter.y>=root&&hunter.y-root<25;
      if(ahead){
        const spot=visibility(hunter),u=(hunter.y-root)/25;
        spot.amount*=1-u*u*(3-2*u);
        holes.push(spot);
      }
      for(const {x,y,rx,ry,amount} of holes){
        if(x+rx<x0||x-rx>x1||y+ry<y0||y-ry>y1)continue;
        foliage.globalAlpha=amount;
        foliage.drawImage(reveal,R(x)-rx,R(y)-ry,rx*2,ry*2);
      }
      if(ahead)holes.pop();
      foliage.globalCompositeOperation='source-over';foliage.globalAlpha=1;
      const w=x1-x0,h=y1-y0;
      ctx.drawImage(cover,x0-left,y0-top,w,h,x0,y0,w,h);
      foliage.clearRect(x0,y0,w,h);
      x0=right;y0=bottom;x1=left;y1=top;
    }
    const foot=a=>a.flight?Land.south+50:a.y;
    actors.sort((a,b)=>foot(a)-foot(b));
    for(const a of actors){
      while(i<woods.length&&woods[i].root<=foot(a)){
        const root=woods[i].root;
        if(hunter&&root>hunter.y-25&&root<=hunter.y){
          flush();
          do{branch(woods[i++])}while(i<woods.length&&woods[i].root===root);
          flush(root);
        }else branch(woods[i++]);
      }
      flush();
      draw(a);
      const opening=visibility(a);
      if(opening)holes.push(opening);
    }
    while(i<woods.length)branch(woods[i++]);
    if((left<65||right>W-65||bottom>H-65)&&left<W+72&&right>-72&&bottom>-72){
      foliage.drawImage(front,0,0);
      for(const part of edgeCrowns)branch(part);
      x0=left;y0=top;x1=right;y1=bottom;
    }
    flush();
  }
  // Broken concentric ripples where a leaf or insect touches the surface.
  function waterRing(x,y,age){
    if(age<0||age>1)return;
    const w=R(2+age*11),k=R(w*.32);
    g.globalAlpha=(1-age)*.72;
    for(let side of [-1,1]){
      box(x-w*.41,y+k*side,R(w*.82),1,'#fffbe5');
      box(x+side*w-1,y-1,2,3,'#fcf4d7');
      box(x+side*w*.75-1,y+side*(k-1),3,1,'#f7edd6');
      if(w>6)box(x-w*.31,y+(k-1)*side,R(w*.5),1,'#547576ab');
    }
    g.globalAlpha=1;
  }
  const fallColours=[
    ['#8e481e','#df8225','#ffbd3c','#ffe084'],
    ['#8b411d','#bc5720','#f08a2d','#ffc359'],
    ['#686329','#a09d39','#dbc44b','#f6db7a']
  ];
  // Detached leaves ride the same gusts as the branches. A curved spine
  // turns in the wind while the blade alternates between light and shade.
  function fallingLeaves(t,left,top,hero,ground=false){
    for(let i=0;i<crowns.length;i+=3){
      const c=crowns[i],slot=i/3;
      if(c.x<left-251||c.x>left+VW+38||c.y<top-184||c.y>top+VH+36)continue;
      const seed=slot*3.77,interval=14+slot%9,clock=t+seed;
      const cycle=F(clock/interval),time=clock-cycle*interval;
      if(time>9)continue;
      for(let j=0;j<2;j++){
        const life=5.6+1.1*K(seed+j),age=time-j*.52,u=min(1,age/life);
        if(age<=0||age>life+1.35)continue;
        const p=seed+cycle*2.53+j*1.75;
        const turn=u*13+p;
        const x=R(c.x+c.half*.43*K(p)+u*(127+49*K(seed)+23*j)+S(turn)*15+S(1.7*turn)*3);
        const y=R(c.y+u*(88+24*S(p))+S(p)*16+K(turn*1.67)*10-19*S(u*Math.PI));
        if(x<left-12||x>left+VW+12||y<top-8||y>top+VH+8)continue;
        const wetHere=shore(x,y)<-7;
        if(ground){
          if(age>life&&wetHere)waterRing(x,y,(age-life)/1.2);
          continue;
        }
        const a=min(1,age*1.4,(life+1.35-age)*.75);
        const fade=hero?bound((A(hero.x-x)+A(hero.y-11-y)-7)/24,.18,1):1;
        const tilt=turn*.99+S(turn*1.6)*1.5;
        const dx=K(tilt),dy=S(tilt)*.88;
        const face=S(turn*1.94),width=R(A(face)*1.45);
        const colors=fallColours[(slot+j+cycle)%3];
        if(!wetHere){
          g.globalAlpha=.22*a*fade;
          box(x+8*(1-u),y+18*(1-u),4,1,'#513720');
        }
        g.globalAlpha=.94*a*fade;
        box(x-3*dx,y-3*dy,1,1,colors[0]);
        for(let step=-2;step<=3;step++){
          const xx=x+step*dx,yy=y+step*dy+R(step*step*.11);
          const wide=step>-2&&step<2?width:0;
          if(wide)box(xx+dy,yy-dx,2,1,colors[face>0?3:2]);
          box(xx,yy,step<3?2:1,1,colors[face>0?2:1]);
          if(wide)box(xx-dy,yy+dx,2,1,colors[face>0?1:0]);
        }
      }
    }
    g.globalAlpha=1;
  }
  function airborne(t,left,top,ground=false){
    for(const [x,y,v,p,k] of drift){
      if(k===0){
        if(ground)continue;
        const xx=(x+t*v+6*S(t+p))%(W+16)-8;
        const yy=(y+t*v*.62+7*K(t*.7+p))%(H+16)-8;
        if(xx<left-1||xx>left+VW||yy<top-1||yy>top+VH)continue;
        if(S(2*t+p)>.32)box(xx,yy,1,1,'#fff5beba');
        continue;
      }
      // Airborne leaves tumble edge-on, rise briefly on a gust, then settle.
      const life=5.2+v*.4,period=life+2+p*.38,clock=t+p*3.37;
      const cycle=F(clock/period),age=clock-cycle*period;
      const u=min(1,age/life),a=p+u*11.7,b=p+u*18.1;
      const xx=R((x+cycle*271+u*(104+v*13)+11*S(a)+4*K(b))%(W+225)-188);
      const yy=R((y+cycle*157+u*68+7*S(b)+5*K(a*.6))%(H+100)-60);
      if(xx<left-15||xx>left+VW+15||yy<top-9||yy>top+VH+9)continue;
      const onWater=shore(xx,yy)<-4;
      if(ground){
        if(age>life&&onWater)waterRing(xx,yy,(age-life)/1.1);
        continue;
      }
      if(age>life+1.5)continue;
      const face=K(u*23+p),lift=R(S(a)*1.5);
      const spread=A(face)>.55?2:1;
      const grass=k===3;
      const baseColor=grass?'#788245':k===1?'#c27c2a':'#a54d2b';
      const shine=grass?'#c2bc60':k===1?'#ffd65c':'#f8a23c';
      const alpha=min(1,age*2.5,(life+1.5-age)*.7);
      if(!onWater){
        g.globalAlpha=alpha*.2;
        box(xx+(1-u)*6,yy+(1-u)*14,3,1,'#463b25');
      }
      g.globalAlpha=alpha*(.73+.24*A(face));
      box(xx,yy,spread+1,1,baseColor);
      box(xx+spread,yy+lift,grass?3:spread,1,shine);
      box(xx+1,yy+R(lift*.5),spread,1,face>0?shine:baseColor);
      if(!grass&&spread===2)box(xx+1,yy+1,2,1,baseColor);
      g.globalAlpha=1;
    }
  }
  function paint(ctx,t,camera={x:0,y:0},sun=0){
    const left=camera.x,top=camera.y,right=left+VW,bottom=top+VH;
    g=ctx;Land.ground(g,t,camera,base);
    if(left>W+14||right<-14||bottom<-14)return;
    for(let [x,y,p,w] of sparkles){
      if(x<left-14||x>right+4||y<top-1||y>bottom+1)continue;
      const l=S(x*1.7+t*.97+p)*.55+K(y+t*2)*.45;
      if(l>.24)box(x+K(p+t*.51)*3,y,w*(l-.21),1,l>.83?'#fffae2e0':'#fffde85e');
      if(l>.974)box(x+K(p+t*.51)*3+2,y-1,1,3,'#fffce2bf');
    }
    for(const [x,y,p] of ponds){
      if(x<left-13||x>right+13||y<top-6||y>bottom+6)continue;
      waterRing(x,y,((t+p)%(5+p*.45))/1.25);
    }
    airborne(t,left,top,true);
    fallingLeaves(t,left,top,null,true);
    groundWind(t,left,top,right,bottom);
  }
  function canopy(ctx,t,stage,hero,camera={x:0,y:0},sun=0){
    g=ctx;
    const left=camera.x,top=camera.y;
    g.drawImage(shade,left,top);
    Land.air(g,t,camera);
    airborne(t,left,top);
    fallingLeaves(t,left,top,hero);
  }
  const ponds=[];
  terrain();groundcover(0,0);
  // Keep the first clearing's seed independent of the new scenery.
  const firstSeed=seed;
  groundcover(VW,0);groundcover(0,VH);groundcover(VW,VH);
  seed=firstSeed;
  forest();extendedMarsh();
  woods.sort((a,b)=>a.root-b.root);
  for(let i=0;i<340;i++){
    const leaf=i<110;
    drift.push([rnd(0,leaf?W+224:W),rnd(0,leaf?H+99:H),leaf?rnd(5,10):rnd(1,4),rand()*7,leaf?rnd(1,3):0]);
  }
  for(let i=0;i<320;i++){
    const x=rnd(0,W),y=rnd(0,H);
    if(shore(x,y)<-11)ponds.push([x,y,rand()*12]);
  }
  window.Marsh={paint,depth,canopy,wet,shore,oldShore,trees,visibleWoods};
  ready=true;
})();
