import {V} from '../art/hunter/voxel.mjs';
import {abs,angle,atan2,cos,floorY,height,hypot,max,min,mix,sin,smooth,sqrt,treesNear,wet} from './land.mjs';

// A trunk has four flat faces. Select a patch on the lowest block and
// find the support point of the rendered rack in that face's normal.
// Geometry is shared by every deer wearing this particular set of antlers.
const racks=new WeakMap(),trees=[];
function outerRack(mesh){
 const g=mesh.geometry;
 if(racks.has(g))return racks.get(g);
 const edge=new Map(),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),key=y*1024+z;
   if(!edge.has(key)||edge.get(key).x<x)edge.set(key,{x,y,z})
 }
 const rim=Array.from(edge.values()).filter(o=>o.y>=12);
 racks.set(g,rim);return rim
}
// Split_hoof has a one-voxel toe offset. Sample under its sole, not
// the ankle, so a step at the edge of a cell supports the correct leg.
const pads=[-1,1,-1,1].map((s,j)=>({
 x:s*((j>=2?5.3:5.1)+sin(.08)),
 z:(j>=2?-13.25+s*2.1:12.42+s*2.35)+cos(.08)
}));
function support(x,y,z,sn,cs,k,out){
 for(let j=0;j<4;j++){
   const {x:u,z:v}=pads[j];
   const a=x+k*(u*cs+v*sn),b=z+k*(v*cs-u*sn);
   const gap=(height(a,b)-y+.004)/k;
   if(!out&&abs(gap)>4.5)return false;
   if(out)out[j]=max(-4.5,min(4.5,gap))
 }
 return true
}
const directions=[[0,1],[1,0],[0,-1],[-1,0]];
function tine(rim,beta,pitch){
 const sb=sin(beta),cb=cos(beta),sp=sin(pitch),cp=cos(pitch);
 let ahead=-Infinity,across,up,p;
 for(const v of rim){
   const z=v.y*sp+v.z*cp,depth=v.x*sb+z*cb;
   if(depth<=ahead)continue;
   ahead=depth;across=v.x*cb-z*sb;up=v.y*cp-v.z*sp;p=v
 }
 return {ahead,across,up,p}
}

// All distances in this solve are in the deer's own voxels. A dot on
// the bark is the constraint. The neck retains its original length while
// the shoulders and the four hoof anchors stay at the census position.
function stroke(rim,beta,pitch,face,lean){
 const {s,n,w,phi,k,x,z}=face;
 const tip=tine(rim,beta,pitch);
 const forward=n-tip.ahead-.16,side=w-s*tip.across;
 const reach=hypot(forward,side);
 if(reach<22||reach>31)return;
 const heading=atan2(side,forward),turn=lean??heading;
 const bend=angle(-s*beta-turn),u=reach*sin(heading-turn),v=reach*cos(heading-turn)-10.3;
 const length=hypot(u,v);
 if(abs(bend)>1.255||length>19.7||length<13.295||v<11)return;
 const drop=sqrt(20.1**2-length**2),poll=30.8-drop;
 const level=face.y+(poll+tip.up)*k;
 if(poll<15.94||level<=max(face.tree.y+.438,face.ground+.404)||
    level>min(face.tree.y+face.tree.h*.1875-.018,face.ground+1.546))return;
 const yaw=phi+turn;
 return {yaw,bend,pitch,tip,level,neck:atan2(length,-drop),swing:atan2(u,v),poll,
   ax:x+face.ux*n*k+face.uz*w*k,az:z+face.uz*n*k-face.ux*w*k}
}
function pick(d,y,tree,rim,best,short=false){
 const {k,x,z}=d,dx=tree.x-x,dz=tree.z-z,r=tree.rad*1.08;
 const ground=max(floorY(tree.x,tree.z),height(tree.x,tree.z));
 if(tree.h<4.8||r<.103||abs(y-ground)>.278)return best;
 for(const [ux,uz] of directions){
   const n=(ux*dx+uz*dz-r)/k,wt=uz*dx-ux*dz;
   if(n<15||n>55)continue;
   const phi=atan2(ux,uz);
   for(const offset of [0,-.57,.57])for(const s of [1,-1]){
     const w=(wt+(r-.052)*offset)/k;
     if(hypot(n,w)<29||hypot(n,w)>62)continue;
     const face={tree,x,z,y,s,phi,ux,uz,n,w,k,ground};
     for(const beta of [.73,.85,.56,.99]){
       const mid=stroke(rim,beta,1.367,face);
       if(!mid)continue;
       const lean=angle(mid.yaw-phi);
       const top=stroke(rim,beta,short?1.187:1.174,face,lean);
       const base=stroke(rim,beta,short?1.555:1.579,face,lean);
       if(!top||!base||abs(top.level-base.level)<.14)continue;
       const steer=abs(angle(mid.yaw-d.yaw));
       const cost=steer*.37+abs(mid.bend)*.51+abs(offset)*.217+abs(beta-.68)*.42+
          abs(top.level-ground-1.12)+abs(base.level-ground-.76);
       if(cost>=(best?.cost??Infinity)||!support(x,y,z,sin(mid.yaw),cos(mid.yaw),k))continue;
       const knots=[];
       for(let i=0;i<=24;i++){
         const q=stroke(rim,beta,mix(top.pitch,base.pitch,i/24),face,lean);
         if(!q||i&&(q.level>knots[i-1].level+.018||abs(q.swing-knots[i-1].swing)>.16))break;
         knots.push(q)
       }
       if(knots.length<25)continue;
       best={...face,top,base,rim,beta,cost,knots,yaw:mid.yaw,steer}
     }
   }
 }
 return best
}
export function antlerPatch(d,y){
 const rack=d.rig.getObjectByName('Antler_L');
 if(!rack?.visible||wet(d.x,d.z))return;
 treesNear(d.x,d.z,2.62,trees);
 let best;
 for(const tree of trees){
   const gap=hypot(tree.x-d.x,tree.z-d.z)-tree.rad;
   if(gap<d.k*27||gap>d.k*66)continue;
   const rim=outerRack(rack);
   best=pick(d,y,tree,rim,best);
   // A larger rack may touch the bark before a full stroke. Keep the
   // four soles anchored and shorten the nod only if it still gives
   // continuous contact through all 25 samples and 14 cm of travel.
   if(!best)best=pick(d,y,tree,rim,best,true)
 }
 return best
}

// Only a calm, stationary stag has time to settle its hooves and rub.
// Keep the turn in the 3D pose. Never move a trail endpoint or give
// another animal a reason to stop on the same navigation cell.
const clear=(d)=>{delete d.rig.userData.atTree;d.rub=null};
export function settleStag(d,now,dt,y,allowed,steps){
 const {x,z,rig}=d;
 let r=d.rub;
 if(r&&(r.a!==d.a||d.dead||dt>.32||hypot(x-r.x,z-r.z)>.325||r.tree.hidden)){
   clear(d);d.groveCheck=null;return
 }
 if(!r){
   if(!allowed){d.groveCheck=null;return}
   if(d.groveCheck&&d.groveCheck.a===d.a&&hypot(x-d.groveCheck.x,z-d.groveCheck.z)<.22)return;
   d.groveCheck={x,z,a:d.a};
   const match=antlerPatch(d,y);
   if(!match)return;
   const duration=.36+match.steer/1.46;
   if(d.a.time<duration+2.36)return;
   r=d.rub=Object.assign(match,{a:d.a,began:now,first:d.yaw,duration,stop:Infinity,last:-1,
     foot:0,neckNode:rig.getObjectByName('Neck'),head:d.mouth,hip:d.mouth.parent,
     stance:rig.userData.atTree={age:0,turn:0,feet:[0,0,0,0]}})
 }
 const age=now-r.began,spin=age-.407;
 if(!allowed&&r.stop===Infinity){r.stop=age;r.was=r.bend??0}
 const leaving=age>=r.stop;
 const turn=smooth(0,r.duration,spin),u=age-.407-r.duration;
 const {stance}=r;
 stance.age=age;
 stance.turn=leaving?0:smooth(.05,.37,r.steer)*smooth(-.11,.24,spin)*smooth(.095,-.243,u);
 if(!leaving)d.yaw=r.first+angle(r.yaw-r.first)*turn;
 const pause=leaving?smooth(.389,0,age-r.stop):smooth(4.391,3.451,u);
 r.bend=leaving?r.was*pause:smooth(0,1.009,u)*pause;
 const sn=sin(d.yaw),cs=cos(d.yaw);
 if(stance.turn||r.feetYaw!==d.yaw||pause<1){
    r.feetYaw=d.yaw;
    support(x,y,z,sn,cs,d.k,stance.feet);
    if(pause<1)for(let j=0;j<4;j++)stance.feet[j]*=pause
 }
 if(dt>0&&stance.turn&&r.foot<Math.floor(turn*r.steer*2.33)){
    const side=r.foot++%2?1:-1;
    steps?.(x+d.k*(cs*side*5.6+sn*12),z+d.k*(-sn*side*5.6+cs*12),.358,d.length)
 }
 r.past=r.time??-9;r.time=u-1.027;
 r.raking=!leaving&&r.time>=0&&r.time<2.416;
 if(leaving&&r.bend<.0001||u>4.404)clear(d)
}
const slant=[0,.529,.961,1.302,1.884,2.189,2.411],depth=[0,1,.11,.815,.235,.738,0];
function phase(t){
 const i=slant.findIndex(x=>x>t);
 if(i===0||i===-1)return 0;
 const w=smooth(slant[i-1],slant[i],t);
 return mix(depth[i-1],depth[i],w)
}
const pivot=V();
export function rubRack(d){
 const r=d.rub;
 if(!r||!r.bend)return;
 const {neckNode:neck,head,hip,knots}=r;
 const f=phase(r.time)*(knots.length-1);
 const i=min(knots.length-2,Math.floor(f)),a=knots[i],b=knots[i+1],k=f-i;
 const body=smooth(0,.85,r.bend),horn=smooth(.163,1,r.bend);
 hip.rotation.x*=1-body;hip.rotation.y*=1-body;hip.rotation.z*=1-body;
 hip.position.multiplyScalar(1-body);
 neck.rotation.set(mix(neck.rotation.x,mix(a.neck,b.neck,k),body),
   mix(neck.rotation.y,mix(a.swing,b.swing,k),body),neck.rotation.z*(1-body),'YXZ');
 head.position.copy(pivot.set(0,20.1,0).applyQuaternion(neck.quaternion).add(neck.position));
 head.rotation.set(mix(head.rotation.x,mix(a.pitch,b.pitch,k),horn),
    mix(head.rotation.y,a.bend,horn),head.rotation.z*(1-horn),'YXZ');
 r.knot=k<.5?a:b
}
const contact=V();
export function barkTouch(d,dt,emit){
 const r=d.rub;
 if(!r?.raking||!dt)return;
 const {s,knot,head}=r,{p}=knot.tip;
 contact.set(s*p.x,p.y,p.z).applyMatrix4(head.matrixWorld);
 const wall=(knot.ax-contact.x)*r.ux+(knot.az-contact.z)*r.uz;
 const across=abs((contact.x-r.tree.x)*r.uz-(contact.z-r.tree.z)*r.ux);
 if(__DEBUG__)r.touch={wall,across,y:contact.y};
 if(wall<-.017||wall>.033||across>r.tree.rad*1.08)return;
 const i=slant.findIndex(t=>t>r.time)-1;
 if(i<0)return;
 const start=i!==r.last;
 r.last=i;
 emit?.(r,contact,start,i)
}
