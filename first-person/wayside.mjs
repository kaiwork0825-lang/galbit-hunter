import {group} from '../art/hunter/voxel.mjs';
import {Blocks} from './blocks.mjs';
import {hearth} from './campfire.mjs';
import {height,max,abs} from './land.mjs';

// A public fire belongs to the villagers, independent of the player's
// outposts. Keep these positions in 3D metres, level with the stone bed.
export function wayside(view,c){
 const settlements=Villagers.houses.map(({x,y,zone})=>{
   const pit={x:x/8+(zone===2||zone===4||zone===7?2.91:-2.82),z:y/8+4.72};
   const p={zone,name:Districts.areas[zone].village+' 모닥불'};
   const node=group(view.scene,p.name);
   const base=max(.018,height(pit.x,pit.z));
   const form=new Blocks(node,view.material,p.name);
   hearth(form,pit.x,pit.z,base,false);
   form.reset();form.flush();
   view.shadow(pit.x,pit.z,1.07,1.039,.59);
   return {node,p,pit,base,level:1,lit:false}
 });
 const all=settlements.slice();
 function near(x=c.hero.x,y=c.hero.y,r=3.55){
   if(c.tutorial)return null;
   const u=x/8,v=y/8;
   let result=null,best=r*r;
   for(const a of all){
     if(!a.lit)continue;
     const dx=a.pit.x-u,dz=a.pit.z-v,d=dx*dx+dz*dz;
     if(d<best){result=a;best=d}
   }
   return result
 }
 function update(){
   c.outdoors?.fire.draw();
   for(const a of settlements){
     const {zone}=a.p;
     a.lit=a.node.visible=!c.tutorial&&Districts.open(c,zone)&&
       abs(c.hero.x/8-a.pit.x)<99&&abs(c.hero.y/8-a.pit.z)<99
   }
 }
 return c.fires={near,update,all,settlements}
}
