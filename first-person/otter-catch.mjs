import {V,T} from '../art/hunter/voxel.mjs';
import {abs,atan2,clamp,cos,deck,floorY,height,hypot,max,min,sin,smooth,wet} from './land.mjs';

// The presentation and the original hunt use the same otter. Keep the
// free minnow outside its hit geometry, and hand it to the jaw under water.
const catching=new WeakMap();
// Do not tag an adjacent otter, a submerged fish or a splash just
// outside the lens. Use the measured photograph crop for a field plate.
export function otterPhoto(a,view,bounds){
 const fx=catching.get(a);
 return fx?.(view,bounds)
}
const takeoff=-.468,landing=-.101,grip=.53;
const inside=(x,z)=>wet(x,z)&&height(x,z)<=0&&floorY(x,z)<=0&&!deck(x,z);
function route(view,d,dir){
 const dx=sin(d.yaw),dz=cos(d.yaw),k=d.k/.018;
 const x=d.x+.514*k*dx,z=d.z+.514*k*dz;
 for(const width of [1.297,.884,.575])for(const side of [dir,-dir]){
   const u=width*(side*dz+.312*dx),v=width*(-side*dx+.312*dz);
   let clear=true;
   for(let j=-2;j<=15&&clear;j++){
     const a=x+u*j/14,b=z+v*j/14;
     if(!inside(a,b)||view.coverNear(a,b).some(o=>o.top>.017&&abs(a-o.x)<o.w+.083&&abs(b-o.z)<o.d+.083))clear=false
   }
   if(clear)return {x,z,u,v,side,width}
 }
}
const pulse=(t,start,end)=>sin(Math.PI*clamp((t-start)/(end-start)))**2;
export function fishing(view,d){
 const {rig,mouth}=d,bite=mouth.getObjectByName('Silver fry'),free=bite.clone();
 free.name='수달 앞을 가르는 피라미';free.visible=false;
 free.scale.setScalar(.87*d.k);view.scene.add(free);
 const fin=free.getObjectByName('Minnow tail'),chin=V(),tip=V(),mark=V();
 const head=V(),here=V(),toJaw=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const flip=new T.Quaternion().setFromAxisAngle(up,Math.PI);
 function photo(v,bounds){
   const action=rig.userData.silver;
   if(!action)return;
   const at=action==='leap'?free.position:action==='held'?chin:head.setFromMatrixPosition(mouth.matrixWorld);
   const projected=here.copy(at).project(v.eye);
   const x=.5+.5*projected.x,y=.5-.5*projected.y;
   const {u=0,r=0,crop=1}=bounds||{};
   if(projected.z<0||projected.z>=1||x<u+.012||x>u+crop-.012||y<r+.018||y>r+crop-.018)return;
   if(action==='held'&&mouth.worldToLocal(here.copy(v.eye.position)).z< -1.5)return;
   return action
 }
 const original=d.a;
 catching.set(original,photo);
 const spine=rig.getObjectByName('Spine');
 const tail=Array.from({length:5},(_,i)=>rig.getObjectByName('Switch'+i));
 const legs=[-1,1].flatMap(i=>[-1,1].map(j=>rig.getObjectByName('Hip'+i+'/'+j))).map(leg=>({leg,z:leg.position.z}));
 let last=Infinity,sign=d.yaw<0?-1:1,lane,started,move=0;
 function where(t,p){
   const {x,z,u,v}=lane;
   const f=clamp((grip-t)/(grip+.982));
   const r=f*(.88+.12*f),y=t<takeoff?-.025-smooth(takeoff,-.976,t)*.091:
      t<landing?-.013+4.905*(t-takeoff)*(landing-t):-.013-.14*smooth(landing,grip,t);
   return p.set(x+r*u,y,z+r*v)
 }
 const event=(u,t)=>t>=u&&last<u;
 function pose(t,near){
   const frame=rig.userData,approach=Number.isFinite(t)&&t<grip;
   frame.silver=undefined;
   if(!approach||!near){started=false;free.visible=false}
   else if(!started||last>t){
     sign=-sign;
     lane=t<takeoff?route(view,d,sign):null;
     started=true
   }
   // Turn towards the rising fish before the dive. The pelvis trails the
   // chin. The soles and spine share the small forward push at the strike.
   const track=lane&&approach?smooth(-.997,-.397,t)*smooth(.42,-.218,t):0;
   move=lane&&Number.isFinite(t)?3.78*smooth(-.262,.519,t)*smooth(1.584,.525,t):0;
   spine.position.z=move;
   for(let i=0;i<legs.length;i++){
     const {leg,z}=legs[i],rear=z<0;
     leg.position.z=z+move;
     leg.rotation.x+=(rear?.79:-.49)*pulse(t??3,-.141,.657)-.431*pulse(t??3,.662,1.249)
   }
   if(t==null||!near)return;
   if(track){
     mouth.rotation.y=mouth.rotation.y*(1-.94*track)+lane.side*.603*track;
     mouth.rotation.x-=.122*track;
     spine.rotation.y+=.094*lane.side*track
   }
   const rise=pulse(t,.711,2.49),shake=rise*sin(14*t)*smooth(1.79,1.21,t);
   spine.position.y+=1.21*rise;
   mouth.rotation.x-=.165*rise;
   mouth.rotation.y+=.084*shake;
   mouth.rotation.z+=.171*shake;
   for(let i=0;i<tail.length;i++){
     const joint=tail[i];
     if(!joint)continue;
     joint.rotation.x-=(i===0?.24:.018)*pulse(t,.012+i*.052,1.081+i*.054);
     joint.rotation.y+=sign*.14*pulse(t,-.182+i*.068,.72+i*.068)
   }
 }
 function tick(t,dt,near,splash,drop){
   if(t==null||!near||dt>.29){free.visible=false;last=Infinity;return}
   const frame=rig.userData,first=!Number.isFinite(last)||last>t;
   if(first)last=t;
   const hit=(at,k)=>{
     if(!event(at,t))return;
     const p=where(at,mark);
     splash(p.x,p.z,k,'otter');
   };
   if(lane&&t<grip){
     const p=where(t,free.position);
     const u=t-takeoff;
     const vertical=4.905*(landing-takeoff-2*u);
     const speed=hypot(lane.u,lane.v)/(grip+.982);
     const arc=smooth(takeoff-.117,takeoff,t)*smooth(landing+.17,landing,t);
     free.rotation.set(.228*sin(23*t),atan2(lane.v,-lane.u),arc*atan2(vertical,speed),'YZX');
     if(fin)fin.rotation.y=.52*sin(38*t);
     // Follow the animated mouth through the last submerged centimetres.
     // Offset and angle are both continuous across the grip.
     const close=smooth(.103,grip,t);
     if(close){
       p.lerp(chin.setFromMatrixPosition(bite.matrixWorld),close);
       bite.getWorldQuaternion(toJaw);
       if(lane.side>0)toJaw.multiply(flip);
       free.quaternion.slerp(toJaw,close)
     }
     free.visible=t>-.815;
     if(t>takeoff&&t<landing&&p.y>.024)frame.silver='leap';
     hit(takeoff,.216);hit(landing,.337);
     if(free.visible&&dt>0)view.waterMotion(view.uniforms.clock.value)
   }
   if(t>=.079&&t<.912&&!frame.silver)frame.silver='dip';
   if(bite.visible){
     if(lane&&lane.side>0){
        bite.rotation.y+=Math.PI;
        bite.updateMatrixWorld(true)
     }
     chin.setFromMatrixPosition(bite.matrixWorld);
     if(chin.y>.019&&bite.scale.x>.32)frame.silver='held';
     for(const when of [1.108,1.326,1.563]){
       if(!event(when,t)||chin.y<.021)continue;
       const n=when===1.326?2:1;
       tip.set(n===1?-7:6,-2,0).applyMatrix4(bite.matrixWorld);
       if(tip.y>.006&&inside(tip.x,tip.z))drop?.(tip.x,tip.y,tip.z,n,d.yaw+(n===1?1.25:-1.25))
     }
   }
   last=t
 }
 return {pose,tick,dispose(){catching.delete(original);view.scene.remove(free)}}
}
