import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';
import {sin,cos,abs,max,min,smooth,height,lodgeSeat,treesNear} from './land.mjs';
import {impression,earth} from './earth-signs.mjs';

// The last stride is a turn back toward the viewer. Use the actual snow
// terraces so the three toes remain legible even on a sloping seed.
export function snowTrack(b,x,z,r){
 const path=[
   [-2.01,1.29,.25],[-2.064,.153,.33],[-1.25,-.663,.901],
   [-.62,-1.232,1.33],[.106,-.985,2.025],[.504,-.497,2.677],
   [.51,.072,3.292],[.069,.257,3.56]
 ];
 let best=-Infinity,a,route;
 for(const angle of [0,.56,-.56,1.178,-1.178,1.964,-1.964,2.653,-2.653,3.14]){
   const dx=cos(angle),dz=sin(angle);
   let score=0;
   const steps=path.map(([u,v,turn],i)=>{
     const px=x+u*dx-v*dz,pz=z+v*dx+u*dz,y=height(px,pz);
     score-=y<.093?8:0;
     for(const j of [-.18,.18])for(const k of [-.18,.18])
       score-=abs(y-height(px+j,pz+k))*(i>4?2:.8);
     return {x:px,z:pz,y,yaw:turn+angle,right:!!(i%2)}
   });
   const y=steps.at(-1).y;
   score-=max(0,height(x-dz*1.65,z+dx*1.65)-y)*2;
   score-=abs(angle)*.05;
   if(score>best){a=angle;route=steps;best=score}
 }
 b.reset();
 for(const [i,p] of route.entries()){
   const {x,z,yaw,right}=p,side=.317+(i>=5?.052:0);
   const paint=right?'moon':'tiger';
   for(let j=0;j<15;j++){
     const angle=j*.406+.06*r(),q=side*(.548+r()*.19);
     const u=x+sin(angle)*q,v=z+cos(angle)*q;
     const w=.047+r()*.061,d=.027+.05*r();
     earth(b,u,v,w,d,j%2?0xd8e1e3:0xc6d3da,.003);
     earth(b,u+.014,v-.014,w*.82,d*.74,0xfff8e8,.005)
   }
   impression(b,x,z,yaw,paint,side,'snow')
 }
 const dx=cos(a),dz=sin(a);
 for(let i=0;i<6;i++){
   const u=1.33+r()*.61,v=r()*1.64-.57;
   const px=x+dx*u-dz*v,pz=z+dz*u+dx*v,y=height(px,pz);
   if(y<.08)continue;
   b.local(px,y,pz,r()*6);
   for(let j=0;j<4;j++){
     const d=.028+r()*.086,h=.08+r()*.239;
     b.brick(d,0,0,.018,h,.016,j%2?0x937149:0xa28955,WOOD,true,.033);
     if(j%2===0)b.brick(d,h*.752,0,.051,.069,.05,0x9b4733,WOOD,true,.034)
   }
   b.reset()
 }
 const p=route[6];
 b.node.userData.trackway=route;
 b.node.userData.inspect=[{
    x:p.x-.39*dx+.44*dz,z:p.z-.44*dx-.39*dz,y:p.y+.012,yaw:-a+.186,radius:1.74,h:1.74,fov:48
 }];
 let next=0,phase=-1;
 return (s,t)=>{
   if(s.tale.current.id!=='drift'||!s.tale.guided)return;
   const d=(s.hero.x/8-x)**2+(s.hero.y/8-z)**2;
   const reading=s.tale.modal?.node?.id==='drift';
   if(phase===-1&&d<9.8**2&&!(s.tale.modal&&!reading)){phase=0;next=t+.197}
   if(phase<0||phase>2||t<next)return;
   if(d>14**2||reading&&s.tale.modal.at){phase=3;return}
   // Heavy tracks come to an uneven stop beside the player's trail.
   MarshAudio.play('snowProwl',[-.63,-.39,.211][phase],phase===2);
   next=t+[.672,.976,0][phase++]
 }
}

// Cue the real house only when the text first mentions seeing its roof.
// This changes the view, not the hero, simulation or tracking position.
export function winterView(p){
 const {x,y,z}=lodgeSeat(p);
 const trees=[];treesNear(x,z-3.85,23,trees);
 let best=-Infinity,look;
 // Test the centre and the eaves, not just trunk intersections. At the
 // height of the roof a fir can project a long way past its trunk.
 for(const radius of [16.4,13.6,11.5,9.81,8.25])for(const yaw of [-.571,.541,-.388,.361,-.744,.773,-.153,.161,0,-.921,.924]){
   const c=cos(yaw),s=sin(yaw);
   let cost=abs(abs(yaw)-.526)+.145*abs(16.4-radius);
   for(const tree of trees){
     if(abs(tree.x-x)<5.6&&abs(tree.z-z+2.8)<5.75)continue;
     const dx=tree.x-x,dz=tree.z-z+3.85;
     const u=abs(c*dx-s*dz),d=s*dx+c*dz;
     if(d<2.6||d>radius+tree.h*.32)continue;
     const r=tree.y+tree.h<y+1.31?tree.r:tree.h*.268;
     const room=u-r-max(.19,3.89*(1-d/radius));
     cost+=10*max(0,-room)**2
   }
   if(-cost>best){
     best=-cost;
     look={x,y:y+2.94,z:z-3.85,yaw,radius,h:.91,bias:.322,fov:Math.atan(6.673/radius)*114.592}
   }
 }
 return look
}

export function lodgeSmoke(b,p,r){
 const {x,y,z}=lodgeSeat(p);
 b.local(x,y,z-3.87);
 const box=(x,y,z,w,h,d,c)=>b.brick(x,y,z,w,h,d,c,WOOD,true);
 for(const s of [-1,1]){
   for(const h of [1.136,1.67,2.211]){
     box(s*3.163,h,0,.142,.082,1.697,h===1.136?0xb27845:0x613725)
   }
   for(const t of [-1,1]){
     box(s*3.16,1.128,t*.727,.151,1.168,.102,0x59351e);
     box(s*3.18,1.224,t*.774,.16,1.013,.311,t===1?0x37463f:0x4d513d)
   }
   for(let i=0;i<6;i++){
     const v=(i-2.5)*.239;
     box(s*3.25,1.163,v,.183,.092+.071*r(),.246,0xe3e8d9)
   }
   for(let i=0;i<13;i++){
     const u=2.93-i*.453;
     const h=.257+.529*r();
     box(s*3.618,2.945-h,u,.062,h,.108,0xcbd9de);
     box(s*3.618,2.846-h,u,.041,.159,.055,0xb9cbd6)
   }
   for(let j=0;j<10;j++){
     const u=s*(1.21+j*.175),k=.076+.109*r();
     box(u,1.102,3.54,.18,k,.198,0xdfe6dd)
   }
 }
 b.reset();
 const roof=group(b.node,'도윤의 산막 굴뚝',x+1.92,y+5.39,z-4.67);
 const tufts=[];
 for(let i=0;i<12;i++){
   const q=group(roof,'장작 연기');
   const part=new Blocks(q,b.material,q.name,0);
   for(let j=0;j<3;j++){
     const w=.08+.16*r();
     part.brick((r()-.5)*.281,.15*j,(r()-.5)*.263,w,.138+.121*r(),w,0xbbbec0,WOOD,true)
   }
   part.flush();tufts.push(q)
 }
 return (s,t)=>{
   const w=s.weather.wind;
   for(let i=0;i<tufts.length;i++){
     const cloud=tufts[i],u=(i/tufts.length+t*.199)%1;
     cloud.position.set((.91+w*3.34)*u*u+.144*sin(13*u+t),3.69*u,.3*sin(u*4.3)+.092*sin(i+t*.763));
     cloud.scale.setScalar((.56+.731*u)*min(smooth(.002,.11,u),1-smooth(.51,1,u)))
   }
 }
}
