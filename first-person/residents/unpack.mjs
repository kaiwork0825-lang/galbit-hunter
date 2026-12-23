import {T,material} from '../../art/hunter/voxel.mjs';

// Each outside rectangle is seven bytes: a corner on the half-block grid,
// its two spans, and a 16-bit colour/normal pair. No hidden voxels travel
// to the browser. All articulated joints keep their original local frame.
function surface(data,palette){
 const src=atob(data),count=src.length/7;
 const pos=new Float32Array(count*12),normal=new Float32Array(pos.length),rgb=new Float32Array(pos.length);
 const indices=new Uint16Array(count*6);
 for(let i=0;i<count;i++){
   const k=i*7,code=src.charCodeAt(k+5)+256*src.charCodeAt(k+6);
   const c=3*(code>>3),d=(code&7)>>1,sign=code&1?-1:1;
   const u=(d+1)%3,v=(d+2)%3;
   for(let a=0;a<4;a++){
     const t=i*12+3*a;
     for(let j=0;j<3;j++){
       pos[t+j]=(src.charCodeAt(k+j)-128)*.5;
       rgb[t+j]=palette[c+j]
     }
     if(a===1||a===2)pos[t+u]+=src.charCodeAt(k+3)*.5;
     if(a>=2)pos[t+v]+=src.charCodeAt(k+4)*.5;
     normal[t+d]=sign
   }
   const b=4*i,t=6*i;
   indices[t]=indices[t+3]=b;
   indices[t+1]=b+(sign>0?1:2);indices[t+2]=b+(sign>0?2:1);
   indices[t+4]=b+(sign>0?2:3);indices[t+5]=b+(sign>0?3:2)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.BufferAttribute(normal,3));
 geo.setAttribute('color',new T.BufferAttribute(rgb,3));
 geo.setIndex(new T.BufferAttribute(indices,1));geo.computeBoundingSphere();
 return new T.Mesh(geo,material)
}
export function wardrobe({parts,palette,people}){
 const rgb=new Float32Array(Uint8Array.from(atob(palette),c=>c.charCodeAt(0)).buffer);
 return i=>{
   const nodes=[];
   for(const [parent,name,x,y,z,sx,sy,sz,mesh]of people[i]){
     const o=mesh==null?new T.Group():surface(parts[mesh],rgb);
     o.name=name;o.position.set(x,y,z);o.scale.set(sx,sy,sz);
     if(o.isMesh)o.castShadow=o.receiveShadow=true;
     nodes[parent]?.add(o);nodes.push(o)
   }
   return nodes[0]
 }
}
