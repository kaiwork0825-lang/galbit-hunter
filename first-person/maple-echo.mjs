import {beast,poseBeast} from './reserve-fauna.mjs';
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
 // Use the same notched left ear, whiskers and missing toe the player
 // has been following. This is a close view of the last sighting only.
 const cat=beast('tiger','halfear'),prowl=poseBeast(cat);
 const skull=cat.getObjectByName('Skull'),ear=cat.getObjectByName('Ear1');
 const eyes=ctx.brush(root,'단풍 사이로 낮아지는 두 눈').finish();
 cat.scale.setScalar(.039);
 eyes.add(cat);eyes.visible=false;
 for(const a of [-1,1]){
   const iris=cat.getObjectByName('Eye'+a);
   const shine=ctx.brush(iris,'낙엽 사이로 비치는 눈빛');
   shine.box(.581*a,.12,1.302,.36,.89,.08,0xffb536,LAMP);
   shine.box(-.37*a,.363,1.33,.37,.331,.09,0xffefaa,LAMP);
   shine.finish()
 }
 const u=behind.x/8,v=behind.y/8,top=max(.049,bed(u,v));
 const toward=atan2(x-u,z-v);
 const side=cos(toward),depth=-sin(toward);
 const last={x:u,z:v,y:top+.894,yaw:toward,h:.416,radius:4.27,fov:41.8,bias:.353};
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
 // A strip of low hazel sits between the reader and the animal.
 // The outer shoots spring back in sequence after its flank goes by.
 const hazel=[];
 for(let i=0;i<22;i++){
    const d=(i-11)*.196+.069*r(),a=.896+.37*r();
    const px=u+d*side-a*depth,pz=v+d*depth+a*side;
    const py=max(.021,bed(px,pz)),k=max(.31,top-py+.771+.162*r()+.437*smooth(.077,.755,abs(d+.05)));
    const sprig=ctx.brush(root,'살짝 들리는 개암나무 가지',px,py,pz);
    const ochre=[0x985c1c,0x75421c,0xb96021,0x777127,0x8d6a1f,0x655126];
    const box=sprig.box;
    box(0,k*.395,0,.031,k*.79,.026,0x674426);
    for(let j=0;j<6;j++){
       const side=j%2?1:-1,tip=.389+j*.107;
       const reach=(.061+.029*r())*(1.22-.09*j);
       const green=ochre[Math.floor(r()*ochre.length)];
       box(side*reach,k*tip,0,reach*2.021,.097,.146,green,GRASS,.067);
       box(side*reach*1.447,k*tip+.055,0,reach*.987,.058,.096,green,GRASS,.081)
    }
    const stem=sprig.finish();
    stem.rotation.order='YXZ';
    stem.rotation.y=toward+.768*(r()-.5);
    const lean=.232*(r()-.5);
    stem.rotation.z=lean;stem.visible=false;
    hazel.push({stem,d,lean})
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
   for(const {stem,d,lean} of hazel){
     stem.visible=depart;
     if(!depart)continue;
     const start=.945-.402*d,dt=max(0,time-start);
     stem.rotation.z=lean+.034*sin(time*2.23+d*3.718)+(d<.49?.281:.039)*sin(dt*8.884)*Math.exp(-dt*2.644)
   }
   if(!depart)return;
   if(!eyes.visible)return;
   const tuck=smooth(.335,1.01,time),turn=smooth(.695,1.64,time);
   const gait=smooth(.82,1.598,time),distance=.292*turn+max(0,time-1.154)*2.649*gait;
   const lateral=.632-.12*tuck-distance,away=-.287+.096*tuck-.257*distance;
   const px=u+side*lateral-depth*away,pz=v+depth*lateral+side*away;
   const ground=max(.028,bed(px,pz));
   eyes.position.set(px,ground,pz);
   eyes.rotation.y=toward-.709-1.186*turn;
   prowl(4.88+time,.056*tuck+.911*gait,0,.674-.302*tuck,0,distance/1.48+.142,0,0,0,0,0,0,'stalk');
   skull.rotation.y+=.638*(1-smooth(.526,1.255,time));
   skull.rotation.x+=.13*tuck-.067;
   skull.position.y-=2.1*tuck;
   ear.rotation.z+=.408*sin(PI*smooth(.077,.524,time));
   eyes.updateMatrixWorld(true);
   if(time>.911&&!m.leaving){
     m.leaving=true;MarshAudio.play('reedGust',-.282)
   }
 }
}
