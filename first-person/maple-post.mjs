import {group} from '../art/hunter/voxel.mjs';
import {WOOD} from './blocks.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {height,smooth,atan2,mix,sin,cos,PI,max} from './land.mjs';

// The stitched hem hangs below the hand at first. Release folds from the
// knot toward the free end, then let the real scent vector carry the tail.
export function silk(ctx,rig){
 const {node,box,finish}=ctx.brush(rig,'바람을 읽는 붉은 천');
 const rows=21;
 for(let j=0;j<rows;j++){
   const h=.163-.012*max(0,j-12);
   const w=.043,x=w*j;
   box(x,-h*.57,0,w+.003,h,.022,j%6===4?0xa72c20:0xc62d1c);
   box(x,h*.43-.026,.001,w+.002,.021,.026,0xf16231);
   box(x,-h*.57+.013,.001,w+.002,.011,.025,j%4?0xfdad59:0xe97c43);
   if(j>17)box(x,-h*.57+.032,0,.018,h-.061,.025,0xef7940)
 }
 finish();
 const geom=node.children[0].geometry;
 geom.computeBoundingSphere();geom.boundingSphere.radius=1.42;
 const out=geom.getAttribute('position'),cut=out.array.slice();
 return (time,force,start,open,pull)=>{
   const tuck=start;
   for(let i=0,j=0;i<out.count;i++,j+=3){
     const u=cut[j],v=cut[j+1],w=cut[j+2],q=u/.88;
     const a=time*5.18-7.531*q;
     const furl=smooth(.048*q,.55+.45*q,open);
     const incline=mix(1.341,1.17*(1-force)+.094*sin(a),furl)-.321*pull;
     const l=u*(.631+.369*tuck);
     const lift=.029*(1-tuck)-.024*(1-pull)*(1-open);
     out.setXYZ(i,.158+.069*(1-tuck)+.081*pull+cos(incline)*l+v*sin(incline),
       lift+v*cos(incline)-sin(incline)*l+.055*q*furl*sin(a*.852),
       .061+.141*(1-tuck)*(1-q)+w+.067*q*sin(a)+.033*q*sin(2*a-.51))
   }
   out.needsUpdate=true
 }
}
function wrap(ctx,rig){
 const loop=ctx.brush(rig,'경계목을 감싼 손수건');
 const {node,box,finish}=ctx.brush(rig,'경계목에 맨 매듭');
 for(let j=0;j<20;j++){
   const a=j*.314159;
   const u=sin(a)*.174,v=cos(a)*.174;
   loop.box(u,-.072+.012*sin(a),v,.056,.119,.061,j%3?0xb12620:0xa32f25);
   loop.box(u,-.041,v,.061,.017,.064,0xf58c51)
 }
 const band=loop.finish();
 const pos=band.children[0].geometry.getAttribute('position'),cut=pos.array.slice();
 box(.164,-.036,.031,.083,.101,.091,0xd74323);
 box(.194,.022,.021,.049,.05,.088,0xef7244);
 for(let j=0;j<7;j++){
   box(.185-.006*j,-.091-.033*j,.089+.017*sin(j*.97),.074,.043,.037,j===5?0xf4883e:0xb5291e)
 }
 finish();
 return (cross,knot,twist)=>{
   const open=1-cross;
   for(let i=0,j=0;i<pos.count;i++,j+=3){
     const px=cut[j],py=cut[j+1],pz=cut[j+2];
     const k=smooth(-.077,.152,pz),side=i<pos.count*.5?1:-1;
     pos.setXYZ(i,px+side*open*k*.146,py+.053*twist*k*side,pz+.045*k*open)
   }
   pos.needsUpdate=true;
   node.visible=knot>.02;
   node.scale.set(.891+.109*knot,knot,1);
   node.position.x=.073*(1-knot);
   node.position.z=.114*(1-knot)
 }
}

export function windPost(b,x,y,z,block){
 const ctx=fieldBrush(b.material),root=b.node,r=1.462;
 block(0,0,.152,.152,2.78);
 const box=(x,y,z,w,h,d,c)=>b.brick(x,y,z,w,h,d,c,WOOD,true);
 box(0,-.373,0,.217,2.964,.217,0x663624);
 for(let i=0;i<4;i++){
   b.local(x,y,z,i*PI/2);
   box(0,.14,.102,.206,2.073,.025,0x954f32);
   for(let j=0;j<5;j++)box(-.083+.041*j,.183+.264*(j%3),.114,.017,.397+.153*j,.01,j%2?0x81452e:0xac6942);
   box(0,1.753,.115,.208,.714,.019,0xa9331d);
   for(const h of [.089,1.128,1.204,1.681,2.392])box(0,h,.116,.233,.054,.041,h===1.681?0xe4a34f:0x643526);
   box(0,2.03,.129,.079,.038,.021,0xeeb763);
   for(const k of [-1,1])for(let j=0;j<3;j++){
     box(k*(.039+j*.022),2.051+.023*j,.133,.023,.037,.021,0xf3c06c)
   }
 }
 b.local(x,y,z);
 box(0,2.459,0,.298,.117,.298,0x743d28);
 box(0,2.569,0,.229,.116,.229,0xa2311c);
 box(0,2.676,0,.126,.068,.126,0xf3ba62);
 for(let k=0;k<8;k++){
   const px=x+.327*sin(k*.784),pz=z+.329*cos(k*.784),py=height(px,pz);
   b.local(px,py,pz,k*.784);
   box(0,-.138,0,.239,.251+.032*cos(k*2.74),.174,k%3?0x735346:0x8e694c);
   box(.014,.091+.032*cos(k*2.74),0,.178,.071,.165,0xa47955)
 }
 b.reset();
 const rig=group(root,'경계목에 손수건 묶기',x,y+r,z);
 const tie=wrap(ctx,rig),tail=silk(ctx,rig);
 const left=glove(ctx,rig,-1),right=glove(ctx,rig,1);
 const near={},far={};
 root.userData.inspect=[near,far];
 let active,calls=0,heading;
 return (c,time)=>{
   const s=c.tale,m=s.modal;
   const tying=m?.node?.id==='post';
   const wind=Moontrail.wind(c);
   const yaw=atan2(-wind.y,wind.x);
   if(!tying)active=null;
   rig.visible=tying||s.q.read.includes('post');
   if(!rig.visible)return;
   if(tying&&active!==m){active=m;calls=0;heading=yaw}
   rig.rotation.y=tying?heading:yaw;
   const t=tying&&!m.at?m.time:8;
   const lift=smooth(.08,.623,t),cross=smooth(.471,1.041,t);
   const knot=smooth(.871,1.322,t),pull=smooth(1.051,1.484,t);
   const loose=smooth(1.489,2.123,t),gone=smooth(1.33,1.898,t);
   const grasp=1-gone;
   const twist=sin(PI*cross),tug=sin(PI*pull);
   rig.position.y=y+r-.642*(1-lift);
   tie(cross,knot,twist);
   tail(time,wind.strength,cross,loose,tug);
   left(-.174+.274*cross-.176*pull,-.046-.053*twist+.021*tug,.221-.044*pull,
      grasp,-.14-.339*cross,.969);
   right(.224-.066*cross+.143*pull,-.066+.06*twist-.038*tug,.172-.084*cross+.063*pull,
      grasp,-.107-.336*tug,.978);
   if(!tying)return;
   const u=cos(heading),v=-sin(heading);
   const settle=smooth(1.21,2.811,t);
   const peek=smooth(1.48,2.672,t);
   Object.assign(near,{x:x+u*(.083+.307*settle),y:y+r-.096+.324*peek,z:z+v*(.083+.307*settle),
     yaw:heading+.078,radius:1.09+1.139*settle,h:.193-.19*peek,fov:41.6+5.9*settle,bias:.404});
   Object.assign(far,{x:x+u*.372,y:y+r+.051,z:z+v*.372,yaw:heading-.209,radius:2.572,h:.176,fov:44.3,bias:.416});
   if(!m.at){
     if(!calls&&t>.334){calls++;MarshAudio.play('mapFold',-.296)}
     if(calls===1&&t>1.116){calls++;MarshAudio.play('oilWipe',.193)}
     if(calls===2&&t>1.512){calls++;MarshAudio.play('reedGust',.206)}
     if(calls===3&&t>1.925){calls++;MarshAudio.play('flockRise',.257)}
   }
   const age=t-1.91;
   if(age>0&&age<3.71&&!m.at)m.flush={
     x:(x+u*.098+v*6.822)*8,y:(z+v*.098-u*6.822)*8,dir:1,age,heading
   };
   else delete m.flush
 }
}
