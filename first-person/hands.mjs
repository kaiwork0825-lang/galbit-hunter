import {T,V,group,vox} from '../art/hunter/voxel.mjs';
import {clamp,smooth,sin} from './land.mjs';
import {provisions} from './provisions.mjs';
import {dressing} from './dressing.mjs';

// View-space metres. The wrist follows the object, while the sleeve points
// from the elbow to the wrist rather than pivoting with the fingers.
function arm(parent,side){
 const palm=group(parent,side>0?'Right hand':'Left hand');
 const grip=group(palm,'Grip'),cup=group(palm,'Open palm');
 const sleeve=group(parent,'Waxed jacket');
 const skin='e69b61',light='ffc27e',shade='ae633e',leather='663728',edge='3e2223';
 const v=vox(sleeve,'Sleeve and cuff',0,0,0,.00365);
 v.b(-14,-70,-14,14,-24,14,'be501b',6).b(-13,-48,-13,13,-21,13,'da6117',6)
  .b(-13,-36,-13,13,-25,13,'ec771a',5).b(-13,-25,-13,13,-22,13,'9d401a',5)
  .b(-12,-22,-12,12,-12,12,'f2861f',4).b(-11,-15,-11,11,-12,11,'ffad37',4)
  .b(-10,-12,-10,10,-3,10,edge,4).b(-11,-10,-11,11,-5,11,leather,4)
  .b(-10,-5,-10,10,1,10,'8b4a2a',4);
 for(const d of [-1,1]){
  v.b(-4,-10,11*d-1,4,-5,11*d+1,'d78b37').b(-3,-9,11*d-1,3,-6,11*d+1,edge)
   .b(-3,-8,11*d-1,1,-7,11*d+1,'ffc964');
  for(let j=0;j<3;j++)v.b(11*d-1,-8,-6+j*5,11*d+1,-7,-5+j*5,'e8a449')
 }
 v.build();
 const fist=vox(grip,'Fingerless glove',0,0,0,.004);
 fist.b(-6,-12,-7,11,9,6,edge,4).b(-5,-11,-7,11,8,6,leather,3);
 for(let i=0;i<4;i++){
  const y=-10+i*5,x=i===0?-7:-9;
  fist.b(x,y,1,10,y+5,8,edge,2).b(x,y+1,2,10,y+5,8,leather,2)
   .b(x+1,y+2,7,6,y+4,8,'965132').b(x-2,y+1,-4,x+2,y+5,6,shade,2)
   .b(x-2,y+2,-4,x+2,y+5,5,skin,1);
 }
 fist.b(-9,5,-7,-3,11,3,shade,1).b(-10,6,-6,-4,12,2,skin,1)
  .b(-9,10,-6,-4,12,0,light,1).build();
 const open=vox(cup,'Palm and fingers',0,0,0,.004);
 open.b(-10,-9,-7,11,0,13,edge,3).b(-10,-8,-8,11,0,13,leather,3)
  .b(-9,-4,-8,10,0,11,'97502b',2).b(-7,-6,10,7,-1,13,leather,1);
 for(let i=0;i<4;i++){
  const x=-10+5*i,z=[-17,-18,-17,-14][i];
  open.b(x,-7,z+2,x+5,0,-5,edge,1).b(x,-6,z+2,x+5,1,-5,leather,1)
   .b(x,-4,z,x+5,3,z+6,shade,1).b(x,-2,z,x+5,4,z+5,skin,1)
   .b(x+1,3,z+1,x+4,4,z+4,light);
 }
 open.b(-12,-5,3,-6,3,12,leather,1).b(-13,1,4,-8,6,11,shade,1)
  .b(-13,3,4,-8,7,11,skin,1).b(-12,6,5,-9,7,9,light).build();
 grip.scale.x=cup.scale.x=side;
 const up=V(0,1,0),elbow=V(.357*side,-.486,-.055),axis=V();
 const clenched=V(.021*side,-.047,.003),openWrist=V(.018*side,-.033,.036);
 function place(position,rotation,closed=false){
  palm.visible=sleeve.visible=true;
  palm.position.copy(position);palm.quaternion.copy(rotation);
  grip.visible=closed;cup.visible=!closed;
  sleeve.position.copy(closed?clenched:openWrist).applyQuaternion(rotation).add(position);
  axis.subVectors(sleeve.position,elbow);
  sleeve.scale.y=clamp(axis.length()/.255,.92,2.5);
  sleeve.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 function rest(){palm.visible=sleeve.visible=false}
 return {place,rest}
}

export function hands(scene){
 const root=group(scene,'Field hands'),left=arm(root,-1),right=arm(root,1);
 const food=group(root,'Provisions'),items=provisions(food);
 const work=group(root,'Leatherwork'),dress=dressing(work,left,right);
 const pos=V(),q=new T.Quaternion(),euler=new T.Euler();
 const droplets=Array.from({length:7},(_,i)=>
   vox(food,'Drop',0,0,0,.002).b(-1,-1,-1,1,2,1,i%2?'a9ebea':'71c6cf').build());
 function palm(hand,x,y,z,tilt,turn,roll){
  pos.set(x,y,z).applyQuaternion(food.quaternion).add(food.position);
  q.setFromEuler(euler.set(tilt,turn,roll,'YXZ')).premultiply(food.quaternion);
  hand.place(pos,q)
 }
 function provision(a){
  const t=a.time,remaining=a.duration-t,river=a.type==='drink',flask=a.type==='sip';
  const id=river?'drink':a.key,item=items[id];
  const lift=smooth(.055,.32,t)*smooth(0,.24,remaining);
  const tip=smooth(.28,.55,t)*smooth(.16,.41,remaining);
  const beat=sin((t-.36)*14)*tip;
  for(const k in items)items[k].visible=k===id;
  if(flask){
   // Rotate around the lip so that tipping the bottle never moves its
   // mouth away from the hunter. The free hand steadies the base.
   food.rotation.set(.16+tip*1.69+.037*beat,-.14-tip*.26,.08+.23*tip,'YXZ');
   food.position.set(.125-.116*tip,-.355+.397*lift-.103*tip+.004*beat,-.402+.255*tip);
   food.position.sub(pos.set(0,item.userData.lip,0).applyQuaternion(food.quaternion));
   palm(right,.05,.083,.006,.07,-.28,1.34);
   palm(left,-.036,.002,.002,-.05,.21,-.38)
  }else if(river){
   const swallow=smooth(.3,.51,t)*smooth(.08,.29,remaining);
   food.position.set(.015*(1-swallow),-.335+.265*lift-.008*beat,-.386+.23*swallow);
   food.rotation.set(.37+.24*swallow+.04*beat,.01,.02*beat);
   for(const d of [-1,1])palm(d>0?right:left,.036*d,.001,0,-.07,.1*d,.27*d);
   item.scale.y=1-.92*smooth(.5,.08,remaining)
  }else{
   const meat=id==='roast'||id==='char';
   const u=smooth(.31,.61,t)*smooth(.19,.54,remaining);
   food.position.set((meat?.041:.073)*(1-u),-.32+.257*lift-.043*u+.003*beat,-.376+.24*u);
   food.rotation.set(.04+.34*u+.04*beat,-.22+.17*u,.08+.09*u,'YXZ');
   item.userData.bite.visible=t<.586;
   palm(right,meat?.041:.006,0,.003,-.04,-.22,.055);
   if(meat)palm(left,-.045,.001,0,-.04,.18,-.085);
  }
  for(const [i,drop] of droplets.entries()){
   const age=(t-.16-i*.083)% .45;
   drop.visible=river&&age>0&&age<.31&&remaining>.13;
   if(drop.visible)drop.position.set((i%2?1:-1)*(.025+.009*(i%3)),.004-1.85*age*age,.025+.009*(i%2))
  }
 }
 return function draw(s){
  const a=s.meal;
  work.visible=!!s.skin;
  food.visible=!s.skin&&!!a;
  if(!(root.visible=work.visible||food.visible))return false;
  left.rest();right.rest();
  if(work.visible)dress(s.skin,s.t);
  else provision(a);
  return true
 }
}
