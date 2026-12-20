import {BARK,CROWN,GRASS,choose,palette} from './blocks.mjs';
import {abs,bank,cos,hash,height,hypot,max,protectedSite,rng,sin,tau,track} from './land.mjs';

// Each tree changes colour from the exposed tips inward. Keep the shaded
// mass of each tier intact so it stays readable through a moving scope.
const garnet=palette('4a2823 682322 89231b aa2c17 ce3518 df4c1a ef661d fb8025 ff9f38');
const amber=palette('4a2923 662f1b 8b3c18 9f511c ba6722 d47e21 e39724 feb336 ffce4f');
const wine=palette('412227 59212a 73212c 902020 ad281f c9331c dd461b f26423 ff7f2b');
const wood=palette('41241d 553020 603824 72452b');
const floorColors=palette('813c21 984020 b74f1d ca651f e37529 e8a32e');
const shade=(x,z)=>hash(x*8+31,z*8);
const tones=k=>k<.22?amber:k>.68?wine:garnet;
export function mapleTop(g,x,y,z,h,rad,r,tree){
 const colors=tones(shade(tree.x,tree.z)),turn=r()*tau;
 const pace=2.39+r()*.18;
 const shoots=tree.shoots=[];
 for(let n=0;n<8;n++){
   const k=n/7,theta=turn+n*pace,d=h*(.198+.084*r())*(1-.94*k);
   const dx=cos(theta)*d,dz=sin(theta)*d,top=h*(.467+.415*k+.024*r());
   const base=h*(.302+.356*k),size=h*(.199-.061*k)*(.91+.2*r());
   // Low branches spread in broad steps before bending upwards.
   let u=0,v=0,b=base;
   for(let j=1;j<=5;j++){
     const f=j*.2,X=dx*f,Z=dz*f,Y=base+(top-base)*(.65*f+.35*f*f);
     const w=rad*(1.43-.88*f)*(.98-.3*k);
     g.brick(x+(u+X)*.5,y+b-w*.18,z+(v+Z)*.5,w+abs(X-u),Y-b+w*.58,w+abs(Z-v),choose(wood,r()),BARK,true);
     u=X;v=Z;b=Y
   }
   const X=x+dx,Y=y+top,Z=z+dz;
   const pigment=.05+.32*k+r()*.124;
   g.brick(X,Y,Z,size*1.69,size*.32,size*1.45,choose(colors,pigment),CROWN,true,.029);
   g.brick(X,Y+size*.239,Z,size*1.37,size*.284,size*1.29,choose(colors,pigment+.25),CROWN,true,.036);
   g.brick(X+size*.071,Y+size*.476,Z,size*.91,size*.193,size*.89,choose(colors,pigment+.47),CROWN,true,.039);
   for(let j=0;j<6;j++){
     const a=j*tau/6+r()*.32,ca=cos(a),sa=sin(a);
     const l=r(),w=size*(.36+.4*r()),p=X+size*ca*(.77-.15*l),q=Z+size*sa*(.71-.163*l);
     const t=Y+size*(.41*l-.158);
     g.brick(p,t,q,w,size*(.203+.105*r()),w*.88,choose(colors,pigment+.32*l),CROWN,true,.041);
     g.brick(p+w*.084*ca,t+size*.19,q+w*.12*sa,w*.71,size*(.113+.058*r()),w*.73,choose(colors,pigment+.236+l*.341),CROWN,true,.053);
     if(j===2||j===5)shoots.push({x:p,y:t+.07,z:q,c:choose(colors,pigment+.29+.28*l)});
     if(j%2===0)g.blade(p+.32*w*ca,t+.074,q+.31*w*sa,.356*w,-size*(.14+.124*r()),a+1.57,.091*ca,.109*sa,choose(colors,pigment+l*.35),.103,CROWN,.57,.039)
   }
 }
}

export function mapleLitter(g,tree,cover){
 const {x,z}=tree,seed=shade(x,z),r=rng(1+Math.floor(seed*0x7fffffff)),turn=r()*tau;
 // Low mounds of old leaves collect behind roots, in small clumps.
 for(let i=0;i<6;i++){
   const a=turn+2.39*i,d=.65+r()*1.72,dx=x+d*cos(a),dz=z+d*sin(a);
   if(track(dx,dz)<1.19||bank(dx,dz)<.63||protectedSite(dx,dz))continue;
   for(let j=0;j<6;j++){
     const k=r()*tau,l=.46*r(),u=dx+cos(k)*l,v=dz+sin(k)*l;
     const y=height(u,v),w=.093+.148*r(),h=.009+.011*r()+.01*j;
     if(y<.08)continue;
     g.local(u,y,v,k);
     g.cap(0,h*.27,0,w,w*.64,choose(floorColors,.23+r()*.73));
     if(j%2===0)g.cap(.007,h*.27+.001,-.012,w*.59,w*.92,choose(floorColors,.27+.71*r()));
     g.reset()
   }
 }
 if(seed<.57)return;
 const u=x+1.79*cos(turn),v=z+1.79*sin(turn),y=height(u,v);
 if(track(u,v)<2.09||y<.17||protectedSite(u,v)||cover.some(b=>hypot(u-b.x,v-b.z)<max(b.w,b.d)+.35))return;
 const h=.52+.62*r(),colors=tones(seed);
 g.brick(u,y-.12,v,.066,h,.067,0x66392b,BARK);
 for(let j=0;j<7;j++){
   const k=j/7,a=turn+2.392*j,dx=h*cos(a)*(.38-.27*k),dz=h*sin(a)*(.38-.27*k);
   const top=y+h*(.432+.509*k),size=h*(.35-.133*k);
   g.brick(u+dx*.48,top-.063,v+dz*.48,.044+abs(dx),.048,.044+abs(dz),0x5a3421,BARK,true);
   g.brick(u+dx,top-.055,v+dz,size,.096,size*.83,choose(colors,.27+.48*k),CROWN,true,.035);
   g.brick(u+dx-.025,top+.016,v+dz,size*.66,.064,size*.61,choose(colors,.52+.47*k),CROWN,true,.039);
   for(let n=-1;n<=1;n++){
     const b=a+n*.97;
     g.blade(u+dx+.094*cos(b),top+.012,v+dz+.094*sin(b),.107,-.089,b+1.57,.086*cos(b),.086*sin(b),choose(colors,.31+.59*r()),.061,GRASS,.46,.034)
   }
 }
 cover.push({x:u,z:v,w:.42*h,d:.42*h,top:y+h})
}
