import {T,V,group,vox} from '../art/hunter/voxel.mjs';
import {wet,deck,floorY,angle,cos,sin,atan2,clamp,smooth,mix,max,abs} from './land.mjs';

// Source eligibility and the amount collected belong to Supplies. Choose
// a visible patch of water only once, without relocating the hunter.
export function filling(s,a){
 if(a?.type!=='fill')return null;
 if(s.fill?.a===a)return s.fill;
 if(a.spot)return {a,spot:a.spot,lip:V(),dip:false,rise:false};
 let spot,best=Infinity;
 for(const turn of [0,-.15,.15,-.33,.33,-.58,.58,-.84,.84,-1.2,1.2,-1.7,1.7,-2.4,2.4,Math.PI]){
   const yaw=s.yaw+turn;
   for(let reach=.56;reach<=2.62;reach+=.135){
     const x=s.x+reach*sin(yaw),z=s.z-reach*cos(yaw);
     if(!wet(x,z)||deck(x,z)||floorY(x,z)>.003)continue;
     const cost=reach+abs(turn)*1.17;
     if(cost<best){best=cost;spot={x,z,yaw,reach}}
     break
   }
 }
 return {a,spot,lip:V(),dip:false,rise:false}
}

// Project the water contact into the separate hands camera. A source
// outside the field of view remains below the frame, never on dry ground.
export function refillView(fill,eye,yaw,pitch,ground){
 const {a,spot,lip}=fill,t=a.time;
 const crouch=smooth(.015,.495,t)*smooth(a.duration,1.21,t);
 const water=spot?.y??0;
 const h=max(water+.408,ground+.49);
 const offset=spot?angle(spot.yaw-yaw):Math.PI;
 const direct=spot&&abs(offset)<.84;
 const down=direct?-atan2(h-water,spot.reach):-.657;
 eye.position.y=mix(eye.position.y,h,crouch);
 pitch=mix(pitch,down+.137,crouch*.96);
 const forward=direct?spot.reach*cos(offset):0;
 const depth=eye.position.y-water;
 const range=forward*cos(pitch)-depth*sin(pitch);
 const x=direct?spot.reach*sin(offset):0;
 const y=-forward*sin(pitch)-depth*cos(pitch);
 const near=direct&&range>.15&&abs(x/range)<.56;
 fill.surface=!!near;fill.pitch=pitch;
 const k=.526/max(.01,range);
 lip.set(near?x*k:0,near?clamp(y*k,-.288,.007):-.305,-.526);
 return pitch
}

export function flask(parent,left,right){
 const root=group(parent,'수통 보충'),cap=group(root,'나무 마개');
 const cork=vox(cap,'황동 테두리',0,0,0,.002);
 for(let x=-11;x<11;x++)for(let z=-11;z<11;z++){
   const r=(x+.5)**2+(z+.5)**2;
   if(r<36)cork.b(x,-8,z,x+1,0,z+1,'836039');
   if(r<104)cork.b(x,0,z,x+1,5,z+1,r>84?'dd9940':'7a4428');
   if(r<88)cork.b(x,4,z,x+1,6,z+1,r>67?'ffdc83':'925531');
   if(r<20)cork.b(x,5,z,x+1,8,z+1,'eab259')
 }
 cork.build();
 // A thin collar of actual water crosses the rim. Match its normal to
 // the world's horizontal plane after projection into the hands camera.
 const surface=group(root,'수통 입구의 물살');
 const film=new T.Mesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({
   color:0x5e9aa4,transparent:true,opacity:.61,depthWrite:false,side:T.DoubleSide
 }));
 film.rotation.x=-Math.PI/2;surface.add(film);
 const beads=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),34);
 beads.frustumCulled=false;surface.add(beads);
 const glint=new T.Object3D();
 for(let i=0;i<34;i++)beads.setColorAt(i,new T.Color(i%3?0x9bdfed:0xf4fff8));
 const spill=Array.from({length:15},(_,j)=>vox(root,'물방울',0,0,0,.0017)
   .b(-1,-2,-1,2,2,2,j%3?'90d8e5':'f3feea').build());
 const pose=V(),end=V(),turn=new T.Quaternion(),rot=new T.Euler();
 function draw(fill,food,items){
   root.visible=!!fill;
   if(!fill)return;
   for(const k in items)items[k].visible=k==='water';
   const {a,lip}=fill,t=a.time;
   const hold=smooth(.0,.221,t)*smooth(a.duration,1.758,t);
   const dip=smooth(.105,.507,t)*smooth(1.638,1.19,t);
   const plug=smooth(1.473,1.702,t),twist=smooth(1.69,1.81,t);
   const bob=.004*sin(t*12.4)+.002*sin(22.3*t);
   const skim=smooth(.46,.54,t)*smooth(1.34,1.23,t);
   surface.visible=fill.surface&&skim>.015;
   if(surface.visible){
     surface.position.copy(lip);
     surface.position.y-=.011*skim;
     surface.rotation.x=-fill.pitch;
     const light=1-.68*(fill.night||0);
     film.material.color.set(0x5c9ca1).multiplyScalar(light*light);
     beads.material.color.setScalar(light*light);
     film.scale.set(.044*skim,.046*skim,1);
     film.material.opacity=.62*skim;
     beads.material.opacity=.85*skim;
     for(let i=0;i<34;i++){
       const phase=(t*(i<23?2.1:3.4)+i*.691)%1;
       const a=i<23?i*.273:2.4*i;
       const r=i<23?.034+.005*sin(t*18+i):.019+.051*phase;
       const k=i<23?.79+.21*cos(t*12+i*5):sin(phase*Math.PI);
       glint.position.set(cos(a)*r,.003+(i<23?.002*sin(i+t*13):.016*k),sin(a)*r);
       glint.rotation.y=-a;
       glint.scale.set(.0051*k,.0052*k,(i<23?.009:.006)*k);
       glint.updateMatrix();beads.setMatrixAt(i,glint.matrix)
     }
     beads.instanceMatrix.needsUpdate=true
   }
   // The mouth stays at the same surface point as the base rolls up.
   end.set(.031,-.024-.568*(1-hold),-.404).lerp(lip,dip);
   end.y+=dip*bob-.008*skim;end.z-=.022*skim;
   food.rotation.set(.022+.135*dip,-.184+.194*dip,.11+dip*(1.844+.092*sin(t*6.1)),'YXZ');
   food.position.copy(end).sub(pose.set(0,items.water.userData.lip,0).applyQuaternion(food.quaternion));
   const at=(x,y,z)=>pose.set(x,y,z).applyQuaternion(food.quaternion).add(food.position);
   at(.052,.076,.011);pose.x+=.075*dip;pose.y-=.032*dip;
   turn.setFromEuler(rot.set(.11,-.332-.24*dip,.18-1.11*dip,'YXZ'));
   right.place(pose,turn,true);
   pose.set(-.109,-.075-.024*dip-.39*(1-hold),-.374);
   cap.position.copy(pose).lerp(end,plug);
   cap.position.y+=.038*sin(plug*Math.PI);
   cap.quaternion.copy(food.quaternion).slerp(turn.setFromEuler(rot.set(-.16,.22,.32)),1-plug);
   cap.rotateY(twist*1.48);
   pose.set(-.041,-.018,-.007).applyQuaternion(cap.quaternion).add(cap.position);
   turn.setFromEuler(rot.set(-.36+.29*dip,.56-.5*twist,-.33-.51*plug,'YXZ'));
   left.place(pose,turn,true);
   // Separate the last beads of water from the rim as it rises.
   for(const [i,drop] of spill.entries()){
     const u=t-(i<9?.51+.084*i:1.243+.036*(i-9));
     drop.visible=u>=0&&u<(i<9?.153:.28);
     if(!drop.visible)continue;
     if(i<9){
       drop.position.copy(lip);
       drop.position.x+=sin(4*i)*(.017+u*.117);
       drop.position.z+=cos(4*i)*(.014+u*.1);
       drop.position.y+=u*(.48-3.22*u)
     }else{
       drop.position.copy(end);drop.position.x+=.014*sin(3*i)-.102*u;
       drop.position.y-=.015+u*(.181+3.37*u);drop.position.z+=.018*cos(i*2)
     }
   }
 }
 return {draw}
}

// A brief dip into the hill spring. Use the same projected point as
// the ripple until the palms close. During the lift the player is free
// to walk slowly away from the original spot and finish the three seconds.
export function cupAtSpring(s,eye,yaw,pitch){
 const a=s.meal,spot=a.spot,t=a.time;
 const dx=spot.x-s.x,dz=spot.z-s.z;
 const forward=dx*sin(yaw)-dz*cos(yaw),x=dx*cos(yaw)+dz*sin(yaw);
 const direct=smooth(.12,.48,forward)*smooth(.63,.32,abs(x)/max(.4,forward));
 const stoop=smooth(.0,.279,t)*smooth(.917,.336,t)*direct;
 const reach=smooth(.0,.215,t)*smooth(.554,.319,t);
 const depth=eye.position.y-spot.y;
 // Lower a little farther when looking directly at the pool. Never
 // change the stored yaw or pitch, even if the player turns away.
 eye.position.y-=stoop*max(0,depth-.798);
 const high=eye.position.y-spot.y;
 pitch=mix(pitch,-atan2(high,forward)+.12,stoop*.724);
 const range=forward*cos(pitch)-high*sin(pitch),y=-forward*sin(pitch)-high*cos(pitch);
 // Project the palm surface, not the wrist. Match the two cameras'
 // fields of view before applying their different hand and world depths.
 const fov=57+2.4*s.run-1.95*s.tracking;
 const depthAtTop=.512+.014*sin(pitch);
 const k=depthAtTop*Math.tan(28*Math.PI/180)/(max(.12,range)*Math.tan(fov*Math.PI/360));
 const weight=reach*direct;
 const touch=s.cup??={};
 touch.x=x*k;
 touch.y=clamp(y*k,-.322,.033)-.014*cos(pitch);
 touch.pitch=pitch;touch.weight=weight;
 return pitch
}
