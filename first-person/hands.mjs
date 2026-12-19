import {T,V,group,vox} from '../art/hunter/voxel.mjs';
import {clamp,smooth,sin,cos,mix,max} from './land.mjs';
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
 open.b(-12,-5,1,-6,3,12,leather,1).b(-13,1,-1,-8,6,10,shade,1)
  .b(-13,3,-3,-8,7,8,skin,1).b(-12,6,-4,-8,8,3,light,1)
  .b(-12,4,-6,-7,7,-1,skin,1).build();
 // A closed fist wraps the knife. Supinating for a scoop moves the
 // thumbs to the outside, and the short little fingers meet at centre.
 grip.scale.x=side;cup.scale.x=-side;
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
 const pulse=(u,rise,hold,fall)=>smooth(-rise,-.025,u)*smooth(fall,hold,u);
 // Motion in camera space follows the same stride as the rifle. At the
 // mouth the hands compensate for most of the hunter's footfall.
 function sway(s,close){
  const w=s.walk*(1-.78*close),p=s.stride;
  food.position.x+=w*.009*cos(p+.23);
  food.position.y+=w*.007*sin(2*p-.36);
  food.position.z+=w*.004*cos(2*p);
  food.rotation.z+=w*.024*sin(p);
 }
 function drinking(s,item,t,remaining,river){
  const lift=smooth(.04,.34,t)*smooth(0,.32,remaining);
  const hold=smooth(.32,.6,t)*smooth(.30,.56,remaining);
  let tip=0,nod=0,empty=0;
  for(const time of s.meal.beats){
   const u=t-time;
   tip+=pulse(u,.32,.08,.38);
   nod+=pulse(u,.075,.015,.13);
   empty+=smooth(-.08,.14,u)/3;
  }
  if(river){
   const scoop=1-lift;
   food.position.set(.012*(1-hold),-.089-.258*scoop+.018*tip-.009*nod,
    -.342+.078*hold+.088*tip);
   food.rotation.set(.25+.12*hold+.18*tip+.036*nod,.022*sin(3*t),.012*cos(6*t));
   sway(s,tip);
   for(const d of [-1,1])palm(d>0?right:left,(.039+.045*scoop)*d,.001,0,-.055,.013*d,.28*d);
   item.scale.setScalar(.03+.97*max(0,1-empty)**.42);
   item.scale.y*=1-.85*empty;
   item.position.set(.002*sin(10*t),-.006-.002*empty,.004*tip);
   for(const [i,dot] of item.userData.glints.entries()){
    const phase=8*t+2.7*i;
    dot.position.set(.031*cos(phase*.36),.0164,.021*sin(phase*.48));
    dot.scale.x=.53+.47*sin(phase);
   }
   item.visible=empty<.999;
  }else{
   // Rotate around the open lip so each gulp tips the base, then lower
   // the canteen a little to catch breath between swallows.
   food.rotation.set(.21+.81*hold+.83*tip+.065*nod,-.14-.22*tip,.12+.17*tip,'YXZ');
   food.position.set(.116-.075*hold-.034*tip,-.355+.396*lift-.094*hold-.012*tip-.005*nod,
    -.403+.147*hold+.125*tip);
   sway(s,tip);
   food.position.sub(pos.set(0,item.userData.lip,0).applyQuaternion(food.quaternion));
   palm(right,.052,.087,.006,.07,-.28,1.34);
   palm(left,-.036,.002,.002,-.05,.21,-.38)
  }
 }
 function eat(s,item,t,remaining){
  const {bone,bites:parts}=item.userData,berry=item===items.berry;
  const lift=smooth(.035,.31,t)*smooth(0,.39,remaining);
  let reach=0,chew=0,shift=0;
  for(const [i,time] of s.meal.beats.entries()){
   const u=t-time,up=pulse(u,.38,.065,.4);
   parts[i].visible=u< -1e-9;
   reach+=up;chew+=pulse(u,.08,.02,.14);
   shift+=up*(i===0?1:i===1?-1:.42);
  }
  const toss=s.meal.toss;
  const gather=smooth(2.73,3.05,t),flick=bone?smooth(toss-.2,toss,t):0;
  const release=bone?smooth(2.63,2.96,t):0;
  const throwing=bone?smooth(toss,toss+.5,t):0;
  const rest=bone?.031:.066;
  const biteY=berry?-.095:bone?-.103:-.117;
  const y=mix(-.103,biteY,reach)-.005*chew-.255*(1-lift);
  food.position.set(rest*(1-reach)+shift*.019,y,-.351+.221*reach+.011*chew);
  food.rotation.set(.13+.21*reach+.06*chew,-.14+.17*shift,.045+.13*shift,'YXZ');
  if(bone){
   food.position.x+=.106*gather+.035*flick;
   food.position.y+=-.039*gather+.081*flick;
   food.position.z+=.087*gather-.148*flick;
   food.rotation.z+=.52*gather-.65*flick;
  }
  sway(s,max(reach,flick));
  if(!bone){
   palm(right,.007,-.001,.003,-.04,-.22,.055+.12*chew);
   return
  }
  // Keep the stripped bone on the hand through the windup. At release
  // its centre of mass follows a parabola while the arm follows through.
  const flight=max(0,t-toss);
  bone.position.set(1.21*flight,.036+flight*(.99-4.905*flight),-1.26*flight);
  bone.rotation.set(3.2*flight,8.6*flight,-13*flight);
  bone.visible=flight<.54;
  const whip=pulse(t-toss-.1,.115,.06,.36);
  palm(right,.050+.055*throwing,.003+.043*whip-.28*throwing,
    .003-.091*whip,-.07+.37*whip,-.19,.19+.24*whip);
  if(release<1)palm(left,-.049-.077*release,.003-.24*release,.003,-.055,.18,-.19)
 }
 function provision(s,a){
  const t=a.time,remaining=a.duration-t,river=a.type==='drink';
  const id=river?'drink':a.key,item=items[id];
  for(const k in items)items[k].visible=k===id;
  if(river||a.type==='sip')drinking(s,item,t,remaining,river);
  else eat(s,item,t,remaining);
  for(const [i,drop] of droplets.entries()){
   const age=(t-.16-i*.083)% .45;
   drop.visible=river&&age>0&&age<.31&&remaining>.63;
   if(drop.visible)drop.position.set((i%2?1:-1)*(.004+.006*(i%3)),.004-2.5*age*age,.047+.009*(i%2))
  }
 }
 return function draw(s){
  const a=s.meal;
  work.visible=!!s.skin;
  food.visible=!s.skin&&!!a;
  if(!(root.visible=work.visible||food.visible))return false;
  left.rest();right.rest();
  if(work.visible)dress(s.skin,s.t);
  else provision(s,a);
  return true
 }
}
