import {pivotChest} from './turn-paws.mjs';
// Retain the gait in reserve-fauna, including a lifted toe, a
// lame hind foot and the front paws of a rearing bear. Shorter legs
// get a separate running cycle. Joints are in voxels, floor samples in metres.
import {V} from '../art/hunter/voxel.mjs';
import {sin,cos,min,max,abs,atan2,hypot,clamp,mix,smooth,damp,height,floorY,cell,deck} from './land.mjs';

function limb(hip,s,e){
 const foot=hip.getObjectByName('Foot'),paw=foot.getObjectByName('Paw');
 const knee=-foot.position.y,shin=-paw.position.y;
 if(!paw.geometry.boundingBox)paw.geometry.computeBoundingBox();
 const b=paw.geometry.boundingBox,pad=b.getCenter(V());pad.y=b.min.y;
 return {hip,foot,paw,pad,s,e,knee,shin,off:{},next:{},z:hip.position.z,x:hip.position.x}
}

// The spine follows the broad grade, not every half-metre voxel edge.
// The ankles, on the other hand, need the actual top of each block.
function stone(l,x,z){
 const u=cell(x),v=cell(z);
 if(u!==l.u||v!==l.v){
   l.u=u;l.v=v;
   const y=height(x,z);
   l.floor=y<.09||deck(x,z)?max(0,y,floorY(x,z)):y
 }
 return l.floor
}

const sole=V();
function plant(l,d,dx,dz,dt,reset,tilt,lean,weight){
 const {hip,foot,paw,pad,knee,shin}=l;
 const a=hip.rotation.x,b=foot.rotation.x,r=hip.rotation.z;
 const curl=(a+b+paw.rotation.x)*(l.short?1-weight:1);
 if(l.short){
   paw.rotation.x=curl-a-b;
   hip.scale.y=mix(hip.scale.y,1,weight)
 }
 const run=d.pawRun,gallop=run?.weight||0;
 let stride=d.pace||d.stride;
 const motion=knee*sin(a)+shin*sin(a+b),reach=knee*cos(a)+shin*cos(a+b);
 const drop=reach*cos(r);
 // A support paw must travel backward one full body displacement
 // during stance. Otherwise even a level walk has a visible skid.
 let u=(d.cycle+(l.s>0?.5:0)+(l.e<0?.19:0))%1;
 let stance=.58,flight=clamp((u-stance)/(1-stance));
 let drive=u<stance?u/stance-.5:.5-flight*flight*(3-2*flight);
 if(run){
   const lag=(l.e>0?.5:0)+(l.e*l.s<0?.079:0);
   const phase=(run.phase+2-lag)%1;
   const air=clamp((phase-run.hold)/(1-run.hold));
   const stretch=air?.5-smooth(.079,.921,air)+.143*sin(air*Math.PI*2):phase/run.hold-.5;
   const walk=drive*stance*stride;
   stance=mix(stance,run.hold,gallop);
   stride=mix(stride,run.length,gallop);
   drive=mix(walk,stretch*run.length*run.hold,gallop)/(stride*stance);
   flight=mix(flight,air,gallop);
   if(gallop>.5){u=phase;flight=air}
 }
 const effort=d.rig.userData.limp&&l.s<0&&l.e<0?0:d.walk*weight;
 const home=l.e*(knee*sin(.12)-shin*sin(.1));
 let along=mix(motion,home+drive*stride*stance/d.k,effort);
 let side=mix(reach*sin(r),(knee+shin)*sin(r),effort);
 // Evaluate the sole at its actual horizontal position. The solver
 // below preserves both the fore/aft and the lateral ankle coordinates.
 paw.rotation.z=-r*weight;
 sole.copy(pad).applyQuaternion(paw.quaternion).applyQuaternion(foot.quaternion).applyQuaternion(hip.quaternion);
 const {rig,k}=d;
 const px=hip.position.x+side+sole.x,pz=hip.position.z-along+sole.z;
 let cx=d.x+(px*dz+pz*dx)*k,cz=d.z+(pz*dz-px*dx)*k;
 // As cadence changes on a grade keep a loaded paw on the same
 // snow block. Release on a turn, at a gallop, or just after toe-off.
 const q=d.pivot,step=q?.[l.s*l.e*q.span>0?0:1];
 if(step){
   // Aim the whole sole to its landing, not just the ankle. Both the
   // shoulder and the swing travel on arcs about the same centre.
   const a=px-sole.x,b=pz-sole.z;
   side=a*step.v+b*step.u-hip.position.x;
   along=hip.position.z-b*step.v+a*step.u;
   cx=d.x+(px*step.z+pz*step.x)*k;cz=d.z+(pz*step.z-px*step.x)*k;
 }
 if(step||reset||effort<.92||flight>.22||gallop&&gallop<.882)l.set=false;
 if(l.short&&(reset||effort<=.92))l.planned=0;
 if(l.short&&!run&&effort>.92){
   // Test the next foothold during swing. If it is over a ledge,
   // shorten the reach while the toe is still in the air.
   if(flight>.44){
     const sx=l.x*k,sz=(l.z-home+pad.z)*k+(.5*stance+1-u)*stride;
     const x=d.x+sx*dz+sz*dx,z=d.z+sz*dz-sx*dx;
     const socket=rig.position.y+(l.x*sin(lean)-l.z*sin(tilt))*k;
     let cost=abs(stone(l.next,x,z)-socket),best=0;
     if(cost>.387*d.h*k&&l.e>0){
       for(let i=1;i<=4;i++){
         const r=.061*d.h*k*i;
         const step=abs(stone(l.off,x-dx*r,z-dz*r)-socket)+.23*r;
         if(step<cost){cost=step;best=r}
       }
     }
     l.planned=best*smooth(.44,.89,flight)
   }else if(flight>0||reset||u>.157)l.planned=0;
   if(l.planned&&!l.set){
     along+=l.planned/k;cx-=dx*l.planned;cz-=dz*l.planned
   }
 }

 if(!step&&effort>=.92&&flight<.22){
   if(!l.set&&!flight){l.cx=cx;l.cz=cz;l.set=true;l.edge=!!l.planned}
   if(l.set){
     const ex=l.cx-cx,ez=l.cz-cz;
     if(ex*ex+ez*ez>(l.edge?.218:.089)**2)l.set=false;
     else{
       const lock=smooth(.22,0,flight);
       side+=lock*(ex*dz-ez*dx)/k;along-=lock*(ez*dz+ex*dx)/k;
       cx+=lock*ex;cz+=lock*ez
     }
   }
 }
 if(l.short){
   // A short shoulder has some fore-and-aft travel of its own.
   const slide=along*(.334+.078*gallop)*effort;
   hip.position.z=l.z-slide;along-=slide
 }
 const floor=stone(l,cx,cz);
 if(l.short){
   const clearance=mix(min(.127,.233*d.h*k),(d.kind==='boar'?.318:.519)*d.h*k,gallop);
   const lift=clearance*Math.sin(Math.PI*flight)*effort;
   hip.position.y=mix(hip.position.y,drop-sole.y+lift/k,weight)
 }
 const air=hip.position.y-drop+sole.y;
 let y=floor;
 if(step&&step.arc>.00001){
   if(l.pivot!==q){
     l.pivot=q;
     // Check the path of the pad before lifting it. The step between
     // the two placements is sometimes higher than either landing.
     const at=f=>{
       const x=sin(q.start+q.span*f),z=cos(q.start+q.span*f);
       return stone(l.arc??={},d.x+k*(px*z+pz*x),d.z+k*(pz*z-px*x))
     };
     l.from=at(0);l.to=at(1);
     const lift=(d.kind==='bear'?.149:.103)*(.54+.46*q.reach);
     l.high=max(max(l.from,l.to,at(.125),at(.389),at(.611),at(.875))+.046,(l.from+l.to)*.5+lift)
   }
   y=max(y,mix(step.t<.5?l.from:l.to,l.high,step.arc))
 }else if(!step&&flight>0&&effort>.016){
   // Move along a continuous arc between the last and next planted
   // positions. Sample the next stair before the toe reaches its edge.
   const sx=(l.x+(knee+shin)*sin(r))*k;
   const sz=(l.z-home+pad.z)*k+(.5*stance+1-u)*stride-(l.planned||0);
   const x=d.x+sx*dz+sz*dx,z=d.z+sz*dz-sx*dx;
   const from=l.set?stone(l.off,l.cx,l.cz):stone(l.off,x-stride*dx,z-stride*dz);
   const to=stone(l.next,x,z);
   const lead=clamp((to-from)*1.13,-.129,.129);
   const f=smooth(0,1,flight+4*lead*flight*(1-flight));
   const arc=mix(from,to,f);
   y=mix(y,l.short?max(y-.007,arc):arc,effort)
 }
 if(step||reset||l.level===undefined||gallop>.76&&!flight)l.level=y;
 else{
   l.level=damp(l.level,y,air>.23?44:53,dt);
   l.level=max(y-.007-max(0,air)*k,l.level)
 }
 // A new landing estimate can cross a voxel edge during swing.
 // Ease the sole over the edge without changing the loaded paw's track.
 const target=l.level+.005+max(0,air)*k;
 if(reset||effort<.56||l.y===undefined)l.y=target;
 else if(dt>0){
   const travel=dt*(6.68+4.59*gallop);
   l.y=clamp(target,l.y-travel,l.y+travel)
 }
 const delta=weight*((l.y-rig.position.y)/k-air);
 const socket=weight*(l.x*sin(lean)-(l.short?hip.position.z:l.z)*sin(tilt));
 const down=max(.387*drop,drop+socket-delta);
 const v=clamp(hypot(down,side),reach*.406,Math.sqrt(max(0,(knee+shin-.018)**2-along*along)));
 const bend=-l.e*Math.acos(clamp((v*v+along*along-knee*knee-shin*shin)/(2*knee*shin),-1,1));
 const theta=atan2(along,v)-atan2(shin*sin(bend),knee+shin*cos(bend));
 const angle=atan2(side,Math.sqrt(max(0,v*v-side*side)));
 const j=mix(b,bend,weight);
 hip.rotation.x=mix(a,theta,weight);hip.rotation.z=mix(r,angle,weight);
 foot.rotation.x=j;
 paw.rotation.x=curl-hip.rotation.x-j;paw.rotation.z=-hip.rotation.z*weight;
 if(step){
    paw.rotateY(step.turn);
    if(l.e>0){paw.userData.setDown=step.land;paw.userData.toeTurn=step.turn}
 }
 // Slide the shoulder only by the remainder beyond the knee's reach.
 const dy=(knee*cos(hip.rotation.x)+shin*cos(hip.rotation.x+j))*cos(hip.rotation.z)-drop;
 const downLimit=l.short?(d.kind==='boar'?.482:.396):.379;
 hip.position.y+=clamp(delta+dy,socket-d.h*downLimit,socket+d.h*.343)
}

// The leading pad can still be above a ledge. Wait for either paw
// of this pair to touch, then spend the beat once for both tracks and sound.
export function boundBeat(d,point){
 const b=d.pawRun;
 if(b.foot<0||b.weight<.48||b.phase<0)return -1;
 for(let j=0;j<2;j++){
   const u=b.phase%.5-j*.079;
   if(u<0||u>b.hold)continue;
   const i=j?(b.foot===0?2:1):b.foot;
   const {pad,mesh}=d.soles[i];
   const {x,y,z}=point.copy(pad).applyMatrix4(mesh.matrixWorld);
   const top=height(x,z);
   const ground=top<.09||deck(x,z)?max(top,0,floorY(x,z)):top;
   if(abs(y-ground)>.026)continue;
   b.foot=-1;
   return i
 }
 return -1
}

// Four staggered contacts. One bound opens the body after the push,
// the other brings the hind feet forward under the rib cage.
function bound(d,spine,head,ds,dt,weight,reset){
 const pace=dt>0?ds/dt:0,fox=d.kind==='fox',boar=d.kind==='boar';
 const fast=d.a.state==='run'||d.a.state==='rush';
 if(reset||!weight)d.pawRun=null;
 if(!d.pawRun&&(!(pace>2.12)||!fast||reset||!weight))return;
 const f=d.pawRun??={phase:-.083,blend:0,foot:-1,tail:spine.getObjectByName('Tail')};
 if(dt>0){
   const advance=fast&&pace>1.77;
   const w=damp(f.blend,advance?1:0,advance?21:13,dt);
   if(w<.007){d.pawRun=null;return}
   const rate=(fox?3.54:boar?2.93:4.07)/Math.sqrt(d.size);
   if(advance){
     f.length=clamp(pace/rate,d.stride*.919,d.h*d.k*6.89);
     f.hold=clamp(1.19*d.h*d.k/f.length,.17,.32)
   }
   const step=Math.floor(f.phase*2);
   f.phase+=ds/f.length;
   const landed=Math.floor(f.phase*2);
   if(!advance)f.foot=-1;
   else if(step!==landed)f.foot=landed%2?3:0;
   f.blend=w
 }
 const k=f.weight=f.blend*weight;
 const phase=(f.phase-.137)*Math.PI*2,extend=sin(phase),push=cos(phase);
 const curve=(fox?.113:boar?.044:.062)*extend*k;
 const pitch=(fox?.168:boar?.063:.091)*push*k;
 const bob=extend*extend;
 d.rig.position.y+=d.h*d.k*((fox?.204:boar?.113:.159)*bob-.072)*k;
 spine.rotation.x-=pitch;
 spine.rotation.y*=1-k*.706;
 spine.scale.z=1+curve;
 spine.scale.y-=.472*curve;
 head.rotation.x+=pitch*.763+.073*k*extend;
 head.rotation.y*=1-.79*k;
 if(f.tail){
   f.tail.rotation.x+=k*((fox?.29:.108)+.17*push-.162*extend);
   f.tail.rotation.y*=1-.74*k
 }
 return f
}

export function groundPaws(rig){
 const short=['boar','badger','fox'].includes(rig.name);
 if(!short&&!['bear','wolf','lynx','leopard','tiger','buffalo'].includes(rig.name))return;
 const legs=[];
 for(const s of [-1,1])for(const e of [-1,1]){
   const l=limb(rig.getObjectByName((short?'Leg':'Hip')+s+'/'+e),s,e);
   l.short=short;legs.push(l)
 }
 const spine=rig.getObjectByName(short?'Chest':'Spine'),head=rig.getObjectByName(short?'Head':'Skull');
 const length=abs(legs[0].z),width=abs(legs[0].x);
 let pitch=0,roll=0,level;
 return (d,dt,ds,range,water)=>{
   const w=water||d.dead||d.a.storyAnimal||d.atDen?.active||d.seep?.active||d.scent||d.a.id===10063?0:
      smooth(60*60,43*43,range);
   if(!w){level=undefined;d.pace=0;d.pawRun=null;return}
   const {x,z,yaw,k}=d,dx=sin(yaw),dz=cos(yaw);
   const rise=rig.userData.reared||0;
   let fore=0,rear=0,across=0;
   for(const l of legs){
     const u=x+(l.x*dz+l.z*dx)*k,v=z+(l.z*dz-l.x*dx)*k;
     if(u!==l.lastX||v!==l.lastZ){
       l.lastX=u;l.lastZ=v;l.soil=max(0,floorY(u,v))
     }
     if(l.e>0)fore+=l.soil*.5;
     else rear+=l.soil*.5;
     across+=l.s*l.soil*.5
   }
   const reset=level===undefined||ds>1.37||dt>.28;
   const target=mix((fore+rear)*.5,rear,rise);
   const hill=clamp(atan2(rear-fore,2*length*k),-.607,.607);
   const bank=clamp(atan2(across,2*width*k)*.568,-.289,.289);
   const rate=15+min(12,ds/max(.001,dt)*2.24);
   level=reset?target:damp(level,target,rate,dt);
   pitch=reset?hill:damp(pitch,hill,12,dt);
   roll=reset?bank:damp(roll,bank,10,dt);
   // Shorter steps on steep slopes keep the downhill shoulder in its
   // socket. Both cadence and reach use the same adjusted stride.
   const steep=smooth(.153,.601,hypot(pitch,roll*1.22));
   const span=short?min(d.stride,2.02*d.h*k):d.stride;
   const pace=span*(1-(short?.379:.32)*steep*w*(1-rise));
   d.pace=reset?pace:damp(d.pace,pace,8.5,dt);
   rig.position.y=mix(rig.position.y,level+.005-.093*d.h*k*steep*(1-rise),w);
   const tilt=pitch*w*(1-rise),lean=roll*w*(1-.89*rise);
   if(d.pivot)pivotChest(d,spine,head);
   if(short)bound(d,spine,head,ds,dt,w,reset);
   spine.rotation.x+=tilt;spine.rotation.z+=lean;
   head.rotation.x-=tilt*(.32+.37*d.alert);head.rotation.z-=lean*.749;
   for(const l of legs){
     const amount=w*(short?1:1-smooth(.014,.65,d.rest))*(l.e===1?1-smooth(.001,.122,rise):1);
     if(amount)plant(l,d,dx,dz,dt,reset,tilt,lean,amount)
   }
 }
}
