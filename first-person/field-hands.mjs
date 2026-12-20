import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';

// Field tools use the same local scale and gloves as the oilcloth in the lodge.
export function fieldBrush(material){
 const brush=(parent,name,x=0,y=0,z=0)=>{
   const node=group(parent,name,x,y,z),b=new Blocks(node,material,name,0);
   const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
   return {node,box,b,finish:()=>{b.flush();return node}}
 };
 return {brush}
}
