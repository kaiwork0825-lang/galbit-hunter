import {bindBranches} from './fir-arms.mjs';
import {outcrop,granite} from './scarps.mjs';
import {sandbanks} from './watch-bank.mjs';
import {ferryWreck,wreckPerch} from './ferry-wreck.mjs';
import {swampCrown,fenMargin,peat,fenGrass,silt as wetSilt,darkWood,isAlder} from './swamp-wood.mjs';
import {mapleTop,mapleLitter} from './maple.mjs';
import {lakeEdge} from './lake-flora.mjs';
import {cataract} from './cataract.mjs';
import {Blocks,palette,choose,tint,SOIL,BARK,CROWN,GRASS,WOOD,PINE} from './blocks.mjs';
import {pineTop,pineLitter,pineBark,pineDuff,pineGrass} from './pine-wood.mjs';
import {riverWillow,lowerBank} from './riverbank.mjs';
import {understory,sprig} from './understory.mjs';
import {mix,PI,tau,clamp,min,max,abs,floor,round,cos,sin,hypot,rng,hash,noise,smooth,grid,unit,height,ground,rockBand,bank,track,onTrack,bridges,boardwalkExit,approaches,bridgeY,falls,steps,obstacle,protectedSite,limit,registerTree,refreshClues,clueSite,size,tileId,snowy,wreck} from './land.mjs';
const seed=(x,z)=>Math.imul(x*8,73856093)^Math.imul(z*8,19349663)^735903;
const biome={
 pine:palette('394231 424d33 4d5a36 56613d 626938 737940 828147 8e9150 999951'),
 river:palette('485133 525b38 606436 6d703f 787c45 8b8d49 999553 b0a559 c8b266'),
 maple:palette('603b24 783e24 914524 a95420 b16527 c8782c d78732 e8993a f4ac4d'),
 falls:palette('404532 4c513c 545d3d 666946 70744e 878452 938d5e a1955c bba664')
};
const moonShore=palette('344a42 475847 58694c 6c7b53 81905e 94a166 a4ac70 b8b97a cecd8c');
const riverGrass=palette('345440 47663c 56783c 718936 819a40 9aaa4a b1b454 cbc367');
const redLeaves=palette('4a2530 6a2930 8c2624 ab2f1c cc431b e9571b fa7729 ff8b29 ffa943');
const larches=palette('35462e 475834 596c39 738139 919340 a9ab42 b9bd56 ccd365 e3da79');
const spruce=palette('193036 203e44 2a4b4c 325657 44666a 547a78 718e8d');
const powder=palette('95abbc aabfcd bed1df ccdfe5 d8e6e9 e1efef ecf4f2 f6faf6');
const ice=palette('72899f 8ba6b9 9cbac9 a8c8d7 c5dce3 d8eff0');
const snowTrack=palette('726c68 84796d 968c80 a79887 b6a991 c5bfae d3d3c3');
const stalks=palette('62544b 756355 967b5d ab926f b39d72 c8b689 d8ca9e');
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
   const way=onTrack(path,stain,gravel);
   const region=Land.region(x*8,z*8);
   const zone=Districts.index(x*8,z*8),pine=region==='pine'&&zone===2;
   const stone=(zone===5||zone===3||zone===6)&&path>2.1&&b>1.84;
   const soil=pine&&moss+.47*cl<.68?pineDuff:region==='lake'?(z<-202.5?moonShore:biome.river):biome[region]||groundColors;
   let pal=way?road:pine?soil:moss+.35*cl>.64?soil:shade;
   if(b<.75+.64*(stain-.5))pal=b<.3?silt:edge;
   if(x>=300&&z>=-55&&!way)pal=b<1.22+.56*stain?wetSilt:peat;
   if(x<-180&&z>=-67.5&&!way&&b>.26&&b<1.61&&noise(x*.24,z*.24)>.47)pal=edge;
   if(zone===3&&!way&&b>1.37&&rockBand(x,z)>.608)pal=granite;
   if(snowy(region,x,z))pal=b<.43?ice:way?snowTrack:powder;
   const col=pick(pal,value*.91+.04);
   land.face(x,y,z,grid,0,grid,2,col,SOIL);
   for(const [index,ix] of [[0,k+1],[1,k-1],[4,k+n],[5,k-n]]){
     const lower=heights[ix];
     if(y<=lower+.005)continue;
     if(stone&&outcrop(land,x,y,z,lower,index,col,zone,cl,moss,gravel))continue;
     land.face(x,lower-.012,z,grid,y-lower+.012,grid,index,tint(col,.81),BARK);
   }
   if(gravel>.8){
     const f=hash(z/grid+6,x/grid),w=.04+.17*f;
     land.cap(x+.19,y+.006,z+.20,w,w*.57,tint(col,f>.66?1.22:.81));
     if(f>.45)land.cap(x+.33,y+.006,z+.28,.068,.075,tint(col,1.19))
   }
 }
 return {land:land.flush(),heights}
}
// Match the world grid used in Woodland.generate. Sampling just the root,
// species and tree form avoids rasterising 240 offscreen painting layers.
function groveIndex(view){
 const plots=new Map();
 function add(x,z,h,type,wood,region){
  const r=rng(seed(x,z)),rad=h*(wood===1?.026:wood===2?.037:.033)*mix(.82,1.18,r());
  if(wood===2&&Districts.index(x*8,z*8)===2)h*=1.33+.53*hash(z*8,x*8+9);
  const y=height(x,z),id=tileId(x,z),plot=plots.get(id)||[];
  const tree={x,z,h,type,wood,rad,y,region,frost:snowy(region,x,z),hidden:clueSite(x,z),
     r:rad*.91,top:y+h*.77,floor:y-.15};
  registerTree(tree);
  plot.push(tree);plots.set(id,plot);
  if(tree.hidden)return;
  view.shadow(x,z,rad*2.7,rad*2.1,.46);
  for(let i=0;i<7;i++)view.shadow(x+i*h*.045,z+i*h*.117,rad*1.05,h*.11,.34,-.36);
  view.shadow(x+h*.34,z+h*.91,h*.24,h*.37,.36,-.31);
  for(let i=0;i<8;i++){
   view.shadow(x+h*(.1+.53*r()),z+h*(.65+.68*r()),h*.115,h*.14,.23,-.31)
  }
 }
 for(const [x,y,h] of Marsh.trees){
   if(!protectedSite(x/8,y/8,false))add(x/8,y/8,h/8,choose([0,1,0,1,2],hash(x,y)),1,'marsh')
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
   if(d<4||Terrain.reserve(x,y-49)||Terrain.trail(x,y)<14||
     Districts.reserve(x,y)||protectedSite(x/8,y/8,false)||Crossings.at(x,y,6))continue;
   const place=Terrain.region(x,y),next=rng(n);
   const density={snow:.32,pine:.51,maple:.39,meadow:.075,falls:.33,lake:.18,river:.19,marsh:.15}[place]||.12;
   const grove=sin(x*.022+sin(y*.021))*.31+cos(y*.042+x*.009)*.21+sin(y*.011-x*.015)*.36;
   if(next()>density*max(.08,1+grove*1.52))continue;
   const type=place==='snow'?'fir':d<27&&place!=='pine'&&next()<.69?'willow':
     place==='pine'||place==='falls'&&next()<.77?(next()<.88?'fir':'birch'):
     place==='maple'?(next()<.88?'maple':'birch'):next()<.72?'birch':'maple';
   if(x<-1440&&y>=-540&&((x+2438)**2+(y+40)**2<620||(x+2352)**2+(y+24)**2<550))continue;
   const id=floor(next()*12),a=rng(code(id,type.charCodeAt(0),11))();
   const h=type==='fir'?59+floor(34*a):type==='willow'?39+floor(16*a):41+floor(32*a);
   const pal=type==='willow'?3:type==='maple'?2:id%2;
   add(x/8,y/8,h/8,pal,type==='fir'?2:type==='birch'?1:0,place)
 }
 // The sketched mooring has two old willows framing the inlet.
 for(const [x,z,h] of [[-2438,-40,6.63],[-2352,-24,5.81]])add(x/8,z/8,h,3,0,'river');
 return plots
}
function trees(view,plot){
 if(!plot)return [];
 // Batch a whole grove, including branches that extend into the next tile.
 const trunk=new Blocks(view.scene,view.material,'grove',0),leaf=trunk;
 let r;
 const groups=[];
 const pineColors=palette('212f22 263927 34432a 425431 526239 5e733c 6b7e3e');
 const range=(a,b)=>mix(a,b,r());
 const bark=palette('38262a 523128 674124 804b2b 905f36');
 const birch=palette('92866e b5ae96 cec6a5 e4d8b5 eee1c2 f4ebd3');
 // The upper forests have staggered whorls with light between them.
 // Keep even the lowest hanging tips above the hunter's line of sight.
 function fir(x,y,z,h,frost,tree){
  if(frost)tree.powder=[];
  const vertices=leaf.chunk(x,z).pos,limbs=[];
  groups.push({tree,start:vertices.length,limbs});
  const first=max(2.48,h*range(.24,.35)),n=5+floor(r()*3);
  const dy=(h-first)/n,reach=h*range(.18,.241),twist=r()*tau;
  const colors=frost?spruce:pineColors;
  for(let j=0;j<n;j++){
   const t=j/n,w=reach*(1-.97*t)*range(.86,1.06),level=y+first+j*dy;
   const c=pick(colors,.13+.6*t+r()*.21),radius=w*range(.48,.6);
   leaf.brick(x,level,z,2*radius,dy*1.07,radius*1.87,c,CROWN,true,.02);
   if(j<2)limbs.push({end:vertices.length});
   const count=5+j%2;
   for(let k=0;k<count;k++){
    const powderBefore=tree.powder?.length;
    const a=twist+2.4*j+tau*k/count+range(-.15,.15),dx=cos(a),dz=sin(a);
    const l=w*range(.52,.76),u=x+dx*l,v=z+dz*l,span=w*range(.57,.85);
    const bottom=level-dy*range(.03,.22),height=dy*range(.38,.72);
    leaf.brick(u,bottom,v,span,height,span*.91,tint(c,range(.81,1.19)),CROWN,true,.026);
    if(frost&&r()>.09){
     const cap=dy*range(.093,.23),snow=pick(powder,.13+t*.44+r()*.37);
     leaf.brick(u,bottom+height-.042,v,span*1.04,cap+.056,span*.93,snow,CROWN,true,.026);
     if(j<2)tree.powder.push({x:u+dx*.45*span,y:bottom+height+cap,z:v+dz*.419*span,dx,dz});
     if(j<3){
       const depth=.064+.133*hash(42*k+x,j+z);
       leaf.brick(u+dx*span*.423,bottom+height-depth*.87,v+dz*span*.401,
         .37*span,depth+.51*cap,.35*span,tint(snow,.94),CROWN,true,.031)
     }
    }
    const tip=span*range(.28,.59),xx=u+dx*.46*span,zz=v+dz*.43*span;
    leaf.brick(xx,bottom-.09,zz,tip,height*.72,tip,tint(c,range(.83,1.31)),CROWN,true,.045);
    leaf.blade(xx,bottom+.09,zz,tip,-.17,a+PI*.5,dx*.16,dz*.16,c,.072,CROWN,.41,.045);
    if(j<2)limbs.push({end:vertices.length,snow:tree.powder?.length>powderBefore?tree.powder.at(-1):null})
   }
  }
  const tip=h*.037;
  leaf.brick(x,y+h-.16,z,tip,.42,tip,pick(colors,.9),CROWN,true,.03);
  if(frost)leaf.brick(x,y+h+.11,z,tip*1.08,.24,tip*1.08,0xe5f3f3,CROWN,true,.03)
 }
 function tree(entry){
  const {x,z,h,type,wood,rad,y,frost,region}=entry;
  r=rng(seed(x,z));
  const zone=Districts.index(x*8,z*8);
  const fen=zone===7&&isAlder(entry);
  const pale=wood===1&&!fen,conifer=wood===2,base=fen?darkWood:pale?birch:zone===2?pineBark:bark;
  const s=4;
  let tx=x,tz=z;
  for(let j=0;j<s;j++){
    const w=rad*2*(1.08-.54*j/s),baseY=y-.16+j*h*.75/s,len=h*.75/s+.19;
    const col=pick(base,.22+.41*(j/s)+r()*.33);
    const root=j===0&&zone?max(0,baseY-min(height(x-rad,z-rad),height(x+rad,z-rad),
       height(x-rad,z+rad),height(x+rad,z+rad))+.09):0;
    trunk.brick(tx,baseY-root,tz,w,len+root,w,col,conifer&&zone===2?PINE:BARK,false);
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
    const xx=x+cos(a)*rad,zz=z+sin(a)*rad;
    const foot=zone?min(y,height(xx,zz),height(x+cos(a)*rad*1.58,z+sin(a)*rad*1.58)):y;
    trunk.brick(xx,foot-.09,zz,rad*1.28,rad*1.09+.07+y-foot,rad*1.2,pale?0x93846d:0x493126);
  }
  if(fen)return swampCrown(trunk,tx,y,tz,h,rad,r,entry);
  if(zone===6&&type===2&&!pale)return mapleTop(trunk,tx,y,tz,h,rad,r,entry);
  if(zone===2&&conifer)return pineTop(trunk,tx,y,tz,h,rad,r,entry);
  if(zone===1&&type===3)return riverWillow(trunk,tx,y,tz,h,rad,r);
  if(conifer&&zone)return fir(tx,y,tz,h,frost,entry);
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
  const colors=type===2&&zone===6?redLeaves:region==='lake'&&zone===4&&type===1?larches:leaves[type];
  const scale=h*(pale?.18:.245);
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
        const trailing=type===3&&zone;
        leaf.blade(x1+w*.46,y+k+q*H,z1,w*.6,trailing?-.57-3.1*size:-.23-size,turn,.24,.16,pick(colors,base+q*.64),trailing?.14:.054,CROWN,trailing?.31:.75);
      }
    }
   }
  }
 }
 for(const p of plot)if(!p.hidden)tree(p);
 const grove=trunk.flush();
 if(grove.length)bindBranches(grove[0],groups);
 return grove
}
function basePale(pale,bark,birch){return pale?birch:bark}
function grasses(view,left,north,plot,cover,stems,heights){
 // Each blade has a small offset from its clump. Use the very same
 // half-metre cell that was meshed, even across the tile boundary.
 const n=size/grid+2;
 const surface=(x,z)=>heights[floor((x-left)/grid)+1+n*(floor((z-north)/grid)+1)];
 const r=rng(seed(left,north)),grass=new Blocks(view.scene,view.material,'meadow',0),rock=grass;
 // Store only contact-sized plants, alongside the meshes that own them.
 // Their coordinates come from the same draws as the blades and seed heads.
 grass.stem=(x,top,z,kind=0,r=.385,head)=>stems.push({x,top,z,kind,r,head});
 const green=palette('47572b 555c27 6c7027 7d7a24 8e8b33 96923f b8a542 c0b15a');
 const straw=palette('846124 9f782c b39131 cc9f38 e1b543 f6ce50 f7dc78 ffdf8a');
 const stone=palette('5e574f 776755 847866 898679 9b8c77 b4a88a b9b39a');
 const range=(a,b)=>mix(a,b,r()),pick=arr=>choose(arr,r());
 function bush(x,z,wide){
  const y=height(x,z);
  grass.stem(x,y+wide*.91,z,2,.28+.596*wide);
  cover.push({x,z,w:wide*.9,d:wide*.9,top:y+wide});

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
 function rockery(x,z,w,frost=false){
   const y=max(-.22,height(x,z)),h=w*range(.34,.71),co=pick(stone);
   cover.push({x,z,w:w*.5,d:w*.385,top:y+h*(frost?1.19:.98),stone:true});

   const bottom=Districts.index(x*8,z*8)?min(y,
     height(x-w*.49,z-w*.38),height(x+w*.49,z-w*.38),
     height(x-w*.49,z+w*.38),height(x+w*.49,z+w*.38)):y;
   rock.brick(x,bottom-.17,z,w,h*.8+.16+y-bottom,w*.77,co);
   rock.brick(x+.04,y+h*.65,z,w*.82,h*.33,w*.66,tint(co,1.16));
   if(frost){
    rock.brick(x+.04,y+h*.9,z,w*.86,h*.19,w*.69,pick(powder));
    rock.brick(x-.09*w,y+h,z+.04*w,w*.52,h*.19,w*.51,0xdcecf0)
   }
 }
 const blooms=[],snowStalks=[];
 function flowers(x,z,count,f){
   let high;
   const hue=r(),color=[0xffd135,0xfff5d0,0xfb942d][f]??(hue>.88?0xe1702d:hue<.32?0xfff3c9:0xffce19);
   for(let j=0;j<count;j++){
    const u=x+range(-.32,.32),v=z+range(-.31,.31),h=range(.2,.55),w=range(.062,.115);
    const b=height(u,v),a=r()*PI,stem=range(-.08,.08),bend=range(-.05,.05);
    grass.blade(u,b-.05,v,.026,h+.05,a,stem,bend,0x67702d,.055,GRASS,.8);
    grass.blade(u,b+.052,v,.05,h*.65,PI-a,range(-.24,.24),bend,pick(green),.048,GRASS,.52);
    const cx=u+stem,cz=v+bend;
    if(b>0&&h>.32&&(!high||b+h>high.y))high={x:cx,y:b+h,z:cz};
    grass.blade(cx,b+h-w*.48,cz,w,w,a,0,0,color,.055,GRASS,1,.055);
    grass.blade(cx,b+h-w*.36,cz,w*.93,w*.74,a+PI/2,0,0,color,.055,GRASS,1,.055);
    {
     grass.cap(cx,b+h,cz,w*1.4,w*.66,color,GRASS,.055);
     grass.cap(cx,b+h+.004,cz,.052,.052,0xdb7721,GRASS,.055)
    }
   }
   if(high)blooms.push(high)
 }
 function reeds(x,z,count=4+floor(6*r())){
   for(let i=0;i<count;i++){
    const u=x+range(-.36,.36),v=z+range(-.34,.34),h=range(.44,1.07);
    const a=r()*tau,bend=range(-.11,.13);
    if(h>.56)grass.stem(u+bend*.68,h+.07,v+.04,1,.385,i%2?null:{x:u+bend,y:h+.123,z:v+.05});
    grass.blade(u,-.16,v,.05,h+.11,a,bend,.05,pick([0x786132,0x8a7439,0x5c5630]),.058,GRASS,.6);
    if(i%2===0){
     grass.brick(u+bend,h-.11,v+.05,.066,.206,.058,pick([0x552e2a,0x6b3328,0x784334]),CROWN,true,.058);
     grass.brick(u+bend,h+.091,v+.05,.051,.032,.041,0xe5b665,CROWN,true,.058)
    }
    for(let k=0;k<3;k++)grass.blade(u,-.12,v,.07,h*range(.58,1.12),a+k,
     range(-.26,.26),range(-.17,.18),pick(green),.074,GRASS,.13)
   }
 }
 const shoreRand=rng(seed(left,north)^0x521caa);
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
   if(z<-202.5&&snowy(Land.region(x*8,z*8),x,z)){
    if(b>-.69&&track(x,z)>1.95&&r()<(b<1.1?.69:.09))rockery(x,z,range(.38,1.31),true);
    else if(b>-.89&&b<0){
     // Thin fragments keep the actual ford and the open water visible.
     const w=range(.23,.66);
     rock.brick(x,-.085,z,w,.12,w*.78,pick(ice));
     rock.cap(x+w*.12,.038,z,w*.49,w*.53,pick(powder))
    }
    continue
   }
   if(z< -202.5&&x>= -90&&x<97.5&&lakeEdge(grass,x,z,b,shoreRand))continue;
   if(x>=300&&z>=-55&&fenMargin(grass,x,z,b,shoreRand))continue;
   if(x<-180&&z>=-67.5&&lowerBank(grass,x,z,b,shoreRand))continue;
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
   const y=surface(x,z);if(y<=0||Crossings.at(x*8,z*8,1))continue;
   const road=track(x,z),n=noise(x*.31+3,z*.31),m=noise(x*.82,z*.82);
   const open=road<1.33+.71*(m-.42)||protectedSite(x,z);
   if(open&&r()>.06||n+.74*m<.64&&r()>.17)continue;
   const region=Land.region(x*8,z*8);
   const winter=snowy(region,x,z);
   if(winter&&(open||r()>.135))continue;
   const zone=Districts.index(x*8,z*8);
   const tall=winter?.11+n*n*.28:open?.13:.13+n*n*.57;
   const amber=noise(.16*x,.16*z)<(zone===1?.31:region==='pine'?.18:zone===7?.26:.58);
   const hue=winter?stalks:zone===7&&!amber?fenGrass:zone===2&&!amber?pineGrass:amber?straw:zone===1||zone===4||zone===7?riverGrass:green;
   const offset=range(-.18,.18);
   let tallest=.405,sx,sz;
   for(let j=0;j<4;j++){
     const u=x+range(-.2,.2),v=z+range(-.19,.19),h=range(.32,1.28)*tall;
     const w=range(.03,.083),a=r()*PI,dx=range(-.151,.17),dz=range(-.135,.14);
     const c=pickColor(hue,offset+.43+.28*r()+.2*m);
     // Trade a few grass blades for the shrubs and ferns under trees.
     // Sample first so the original wildflower locations remain exact.
     if(j===3&&plot?.length&&(region==='pine'||region==='maple'||i%2===0))continue;
     if(zone===3&&!winter&&!open&&bank(u,v)>1.37&&rockBand(u,v)>(j===0?.717:.608))continue;
     if(h>tallest){tallest=h;sx=u+dx*.57;sz=v+dz*.57}
     if(winter)snowStalks.push(grass.chunk(u,v).pos.length/3);
     const base=zone?surface(u,v):y;
     grass.blade(u,base-.09,v,w,.082+h,a,dx,dz,c,h*.23,GRASS,.24)
   }
   if(winter)continue;
   if(sx!==undefined)grass.stem(sx,y+tallest,sz);
   if(!open&&m>.46&&r()<.072)flowers(x,z,3+floor(5*r()));
   else if(r()<.061)rock.cap(x,y+.007,z,.09,.07,pick([0xe3a331,0x814e24,0xae651b,0xd6b041]));
 }
 understory(grass,plot,rng(seed(left,north)^0x431bcd),left,north,size);
 let log=false;
 for(const tree of plot||[])if(!tree.hidden&&tree.wood===2&&Districts.index(tree.x*8,tree.z*8)===2)
   log=pineLitter(grass,tree,cover,log)||log;
 for(const tree of plot||[])if(!tree.hidden&&tree.type===2&&Districts.index(tree.x*8,tree.z*8)===6)
   mapleLitter(grass,tree,cover);
 const meshes=grass.flush();
 if(meshes.length&&snowStalks.length)meshes[0].userData.snowStalks=snowStalks;
 if(meshes.length&&blooms.length)meshes[0].userData.blooms=blooms;
 return meshes
}
const pickColor=pick;
function crossings(view,marshRandom){
 const b=new Blocks(view.scene,view.material,'oak bridges',size);
 const oak=palette('955627 a8662e aa6b32 b8793e be8547 ce904d b07336');
 const extra=rng(95674);
 for(const span of bridges){
  const {x,y,dx,dy}=span,L=span.length/8,w=(span.r-1)/8;
  const r=Districts.index(x,y)?extra:marshRandom;
  const frost=snowy(Land.region(x,y),x/8,y/8);
  const posts=max(2,round((L-.6)/2.8)),gap=(L-.6)/posts;
  b.local(x/8,bridgeY,y/8,Math.atan2(dx,dy));
  for(const s of [-1,1]){
   b.brick((w-.13)*s,-.36,L/2,.25,.27,L,0x5b3222,WOOD,true);
   for(let i=0;i<=posts;i++){
    const k=.3+i*gap;
    b.brick(w*s,-1.16,k,.195,1.88,.216,0x65341d,WOOD,true);
    b.brick(w*s,.67,k,.23,.085,.24,0xd5984d,WOOD,true);
    if(frost)b.brick(w*s,.754,k,.25,.085,.26,0xe2eff2,WOOD,true);
    b.brick(w*s,.58,k,.236,.089,.235,0x432425,WOOD,true);
    for(let t=0;t<3;t++)b.brick(w*s,.369+t*.045,k,.214,.036,.234,t===1?0xac8147:0xe4ba76,WOOD,true);
    if(!i||i===posts){
     b.brick(w*s,.758,k,.149,.026,.155,0xefca83,WOOD,true);
     b.brick(w*s,.783,k,.079,.008,.075,0xab6838,WOOD,true)
    }
    if(i<posts&&boardwalkExit(span,s,k+gap*.5)){
      for(const a of [k,k+gap]){
        b.brick(w*s,.523,a,.225,.046,.243,0xf4bd5a,WOOD,true);
        b.brick(w*s,.482,a,.225,.029,.243,0xa53325,WOOD,true)
      }
      b.brick((w+.181)*s,-.194,k+gap*.5,.389,.138,gap-.272,0x975335,WOOD,true);
      b.brick((w+.313)*s,-.071,k+gap*.5,.081,.026,gap-.267,0xb98146,WOOD,true)
    }else if(i<posts)for(let a=0;a<16;a++){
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
   for(const s of [-1,1]){
    b.cap((w-.21)*s,v+.002,p,.042,.038,0x583a2b,WOOD);
    if(frost){
     const drift=.12+.63*noise(p*.91,x*s);
     b.brick((w-drift*.5)*s,v-.015,p,drift,.024+.055*drift,length+.008,choose(powder,r()),WOOD)
    }
   }
  }
 }
 // Low, open stone approaches. Recess the first courses below the last
 // plank so two angled runs meet without overlapping top faces.
 const rock=palette('736958 7b7366 917e68 968774 9f917e a29885 b0a293'),r=extra;
 for(const {x,y,length,dx,dy,r:radius} of approaches){
   const w=radius/8,L=length/8,rows=Math.ceil((L+.48)/.52),gap=(L+.48)/rows;
   b.local(x/8,bridgeY-.047,y/8,Math.atan2(dx,dy));
   b.brick(0,-1.02,L/2-.24,2*w-.09,.89,L+.48,0x554439);
   for(let i=0;i<rows;i++){
    const z=(i+.5)*gap-.48,n=i%2?6:5;
    for(let k=0;k<n;k++){
      const tone=choose(rock,r()),a=2*w/n;
      b.brick(-w+(k+.5)*a,-.17,z,a-.012,.17+r()*.018,gap-.011,tone)
    }
    for(const side of [-1,1]){
      b.brick(side*w,-.81,z,.2,.85,gap-.015,0x675343);
      b.brick(side*w,.035,z,.24,.072,gap-.015,choose(rock,r()))
    }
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
 const b=new Blocks(view.scene,view.material,'falls',size);
 // Break the skyline behind the upper cascades. The shelves and trees
 // stay inside the source rock wall, clear of the falling water.
 function escarpment(f,w,h,Y,frost){
  const q=rng(seed(f.x,f.y)),colors=frost?powder:moss;
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const d=side*(w-2.3)*(1-i*.124),v=h*(.2+.37*q());
   const base=Y-.74,w1=2.87+q()*1.63,height=1.32+Y*(.29+.31*q())*sin((i+.4)*.46);
   for(let k=0;k<3;k++){
    const wide=w1*(1-k*.181),y=base+k*height/3,top=base+(k+1)*height/3;
    b.brick(d,y-.2,v,wide,top-y+.24,wide,choose(frost?spruce:stone,.29+q()*.29));
    b.brick(d,top-.08,v,wide+.07,.25,wide+.04,choose(colors,.41+q()*.37))
   }
   if(q()>.68)continue;
   const y=base+height,len=1.49+q()*3.36;
   b.brick(d,y,v,.24,len*.82,.26,0x4f3527);
   for(let k=0;k<4;k++){
    const width=len*(.57-.113*k),top=y+len*(.39+.19*k);
    const hue=frost?spruce:f.x>3000?redLeaves:moss;
    b.brick(d,top-len*.126,v,width,len*.26,width*.97,choose(hue,.12+.126*k),CROWN,true);
    if(frost)b.brick(d,top+len*.08,v,width+.07,len*.089,width,0xcbdce7,CROWN,true)
   }
  }
 }
 for(const f of falls){
  const x=f.x/8,z=f.y/8,w=f.w/8,h=f.h/8,Y=h*1.4;
  const frost=snowy('falls',x,z);
  obstacle.push({x,z,w,h,top:Y,floor:-.7});
  b.local(x,0,z);
  b.brick(0,-.61,0,w*2-1.1,Y+.21,2*h-2.55,0x313c37);
  if(Districts.index(f.x,f.y))escarpment(f,w,h,Y,frost);
  for(const side of [-1,1])for(let j=0;j<5;j++)for(let i=-w;i<w;){
   const width=min(w-i,1.09+r()*2.25),a=i+width*.5;
   const water=side===1&&f.veils.some(([u,v])=>abs(8*a-u)<v+4*width-1);
   const y=Y*j/5-.56,top=Y*(j+1)/5-.23+r()*(j===4&&!water?.92:.46);
   const edge=h-(water?.62:.18)-r()*.39;
   const c=choose(frost?spruce:stone,r()*.47+.15);
   b.brick(a,y,side*(edge-.89),width+.18,top-y,1.78,c);
   b.brick(a,top-.29,side*(edge-.6),width+.25,.24,1.31,tint(c,1.26));
   b.brick(a,top-.095,side*(edge-.67),width+.25,.14,1.52,frost?choose(powder,r()):tint(c,1.56));
   if(!water){
    // Broken strata, dark seams and curtains of hanging moss.
    for(let q=0;q<7;q++){
     const deep=.04+r()*.22;
     b.brick(a+(r()-.5)*width,y+r()*(top-y),side*edge,.14+r()*.69,.052+r()*.17,deep,tint(c,.59+r()*.84));
    }
    if(r()<.53||j===4){
     const u=a+(r()-.5)*width*.7,k=.21+r()*.64;
     b.brick(u,top-.12,side*edge,k+.42,.24,.54,choose(frost?powder:moss,.37+r()*.58),GRASS);
     for(let q=0;q<8;q++){
      const len=.16+r()*(frost?1.49:.77),xx=u-k*.5+q*k/8;
      b.brick(xx,top-len,side*(edge+.18),.12,len,.17,choose(frost?ice:moss,.13+r()*.53),GRASS);
      if(frost)b.brick(xx,top-len-.17,side*(edge+.18),.052,.18,.075,0xc3e5eb)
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
  cataract(b,f,Y,frost)
 }
 b.flush()
}
// Geometry is disposable. Landmark positions and collision tests never
// depend on camera visibility, the streaming order or tile lifetimes.
export function marsh(view){
 refreshClues();
 const r=rng(735903),plots=groveIndex(view);
 crossings(view,r);waterfalls(view,r);
 view.maskTex.needsUpdate=true;
 const tiles=new Map(),pending=[];
 // Reuse the rendered stair tops for small, moving ground shadows.
 view.cellTop=(x,z)=>{
    const t=tiles.get(tileId(x,z));
    if(!t)return height(x,z);
    const i=floor((x-t.left)/grid)+1,j=floor((z-t.north)/grid)+1;
    return t.heights[i+j*(size/grid+2)]
 };
 let lastX=Infinity,lastZ=Infinity,lastYaw=null,wasLong=false;
 function release(meshes){
  for(const mesh of meshes){
   const k=view.skipReflection.indexOf(mesh);
   if(k!==-1)view.skipReflection.splice(k,1);
   view.scene.remove(mesh);mesh.geometry.dispose()
  }
 }
 function stream({x,z}){
  // Restarting an expedition can move the evidence. Rebuild just the
  // affected patches, not the entire forest or the collision list.
  const changed=refreshClues();
  if(changed)for(const id of changed){
   for(const tree of plots.get(id)||[])tree.hidden=clueSite(tree.x,tree.z);
   const t=tiles.get(id);
   if(t){
    release(t.land);if(t.grass)release(t.grass);
    tiles.delete(id);lastX=Infinity
   }
  }
  const delta=hypot(x-lastX,z-lastZ);
  // Start fetching a narrow wedge while the rifle is still being raised.
  // Keep a margin on both sides for small aim corrections. Outside the
  // optic the original terrain radius and streaming budget still apply.
  const field=window.expeditionView.scene,aim=field.lens||field.lowering,yaw=view.eye.rotation.y;
  // At 6x the fully upgraded 102 m rifle still has terrain and targets
  // beyond its nominal range. Keep the extra tiles in the sight cone.
  const long=!!aim&&view.eye.fov<14;
  const reach=long?134:114;
  const fx=-sin(yaw),fz=-cos(yaw);
  const ahead=(left,north)=>(left+size/2-x)*fx+(north+size/2-z)*fz;
  if(!aim||long!==wasLong)lastYaw=null;
  wasLong=long;
  if(delta>1.8||aim&&(lastYaw===null||abs(yaw-lastYaw)>.11)){
   lastYaw=aim?yaw:null;
   lastX=x;lastZ=z;pending.length=0;
   for(const [id,t] of tiles){
    const d=hypot(t.left+size/2-x,t.north+size/2-z);
    if(d>93&&(!aim||d>reach+8||ahead(t.left,t.north)<.58*d)){
     release(t.land);if(t.grass)release(t.grass);tiles.delete(id)
   }else if(t.grass&&d>49){release(t.grass);t.grass=t.cover=t.stems=null}
   }
   const radius=long?9:aim?8:6;
   for(let j=floor(z/size)-radius;j<=floor(z/size)+radius;j++)for(let i=floor(x/size)-radius;i<=floor(x/size)+radius;i++){
    const left=i*size,north=j*size,id=tileId(left,north);
    const d=hypot(left+size/2-x,north+size/2-z);
    if(d>85&&(!aim||d>reach||ahead(left,north)<.74*d))continue;
    const t=tiles.get(id);
    if(!t||d<38&&!t.grass)pending.push({id,left,north,d})
   }
   pending.sort((a,b)=>a.d-b.d)
  }
  const start=performance.now();
  while(pending.length){
   const {id,left,north,d}=pending[0];
   if(d>85){
    if(!aim||performance.now()-start>2)break
   }else if(delta<15&&d>26&&performance.now()-start>4)break;
   pending.shift();
   let tile=tiles.get(id);
   if(!tile){
    const {land,heights}=terrain(view,left,north);
    land.push(...trees(view,plots.get(id)));
    if(id===tileId(wreck.x,wreck.z))land.push(...ferryWreck(view));
    tile={left,north,land,heights};tiles.set(id,tile)
   }
   if(d<38&&!tile.grass){
    tile.cover=[];tile.stems=[];
    if(id===tileId(wreck.x,wreck.z))wreckPerch(tile.cover);
    tile.grass=grasses(view,left,north,plots.get(id),tile.cover,tile.stems,tile.heights);
    view.skipReflection.push(...tile.grass)
   }
  }
  // Keep silhouettes behind the haze until their tiles are resident.
  // Each 16 m tile extends at most 11.32 m beyond its centre.
  const gap=aim&&pending.find(t=>ahead(t.left,t.north)>.825*t.d);
  const ready=gap?max(0,(gap.d-86)/28):1.7;
  const goal=smooth(31,16,view.eye.fov)+.7*smooth(14,10.7,view.eye.fov);
  view.uniforms.optics.value=aim?min(goal,ready):0
 }
 // Small rocks and shrubs are walkable. Keep their local bounds only
 // while the matching tile is present, for placing a stove between them.
 view.coverNear=(x,z)=>{
  const result=[];
  for(const dx of [-size,0,size])for(const dz of [-size,0,size]){
   const tile=tiles.get(tileId(x+dx,z+dz));
   if(tile?.cover)for(const b of tile.cover){
    if(abs(b.x-x)<1+b.w&&abs(b.z-z)<1+b.d)result.push(b)
   }
  }
  return result
 };
 view.visitStems=(x,z,r,visit)=>{
   // The outer sprigs of a bush and river plumes can cross a tile edge.
   const a=r+1.91;
   for(let u=floor((x-a)/size);u<=floor((x+a)/size);u++)
    for(let v=floor((z-a)/size);v<=floor((z+a)/size);v++){
      const stems=tiles.get(u*4096+v)?.stems;
      if(stems)for(const p of stems)if(abs(x-p.x)<=r&&abs(z-p.z)<=r)visit(p)
    }
 };
 view.beforePaint.push(stream,sandbanks(view))
}
