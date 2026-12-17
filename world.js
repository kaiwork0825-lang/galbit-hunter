// Streaming world. Keep the old wetland in its own unchanged coordinate space.
(() => {
  'use strict';
  const {min,max,floor,round:R,abs,hypot}=Math;
  const west=-3360,east=4320,north=-3780,south=540,tw=240,th=135;
  const limits={west,east,north,south};
  // Leave the original 256 seeds untouched, even on the old outer edge.
  const tileId=(col,row)=>col>=-6&&col<10&&row>=-12?(row+12)*16+(col+6):256+(row+28)*32+col+14;
  const original=(x,y)=>x>=0&&x<960&&y>=0&&y<540;
  const clamp=(x,a,b)=>max(a,min(x,b));
  const memory=new Map(),capacity=42;
  const cache={visible:[],trees:[],shadows:[],generated:0,evictions:0,get count(){return memory.size}};
  let last='',pending=[],ahead=[],idle=false,marshEdges;
  function soften(tile,x,y,old){
    if(x < -tw||x>960||y<-th||y>=540||original(x,y))return;
    // Match tones along the old shore without modifying its original pixels.
    marshEdges??=old.getContext('2d').getImageData(0,0,960,540).data;
    const raster=tile.getImageData(0,0,tw,th),px=raster.data;
    for(let v=0;v<th;v++)for(let u=0;u<tw;u++){
      const xx=x+u,yy=y+v,ox=clamp(xx,0,959),oy=clamp(yy,0,539);
      const d=max(abs(xx-ox),abs(yy-oy));if(d>22)continue;
      const jitter=Math.sin(xx*.28+yy*.6)*.12+Math.cos(yy*.37-xx*.54)*.09;
      const blend=clamp((1-d/23)*(1-d/23+jitter),0,.94);
      const from=(clamp(2*oy-yy,0,539)*960+clamp(2*ox-xx,0,959))*4,to=(v*tw+u)*4;
      for(let c=0;c<3;c++)px[to+c]+=blend*(marshEdges[from+c]-px[to+c]);
    }
    tile.putImageData(raster,0,0);
  }
  function load(c,r,old){
    const id=tileId(c,r);
    let entry=memory.get(id);
    if(entry){memory.delete(id);memory.set(id,entry);return entry}
    const x=c*tw,y=r*th,img=document.createElement('canvas');
    img.width=tw;img.height=th;
    const ctx=img.getContext('2d',{alpha:false,willReadFrequently:true});
    ctx.imageSmoothingEnabled=false;ctx.translate(-x,-y);
    ctx.save();Terrain.paint(ctx,x,y,tw,th);ctx.restore();
    soften(ctx,x,y,old);
    const detail=Woodland.generate(ctx,x,y,tw,th,(Math.imul(id+1,0x6c8e9cf5)^0x9b325a0b)>>>0);
    entry={x,y,img,id,...detail};
    memory.set(id,entry);cache.generated++;
    if(memory.size>capacity){
      memory.delete(memory.keys().next().value);cache.evictions++;
    }
    return entry;
  }
  // Fill a one-chunk lookahead ring in idle time, at most one job per frame.
  function prefetch(old){
    if(idle||!pending.length)return;
    idle=true;
    const next=()=>{
      idle=false;
      if(!pending.length)return;
      const [c,r]=pending.shift();
      if(!memory.has(tileId(c,r)))load(c,r,old);
    };
    if(window.requestIdleCallback)requestIdleCallback(next,{timeout:130});
    else setTimeout(next,25);
  }
  const viewport=(x,y)=>[max(-14,floor((x-96)/tw)),min(17,floor((x+575)/tw)),
    max(-28,floor((y-54)/th)),min(3,floor((y+391)/th))];
  // A transition lasts longer than a screenful of chunks. Spread the new
  // scenery over that interval rather than building it in the arrival frame.
  function prepareArrival(o,viewY=164){
    const x=R(clamp(o.x-242,west,east-480)),y=R(clamp(o.y+3-viewY,north,south-270));
    const [c0,c1,r0,r1]=viewport(x,y);
    ahead=[];
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
      if(!original(c*tw,r*th))ahead.push([c,r]);
    }
  }
  function update(cam,old){
    const [c0,c1,r0,r1]=viewport(cam.x,cam.y);
    const sig=[c0,c1,r0,r1].join(',');
    if(last!==sig){
      last=sig;
      const visible=[],trees=[],shadows=[];
      pending=[];
      for(let r=max(-28,r0-1);r<=min(3,r1+1);r++)for(let c=max(-14,c0-1);c<=min(17,c1+1);c++){
        if(original(c*tw,r*th))continue;
        if(c<c0||c>c1||r<r0||r>r1){
          if(!memory.has(tileId(c,r)))pending.push([c,r]);
          continue;
        }
        const tile=load(c,r,old);
        visible.push(tile);
        for(const layer of tile.trees){
          trees.push(layer);
          if(layer.shadow)shadows.push(layer.shadow);
        }
      }
      trees.sort((a,b)=>a.root-b.root);
      Object.assign(cache,{visible,trees,shadows});
    }
    if(ahead.length){
      const [c,r]=ahead.shift();
      load(c,r,old);
    }else prefetch(old);
  }
  const isWetland=(x,y)=>original(R(x),R(y));
  function region(x,y){return isWetland(x,y)?'marsh':Terrain.region(x,y)}
  const regions={marsh:'황금 습지',pine:'솔바람 숲',river:'여울강',meadow:'바람 들판',maple:'붉은 단풍골',lake:'물안개 호수',falls:'흰물 폭포'};
  function location(x,y){
    const area=Districts.at(x,y);
    if(area.id)return area.name;
    const key=region(x,y);
    if(key==='lake'&&x<0)return '버들 호수';
    if(key==='falls'){
      return y>-500?'단풍 폭포':x<0?'안개 폭포':'흰물 폭포';
    }
    return regions[key]||regions.marsh;
  }
  function ground(g,t,cam,old){
    update(cam,old);
    for(const a of cache.visible)if(a.x<cam.x+480&&a.y<cam.y+270&&a.x+tw>cam.x&&a.y+th>cam.y)
      g.drawImage(a.img,a.x,a.y);
    if(cam.x<960&&cam.x+480>0&&cam.y+270>0)g.drawImage(old,0,0);
    Terrain.water(g,t,cam);
    for(const a of cache.visible){
      if(a.x<cam.x+504&&a.y<cam.y+296&&a.x+tw>cam.x-25&&a.y+th>cam.y-25)a.animate?.(g,t,cam);
    }
  }
  // Map-anchored airborne leaves and pollen continue moving across cell edges.
  function air(g,t,cam){
    for(const {x,y,id} of cache.visible){
      const colour=region(x+120,y+68);
      for(let i=0;i<18;i++){
        const seed=id*257+i*97,age=t+seed*.139;
        const u=age%13/13,loop=floor(age/13);
        const px=R(x+(seed+loop*23)%220+124*u-55+9*Math.sin(t*1.6+i)),py=R(y+(seed*17+loop*59)%127+u*58-21+7*Math.cos(t*1.2+i));
        if(px<cam.x-3||px>cam.x+483||py<cam.y||py>cam.y+271||original(px,py))continue;
        g.globalAlpha=min(1,u*8,(1-u)*8)*.86;
        if(i<12){
          g.fillStyle='#ffedbfad';g.fillRect(px,py,1,1);
        }else{
          g.fillStyle=colour==='maple'?'#d46127':colour==='pine'?'#a39950':'#d28d31';
          g.fillRect(px,py,3,1);g.fillRect(px+2,py+R(Math.sin(t*3+i)),1,1);
          g.fillStyle=colour==='maple'?'#ffa644':'#f3d36b';
          g.fillRect(px+1,py+R(Math.cos(t*4+i)),2,1);
        }
      }
    }
    g.globalAlpha=1;
  }
  // Visibility graph around the three cliff faces. Walking home as well
  // as clicking a distant track must work from either side of a waterfall.
  function clear(a,b){
    for(const f of Terrain.falls){
      let lo=0,hi=1;
      for(const [key,r] of [['x',f.w],['y',f.h]]){
        const delta=b[key]-a[key],d=f[key]-a[key];
        if(!delta){if(abs(d)>=r)hi=-1;continue}
        const left=(d-r)/delta,right=(d+r)/delta;
        lo=max(lo,min(left,right));hi=min(hi,max(left,right));
      }
      if(lo<hi)return false;
    }
    return true;
  }
  function route(from,target){
    let b={x:clamp(target.x,west+18,east-18),y:clamp(target.y,north+46,south-20)};
    for(const f of Terrain.falls)if(abs(b.x-f.x)<f.w&&abs(b.y-f.y)<f.h){
      if(f.w-abs(b.x-f.x)<f.h-abs(b.y-f.y))b.x=f.x+(f.w+4)*(b.x<f.x?-1:1);
      else b.y=f.y+(f.h+4)*(b.y<f.y?-1:1);
    }
    if(clear(from,b))return b;
    const nodes=[{x:from.x,y:from.y},b];
    for(const f of Terrain.falls)for(const dx of [-1,1])for(const dy of [-1,1])
      nodes.push({x:f.x+dx*(f.w+7),y:f.y+dy*(f.h+7)});
    const dist=nodes.map(()=>Infinity),prev=[],used=new Set();
    dist[0]=0;
    while(true){
      let i=-1;
      for(let j=0;j<nodes.length;j++)if(!used.has(j)&&(i<0||dist[j]<dist[i]))i=j;
      if(i<0||i===1)break;
      used.add(i);
      const p=nodes[i];
      nodes.forEach((q,j)=>{
        if(used.has(j))return;
        const d=dist[i]+hypot(p.x-q.x,p.y-q.y);
        if(d<dist[j]&&clear(p,q)){dist[j]=d;prev[j]=i}
      });
    }
    for(let i=prev[1];i;i=prev[i])b={...nodes[i],next:b};
    return b;
  }
  window.Land={...limits,cache,original,isWetland,prepareArrival,ground,air,region,location,route};
})();
