import {T,V,group} from '../art/hunter/voxel.mjs';
import {sin,cos,atan2,clamp,max,min,mix,smooth,height,ground,hash} from './land.mjs';
import {bird,poseBird} from './cranes.mjs';
import {jeepModel} from './outpost.mjs';
import {fieldBrush} from './field-hands.mjs';

// The eastbound ribbon is the actual first trail south of headquarters.
// It remains on dry land until the bend beyond the birches.
const centre=x=>46.5+4.625*sin(x/10);
const yaw=x=>-Math.atan(.4625*cos(x/10));
const along=t=>{
 const a=max(0,t-29.24),r=min(a,2.4);
 return 66.61+5.73*(r*r/4.8+max(a-2.4,0))
};
function pair(root){
 const cranes=[0,1].map(i=>{
   const rig=bird('crane');
   root.add(rig);
   rig.scale.setScalar(.025);
   rig.rotation.y=atan2(2.66,5.369);
   const pose=poseBird(rig);
   return t=>{
     const a=t-32.68-i*.442;
     rig.position.set(78.98+2.66*a+i*1.63,5.37+.461*a+.074*sin(a*9.74)-i*.43,48.1+5.369*a);
     rig.rotation.z=.113*sin(a*1.29);
     pose(t*(1+.032*i),0,0,0,0,0,0,0,1,0,0,0,'fly')
   }
 });
 return t=>{for(const flap of cranes)flap(t)}
}
function sign(root,material){
 const x=69.65,z=centre(x)-2.34,y=height(x,z);
 const {node,box,finish}=fieldBrush(material).brush(root,'동쪽 산길 표지',x,y,z);
 node.rotation.y=-.41;
 box(0,-.085,0,.097,1.792,.104,0x543724);
 box(.036,1.124,.067,.992,.355,.08,0x8b4e29);
 box(.036,1.461,.078,.992,.026,.099,0xd39b4c);
 for(let i=0;i<7;i++){
   box(.538+i*.029,1.124+i*.025,.067,.033,.35-.049*i,.08,0x8b4e29);
   for(const d of [-1,1])box(.336-i*.023,1.286+d*.015*i,.109,.035,.034,.024,0xffed9e)
 }
 box(.024,1.286,.111,.601,.043,.016,0xffed9e);
 finish()
}
function tracks(root){
 const dummy=new T.Object3D();
 function batch(name,n,col,opacity){
   const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({
     color:col,transparent:true,opacity,depthWrite:false}),n);
   m.name=name;m.frustumCulled=false;m.count=0;root.add(m);return m
 }
 const ruts=batch('두 줄의 바퀴 자국',350,0x442518,.51);
 const dust=batch('바퀴 뒤로 피는 먼지',50,0xeeb275,.173);
 const shade=batch('수레 밑 그림자',1,0x2c1e23,.36);
 const mark=(m,x,y,z,w,h,d,a,b=0)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,b);
   dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix)
 };
 const first=65.319,step=.196;
 for(let x=first;x<94;x+=step){
   const angle=yaw(x);
   for(const s of [-.893,.893]){
     const u=x+sin(angle)*s,v=centre(x)+cos(angle)*s;
     mark(ruts,u,height(u,v)+.009,v,.148,.008,.258,angle);
   }
 }
 return (t,x,z,y,angle,tilt)=>{
   ruts.count=2*max(0,Math.ceil((x-1.28-first)/step));
   shade.count=dust.count=0;
   mark(shade,x,y+.043,z,3.65,.007,1.97,angle,tilt);
   for(let j=0;j<50;j++){
     const u=(j/50+t*.703)%1;
     const past=t-u/.703;
     if(past<29.31)continue;
     const a=along(past)-1.23-.892*u;
     const b=centre(a)+(j%2?1:-1)*(.822+.4*u)+.541*u;
     const k=(.14+hash(j,29)*.396+.58*u)*smooth(0,.21,u)*smooth(1,.49,u)*smooth(29.32,30.41,t);
     if(k<.033)continue;
     mark(dust,a,height(a,b)+.11+u*(.29+.631*hash(53,j)),b,k,k*.634,k*.947,j+u,.16*sin(j+u))
   }
   shade.instanceMatrix.needsUpdate=dust.instanceMatrix.needsUpdate=true
 }
}
export function lastRoad(view,root){
 const scene=group(root,'황금 습지 · 동쪽 산길'),jeep=group(scene,'산길을 떠나는 지프');
 const wheels=[],aim=V(),drawTracks=tracks(scene),flock=pair(scene);
 jeepModel(view,jeep,wheels);sign(scene,view.material);
 return (eye,t)=>{
   const x=along(t),z=centre(x),angle=yaw(x),ride=smooth(29.28,30.94,t);
   const y0=ground(x-1.19,centre(x-1.19)),y1=ground(x+1.19,centre(x+1.19));
   const tilt=atan2(y1-y0,2.58);
   const y=.5*(y0+y1)+.016*ride*sin(t*13.8);
   jeep.rotation.set(.013*ride*sin(t*7.23),angle,tilt+.005*sin(t*12.34)*ride,'YXZ');
   jeep.position.set(x,y,z);
   for(const hub of wheels)hub.rotation.z=-(x-66.61)*2.28;
   flock(t);drawTracks(t,x,z,y,angle,tilt);
   const a=smooth(28.137,34.612,t),turn=smooth(29.4,33.36,t);
   eye.position.set(63.1+1.591*a,2.776+.946*a,53.72-1.121*a);
   aim.set(mix(67.36,78.61,turn),mix(2.183,3.514,turn),mix(49.1,50.17,turn));
   eye.lookAt(aim);eye.fov=51.22-8.13*a
 }
}
