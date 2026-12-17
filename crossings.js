// Timber crossings measured against the existing banks, in world pixels.
// They share a centre line with the terrain, atlas and vehicle controller.
(() => {
  'use strict';
  const {round:R,floor:F,sin,max,min,abs,hypot}=Math;
  const spans=[
    [178,449,178,357],[348,-451,326,-519],[134,-683,50,-702],[-234,-739,-422,-750],
    [799,-343,797,-423],[1358,-992,1435,-1057],[1683,-1400,1777,-1426],[2020,-1466,2162,-1485],
    [-536,-345,-350,-342],[936,-270,1036,-217],[1638,-120,1841,-131],[1893,-126,1948,-94],
    [1958,32,1950,114],[1999,198,2186,203],[-1135,-151,-1081,-155],[-453,89,-395,93],
    [-158,98,65,89],[-298,311,-251,252],[-238,-150,-200,-295],[-175,-411,-166,-516],
    [33,-1434,99,-1439],[1236,296,1347,332],[1740,99,1699,32],[1581,-140,1526,-222],
    [1520,-277,1600,-392],[1608,-398,1683,-575],[2084,-1162,2161,-1177],
    [-2064,78,-1907,163],[-2226,-913,-2220,-772],[-2392,-1559,-2362,-1388],
    [-1493,-2677,-1329,-2677],[-219,-2269,-112,-2219],[794,-2334,928,-2370],
    [1877,-2436,2048,-2406],[2858,-2635,3050,-2730],[3477,-2236,3611,-2221],
    [3292,-1403,3460,-1400],[3111,157,3250,265],[2801,-195,2837,-46]
  ].map(([x,y,u,v])=>{
    const length=hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
    return {x,y,u,v,dx,dy,length,r:abs(dx)>abs(dy)?16:22,
      left:min(x,u)-29,right:max(x,u)+29,top:min(y,v)-36,bottom:max(y,v)+32};
  });
  function at(x,y,pad=0){
    for(const b of spans){
      if(x<b.left||x>b.right||y<b.top||y>b.bottom)continue;
      const t=(x-b.x)*b.dx+(y-b.y)*b.dy;
      if(t>=-pad&&t<=b.length+pad&&abs((y-b.y)*b.dx-(x-b.x)*b.dy)<b.r+pad)return b;
    }
  }
  function timber(b){
    const {left,top,x,y,dx,dy,length:L,r}=b;
    const img=document.createElement('canvas');
    img.width=b.right-left;img.height=b.bottom-top;
    const g=img.getContext('2d',{willReadFrequently:true});g.translate(-left,-top);
    const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
    const xy=(t,s)=>[x+dx*t-dy*s,y+dy*t+dx*s];
    const timber=['#a27345','#98633e','#94613b','#a77548','#ac804b','#95643d','#b38551','#9c6c3c'];
    const post=(t,s)=>{
      const [a,b]=xy(t,s);
      box(a-2,b-8,5,12,'#4c3024');box(a-1,b-7,3,10,'#825137');box(a-1,b-8,1,10,'#ad7246');
      box(a-2,b-9,5,2,'#d09a5b');box(a-1,b-9,3,1,'#ecc981');
      box(a-2,b-5,5,1,'#56402b');box(a-2,b-4,5,1,'#d7b672');
      box(a-2,b,5,2,'#53392890');
    };
    const side=dx>0?1:-1;
    // The near edge is deeper, with broken reflections below the pilings.
    for(let i=0;i<L;i++){
      const [a,b]=xy(i,side*r);
      box(a-1,b+2,3,4,'#43292370');box(a+1,b+6,2,2,'#52362528');
      if(i%11<6)box(a,b+9,3,1,'#f6e7bb57');
    }
    const spacing=max(2,R((L-5)/25));
    for(let i=0;i<=spacing;i++)post(3+(L-6)*i/spacing,-side*(r-1));
    // Rasterise planks on the pixel grid, including uneven ends and grain.
    for(let j=top;j<b.bottom;j++)for(let i=left;i<b.right;i++){
      const t=(i-x)*dx+(j-y)*dy,v=(j-y)*dx-(i-x)*dy;
      if(t<0||t>L)continue;
      const n=F(t/5),u=t-n*5,d=abs(v);
      if(d>r+R(sin(n*13.4)))continue;
      let c=timber[(n*5+F(sin(n)*2)+8)%8];
      if(u<.9)c='#63412f';
      else if(u<1.9)c=n%4?'#cb985a':'#dfae6d';
      else if(abs(sin(37*u+v*.24+n))<.12)c='#875d3a';
      if(d>r-2)c='#70452b';
      else if(d>r-5)c=u<.9?'#65442d':d>r-4?'#d3a05d':d>r-3?'#96643a':'#714731';
      else if(abs(d-(r-6))<.8&&u>2&&u<4)c='#614331';
      box(i,j,1,1,c);
      if(abs(d-r*.52)<2.5)box(i,j,1,1,'#53342136');
      if(t<5||t>L-5)box(i,j,1,1,'#81513060');
    }
    for(let i=0;i<=spacing;i++)post(3+(L-6)*i/spacing,side*(r-1));
    return img;
  }
  function draw(g,cam){
    for(const b of spans)if(b.left<cam.x+480&&b.right>cam.x&&b.top<cam.y+270&&b.bottom>cam.y)
      g.drawImage(b.img??=timber(b),b.left,b.top);
  }
  window.Crossings={at,spans,draw};
})();
