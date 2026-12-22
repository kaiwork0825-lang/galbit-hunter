import {T,V} from '../art/hunter/voxel.mjs';

// Bind once per skeleton. The moving pivots, rather than the projected
// outline, carry both targets through a head turn, a stride and a dive.
// Coordinates below are in each animal's modelling grid.
export function anatomyFor(rig,kind,shape){
 const spine=rig.getObjectByName('Spine'),chest=spine||rig.getObjectByName('Chest');
 const poll=rig.getObjectByName('Poll'),head=poll||rig.getObjectByName('Skull')||rig.getObjectByName('Head');
 if(!head||!chest)return null;
 const croc=kind==='croc';
 const skull=croc?[3.46,4.7,5.29,3.98,6.39]:poll?[.47,1.24,4.69,4.55,5.47]:[.65,1.76,5.27,4.96,6.16];
 const heart=shape?[-shape[3]*(croc?.087:.186),shape[1]*.49,shape[2]*.44,shape[3]*.437,shape[1]*.218]:
   poll?[26.3,10.6,4.16,4.48,4.67]:[-1.84,8.76,4.12,4.38,4.18];
 return {head,chest,skull,heart}
}

const inverse=new T.Matrix4(),p=V(),v=V();
// Test only a short continuation from the actual first surface. A ray
// through a hind leg must not claim the skull at the far end of the rig.
function enters(bone,[y,z,rx,ry,rz],point,dir,depth){
 inverse.copy(bone.matrixWorld).invert();
 p.copy(point).applyMatrix4(inverse);
 v.copy(dir).transformDirection(inverse);
 p.set(p.x/rx,(p.y-y)/ry,(p.z-z)/rz);
 v.set(v.x/rx,v.y/ry,v.z/rz);
 const t=Math.max(0,Math.min(depth,-p.dot(v)/v.lengthSq()));
 return p.addScaledVector(v,t).lengthSq()<=1
}

export function zoneAt(d,hit,dir){
 const b=d.zones;
 if(!b)return 'body';
 const kind=d.a.kind,croc=kind==='croc';
 if(enters(b.head,b.skull,hit.point,dir,croc?24:15.2))return 'head';
 if(enters(b.chest,b.heart,hit.point,dir,croc?14.65:16.35))return 'heart';
 if(d.rig.worldToLocal(p.copy(hit.point)).y<d.h*.52&&!croc)return 'limb';
 return 'body'
}
