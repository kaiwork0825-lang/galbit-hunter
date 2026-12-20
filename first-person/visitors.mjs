import {T} from '../art/hunter/voxel.mjs';

// Articulated visitors share a box and one draw call per species. Keeping
// the object origin on the animal lets its shadow, reflection and field
// photograph use the same pose. Every pivot is in local voxel units.
export function visitor(view,name,capacity,unit){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),capacity);
 mesh.name=name;mesh.visible=false;mesh.count=0;mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);view.scene.add(mesh);
 const bone=new T.Object3D(),basis=new T.Matrix4(),root=new T.Matrix4(),tone=new T.Color();
 function transform(x,y,z,pitch,yaw,roll,w,h,d){
   bone.position.set(x,y,z);bone.rotation.set(pitch,yaw,roll,'YXZ');bone.scale.set(w,h,d);
   bone.updateMatrix();return bone.matrix
 }
 function begin(x,y,z,yaw=0,pitch=0,roll=0){
   mesh.position.set(x,y,z);mesh.count=0;
   root.copy(transform(0,0,0,pitch,yaw,roll,unit,unit,unit));basis.copy(root)
 }
 function joint(x=0,y=0,z=0,pitch=0,yaw=0,roll=0){
   basis.multiplyMatrices(root,transform(x,y,z,pitch,yaw,roll,1,1,1))
 }
 function part(x,y,z,w,h,d,c,pitch=0,yaw=0,roll=0){
   const m=transform(x,y,z,pitch,yaw,roll,w,h,d).premultiply(basis);
   mesh.setMatrixAt(mesh.count,m);mesh.setColorAt(mesh.count++,tone.setHex(c))
 }
 function end(state){
   mesh.visible=mesh.count>0;mesh.userData.state=state;
   if(!mesh.visible)return;
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {mesh,begin,joint,part,end}
}
