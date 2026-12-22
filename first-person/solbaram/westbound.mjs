import {T} from '../../art/hunter/voxel.mjs';
import {flyway} from '../flyway.mjs';

// The ordinary evening flight, scheduled against the shared pause.
// Use a separate flock so entering the memory cannot move today's birds.
export function westbound(root,stage,session){
 const birds=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),144);
 root.add(birds);
 birds.instanceMatrix.setUsage(T.DynamicDrawUsage);
 birds.frustumCulled=false;birds.count=0;
 const item=new T.Object3D(),color=new T.Color();
 function cube(m,x,y,z,w,h,b,c,rx,ry,rz){
   item.position.set(x,y,z);item.rotation.set(rx,ry,rz);item.scale.set(w,h,b);item.updateMatrix();
   m.setMatrixAt(m.count,item.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 const skein=flyway({c:stage},birds,cube,(name,x,z,volume)=>{
   MarshAudio.grove(name,x,z,volume*.733,{x:x*8,y:z*8,ambient:true,session})
 });
 birds.name='산마루를 넘는 기러기';
 return u=>{
   if(u<4.282)return;
   birds.count=0;
   skein(u-6.881,stage);
   if(birds.count){
      birds.instanceMatrix.needsUpdate=true;birds.instanceColor.needsUpdate=true
   }
 }
}
