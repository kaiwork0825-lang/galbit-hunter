import {T,V} from '../art/hunter/voxel.mjs';
import {reach} from '../art/hunter/model.mjs';

// The original puppets have individual shoulder, forearm and palm pivots.
// Tool coordinates are relative to the waist. Grip points use the palms
// after interpolation, so a prop stays attached on the first frame of a reply.
export function grip(waist){
 const joint=name=>waist.children.filter(o=>o.name===name);
 const hands=joint('Palm'),upper=joint('Upper'),lower=joint('Lower');
 function move(i,x,y,z,rx=-.07,ry=0,rz=0){
   const side=i?1:-1,hand=hands[i];
   hand.position.set(x,y,z);hand.rotation.set(rx,ry,rz,'YXZ');
   reach(upper[i],lower[i],V(side*9,12,0),hand.position,V(side*.69,-1,-.73),7.8,7.8,7.7,7.5)
 }
 return {hands,move}
}

// Thin lozenges of netting, cord, coils and small knots in one draw call.
// A single object supplies the transform data for all the stitches.
export function linework(parent,name,count){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),count);
 mesh.name=name;mesh.frustumCulled=false;parent.add(mesh);
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const obj=new T.Object3D(),axis=V(1,0,0),diff=V(),pigment=new T.Color(),colors=[];
 let n=0,dirty=false;
 function put(c){
   if(colors[n]!==c){
     mesh.setColorAt(n,pigment.setHex(c));colors[n]=c;dirty=true
   }
   obj.updateMatrix();mesh.setMatrixAt(n++,obj.matrix)
 }
 function stretch(p,q,width,c,d=width){
   const length=diff.copy(q).sub(p).length();
   if(length<.0001)return;
   obj.quaternion.setFromUnitVectors(axis,diff.multiplyScalar(1/length));
   obj.position.lerpVectors(p,q,.5);obj.scale.set(length+width*.43,width,d);put(c)
 }
 function knot(p,w,h,d,c,angle=0,dy=0){
   obj.position.copy(p);obj.position.y+=dy;
   obj.rotation.set(0,0,angle);obj.scale.set(w,h,d);put(c)
 }
 function finish(){
   mesh.count=n;n=0;mesh.instanceMatrix.needsUpdate=true;
   if(dirty){mesh.instanceColor.needsUpdate=true;dirty=false}
 }
 return {mesh,stretch,knot,finish}
}

export function contact(a){
 const last=new Map();
 return (name,progress,threshold,gain=1)=>{
   const prev=last.get(name);
   last.set(name,progress);
   if(prev===undefined||progress<=prev||progress-prev>.47||
      Math.floor(progress-threshold)===Math.floor(prev-threshold))return;
   MarshAudio.grove(name,a.x/8,a.y/8,gain)
 }
}
