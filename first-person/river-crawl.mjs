import {V,T,sin,cos,abs,min,max,PI,mix} from '../art/hunter/voxel.mjs';

const {sqrt}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x));
const fade=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const down=V(0,-1,0),b=V(),c=V(),v=V(),dir=V(),hinge=V(),knee=V();
const shinAngle=new T.Quaternion(),sole=new T.Quaternion(),angle=new T.Euler();
const lengths=[5,5,4,4,3,2],bones=[.16,.031,.025,.004,.004,-.039];
// Once rolled onto its side the narrower edges of the tail rest
// against the bank. The ridges taper at a different joint per build.
const restingBend=[
 [.358,-.197,-.117,.115,0,-.124],
 [.358,-.197,0,0,0,-.124],
 [.358,-.197,0,.109,-.117,-.124]
];

// The sides of the river are sampled in rig coordinates. Keep the
// torso over the centre, then fit the wrists and tail to individual
// blocks. The attack, damage and AI move in the original world frame.
export function crawl(rig,bed){
 const get=name=>rig.getObjectByName(name),spine=get('Spine'),head=get('Skull');
 const jaw=get('Jaw');
 const tail=lengths.map((_,i)=>get('Switch'+i)),limbs=[];
 for(const s of [-1,1])for(const e of [1,-1]){
   const hip=get('Hip'+s+'/'+e),foot=hip.getObjectByName('Foot');
   limbs.push({s,e,hip,foot,x:hip.position.x,z:hip.position.z,thigh:hip.getObjectByName('Thigh'),
     shin:foot.getObjectByName('Shin'),paw:foot.getObjectByName('Paw')})
 }
 const width=abs(limbs[0].x)+1;
 let level=0,pitch=0,wet=0,load=0,ridge=0,raise=0,turnStep=0,heading,turning=0,spin=0;
 let d,k,dx,dz;
 function ground(x,z){
   const s=d.x+k*(x*dz+z*dx),t=d.z+k*(z*dz-x*dx);
   return (bed(s,t)-d.rig.position.y+.002)/k
 }
 function underChin(){
   let lift=0;
   for(const i of [0,-1,1]){
     // Lower lip, mandibular angle and the rear of the jaw taper at
     // different rates. Use the actual chin and head transforms.
     for(const z of [2,9,16,20,22,23]){
       const x=i*(z===23?width-6:z>9?width-4:width-3);
       b.set(x,-3,z).applyQuaternion(jaw.quaternion).add(jaw.position);
       b.applyQuaternion(head.quaternion).add(head.position);
       b.applyQuaternion(spine.quaternion).add(spine.position);
       lift=max(lift,ground(b.x,b.z)-b.y)
     }
   }
   return lift
 }
 // Two bones point down their own -Y axes. The forefoot and heel
 // keep distinct bend directions with the claws level at contact.
 function place(l,x,y,z,swim,flying,collapse){
   const {hip,foot,paw,thigh,shin,s,e}=l;
   v.set(x,y,z);dir.copy(v).sub(hip.position);
   const span=max(.001,dir.length());
   dir.divideScalar(span);
   const along=clamp((span*span+9)/(2*span),.3,span*.56);
   const bend=sqrt(max(.077,25-along*along));
   hinge.set(s*1.06,.26,-e*1.297);
   hinge.addScaledVector(dir,-hinge.dot(dir)).normalize();
   knee.copy(hip.position).addScaledVector(dir,along).addScaledVector(hinge,bend);
   b.copy(knee).sub(hip.position);
   c.copy(v).sub(knee);
   const first=b.length(),last=c.length();
   hip.quaternion.setFromUnitVectors(down,b.normalize());
   shinAngle.setFromUnitVectors(down,c.normalize());
   foot.quaternion.copy(hip.quaternion).invert().multiply(shinAngle);
   foot.position.y=-first;thigh.scale.y=first/5;
   paw.position.y=-last;shin.scale.y=last/4;
   sole.setFromEuler(angle.set(flying*.277+swim*.51+collapse*.5,
     s*((e>0?.254:.634)+swim*(e>0?2.34:2.31)),s*(.55*swim+.72*collapse),'YXZ'));
   paw.quaternion.copy(shinAngle).invert().multiply(sole)
 }
 return (state,dt,ds,range,inWater)=>{
   d=state;k=d.k;dx=sin(d.yaw);dz=cos(d.yaw);
   const {walk,cycle,a}=d,p=a.pursuit,t=rig.userData.bankTime||0;
   const drop=d.dead?fade(.13,.88,a.fall??1):0;
   const reset=dt>.31||ds>1.3||!rig.userData.fitted;
   const follow=reset?1:1-Math.exp(-max(0,dt)*11);
   const survey=range<50*50&&!inWater&&!drop;
   const warn=p?.stage==='warn',rush=p?.stage==='rush',guard=p?.stage==='guard';
   const brace=warn?fade(.97,.073,p.t):rush?fade(.242,.013,p.burst||0):0;
   const turn=p?.swivel||((a.id||1)%2?1:-1);
   const stride=2*PI*cycle;
   wet+=((inWater?1:0)-wet)*follow;
   const swimming=wet*(1-drop),bank=1-swimming,walking=bank*walk;
   rig.userData.fitted=true;
   // In water the same animal travels farther per tail sweep. Pace
   // controls the rig's animation only, never its approach speed.
   d.pace=d.stride*(1+1.238*swimming);
   const swivel=!reset&&survey&&dt>0?Math.atan2(sin(d.yaw-heading),cos(d.yaw-heading)):0;
   if(dt>0||reset){
     turning+=((guard?min(1,abs(swivel)*.692/max(dt,.001)):0)-turning)*follow;
     turnStep+=abs(swivel)*1.11;
     if(reset)spin=0;else if(abs(swivel)>.0001)spin=Math.sign(swivel)
   }
   heading=d.yaw;
   const crouch=(1-.84*walk)*(1-d.snarl)*bank*(1-drop);
   const behind=survey?clamp(ground(0,-12),-5,5):0,ahead=survey?clamp(ground(0,12),-5,5):0;
   const tilt=clamp((behind-ahead)/24,-.156,.156);
   const target=clamp(max(0,(ahead+behind)*.5),0,3);
   level+=(target-level)*follow;
   pitch+=(tilt-pitch)*follow;
   if(drop){
     rig.rotation.x*=1-drop;
     rig.position.y+=drop*(k*(width-8*.94)-.012)
   }
   const shift=sin(stride)*walking;
   spine.rotation.y=mix(.381*spine.rotation.y,.059*shift,bank);
   spine.rotation.x=spine.rotation.x*(1-.777*crouch)+pitch*(1-drop);
   spine.position.y+=level*(1-drop)-1.046*crouch;
   head.rotation.x+=.043*crouch;
   if(survey){
     const limit=max(6+ahead+11*sin(spine.rotation.x),6+behind-15*sin(spine.rotation.x),6+min(4,ground(0,0)));
     spine.position.y=max(spine.position.y,limit+abs(spine.rotation.z)*(width-3));
     const chin=underChin();
     // Let the upper jaw do more of the opening at the water's edge.
     // The animal keeps its bearing towards the hunter throughout.
     const want=min(.273,chin/22);
     raise=reset?want:max(want,raise*(1-follow));
     head.rotation.x-=raise;
     if(chin>.03)head.position.y+=min(1.812,underChin())
   }else raise=0;
   if(drop){
     spine.rotation.x*=1-drop;
     spine.rotation.z*=1-drop;
     spine.rotation.y*=1-drop;
     head.rotation.y=mix(head.rotation.y,-rig.rotation.z*.064,drop);
     head.rotation.z*=1-drop;
     head.position.x=-drop*.385*rig.rotation.z
   }
   // The trunk stays quiet as the wave travels down the double crest.
   // Coil on the inside before a strike and sweep out as the jaw lunges.
   load+=(brace-load)*(reset?1:1-Math.exp(-max(0,dt)*(warn?12:24)));
   rig.userData.tailLoad=load;
   let run=spine.rotation.y,tx=-19*sin(run),tz=-19*cos(run),ty=spine.position.y+19*spine.rotation.x;
   let tiltY=spine.rotation.x;
   const sub=a.state==='submerged';
   ridge+=((sub?1:0)-ridge)*follow;
   for(let i=0;i<tail.length;i++){
     const segment=tail[i],delay=i*.804;
     const quiet=.025*sin(1.34*t-i*.61)+.019*sin(.669*t-.218*i);
     const wave=.142*walking*sin(stride-delay);
     const stroke=(.13+.024*i)*walk*sin(stride-delay-.28);
     const jolt=rush?sin(15*(p.burst||0)-.188*i)*.176*fade(.52,.194,p.burst||0):0;
     const swing=turn*(load*(i<3?.245:-.142)-jolt);
     const arc=quiet*(1-walk)*(guard?.5:1)+wave+stroke*swimming+swing;
     run+=arc;
     tx-=sin(run)*6;tz-=cos(run)*6;
     const local=survey?clamp(ground(tx,tz),-4.7,5):-.28;
     const bottom=lengths[i];
     const target=bottom+local+.037+.11*walking;
     const rest=clamp((target-ty)/7-tiltY,-.276,.276);
     const arch=bones[i];
     const curl=arch*(.32+.68*ridge)+.011*sin(stride+.28-delay)*walk+.007*sin(.83*t-.25*i);
     const angle=mix(rest,curl,swimming);
     const settle=restingBend[width-7][i];
     segment.rotation.set(angle*(1-drop),arc*(1-drop)+settle*drop*rig.rotation.z/1.56,.011*walk*sin(stride-delay),'YXZ');
     tiltY+=angle;ty+=6*sin(tiltY)
   }
   for(const l of limbs){
     const {hip,x,z,s,e}=l;
     const pivot=guard&&turning>.021&&survey;
     const phase=pivot?turnStep:cycle;
     const q=(phase+(s>0?.5:0)+(e<0?.405:0))%1;
     const f=clamp((q-.575)/.425),flying=sin(PI*f)*(pivot?turning:walking);
     const lead=q<.575?.5-q/.575:fade(0,1,f)-.5;
     const sidePitch=sin(spine.rotation.y);
     hip.position.set(x+z*sidePitch,spine.position.y-z*sin(spine.rotation.x),z-x*sidePitch);
     let px=x+s*(4.02+.71*crouch+.313*flying);
     let pz=z+lead*walking*.575*d.stride/k;
     if(pivot){
       const angle=turning*spin*lead*.504;
       const X=px*cos(angle)+pz*sin(angle);
       pz=pz*cos(angle)-px*sin(angle);px=X
     }
     // Hold a planted sole in world coordinates while the shoulder
     // passes it. Lift at toe-off so it can land on the next cell.
     const moving=pivot||walking>.063;
     if(!survey||reset||!moving||ds>.42||q>.575||l.phase>q+.32||l.pivot!==pivot)l.planted=false;
     l.pivot=pivot;l.phase=q;
     if(survey&&moving&&q<=.575&&ds<.42){
       if(l.planted){
         const X=(l.cx-d.x)/k,Z=(l.cz-d.z)/k;
         const u=X*dz-Z*dx,r=Z*dz+X*dx;
         if(abs(u-px)<3.66&&abs(r-pz)<4.75){px=u;pz=r}
         else l.planted=false
       }
       if(!l.planted){
         l.cx=d.x+k*(px*dz+pz*dx);l.cz=d.z+k*(pz*dz-px*dx);l.planted=true
       }
     }
     const lift=survey?clamp(ground(px,pz),-4,4):-.26;
     const reach=1+lift+2.684*flying;
     const fold=mix(swimming,1,drop);
     const lower=drop&&s*rig.rotation.z<0?drop:0;
     hip.position.x-=s*3.83*lower;
     const tucked=x+s*(1.4+.717*sin(stride+e)*walk-5.18*lower);
     const heel=spine.position.y-2.064+.347*sin(stride+e)*walk;
     place(l,mix(px,tucked,fold),mix(reach,heel,fold),mix(pz,z-7.56,fold),swimming,flying,drop)
   }
 }
}
