import {T,V} from '../art/hunter/voxel.mjs';
import {sin,cos,abs,min,max,hypot,PI,atan2,clamp,mix,smooth,damp,angle,blocked,height,bank,distance,meadow,obstacleBetween} from './land.mjs';
import {stag} from './stag.mjs';

export function quarry(view,s,sound,notice){
 const model=stag(),{rig,eyes}=model,body=[],ray=new T.Raycaster(),look=V(),target=V(),delta=V();
 view.scene.add(rig);
 rig.traverse(obj=>{
  if(obj.isMesh&&!/Antler|Tail|ear|hoof/.test(obj.name))body.push(obj)
 });
 // Keep the contact shadow against each little terrace even at the edge of a slope.
 const shade=new T.Mesh(new T.CircleGeometry(1,14),
  new T.MeshBasicMaterial({color:0x241926,transparent:true,opacity:.41,depthWrite:false}));
 shade.rotation.x=-PI/2;view.scene.add(shade);view.skipReflection.push(shade);
 const d={};
 function reset(){
   Object.assign(d,meadow,{yaw:1.13,y:height(meadow.x,meadow.z),speed:0,cycle:0,graze:0,
    ears:0,walk:0,fear:0,look:0,fall:0,dead:false,packed:false,run:0,rest:0,foot:0,point:0,
    alerted:false,escaped:false,side:1,trail:[],mark:null,hit:null,hitAt:0});
   rig.visible=shade.visible=true;
   animate(0)
 }
 function animate(t){
   const drop=smooth(.14,.88,d.fall),fall=smooth(.03,.64,d.fall);
   const y=d.y+.024+.038*d.walk*abs(sin(d.cycle*PI*2))-.16*fall*(1-drop)+.255*drop;
   rig.position.set(d.x,y,d.z);
   rig.rotation.set(.07*fall, d.yaw, 1.54*drop*d.side,'YXZ');
   model.pose(t,d.walk*(1-fall),mix(d.graze,.62,drop),d.ears*(1-fall),d.look*(1-fall),d.cycle,d.walk*.23,fall);
   if(d.dead){
    for(const e of eyes)e.scale.y=.08;
    rig.updateMatrixWorld(true)
   }
   const x=d.x-.66*drop*d.side*cos(d.yaw),z=d.z+.66*drop*d.side*sin(d.yaw);
   shade.position.set(x,max(height(x,z),d.y)+.024,z);shade.rotation.order='YXZ';
   shade.rotation.y=d.yaw;shade.scale.set(.42+.37*drop,1.01+.18*drop,1);
 }
 function alarm(){
   d.fear=1;d.run=3.7;d.rest=0;d.escaped=true;d.mark={x:d.x,z:d.z};d.trail=[d.mark];
   d.point=0;d.alerted=true;d.foot=0;
   sound('scatter',d);
   notice('별등이가 놀라 달아났어.  새 발자국을 따라가자.',3.3)
 }
 function drop(hit){
   d.dead=true;d.fall=0;d.run=0;d.speed=0;d.alerted=false;d.hitAt=s.time;d.fear=0;
   d.side=sin(atan2(s.x-d.x,s.z-d.z)-d.yaw)>0?1:-1;
   d.mark={x:d.x,z:d.z};d.hit=hit.clone()
 }
 function trot(dt,dist){
   // Pick a clear lane with a preference for travelling away from the hunter.
   const away=atan2(d.x-s.x,d.z-s.z),centre=atan2(-9-d.x,-23-d.z);
   const home=hypot(d.x+9,d.z+23),q=smooth(10,21,home);
   const head=away+angle(centre-away)*q,pace=min(5.45,d.speed+dt*7.8);
   let yaw=d.yaw,best=-1e6;
   for(let i=-10;i<=10;i++){
    const a=head+i*.308,x=sin(a),z=cos(a);
    let k=-abs(angle(a-head))-.82*abs(angle(a-d.yaw));
    for(const n of [.4,1.2,2.4]){
     const u=d.x+x*n,v=d.z+z*n;
     if(bank(u,v)<1.63||blocked(u,v,.58)||v<-43||u<-31||u>22||v>-11){
      k-=12/n;break
     }
    }
    if(k>best){best=k;yaw=a}
   }
   d.yaw+=clamp(angle(yaw-d.yaw),-dt*5.8,dt*5.8);
   d.speed=pace*(1-.88*smooth(.5,1.65,abs(angle(yaw-d.yaw))))*smooth(0,.46,d.run);
   const x=d.x+sin(d.yaw)*dt*d.speed,z=d.z+cos(d.yaw)*dt*d.speed;
   if(bank(x,z)>1.21&&!blocked(x,z,.36)){d.x=x;d.z=z}
   d.cycle+=d.speed*dt*.51;
   if(dist<28&&d.foot<=0){sound('trailStep',d);d.foot=.24}
   d.foot-=dt;
   if(distance(d,d.trail.at(-1))>1.45)d.trail.push({x:d.x,z:d.z});
   if(dist>23)d.run=min(d.run,.58);
   d.run=max(0,d.run-dt);
   if(!d.run){d.speed=0;d.rest=2.5;d.fear=.39;d.mark={x:d.x,z:d.z}}
 }
 function update(dt,playing){
   if(d.packed)return;
   if(d.dead){
     if(d.fall>=1)return;
     const before=d.fall;
     d.fall=clamp(d.fall+dt/1.03);
    if(before<.53&&d.fall>=.53)sound('fall',d);
     animate(d.hitAt+d.fall);
     return
   }
   const dist=distance(d,s),surprise=dist<2.5;
   const towards=angle(atan2(s.x-d.x,s.z-d.z)-d.yaw);
   if(playing&&d.run<=0&&s.skin==null){
     d.rest=max(0,d.rest-dt);
     const moving=s.walk>.2,noise=s.run>.25?24:s.crouch||s.track?6.2:13.4;
     const reach=moving?noise:4.2;
     const sensed=dist<reach&&!d.rest&&obstacleBetween(view.eye.position,{x:d.x,y:d.y+1.22,z:d.z})===Infinity;
     const rate=(.26+.91*(1-dist/reach))*(s.run>.25?2.2:s.crouch||s.track?.58:.88);
     d.fear=clamp(d.fear+dt*(sensed?rate:-.17));
     if(d.fear>=.28&&!d.alerted){
       d.alerted=true;sound('snuffle',d);notice('귀를 세웠어.  잠깐 멈춰 보자.',2.4)
     }
     if(d.fear<.08)d.alerted=false;
     if(d.fear>=1||surprise&&!d.rest)alarm()
   }
   if(d.run>0)trot(dt,dist);
   if(d.escaped){
    for(let i=d.point;i<d.trail.length;i++)if(distance(s,d.trail[i])<2.18)d.point=i+1;
   }
   d.y=damp(d.y,max(0,height(d.x,d.z)),13,dt);
   d.ears=damp(d.ears,d.alerted||d.run>0?1:.06,6,dt);
   const idle=smooth(.54,.95,-sin(.675*s.time+.17));
   d.graze=damp(d.graze,d.ears>.21?0:idle,3.3,dt);
   d.look=damp(d.look,d.alerted?clamp(towards,-1,1):.32*sin(s.time*.78),4.25,dt);
   d.walk=damp(d.walk,d.run>0?1:0,10,dt);
   animate(s.time)
 }
 function sight(){
   if(d.dead)return null;
   target.set(d.x,d.y+1.09,d.z);
   const eye=view.eye.position;
   view.eye.getWorldDirection(look);
   delta.subVectors(target,eye);
   const u=delta.dot(look);
   if(u<0||delta.lengthSq()-u*u>2.85)return null;
   ray.set(eye,look);
   const hit=ray.intersectObjects(body,false)[0];
   if(!hit||obstacleBetween(eye,hit.point)!==Infinity)return null;
   return hit
 }
 function collect(){
  rig.visible=shade.visible=false;d.packed=true
 }
 reset();
 return {model,d,reset,update,sight,drop,alarm,collect}
}
