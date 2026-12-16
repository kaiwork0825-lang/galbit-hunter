// Each hunt has eight broad entrances and eight home ranges. Only the terrain
// is fixed. A separate seed keeps a trail independent of frame rate, weather,
// sound generation, wildlife drawing and the order in which chunks load.
(() => {
  'use strict';
  const {abs,hypot,floor,min,max}=Math;
  // Keep coordinates identical before and after JSON serialization at the
  // wetland's zero meridian, where Math.round can produce negative zero.
  const round=n=>Math.round(n)+0;
  const ranges=[
    {
      starts:[
        [-24,433,70,491,'지프 서쪽 둔덕'],[85,446,130,498,'나무다리 남서쪽'],
        [247,439,296,491,'징검다리 남쪽'],[103,290,164,346,'나무다리 북서쪽'],
        [189,277,246,349,'나무다리 북쪽'],[268,305,336,369,'징검다리 북쪽'],
        [357,276,431,356,'습지 남동쪽 풀밭'],[349,182,432,253,'야영지 동쪽']
      ],
      homes:[
        [-153,-357,27,-207],[105,-352,279,-188],[339,-395,545,-282],[600,-276,785,-109],
        [819,-200,962,-71],[212,-714,476,-555],[658,-814,955,-623],[-203,-672,-13,-536]
      ]
    },
    {
      starts:[
        [130,25,272,137],[75,-223,196,-90],[-169,-85,-11,54],[325,-170,522,-56],
        [-389,-207,-251,-54],[-380,73,-243,214],[211,-395,381,-268],[-129,-387,27,-260]
      ],
      homes:[
        [-1172,-1131,-966,-924],[-1274,-614,-1005,-449],[-904,-753,-667,-544],[-878,-1136,-630,-985],
        [-686,-944,-542,-675],[-1342,-1469,-1046,-1241],[-383,-1394,-87,-1130],[-1366,-876,-1141,-679]
      ]
    },
    {
      starts:[
        [503,201,676,325],[627,19,807,128],[763,-172,891,-25],[448,-355,603,-175],
        [690,-420,883,-258],[539,-689,716,-537],[185,-739,383,-510],[753,-815,880,-680]
      ],
      homes:[
        [1264,-831,1473,-545],[1484,-1143,1684,-963],[1900,-946,2085,-687],[1853,-1168,2072,-993],
        [2179,-912,2317,-665],[1834,-563,2052,-406],[1582,-1403,1860,-1232],[1534,-768,1739,-610]
      ]
    }
  ];

  function newSeed(previous=0){
    const numbers=new Uint32Array(2);
    if(window.crypto?.getRandomValues)window.crypto.getRandomValues(numbers);
    else {numbers[0]=Date.now();numbers[1]=Math.random()*4294967296}
    let seed=(numbers[0]^numbers[1])>>>0;
    // Three bits per area. Prevent an immediate repeat on *each* day, even
    // if a new game was requested by reloading rather than using the menu.
    for(let shift=0;previous&&shift<18;shift+=3){
      if(((seed^previous)>>>shift&7)===0){
        const change=1+((numbers[1]>>>shift)&127)%7;
        seed=(seed^(change<<shift))>>>0;
      }
    }
    return seed||0x80000000;
  }

  // A small, lazy navigation grid in world space. A route can go over timber,
  // but a trace cannot be left there. No image chunk needs to be rendered.
  const cell=12,cols=320,rows=180,size=cols*rows;
  const index=(x,y)=>round((x-Land.west)/cell)+cols*round((y-Land.north)/cell);
  const point=i=>[Land.west+i%cols*cell,Land.north+floor(i/cols)*cell];
  const offsets=[1,cols+1,cols,cols-1,-1,-cols-1,-cols,1-cols];
  const nodes=new Int8Array(size),checked=new Uint8Array(size),links=new Uint8Array(size);
  const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  function open(x,y){
    if(x< -1404||x>2364||y< -1566||y>505||Terrain.reserve(x,y,2)||Journey.clearing(x,y))return false;
    if(hypot(x-265,y-221)<43||abs(x-178)<39&&y>451)return false;
    return Marsh.shore(x,y)>2||!!Crossings.at(x,y,-2);
  }
  function dry(x,y,margin=7){
    return open(x,y)&&Marsh.shore(x,y)>=margin&&!Crossings.at(x,y,6);
  }
  function clear(a,b){
    // Visit every terrain pixel touched, even at a diagonal turn. Sparse
    // samples can skip a one-pixel inlet along the irregular banks.
    const [x0,y0]=a,[x1,y1]=b;
    const dx=x1-x0,dy=y1-y0,sx=Math.sign(dx),sy=Math.sign(dy);
    let x=x0,y=y0;
    while(x!==x1||y!==y1){
      const ex=abs((2*(x-x0)+sx)*dy),ey=abs((2*(y-y0)+sy)*dx);
      if(dx&&dy&&ex===ey&&(!open(x+sx,y)||!open(x,y+sy)))return false;
      if(!dy||dx&&ex<=ey)x+=sx;
      if(!dx||dy&&ey<=ex)y+=sy;
      if(!open(x,y))return false;
    }
    return true;
  }
  function valid(i){
    if(!nodes[i])nodes[i]=open(...point(i))?1:-1;
    return nodes[i]>0;
  }
  function edge(i,j,dir){
    const mask=1<<dir,back=1<<((dir+4)%8);
    if(!(checked[i]&mask)){
      checked[i]|=mask;checked[j]|=back;
      if(valid(j)&&clear(point(min(i,j)),point(max(i,j)))){links[i]|=mask;links[j]|=back}
    }
    return links[i]&mask;
  }

  // A* with a soft preference for different glades on every expedition.
  // Heap entries keep their own cost so stale offers can simply be skipped.
  function connect(start,end,random){
    const first=index(...start),last=index(...end);
    if(!valid(first)||!valid(last)||!clear(start,point(first))||!clear(end,point(last)))return;
    const costs=new Float64Array(size).fill(Infinity),prev=new Int32Array(size);
    const [tx,ty]=point(last),phase=random()*6.28,bend=random()*6.28;
    const heap=[];
    function push(entry){
      let i=heap.length;
      while(i>0){
        const p=(i-1)>>1;
        if(heap[p].f<=entry.f)break;
        heap[i]=heap[p];i=p;
      }
      heap[i]=entry;
    }
    function pop(){
      const root=heap[0],tail=heap.pop();
      if(heap.length){
        let i=0;
        while(i*2+1<heap.length){
          let j=i*2+1;
          if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;
          if(heap[j].f>=tail.f)break;
          heap[i]=heap[j];i=j;
        }
        heap[i]=tail;
      }
      return root;
    }
    costs[first]=0;
    push({i:first,g:0,f:0});
    while(heap.length){
      const {i,g}=pop();
      if(g>costs[i])continue;
      if(i===last){
        const path=[];
        for(let j=last;;j=prev[j]){
          path.push(point(j));
          if(j===first)break;
        }
        path.reverse();
        if(distance(start,path[0]))path.unshift(start);
        if(distance(end,path.at(-1)))path.push(end);
        return path;
      }
      for(let k=0;k<8;k++){
        const j=i+offsets[k];
        if(costs[j]<=g||!edge(i,j,k))continue;
        const [x,y]=point(j);
        const effort=1.34+.27*Math.sin(x/79+phase)*Math.cos(y/63+bend)+.13*Math.sin(y/37+x/57+bend);
        const cost=g+cell*(k%2?Math.SQRT2:1)*effort;
        if(cost>=costs[j])continue;
        costs[j]=cost;prev[j]=i;
        push({i:j,g:cost,f:cost+1.19*hypot(x-tx,y-ty)});
      }
    }
  }
  // Replace grid corners with longer, varied strides. Test both sides of a
  // bend before shifting it. A bridge or tight bank keeps its original shape.
  function soften(path,random){
    const line=[path[0]];
    for(let i=0;i<path.length-1;){
      let j=min(path.length-1,i+4+floor(random()*5));
      while(j>i+1&&!clear(path[i],path[j]))j--;
      line.push(path[j]);i=j;
    }
    for(let i=1;i<line.length-1;i++){
      const a=line[i-1],b=line[i+1],c=line[i];
      const spread=min(29,distance(a,c)*.32,distance(b,c)*.32);
      const p=[round(c[0]+(random()*2-1)*spread),round(c[1]+(random()*2-1)*spread)];
      if(open(...p)&&clear(a,p)&&clear(p,b))line[i]=p;
    }
    return line;
  }

  // Sample along travelled distance. Keeping the actual vertex in the
  // polyline makes the animal's step, the ink and the journal agree exactly.
  function signs(line,count,random){
    const samples=[];
    let total=0;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],len=distance(a,b),n=Math.ceil(len/14);
      for(let j=1;j<=n;j++){
        const p=mix(a,b,j/n);
        if(dry(...p))samples.push({p,i,t:total+len*j/n});
      }
      total+=len;
    }
    const endpoint=line.at(-1);
    if(total<540||total>count*600)return;
    const lastGap=min(total*.39,257+random()*158);
    const picks=[{p:line[0],t:0,i:0}];
    for(let k=1;k<count;k++){
      const at=(total-lastGap)*(k+(k===count-1?0:random()*.38-.19))/(count-1);
      let best,score=Infinity;
      for(const o of samples){
        const d=abs(o.t-at);
        if(d>238||o.t<picks.at(-1).t+94||distance(o.p,endpoint)<214)continue;
        if(picks.some(a=>distance(a.p,o.p)<91))continue;
        const value=d+random()*44;
        if(value<score){score=value;best=o}
      }
      if(!best)return;
      picks.push(best);
    }
    const route=[],steps=[];
    for(let i=0;i<line.length;i++){
      for(const a of picks)if(a.i===i){
        steps.push(route.length);
        route.push(a.p);
      }
      if(!route.length||distance(route.at(-1),line[i])>.01)route.push(line[i]);
    }
    return {route,steps};
  }
  function generate(day,seed){
    const zones=ranges[day-1],bits=seed>>>(6*(day-1));
    const first=bits&7,last=(bits>>3)&7;
    let n=(seed^Math.imul(0x9e3779b9,day))>>>0;
    const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
    function choose([x,y,u,v],margin){
      for(let i=0;i<36;i++){
        const p=[round(x+(u-x)*random()),round(y+(v-y)*random())];
        if(dry(...p,margin)&&valid(index(...p)))return p;
      }
    }
    for(let attempt=0;attempt<48;attempt++){
      const zone=zones.starts[(first+floor(attempt/32))%8];
      const home=choose(zones.homes[(last+floor(attempt/24))%8],16);
      const start=choose(zone,9);
      if(!home||!start||distance(start,home)<480)continue;
      const path=connect(start,home,random);
      if(!path)continue;
      const plan=signs(soften(path,random),day+2,random);
      if(plan)return {...plan,entrance:zone[4]};
    }
  }
  window.TrailPlan={newSeed,generate};
})();
