import {T} from '../art/hunter/voxel.mjs';
import {PI,tau,sin,cos,atan2,hypot,sqrt,floor,round,abs,max,hash,smooth,clamp,
  bank,wet,height,floorY,snowy} from './land.mjs';

// A flat-topped stone from the local grass tile provides both the perch
// and the lifetime of its visitor. Only keep a perch with a clear dive.
function perch(view,b){
 const seed=hash(floor(b.x*8),floor(b.z*8));
 if(seed<.52||b.d>=b.w||b.top<.09||b.top>.67)return;
 const x=b.x+.04,z=b.z,y=b.top;
 if(bank(x,z)>.59||snowy(Land.region(x*8,z*8),x,z))return;
 const clear=(u,v,h)=>!view.coverNear(u,v).some(p=>p!==b&&p.top>h&&
   abs(p.x-u)<p.w+.1&&abs(p.z-v)<p.d+.1);
 if(!clear(x,z,y-.015))return;
 const down=atan2(bank(x-.65,z)-bank(x+.65,z),bank(x,z-.65)-bank(x,z+.65));
 const speed=1.63+.48*seed,flight=(speed+sqrt(speed*speed+19.62*y))/9.81;
 for(const turn of [0,.42,-.42,.91,-.91]){
   const yaw=down+turn,dx=sin(yaw)*1.16,dz=cos(yaw)*1.16;
   const u=x+dx,v=z+dz;
   if(!wet(u,v)||floorY(u,v)>-.09||height(u,v)>=0||!clear(u,v,0))continue;
   if(!clear(x+.61*dx,z+.61*dz,.6*y))continue;
   const k=hash(round(z*11),round(x*11));
   return {x,y,z,yaw,dx,dz,speed,flight,seed,k,variant:floor(k*3),
     next:0,voice:-10,leap:-1,hide:-1,returning:-1}
 }
}

// Match the voiced syllables in the three field calls. The throat
// draws down between pulses even when the animal keeps its head up.
function sac(age,variant){
 const n=[2,1,3][variant],span=[.245,.37,.173][variant],period=span+.117;
 if(age<=0||age>=period*n)return 0;
 const u=(age%period)/span;
 return sin(PI*clamp(u))**.69
}

export function frogs(view,game,{call,land}){
 const {s,c}=game,sites=new Set();
 let cache=new WeakMap();
 const parts=48,mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts*6);
 mesh.name='물가 청개구리';mesh.frustumCulled=false;mesh.count=0;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);view.scene.add(mesh);
 const pose=new T.Object3D(),body=new T.Matrix4(),head=new T.Matrix4(),color=new T.Color();
 function box(parent,x,y,z,w,h,d,col,pitch=0,yaw=0,roll=0){
   pose.position.set(x,y,z);pose.scale.set(w,h,d);
   pose.rotation.set(pitch,yaw,roll);pose.updateMatrix();
   mesh.setMatrixAt(mesh.count,pose.matrix.premultiply(parent));
   mesh.setColorAt(mesh.count++,color.setHex(col))
 }
 function paint(f,x,y,z,t,k,fold,air,pitch,turn){
   const p=f.seed*tau,inhale=(1+sin(t*4.9+p))*.5;
   const gulp=sac(t-f.voice-.013,f.variant)*(1-fold);
   const lift=.041+.004*inhale-.019*fold+.017*gulp;
   const facing=f.yaw+(f.k<.5?-1:1)*turn;
   pose.position.set(x,y+lift*k,z);
   pose.scale.setScalar(k);pose.rotation.set(pitch,facing,0,'YXZ');pose.updateMatrix();
   body.copy(pose.matrix);
   const coat=f.k>.6?0x74ac38:0x55ae49,strip=0x293926,cream=0xffecaf;
   box(body,0,0,-.013,.076,.052,.095,coat,-.17);
   box(body,0,.024,-.01,.059,.016,.073,0x9ac748,-.17);
   box(body,0,-.017,-.009,.061,.026,.078,cream);
   // Keep the toe pads on the rock during the crouch. Extend the hind
   // limbs at takeoff and reach forward with the forefeet on the dive.
   for(const side of [-1,1]){
     const thigh=side*.048;
     box(body,thigh,-.008,-.029-.024*air,.029,.033,.068,coat,-.26+.46*air,side*.36);
     box(body,thigh,-.021+.014*fold,-.033-.072*air,.022,.022,.071,0x427837,.15,-side*.39);
     box(body,side*.037,-lift+.006,-.04-.109*air,.023,.012,.057,0x8aa147,-.27*air);
     box(body,side*.045,-.012+.006*fold,.017+.022*air,.016,.018,.059,0x90b653,.7-.36*fold,-side*.32);
     box(body,side*.054,-lift+.007,.046+.027*air,.027,.014,.025,0xd5cb62);
     for(const toe of [-1,1])box(body,side*.055+.01*toe,-lift+.005,.061+.027*air,.009,.01,.015,0xf3d471);
     box(body,side*.039,.008,.005,.006,.013,.06,strip,-.13)
   }
   const look=.26*sin(1.1*t+p)*(1-fold)*(1-air);
   pose.position.set(0,.016+.004*gulp,.035);pose.scale.setScalar(1);
   pose.rotation.set(-.08-.19*gulp+.07*fold,look,0);pose.updateMatrix();
   head.multiplyMatrices(body,pose.matrix);
   box(head,0,0,0,.089,.042,.064,coat);
   box(head,0,.019,.002,.07,.015,.046,0xb6d758);
   box(head,0,-.007,.031,.078,.009,.008,strip);
   box(head,0,-.017,.017,.081,.015,.036,cream);
   box(head,0,-.029-.008*gulp,.012+.009*gulp,.055+.01*gulp,.024+.032*gulp,.044+.032*gulp,0xffdc7a);
   box(head,0,-.026-.006*gulp,.032+.028*gulp,.044,.016+.019*gulp,.01,0xffefb9);
   const open=smooth(.0,.087,abs((t+p)%4.65-2.26));
   for(const side of [-1,1]){
     box(head,side*.02,.006,.032,.006,.006,.005,strip);
     box(head,side*.044,.003,-.002,.006,.013,.062,strip);
     box(head,side*.034,.024,.009,.027,.031,.033,coat);
     if(open>.01){
       box(head,side*.038,.024,.017,.024,.024*open,.026,strip);
       box(head,side*.04,.024,.02,.022,.019*open,.023,0xf9be45);
       box(head,side*.041,.024,.021,.024,.01*open,.024,0x1e1b15);
       box(head,side*.052,.03,.031,.006,.006*open,.006,0xfffadc)
     }
   }
 }
 let px,pz,last=-1,scan=-1,shots=0,quiet=0;
 return (weather,darkness)=>{
   const t=s.time,shot=t>=last&&s.shots>shots;
   const light=smooth(.09,.42,darkness)*smooth(.82,.38,weather.rain)*smooth(.22,.02,weather.snow);
   const i=round(s.x/2),j=round(s.z/2);
   if(last>t||!light&&sites.size){scan=-1;quiet=0;sites.clear();cache=new WeakMap()}
   if(shot)quiet=t+7;
   last=t;shots=s.shots;mesh.count=0;mesh.visible=false;
   if(!light){scan=-1;return}
   // A two-metre lattice covers the one-metre margins of coverNear.
   // Recheck occasionally as the terrain streams in around the camera.
   if(i!==px||j!==pz||t>=scan){
     px=i;pz=j;scan=t+1.3;sites.clear();
     for(let u=i-3;u<=i+3;u++)for(let v=j-3;v<=j+3;v++){
       for(const b of view.coverNear(u*2,v*2)){
         if(!cache.has(b))cache.set(b,perch(view,b));
         const f=cache.get(b);
         if(f)sites.add(f)
       }
     }
   }
   for(const f of sites){
     const d=hypot(s.x-f.x,s.z-f.z);
     if(d>6.5)continue;
     const stealth=s.track||s.crouch;
     let alarm=shot||d<(stealth?.92:1.79+s.run*1.31);
     for(const a of view.uniforms.passers.value)if(a.w>.08&&hypot(f.x-a.x,f.z-a.y)<.68+a.w)alarm=true;
     if(f.hide>=0){
       if(t<f.hide||alarm||d<(stealth?1.7:2.7)||hypot(s.x-f.x-f.dx,s.z-f.z-f.dz)<1.52)continue;
       f.hide=-1;f.returning=t;f.next=0
     }
     let x=f.x,y=f.y,z=f.z,fold=0,air=0,pitch=0,turn=1.45;
     if(f.returning>=0){
       // The eyes break the surface before a short leap back up the
       // bank. Reverse the arc so the return clears the same stones.
       const age=t-f.returning,flight=clamp(age-.52,0,f.flight),u=flight/f.flight;
       const left=f.flight-flight;
       x+=f.dx*(1-u);z+=f.dz*(1-u);
       y+=left*(f.speed-4.905*left)-.12*smooth(.25,0,age)-.039*smooth(.53,.29,age);
       air=smooth(0,.11,u)*smooth(1,.84,u);
       const settle=age-.52-f.flight;
       pitch=air*atan2(f.speed-9.81*left,1.16/f.flight)*.84;
       fold=.64*smooth(-.08,0,settle)*smooth(.19,.035,settle);
       turn+=(PI-1.45)*smooth(.47,.08,settle);
       if(settle>.47)f.returning=-1
     }else if(f.leap>=0||alarm&&light>.18){
       if(f.leap<0){f.leap=t;f.voice=-10}
       const age=t-f.leap;
       fold=smooth(0,.147,age);
       turn*=1-fold;
       const flight=max(0,age-.167),u=flight/f.flight;
       if(u>=1){
         if(u<1.5)land(x+f.dx,z+f.dz,.52);
         f.hide=t+6+5*f.k;f.leap=-1;continue
       }
       x+=u*f.dx;z+=u*f.dz;y+=flight*(f.speed-4.905*flight);
       air=smooth(0,.12,u);fold*=1-air;
       pitch=air*atan2(9.81*flight-f.speed,1.16/f.flight)*.84
     }else if(!f.next)f.next=t+.76+.94*f.k;
     else if(t>=f.next&&light>.54&&d<4.9&&t>=quiet&&!c.awaitDeparture&&!c.journey.busy){
       f.voice=t;f.next=t+5.9+4.3*f.k;quiet=t+2.8;
       call(x,z,f.variant)
     }
     const k=light*smooth(6.5,4.6,d)*(.91+.23*f.k);
     if(k>.04&&mesh.count+parts<=mesh.instanceMatrix.count)paint(f,x,y,z,t,k,fold,air,pitch,turn)
   }
   mesh.visible=mesh.count>0;
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
}
