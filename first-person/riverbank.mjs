import {BARK,CROWN,GRASS,palette,tint,choose} from './blocks.mjs';
import {height,bank,track,protectedSite,noise,sin,cos,tau,abs,mix} from './land.mjs';

const willowBark=palette('493529 5d4331 735138 806543 8d734f');
const silver=palette('324327 405331 576737 6c813a 849743 a8b64f b9c75a d4d677');
const shingle=palette('68594c 756557 83705c 9a866d b5a281 c6b493 cfc29f');
const rush=palette('425937 4c6e38 64833c 82a340 9db851 bbcd6a');
const iris=palette('51447d 7356a2 9270c2 bba3de');

// Forks reach towards open water. Each frond has a common root and a
// progressively freer tip so gusts pass down the hanging green curtains.
export function riverWillow(b,x,y,z,h,rad,r){
 const a=Math.atan2(bank(x,z-1)-bank(x,z+1),bank(x-1,z)-bank(x+1,z));
 const wide=h*.37,limbs=7;
 for(let i=0;i<limbs;i++){
   const q=i/(limbs-1),ang=a+i*2.4+r()*.39;
   const reach=(.71+.18*r()-.47*q)*wide,dx=cos(ang),dz=sin(ang);
   const u=x+dx*reach+cos(a)*.32,v=z+dz*reach+sin(a)*.32;
   const top=y+h*(.56+.33*q)+r()*.27;
   const base=y+h*(.28+.14*q);
   for(let j=0;j<7;j++){
     const k=(j+.35)/7,l=k*k,w=rad*(1.56-.95*k);
     const yy=mix(base,top,(2-k)*k);
     b.brick(mix(x,u,k),yy-.06,mix(z,v,k),w+abs(x-u)/7,.1+w*.54+(top-base)*.28*(1-k),
       w+abs(z-v)/7,choose(willowBark,.18+r()*.46+.2*l),BARK,true)
   }
   const w=wide*(.66+r()*.37),green=.11+q*.28+r()*.11;
   b.brick(u,top-.11,v,w,.36*h*.31,w*.83,choose(silver,green),CROWN,true,.018);
   b.brick(u,top+.13,v,w*.72,h*.121,w*.75,choose(silver,green+.34),CROWN,true,.02);
   for(let j=0;j<12;j++){
     const turn=tau*j/12,ex=cos(turn),ez=sin(turn),side=(.38+.19*r())*w;
     const cx=u+ex*side,cz=v+ez*side*.86,cy=top-.37+r()*.58;
     const span=.36+.35*r(),tone=green+.24*r();
     b.brick(cx,cy,cz,span,h*.072,span,choose(silver,tone),CROWN,true,.044);
     b.brick(cx,cy+.24,cz,span*.76,h*.062,span*.83,choose(silver,tone+.25),CROWN,true,.051);
     if(ex*dx+ez*dz<-.56)continue;
     const drop=Math.min(cy-y-1.26,h*(.16+.23*r()));
     for(let k=-1;k<=1;k++){
       const ox=cx+ez*k*.126,oz=cz-ex*k*.126,dy=drop*(.6+.4*r());
       const out=.09+r()*.25,drift=.15+r()*.16,rot=turn+1.57+k*.58;
       const shade=choose(silver,tone+r()*.24);
       b.blade(ox,cy+.13,oz,.18,-dy*.55,rot,ex*out,ez*out,shade,.102,CROWN,.94,.04);
       b.blade(ox+ex*out,cy+.13-dy*.55,oz+ez*out,.152,-dy*.58,rot+.08,.078,.04,
         tint(shade,1.13),drift,CROWN,.31,.102)
     }
   }
 }
}

// The broad, exposed bars of the lower river alternate with sedge and
// water iris. Work in the resident foliage tile with its own random stream.
export function lowerBank(g,x,z,b,r){
 if(b<-.62||b>1.53||track(x,z)<1.62)return false;
 if(noise(x*.24,z*.24)>.51){
   if(b<-.34)return false;
   for(let i=0;i<8;i++){
     const u=x+r()*.69-.34,v=z+r()*.69-.34,y=height(u,v);
     if(y<-.09||protectedSite(u,v))continue;
     const w=.077+.235*r()**2,t=.03+.24*w;
     const c=choose(shingle,.12+.74*r());
     g.brick(u,y-.045,v,w,t+.038,w*.81,c,BARK);
     if(w>.168)g.brick(u+.03*w,y+t-.009,v,w*.72,t*.32,w*.56,tint(c,1.12),BARK)
   }
   return true
 }
 const y=height(x,z),bloom=b>-.33&&b<.73&&r()<.29;
 for(let j=0;j<9;j++){
   const a=j*2.4,w=.14+.28*r(),h=.2+.5*r(),u=x+.13*cos(a),v=z+.13*sin(a);
   if(h>.532)g.stem?.(u+.53*w*cos(a),y+h-.081,v+.53*w*sin(a),1);
   g.blade(u,y-.084,v,.069,h,a+.67,w*cos(a),w*sin(a),choose(rush,.18+r()*.79),.083,GRASS,.13)
 }
 if(bloom)for(let j=0;j<3;j++){
   const u=x+r()*.27-.13,v=z+r()*.21-.11,h=.51+.28*r();
   g.blade(u,y-.04,v,.036,h+.06,j,.065,0,0x708332,.095,GRASS,.71);
   const col=choose(iris,.07+r()*.56);
   g.brick(u+.06,y+h,v,.084,.11,.086,col,CROWN,true,.095);
   for(let k=0;k<3;k++){
     const a=2.094*k+j;
     g.brick(u+.06+.069*cos(a),y+h-.006,v+.069*sin(a),.075,.064,.084,tint(col,1.23),CROWN,true,.095)
   }
   g.brick(u+.06,y+h+.084,v,.041,.04,.045,0xffdf75,CROWN,true,.095)
 }
 return true
}
