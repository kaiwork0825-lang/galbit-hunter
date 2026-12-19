import {Blocks,palette,choose,tint,SOIL,BARK,CROWN,GRASS,WOOD} from './blocks.mjs';
import {mix,PI,tau,clamp,max,abs,floor,cos,sin,hypot,rng,hash,noise,grid,height,bank,track,house,river,width,deck,bridgeX,bridgeY,obstacle,blocked,protectedSite} from './land.mjs';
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
function terrain(view){
 const land=new Blocks(view.scene,view.material,'field',16);
 const cols=322,rows=314,heights=new Float32Array(cols*rows);
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)heights[i+j*cols]=height((i-160+.5)*grid,(j-203+.5)*grid);
 for(let j=1;j<rows-1;j++){
   for(let i=1;i<cols-1;i++){
     const ix=i-160,iz=j-203,x=ix*grid,z=iz*grid,k=i+j*cols,y=heights[k];
     if(y<-.06)continue;
     const cl=noise(x*.165+1,z*.165-6),stain=noise(x*.55,z*.55),moss=noise(x*.055+2,z*.055+5);
     const gravel=hash(ix,iz),path=track(x,z),b=bank(x,z);
     const value=cl*.47+.3*stain+gravel*.23;
     const way=path<1.07+.58*(stain-.5)+.25*(gravel-.5);
     let pal=way?road:moss+.35*cl>.72?groundColors:shade;
     if(b<.75+.64*(stain-.5))pal=b<.3?silt:edge;
     if(y<=0)continue;
     const col=pick(pal,value*.91+.04);
     land.face(x,y,z,grid,0,grid,2,col,SOIL);
     for(const [index,n] of [[0,k+1],[1,k-1],[4,k+cols],[5,k-cols]]){
       const lower=heights[n];
       if(y>lower+.005)land.face(x,lower-.012,z,grid,y-lower+.012,grid,index,tint(col,.81),BARK);
     }
     if(gravel>.8&&abs(x)<35&&z>-44&&z<21){
       const f=hash(iz+6,ix),w=.04+.17*f;
       land.cap(x+.19,y+.006,z+.20,w,w*.57,tint(col,f>.66?1.22:.81));
       if(f>.45)land.cap(x+.33,y+.006,z+.28,.068,.075,tint(col,1.19))
     }
   }
   if((j-202)%40===0)land.flush()
 }
 land.flush()
}
function trees(view,r){
 const trunk=new Blocks(view.scene,view.material,'bark',16),leaf=new Blocks(view.scene,view.material,'canopy',16);
 const pineColors=palette('212f22 263927 34432a 425431 526239 5e733c 6b7e3e');
 const sample=arr=>choose(arr,r()),range=(a,b)=>mix(a,b,r());
 const bark=palette('38262a 523128 674124 804b2b 905f36');
 const birch=palette('92866e b5ae96 cec6a5 e4d8b5 eee1c2 f4ebd3');
 function tree(x,z,h,type=0,wood=0){
  const y=height(x,z),near=abs(x)<34&&z>-42&&z<21,close=abs(x)<18&&z>-27&&z<10;
  const rad=h*(wood===1?.026:wood===2?.037:.033)*range(.82,1.18);
  const pale=wood===1,conifer=wood===2,base=pale?birch:bark;
  obstacle.push({x,z,r:rad*.91,top:y+h*.77,floor:y-.15});
  view.shadow(x,z,rad*2.7,rad*2.1,.46);
  const cast=(x,z,a,w,depth)=>{
   const az=-.31;
   view.shadow(x+a*.55,z+a*1.42,w,depth,.29,az);
   if(near)for(let i=0;i<3;i++)view.shadow(x+a*.55+range(-.8,.8)*w,z+a*1.42+range(-.73,.73)*depth,w*range(.27,.77),depth*range(.3,.76),.27,az);
  };
  for(let i=0;i<7;i++)view.shadow(x+i*h*.045,z+i*h*.117,rad*1.05,h*.11,.34,-.36);
  const s=near?5:2;
  let tx=x,tz=z;
  for(let j=0;j<s;j++){
    const w=rad*2*(1.08-.54*j/s),baseY=y-.16+j*h*.75/s,len=h*.75/s+.19;
    const col=pick(base,.22+.41*(j/s)+r()*.33);
    trunk.brick(tx,baseY,tz,w,len,w,col,BARK,false);
    if(near)for(let k=0;k<(close?8:4);k++){
     const l=r(),mark=pale?pick(bark,r()*.58):pick(bark,r());
     const side=r()<.5,a=range(.2,.97)*w,d=range(.028,.10)*max(.6,w*2);
     const cx=tx+(side?(w*.5)*(r()<.5?1:-1):range(-1,1)*(w-a)*.5);
     const cz=tz+(!side?(w*.5)*(r()<.5?1:-1):range(-1,1)*(w-a)*.5);
     trunk.brick(cx,baseY+.13+l*(len-.19),cz,side?.026:a,d,side?a:.026,mark,BARK,true);
    }
    tx+=range(-.175,.175)*rad;tz+=range(-.18,.18)*rad;
  }
  if(near)for(let i=0;i<4;i++){
    const a=i*PI/2+r()*.6;
    trunk.brick(x+cos(a)*rad,y-.09,z+sin(a)*rad,rad*1.28,rad*1.09+.07,rad*1.2,pale?0x93846d:0x493126);
  }
  if(conifer){
    for(let j=0;j<7;j++){
      const t=j/7,w=h*(.35-.271*t),a=h*(.23+.103*j);
      const c=pick(pineColors,.12+t*.7+r()*.18);
      leaf.brick(tx,y+a,tz,w,.16*h,w*.79,c,CROWN,true);
      leaf.brick(tx,y+a+.11*h,tz,w*.69,.091*h,w*.97,tint(c,1.1),CROWN,true);
      if(near)for(let k=0;k<4;k++){
        const a2=k*PI*.5+r(),u=w*range(.28,.5);
        leaf.brick(tx+w*.41*cos(a2),y+a-h*.04,tz+w*.41*sin(a2),u,h*.145,u,tint(c,range(.77,1.16)),CROWN,true)
      }
    }
    cast(x,z,h*.43,h*.15,h*.3);return
  }
  const colors=leaves[type],scale=h*(pale?.18:.245);
  const lobes=close?11:near?8:5;
  for(let j=0;j<lobes;j++){
   const t=j/(lobes-1),a=j*2.399+r()*.69,b=scale*(1-t*.96)*range(.68,1.05);
   const u=tx+cos(a)*b,v=tz+sin(a)*b,k=h*(.51+.40*t)+range(-.25,.31);
   const W=scale*range(1.13,1.71)*(1-t*.16),D=W*range(.72,1.18),H=W*range(.32,.59);
   const base=.09+.33*t+.13*r();
   if(near&&j%2===0){
    const yy=h*.35+t*h*.27;
    for(let i=0;i<5;i++){
     const q=(i+.3)/5,w=rad*(1.04-.44*q);
     trunk.brick(mix(tx,u,q),y+mix(yy,k,q),mix(tz,v,q),w+(abs(u-tx)/5),.15+(k-yy)/5,w+(abs(v-tz)/5),pick(basePale(pale,bark,birch),r()*.5+.13),BARK,true)
    }
   }
   const m=near?3:2;
   for(let i=0;i<m;i++){
    const high=i/(m-1),q=(.88+.19*sin(i*1.95)-.20*high);
    leaf.brick(u,y+k+H*(i/m),v,W*q,H*.61,D*(1.02-.35*high),pick(colors,base+high*.44),CROWN,true);
   }
   if(near){
    const count=close?22:9;
    for(let i=0;i<count;i++){
      const q=r(),turn=r()*tau,x1=u+(W*.49)*cos(turn),z1=v+(D*.49)*sin(turn);
      const w=W*(.10+r()*.29),size=.087+.24*r();
      leaf.brick(x1,y+k+H*(q-.23),z1,w,size+.13*W,w*.85,pick(colors,base+q*.55+range(-.18,.14)),CROWN,true);
      if(close&&i%2===0){
        leaf.blade(x1+w*.46,y+k+q*H,z1,w*.6,-.23-size,turn,.24,.16,pick(colors,base+q*.64),.054,CROWN,.75);
      }
    }
   }
   if(j<4)cast(u,v,k,W*.57,D*.73)
  }
 }
 // Explicit silhouettes frame the bridge. Keep a clearing along the sight line.
 const grove=[
 [-4.14,.02,7.9,1,1],[-5.3,-1.18,7.2,0,1],[-7.8,.65,8.7,2,0],
 [4.35,-.52,7.6,0,1],[5.49,-1.42,8.73,1,1],[7.8,.48,7.35,0,0],
 [-9.72,-13.94,7.2,0,1],[-10.83,-14.35,8.2,1,1],[-12.11,-15.36,7.6,2,0],
 [-8.52,-18.04,8,1,1],[-7.75,-18.96,7.36,0,1],[-12.4,-20,8.8,1,2],
 [6.4,-15.63,8.7,0,0],[8.82,-15.4,7.85,1,1],[17.41,-19.48,9,0,1],[18.4,-21,8,2,0],
 [2.26,-21.55,7.26,1,1],[3.22,-22.16,8.91,0,1],[-22.2,-24.4,11.1,1,2],
 [-4.4,-25.4,7.8,3,2],[-1.09,-26.27,7.95,0,0],[5.86,-26.11,8.2,1,2],
 [-8.5,6.7,9.1,0,1],[1.8,7.5,7.35,0,1],[4,8.27,7.95,1,1]
 ];
 for(const v of grove)tree(...v);
 for(let i=0;i<1240;i++){
   let x=range(-60,60),z=range(-77,37);
   if(x>-14&&x<18&&z>-25&&z<9||protectedSite(x,z)||track(x,z)<1.94||bank(x,z)<1.05)continue;
   if(x<-11&&x>-19&&z>-20&&z<0||x>4&&x<17&&z>-33&&z<-20)continue;
   if(hypot(x+12,z+35)<7||hypot(x-20,z+36)<6)continue;
   if(blocked(x,z,range(1.86,4.31)))continue;
   const high=noise(x*.111,z*.111);
   if(high<.25&&r()<.83)continue;
   const pine=high>.72||z<-42&&r()<.5||r()<.22;
   tree(x,z,range(5.1,pine?11.7:9.12),sample([0,0,1,1,2,3]),pine?2:r()<.64?1:0)
 }
 trunk.flush();leaf.flush()
}
function basePale(pale,bark,birch){return pale?birch:bark}

function grasses(view,r){
 const grass=new Blocks(view.scene,view.material,'meadow',11);
 const rock=new Blocks(view.scene,view.material,'stones',22);
 const green=palette('47572b 555c27 6c7027 7d7a24 8e8b33 96923f b8a542 c0b15a');
 const straw=palette('846124 9f782c b39131 cc9f38 e1b543 f6ce50 f7dc78 ffdf8a');
 const stone=palette('5e574f 776755 847866 898679 9b8c77 b4a88a b9b39a');
 const range=(a,b)=>mix(a,b,r()),pick=arr=>choose(arr,r());
 function bush(x,z,wide){
  const y=height(x,z);
  view.shadow(x,z,wide,wide*.81,.57);
  const c=leaves[pick([0,1,3,3])];
  for(let j=0;j<13;j++){
    const a=r()*tau,l=r(),f=(1.04-l*.61)*wide,xx=x+cos(a)*wide*l*.8,zz=z+sin(a)*wide*l*.8;
    const w=range(.37,.73)*wide,k=1-l;
    rock.brick(xx,y-.14,zz,w,f*.78,w*.91,pickColor(c,.17+k*.35+.06*r()),CROWN);
    rock.brick(xx,y-.14+f*.72,zz,w*.84,.13*wide,w*.84,pickColor(c,.28+k*.33+.21*r()),CROWN);
    for(let n=0;n<2;n++)grass.blade(xx+range(-.23,.23),y+f*.49,zz+range(-.15,.15),.09,range(.17,.38),r()*tau,range(-.17,.17),.12,pickColor(c,.3+k*.5+.16*r()),.04,GRASS,.61)
  }
 }
 function rockery(x,z,w){
   const y=max(-.22,height(x,z)),h=w*range(.34,.71),co=pick(stone);
   view.shadow(x,z,w*.72,w*.56,.6);
   rock.brick(x,y-.17,z,w,h*.8+.16,w*.77,co);
   rock.brick(x+.04,y+h*.65,z,w*.82,h*.33,w*.66,tint(co,1.16));
   if(w>1.05)obstacle.push({x,z,r:w*.36,top:y+h,floor:y-.15});
 }
 function flowers(x,y,z,count){
   const hue=r(),color=hue>.88?0xe1702d:hue<.32?0xfff3c9:0xffce19;
   for(let j=0;j<count;j++){
    const u=x+range(-.32,.32),v=z+range(-.31,.31),h=range(.2,.55),w=range(.062,.115);
    const b=height(u,v),a=r()*PI,stem=range(-.08,.08),bend=range(-.05,.05);
    grass.blade(u,b-.05,v,.026,h+.05,a,stem,bend,0x67702d,.055,GRASS,.8);
    grass.blade(u,b+.052,v,.05,h*.65,PI-a,range(-.24,.24),bend,pick(green),.048,GRASS,.52);
    const cx=u+stem,cz=v+bend;
    grass.blade(cx,b+h-w*.48,cz,w,w,a,0,0,color,.056,GRASS,1);
    grass.blade(cx,b+h-w*.36,cz,w*.93,w*.74,a+PI/2,0,0,color,.056,GRASS,1);
    if(abs(x)<19&&z>-25&&z<12){
     grass.cap(cx,b+h,cz,w*1.4,w*.66,color,GRASS);
     grass.cap(cx,b+h+.004,cz,.052,.052,0xdb7721,GRASS)
    }
   }
 }
 function reeds(x,z){
   const count=4+floor(6*r());
   for(let i=0;i<count;i++){
    const u=x+range(-.36,.36),v=z+range(-.34,.34),h=range(.44,1.07);
    const a=r()*tau,bend=range(-.11,.13);
    grass.blade(u,-.16,v,.05,h+.11,a,bend,.05,pick([0x786132,0x8a7439,0x5c5630]),.058,GRASS,.6);
    if(i%2===0){
     grass.brick(u+bend,h-.11,v+.05,.066,.206,.058,pick([0x552e2a,0x6b3328,0x784334]),CROWN,true);
     grass.brick(u+bend,h+.091,v+.05,.051,.032,.041,0xe5b665,CROWN,true)
    }
    for(let k=0;k<3;k++)grass.blade(u,-.12,v,.07,h*range(.58,1.12),a+k,
     range(-.26,.26),range(-.17,.18),pick(green),.074,GRASS,.13)
   }
 }
 const patches=[[-2.25,.21,1.13],[2.34,-.63,.95],[3.87,.82,1.22],[-3.08,-.24,1],[-8.35,-12.3,.85],[2.83,-13.5,.76],[7.8,-12.6,.9]];
 for(const p of patches)bush(...p);
 for(let i=0;i<1870;i++){
   const x=range(-46,46),z=range(-61,25),b=bank(x,z);
   if(protectedSite(x,z)||track(x,z)<1.67||blocked(x,z,.3)||abs(x)<7&&z>-17&&z<1)continue;
   if(b>.4&&r()<.071)bush(x,z,range(.55,1.15));
   else if(b>-.95&&r()<(b<1?.81:.085))rockery(x,z,range(.35,1.47))
 }
 for(let i=0;i<420;i++){
  const x=range(-47,47),d=r()<.5?1:-1,z=river(x)+d*(width(x)+range(-1.7,.7));
  if(protectedSite(x,z)||abs(x-bridgeX(z))<1.95)continue;
  if(bank(x,z)<.23&&r()<.54)reeds(x,z);
  else if(r()<.32)rockery(x,z,range(.28,1.27));
  else if(height(x,z)<-.03){
    for(let j=0;j<4;j++){
     const u=x+range(-.42,.42),v=z+range(-.55,.55),size=range(.1,.32);
     grass.cap(u,.015,v,size,size*.69,pick([0x849839,0x72802d,0x97aa44,0x55703a]));
     if(r()<.18)grass.brick(u,.02,v,.084,.064,.079,0xffefd7,GRASS)
    }
  }
 }
 for(const p of [[-3.18,-3.92],[2.21,-3.3],[-6.5,-5.13],[4.11,-7.24]])reeds(...p);
 // Dense, uneven islands of wheat grass and little gold/ivory umbels.
 for(let i=0;i<32300;i++){
   const near=i<14000,x=near?range(-18,18):range(-54,54),z=near?range(-27,13):range(-66,27);
   const y=height(x,z);if(y<=0||deck(x,z)||crossDeck(x,z))continue;
   const road=track(x,z),n=noise(x*.31+3,z*.31),m=noise(x*.82,z*.82);
   const open=road<.94+.51*(m-.42);
   if(open&&r()>.045||n+.74*m<.64&&r()>.17)continue;
   if(abs(x-house.x)<3.2&&abs(z-house.z)<2.9)continue;
   const tall=open?.13:.16+n*n*.63,amber=noise(.16*x,.16*z)<.58,hue=amber?straw:green;
   const count=near?4:3;
   const seed=range(-.18,.18);
   for(let j=0;j<count;j++){
     const u=x+range(-.2,.2),v=z+range(-.19,.19),h=range(.32,1.28)*tall;
     grass.blade(u,y-.09,v,near?range(.026,.072):range(.072,.16),.082+h,r()*PI,range(-.151,.17),range(-.135,.14),
       pickColor(hue,seed+.43+.28*r()+.2*m),h*.23,GRASS,.24)
   }
   if(!open&&near&&m>.46&&r()<.074)flowers(x,y,z,3+floor(5*r()));
   else if(r()<.061)rock.cap(x,y+.007,z,.09,.07,pick([0xe3a331,0x814e24,0xae651b,0xd6b041]));
 }
 for(const [x,z] of [[-2,-.6],[1.64,-.21],[1.85,-1.28],[-1.46,-1.47],[3,-1.84],[-3.87,-12.1],[2.7,-12.7],[4.63,-11.04]])flowers(x,height(x,z),z,12);
 grass.flush();rock.flush();view.skipReflection.push(...grass.meshes)
}
const pickColor=pick;
function crossDeck(x,z){return abs(x-bridgeX(z))<1.26&&z<-1.4&&z>-12}

function bridge(view,r){
 const b=new Blocks(view.scene,view.material,'oak bridge'),oak=palette('955627 a8662e aa6b32 b8793e be8547 ce904d b07336');
 const x=bridgeX(-6.7),y=bridgeY,z=-6.7,ang=-Math.atan(.122);
 b.local(x,y,z,ang);
 for(const s of [-1,1]){
  b.brick(1.04*s,-.36,0,.25,.27,10.55,0x5b3222,WOOD,true);
  for(let i=0;i<5;i++){
   const k=(i-2)*2.48;
   b.brick(1.18*s,-1.16,k,.195,1.88,.216,0x65341d,WOOD,true);
   b.brick(1.18*s,.67,k,.23,.085,.24,0xd5984d,WOOD,true);
   b.brick(1.18*s,.58,k,.236,.089,.235,0x432425,WOOD,true);
   for(let t=0;t<3;t++)b.brick(1.18*s,.369+t*.045,k,.214,.036,.234,t===1?0xac8147:0xe4ba76,WOOD,true);
   if(i===4){
    b.brick(1.18*s,.758,k,.149,.026,.155,0xefca83,WOOD,true);
    b.brick(1.18*s,.783,k,.079,.008,.075,0xab6838,WOOD,true)
   }
   if(i<4){
    for(let a=0;a<20;a++){
     const t=a/20,drop=sin(t*PI)*.135;
     b.brick(1.18*s,.43-drop,k+a*.124,.048,.042,.146,0xb78448,WOOD,true)
    }
   }
  }
 }
 for(let i=0;i<36;i++){
  const p=(i-17.5)*.29,w=2.37+r()*.089,v=r()*.018-.012;
  const c=choose(oak,r());
  b.brick(0,v-.136,p,w,.13,.279,c,WOOD,true);
  b.brick(0,v-.007,p+.115,w,.013,.036,tint(c,1.25),WOOD,true);
  for(let k=0;k<6;k++){
   const offset=(r()-.5)*1.8;
   b.brick(offset,v-.002,p+r()*.202-.105,.11+r()*.43,.004,.013,tint(c,r()>.4?.81:1.12),WOOD)
  }
  for(const s of [-1,1])b.brick(.975*s,v-.004,p,.042,.008,.038,0x583a2b,WOOD)
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
   b.brick(.97*s,-1.5,(i-1)*3.84,.29,1.17,.28,0x482a23,WOOD,true)
 }
 b.reset();b.flush()
}
export function marsh(view){
 const r=rng(735903);
 terrain(view);
 bridge(view,r);
 trees(view,r);
 grasses(view,r);
 view.maskTex.needsUpdate=true
}
