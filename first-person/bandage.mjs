import {T,V,group,vox} from '../art/hunter/voxel.mjs';
import {PI,sin,cos,smooth,hypot} from './land.mjs';

// Work in the left forearm's frame, in metres. Each course overlaps the
// previous one. The roll and right hand follow the moving end of the linen.
export function firstAid(parent,left,right){
 const rig=group(parent,'응급처치'),roll=group(rig,'붕대 뭉치');
 const spool=vox(roll,'두루마리',0,0,0,.00255);
 for(let x=-10;x<10;x++)for(let z=-10;z<10;z++){
   const r=hypot(x+.5,z+.5);
   if(r>10||r<2.64)continue;
   const edge=r<4?'895031':r>9?'d3bd8d':r>6&&r<7?'d8c696':'fff1c1';
   spool.b(x,-8,z,x+1,8,z+1,edge);
   if(r>=9)spool.b(x,-7,z,x+1,7,z+1,'f4e4b5')
 }
 spool.build();
 const band=group(rig,'겹쳐 감은 천');
 const count=48,width=.038,cloth=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),count*2);
 cloth.name='삼베 붕대';cloth.frustumCulled=false;band.add(cloth);
 for(let i=0;i<count;i++){
   cloth.setColorAt(i*2,new T.Color(i%7===3?0xecd9ac:0xffefc4));
   cloth.setColorAt(i*2+1,new T.Color(i%3?0xc5b18a:0xd9c698))
 }
 const tip=group(band,'고정쇠'),pin=vox(tip,'황동 고리',0,0,0,.002);
 pin.b(-4,-6,-1,4,6,1,'97672f').b(-3,-5,1,3,5,2,'ffcd71')
    .b(-2,-2,2,2,2,3,'865633').build();
 const pose=new T.Object3D(),q=new T.Quaternion(),rot=new T.Euler();
 const palm=V(),pt=V(),out=V(),side=V(),front=V(),turn=4*PI;
 function wrap(a,t){
   rig.visible=!!a;
   if(!a)return;
   const u=a.time/a.duration,high=smooth(.0,.172,u)*smooth(1,.862,u);
   const progress=smooth(.138,.807,u);
   const press=smooth(.767,.846,u)*smooth(.961,.879,u);
   const drop=1-high,stroke=sin(progress*turn);
   // Show the cuff, then lower the arm after securing the loose end.
   palm.set(.124-.171*drop+.006*stroke,-.017-.38*drop+.004*sin(t*5)-.008*press,-.448+.092*drop);
   q.setFromEuler(rot.set(-.38,.32,-1.119-.13*stroke+.51*drop,'YXZ'));
   left.place(palm,q,true);
   band.position.copy(left.sleeve.position);
   band.quaternion.copy(left.sleeve.quaternion);
   front.set(0,0,1).applyQuaternion(q.copy(band.quaternion).invert());
   const start=Math.atan2(front.x,front.z)-.46;
   function contact(f){
     const theta=start+turn*f,r=.046+.011*f;
     out.set(sin(theta),0,cos(theta));side.set(out.z,0,-out.x);
     pt.set(out.x*r,-.070-.055*f,out.z*r);
     return theta
   }
   const n=Math.ceil(count*progress);
   cloth.count=n*2;
   for(let j=0;j<n;j++){
     const f=(j+.5)/count,theta=contact(f);
     pose.position.copy(pt);pose.rotation.set(0,theta,-.081,'YXZ');
     pose.scale.set(.0145+.0028*f,width,.004);pose.updateMatrix();cloth.setMatrixAt(2*j,pose.matrix);
     pose.position.y+=.017;pose.position.addScaledVector(out,.0023);
     pose.scale.y=.003;pose.scale.z=.0014;pose.updateMatrix();cloth.setMatrixAt(2*j+1,pose.matrix)
   }
   cloth.instanceMatrix.needsUpdate=true;
   const theta=contact(progress),fall=smooth(.836,1,u);
   tip.visible=u>.84;
   tip.position.copy(pt).addScaledVector(out,.004);
   tip.rotation.set(0,theta,-.08,'YXZ');
   const r=.025-.009*progress;
   roll.visible=u<.831;
   roll.scale.set(r/.025,1,r/.025);
   roll.position.copy(pt).addScaledVector(out,r+.002).addScaledVector(side,.009);
   roll.position.applyQuaternion(band.quaternion).add(band.position);
   roll.quaternion.copy(band.quaternion).multiply(q.setFromAxisAngle(front.set(0,1,0),theta-32*progress));
   palm.copy(pt).addScaledVector(out,r+.034-.016*press).addScaledVector(side,.031);
   palm.y+=.013;
   palm.applyQuaternion(band.quaternion).add(band.position);
   palm.x+=.005+.231*fall;palm.y-=.109*fall;
   q.setFromEuler(rot.set(.061+.24*cos(theta),-.32+.22*stroke,.21-.41*cos(theta)+.35*press,'YXZ'));
   right.place(palm,q,true)
 }
 return {wrap}
}
