import {BARK,CROWN,GRASS,SOIL,choose,tint,palette} from './blocks.mjs';
import {sin,cos,abs,rng,height,bank,track,protectedSite,hash,tau} from './land.mjs';

export const pineNeedle=palette('203332 254037 2d4a39 37543a 46653e 577740 708948 8fa553');
export const pineDuff=palette('44382c 524432 62523b 6f593e 816845 8f704f 987c52 a1915c');
export const pineBark=palette('352920 50342a 684132 79412a 914d2a a96333');
export const pineGrass=palette('335538 47643a 517a39 62833d 709441 90aa55 a4b262 b6c56c');
const cones=palette('5c3626 774129 845237 985d38 b5804f');
const moss=palette('465731 5f7436 74873d 81964d 9caa5e');

// Mature stone pines have high, uneven tiers of needle fans. Keep the
// lower trunk clear for climbers and let light through between the arms.
export function pineTop(g,x,y,z,h,rad,r,entry){
 const turn=r()*tau,reach=2.54+1.05*r(),start=.35+.135*r();
 const hue=.07+r()*.16,fan=.85+.36*r();
 const pruned=1+Math.floor(4*r()),height=2.51+.94*r();
 for(let i=0;i<pruned;i++){
   const a=turn+2.4*i+r()*.66,l=rad*(1.37+r()*1.86);
   const level=y+height+i*(.71+r()*.27);
   const angle=.1+r()*.47,thick=.093+r()*.101;
   g.local(x,level,z,-a);
   const col=choose(pineBark,r()*.56);
   for(let j=0;j<4;j++){
     const shift=l*(j+.5)/4,w=thick*(1.29-j*.159);
     g.brick(shift,shift*angle,0,l*.267,w+l*angle*.21,w,col,BARK,true)
   }
   // Use the top face of the last wood block. Branches are generated
   // only where the tree is rendered. Rebuilding a chunk keeps its seat.
   if(entry&&!entry.pineSeat&&level+l*angle<y+.36*h-.157&&l*.875-rad>.243&&l>.417){
      const shift=l*.875,reach=shift-rad;
      const top=level+shift*angle+thick*.813+l*angle*.21;
      entry.pineSeat={x:x+shift*cos(a),z:z+shift*sin(a),y:top,h:(top-y)*2,
        yaw:Math.PI/2-a,reach,width:thick,length:l*.267,live:false}
   }
   g.brick(l,l*angle+.017,0,.048,thick*.72,thick*.55,tint(col,1.46),BARK,true);
   g.reset()
 }
 for(let i=0;i<13;i++){
   const t=i/13,a=turn+i*2.399+r()*.49,dx=cos(a),dz=sin(a);
   const level=y+h*(start+(.95-start)*t);
   const l=reach*(1-t*t*.79)*(.74+r()*.33);
   const out=.46+.51*r();
   const w=(1.63+.59*r())*(1-t*t*.56)*fan,c=choose(pineNeedle,hue+t*.39+.122*r());
   const dy=i<9?out:h*.17*(1-t);
   const base=level-dy;
   g.local(x,base,z,-a);
   for(let j=0;j<4;j++){
     const m=rad*(.83-.121*j);
     g.brick((j+.42)*l/4,dy*j/4,0,l*.279,m+.236*dy,m,choose(pineBark,.17+.6*t),BARK,true)
   }
   g.reset();
   const u=x+dx*l,v=z+dz*l;
   // Tufts overlap at different levels instead of forming an unbroken disc.
   g.brick(u,level,v,w*1.24,w*.31,w,c,CROWN,true,.062);
   g.brick(u-dx*w*.32,level+.16*w,v-dz*w*.32,w*1.32,w*.29,w*.93,tint(c,1.176),CROWN,true,.058);
   g.brick(x+.42*dx*l,level+.012,z+.42*dz*l,w*1.33,w*.31,w*1.15,tint(c,.93),CROWN,true,.029);
   for(let j=0;j<4;j++){
     const angle=a+(j-1.5)*.91,ax=cos(angle),az=sin(angle);
     const bx=u+ax*w*.54,bz=v+az*w*.48,by=level+w*(.42*r()-.13);
     const color=tint(c,.94+.35*r()),ww=w*(.37+.27*r());
     g.brick(bx,by,bz,ww,ww*.47,ww*.89,color,CROWN,true,.097);
     if(j%2===0){
       g.brick(bx+.45*ax*ww,by-.084,bz+.43*az*ww,ww*.65,ww*.44,ww*.62,tint(color,.93),CROWN,true,.104);
       g.blade(bx+.63*ax*ww,by+.03,bz+.59*az*ww,ww*.46,-.154,angle+1.57,.14*ax,.14*az,color,.144,CROWN,.53,.104)
     }
   }
 }
 const tip=choose(pineNeedle,.68+r()*.24);
 for(let i=0;i<5;i++){
   const d=(5-i)*.454,top=y+h*(.834+i*.031);
   g.brick(x+.26*sin(i*2.4),top,z+.31*cos(i*2.4),d,.051*h,d*.93,tint(tip,.82+.07*i),CROWN,true,.084)
 }
}

// One fully modelled mossy windfall at most per foliage cell. Skip trails,
// clues, camp pads, steep terraces and the clear ground needed by residents.
export function pineLitter(g,tree,cover,log){
 const {x,z,rad}=tree;
 const seed=hash(z*8+31,x*8-112);
 const r=rng(seed*4294967296),turn=r()*tau;
 function cone(u,v,y){
   g.local(u,y,v,r()*tau);
   g.brick(0,.004,0,.089,.067,.186,choose(cones,.12+r()*.33),BARK);
   for(let j=0;j<4;j++){
     const w=.108-.015*j;
     g.brick(0,.026,j*.042-.073,w,w*.79,.033,choose(cones,.29+r()*.58),BARK)
   }
   g.reset()
 }
 for(let i=0;i<5;i++){
   const a=turn+i*2.4,d=rad+.38+1.33*r(),u=x+cos(a)*d,v=z+sin(a)*d;
   const y=height(u,v);
   if(y<.13||protectedSite(u,v)||track(u,v)<1.27)continue;
   if(i<2)cone(u,v,y);
   else{
     // Fans of three-needle clusters lie almost flat on the duff.
     for(let k=0;k<6;k++){
       const t=a+.52*k,px=u+.23*cos(t),pz=v+.23*sin(t);
       g.local(px,height(px,pz)+.009,pz,t);
       g.cap(0,0,0,.093+.16*r(),.033,choose(pineDuff,.62+.36*r()),SOIL);
       g.reset()
     }
   }
 }
 if(seed>.69){
   const u=x+1.86*cos(turn),v=z+1.86*sin(turn),y=height(u,v);
   if(y>.22&&track(u,v)>2.21&&!protectedSite(u,v)){
     const h=.69+.86*r();
     g.brick(u,y,v,h*.054,h,h*.052,0x74462b,BARK,true);
     for(let j=0;j<5;j++){
       const w=h*(.51-.091*j),oy=y+(.2+j*.16)*h;
       for(let k=0;k<3;k++){
         const a=k*2.09+2.4*j,dx=w*cos(a),dz=w*sin(a);
         g.brick(u+dx*.38,oy,v+dz*.38,.81*w,.154*h,.734*w,choose(pineNeedle,.24+.46*j/5+r()*.27),CROWN,true,.03+.013*j)
       }
     }
     cover.push({x:u,z:v,w:h*.38,d:h*.38,top:y+h})
   }
 }
 if(log||seed>.153)return log;
 const a=turn+.67,dx=cos(a),dz=sin(a),u=x+dx*1.95,v=z+dz*1.95;
 const y=height(u,v);
 for(let i=-4;i<=4;i++){
   const xx=u-.4*i*dz,zz=v+.4*i*dx;
   if(abs(height(xx,zz)-y)>.156||bank(xx,zz)<.56||track(xx,zz)<2||protectedSite(xx,zz))return false
 }
 g.local(u,y,v,-a);
 g.brick(0,-.126,0,.45,.45,3.19,0x472f24,BARK);
 g.brick(0,-.061,0,.524,.301,3.16,0x583b29,BARK);
 g.brick(0,.289,0,.325,.103,3.147,0x634532,BARK);
 for(const s of [-1,1]){
   g.brick(0,-.061,s*1.597,.363,.33,.012,0xc38650,BARK);
   g.brick(0,.001,s*1.605,.236,.216,.012,0x8e5734,BARK);
   g.brick(0,.05,s*1.613,.151,.131,.01,0xd99e5b,BARK)
 }
 for(let j=0;j<19;j++){
   const k=j/19,wide=.16+r()*.27,side=r()-.5;
   g.brick(.18*side,.288,(k-.5)*2.97,wide,.095+r()*.11,.23+r()*.31,choose(moss,r()),SOIL);
   if(j%5===0){
     g.brick(.217,.12,k*2.61-1.32,.21,.055,.17,0xae693b,BARK,true);
     g.brick(.241,.093,k*2.61-1.32,.167,.031,.134,0xe8bc75,BARK,true)
   }
 }
 g.brick(-.176,.31,.533,.132,.297,.155,0x573121,BARK);
 g.brick(-.184,.6,.533,.1,.019,.104,0xc78d52,BARK);
 g.reset();
 for(let i=-2;i<=2;i++)cover.push({x:u-.62*i*dz,z:v+.62*i*dx,w:.35,d:.35,top:y+.5});
 return true
}
