import {T,V} from '../art/hunter/voxel.mjs';
import {sin,cos,abs,min,max,hypot,PI,atan2,clamp,smooth,damp,angle,scale,height,floorY,wet,obstacleBetween} from './land.mjs';
import {stag,poseStag} from './stag.mjs';
import {mammal,poseMammal} from './mammals.mjs';
import {bird,poseBird} from './cranes.mjs';

// Metres per voxel, centre of the chest, half-width, shadow length, stride.
// All positions, identities, activity and falls belong to the source census.
const shape={
 deer:      [stag,poseStag,.032,29,9,1.03,1.48],
 waterdeer: [stag,poseStag,.022,29,9,.67,1.18],
 boar:      [mammal,poseMammal,.034,18,10,.87,1.12],
 fox:       [mammal,poseMammal,.024,17,6,.52,.91],
 badger:    [mammal,poseMammal,.021,11,8,.46,.62],
 rabbit:    [mammal,poseMammal,.016,10,7,.26,.68],
 crane:     [bird,poseBird,.025,27,7,.41,1.1],
 duck:      [bird,poseBird,.020,10,6,.32,.51]
};

export function wildlife(view,scene){
 const masters=new Map(),active=new Map(),ray=new T.Raycaster(),look=V(),delta=V();
 const circle=new T.CircleGeometry(1,14),ring=new T.RingGeometry(.94,1,28);
 const shadow=new T.MeshBasicMaterial({color:0x241926,transparent:true,opacity:.4,depthWrite:false});
 const wake=new T.MeshBasicMaterial({color:0xfff7ce,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
 const key=a=>a.uid??a;
 let frame=0,clock=0;
 function create(a){
   const {kind,coat}=a,[build,pose,voxel,h,r,length,stride]=shape[kind];
   const variant=kind+'/'+(coat||'');
   if(!masters.has(variant))masters.set(variant,build(kind,coat));
   const rig=masters.get(variant).clone(),body=[],size=a.scale||1;
   const k=voxel*size;
   rig.scale.setScalar(k);
   rig.traverse(o=>{
     if(!o.isMesh)return;
     if(o.name.startsWith('Antler'))o.visible=!(a.bare??Wildlife.bare(a));
     else if(!/Tail|ear|hoof|Flight|Brush|Pinna|Fang|Webbing|Paw/.test(o.name))body.push(o);
   });
   const bird=kind==='crane'||kind==='duck';
   const shade=new T.Mesh(circle,shadow),ripple=bird?new T.Mesh(ring,wake.clone()):null;
   shade.rotation.set(-PI/2,0,0,'YXZ');
   view.scene.add(rig,shade);
   if(ripple){ripple.rotation.x=-PI/2;view.scene.add(ripple)}
   const yaw=(a.face||1)*1.32;
   return {kind,coat,rig,shade,ripple,body,pose:pose(rig),h,r,k,length:length*size,stride,
     yaw,side:1,cycle:0,graze:0,alert:0,walk:0,turn:0,x:a.x/scale,z:a.y/scale,
     at:V(),phase:a.phase||0};
 }
 function remove(d){
   view.scene.remove(d.rig,d.shade);
   if(d.ripple){view.scene.remove(d.ripple);d.ripple.material.dispose()}
 }
 function show(a,dt,dead){
   const x=a.x/scale,z=a.y/scale,eye=view.eye.position;
   if(!shape[a.kind]||Districts.index(a.x,a.y)!==0||(x-eye.x)**2+(z-eye.z)**2>74**2)return;
   const id=key(a);
   let d=active.get(id);
   if(!d||d.kind!==a.kind||d.coat!==a.coat){
     if(d)remove(d);
     d=create(a);active.set(id,d);
   }
   d.frame=frame;
   const {rig,shade,ripple,k,h,r,length}=d;
   if(dead&&!d.dead){
     d.side=sin(atan2(eye.x-x,eye.z-z)-d.yaw)>0?1:-1;
     d.still=clock;
   }
   d.dead=dead;d.a=a;
   const fall=dead?clamp(a.fall??1):0,drop=smooth(.13,.88,fall);
   const fold=smooth(.02,.68,fall),t=(dead?d.still+fall:clock)+d.phase;
   const altitude=dead?(a.altitude||0)*(1-fall*fall):a.flight||0;
   const flight=smooth(0,7,altitude);
   const moving=['walk','run','fly'].includes(a.state);
   const ds=hypot(x-d.x,z-d.z);
   if(!dead){
     if(moving&&(a.vx||a.vy)){
       const dir=atan2(a.vx,a.vy);
       d.yaw+=clamp(angle(dir-d.yaw),-dt*6.5,dt*6.5);
     }
     const listening=a.warning>0||a.state==='alert';
     const turn=angle(atan2(eye.x-x,eye.z-z)-d.yaw);
     d.turn=damp(d.turn,listening?clamp(turn,-1,1):sin(t*.78)*.32,5,dt);
     d.alert=damp(d.alert,listening||a.state==='run'?1:0,7,dt);
     const nibble=a.state==='graze'?.62+.38*sin(t*1.59):.14*max(0,-cos(t));
     d.graze=damp(d.graze,moving||listening?0:nibble,4,dt);
     d.walk=damp(d.walk,moving?1:0,11,dt);
     d.cycle+=min(ds/d.stride,dt*(a.state==='run'?3.8:2.5));
   }
   d.x=x;d.z=z;
   const inWater=wet(x,z),ground=max(0,height(x,z),floorY(x,z));
   const afloat=inWater&&ripple&&!flight;
   const dip=afloat?(a.kind==='duck'?-7.25:-4.4)*k+.008*sin(3.8*t):0;
   const bounce=abs(sin(d.cycle*PI*(a.kind==='rabbit'?1:2)));
   const hop=afloat?0:(a.kind==='rabbit'?.122:.049)*bounce*d.walk*(1-fold);
   const y=ground+.013+hop+altitude/scale+dip*(1-drop)-h*k*.19*fold*(1-drop)+r*k*.94*drop;
   // Compensate for the rotation around the feet so the fallen chest
   // comes to rest at the original dressing location, including on banks.
   const shift=d.side*k*h*drop*.82;
   rig.position.set(x+shift*cos(d.yaw),y,z-shift*sin(d.yaw));
   rig.rotation.set(.061*fold,d.yaw,1.56*drop*d.side,'YXZ');
   d.pose(t,d.walk*(1-fold),d.graze*(1-drop)+.54*drop,d.alert*(1-fold),
     d.turn*(1-fold),d.cycle,.23*d.walk*(1-fold),fold,flight);
   rig.updateMatrixWorld(true);
   d.at.set(0,h,0).applyMatrix4(rig.matrixWorld);
   shade.position.set(x,ground+.019,z);
   shade.rotation.y=d.yaw;
   shade.scale.set(k*(1.39*r+.4*h*drop),length,1);
   shade.visible=!inWater&&altitude<7;
   if(ripple){
     const age=(t*.49)%1;
     ripple.visible=!!afloat&&!dead;
     ripple.position.set(x,.019,z);
     ripple.scale.setScalar(.17+length*1.53*age);
     ripple.material.opacity=.55*(1-age)
   }
 }
 function update(dt=0){
   frame++;clock+=dt;
   for(const a of scene.marks)if(a.alive)show(a,dt,false);
   for(const b of scene.bodies)show(b,dt,true);
   for(const [id,d] of active)if(d.frame!==frame){remove(d);active.delete(id)}
 }
 function center(a){
   const d=active.get(key(a));
   const x=a.x/scale,z=a.y/scale,meta=shape[a.kind];
   if(d?.a===a&&d.x===x&&d.z===z)return d.at.clone();
   const dip=!a.flight&&wet(x,z)?a.kind==='duck'?7.25:a.kind==='crane'?4.4:0:0;
   const y=max(0,height(x,z),floorY(x,z))+(meta?meta[2]*(meta[3]-dip)*(a.scale||1):.5);
   return V(x,y+(a.flight||0)/scale,z)
 }
 function sight(){
   const eye=view.eye.position;
   view.eye.getWorldDirection(look);
   ray.set(eye,look);
   let closest=null;
   for(const d of active.values()){
     if(d.dead||!d.a.alive)continue;
     delta.subVectors(d.at,eye);
     const u=delta.dot(look);
     if(u<0||delta.lengthSq()-u*u>2.85||closest&&u>closest.distance+1.75)continue;
     const hit=ray.intersectObjects(d.body,false)[0];
     if(hit&&hit.point.y>=0&&(!closest||hit.distance<closest.distance))
       closest={a:d.a,point:hit.point,distance:hit.distance}
   }
   return closest&&obstacleBetween(eye,closest.point)===Infinity?closest:null
 }
 return {update,sight,center}
}
