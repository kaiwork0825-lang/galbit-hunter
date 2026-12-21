import {group} from '../art/hunter/voxel.mjs';
import {Blocks,PINE,GRASS,WOOD} from './blocks.mjs';
import {earth,bed,impression} from './earth-signs.mjs';
import {sin,cos,abs,hypot,max,min,cell,wet,deck,smooth,PI} from './land.mjs';

function litter(b,x,z,yaw,r,sprig){
 if(wet(x,z)||deck(x,z))return;
 b.local(x,bed(x,z),z,yaw);
 if(sprig){
   b.brick(0,.006,0,.028,.021,.426,0x7d4926,WOOD,true);
   for(let j=-2;j<=2;j++)for(const side of [-1,1]){
     b.brick(side*(.061-.009*j),.014,j*.063,.114-.018*j,.018,.038,
      j%2?0x71752e:0x52592a,WOOD,true)
   }
 }else{
   const w=.064+r()*.071;
   b.brick(0,.007,0,w,.027,w*1.22,0x61391e,WOOD,true);
   b.brick(.006,.028,0,w*.736,.033,w*.76,0x965229,WOOD,true);
   b.brick(-.013,.056,0,w*.5,.024,w*.521,0xb8743b,WOOD,true)
 }
 b.reset()
}

export function packTrail(b,x,z,r){
 // One unclawed print leads west. Several canine paths split at the same
 // patch of broken needles. Keep one example of each on a single step.
 const X=cell(x),Z=cell(z);
 const points=[];
 function mark(u,v,a,kind,w,main=false){
   const px=X+u,pz=Z+v;
   if((wet(px,pz)||deck(px,pz))&&!main)return;
   points.push([px,pz,a,kind,w]);
   b.reset();
   const n=main?19:9;
   for(let i=0;i<n;i++){
     const angle=i*2.413,h=(.26+r()*.24)*w;
     const rad=w*(.395+r()*.367);
     earth(b,px+h*sin(angle),pz+h*cos(angle),rad*.87,rad,
      [0x745030,0x91603b,0x9e7348,0x84593a][i%4],.006+i*.00026)
   }
   if(main)earth(b,px,pz,.457,.471,0x996d42,.013)
 }
 mark(-.5,0,-PI/2,'moon',.428,true);
 mark(.5,-.5,.247,'wolf',.42,true);
 mark(.149,.664,-.466,'wolf',.343);
 mark(.972,.267,.347,'wolf',.318);
 const routes=[[-.88,-.42,-.678],[.64,-1.168,.314],[1.377,-.116,.952],[.412,1.254,2.836]];
 for(const [u,v,yaw] of routes){
   for(let j=0;j<3;j++){
     const stride=j*.762,side=j%2?-.134:.127;
     const px=u+sin(yaw)*stride+cos(yaw)*side;
     const pz=v-cos(yaw)*stride+sin(yaw)*side;
     mark(px,pz,yaw+.141*(r()-.5),'wolf',j%2?.34:.312)
   }
 }
 for(let i=0;i<63;i++){
   const a=i*2.413,l=.68+r()*2.376;
   const px=X+sin(a)*l,pz=Z+cos(a)*l;
   if(points.some(([u,v])=>(px-u)**2+(pz-v)**2<.217))continue;
   if(i%4===1)litter(b,px,pz,a*2,r,i%3===0);
   else if(!wet(px,pz)){
     b.local(px,bed(px,pz),pz,a+.754);
     b.brick(0,.006,0,.024,.019,.211+r()*.194,i%3?0xb68e46:0x9f6134,WOOD,true)
   }
 }
 for(const track of points)impression(b,...track,'moss');
 b.node.userData.trail=points;
 const ground=.5*(bed(X-.5,Z)+bed(X+.5,Z-.5));
 b.node.userData.inspect=[
   {x:X,y:ground+.02,z:Z-.09,yaw:.115,radius:1.111,h:1.811,fov:52},
   {x:X-.314,y:ground+.041,z:Z-.093,yaw:-.265,radius:.911,h:1.364,fov:46}
 ]
}

// Lichens creep over ledges. Run a few roots from the humus on the
// lip of the den down into the joints between the exposed stones.
function lip(b,x,z,r){
 const k=.78,back=z-1.49*k,Y=bed(x,back);
 const rock=(u,h,v,w,t,d,c,wind=0)=>
   b.brick(k*u,k*h,k*v,k*w,k*t,k*d,c,wind?GRASS:WOOD,true,wind);
 b.local(x,Y,back);
 for(let j=-11;j<12;j++){
   const u=j*.144,l=.091+r()*.311;
   const top=2.37-.121*(abs(j)>3)-.183*(abs(j)>8);
   if(abs(j)<9){
     rock(u,top-.13,.875,.25,.184,.201,0x616736);
     rock(u,top-.106-l,.974,.155,l,.118,j%4?0x657431:0x838b3f,.019)
   }
   if(j%4===0&&abs(j)<11){
     const n=5+Math.floor(r()*7);
     let t=u;
     for(let i=0;i<n;i++){
       const v=top-.19-i*.091;
       t+=.038*sin(i*1.47+j);
       rock(t,v,1.042,.068,.121,.058,0x65452a);
       if(i!==1&&i%3===0)rock(t-.053,v+.022,1.085,.176,.049,.088,i%2?0x8a924a:0x788236,.052)
     }
   }
 }
 for(const d of [-1,1])for(let j=0;j<5;j++){
   const u=d*(1.352-j*j*.041),v=j*.418;
   for(let i=0;i<6;i++){
     const a=u+(r()-.5)*1.064,w=.137+r()*.219;
     if(i<3){
       rock(a,v+.478,1.073,w,.056,.179,0x66673a);
       rock(a+.062*d,v+.492,1.089,w*.82,.044,.148,0x7c8947)
     }else rock(a,v+.222+r()*.22,1.071,w*.63,.031,.031,i%2?0xa89a75:0x725d52)
   }
 }
 b.reset();
 for(const d of [-1,1])for(let j=0;j<7;j++){
   const u=x+d*(1.464+r()*.811),v=z+r()*.657-.322;
   if(wet(u,v))continue;
   const h=bed(u,v);
   for(let i=0;i<8;i++){
     const a=i*2.4,extent=.23+.175*r();
     b.blade(u,h-.077,v,.112,.182+.337*r(),a+.73,
       sin(a)*extent,cos(a)*extent,i%3?0x708139:0x8c9b42,.087,GRASS,.248)
   }
 }
}

// A resinous broken pine at the mouth of the den. Low roots and loose
// chips meet each terrain step even when the den is high on a hillside.
export function scratchedPine(b,x,z,r,post,rest){
 lip(b,x,z,r);
 const X=x+1.328,Z=z+.392,Y=bed(X,Z);
 const bark=0x613d2c,scale=0x76462c;
 post(X-x,Z-z,.441,.397,3.82);
 for(let i=0;i<8;i++){
   const a=i*PI/4;
   for(let j=0;j<6;j++){
     const l=.339+.114*j,X1=X+sin(a)*l,Z1=Z+cos(a)*l;
     const w=.268-.031*j,h=(6-j)**1.35*.044;
     b.local(X1,bed(X1,Z1),Z1,a);
     b.brick(0,-.274,0,w,h+.283,.213,i%3?bark:scale,WOOD);
     if(i%2)b.brick(0,h,0,w*.92,.018,.185,0x687132,WOOD)
   }
 }
 b.local(X,Y,Z);
 b.brick(0,-.683,0,.717,4.197,.683,bark,PINE);
 b.brick(-.033,3.464,-.014,.639,.328,.598,0x6c442d,PINE);
 b.brick(.009,3.781,-.019,.539,.131,.511,0xcd975d,WOOD);
 for(let j=-2;j<=2;j++){
   const h=.052+r()*.38;
   b.brick(-.026+j*.132,3.867,.114*sin(j*3.6),.113,h,.227,j%2?0xab733f:0xdba161,WOOD,true)
 }
 for(let k=0;k<4;k++){
   b.local(X,Y,Z,k*PI/2);
   for(let i=-2;i<=2;i++)for(let j=0;j<6;j++){
     const h=.411+r()*.298,u=i*.174,v=.349-.06*abs(i);
     b.brick(u,j*.61+r()*.168-.097,v,.194,h,.142,j%2?0x6c4228:0x593426,PINE,true)
   }
   if(k===0)continue;
   for(let j=0;j<6;j++){
     b.brick(-.057,2.32+k*.237+j*.123,.319+.092*j,.223-.021*j,.179,.145,scale,WOOD,true);
     if(j===5)b.brick(-.048,2.479+k*.237+j*.123,.354+.092*j,.072,.129,.106,0xcd925b,WOOD,true)
   }
 }
 b.local(X,Y,Z);
 // The claws strip three furrows through rough outer bark, exposing
 // sapwood as high as the hunter can reach. Each tapers at both ends.
 for(let n=-1;n<=1;n++){
   const offset=n*.186,top=2.594-.115*abs(n);
   for(let j=0;j<=16;j++){
     const t=j/16,u=offset+.141-.264*t+.019*sin(t*6.3),h=top-t*(.73-.034*n);
     const w=.039+.059*sin(t*PI),v=.411-.112*abs(u);
     b.brick(u,h,v,w+.035,.079,.063,0x462819,WOOD,true);
     b.brick(u-.003,h+.013,v+.034,w,.061,.042,j%3?0xd18342:0xc47838,WOOD,true);
     b.brick(u-.012,h+.016,v+.053,w*.38,.059,.022,0xffda85,WOOD,true)
   }
   const u=offset-.121,h=top-.772+.031*n;
   b.brick(u,h+.04,.421,.058,.091,.056,0xe59431,WOOD,true);
   b.brick(u,h,.425,.039,.069,.041,0xd5831e,11,true);
   b.brick(u-.012,h,.449,.021,.027,.022,0xffdc80,11,true)
 }
 for(let i=0;i<49;i++){
   const a=(r()-.5)*3.44,l=.371+r()*.973;
   const u=X+l*sin(a),v=Z+l*cos(a);
   if(wet(u,v))continue;
   b.local(u,bed(u,v),v,a*3.341);
   const w=.04+.05*r();
   b.brick(0,0,0,w,.019+.041*r(),w*1.84,[0x8b4a26,0xb57843,0xca9352][i%3],WOOD,true);
   if(i%11===4)litter(b,u+.17,v,a,r,true)
 }
 b.reset();
 b.node.userData.inspect=[
   {x:rest.x-.137,y:bed(rest.x,rest.z)+.361,z:rest.z-.123,yaw:-.094,radius:3.224,h:1.253,fov:47},
   {x:X,y:Y+2.183,z:Z+.438,yaw:.168,radius:1.489,h:-.117,fov:44,
     cuts:[-1,0,1].map(n=>{
       const u=(2.594-.115*abs(n)-2.023)/(.73-.034*n);
       const dx=n*.186+.141-.264*u+.019*sin(6.3*u);
       return {x:X+dx,y:Y+2.023,z:Z+.464-.112*abs(dx)}
     })}
 ];
 b.node.userData.pine={x:X,y:Y,z:Z};
 return shavings(b,X,Y,Z,r)
}

function shavings(b,x,y,z,r){
 const flakes=Array.from({length:6},(_,i)=>{
   const node=group(b.node,'긁힌 솔껍질');
   const g=new Blocks(node,b.material,node.name,0);
   const w=.025+r()*.034;
   g.brick(0,-.041,0,w,.093,.019,i%2?0xbf753e:0x804026,WOOD,true);
   g.brick(-.011,-.036,.01,w*.67,.069,.013,0xe3b969,WOOD,true);
   g.flush();node.visible=false;
   const dx=(i%3-1)*.191,dy=1.89+r()*.642;
   const vx=(r()-.5)*.61,vz=.267+r()*.393;
   const floor=bed(x+dx+vx*.75,z+.458+vz*.75)+.024;
   return {node,dx,dy,vx,vz,floor}
 });
 let last=-2,begin=-20,close=false,landed=false;
 return (c,t)=>{
   const distance=hypot(c.hero.x/8-x,c.hero.y/8-z);
   if(t===last)return;
   const dt=t-last;last=t;
   if(distance>8)close=false;
   if(distance<4.82&&!close&&t>begin+14){
     close=true;begin=t;landed=false;
     if(dt>0&&dt<.3)MarshAudio.grove('peelBark',x,z,.92)
   }
   for(const [i,{node,dx,dy,vx,vz,floor}] of flakes.entries()){
     const u=t-begin-i*.097;
     node.visible=u>=0&&u<2.56&&distance<9;
     if(!node.visible)continue;
     const fall=min(Math.sqrt(max(0,y+dy-floor)/4.02),u);
     const X=x+dx+vx*fall,Z=z+.458+vz*fall;
     const H=max(bed(X,Z)+.023,y+dy-4.02*fall*fall);
     node.position.set(X,H,Z);
     node.rotation.set(fall===u?9.11*u:PI/2,5.42*fall+i,fall*1.2);
     node.scale.setScalar(smooth(2.56,1.714,u));
     if(fall<u&&!landed){
       landed=true;
       if(dt<.29)MarshAudio.grove('sift',X,Z,.308)
     }
   }
 }
}
