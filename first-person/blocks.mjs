import {T} from '../art/hunter/voxel.mjs';
import {min,round,floor,cos,sin} from './land.mjs';

export const palette=(s)=>s.split(' ').map(c=>parseInt(c,16));
export function tint(c,f){
 return (min(255,round((c>>16)*f))<<16)|(min(255,round((c>>8&255)*f))<<8)|min(255,round((c&255)*f))
}
export const choose=(list,r)=>list[min(list.length-1,floor(r*list.length))];
export const SOIL=0,BARK=1,CROWN=2,GRASS=3,LAMP=4,WOOD=5,FLAT=6,PINE=8,WET=12;
const corners=[
 [[1,0,0],[1,1,0],[1,1,1],[1,0,1]],
 [[0,0,1],[0,1,1],[0,1,0],[0,0,0]],
 [[0,1,1],[1,1,1],[1,1,0],[0,1,0]],
 [[0,0,0],[1,0,0],[1,0,1],[0,0,1]],
 [[0,0,1],[1,0,1],[1,1,1],[0,1,1]],
 [[1,0,0],[0,0,0],[0,1,0],[1,1,0]]
];
const faces=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
// Static structures are batched into cells so an unseen grove costs no draw calls.
// Palette values stay in sRGB throughout the field pass.
export class Blocks{
 constructor(parent,material,name='marsh',size=24){
  this.node=parent;this.material=material;this.name=name;this.size=size;
  this.cells=new Map();this.meshes=[];this.transform=null;
 }
 chunk(x,z){
  // Streaming tiles already partition their geometry by root position.
  // size=0 keeps overhanging leaves and straw in the same draw call.
  const key=this.size?floor(x/this.size)*4096+floor(z/this.size):0;
  let a=this.cells.get(key);
  if(!a){a={pos:[],n:[],c:[],i:[],w:[]};this.cells.set(key,a)}
  return a
 }
 local(x,y,z,yaw=0){
  this.transform={x,y,z,a:cos(yaw),b:sin(yaw)};return this
 }
 reset(){this.transform=null}
 vertex(m,x,y,z,nx,ny,nz,c,k,wind){
  m.pos.push(x,y,z);m.c.push(c>>16,c>>8&255,c&255,k);m.w.push(wind);
  m.n.push(round(nx*126),round(ny*126),round(nz*126))
 }
 face(x,y,z,w,h,d,idx,c,k=1,wind=0){
  const o=this.transform,m=o?this.chunk(o.x,o.z):this.chunk(x,z),base=m.pos.length/3;
  const [u,v,r]=faces[idx];
  for(const f of corners[idx]){
   const a=x+f[0]*w,b=y+f[1]*h,l=z+f[2]*d;
   if(o)this.vertex(m,o.x+a*o.a+l*o.b,o.y+b,o.z+l*o.a-a*o.b,u*o.a+r*o.b,v,r*o.a-u*o.b,c,k,wind);
   else this.vertex(m,a,b,l,u,v,r,c,k,wind);
  }
  m.i.push(base,base+1,base+2,base,base+2,base+3);
 }
 box(x,y,z,w,h,d,c,k=1,bottom=true,wind=0){
  for(let face=0;face<6;face++)if(bottom||face!==3)this.face(x,y,z,w,h,d,face,c,k,wind);
 }
 brick(x,y,z,w,h,d,c,k=1,bottom=false,wind=0){this.box(x-w*.5,y,z-d*.5,w,h,d,c,k,bottom,wind)}
 cap(x,y,z,w,d,c,k=FLAT,wind=0){this.face(x-w/2,y,z-d/2,w,0,d,2,c,k,wind)}
 // A bent, double-sided sliver, shaded from the root to the tip.
 blade(x,y,z,width,h,yaw,lx,lz,col,wind=.07,kind=GRASS,tip=.34,rootWind=0){
  const m=this.chunk(x,z),a=cos(yaw)*width*.5,b=sin(yaw)*width*.5,base=m.pos.length/3;
  const tx=x+lx,tz=z+lz,dark=tint(col,.71);
  this.vertex(m,x-a,y,z-b,0,.55,0,dark,kind,rootWind);
  this.vertex(m,x+a,y,z+b,0,.55,0,dark,kind,rootWind);
  this.vertex(m,tx+tip*a,y+h,tz+tip*b,0,1,0,col,kind,wind);
  this.vertex(m,tx-tip*a,y+h,tz-tip*b,0,1,0,col,kind,wind);
  m.i.push(base,base+1,base+2,base,base+2,base+3)
 }
 flush(){
  for(const m of this.cells.values()){
   if(!m.i.length)continue;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(m.pos,3));
   geo.setAttribute('normal',new T.Int8BufferAttribute(m.n,3,true));
   geo.setAttribute('tint',new T.Uint8BufferAttribute(m.c,4,true));
   geo.setAttribute('wind',new T.Float32BufferAttribute(m.w,1));
   geo.setIndex(m.i);geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,this.material);mesh.name=this.name;
   mesh.castShadow=!['field','meadow'].includes(this.name);
   this.meshes.push(mesh);this.node.add(mesh)
  }
  this.cells.clear();return this.meshes
 }
}
