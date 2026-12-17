// Continuous watershed in world coordinates. A small distance lattice records
// the courses of streams; reeds, movement and the ground all use the same bank.
(() => {
  'use strict';
  const {min,max,sin,cos,abs,floor:F,round:R,sqrt}=Math;
  const clamp=(n,a,b)=>max(a,min(n,b));
  function stream(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  const rng=stream(8312);
  const tex=Float32Array.from({length:65536},()=>rng()-.5);
  function noise(x,y){
    const i=F(x),j=F(y),u=i&255,v=(i+1)&255,p=(j&255)<<8,q=((j+1)&255)<<8;
    let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);
    return (tex[u+p]*(1-a)+tex[v+p]*a)*(1-b)+(tex[u+q]*(1-a)+tex[v+q]*a)*b;
  }
  const falls=[
    {x:-390,y:-895,w:148,h:47,veils:[[-48,31],[-3,11],[34,16],[64,5]]},
    {x:1310,y:-1140,w:119,h:60,veils:[[-33,7],[0,22],[34,4]]},
    {x:1710,y:-245,w:157,h:38,veils:[[-75,9],[-36,18],[-6,5],[42,25],[80,9]]},
    {x:-2650,y:-2570,w:176,h:69,veils:[[-98,8],[-68,25],[-22,13],[9,33],[74,12],[97,6]]},
    {x:2178,y:-2967,w:132,h:53,veils:[[-49,18],[-17,9],[21,23],[58,4]]},
    {x:3370,y:-1095,w:149,h:64,veils:[[-64,17],[-24,9],[9,8],[45,25]]}
  ];
  function wall(x,y){
    return falls.some(f=>abs(x-f.x)<f.w&&abs(y-f.y)<f.h);
  }
  function reserve(x,y,pad=0){
    return falls.some(f=>abs(x-f.x)<f.w+12+pad&&abs(y-f.y)<f.h+12+pad);
  }
  const landmarks={
    pine:{x:-1040,y:-1050},falls:{x:-528,y:-809},lake:{x:610,y:-819},maple:{x:1730,y:-740},
    meadow:{x:380,y:-375},river:{x:-380,y:-375},marsh:{x:235,y:455}
  };
  const W=1305,H=745,ox=3432,oy=3852,step=6;
  const bed=new Float32Array(W*H).fill(142),road=new Float32Array(W*H).fill(90);
  function ellipse(grid,x,y,a,b,margin=75,island=false){
    const mx=max(0,F((x+ox-a-margin)/step)),M=min(W,F((x+ox+a+margin)/step)+2);
    for(let j=max(0,F((y+oy-b-margin)/step));j<H&&j*step-oy<y+b+margin;j++){
      const v=(j*step-oy-y)/b;
      for(let i=mx;i<M;i++){
        const u=(i*step-ox-x)/a,d=(sqrt(u*u+v*v)-1)*min(a,b),k=j*W+i;
        // Far from a stream only the sign matters, not its exact depth.
        if(island)grid[k]=max(-d,grid[k]);else grid[k]=min(d,grid[k]);
      }
    }
  }
  // Smooth curves with independently changing channel widths.
  const blend=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  function path(grid,knots){
    for(let i=1;i<knots.length;i++){
      const b=knots[i-1],c=knots[i],a=knots[i-2]||b,d=knots[i+1]||c;
      const n=Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])/6);
      for(let k=0;k<=n;k++){
        const t=k/n,x=blend(a[0],b[0],c[0],d[0],t),y=blend(a[1],b[1],c[1],d[1],t);
        const r=grid===road?1:max(4,b[2]*(1-t)+c[2]*t);
        ellipse(grid,x,y,r,r,grid===road?40:68);
      }
    }
  }
  // Rain-fed valleys, a split delta, the northern reservoir and its islands.
  path(bed,[[-762,-1710,20],[-669,-1505,24],[-396,-1383,18],[-521,-1155,28],[-402,-1027,32],
    [-390,-940,56],[-390,-837,68],[-293,-707,45],[-435,-569,36],[-485,-396,39],[-362,-277,60],
    [-232,-257,38],[-190,-84,26],[-85,122,34],[-37,175,37]]);
  path(bed,[[-1490,-754,28],[-1260,-901,19],[-1134,-767,16],[-1087,-567,14],[-810,-454,33],
    [-485,-396,22],[-698,-161,25],[-889,91,51],[-630,252,24],[-532,630,42]]);
  path(bed,[[-1474,300,23],[-1212,337,35],[-868,26,55],[-480,30,14],[-337,274,20],[-110,234,20],[-11,221,21]]);
  path(bed,[[1004,-1680,26],[907,-1507,34],[1080,-1436,20],[1302,-1280,18],[1310,-1211,32],
    [1310,-1060,34],[1110,-946,41],[864,-997,49],[544,-1031,38],[170,-832,32],
    [83,-565,28],[195,-431,19],[545,-551,28],[767,-401,22],[972,-276,20],[1096,35,23],[944,169,42]]);
  path(bed,[[1339,-1453,8],[1586,-1502,26],[1837,-1339,34],[2040,-1351,21],[2135,-1008,27],
    [1937,-876,12],[1856,-617,23],[1670,-497,38],[1710,-293,81],[1710,-195,90],[1804,-32,38],
    [1668,101,24],[1479,225,38],[1146,390,20],[978,500,30]]);
  path(bed,[[2368,-569,16],[2200,-609,29],[2140,-344,20],[2003,-157,25],[1804,-32,15],
    [2033,141,25],[2040,350,36],[2289,596,36]]);
  path(bed,[[60,-1652,26],[70,-1422,19],[305,-1279,21],[544,-1031,35]]);
  path(bed,[[1298,-757,17],[1144,-606,12],[1136,-480,18],[1000,-259,13]]);
  for(const p of [
    [-852,59,260,136],[-997,111,172,116],[-766,-8,155,103],[-1116,-95,77,56],
    [409,-1094,294,129],[624,-1011,304,161],[760,-1140,140,142],[345,-940,172,98],[183,-1177,159,73],
    [-390,-828,128,49],[1310,-1056,97,58],[1710,-183,158,62],[-1220,-1344,119,62],
    [-1269,-1301,56,47],[-855,-928,71,60],[-1085,-210,53,35],[476,-228,89,42],
    [670,-1460,57,27],[1840,-726,70,61],[2120,-1406,140,79],[2093,271,118,75],[1207,36,56,55],
    [1580,-320,74,51],[1770,-340,92,45],[1710,349,46,25],[-164,-457,67,39]
  ])ellipse(bed,...p);
  for(const p of [[470,-1015,71,35],[613,-1084,21,14],[748,-1117,41,28],[-867,42,80,50],
    [-1019,104,21,12],[2123,-1408,50,34],[2090,296,24,13]])ellipse(bed,...p,15,true);
  for(const p of [
    [[166,47],[145,-153],[351,-364],[245,-632],[-91,-726],[-547,-783],[-688,-1057],[-1018,-1050],[-1358,-1261]],
    [[778,53],[639,-143],[796,-323],[739,-676],[612,-824],[1068,-846],[1431,-1055],[1530,-1305],[1768,-1424],[2318,-1505]],
    [[-1526,-320],[-1124,-330],[-948,-446],[-666,-347],[-390,-348],[-27,-280],[342,-367],[671,-336],[823,-338],[1056,-211],[1346,-218],[1538,-122],[1933,-110],[1968,181],[2257,198]],
    [[-1501,43],[-1237,-125],[-934,-138],[-624,58],[-265,97],[21,90]],
    [[-622,560],[-460,469],[-229,213],[-272,14],[-166,-484],[-228,-803],[-145,-1354],[209,-1454],[475,-1540]],
    [[917,418],[1149,283],[1402,334],[1772,213],[1719,66],[1541,-233],[1637,-456],[1717,-740],[1595,-1010],[1826,-1146],[2136,-1170],[2438,-1288]]
  ])path(road,p);
  // Tributaries and snowmelt continue past the old banks. Keep them in the
  // same distance lattice as the paths used by animals and the map.
  for(const knots of [
    [[-3390,108,39],[-3145,-241,60],[-2610,-152,77],[-2275,-62,37],[-2032,132,31],[-1650,255,47],[-1474,300,23]],
    [[-3080,620,30],[-2965,256,48],[-2610,-152,71],[-2430,-409,36],[-2485,-750,47],[-2692,-1082,31],[-2600,-1495,26],[-2890,-1820,29],[-2810,-2215,39],[-2650,-2570,90],[-2575,-3020,46],[-2880,-3430,29],[-2780,-3834,27]],
    [[-3400,-853,21],[-3140,-1050,39],[-2879,-894,19],[-2478,-782,42],[-1984,-851,36],[-1762,-761,29],[-1490,-754,28]],
    [[-3380,-1950,27],[-2895,-1810,30],[-2640,-1608,28],[-2060,-1423,31],[-1910,-1087,28],[-1798,-770,35],[-1675,-389,32],[-1510,-201,26]],
    [[-3400,-2900,38],[-3044,-2802,26],[-2840,-2448,28],[-2648,-2570,54],[-2100,-2470,47],[-1680,-2582,48],[-1425,-2360,43],[-1679,-2122,33],[-1310,-1830,61],[-762,-1710,26]],
    [[-1470,-3800,20],[-1752,-3390,28],[-1381,-3186,29],[-1678,-2580,42],[-1020,-2812,27],[-421,-2778,32],[113,-2770,44],[191,-2240,56],[-47,-1920,30],[60,-1652,26]],
    [[-212,-3810,35],[-200,-3350,21],[88,-2910,46],[492,-2601,51],[823,-2233,22],[1161,-2096,33],[1004,-1680,26]],
    [[830,-3820,26],[1124,-3376,17],[943,-3057,32],[1365,-2922,17],[1806,-3045,36],[2177,-2963,52],[2164,-2580,25],[1951,-2206,36],[2230,-1968,23],[2120,-1440,20]],
    [[2282,-3810,20],[2135,-3381,27],[2177,-2963,18],[2539,-3199,31],[3060,-3418,19],[3690,-3030,46],[3491,-2625,29],[3157,-2520,21],[2930,-2080,37],[2460,-2025,25],[2240,-1970,20]],
    [[4380,-2205,21],[3827,-2370,45],[3510,-2245,23],[3617,-1880,31],[3380,-1659,38],[3370,-1095,51],[3180,-853,42],[3427,-512,24],[3350,-245,44],[3150,138,46],[3340,578,55]],
    [[4400,95,32],[4080,-270,41],[3890,20,80],[3504,-9,38],[3154,138,31],[2766,-131,56],[2606,-564,23],[2368,-569,16]],
    [[4321,-1218,16],[3940,-1379,38],[3573,-1108,24],[3370,-1095,72],[3100,-956,22],[2610,-1189,16],[2470,-1600,22]]
  ])path(bed,knots);
  for(const e of [[-2590,-150,237,101],[-2450,368,115,65],[-1850,58,89,54],[-3010,-720,92,113],
    [-2070,-1431,168,96],[-1958,-880,132,82],[-2650,-2509,174,98],[-1470,-3304,159,108],
    [-1270,-1888,95,80],[-95,-2794,509,331],[307,-2680,235,167],[52,-2263,173,94],[581,-3417,150,110],
    [1918,-3002,192,131],[2195,-2904,134,137],[2540,-2310,173,107],[3800,-2390,223,140],
    [3371,-1020,152,129],[3895,-1351,176,88],[3088,-766,112,98],[3626,32,216,157],[3920,27,202,122],
    [2551,347,115,71],[3000,-250,99,68]])ellipse(bed,...e);
  for(const e of [[-89,-2798,111,63],[182,-2637,32,58],[3612,23,74,53],[-2628,-158,64,31],[1891,-3032,45,48]])ellipse(bed,...e,15,true);
  for(const roadbed of [
    [[-3410,297],[-3108,248],[-2749,176],[-2261,310],[-1940,-268],[-1526,-320]],
    [[-3306,-1498],[-2840,-1330],[-2610,-1110],[-2110,-1022],[-1940,-268],[-1544,42]],
    [[-2180,-1022],[-2325,-1453],[-2394,-1942],[-1985,-2392],[-1820,-3012],[-2077,-3491],[-2830,-3502],[-3166,-3080],[-2850,-2266],[-2477,-1898]],
    [[-1340,-1260],[-1657,-1680],[-1912,-2210],[-1633,-2686],[-1213,-2775],[-846,-2320],[-326,-2255],[416,-2067],[725,-2582],[426,-3250],[-326,-3344],[-855,-2352]],
    [[-145,-1340],[-260,-1744],[-346,-2262]],[[1768,-1424],[1511,-1910],[1550,-2455],[725,-2582]],
    [[1556,-2459],[2235,-2380],[2812,-2789],[3274,-3133],[3884,-3291],[3690,-2599],[3540,-2052],[2981,-1290],[2438,-1288]],
    [[2438,-1288],[2600,-770],[2905,-497],[2827,149],[2446,224],[2258,198]],
    [[2980,-1290],[3340,-1400],[3763,-892],[3729,-465],[3837,295],[3502,364],[2827,149]]
  ])path(road,roadbed);
  function sample(grid,x,y){
    x=clamp((x+ox)/step,0,W-1.001);y=clamp((y+oy)/step,0,H-1.001);
    const i=F(x),j=F(y),k=j*W+i; x-=i;y-=j;
    return (grid[k]*(1-x)+grid[k+1]*x)*(1-y)+(grid[k+W]*(1-x)+grid[k+W+1]*x)*y;
  }
  const trail=(x,y)=>sample(road,x,y);
  const bankEdge=(x,y)=>max(-x,x-959,-y,0);
  // Continue the precise silhouettes at the old map seams.
  const rim=[[-16,142,109,58],[30,188,80,47],[-14,239,65,54],[12,297,57,31],[56,319,50,28],
    [914,184,53,34],[954,163,47,28],[922,305,57,39],[892,284,59,50],[968,502,58,47]];
  function joinBank(x,y,coarse,rough){
    const gap=bankEdge(x,y);
    if(gap>=175)return coarse+rough;
    let d=130;
    for(const [a,b,w,h] of rim){
      if(abs(x-a)>w+85||abs(y-b)>h+85)continue;
      const u=(x-a)/w,v=(y-b)/h;
      d=min(d,(sqrt(u*u+v*v)-1)*h);
    }
    const ratio=clamp((gap-14)/54,0,1);
    let depth=min(d,coarse+(1-ratio)*80)+rough;
    if(gap<12&&window.Marsh?.oldShore){
      const old=Marsh.oldShore(clamp(x,0,959),clamp(y,0,539));
      const m=gap/12;
      depth=old+(depth-old)*m;
    }
    return depth;
  }
  function shore(x,y){
    x=R(x);y=R(y);
    return joinBank(x,y,sample(bed,x,y),
      noise(x/33,y/20)*18+noise(x/11,y/7)*8+noise(x/4,y/3)*4+noise(x/2,y/1.6)*1.5);
  }
  const labels=['marsh','pine','meadow','maple','river','falls','lake','snow'];
  function biome(x,y){
    const bx=x+noise(x/126,y/74)*80,by=y+noise(y/89,x/81)*48;
    if(bankEdge(x,y)<66)return 0;
    for(const f of falls){
      if(abs(bx-f.x)+abs(by-f.y)*.92<330&&abs(by-f.y)<195)return 5;
    }
    if(by< -1630){
      if(bx>779)return by< -2570||by< -2260&&bx>2300?7:1;
      if(bx> -720)return by< -3190?1:6;
      if(by< -3200)return 7;
      return bx> -1965?2:1;
    }
    if(bx< -1450)return by< -540?1:by>76&&bx< -2120?0:4;
    if(bx>2400)return by< -440?3:by<210?0:4;
    if(((bx-523)/640)**2+((by+1051)/333)**2<1||
       ((bx+900)/458)**2+((by-48)/310)**2<1)return 6;
    if(by< -1220||bx< -627&&by< -417||bx>=2190&&by< -855)return 1;
    if(bx>1220&&by< -300||bx>1840&&by>85)return 3;
    if(bx< -223&&by< -60||bx>1170||bx< -823)return 4;
    return 2;
  }
  const region=(x,y)=>labels[biome(x,y)];
  // The biome only changes over tens of metres. Share the labels between
  // neighbouring pixels, including chunks loaded on later visits.
  const districts=new Int8Array(W*H).fill(-1);
  function district(x,y){
    const i=clamp(R((x+ox)/step),0,W-1),j=clamp(R((y+oy)/step),0,H-1);
    const k=i+j*W;
    if(districts[k]<0)districts[k]=biome(i*step-ox,j*step-oy);
    return districts[k];
  }
  const palette=str=>str.split(' ').map(s=>0xff000000|parseInt(s.slice(0,2),16)|parseInt(s.slice(2,4),16)<<8|parseInt(s.slice(4),16)<<16);
  const ground=[
    palette('54563e 605f43 70704e 817e59 908858 9f925b ab9a5c bba15e c9a860 d7b36b dfc37a'),
    palette('38473b 414d3e 4c5943 586148 656d4e 737755 7e835c 909264 a6a56e bbb273 c9c081'),
    palette('60583e 6c6444 7e744b 8e8152 9e8b53 ac9551 b8a358 c7b161 dcc071 e3cb83 f3dc9c'),
    palette('584237 704d39 825840 8e6948 a37446 af834d c38a4b d39650 dfa35e e5b46b f2ce88'),
    palette('464e3d 545d45 63684a 6e754f 7c8258 8b8d5b 969965 a3a669 b8b575 c4bb80 dbcd9a'),
    palette('424d41 505b4b 626953 6c7456 7e8060 8e8a64 9d986b aaa576 b5ae86 c5bd96 decda3'),
    palette('435043 505b4c 626951 707756 80855a 8e905e 999c65 aba86c b9b475 ccc082 dfce95'),
    palette('475667 586777 6f8090 83959c 95a8b2 a9bbc0 bdcfd2 cbdadc d8e4df e8efe3 f8f7e8')
  ];
  const track=palette('544d43 62584a 70624e 7f6c52 907b5b a18a64 b2986c c2a879 d1b687 dfc398 ebcfa1');
  const sand=palette('6d725f 7c8069 90967c a1a88e b4b99e c2c6ae d1d1b7 dedfc7 e3e2cd eee9cf f8f0d7');
  const shoreGrass=palette('49543d 565d47 656d50 717957 7d845e 8b9066 999a6b a5a674 b2af77 c0b87f cec28a');
  const lake=palette('304c54 3b6066 486f76 557f84 679297 7aa6a2 8eb4ad a2c1b5 b5cbbd c9d6c4 dddeca');
  const waterway=palette('355453 446860 507b70 639085 76a092 8aafa0 9ebeb1 b2c8b7 c1d0c1 d4dbc9 e6e3cf');
  const marsh=palette('4f6860 58746a 638279 6f9086 7f9e94 8eaca0 a3bbae b4c6b7 c4cdbb d6d7c4 e6e2cb');
  const scratch=document.createElement('canvas'),bg=scratch.getContext('2d',{willReadFrequently:true});
  // Blend colours in an uneven band where one forest gives way to the next.
  function mix(a,b,p){
    const q=256-p;
    return 0xff000000|(((a&0xff00ff)*q+(b&0xff00ff)*p)>>8)&0xff00ff|(((a&0xff00)*q+(b&0xff00)*p)>>8)&0xff00;
  }
  function paint(g,left,top,w,h){
    if(scratch.width!==w||scratch.height!==h){scratch.width=w;scratch.height=h}
    const image=bg.createImageData(w,h),px=new Uint32Array(image.data.buffer),wet=new Uint8Array(w*h);
    const border=left+w> -175&&left<1135&&top+h> -175;
    for(let y=top,i=0;y<top+h;y++)for(let x=left;x<left+w;x++,i++){
      const n=noise(x/33,y/20),m=noise(x/11,y/7),s=noise(x/4,y/3),q=noise(x/2,y/1.6);
      const rough=n*18+m*8+s*4+q*1.5,raw=sample(bed,x,y);
      const d=border?joinBank(x,y,raw,rough):raw+rough;
      const type=district(x+m*9,y+s*7);
      const shade=noise((x-y*1.25)/43,y/85)*2+noise(x/81,y/45)*1.25;
      const light=5.4+1.35*shade-1.7*max(0,1-bankEdge(x,y)/52);
      let pal,value;
      if(d<0){
        wet[i]=1;
        const ref=noise(x/21,y/28)*1.9+noise(x/13,y/3)*1.4+noise(x/50,y/7)*2.2;
        value=light*.6+2.4+ref+s*.9+max(-2,d*.041)+max(0,5+d)*.6;
        if(d< -7&&d> -12)value+=.68;
        pal=type===0?marsh:type===6||type===1?lake:waterway;
      }else{
        const roadDist=trail(x,y)+n*22+m*12+s*4+q*3;
        const patches=noise(x/63+4,y/39)*2.45+n*1.6+m*.66+s*.3;
        const meadow=patches<-.39||d<6;
        pal=roadDist<12?track:meadow?shoreGrass:ground[type];
        value=light+noise(x/45+9,y/31)*1.37+n*1.62+m*1.48+s*.88+q*.62;
        if(d<1.5)value-=2;
        const beach=noise(x/28+16,y/16)*2.7+noise(x/10+8,y/6)*1.3+s*.75+q*.5;
        if(d<10&&beach>.25||d<3&&beach>-.5||beach>1.5&&patches<0){
          pal=sand;value=light+beach*.8+m*1.4+s*.8+q*.48;
        }
        const k=clamp(F(value),0,10);
        if(type===7&&d>4&&roadDist>9)pal=ground[type];
        if(pal===ground[type]){
          const rr=district(x+n*145+34,y+m*103+26);
          if(rr!==type){px[i]=mix(pal[k],ground[rr][k],96);continue}
        }
      }
      px[i]=pal[clamp(F(value),0,10)];
    }
    // Pick surface flecks by world cell so they cross chunk boundaries.
    function dash(x,y,len,colour,alpha){
      if(y<0||y>=h)return;
      const last=y*w+min(w,x+len);
      for(let p=y*w+max(0,x);p<last;p++)px[p]=mix(px[p],colour,alpha);
    }
    for(let j=F((top-1)/24);j<=(top+h)/24;j++)for(let i=F((left-8)/24);i<=(left+w+1)/24;i++){
      const r=stream(i*99509+j*997+19866);
      for(let n=0;n<41;n++){
        const x=24*i+F(r()*24)-left,y=24*j+F(r()*24)-top;
        const a=r(),b=r(),c=r();
        if(x< -7||x>w||y< -1||y>=h)continue;
        if(x<0||x>=w||y<0?shore(x+left,y+top)<0:wet[x+y*w]){
          if(a<.46)continue;
          dash(x,y,2+F(c*6),b<.5?0xdcfaff:0x68572d,b<.5?61:46);
        }else{
          const colour=b<.5?0xaaf2ff:0x354955;
          dash(x,y,1+F(c*4),colour,26);
          if(a<.25)dash(x-1,y+1,2,colour,26);
        }
      }
    }
    bg.putImageData(image,0,0);
    g.drawImage(scratch,left,top);
  }
  // Build each escarpment just once. Its rock strata and hanging moss sit
  // on opposite sides of the animated threads of falling water.
  const stone=['#313c37','#414c45','#515a4e','#696d58','#828063','#9e9878','#bab28e','#d4c699'];
  const lichen=['#36452d','#4a582f','#687336','#898e41','#a7a24f','#cec166'];
  function oval(g,x,y,w,h,c){
    g.fillStyle=c;
    for(let dy=-h;dy<=h;dy++){
      const z=R(w*sqrt(1-dy*dy/((h+.3)*(h+.3))));
      g.fillRect(R(x)-z,R(y)+dy,2*z+1,1);
    }
  }
  function shelf(f){
    const random=stream(f.x*763);
    const dice=(a,b)=>a+F(random()*(1+b-a)),pick=a=>a[dice(0,a.length-1)];
    const {w,h}=f;
    const width=2*(w+30),height=2*(h+40);
    function slab(name){
      const img=document.createElement('canvas');
      img.width=width;img.height=height;f[name]=img;
      const ctx=img.getContext('2d',{willReadFrequently:true});
      ctx.translate(w+30,h+40);
      return ctx;
    }
    let g=slab('stone');
    const p=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
    const moss=(x,y,s,drop)=>{
      const lip=dice(2,5);
      for(let i=0;i<s;i++){
        const v=dice(-s,s),yy=y+dice(-3,1),xx=x+v;
        p(xx,yy,dice(2,6),lip+1,lichen[dice(0,2)]);
        p(xx-1,yy-1,dice(2,5),2,lichen[dice(2,4)]);
        if(i%3===0)p(xx,yy-2,2,1,lichen[5]);
        if(i%4===1&&drop>0){
          const len=dice(3,drop);
          p(xx,yy+1,1,len,lichen[1]);
          for(let k=1;k<len;k+=2)p(xx-(k%3===0?1:0),yy+k,2,2,lichen[dice(1,3)]);
        }
      }
      if(random()<.57){
        for(let z=0;z<dice(3,7);z++){
          const xx=x+dice(-4,3),len=dice(3,8);
          p(xx,y-len,1,len,lichen[1]);p(xx,y-len-1,2,3,lichen[3]);
          if(z%3===0)p(xx,y-len-1,2,1,pick(['#e3a43a','#f5d67d','#e5d6a9']));
        }
      }
    };
    // Split horizontal beds into planes, fissures and overhanging lips.
    function crag(x,y,a,b,tone=0,wet=false){
      const topH=max(2,R(a*.21)),incline=dice(-1,1),split=dice(-a+1,R(a*.35));
      for(let j=-a;j<=a;j++){
        const slope=F(incline*j*.1),edge=max(0,abs(j)-a*.62);
        const lip=y-b+slope+F(edge*.53+noise(j/5,x)*3);
        const top=lip-topH+R(edge*.32);
        const base=y+slope-R(edge*.62)+dice(-1,1);
        const side=j>split?0:2;
        const i=clamp(side+tone+(abs(j)>a*.8?-1:0)+(j<=split-2&&j>split-6?1:0),0,3);
        p(x+j,top,1,base-top+1,stone[i]);
        p(x+j,lip+1,1,max(1,base-lip-dice(2,6)),stone[min(4,i+1)]);
        p(x+j,top,1,max(1,lip-top),stone[clamp(5+tone-F(edge*.21),2,7)]);
        if(j<split+2||random()<.48)p(x+j,lip-1,1,1,stone[min(7,6+tone)]);
        if(random()<.07)p(x+j,lip+2,1,dice(2,max(2,b-3)),stone[0]);
      }
      for(let j=0;j<a*.45;j++){
        const xx=x+dice(-a+2,a-3),yy=y+dice(-b+2,-2);
        p(xx,yy,dice(1,6),dice(1,2),stone[clamp(dice(1,4)+tone,0,6)]);
      }
      if(wet){
        p(x-a-1,y,a*2,1,'#c8ddc8');
        p(x-a+2,y+2,a+1,1,'#e8edce');
      }
      if(random()<.69)moss(x+dice(-4,1),y-b-topH,max(3,F(a*.58)),max(4,F(b*.79)));
    }
    // Reflected shadow, pool and the dark recess behind the cascade.
    oval(g,3,h-4,w+11,17,'#23333145');
    oval(g,0,h-3,R(w*.78),15,'#457774');
    for(let j=0;j<150;j++){
      const x=dice(-w*.68,w*.68),y=h+dice(-5,18);
      p(x,y,dice(2,17),dice(1,3),pick(['#436e745c','#7caa976d','#9ac7be6a']));
    }
    for(let x=-w+3;x<w-3;x++){
      const lift=R(9*noise(x/41,f.y)+4*noise(x/14,f.y+3)+max(0,abs(x)-w*.65)*.48);
      p(x,-h+lift,1,2*h-lift-3,stone[0]);
    }
    for(let y=-h+16;y<h+9;y+=19){
      let x=-w+4;
      while(x<w-9){
        const a=min(dice(8,27),F((w-x)/2));
        const dy=y===-h+16?R(max(0,abs(x+a)-w*.6)*.45):0;
        crag(x+a,min(y+dy+dice(-3,3),h),a+1,dice(20,29),y===-h+16?0:-1);
        x+=2*a-1;
      }
    }
    for(let i=0;i<17;i++){
      const x=dice(-w+13,w-14),y=dice(-h+27,h-5);
      crag(x,y,dice(5,21),dice(6,17),dice(-1,0));
    }
    const near=f.veils.map(([x,r])=>x-r);
    const far=f.veils.map(([x,r])=>x+r);
    for(const dir of [-1,1]){
      const edge=dir<0?-min(...near):max(...far);
      for(let y=-h+16;y<=h+5;y+=16){
        const xx=dir*dice(edge+9,w-15);
        crag(xx,y,dice(11,24),dice(10,26),0);
      }
      for(let i=0;i<6;i++){
        const x=dir*dice(edge+2,w-7),y=h+dice(-4,6);
        crag(x,y,dice(4,14),dice(5,13),0,abs(x)<w*.79);
      }
    }
    // Side scree and smaller boulders soften the bottom and side profiles.
    for(const dir of [-1,1]){
      for(let i=0;i<8;i++){
        const y=dice(-h+24,h-6);
        crag(dir*dice(w-9,w+1),y,dice(4,12),dice(7,13),dice(-1,1));
      }
      for(let j=0;j<12;j++){
        const x=dir*dice(w-23,w+7);
        crag(x,dice(h-4,h+11),dice(3,9),dice(4,10),dice(0,1));
      }
    }
    f.strands=[];f.spray=[];f.steps=[];
    for(let [cx,r] of f.veils){
      const lip=-h+dice(-4,0);
      const bottom=h-dice(0,6);
      const len=bottom-lip;
      const k=dice(-2,2);
      // A shadow beneath each veil, then a few long bands of blue-grey.
      oval(g,cx,lip-5,r+3,7,'#76a599');
      oval(g,cx,lip-4,r+1,6,'#97bcb0');
      for(let j=0;j<r;j++){
        p(cx+dice(-r,r-4),lip-dice(4,10),dice(2,9),1,pick(['#e2eedb','#659c9a','#a8d2c0']));
      }
      for(let j=-r-3;j<=r+3;j++){
        const x=cx+j;
        const start=lip+R(noise(x/5,f.x)*3),feather=abs(j)>r-2;
        const ink=feather?pick(['#547e79','#6da09a','#99b9ae','#658582']):
          pick(['#a2cac3','#91c1bd','#b4d4c9','#8ab9b8','#67989c']);
        const top=start-dice(1,4);
        p(x,top,1,lip-top,ink);
        p(x,start,1,len,ink);
        p(x,start,1,dice(1,5),feather?'#cbdfce':'#edf0d5');
        if(j%7===0)p(x,start-3,2,3,'#e0efde');
        if(!feather&&noise(x/5,f.y)>.04){
          p(x,start+3,1,len-3,'#c6e2d7');
          p(x,start,1,dice(4,25),'#f7f7de');
        }
        if((j+r)%2===0)f.strands.push({
          x,start,len,width:dice(1,r<10?2:4),pace:1.1+random()*.6,phase:random(),side:j/r,
          c:feather?'#a0c6b6b0':pick(['#fbffe7cc','#e9f8e9c4','#d8eeecbc','#c1e1daab'])
        });
      }
      for(let z=0;z<r*1.85;z++)f.spray.push({
        x:cx+dice(-r,r),y:bottom,pace:1.3+random(),phase:random(),dx:dice(-14,14),dy:dice(3,22)
      });
      oval(g,cx,bottom,r+10,8,'#a8d3c3');
      for(let j=0;j<r*3;j++){
        const x=cx+dice(-r-4,r+4),y=bottom+dice(-2,6);
        p(x,y,dice(3,9),dice(1,3),pick(['#93c2b3','#d0ebd9','#e0efdc']));
      }
    }
    g=slab('ledge');
    for(const [x,r] of f.veils){
      const dir=x<0?-1:1;
      const xx=x+dir*(r+7);
      crag(xx,h-1,dice(5,10),dice(6,19),0,true);
      // A shelf jutting in from the side catches one stream and breaks
      // it up into a shorter, wider fan beneath.
      if(r>=16){
        const shelfY=dice(-7,8),ledgeX=x+dir*(r-6);
        for(let i=0;i<4;i++){
          const boulderX=ledgeX+dir*(i*10+5);
          crag(boulderX,shelfY+9+i*3,10,13+i*3,dice(-1,0));
        }
        p(ledgeX-4,shelfY-5,10,2,'#b7d9c5');
        for(let dx=-5;dx<=5;dx++){
          const xx=ledgeX+dx;
          const top=shelfY+dice(-6,-3);
          const span=h-top-3;
          p(xx,top,1,span,pick(['#689d9a','#9ec7bc','#97beba','#c5d9ca']));
          p(xx,top,1,dice(2,5),'#e7f3e0');
          f.steps.push({x:xx,y:top,span,phase:random(),pace:1.6+random(),dx});
        }
        oval(g,ledgeX,shelfY-5,8,2,'#cfe8d7');
      }
    }
  }
  function cascade(g,f,t){
    if(!f.stone)shelf(f);
    const {w,h}=f;
    g.save();g.translate(f.x,f.y);
    g.drawImage(f.stone,-w-30,-h-40);
    for(const s of f.strands){
      const u=(t*s.pace+s.phase)%1;
      const slide=.15*u+.85*u*u;
      const x=R(s.x+s.side*(u*u*4+sin(t*5+s.x)*1.2)),y=R(s.start+slide*s.len);
      g.fillStyle=s.c;
      g.fillRect(x,y,s.width,min(s.start+s.len+2-y,R(4+u*17)));
      if(u>.2)g.fillRect(x,y-6,1,3);
      if(u<.36)g.fillRect(x,s.start-3+F(u*10),s.width,2);
    }
    for(let i=0;i<f.veils.length;i++){
      const [x,r]=f.veils[i];
      for(let j=0;j<3;j++){
        const phase=(t*.56+j/3+i*.29)%1;
        g.globalAlpha=(1-phase)*.7;
        g.fillStyle='#fffde6';
        for(let side of [-1,1]){
          const y=R(h+2+phase*16),w=R(r+phase*20);
          g.fillRect(x+R(side*w*.5),y,R(w*.55),1);
          g.fillRect(x+R(side*w*.76),y-2,6,1);
          g.fillRect(x+R(side*w*.86),y-3,4,1);
        }
      }
      g.globalAlpha=1;
      for(let j=-r;j<=r;j+=5){
        const y=h-5+R(1.4*sin(t*6+i+j)+1.7*cos(t*5-j*11));
        oval(g,x+j,y,6,5,'#d8efde');
        oval(g,x+j,y-2,5,3,'#f5f9e8');
      }
    }
    for(const s of f.spray){
      const u=(s.phase+t*s.pace)%1;
      g.fillStyle=u<.58?'#ffffe4':'#e2fff0d6';
      g.fillRect(R(s.x+u*s.dx),R(s.y-2-s.dy*4*u*(1-u)),u<.62?2:1,2);
    }
    g.drawImage(f.ledge,-w-30,-h-40);
    for(const v of f.steps){
      const u=(t*v.pace+v.phase)%1;
      const x=R(v.x+v.dx*.7*u*u),y=R(v.y+v.span*u*u);
      g.fillStyle='#eefae1ce';
      g.fillRect(x,y,2,min(9,h-1-y));
      if(u<.45)g.fillRect(v.x,v.y-R(4*sin(u*7)),1,2);
      g.fillRect(x,h-3+R(1.3*sin(t*5+v.x)),4,2);
    }
    for(let i=0;i<24;i++){
      // Rising spray travels obliquely in the valley breeze.
      const u=(t*.43+i*.371)%1;
      g.globalAlpha=.097*sin(u*Math.PI);
      oval(g,R(sin(i*11.3)*w*.61+u*31),h-R(u*35),23,8,'#e3f7eb');
    }
    g.restore();
  }
  function water(ctx,t,cam){
    const left=cam.x,top=cam.y;
    ctx.save();
    // Small groups of glints, a broken reflected skyline and fish rings.
    for(let j=F((top-9)/16);j<=(top+279)/16;j++){
      for(let i=F((left-16)/24);i<=(left+497)/24;i++){
        const code=(Math.imul(i*4307+j*8273,73856093)>>>0);
        const x=24*i+(code%23),y=16*j+((code>>>6)%16);
        if(x>=0&&y>=0&&x<960&&y<540)continue;
        const depth=shore(x,y);
        if(depth> -5)continue;
        const p=(code>>>8)%213;
        const light=.53*sin(t*1.56+p)+.47*cos(t*2.19-p+x*.13);
        const xx=R(x+sin(t*.93+p)*3);
        ctx.fillStyle=light>.73?'#fffee1ca':light>.2?'#fffada6e':'#315a652d';
        ctx.fillRect(xx,y,2+R(abs(light)*7),1);
        if(light>.6)ctx.fillRect(xx+4,y+2,5,1);
        if(light>.95)ctx.fillRect(xx+1,y-2,1,5);
        if(depth< -16&&code%9===0){
          const u=(t*.46+p*.137)%4;
          if(u>=1)continue;
          const w=R(u*13),h=R(u*4);
          ctx.globalAlpha=.64*(1-u);
          ctx.fillStyle='#faffda';
          ctx.fillRect(x-(w>>1),y+h,w,1);ctx.fillRect(x-(w>>1),y-h,w,1);
          for(let k of [-1,1]){
            ctx.fillRect(x+k*w,y-1,2,3);
            ctx.fillRect(x+R(k*w*.78),y+h-1,3,1);
          }
          ctx.globalAlpha=1;
        }
      }
    }
    for(const f of falls){
      if(f.x+f.w+30<left||f.x-f.w-30>left+480||f.y+f.h+40<top||f.y-f.h-40>top+270)continue;
      cascade(ctx,f,t);
    }
    ctx.restore();
  }
  window.Terrain={shore,trail,region,paint,water,wall,reserve,falls,landmarks};
})();
