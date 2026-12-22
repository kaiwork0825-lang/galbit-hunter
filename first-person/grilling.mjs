import {T,group,vox,V} from '../art/hunter/voxel.mjs';
import {joint} from './provisions.mjs';
import {sin,cos,PI,clamp,mix,smooth,rng,blocked,height,bridgeY,scale} from './land.mjs';
import {arm} from './hands.mjs';

const feet=[[-.192,-.078],[-.192,.078],[.192,-.078],[.192,.078]];
// Sample the actual voxel tops, not the smoothed walking height. Look for
// room at arm's reach without moving the hunter or lowering a leg into water.
export function cookingSite(s,cover){
 let best,cost=Infinity;
 for(let i=0;i<24;i++){
  const turn=Math.ceil(i/2)*(i%2?1:-1)*PI/12,yaw=s.yaw+turn;
  const sn=sin(yaw),cs=cos(yaw);
  if(Math.abs(turn)>=cost)break;
  for(const reach of [.53,.58,.48,.63]){
   const shift=Math.abs(turn)+4*Math.abs(.53-reach);
   if(shift>=cost)continue;
   const x=s.x+sn*reach,z=s.z-cs*reach;
   if(blocked(x,z,.38))continue;
   const at=([a,b])=>{
    const u=x+cs*a-sn*b,v=z+sn*a+cs*b;
    const bridge=Crossings.at(u*scale,v*scale);
    return bridge?bridgeY-(bridge.approach?.05:.016):height(u,v)
   };
   const legs=feet.map(at),samples=[...legs,at([0,0]),at([0,.08]),at([0,-.08])];
   for(const a of [-.22,0,.22])for(const b of [-.11,.11,.17])samples.push(at([a,b]));
   const min=Math.min(...samples),max=Math.max(...samples);
   if(min<.035||max-min>.10||Math.abs(max-s.y)>.27)continue;
   // A raised lip between the feet and the hunter can hide the front legs.
   // Test the sweep of both sleeves as well as the brazier itself.
   let lip=0,clipped=false;
   for(const a of [-.192,0,.192]){
    const top=at([a,.078]);
    for(const b of [.12,.18,.26,.33])lip=Math.max(lip,at([a,b])-top)
   }
   for(const rock of cover){
    if(rock.top<min+.01)continue;
    const overlaps=(a,b,r)=>Math.abs(x+cs*a-sn*b-rock.x)<rock.w+r&&Math.abs(z+sn*a+cs*b-rock.z)<rock.d+r;
    if(overlaps(0,0,.23)){clipped=true;break}
    for(const side of [-1,1])for(const b of [0,.12,.24,.36,.45]){
     if(rock.top>min+.09&&overlaps(side*(.28+b*.14),b,.11))clipped=true
    }
    if(clipped)break
   }
   if(clipped)continue;
   const score=shift+20*(max-min)+40*lip;
   if(score<cost){cost=score;best={x,z,yaw,y:max+.18,legs,reach}}
  }
 }
 return best
}

export function grilling(view){
 const root=group(view.scene,'Portable grill');
 const left=arm(root,-1,V(-.34,.135,.446)),right=arm(root,1,V(.34,.135,.446));
 const supports=feet.map(([x,z])=>{
  const foot=group(root,'Stove foot',x,0,z);
  vox(foot,'Telescopic leg',0,0,0,.003)
    .b(-5,0,-5,5,24,5,'353443').b(-7,0,-7,7,4,7,'24202b')
    .b(-6,4,-6,6,6,6,'935938').build();
  return foot
 });
 const steel='494858',lip='8a8986',dark='272531',copper='c0793c';
 const rack=vox(root,'Folding brazier',0,0,0,.006);
 rack.b(-33,-18,-16,33,-16,16,dark,3);
 for(const sign of [-1,1]){
  const x=sign*32,z=sign*15;
  rack.b(-32,-18,z-1,32,-7,z+1,steel).b(-32,-8,z-1,32,-6,z+1,lip);
  for(let i=-7;i<=7;i++){
   rack.b(i*4-1,-15,z-2,i*4+1,-10,z+2,dark);
   rack.b(i*4-1,-14,z-2,i*4+1,-12,z+2,i%3?'a33b22':'ef6b1e')
  }
  rack.b(x-1,-18,-15,x+1,-7,15,steel).b(x-1,-8,-15,x+1,-6,15,lip);
  rack.b(x-2,-16,-3,x+2,10,3,dark).b(x-1,-16,-3,x+1,10,3,steel);
  for(const d of [-1,1]){
   const a=d*13;
   rack.b(x-2,-21,a-2,x+2,-6,a+2,dark).b(x-2,-11,a-2,x+2,-9,a+2,copper);
   rack.b(x-2,8,3*d-1,x+2,13,3*d+1,lip)
  }
  rack.b(x-2,-3,-3,x+2,-1,3,copper)
 }
 const random=rng(714);
 for(let i=-7;i<=7;i++)for(let j=-3;j<=3;j++){
  const x=4*i,z=4*j,h=-9+Math.floor(random()*4);
  rack.b(x-2,-16,z-2,x+2,h,z+2,['5c3127','352731','8b3721','37272c'][Math.floor(random()*4)],1);
  rack.b(x-1,h,z-1,x+1,h+1,z+1,random()<.4?'fc6b19':'251f2a')
 }
 rack.build();
 const axle=group(root,'Rotisserie'),spit=vox(axle,'Iron skewer',0,0,0,.004);
 spit.b(-67,-1,-1,65,1,1,lip);
 for(const sign of [-1,1]){
  const x=60*sign;
  spit.b(x-7,-3,-3,x+7,3,3,'774329',1).b(x-7,1,-3,x+7,3,3,'ab6a34',1);
  for(const j of [-6,6])spit.b(x+j-1,-3,-3,x+j+1,3,3,copper)
 }
 spit.b(65,-2,-2,68,12,2,steel).b(66,9,-2,83,13,2,'97512d');
 spit.b(68,8,-3,82,14,3,'b8753e',1).b(81,8,-3,83,14,3,lip);
 spit.build();
 const meat=group(axle,'Roasting meat',0,-.06048,0);
 meat.scale.setScalar(1.68);
 joint(meat,false);
 // Store the cooked colours from the same joint that the hunter eats.
 // Change each piece in place; the marrow bone never chars with the meat.
 const surfaces=[];
 for(const part of meat.userData.bites)part.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const attr=mesh.geometry.attributes.color,done=attr.array.slice();
  attr.setUsage(T.DynamicDrawUsage);
  surfaces.push({attr,done})
 });
 let prevHeat=-1;
 function brown(u){
  const heat=Math.round(u*80)/80;
  if(heat===prevHeat)return;
  prevHeat=heat;
  const amber=smooth(.035,.98,heat),black=smooth(1.015,1.18,heat);
  for(const {attr,done} of surfaces){
   for(let i=0;i<done.length;i+=3){
    const r=done[i],g=done[i+1],b=done[i+2],fat=smooth(.22,.52,g);
    attr.array[i]=mix(mix(.22+.68*r,r,amber),.013+.043*r,black);
    attr.array[i+1]=mix(mix(.024+.083*r+.39*fat,g,amber),.009+.034*r,black);
    attr.array[i+2]=mix(mix(.037+.1*r+.34*fat,b,amber),.013+.025*r,black)
   }
   attr.needsUpdate=true
  }
 }
 const cube=new T.BoxGeometry(),obj=new T.Object3D(),color=new T.Color();
 function batch(n,opacity){
  const m=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1}),n);
  m.frustumCulled=false;root.add(m);return m
 }
 const flame=batch(228,1),steam=batch(26,.21);
 function add(m,x,y,z,w,h,c,a=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,w);obj.rotation.set(a,.67*a,0);
  obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 const glow=new T.PointLight(0xff8427,0,.47,1.6);
 glow.position.set(.018,.006,.036);root.add(glow);
 function coals(t,heat,scorch,lift){
  flame.count=steam.count=0;
  glow.intensity=.115*(.91+.12*sin(9*t)+.1*sin(21*t));
  for(let j=0;j<30;j++){
   const x=.028*(j%10-4.5)+.013*sin(4*j),z=.045*(Math.floor(j/10)-1)+.014*cos(j*6);
   const k=.5+.5*sin(t*(6+j%4)+j*7.42);
   const size=.013+.008*k,dx=.005*sin(8*t+j);
   add(flame,x,-.042,z,size*1.6,.016,k>.3?0xfc4c0b:0xab3011);
   for(let l=0;l<4;l++){
    const h=.006+k*.006;
    add(flame,x+dx*l,-.034+l*h,z,size*(1-l*.21),h+.001,
      [0xffe76a,0xffbd32,0xff7513,0xea3c08][l])
   }
  }
  for(let i=0;i<22;i++){
   const u=(i*.837+t*(.63+.05*(i%7)))%1;
   const x=.119*sin(7.7*i)+u*.026*sin(t*4+i),z=.069*cos(i*1.64);
   add(flame,x,-.017+.166*u,z,.003*(1-u),.006*(1-u),u<.6?0xffed8d:0xff7120,t+i);
   if(!heat)continue;
   const w=(.009+.017*u)*sin(PI*u)*heat;
   add(steam,x*.69+u*.033,.071+.15*u+lift,z*.66,w,w*1.3,scorch?0x46373a:0xffecce,t*.91+i);
   if(i<5&&lift<.01)add(flame,.057*cos(i*4),.011-.051*u*u,.028*sin(i*3),.003,.005,0xffc55e)
  }
  for(const m of [flame,steam]){
   m.visible=m.count>0;
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 const pos=V(),q=new T.Quaternion(),rot=new T.Euler();
 function hand(arm,x,y,z,pitch,yaw,roll){
  pos.set(x,y,z);
  q.setFromEuler(rot.set(pitch,yaw,roll,'YXZ'));
  arm.place(pos,q,true)
 }
 let last;
 return (c,meal)=>{
  const contact=view.uniforms.stove.value;
  // When the hunter chooses to eat immediately, the stove remains on the
  // ground until it passes below the rising camera.
  if(!c&&meal?.from==='fire'&&meal.time<.56&&last){
   axle.visible=false;left.rest();right.rest();
   coals(last.age+meal.time,.2,false,0);
   return
  }
  last=c;
  root.visible=!!c;
  if(!c){contact.w=0;return}
  const {x,y:base,z:forward,yaw,legs}=c.site;
  const t=c.age,show=smooth(.16,.84,t);
  const liftOff=1-show;
  root.position.set(x-.15*sin(yaw)*liftOff,base+.49*liftOff,forward+.15*cos(yaw)*liftOff);
  root.rotation.set(0,-yaw,0);
  contact.set(x,forward,yaw,show**4);
  for(let i=0;i<4;i++){
   const leg=supports[i],depth=base-legs[i];
   leg.position.y=-depth;
   leg.scale.y=(depth-.108)/.072
  }
  const exchange=c.stage==='exchange'?smooth(0,.42,c.time):0;
  const done=c.stage==='exchange'||c.stage==='result'||c.stage==='close'&&!!c.outcome;
  const time=done?c.removedAt:c.stage==='song'?c.time:0;
  const seated=smooth(.26,.69,time),picked=done?smooth(.015,.59,c.stage==='close'||c.stage==='exchange'?1:c.time):0;
  const cooking=time>0||done;
  const approach=1-smooth(0,.41,time);
  const lift=.062*(1-seated)-.181*approach+.045*picked+.008*sin(4*t)*picked;
  const y=mix(.061+lift-.027*approach,-.085,exchange);
  const z=mix(.082*(1-seated)+.365*(1-smooth(.05,.61,time))+.071*picked,.447,exchange);
  const turn=-2*PI*(smooth(.48,2.55,time)+smooth(2.52,4.75,time))+.047*sin(t*5);
  axle.position.set(0,y,z);axle.rotation.x=turn;
  axle.visible=cooking;
  if(cooking)brown(c.outcome==='char'?1.2:clamp(time/Supplies.ending));
  coals(t,smooth(.6,2,time),c.outcome==='char',lift);
  if(!cooking){
   const back=smooth(.75,1.10,t);
   for(const side of [-1,1])hand(side<0?left:right,side*(.222+.053*back),-.058,.045+.365*back,-.26,-side*.32,side*.53)
  }else{
   hand(left,-.241,y-.009,z,-.25+.05*sin(2*t),.1,-.36);
   hand(right,.301,y+.044*cos(turn)-.007,z+.044*sin(turn),-.35+.27*sin(turn),-.22,.28+.21*cos(turn))
  }
 }
}
