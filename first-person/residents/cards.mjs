// Offline portraits for the map, conversations and field book. Rasterize
// the very same coloured faces at pixel size, without a browser or GPU.
import {T} from '../../art/hunter/voxel.mjs';
import {cast} from './cast.mjs';
import {lodgeResident} from './person.mjs';

const size=64,width=size*3,height=size*8;
const pigment=new T.Color(),point=new T.Vector3();
function drawPortrait(i,p,put){
 const {rig,pose}=lodgeResident(i,p);
 rig.scale.set(.94*p.width,1,.94*p.width);
 rig.rotation.set(.057,.38,0,'YXZ');
 const head=rig.getObjectByName('Head');
 const waist=rig.getObjectByName('Waist');
 waist.scale.y=1.075;head.scale.set(p.face,p.tall,.91);
 pose(24);head.rotation.set(-.03,.035,0);waist.rotation.set(0,0,0);
 rig.getObjectByName('Mouth').scale.y=.42;
 rig.updateMatrixWorld(true);
 const top=new T.Box3().setFromObject(head,true).max.y;
 const scale=Math.min(2.24,(size-6)/(top-23));
 const depth=new Float32Array(size*size).fill(-1000),colors=new Uint32Array(size*size);
 const project=(pos,k,mat)=>{
   point.fromBufferAttribute(pos,k).applyMatrix4(mat);
   return [size*.46+point.x*scale,2+(top-point.y)*scale,point.z]
 };
 function triangle(a,b,c,color){
   const x1=b[0]-a[0],y1=b[1]-a[1],x2=c[0]-a[0],y2=c[1]-a[1];
   const den=x1*y2-y1*x2;
   if(den>=-.00001)return;
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x3=Math.min(size,Math.ceil(Math.max(a[0],b[0],c[0])));
   const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y3=Math.min(size,Math.ceil(Math.max(a[1],b[1],c[1])));
   for(let y=y0;y<y3;y++)for(let x=x0;x<x3;x++){
     const dx=x+.5-a[0],dy=y+.5-a[1],u=(dx*y2-dy*x2)/den,v=(x1*dy-y1*dx)/den;
     if(u<-.0001||v<-.0001||u+v>1.0001)continue;
     const k=y*size+x,z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);
     if(z>depth[k]){depth[k]=z;colors[k]=color}
   }
 }
 rig.traverse(obj=>{
   if(!obj.isMesh||!['Face','Blink','Smile','Jacket','Sleeve'].includes(obj.name))return;
   const mesh=obj.geometry,A=mesh.attributes,m=obj.matrixWorld;
   for(let j=0;j<mesh.index.count;j+=3){
     const k=mesh.index.getX(j);
     const n=point.fromBufferAttribute(A.normal,k).transformDirection(m);
     const shade=.67+.44*n.z+.19*n.y+.12*n.x;
     const rgb=pigment.fromBufferAttribute(A.color,k).multiplyScalar(shade).getHex();
     triangle(project(A.position,k,m),project(A.position,mesh.index.getX(j+1),m),
       project(A.position,mesh.index.getX(j+2),m),rgb)
   }
 });
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const k=y*size+x;
   const front=Math.max(x>0?depth[k-1]:-1000,x<size-1?depth[k+1]:-1000,depth[k-size]??-1000,depth[k+size]??-1000);
   const rgb=colors[k];
   if(depth[k]<-900)put(x,y,front>-900?0x3d2121:0xffd08a);
   else if(front-depth[k]>3.8)put(x,y,0x472422);
   else put(x,y,rgb)
 }
}
export function sheet(){
 const levels=new Uint8Array(width*height*3);
 for(const [i,p] of cast.entries()){
   const left=(i%3)*size,top=Math.floor(i/3)*size;
   drawPortrait(i,p,(x,y,c)=>{
     const k=((y+top)*width+x+left)*3;
     levels[k]=c>>16;levels[k+1]=c>>8;levels[k+2]=c
   })
 }
 return {levels,width,height}
}
