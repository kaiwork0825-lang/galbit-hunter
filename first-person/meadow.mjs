import {T} from '../art/hunter/voxel.mjs';
import {sin,cos,tau,PI,floor,hypot,atan2,abs,hash,mix,smooth,angle,blocked,height,protectedSite} from './land.mjs';

// Pick two actual flower heads within a small clearing. Their geometry
// owns the locations, so a regenerated tile also renews its visitors.
function pairs(heads,view){
 const result=[],cells=new Map();
 for(const p of heads){
   const i=floor(p.x/8),j=floor(p.z/8),id=i*4096+j;
   const seed=hash(i,j+173);
   if(seed<.31)continue;
   if(!cells.has(id))cells.set(id,{i,j,seed,flowers:[]});
   cells.get(id).flowers.push(p)
 }
 function clear(p){
   if(p.y<height(p.x,p.z)+.29||blocked(p.x,p.z,.21)||protectedSite(p.x,p.z))return false;
   return !view.coverNear(p.x,p.z).some(b=>abs(b.x-p.x)<b.w+.1&&abs(b.z-p.z)<b.d+.1&&b.top>p.y-.09)
 }
 for(const {i,j,seed,flowers} of cells.values()){
   if(flowers.length<2)continue;
   const x=i*8+2+4*hash(j+118,i),z=j*8+2+4*hash(i+42,j);
   const score=p=>(p.x-x)**2+(p.z-z)**2;
   flowers.sort((a,b)=>score(a)-score(b));
   const a=flowers.find(clear);
   if(!a)continue;
   const b=flowers.find(p=>{
     const d=hypot(p.x-a.x,p.z-a.z);
     if(d<1.25||d>3.75||abs(p.y-a.y)>.44||!clear(p))return false;
     for(const u of [.25,.5,.75]){
       const x=mix(a.x,p.x,u),z=mix(a.z,p.z,u);
       if(blocked(x,z,.37)||height(x,z)>mix(a.y,p.y,u))return false
     }
     return true
   });
   if(b)result.push({a,b,yaw:atan2(b.x-a.x,b.z-a.z),seed,alarm:-10})
 }
 return result
}

export function meadow(view,game){
 const {s}=game,cache=new WeakMap();
 const parts=22,mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts*12);
 mesh.name='들꽃 나비';mesh.count=0;mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 view.scene.add(mesh);view.skipReflection.push(mesh);
 const pose=new T.Object3D(),colour=new T.Color(),body=new T.Matrix4(),hinge=new T.Matrix4();
 function box(x,y,z,w,h,d,c){
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
   mesh.setMatrixAt(mesh.count,pose.matrix.premultiply(hinge));mesh.setColorAt(mesh.count++,colour.setHex(c))
 }
 function paint(x,y,z,k,yaw,pitch,roll,flap,pale){
   const ink=pale?0x99633c:0x422830,wing=pale?0xfff4b9:0xf98c1c,tip=pale?0xffdc69:0xffb634;
   pose.position.set(x,y,z);pose.scale.setScalar(k);pose.rotation.set(pitch,yaw,roll,'YXZ');
   pose.updateMatrix();body.copy(pose.matrix);hinge.copy(body);
   pose.rotation.set(0,0,0);
   box(0,0,-.007,.013,.014,.072,0x412b22);
   box(0,.003,.027,.019,.018,.018,0x291f22);
   for(const side of [-1,1]){
     // The shorter hindwing trails the forewing as it folds up to bask.
     hinge.makeRotationZ(side*flap).premultiply(body);
     box(side*.035,0,.019,.062,.008,.043,wing);
     box(side*.049,0,.048,.034,.008,.015,ink);
     box(side*.074,0,.028,.016,.008,.042,ink);
     box(side*.086,0,.041,.008,.008,.02,ink);
     box(side*.047,0,.032,.022,.009,.017,tip);
     box(side*.074,0,.037,.009,.009,.009,0xffefbf);
     box(side*.022,0,.015,.008,.009,.026,ink);
     hinge.makeRotationZ(side*(flap*.82+.04)).premultiply(body);
     box(side*.032,0,-.022,.049,.008,.039,tip);
     box(side*.035,0,-.046,.034,.008,.009,ink);
     box(side*.0625,0,-.021,.012,.008,.029,ink)
   }
 }
 let shots=s.shots,last=-1,light=0;
 function visit(f,eye,t,shot,day){
   const {a,b,seed}=f;
   if((a.x-eye.x)**2+(a.z-eye.z)**2>16**2||mesh.count+parts>mesh.instanceMatrix.count)return;
   const phase=t/(5.6+seed*2.3)+seed*7,leg=floor(phase),u=phase-leg;
   const span=smooth(.43,1,u),travel=leg%2?1-span:span;
   const fly=smooth(.385,.51,u)*smooth(1,.88,u),arch=sin(span*PI);
   const p=seed*tau,turn=sin(t*3.86+p);
   let x=mix(a.x,b.x,travel),y=mix(a.y,b.y,travel)+.038,z=mix(a.z,b.z,travel);
   // Follow the stem's .055 wind weight and the same wave as sunlight.mjs.
   const w=view.uniforms.weather.value.z;
   const sweep=.63*x+.21*z-t*1.33-view.uniforms.drift.value*.94;
   const front=sin(sweep+.84*sin(z*.51-t*.37));
   const gust=smooth(-.34,1,front)*(.74+.26*sin(.71*t+z*.19));
   const flutter=sin(x*2.34+z*1.49-t*3.64);
   x+=.055*(-.29+.25*front+.88*gust+.16*flutter+w*(.76+1.34*gust));
   z+=.055*(.21*cos(sweep*.72)+.14*flutter+w*(.21+.15*front));
   x+=arch*.41*turn*cos(f.yaw);z-=arch*.41*turn*sin(f.yaw);
   y+=arch*(.72+.16*cos(5.7*t+p)+.058*turn);
   let yaw=f.yaw+(leg-1+smooth(.31,.47,u))*PI+arch*.64*cos(3.86*t+p);
   let dx=x-s.x,dz=z-s.z,d=hypot(dx,dz);
   if(t<last)f.alarm=-10;
   const rangeLimit=(s.crouch||s.track) ? .94 : 1.58+s.run*1.07;
   let startled=(shot&&d<11)||d<rangeLimit;
   // The same animals that brush against the stems can flush a visitor.
   for(const p of view.uniforms.passers.value){
     if(p.w<.08||p.z<y-.5)continue;
     const r=hypot(x-p.x,z-p.y);
     if(r<d&&r<.62+1.7*p.w){dx=x-p.x;dz=z-p.y;d=r;startled=true}
   }
   if(startled){
     if(t-f.alarm>3.8){f.away=atan2(dx,dz);f.alarm=t}
     else if(t-f.alarm>1.35)f.alarm=t-1.35
   }
   const age=t-f.alarm,flee=smooth(0,.69,age)*smooth(3.8,1.35,age);
   if(flee){
     const away=f.away+.37*sin(3*t+p);
     x+=1.31*flee*sin(away);z+=1.31*flee*cos(away);
     y+=flee*(.91+.16*turn);
     yaw+=smooth(.09,.48,flee)*angle(away-yaw)
   }
   const range=hypot(x-eye.x,y-eye.y,z-eye.z);
   const k=day*smooth(.42,.98,range)*smooth(11,6.6,range)*(1-.85*s.aim);
   if(k<.08)return;
   const dt=t-f.last;
   if(!(dt>=0&&dt<.3))f.yawNow=yaw;
   else f.yawNow+=angle(yaw-f.yawNow)*(1-Math.exp(-14*dt));
   f.last=t;
   const active=1-(1-fly)*(1-flee);
   const beat=sin(26*t+p+1.3*sin(3.1*t+p));
   const flap=mix(.77+.52*sin(2.9*t+p),.49+.76*beat,active);
   paint(x,y-.024*active*beat,z,k,f.yawNow,-.22*active,.32*active*turn,flap,seed>.71)
 }
 // Run after the terrain stream and the sun update. Disposing a grass
 // mesh releases its associated routes without maintaining a global list.
 view.beforePaint.push((eye,t)=>{
   mesh.count=0;
   const shot=s.shots>shots;
   shots=s.shots;
   const day=light*smooth(.08,.62,view.uniforms.beam.value);
   if(day>.08)for(const tile of view.skipReflection){
     const heads=tile.userData.blooms;
     if(!heads||tile.geometry.boundingSphere.center.distanceToSquared(eye)>30**2)continue;
     if(!cache.has(tile))cache.set(tile,pairs(heads,view));
     for(const f of cache.get(tile))visit(f,eye,t,shot,day)
   }
   last=t;mesh.visible=mesh.count>0;
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 });
 return (w,darkness)=>{
   light=smooth(.18,0,darkness)*smooth(.39,.03,w.rain+w.snow)*smooth(.78,.32,w.wind)*smooth(.94,.49,w.cover)
 }
}
