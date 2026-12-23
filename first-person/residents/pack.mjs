import {cast} from './cast.mjs';
import {costume} from './wardrobe.mjs';
import {wardrobe} from './unpack.mjs';

// Only used by the standalone builder. Bake rectangle merging, occlusion
// and the exact linear palette once, before anyone approaches a village.
export function pack(){
 const ids=new Map(),palette=[],parts=[],source=cast.map((p,i)=>costume(i,p));
 function part(mesh){
   const {position:p,normal:n,color:c}=mesh.geometry.attributes;
   const data=Buffer.alloc(p.count/4*7);
   for(let j=0,k=0;j<p.count;j+=4,k+=7){
     const t=j*3,d=n.array[t]?0:n.array[t+1]?1:2,u=(d+1)%3,v=(d+2)%3;
     const rgb=[c.getX(j),c.getY(j),c.getZ(j)],key=rgb.join();
     if(!ids.has(key)){ids.set(key,ids.size);palette.push(...rgb)}
     for(let a=0;a<3;a++)data.writeUInt8(128+2*p.array[t+a],k+a);
     data.writeUInt8(2*(p.array[t+6+u]-p.array[t+u]),k+3);
     data.writeUInt8(2*(p.array[t+6+v]-p.array[t+v]),k+4);
     data.writeUInt16LE(8*ids.get(key)+2*d+(n.array[t+d]<0?1:0),k+5)
   }
   const encoded=data.toString('base64');
   const at=parts.indexOf(encoded);
   return at<0?parts.push(encoded)-1:at
 }
 const people=source.map(rig=>{
   const nodes=[];
   rig.traverse(o=>nodes.push(o));
   return nodes.map(o=>[nodes.indexOf(o.parent),o.name,...o.position,...o.scale,o.isMesh?part(o):null])
 });
 const result={people,parts,palette:Buffer.from(Float32Array.from(palette).buffer).toString('base64')};
 // A changed art primitive must never silently become a different model.
 const load=wardrobe(result);
 for(const [i,rig]of source.entries()){
   const other=[];
   load(i).traverse(o=>other.push(o));
   let k=0;
   rig.traverse(o=>{
     const q=other[k++];
     if(o.name!==q.name||!o.position.equals(q.position)||!o.scale.equals(q.scale)||!o.quaternion.equals(q.quaternion))throw Error('Resident joint '+o.name);
     if(!o.isMesh)return;
     for(const key of ['position','normal','color','index']){
       const read=g=>(key==='index'?g.index:g.attributes[key]).array;
       if(!Buffer.from(read(o.geometry).buffer).equals(Buffer.from(read(q.geometry).buffer)))throw Error(o.name+' '+key)
     }
   })
 }
 return result
}
