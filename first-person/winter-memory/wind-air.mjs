import {T,V} from '../../art/hunter/voxel.mjs';
import {sin,cos,smooth,min,PI,rng,height} from '../land.mjs';

// Breath leaves the edge of the scarf, then drifts independently of
// the head. A small spray at the toe belongs to the same footfall as
// the sound. Both stay in world space during the exchange of places.
export function winterAir(root,plan){
 const temp=new T.Object3D(),r=rng(6127),mouth=V(),along=V(),mist=[],chips=[];
 const {ax,az,side}=plan,wx=-ax*.51-az*.403*side,wz=-az*.51+ax*.403*side;
 function pool(name,n,opacity,color){
   const m=new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false});
   const a=new T.InstancedMesh(new T.BoxGeometry(),m,n);
   a.name=name;a.frustumCulled=false;a.count=0;
   a.instanceMatrix.setUsage(T.DynamicDrawUsage);
   root.add(a);return a
 }
 const vapour=pool('목도리 위로 피는 입김',24,.089,0xf6fbff);
 const frost=pool('앞코에 흩어지는 눈',42,.87,0xe1f2ff);
 function put(m,x,y,z,size,wide,spin){
   if(m.count>=m.instanceMatrix.count)return;
   temp.position.set(x,y,z);temp.scale.set(size*wide,size,size*.83);
   temp.rotation.set(spin*.37,spin,spin*.71);
   temp.updateMatrix();m.setMatrixAt(m.count++,temp.matrix)
 }
 function scatter(p,packed,j,t){
   const sign=j%2?1:-1;
   for(let k=0;k<(packed?3:7);k++){
     const dir=k%3===2?-sign:sign;
     const d=.16+.15*r(),across=dir*(.113+.046*r()),speed=.8*r()-.17,lateral=dir*(.26+.65*r());
     const x=p.x+ax*d-az*across,z=p.z+az*d+ax*across;
     chips.push({x,z,y:height(x,z)+.015,vx:ax*speed-az*lateral,vz:az*speed+ax*lateral,
       vy:(.82+.96*r())*(packed?.69:1),size:(.014+r()*.031)*(packed?.71:1),t:t+r()*.055})
   }
 }
 let next=1.746,spoke=0;
 function update(a,head){
   const t=a.age,w=t-a.stop,j=t-a.give;
   if(w>2.871&&spoke===0){spoke++;next=t}
   if(j>1.17&&spoke===1){spoke++;next=t}
   if(head&&t>=next){
      next=t+2.49+.742*r();
      mouth.set(0,1.36,10.28).applyMatrix4(head.matrixWorld);
      along.set(0,-.18,1).transformDirection(head.matrixWorld);
      for(let i=0;i<8;i++)mist.push({x:mouth.x,y:mouth.y,z:mouth.z,dx:along.x,dz:along.z,
         size:.123+.075*r(),k:i*2.411,t:t+i*.048,l:1.03+r()*.423})
   }
   vapour.count=0;frost.count=0;
   for(let i=mist.length-1;i>=0;i--){
     const p=mist[i],dt=t-p.t,f=dt/p.l;
     if(f>=1){mist.splice(i,1);continue}
     if(dt<=0)continue;
     const d=.357*smooth(-.19,.77,f),wind=dt*(.44+.53*f);
     const size=p.size*sin(f*PI)**.78;
     put(vapour,p.x+d*p.dx+wx*wind+.071*f*sin(p.k),p.y-.073*sin(f*PI)+.178*f*f+.055*cos(p.k),
        p.z+d*p.dz+wz*wind+.089*f*cos(p.k),size,1.23,p.k+dt*.37)
   }
   for(let i=chips.length-1;i>=0;i--){
     const p=chips[i],dt=t-p.t;
     if(dt<0)continue;
     const x=p.x+dt*p.vx,z=p.z+dt*p.vz,y=p.y+p.vy*dt-4.91*dt*dt;
     if(dt>.439||y<height(x,z)){chips.splice(i,1);continue}
     put(frost,x,y,z,p.size*min(1,dt*47),.94,dt*13+p.x)
   }
   for(const m of [frost,vapour]){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true}
 }
 function dispose(){for(const m of [frost,vapour]){m.dispose();m.material.dispose()}}
 return {scatter,update,dispose}
}
