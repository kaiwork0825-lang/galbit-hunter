import {rng,abs,max,cos,sin} from './land.mjs';
import {tint} from './blocks.mjs';

// A low pass between the ridges. Stagger the firs on both sides of
// the view so both small birds read against the snow beyond the tray.
export function winterGrove({stage,brush}){
 const r=rng(6357),f=brush(stage,'산막 아래 골짜기 · 깊이 쌓인 눈');
 const block=(x,y,z,w,h,d,c)=>f.box(x,y,z,w,h,d,c,16);
 f.box(0,-23,-28,67,49,.6,0xbfd7eb,17);
 for(let j=0;j<3;j++){
   const z=-24+4.4*j;
   for(let i=-31;i<=31;i++){
     const x=i*.512-2;
     const dip=x+4-j*1.26;
     const y=1.257-j*.841+1.345*cos(x*.431-j)+.618*cos(x*1.24+j)-2.167*cos(.265*dip)+.38*r();
     block(x,-17,z,.54,y+17+r()*.15,.68,[0x93a9c8,0x647e9e,0x4f6d83][j]);
     if(j===0||j===1&&r()>.37)block(x,y,z+.017,.551,.356+.113*r(),.754,0xd4e2ef)
   }
 }
 // Beyond the clearing the shadows merge into a cool haze.
 for(let i=0;i<59;i++){
   const x=-10+17.6*r(),z=-9-5.65*r(),rise=abs(x+2.36)*.329;
   const base=-4.06+.421*r()+rise,h=1.226+2.409*r(),w=.234+.379*r();
   block(x,base,z,w*.36,h,w*.3,0x28505a);
   for(let j=0;j<4;j++){
      const a=1-j*.22,top=base+h*(.166+.218*j);
      block(x,top,z,1.964*w*a,h*.214,w*a,tint(j%2?0x184559:0x315161,.738+r()*.526));
      if(r()>.43)block(x+.031,top+h*.166,z+.061,1.648*w*a,h*.067,w*a,0x8daebf)
   }
 }
 block(-1.65,-6.2,-7.3,28,5.158,10,0xacc8dc);
 for(let i=0;i<74;i++){
   const x=-6+r()*10,z=-3.351-r()*5.5,h=.782+.394*sin(1.36*x+.858*z)+.234*r();
   block(x,-1.93,z,.916,.704+h,1.318,tint(0xd9ebf5,.87+r()*.16))
 }
 function fir(x,z,y,h,w){
   const bend=.099*(r()-.5),bark=0x463d36;
   block(x,y,z,.112,h,.118,bark);
   for(let i=0;i<10;i++){
     const pct=.072*i+.212,u=y+pct*h,v=w*(1.134-pct),t=x+bend*pct;
     block(t,u,z,v*.879,.102*h,v*.731,0x1f494c);
     for(let s=-1;s<=1;s++){
       const a=.741+.533*r(),dz=.362*r()-.046;
       const cx=t+s*v*.539*a,cy=u-h*(r()*.076+.062*abs(s)),cz=z+v*(dz+(s?0:.41));
       const size=v*(.567+.37*r()),b=.048*h*(1.08+.585*r()),color=tint(0x235453,.722+.393*r());
       block(cx,cy,cz,size,b,v*.746,color);
       block(cx+.48*s*size,cy-b*.386,cz+.127*v,.477*size,.961*b,.597*v,tint(color,.934));
       if(r()>.179){
         block(cx,cy+.756*b,cz+.035*v,size*.969,b*.536,v*.714,0xc8dfea);
         block(cx+.316*s*size,cy+.684*b,cz+.301*v,.485*size,.425*b,.398*v,0xd5e6ed);
         if(r()>.549)block(cx-.084*size,cy+1.137*b,cz+.098*v,.588*size,b*.361,v*.431,0xfcf7e7)
       }
     }
   }
   block(x+bend,y+.912*h,z,.118,.137*h,.12,0x345454)
 }
 for(const spec of [[-5.9,-9.43,-1.21,5.7,1.287],[.316,-9.02,-1.224,3.085,.957],
 [2.859,-8.576,-1.782,6.612,1.421],[-4.027,-7.198,-1.028,2.703,.781],
 [-4.285,-5.398,-.96,4.242,1.066],[.343,-4.94,-.522,4.677,.953],
 [1.272,-6.277,-.431,3.051,.769],[-6.954,-6.212,-.648,4.646,1.427],
 [4.677,-7.331,-.712,5.213,1.113]])fir(...spec);
 for(const [x,z,w,b] of [[-2.882,-4.666,.122,-.031],[-2.677,-4.82,.053,.028],[-.565,-4.794,.094,.051]]){
   for(let j=0;j<34;j++){
     const u=x+b*j*.14,y=-.643+j*.144;
     block(u,y,z,w,.148,w,tint(0xd3cabe,.925+.128*r()));
     block(u-w*.381,y,z+.03*w,.264*w,.146,w,0xeee4c9);
     if(r()>.234)block(u+w*(r()-.5)*.71,y+.092*r(),z+.509*w,w*(.19+r()*.526),.012+r()*.023,.009,0x574a49)
   }
 }
 f.finish();
 // Bare wood and clusters of last autumn's fruit bend together in gusts.
 const branch=brush(stage,'겨울 마가목 · 바람에 흔들리는 열매',-.938,1.679,-3.024);
 const twig=(x,y,z,w,h,d,c)=>branch.box(x,y,z,w,h,d,c,16);
 for(let i=0;i<28;i++){
    const u=i/27,x=-.651*u,y=-.327*u-.078*sin(3.08*u),z=-u*.094,h=.031-.023*u;
    twig(x,y,z,.032,h,h,0x614238);
    if(i<16&&i%5!==3)twig(x-.006,y+h*.872,z,.036,.009+r()*.013,h*1.118,0xe8f4f7);
    if([8,14,20,26].includes(i)){
      const s=i===20?1:-1;
      for(let j=0;j<8;j++)
       twig(x-.009*j,y+s*.011*j,z,.016,.014,.006,0x68402b);
      if(s===1)continue;
      for(let k=-1;k<=1;k++){
         twig(x-.067+k*.014,y-.103,z,.007,.034,.008,0x774132);
         twig(x-.064+k*.021,y-.117,z,.009,.023,.008,0x884026)
      }
      for(let j=0;j<16;j++){
         const dx=.031*cos(2.423*j)*r(),dy=.032*r(),dz=.021*sin(4.16*j);
         const b=.014+.009*r(),bx=x-.071+dx,by=y-.102-dy;
         twig(bx,by,z+dz,b,b,b,j%3?0xc23821:0xff6b25);
         if(j%3===0)twig(bx-.002,by+.016,z+dz+.004,b*.84,.006,b*.745,0xffe6cf)
      }
    }
 }
 const fruit=branch.finish();
 return t=>{
    fruit.rotation.z=.018*sin(t*1.67)+.0072*sin(4.1*t+.323)+.031*max(0,sin(.64*t+1.3))**5;
    fruit.rotation.y=.041*sin(.812*t+1.65)+.013*cos(2.22*t)
 }
}
