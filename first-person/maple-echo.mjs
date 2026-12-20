import {bed,impression} from './earth-signs.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {GRASS,LAMP,WOOD} from './blocks.mjs';
import {PI,sin,cos,atan2,abs,max,min,smooth} from './land.mjs';

// Match the exact tread crossed by the animal. Only the reading angle
// changes; the route, the age of the marks and the clue live in Moontrail.
export function crossingPrint(b,p,r){
 const x=p.x/8,z=p.y/8;
 const {stride,behind}=p;
 const yaw=atan2(stride.dx||0,-(stride.dy||-.01));
 const h=max(.024,bed(x,z));
 let y=h;
 for(const j of [-.224,.224])for(const k of [-.269,.269]){
   y=max(y,bed(x+j,z+k))
 }
 y=min(h+.166,y)+.026;
 const ctx=fieldBrush(b.material),root=b.node;
 const cut=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 b.local(x,y,z,-yaw);
 const leaf=[0xad4b21,0xc26920,0x8b3d20,0xe19c32,0x714921];
 for(let i=0;i<18;i++){
   const a=(i-8.5)*.064,w=.269+.223*sin(i*.183)+.053*r();
   cut(0,-.398,a,w*2,.399,.077,i%3?0x68432c:0x6f4b32);
   for(const side of [-1,1]){
     cut(w*side,-.092,a,.143,.098,.078,i%2?0x80532f:0x79522f);
     cut((w+.09)*side,-.107,a,.166,.078,.115,0x70472c)
   }
 }
 for(let i=0;i<62;i++){
   const a=i*2.399,d=.419+.259*r(),u=d*sin(a),v=.083+1.011*d*cos(a);
   const px=x+u,pz=z+v;
   const soil=max(.011,bed(px,pz),y-.021);
   b.local(px,soil,pz,r()*6.283);
   const ink=leaf[i%leaf.length];
   if(i%4){
     cut(0,-.008,0,.079,.027,.066,ink);
     cut(0,-.003,-.027,.032,.021,.093,ink);
     cut(0,.017,.013,.007,.006,.063,0x71371b)
   }else cut(0,-.046,0,.094,.063,.054,0x514037)
 }
 b.local(x,y,z,-yaw);
 // Same three bars and separated heel as the graphic in the 2D field guide.
 cut(-.027,.002,-.176,.332,.007,.328,0x4c2f21);
 cut(-.027,.002,-.318,.243,.008,.121,0x4c2f21);
 cut(-.027,.002,.196,.296,.009,.191,0x462c22);
 for(const dz of [-.264,-.166,-.077,.156,.231]){
   cut(-.027,.011,dz,.247,.006,.043,0x9d7543);
   cut(-.027,.016,dz,.021,.002,.044,0x583723)
 }
 b.reset();
 impression(b,x+.106*cos(yaw)-.1*sin(yaw),z+.106*sin(yaw)+.1*cos(yaw),yaw,'moon',.487,'red',y+.022);
 const twig=ctx.brush(root,'장화에 붙은 마른 잎');
 const palm=ctx.brush(root,'낙엽 쓸어내기',x,y,z).finish();
 palm.rotation.y=-yaw;
 const hand=glove(ctx,palm,1);
 for(let i=-3;i<=3;i++){
   const len=.144-.021*abs(i);
   twig.box(i*.021,0,.009*abs(i),.023,.012,len,i%2?0xbc5427:0xd87824)
 }
 twig.box(0,.011,.051,.007,.007,.145,0x6a321e);
 const chip=twig.finish();
 chip.rotation.y=-yaw+.76;
 const first={x,z,y:y+.019,yaw:-yaw,h:.928,radius:.697,fov:49.9,press:.763};
 const reveal={...first,h:.798,radius:.62,fov:47.1};
 // The shadow's actual departure along Moontrail's south-west vector.
 // Render the final glance locally so reading cannot age the pursuit.
 const glint=ctx.brush(root,'단풍 사이로 낮아지는 두 눈');
 for(const a of [-1,1]){
   glint.box(.094*a,0,0,.073,.041,.038,0xd68213,LAMP);
   glint.box(.094*a,.01,.011,.043,.033,.035,0xffea83,LAMP);
   glint.box(.094*a,.011,.029,.009,.032,.016,0x4a351a)
 }
 const eyes=glint.finish();
 const u=behind.x/8,v=behind.y/8,top=max(.049,bed(u,v));
 const toward=atan2(x-u,z-v);
 const side=cos(toward),depth=-sin(toward);
 const last={x:u,z:v,y:top+.894,yaw:toward,h:.326,radius:3.011,fov:39.9,bias:.353};
 for(let j=0;j<164;j++){
   const d=(r()-.51)*4.21,a=(r()-.798)*1.91;
   const px=u+d*side-a*depth,pz=v+d*depth+a*side;
   const py=max(.02,bed(px,pz)),stem=abs(d)<.74&&a>-.649?.223:.678;
   const k=stem*(.751+r()),ink=[0x4f4b21,0x676629,0x96641b,0x7c602a][j%4];
   for(let i=0;i<3;i++){
     const phi=r()*6.282;
     b.blade(px,py-.052,pz,.142,k+.063*r(),phi,.187*cos(phi),.224*sin(phi),ink,.126,GRASS,.447)
   }
   if(j%3===1){
     b.brick(px,py+.63*k,pz,.191,.139,.22,j%2?0x6e521a:0x60451f,GRASS,true,.093);
     b.brick(px+.037,py+.63*k+.103,pz,.12,.1,.115,j%3?0x984c17:0xc57a21,GRASS,true,.103)
   }
 }
 b.reset();
 root.userData.inspect=[first,reveal,last];
 root.userData.crossed={x:p.x,y:p.y,yaw};
 return c=>{
   const m=c.tale.modal;
   if(m?.node?.id!=='echo')return;
   const time=m.time;
   const move=m.asking?smooth(.492,1.033,time):1;
   const touch=m.asking?smooth(.084,.542,time)*(1-smooth(1.085,1.549,time)):0;
   const dx=.046+.473*move,dz=.091+.093*move;
   chip.position.set(x+cos(yaw)*dx-sin(yaw)*dz,y+.052+.067*sin(move*PI),z+sin(yaw)*dx+cos(yaw)*dz);
   chip.rotation.set(.489*sin(PI*move),-yaw+.76+2.587*move,-.12*sin(PI*move),'YXZ');
   hand(.061+dx,.105,dz+.121,touch,-.673-.181*move,1.114);
   if(m.asking&&time>.482&&!m.brushed){
     MarshAudio.play('oilWipe',-.22);m.brushed=true
   }
   const depart=m.solved&&m.at===1;
   eyes.visible=depart&&time<2.68;
   if(!depart)return;
   const out=smooth(.818,2.68,time);
   const crouch=smooth(.497,1.5,time);
   eyes.position.set(u-1.461*out,top+.878-.328*crouch+.029*sin(time*3.42),v+.905*out);
   eyes.rotation.y=toward;
   eyes.scale.setScalar((1-smooth(.246,1,out))*(.103+.897*smooth(.013,.083,abs(time-.735))));
   if(time>.911&&!m.leaving){
     m.leaving=true;MarshAudio.play('reedGust',-.282)
   }
 }
}
