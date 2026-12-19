import {Blocks,palette,choose,tint,SOIL,BARK,CROWN,GRASS,WOOD} from './blocks.mjs';
import {understory,sprig} from './understory.mjs';
import {mix,PI,tau,clamp,min,max,abs,floor,round,cos,sin,hypot,rng,hash,noise,grid,unit,height,ground,bank,track,bridges,bridgeY,falls,steps,obstacle,protectedSite,limit} from './land.mjs';
const size=16;
const tileId=(x,z)=>floor(x/size)*4096+floor(z/size);
const seed=(x,z)=>Math.imul(x*8,73856093)^Math.imul(z*8,19349663)^735903;
const biome={
 pine:palette('394231 424d33 4d5a36 56613d 626938 737940 828147 8e9150 999951'),
 river:palette('485133 525b38 606436 6d703f 787c45 8b8d49 999553 b0a559 c8b266'),
 maple:palette('603b24 783e24 914524 a95420 b16527 c8782c d78732 e8993a f4ac4d'),
 falls:palette('404532 4c513c 545d3d 666946 70744e 878452 938d5e a1955c bba664')
};
biome.lake=biome.river;
const groundColors=palette('615836 736238 806b3d 8c783e 988444 a38d4a b09a53 bba25a c4aa5c cfb267 d3b871');
const road=palette('83633f 9c7349 ab8050 ba8f59 c59b65 d3aa73 e3bf82');
const edge=palette('665c46 7b704f 8d815c a1936d b3a687 c0b18f d4c6a3');
const shade=palette('41472d 4e542e 60612f 697038 777540 8e8245 988f4a a49a57');
const silt=palette('67857a 819683 8a998c 9eaa97 9fa993 abc4b1');
const leaves=[
 palette('503b25 75451e 985220 b96c16 d8841c e59c1e f3b627 ffcd41 ffd960'),
 palette('414428 5b5224 756427 8b7625 a78c2c bca432 d5b73e e4c949 f3d765'),
 palette('502628 713723 97391a b94717 d55c16 e87a20 f28e2b faa336 ffbc48'),
 palette('293826 334627 4c5929 566831 697a2f 7e8636 929c42 a3ad45 c3bd50')
];
const pick=(arr,u)=>choose(arr,clamp(u));
function terrain(view,left,north){
 const land=new Blocks(view.scene,view.material,'field',size);
 const n=size/grid+2,heights=new Float32Array(n*n),banks=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=left+(i-.5)*grid,z=north+(j-.5)*grid,k=i+j*n,b=banks[k]=bank(x,z);
  heights[k]=round(ground(x,z,b)/unit)*unit
 }
 for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
   const x=left+(i-1)*grid,z=north+(j-1)*grid,k=i+j*n,y=heights[k];
   if(y<=0)continue;
   const cl=noise(x*.165+1,z*.165-6),stain=noise(x*.55,z*.55),moss=noise(x*.055+2,z*.055+5);
   const gravel=hash(x/grid,z/grid),path=track(x,z),b=banks[k];
   const value=cl*.47+.3*stain+gravel*.23;
   const way=path<1.56+.94*(stain-.5)+.44*(gravel-.5);
   const soil=biome[Land.region(x*8,z*8)]||groundColors;
   let pal=way?road:moss+.35*cl>.64?soil:shade;
   if(b<.75+.64*(stain-.5))pal=b<.3?silt:edge;
   const col=pick(pal,value*.91+.04);
   land.face(x,y,z,grid,0,grid,2,col,SOIL);
   for(const [index,ix] of [[0,k+1],[1,k-1],[4,k+n],[5,k-n]]){
     const lower=heights[ix];
     if(y>lower+.005)land.face(x,lower-.012,z,grid,y-lower+.012,grid,index,tint(col,.81),BARK);
   }
   if(gravel>.8){
     const f=hash(z/grid+6,x/grid),w=.04+.17*f;
     land.cap(x+.19,y+.006,z+.20,w,w*.57,tint(col,f>.66?1.22:.81));
     if(f>.45)land.cap(x+.33,y+.006,z+.28,.068,.075,tint(col,1.19))
   }
 }
 return land.flush()
}
// Match the world grid used in Woodland.generate. Sampling just the root,
// species and tree form avoids rasterising 240 offscreen painting layers.
function groveIndex(view){
 const plots=new Map();
 function add(x,z,h,type,wood){
  const r=rng(seed(x,z)),rad=h*(wood===1?.026:wood===2?.037:.033)*mix(.82,1.18,r());
  const y=height(x,z),id=tileId(x,z),plot=plots.get(id)||[];
  obstacle.push({x,z,r:rad*.91,top:y+h*.77,floor:y-.15});
  view.shadow(x,z,rad*2.7,rad*2.1,.46);
  for(let i=0;i<7;i++)view.shadow(x+i*h*.045,z+i*h*.117,rad*1.05,h*.11,.34,-.36);
  view.shadow(x+h*.34,z+h*.91,h*.24,h*.37,.36,-.31);
  for(let i=0;i<8;i++){
   view.shadow(x+h*(.1+.53*r()),z+h*(.65+.68*r()),h*.115,h*.14,.23,-.31)
  }
  plot.push({x,z,h,type,wood,rad,y});plots.set(id,plot)
 }
 for(const [x,y,h] of Marsh.trees){
   if(!protectedSite(x/8,y/8))add(x/8,y/8,h/8,choose([0,1,0,1,2],hash(x,y)),1)
 }
 function code(i,j,k){
   let n=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791);
   n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
   return (n^(n>>>16))>>>0
 }
 for(let i=floor(limit.west/5)-7;i<=limit.east/5+7;i++)for(let j=floor(limit.north*8/34)-8;j<limit.south*8/34+8;j++){
   const n=code(i,j,42),x=i*40+n%40,y=j*34+(n>>>13)%34;
   if(Land.isWetland(x,y))continue;
   const d=Terrain.shore(x,y);
   if(d<4||Terrain.reserve(x,y)||Terrain.reserve(x,y-49)||Terrain.trail(x,y)<14||
     Journey.clearing(x,y)||Districts.reserve(x,y)||Discoveries.list.some(a=>abs(x-a.x)<32&&abs(y-a.y)<29)||Crossings.at(x,y,6))continue;
   const place=Terrain.region(x,y),next=rng(n);
   const density={snow:.32,pine:.51,maple:.39,meadow:.075,falls:.33,lake:.18,river:.19,marsh:.15}[place]||.12;
   const grove=sin(x*.022+sin(y*.021))*.31+cos(y*.042+x*.009)*.21+sin(y*.011-x*.015)*.36;
   if(next()>density*max(.08,1+grove*1.52))continue;
   const type=place==='snow'?'fir':d<27&&place!=='pine'&&next()<.69?'willow':
     place==='pine'||place==='falls'&&next()<.77?(next()<.88?'fir':'birch'):
     place==='maple'?(next()<.88?'maple':'birch'):next()<.72?'birch':'maple';
   const id=floor(next()*12),a=rng(code(id,type.charCodeAt(0),11))();
   const h=type==='fir'?59+floor(34*a):type==='willow'?39+floor(16*a):41+floor(32*a);
   const pal=type==='willow'?3:type==='maple'?2:id%2;
   add(x/8,y/8,h/8,pal,type==='fir'?2:type==='birch'?1:0)
 }
 return plots
}
function trees(view,plot){
 if(!plot)return [];
 // Batch a whole grove, including branches that extend into the next tile.
 const trunk=new Blocks(view.scene,view.material,'grove',0),leaf=trunk;
 let r;
 const pineColors=palette('212f22 263927 34432a 425431 526239 5e733c 6b7e3e');
 const range=(a,b)=>mix(a,b,r());
 const bark=palette('38262a 523128 674124 804b2b 905f36');
 const birch=palette('92866e b5ae96 cec6a5 e4d8b5 eee1c2 f4ebd3');
 function tree({x,z,h,type,wood,rad,y}){
  r=rng(seed(x,z));
  const pale=wood===1,conifer=wood===2,base=pale?birch:bark;
  const s=4;
  let tx=x,tz=z;
  for(let j=0;j<s;j++){
    const w=rad*2*(1.08-.54*j/s),baseY=y-.16+j*h*.75/s,len=h*.75/s+.19;
    const col=pick(base,.22+.41*(j/s)+r()*.33);
    trunk.brick(tx,baseY,tz,w,len,w,col,BARK,false);
    for(let k=0;k<4;k++){
     const l=r(),mark=pale?pick(bark,r()*.58):pick(bark,r());
     const side=r()<.5,a=range(.2,.97)*w,d=range(.028,.10)*max(.6,w*2);
     const cx=tx+(side?(w*.5)*(r()<.5?1:-1):range(-1,1)*(w-a)*.5);
     const cz=tz+(!side?(w*.5)*(r()<.5?1:-1):range(-1,1)*(w-a)*.5);
     trunk.brick(cx,baseY+.13+l*(len-.19),cz,side?.026:a,d,side?a:.026,mark,BARK,true);
    }
    tx+=range(-.175,.175)*rad;tz+=range(-.18,.18)*rad;
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2+r()*.6;
    trunk.brick(x+cos(a)*rad,y-.09,z+sin(a)*rad,rad*1.28,rad*1.09+.07,rad*1.2,pale?0x93846d:0x493126);
  }
  if(conifer){
    for(let j=0;j<7;j++){
      const t=j/7,w=h*(.35-.271*t),a=h*(.23+.103*j);
      const c=pick(pineColors,.12+t*.7+r()*.18);
      leaf.brick(tx,y+a,tz,w,.16*h,w*.79,c,CROWN,true,.028);
      leaf.brick(tx,y+a+.11*h,tz,w*.69,.091*h,w*.97,tint(c,1.1),CROWN,true,.028);
      for(let k=0;k<4;k++){
        const a2=k*PI*.5+r(),u=w*range(.28,.5);
        leaf.brick(tx+w*.41*cos(a2),y+a-h*.04,tz+w*.41*sin(a2),u,h*.145,u,tint(c,range(.77,1.16)),CROWN,true)
      }
    }
    return
  }
  const colors=leaves[type],scale=h*(pale?.18:.245);
  const lobes=8;
  for(let j=0;j<lobes;j++){
   const t=j/(lobes-1),a=j*2.399+r()*.69,b=scale*(1-t*.96)*range(.68,1.05);
   const u=tx+cos(a)*b,v=tz+sin(a)*b,k=h*(.51+.40*t)+range(-.25,.31);
   const W=scale*range(1.13,1.71)*(1-t*.16),D=W*range(.72,1.18),H=W*range(.32,.59);
   const base=.09+.33*t+.13*r();
   if(j%2===0){
    const yy=h*.35+t*h*.27;
    for(let i=0;i<5;i++){
     const q=(i+.3)/5,w=rad*(1.04-.44*q);
     trunk.brick(mix(tx,u,q),y+mix(yy,k,q),mix(tz,v,q),w+(abs(u-tx)/5),.15+(k-yy)/5,w+(abs(v-tz)/5),pick(basePale(pale,bark,birch),r()*.5+.13),BARK,true)
    }
   }
   const m=2;
   for(let i=0;i<m;i++){
    const high=i/(m-1),q=(.88+.19*sin(i*1.95)-.20*high);
    leaf.brick(u,y+k+H*(i/m),v,W*q,H*.61,D*(1.02-.35*high),pick(colors,base+high*.44),CROWN,true,.028);
   }
   {
    const count=7;
    for(let i=0;i<count;i++){
      const q=r(),turn=r()*tau,x1=u+(W*.49)*cos(turn),z1=v+(D*.49)*sin(turn);
      const w=W*(.10+r()*.29),size=.087+.24*r();
      leaf.brick(x1,y+k+H*(q-.23),z1,w,size+.13*W,w*.85,pick(colors,base+q*.55+range(-.18,.14)),CROWN,true,.028);
      if(i%2===0){
        leaf.blade(x1+w*.46,y+k+q*H,z1,w*.6,-.23-size,turn,.24,.16,pick(colors,base+q*.64),.054,CROWN,.75);
      }
    }
   }
  }
 }
 for(const p of plot)tree(p);
 return trunk.flush()
}
function basePale(pale,bark,birch){return pale?birch:bark}
function grasses(view,left,north,plot){
 const r=rng(seed(left,north)),grass=new Blocks(view.scene,view.material,'meadow',0),rock=grass;
 const green=palette('47572b 555c27 6c7027 7d7a24 8e8b33 96923f b8a542 c0b15a');
 const straw=palette('846124 9f782c b39131 cc9f38 e1b543 f6ce50 f7dc78 ffdf8a');
 const stone=palette('5e574f 776755 847866 898679 9b8c77 b4a88a b9b39a');
 const range=(a,b)=>mix(a,b,r()),pick=arr=>choose(arr,r());
 function bush(x,z,wide){
  const y=height(x,z);

  const c=leaves[pick([0,1,3,3])];
  for(let j=0;j<13;j++){
    const a=r()*tau,l=r(),f=(1.04-l*.61)*wide,xx=x+cos(a)*wide*l*.8,zz=z+sin(a)*wide*l*.8;
    const w=range(.37,.73)*wide,k=1-l;
    rock.brick(xx,y-.14,zz,w,f*.78,w*.91,pickColor(c,.17+k*.35+.06*r()),CROWN);
    rock.brick(xx,y-.14+f*.72,zz,w*.84,.13*wide,w*.84,pickColor(c,.28+k*.33+.21*r()),CROWN);
    if(j%2===0)sprig(grass,xx,y-.17+f*.72+.13*wide,zz,a,.2+.11*wide,
      pickColor(c,.59+k*.33),j===4&&c===leaves[3]);
    for(let n=0;n<2;n++)grass.blade(xx+range(-.23,.23),y+f*.49,zz+range(-.15,.15),.09,range(.17,.38),r()*tau,range(-.17,.17),.12,pickColor(c,.3+k*.5+.16*r()),.04,GRASS,.61)
  }
 }
 function rockery(x,z,w){
   const y=max(-.22,height(x,z)),h=w*range(.34,.71),co=pick(stone);

   rock.brick(x,y-.17,z,w,h*.8+.16,w*.77,co);
   rock.brick(x+.04,y+h*.65,z,w*.82,h*.33,w*.66,tint(co,1.16));
 }
 function flowers(x,z,count,f){
   const hue=r(),color=[0xffd135,0xfff5d0,0xfb942d][f]??(hue>.88?0xe1702d:hue<.32?0xfff3c9:0xffce19);
   for(let j=0;j<count;j++){
    const u=x+range(-.32,.32),v=z+range(-.31,.31),h=range(.2,.55),w=range(.062,.115);
    const b=height(u,v),a=r()*PI,stem=range(-.08,.08),bend=range(-.05,.05);
    grass.blade(u,b-.05,v,.026,h+.05,a,stem,bend,0x67702d,.055,GRASS,.8);
    grass.blade(u,b+.052,v,.05,h*.65,PI-a,range(-.24,.24),bend,pick(green),.048,GRASS,.52);
    const cx=u+stem,cz=v+bend;
    grass.blade(cx,b+h-w*.48,cz,w,w,a,0,0,color,.055,GRASS,1,.055);
    grass.blade(cx,b+h-w*.36,cz,w*.93,w*.74,a+PI/2,0,0,color,.055,GRASS,1,.055);
    {
     grass.cap(cx,b+h,cz,w*1.4,w*.66,color,GRASS,.055);
     grass.cap(cx,b+h+.004,cz,.052,.052,0xdb7721,GRASS,.055)
    }
   }
 }
 function reeds(x,z,count=4+floor(6*r())){
   for(let i=0;i<count;i++){
    const u=x+range(-.36,.36),v=z+range(-.34,.34),h=range(.44,1.07);
    const a=r()*tau,bend=range(-.11,.13);
    grass.blade(u,-.16,v,.05,h+.11,a,bend,.05,pick([0x786132,0x8a7439,0x5c5630]),.058,GRASS,.6);
    if(i%2===0){
     grass.brick(u+bend,h-.11,v+.05,.066,.206,.058,pick([0x552e2a,0x6b3328,0x784334]),CROWN,true,.058);
     grass.brick(u+bend,h+.091,v+.05,.051,.032,.041,0xe5b665,CROWN,true,.058)
    }
    for(let k=0;k<3;k++)grass.blade(u,-.12,v,.07,h*range(.58,1.12),a+k,
     range(-.26,.26),range(-.17,.18),pick(green),.074,GRASS,.13)
   }
 }
 const id=tileId(left,north);
 if(left>=-size&&left<=120&&north>=-size&&north<=68){
  for(const p of Marsh.herbs||[]){
   const x=p.x/8,z=p.y/8;
   if(p.flower>=0&&tileId(x,z)===id&&!protectedSite(x,z))flowers(x,z,2,p.flower)
  }
  for(const p of Marsh.bulrushes||[]){
   const x=p.x/8,z=p.y/8;
   if(tileId(x,z)===id&&!protectedSite(x,z))reeds(x,z,1)
  }
 }
 for(let i=0;i<103;i++){
   const x=left+r()*size,z=north+r()*size,b=bank(x,z);
   if(protectedSite(x,z))continue;
   if(b<.31&&b>-1.95&&r()<.51)reeds(x,z);
   else if(b>-1.22&&b<-.41){
    for(let j=0;j<4;j++){
     const u=x+range(-.42,.42),v=z+range(-.55,.55),w=range(.1,.32);
     grass.cap(u,.015,v,w,w*.69,pick([0x849839,0x72802d,0x97aa44,0x55703a]));
     if(r()<.18)grass.brick(u,.02,v,.084,.064,.079,0xffefd7,GRASS)
    }
   }
   else if(b>.4&&track(x,z)>1.94&&r()<.058)bush(x,z,range(.55,1.15));
   else if(b>-.75&&r()<(b<1?.49:.07))rockery(x,z,range(.35,1.06))
 }
 // Dense, uneven islands of wheat grass and gold/ivory umbels.
 for(let i=0;i<1450;i++){
   const x=left+r()*size,z=north+r()*size;
   const y=height(x,z);if(y<=0||Crossings.at(x*8,z*8,1))continue;
   const road=track(x,z),n=noise(x*.31+3,z*.31),m=noise(x*.82,z*.82);
   const open=road<1.33+.71*(m-.42)||protectedSite(x,z);
   if(open&&r()>.06||n+.74*m<.64&&r()>.17)continue;
   const region=Land.region(x*8,z*8);
   const tall=open?.13:.13+n*n*.57,amber=noise(.16*x,.16*z)<(region==='pine'?.18:.58),hue=amber?straw:green;
   const offset=range(-.18,.18);
   for(let j=0;j<4;j++){
     const u=x+range(-.2,.2),v=z+range(-.19,.19),h=range(.32,1.28)*tall;
     const w=range(.03,.083),a=r()*PI,dx=range(-.151,.17),dz=range(-.135,.14);
     const c=pickColor(hue,offset+.43+.28*r()+.2*m);
     // Trade a few grass blades for the shrubs and ferns under trees.
     // Sample first so the original wildflower locations remain exact.
     if(j===3&&plot?.length&&(region==='pine'||region==='maple'||i%2===0))continue;
     grass.blade(u,y-.09,v,w,.082+h,a,dx,dz,c,h*.23,GRASS,.24)
   }
   if(!open&&m>.46&&r()<.072)flowers(x,z,3+floor(5*r()));
   else if(r()<.061)rock.cap(x,y+.007,z,.09,.07,pick([0xe3a331,0x814e24,0xae651b,0xd6b041]));
 }
 understory(grass,plot,rng(seed(left,north)^0x431bcd),left,north,size);
 return grass.flush()
}
const pickColor=pick;
function crossings(view,r){
 const b=new Blocks(view.scene,view.material,'oak bridges',size);
 const oak=palette('955627 a8662e aa6b32 b8793e be8547 ce904d b07336');
 for(const span of bridges){
  const {x,y,dx,dy}=span,L=span.length/8,w=(span.r-1)/8;
  const posts=max(2,round((L-.6)/2.8)),gap=(L-.6)/posts;
  b.local(x/8,bridgeY,y/8,Math.atan2(dx,dy));
  for(const s of [-1,1]){
   b.brick((w-.13)*s,-.36,L/2,.25,.27,L,0x5b3222,WOOD,true);
   for(let i=0;i<=posts;i++){
    const k=.3+i*gap;
    b.brick(w*s,-1.16,k,.195,1.88,.216,0x65341d,WOOD,true);
    b.brick(w*s,.67,k,.23,.085,.24,0xd5984d,WOOD,true);
    b.brick(w*s,.58,k,.236,.089,.235,0x432425,WOOD,true);
    for(let t=0;t<3;t++)b.brick(w*s,.369+t*.045,k,.214,.036,.234,t===1?0xac8147:0xe4ba76,WOOD,true);
    if(!i||i===posts){
     b.brick(w*s,.758,k,.149,.026,.155,0xefca83,WOOD,true);
     b.brick(w*s,.783,k,.079,.008,.075,0xab6838,WOOD,true)
    }
    if(i<posts)for(let a=0;a<16;a++){
     const t=(a+.5)/16,drop=sin(t*PI)*.135;
     b.brick(w*s,.43-drop,k+t*gap,.048,.042,gap/16+.014,0xb78448,WOOD,true)
    }
   }
  }
  const N=round(L/.325),length=L/N;
  for(let i=0;i<N;i++){
   const p=(i+.5)*length,wide=w*2+.14+r()*.089,v=r()*.018-.012;
   const c=choose(oak,r());
   b.brick(0,v-.136,p,wide,.13,length-.008,c,WOOD,true);
   b.brick(0,v-.007,p+.131,wide,.013,.036,tint(c,1.25),WOOD,true);
   for(let k=0;k<5;k++){
    const offset=(r()-.5)*(wide-.53);
    b.cap(offset,v+.001,p+r()*.202-.105,.11+r()*.43,.013,tint(c,r()>.4?.81:1.12),WOOD)
   }
   for(const s of [-1,1])b.cap((w-.21)*s,v+.002,p,.042,.038,0x583a2b,WOOD)
  }
 }
 b.reset();
 for(const {x,z,r} of steps){
   b.brick(x,-.48,z,r*2,.54,r*1.23,0x716e64);
   b.brick(x-.05,.06,z,r*1.65,.06,r*1.06,0xc7bda0)
 }
 b.flush()
}
// Original cliff collision rectangles, rock shelves and veil centres.
function waterfalls(view,r){
 const stone=palette('313c37 414c45 515a4e 696d58 828063 9e9878 bab28e');
 const moss=palette('36452d 4a582f 687336 898e41 a7a24f cec166');
 const cascade=palette('76a599 97bcb0 86b2ac a2cac3 c6e2d7 cbdfce');
 const b=new Blocks(view.scene,view.material,'falls',size);
 for(const f of falls){
  const x=f.x/8,z=f.y/8,w=f.w/8,h=f.h/8,Y=h*1.4;
  obstacle.push({x,z,w,h,top:Y,floor:-.7});
  b.local(x,0,z);
  b.brick(0,-.61,0,w*2-1.1,Y+.21,2*h-2.55,0x313c37);
  for(const side of [-1,1])for(let j=0;j<5;j++)for(let i=-w;i<w;){
   const width=min(w-i,1.09+r()*2.25),a=i+width*.5;
   const water=side===1&&f.veils.some(([u,v])=>abs(8*a-u)<v+4*width-1);
   const y=Y*j/5-.56,top=Y*(j+1)/5-.23+r()*(j===4&&!water?.92:.46);
   const edge=h-(water?.62:.18)-r()*.39;
   const c=choose(stone,r()*.47+.15);
   b.brick(a,y,side*(edge-.89),width+.18,top-y,1.78,c);
   b.brick(a,top-.29,side*(edge-.6),width+.25,.24,1.31,tint(c,1.26));
   b.brick(a,top-.095,side*(edge-.67),width+.25,.14,1.52,tint(c,1.56));
   if(!water){
    // Broken strata, dark seams and curtains of hanging moss.
    for(let q=0;q<7;q++){
     const deep=.04+r()*.22;
     b.brick(a+(r()-.5)*width,y+r()*(top-y),side*edge,.14+r()*.69,.052+r()*.17,deep,tint(c,.59+r()*.84));
    }
    if(r()<.53||j===4){
     const u=a+(r()-.5)*width*.7,k=.21+r()*.64;
     b.brick(u,top-.12,side*edge,k+.42,.24,.54,choose(moss,.37+r()*.58),GRASS);
     for(let q=0;q<8;q++){
      const len=.16+r()*.77;
      b.brick(u-k*.5+q*k/8,top-len,side*(edge+.18),.12,len,.17,choose(moss,.13+r()*.53),GRASS);
     }
    }
    if(!j)for(let q=0;q<4;q++){
     const sz=.23+r()*1.07;
     b.brick(a+(r()-.5)*width,-.18,side*(edge+.12+r()*.64),sz,sz*.67,sz*.77,tint(c,.66+r()*.8))
    }
   }
   i+=width;
  }
  for(const side of [-1,1])for(let j=0;j<5;j++)for(let u=-h+1;u<h;u+=1.31){
   const y=Y*j/5-.46,c=choose(stone,r()*.56+.13);
   b.brick(side*(w-.61),y,u,1+r()*.42,Y/5+.26,1.42,c)
  }
  for(const [offset,rad] of f.veils){
   const center=offset/8,R=rad/8;
   b.brick(center,Y-.29,0,2*R,.49,2*h,0x92b7ae,7);
   for(let i=-R;i<=R;i+=.16){
    const k=h-.27+r()*.18;
    b.brick(center+i,-.45,k,.21,Y+.58+r()*.2,.51,choose(cascade,r()),7,true);
    b.brick(center+i,Y+.1,k,.23,.22,.76,0xf6f7e2,7,true);
    for(let j=0;j<3;j++){
     const px=center+i+r()-.5;
     b.brick(px,-.21,k+.45+r()*1.12,.39+r()*.39,.36+r()*.31,.58,choose(cascade,.52+.48*r()),7,true)
    }
   }
  }
 }
 b.flush()
}
// Geometry is disposable. Landmark positions and collision tests never
// depend on camera visibility, the streaming order or tile lifetimes.
export function marsh(view){
 const r=rng(735903),plots=groveIndex(view);
 crossings(view,r);waterfalls(view,r);
 view.maskTex.needsUpdate=true;
 const tiles=new Map(),pending=[];
 let lastX=Infinity,lastZ=Infinity;
 function release(meshes){
  for(const mesh of meshes){
   const k=view.skipReflection.indexOf(mesh);
   if(k!==-1)view.skipReflection.splice(k,1);
   view.scene.remove(mesh);mesh.geometry.dispose()
  }
 }
 function stream({x,z}){
  const delta=hypot(x-lastX,z-lastZ);
  if(delta>1.8){
   lastX=x;lastZ=z;pending.length=0;
   for(const [id,t] of tiles){
    const d=hypot(t.left+size/2-x,t.north+size/2-z);
    if(d>93){
     release(t.land);if(t.grass)release(t.grass);tiles.delete(id)
    }else if(t.grass&&d>49){release(t.grass);t.grass=null}
   }
   for(let j=floor(z/size)-6;j<=floor(z/size)+6;j++)for(let i=floor(x/size)-6;i<=floor(x/size)+6;i++){
    const left=i*size,north=j*size,id=tileId(left,north);
    const d=hypot(left+size/2-x,north+size/2-z);
    if(d>85)continue;
    const t=tiles.get(id);
    if(!t||d<38&&!t.grass)pending.push({id,left,north,d})
   }
   pending.sort((a,b)=>a.d-b.d)
  }
  const start=performance.now();
  while(pending.length){
   const {id,left,north,d}=pending[0];
   if(delta<15&&d>26&&performance.now()-start>4)break;
   pending.shift();
   let tile=tiles.get(id);
   if(!tile){
    const land=terrain(view,left,north);
    land.push(...trees(view,plots.get(id)));
    tile={left,north,land};tiles.set(id,tile)
   }
   if(d<38&&!tile.grass){
    tile.grass=grasses(view,left,north,plots.get(id));
    view.skipReflection.push(...tile.grass)
   }
  }
 }
 view.beforePaint.push(stream)
}
