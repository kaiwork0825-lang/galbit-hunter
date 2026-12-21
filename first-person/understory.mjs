import {lily} from './lake-flora.mjs';
import {palette,choose,tint,GRASS,SOIL} from './blocks.mjs';
import {height,track,bank,protectedSite,noise,cos,sin,tau,PI,snowy} from './land.mjs';

const moss=palette('47572c 5e6d33 6e7932 848640 909442');
const fronds=palette('6d8e42 7da045 8da741 a2b04a bdc64c');
const leafFall=[
 palette('d37529 e19129 b56b1b f1af36 f6bf45'),
 palette('90812d b59530 bea733 d8a037 ebca4d'),
 palette('99381c b3481c cc5b18 ed8b21 f59d38'),
 palette('5b512b 89602d 9a6c38 b8843d c4924a')
];
const marshLeaf=palette('457046 568348 729743 91ab49 a2ad4b');
const rush=palette('516c38 668437 859346 a1aa42 c5b751');
const caps=palette('973726 b84c22 c15c23 d88330');
const plumes=palette('ddae68 f2cf92 fae6be ffe2ac e0be88');

// Seed heads stand in loose, wind-swept stands of common reed. Split
// each plume into a stem, an arching spine and several fine sprays.
function reedBed(g,x,z,r){
 const tilt=.35+r()*.28;
 for(let i=0;i<7;i++){
  const a=2.4*i+r()*.35,u=x+cos(a)*i*.15,v=z+sin(a)*i*.15;
  const b=bank(u,v);
  if(b<-.7||b>1.28||track(u,v)<1.6||protectedSite(u,v))continue;
  const y=height(u,v)-.04,h=.63+r()*.65;
  const dx=h*(.03+cos(a)*.17),dz=h*.16*sin(a),wind=.067*h;
  g.stem?.(u+dx*.76,y+h+.123,v+dz*.76,1);
  g.blade(u,y,v,.032,h,a,dx,dz,0xaa883e,wind,GRASS,.62);
  for(const j of [-1,1]){
   const k=.27+.19*r(),d=a+j*.6;
   g.blade(u+k*dx,y+h*k,v+k*dz,.058,.24+r()*.2,d+PI/2,
     .32*cos(d),.32*sin(d),j<0?0xbca04a:0x8e893c,wind+.027,GRASS,.035,k*wind)
  }
  const angle=tilt+.27*cos(a),w=.17+.15*r(),tx=w*cos(angle),tz=w*sin(angle);
  const top=.23+r()*.16,base=y+h,col=choose(plumes,r()),end=wind+.066;
  g.blade(u+dx,base,v+dz,.046,top,angle+PI/2,tx,tz,col,end,GRASS,.2,wind);
  for(let j=0;j<5;j++){
   const f=j*.16,d=angle+1.97*j+.5;
   g.blade(u+dx+tx*f,base+top*f,v+dz+tz*f,.054,.12*(1-f)+.055,
     d+.5,.14*cos(angle)+.068*cos(d),.14*sin(angle)+.068*sin(d),
     tint(col,.95+.16*r()),end+.014*f,GRASS,.18,wind+(end-wind)*f)
  }
 }
}

// Twig and paired leaves for the outermost shoots of a low bush.
export function sprig(g,x,y,z,a,h,c,fruit){
 const dx=cos(a),dz=sin(a);
 if(h>.22&&fruit)g.stem?.(x+h*dx*.62,y+h,z+h*dz*.62,2,.42);
 g.blade(x,y,z,.028,h,a+PI*.5,h*dx,h*dz,0x70532c,.038,GRASS,.48);
 for(let j=0;j<3;j++){
  const t=.39+j*.29,d=h*t,s=j===2?0:j?1:-1;
  g.blade(x+dx*d,y+d,z+dz*d,h*.39,h*(.16+t*.16),a+PI*.5+s*.53,
    h*(.45*dx-.39*s*dz),h*(.45*dz+.39*s*dx),tint(c,.85+.33*t),.053,GRASS,.55,.038*t);
 }
 if(fruit){
  g.brick(x+h*dx,y+h*.81,z+h*dz,.068,.069,.066,0xb63e21,GRASS,true,.038);
  g.brick(x+h*dx+.04,y+h*.74,z+h*dz-.04,.054,.056,.06,0xe35c27,GRASS,true,.038);
 }
}

// Use the existing meadow batch and a separate random stream. Details vanish
// with their tile and never change the tree layout, paths or collision mask.
export function understory(g,plot,r,left,north,size){
 const pick=p=>choose(p,r());
 function fern(x,y,z,w){
  const angle=tau*r(),base=pick(fronds);
  for(let i=0;i<6;i++){
   const a=angle+i*2.4,dx=cos(a),dz=sin(a),side=a+PI*.5;
   const h=w*(.48+.46*r()),l=w*(.57+.58*r()),c=tint(base,.88+.29*r());
   // Jointed fronds with pairs of leaflets springing off the midrib.
   g.blade(x,y-.028,z,w*.17,h+.028,side,l*.65*dx,l*.65*dz,c,.016,GRASS,.75);
   g.blade(x+l*.65*dx,y+h,z+l*.65*dz,w*.27,-.13*w,side,l*.35*dx,l*.35*dz,tint(c,1.09),.029,GRASS,.15,.016);
   for(const t of [.52,.84])for(const s of [-1,1]){
    const d=t*l*.65,k=w*(.43-t*.19)*s;
    g.blade(x+d*dx,y+t*h-.01,z+d*dz,w*.25,w*.105,side+s*.86,
     w*.14*dx-dz*k,w*.14*dz+dx*k,tint(c,.94+.21*t),t*.016+.009,GRASS,.23,.016*t);
   }
  }
 }
 function fungi(x,z){
  const c=pick(caps);
  for(let i=0;i<3;i++){
   const a=i*2.4,d=i*.111,u=x+cos(a)*d,v=z+sin(a)*d,y=height(u,v);
   if(y<=.09)continue;
   const h=(.18+r()*.1)*(1-i*.23),w=h*(.81+r()*.26);
   g.cap(u,y+.008,v,w*1.2,w,0x56432a,SOIL);
   g.brick(u,y,v,w*.34,h*.78,w*.34,0xecd7a0);
   g.brick(u,y+h*.68,v,w,h*.27,w*.88,c,GRASS,true);
   g.brick(u,y+h*.93,v,w*.71,h*.16,w*.59,tint(c,1.26),GRASS);
   g.cap(u-w*.16,y+h*1.1,v+w*.12,w*.23,w*.18,0xffce80,GRASS);
  }
 }
 function drift(x,z,rad){
  for(let i=0;i<7;i++){
   const a=i*2.4,d=rad*(.91+r()*.87),u=x+d*cos(a),v=z+d*sin(a),y=height(u,v);
   if(y<=0)continue;
   const w=.34+.46*r();
   g.brick(u,y-.08,v,w,.13+.12*r(),w*.8,pick([0xa0b9cd,0xbad0dc,0xdcecf0]),SOIL)
  }
  // Small red berries on bare twigs survive the snow below the firs.
  if(r()>.26)return;
  const a=tau*r(),u=x+cos(a),v=z+sin(a),y=height(u,v);
  if(y<.09||track(u,v)<1.5||protectedSite(u,v))return;
  for(let i=0;i<5;i++){
   const angle=a+i*2.4,h=.24+.26*r(),dx=.26*cos(angle),dz=.26*sin(angle);
   g.blade(u,y-.034,v,.048,h+.034,angle+PI*.5,dx,dz,0x6a4636,.018,GRASS,.42);
   for(const side of [-1,1]){
    const tx=u+dx-dz*side*.34,tz=v+dz+dx*side*.34;
    g.blade(u+dx*.6,y+h*.6,v+dz*.6,.028,h*.4,angle,.4*dx-dz*side*.34,.4*dz+dx*side*.34,0x79432e,.018,GRASS,.4,.01);
    g.brick(tx,y+h-.025,tz,.071,.069,.071,side===1?0xd83721:0xa92318,GRASS,true,.018)
   }
  }
 }
 for(const {x,z,rad,wood,type,frost,hidden} of plot||[]){
  if(hidden)continue;
  if(frost){drift(x,z,rad);continue}
  const pine=wood===2,fallen=leafFall[pine?3:type],turn=r()*tau;
  // A broken apron of moss and dark humus follows the ground steps.
  for(let i=0;i<8;i++){
   const a=turn+i*2.4,d=rad*(1.57+r()*1.51),u=x+d*cos(a),v=z+d*sin(a);
   const y=height(u,v),w=.27+r()*.41;
   if(y<=0)continue;
   const c=pick(moss);
   const h=.117+r()*.086;
   if(i%2===0)g.brick(u,y-.096,v,w,h,w*.8,c,SOIL);
   else g.cap(u,y+.007,v,w,w*.8,c,SOIL);
   g.cap(u+.09,y+.005,v-.06,w*1.22,w*.94,tint(c,.82),SOIL);
   if(i%2===0)for(let j=0;j<4;j++){
    const b=tau*r();
    g.blade(u,y+.026,v,.055,.065+r()*.126,b,.14*cos(b+1.57),.14*sin(b+1.57),pick(fronds),.013,GRASS,.48);
   }
  }
  for(let i=0;i<(pine?12:23);i++){
   const a=tau*r(),d=.39+r()*2.12,u=x+d*cos(a),v=z+d*sin(a),y=height(u,v);
   if(y<=0)continue;
   const w=.108+r()*.15,c=pick(fallen);
   g.local(u,y+.011+.008*r(),v,a);
   g.cap(0,0,0,w,w*(pine?.35:.57),c,SOIL);
   if(!pine)g.cap(0,.002,0,w*.46,w*.85,tint(c,1.08),SOIL);
   g.reset();
  }
  for(let j=0;j<3;j++){
   const a=turn+j*2.4,d=rad+.52+r()*.67,u=x+d*cos(a),v=z+d*sin(a),y=height(u,v);
   if(y<.18||track(u,v)<1.65||protectedSite(u,v))continue;
   if(j===2){if(r()<(pine?.55:.37))fungi(u,v)}
   else if(!j||r()<(pine?.78:.37))fern(u,y,v,.41+.25*r());
  }
 }
 function pond(x,z){
  if(Districts.index(x*8,z*8)===4){lily(g,x,z,r);return}
  const angle=r()*tau;
  for(let i=0;i<7;i++){
   const a=angle+i*2.4,l=.146*i,u=x+cos(a)*l,v=z+sin(a)*l;
   if(bank(u,v)>-.27)continue;
   const w=(.27+r()*.15)*(1-i*.09),y=.019+.002*i,c=pick(marshLeaf);
   // A notch on the open side of each pad and scattered duckweed.
   g.local(u,y,v,a);
   g.cap(-w*.15,0,0,w*.64,w*.91,c,GRASS,-1);
   g.cap(w*.31,.001,-w*.18,w*.31,w*.26,c,GRASS,-1);
   g.cap(w*.31,.001,w*.18,w*.31,w*.26,c,GRASS,-1);
   g.cap(-w*.12,.002,0,w*.56,w*.084,tint(c,1.25),GRASS,-1);
   g.cap(w*.56,0,w*.55,w*.18,w*.18,tint(c,1.13),GRASS,-1);
   g.reset();
   if(i||r()>.46)continue;
   for(let j=0;j<8;j++){
    const a=j*2.4,l=j%2?.104:.064;
    g.blade(u,y,v,.058,.165-l,a+PI*.5,l*cos(a),l*sin(a),j%2?0xffefd0:0xffc6ae,-1,GRASS,.56,-1);
   }
   g.brick(u,y,v,.078,.087,.078,0xffc52e,GRASS,false,-1);
  }
 }
 // Favour loose colonies on one stretch of a bank and quiet gaps on the
 // next. Keep stone crossings, the station yard and both bridge ends open.
 for(let i=0;i<88;i++){
  const x=left+r()*size,z=north+r()*size,b=bank(x,z);
  if(b<-2.61||b>1.43||protectedSite(x,z)||track(x,z)<1.49)continue;
  if(snowy(Land.region(x*8,z*8),x,z))continue;
  const n=noise(x*.24+13,z*.24-8);
  if(n<.31)continue;
  if(b<-.32){if(n>.47&&r()<.72)pond(x,z);continue}
  for(let j=0;j<4;j++){
   const u=x+r()-.5,v=z+r()-.5,y=height(u,v),w=.18+r()*.28;
   if(y<-.11)continue;
   for(let k=0;k<8;k++){
    const a=k*2.4+j,l=w*(.24+r()*.61);
    g.blade(u,y-.055,v,.044+r()*.051,w*(.62+r()*.78),a+PI*.5,l*cos(a),l*sin(a),pick(rush),.041,GRASS,.12);
   }
   if(j||n<.56)continue;
   const h=w+.14;
   g.blade(u,y,v,.025,h,0,.052,0,0x799139,.045,GRASS,.81);
   for(let k=0;k<5;k++){
    const a=k*2.4;
    g.blade(u+.052,y+h-.025,v,.056,.073,a+PI*.5,.064*cos(a),.064*sin(a),k%2?0xf7c54c:0xffe991,.045,GRASS,.67,.045);
   }
  }
 }
 // Rosettes gather in the quieter spaces between trunks, below the sightline.
 if(plot?.length)for(let i=0;i<11;i++){
  const x=left+r()*size,z=north+r()*size;
  if(height(x,z)<.36||track(x,z)<1.94||protectedSite(x,z))continue;
  const region=Land.region(x*8,z*8);
  if(snowy(region,x,z))continue;
  const pine=region==='pine';
  if(noise(x*.34+2,z*.34)<(pine?.43:.61))continue;
  const angle=r()*tau,c=pine?0x86a13c:pick(fronds);
  for(let j=0;j<4;j++){
   const a=angle+j*2.4,u=x+j*.28*cos(a),v=z+j*.28*sin(a),y=height(u,v);
   if(y<.18||protectedSite(u,v))continue;
   if(!j&&pine){fern(u,y,v,.53);continue}
   for(let k=0;k<6;k++)sprig(g,u,y-.015,v,k*2.4+a,.12+.21*r(),tint(c,.83+r()*.35),false);
  }
 }
 // Place these last to preserve the random stream for existing plants.
 for(let i=0;i<90;i++){
  const x=left+size*r(),z=north+size*r(),b=bank(x,z);
  if(b<-.48||b>1||noise(x*.19,z*.19+71)<.46||track(x,z)<1.6)continue;
  if(!snowy(Land.region(x*8,z*8),x,z)&&!protectedSite(x,z))reedBed(g,x,z,r)
 }
}
