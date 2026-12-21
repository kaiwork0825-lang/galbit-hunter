import {BARK,CROWN,GRASS,choose,palette,tint} from './blocks.mjs';
import {abs,bank,cos,hash,height,max,min,noise,protectedSite,sin,tau,track} from './land.mjs';

const leaf=palette('1e3630 234035 2e4f39 385a3d 45683e 597644 748b4b 9fa758 b7b65b');
const alder=palette('253530 263c38 294842 385d49 48714e 5f8653 749953 989f56 abb55d');
const moss=palette('485b3b 596740 677742 7c8a4d 96a454');
const streamers=palette('486251 53735d 6a8465 829468 939977');
const iris=palette('7668ad 917bc9 a496db c8b3ee');
export const peat=palette('2f4238 354f3f 415741 526040 636d45 757e49 828a4f 8d945c 99a060');
export const fenGrass=palette('2f4835 355939 456c3b 5b803d 728b4a 85974d 92a357 a4ae57 bcc263');
export const silt=palette('373433 423b33 4a4636 514e42 5a5948 62674b 73785b 878666 979677');
export const darkWood=palette('292927 302c28 3b352d 453932 534337 65503d 745941 82634d');
export const isAlder=t=>t.type===3||t.wood===0||hash(t.x*8+91,t.z*8)<.53;

// Buttresses flare into the mud at the trunk. Roots on a slope step
// down to the local waterline, leaving the source footpaths clear.
function roots(g,tree,r,turn,wet){
 const {x,y,z,rad}=tree;
 for(let i=0;i<5;i++){
   const a=turn+i*tau/5+.27*r(),dx=cos(a),dz=sin(a),w=rad*(1.16+.58*r());
   const reach=wet?.78+.739*r():.51+.45*r();
   const start=y+rad*(2.07+2.79*r());
   let prev=start;
   for(let j=0;j<5;j++){
     const t=(j+1)/5,px=x+dx*reach*t,pz=z+dz*reach*t;
     if(track(px,pz)<1.12||protectedSite(px,pz))break;
     const soil=max(-.08,height(px,pz));
     const top=max(soil+.031,soil+(start-soil)*(1-t)**1.87);
     const d=w*(1-.57*t),width=abs(dx)*reach*.2+d,depth=abs(dz)*reach*.2+d;
     const peak=j===0?prev:top+.28*abs(prev-top);
     g.brick(px,soil-.22,pz,width,peak-soil+.22,depth,choose(darkWood,.17+.39*r()),BARK);
     if(j>0&&r()<.71)g.brick(px-.032,peak-.014,pz,width*.89,.065,depth*.85,choose(moss,.19+r()*.58),BARK);
     prev=top
   }
 }
}
export function swampCrown(g,x,y,z,h,rad,r,tree){
 const wet=tree.type===3,turn=r()*tau,colors=wet?alder:leaf;
 roots(g,tree,r,turn,wet);
 const width=wet?.276:.219;
 for(let i=0;i<8;i++){
   const u=i/7,theta=turn+i*2.4+.19*r();
   const reach=h*width*(.84+.33*r())*(1-.86*u);
   const dx=reach*cos(theta),dz=reach*sin(theta);
   const top=(.493+.38*u+.054*r())*h,start=(.274+.411*u)*h;
   let X=x,Y=y+start,Z=z;
   for(let j=1;j<=5;j++){
     const t=j*.2,rise=(top-start)*(1-(1-t)**1.463);
     const a=x+dx*t,b=y+start+rise,c=z+dz*t,d=rad*(1.27-.679*t);
     g.brick((X+a)*.5,Y-d*.27,(Z+c)*.5,abs(a-X)+d,b-Y+d*.56,abs(c-Z)+d,choose(darkWood,.23+.45*r()),BARK,true);
     X=a;Y=b;Z=c
   }
   const k=.069+.315*u+.119*r(),size=h*(wet?.154:.176)*(1-u*.22);
   g.brick(X,Y,Z,1.995*size,.402*size,1.66*size,choose(colors,k),CROWN,true,.023);
   g.brick(X,Y+.32*size,Z,1.626*size,.315*size,1.38*size,choose(colors,k+.231),CROWN,true,.033);
   g.brick(X+.12*size,Y+.61*size,Z,.965*size,.25*size,1.106*size,choose(colors,k+.407),CROWN,true,.042);
   for(let j=0;j<6;j++){
     const a=j*tau/6+r()*.24,m=r(),t=Y+size*(.431*m-.164);
     const p=X+size*.892*cos(a),q=Z+size*.772*sin(a),d=size*(.39+.462*r());
     const hue=choose(colors,k+.397*m);
     g.brick(p,t,q,d,.337*size,d*.91,hue,CROWN,true,.044);
     if(j%2===0)g.brick(p+.037,t+.31*size,q,d*.713,.213*size,d*.81,choose(colors,k+.286+.285*m),CROWN,true,.041);
     if(r()>(wet?.71:.24))continue;
     const length=min(t-y-1.79,(wet?.712:.34)+r()*(wet?1.61:1.12));
     if(length<.227)continue;
     const clump=wet?3:2;
     for(let s=0;s<clump;s++){
       const v=(s-.5*clump)*.139,droop=length*(.56+.44*r());
       const col=choose(streamers,.25*m+.58*r());
       // Partial-height broad ribbons and narrower tips move together.
       const u=p+v*sin(a),w=q-v*cos(a),bend=.16+.083*sin(a);
       g.blade(u,t+.108,w,.187,-droop*.64,a+1.57,bend,.027,col,.086,CROWN,.84,.041);
       g.blade(u+bend,t+.108-droop*.64,w+.027,.156,-droop*.36,a+1.57,.061,.067,tint(col,1.08),.167,CROWN,.33,.086)
     }
   }
 }
}

// Floating duckweed spreads along sheltered edges, with gaps between
// mats so fish, movement and tracks are still readable under a scope.
export function fenMargin(g,x,z,b,r){
 if(b< -2.2||b>1.73||track(x,z)<1.68)return false;
 const cover=noise(x*.39+.77,z*.39);
 if(b<-.147&&cover>.439&&r()<.84){
   const n=b< -1.55?6:12;
   for(let i=0;i<n;i++){
     const t=r()*tau,d=.39*r(),p=x+d*cos(t),q=z+.75*d*sin(t),w=.063+.153*r();
     if(bank(p,q)>-.08)continue;
     const c=choose(fenGrass,.26+.68*r());
     g.cap(p,.017+i*.0007,q,w,w*.724,c);
     if(i%3===0)g.cap(p+w*.29,.021+i*.0007,q+w*.17,.76*w,.69*w,tint(c,1.16))
   }
   return true
 }
 if(b<-.52||r()>.51)return false;
 const base=height(x,z);
 if(b<.68&&r()<.31){
   const w=.079+.086*r(),n=r()<.33?3:2;
   for(let j=0;j<n;j++){
     const u=x+(r()-.5)*.37,v=z+(r()-.5)*.37,k=max(-.08,height(u,v));
     const h=.117+r()*.33,d=w*(.66+.44*r());
     g.brick(u,k-.136,v,d*1.66,h*.51+.122,d*1.55,0x3a3329,BARK);
     g.brick(u,k+h*.31,v,d,h*.54,d,0x574636,BARK);
     g.brick(u,k+h*.78,v,d*.76,h*.234,d*.69,0x735a3f,BARK)
   }
   return true
 }
 // Rosettes of arrowhead leaves and violet flower spikes.
 const w=.27+.37*r();
 for(let j=0;j<9;j++){
   const a=j*2.38,d=w*(.25+.59*r()),t=(.37+.72*r())*w;
   const p=x+cos(a)*d,q=z+sin(a)*d,h=max(-.08,base),col=choose(fenGrass,.22+.56*r());
   if(t>.39)g.stem?.(p,h+1.3*t,q,1);
   g.blade(x,h-.093,z,.048,t+.094,a+1.57,p-x,q-z,col,.04,GRASS,.68);
   g.blade(p-.057*cos(a),h+t-.048,q-.057*sin(a),.185,t*.44,a+1.57,.18*cos(a),.18*sin(a),col,.082,GRASS,.183,.04)
 }
 if(r()>.43&&base>.044)return true;
 for(let i=0;i<3;i++){
   const a=r()*tau,u=x+.17*cos(a),v=z+.17*sin(a),soil=max(-.12,height(u,v)),h=(.61+.83*r())*w;
   g.blade(u,soil-.08,v,.026,h+.1,a,.04,.02,0x5d772f,.049,GRASS,.69);
   for(let j=0;j<4;j++){
     const d=.112-.016*j;
     g.brick(u+.04+.017*sin(j*3),soil+h+.059*j,v+.02,d,.064,d,iris[j],CROWN,true,.049+.004*j)
   }
 }
 return true
}
