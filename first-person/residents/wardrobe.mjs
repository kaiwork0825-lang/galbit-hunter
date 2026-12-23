import {group,vox} from '../../art/hunter/voxel.mjs';
import {portrait} from './faces.mjs';
import {jacket,limbs} from './clothes.mjs';
import {wetlands} from './wetlands.mjs';
import {highlands} from './highlands.mjs';
import {lakeside} from './lakeside.mjs';
import {woodlands} from './woodlands.mjs';
import {equipment} from './gear.mjs';

// Assemble the costume once, before any joint has taken a pose.
export function costume(i,p){
 const rig=group(null,'Resident'+i),waist=group(rig,'Waist',0,15,0);
 // The root turns above the planted boot and ferrule. Unequal horizontal
 // scales here would slide both across the ground as the body rotates.
 rig.scale.set(.032*p.width,.038,.032*p.width);
 waist.scale.z=p.depth/p.width;
 const head=group(waist,'Head',0,18,0);
 const coat=vox(waist,'Jacket',0,-15,0);
 jacket(coat,p);
 [wetlands,highlands,lakeside,woodlands][Math.floor(i/6)](coat,i,p);
 coat.build();
 limbs(rig,waist,i,p);
 portrait(head,i,p);
 const hand=waist.children.filter(o=>o.name==='Palm')[1];
 equipment(rig,hand,i);
 return rig
}
