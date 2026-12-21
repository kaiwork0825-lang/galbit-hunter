import {palette,tint,choose,GRASS,CROWN} from './blocks.mjs';
import {height,track,bank,deck,noise,cos,sin,PI,tau,protectedSite} from './land.mjs';

const pads=palette('285653 37684b 42764d 638344 719958 909f52');
const stems=palette('3a5237 4d6434 6f813e 81964a 99a454');
const plume=palette('aaa184 cdc097 dfc898 e6dbae f3edd6');
const petal=11;

// The weighted petal top stores only a radial angle. Fold all the way
// to a bud in the same vertex pass that moves the pads with the water.
export function lily(g,x,z,r){
 const angle=tau*r(),size=.28+.21*r(),white=r()<.76;
 for(let i=0;i<8;i++){
   const a=angle+i*2.399,d=i*.159,px=x+d*cos(a),pz=z+d*sin(a);
   if(bank(px,pz)>-.16||deck(px,pz))continue;
   const w=size*(1-.054*i),y=.02+.0026*i;
   const c=choose(pads,.056+.82*r());
   g.local(px,y,pz,a);
   g.cap(-w*.13,0,0,w*.66,w*.95,c,GRASS,-1);
   for(const side of [-1,1]){
     g.cap(w*.234,.001,w*.211*side,w*.33,w*.371,tint(c,.93+.064*side),GRASS,-1);
     g.cap(w*.406,.002,w*.162*side,w*.158,w*.163,c,GRASS,-1);
     g.cap(-w*.154,.003,w*.166*side,.046,w*.326,tint(c,1.13),GRASS,-1)
   }
   g.cap(-w*.1,.005,0,w*.51,.022,tint(c,1.36),GRASS,-1);
   if(i===3||i===5)g.cap(w*.124,.006,.06,.025,.029,0xe6f1bd,GRASS,-1);
   g.reset();
   if(i>0&&(i!==3||r()>.28))continue;
   for(let j=0;j<14;j++){
     const t=(j*2.4+angle)%tau,out=j<8;
     const len=out?.167:.124,high=out?.078:.129;
     const color=white?(out?0xffebd9:0xfffce1):(out?0xed88a0:0xffcfc6);
     const dx=cos(t),dz=sin(t);
     g.blade(px+.015*dx,y+.022,pz+.015*dz,out?.098:.074,high,t+PI*.5,
       len*dx,len*dz,color,-1.1-t/tau*.36,petal,.37,-1)
   }
   g.brick(px,y+.023,pz,.081,.072,.082,0xf4a922,petal,false,-1);
   g.brick(px,y+.096,pz,.055,.021,.053,0xffdd4c,petal,false,-1)
 }
}

// Off-white seed fans catch the low moon. Large, separated clumps leave
// long stretches of unobstructed water between them for observation.
export function lakeEdge(g,x,z,b,r){
 if(b<-.31||b>2.24||track(x,z)<1.62||noise(.113*x,.113*z+47)<.516)return false;
 const tall=r()>.38,k=.61+r()*.73;
 for(let j=0;j<5;j++){
   const u=x+.85*r()-.423,v=z+.85*r()-.42,y=height(u,v);
   if(y<-.086||protectedSite(u,v))continue;
   for(let i=0;i<7;i++){
     const a=i*2.4+j,l=(.14+r()*.22)*k,h=(.21+.36*r())*k;
     g.blade(u,y-.064,v,.065,h,a+PI*.5,l*cos(a),l*sin(a),choose(stems,r()),.077,GRASS,.096)
   }
   if(!tall)continue;
   const h=k*(.52+.42*r()),a=j*1.57+r(),dx=cos(a),dz=sin(a),f=.206*k;
   const light=choose(plume,.18+.79*r());
   g.stem?.(u+.19*dx,y+h+.075,v+.19*dz,1);
   g.blade(u,y-.081,v,.026,h+.09,a+.94,.234*dx,.234*dz,0xb8955f,f,GRASS,.69);
   for(let m=0;m<4;m++){
     const shift=.222+.061*m,len=(.114+.06*r())*k;
     g.blade(u+shift*dx,y+h+.05*m*k,v+shift*dz,.061, len,a+1.571,
       .119*dx,.119*dz,m<2?light:tint(light,1.15),f+.02,CROWN,.36,f)
   }
 }
 return true
}
