import {group,V,vox} from '../../art/hunter/voxel.mjs';
import {limbs,reach} from '../../art/hunter/model.mjs';
import {hand} from '../../art/hunter/motion.mjs';
import {mix,sin,cos,PI,smooth,height,angle,damp} from '../land.mjs';
import {place,short} from './wind-path.mjs';

const arc=(t,a,b,c,d)=>smooth(a,b,t)*smooth(d,c,t);
// A cuff in the same canvas jacket as the walker's. Fingers close
// separately, with the thumb on the other side of the visitor's wrist.
export function sleeve(root,side){
 const rig=group(root,'눈길에 뻗은 내 손'),pelvis=group(rig,'외투'),torso=group(pelvis,'어깨');
 const legs=limbs(pelvis,torso);
 rig.scale.set(.036,.038,.036);
 const index=side>0?0:1;
 for(const o of pelvis.children)if(o!==torso)o.visible=false;
 for(const o of torso.children)if(![legs[index].sleeve,legs[index].cuff].includes(o))o.visible=false;
 const palm=group(torso,'내 장갑');
 const mitt=vox(palm,'덧댄 손바닥',0,0,0,.38);
 mitt.b(-6,-3,-5,6,3,6,'653a27',1).b(-5,2,-4,5,4,4,'ad6c38',1)
   .b(-6,-4,-7,6,4,-3,'4e2b1d').b(-6,4,-6,6,5,-4,'926032',1)
   .b(-2,4,-7,3,5,-3,'d19943').build();
 const fingers=[];
 for(let i=0;i<4;i++){
   const digit=group(palm,'손가락',side*(1.724-i*1.141),.163,1.85);
   const tip=group(digit,'마디',0,0,1.097);
   vox(digit,'가죽',0,0,0,.239).b(-2,-2,-2,3,2,6,i===3?'88542c':'91542a',1)
       .b(-2,1,-1,3,3,5,'b27a3c').build();
   vox(tip,'구부린 손끝',0,0,0,.239).b(-2,-2,-1,3,2,5-(i===3?2:0),'86502b',1)
       .b(-2,1,0,3,3,4-(i===3?1:0),'bb8142',1).build();
   fingers.push({digit,tip})
 }
 const thumb=group(palm,'엄지',1.96*side,-.523,.167);
 vox(thumb,'엄지 덧댐',0,0,0,.287).b(-2,-2,-2,3,3,9,'9c602e',1)
   .b(-2,2,0,3,4,7,'bc7934',1).build();
 function squeeze(t){
   for(const [i,{digit,tip}]of fingers.entries()){
     const bend=arc(t,1.023+i*.037,1.342+i*.054,3.341-i*.04,3.859-i*.017);
     digit.rotation.x=.13+i*.049+.869*bend;
     tip.rotation.x=.127+i*.028+.635*bend
   }
   const k=arc(t,1.188,1.59,3.171,3.81);
   thumb.rotation.set(-.336+.384*k,side*(.37-.3*k),-.31*side)
 }
 const palms=[];palms[index]=palm;
 rig.visible=false;return {rig,pelvis,torso,palm,palms,legs,index,squeeze}
}

// Each shoe takes two little steps around the planted hip. The other
// sole keeps its world position and there is no spin on the spot.
function pivot(h,sign,u,rise){
 const {rig,pelvis}=h;
 const turn=PI*sign*smooth(.997,2.568,u);
 for(const {s,thigh,shin,shoe}of h.legs){
   const lead=sign===s?0:.434;
   const step=smooth(1.014+lead,1.434+lead,u),plant=smooth(1.889+lead,2.302+lead,u);
   const lift=sin((step+plant)*PI)**2;
   const rotate=sign*PI*.5*(step+plant);
   const yaw=rig.rotation.y+turn-rotate;
   const dx=.164*s*cos(yaw),dz=-.164*s*sin(yaw);
   const y=height(rig.position.x+dx,rig.position.z+dz)+.004;
   const p=shoe.position,ready=smooth(1.006,1.219,u);
   p.x=mix(p.x,(dx*cos(rig.rotation.y)-dz*sin(rig.rotation.y))/.036-pelvis.position.x,ready);
   p.z=mix(p.z,(dx*sin(rig.rotation.y)+dz*cos(rig.rotation.y))/.036-pelvis.position.z,ready);
   p.y=mix(p.y,3+(y+.117*lift-rig.position.y)/.038-pelvis.position.y,ready);
   shoe.rotation.set(.078*lift,.101*s+turn-rotate,0,'YXZ');
   reach(thigh,shin,V(s*4.38,14.35,.35*s),p,V(s*.14,0,1),6.15+rise*.53,5.55+rise*.47,6.1,5.35)
 }
}

// The half glove opens before the hunter gets there. The leather at
// the wrist stays under the cuff, with the exposed fingertips above it.
export function halfGlove(palm,side){
 const old=palm.getObjectByName('Half glove'),out=group(palm,'손바닥을 펴는 도윤');
 const mitt=vox(out,'손등의 가죽',0,0,0,.337);
 mitt.b(-7,-4,-6,7,3,5,'5f3425',1).b(-6,-2,-5,6,4,4,'995032',1)
  .b(-6,3,-4,6,5,6,'dd9051',1).b(-7,-3,-7,7,3,-4,'513224',1)
  .b(-5,-2,3,6,2,7,'b9663c',1).build();
 const digits=[];
 for(let j=0;j<4;j++){
   const d=group(out,'도윤의 손가락 '+j,(j-1.5)*1.085*side,.329,1.511);
   const e=group(d,'끝마디',0,0,1.146);
   vox(d,'반장갑 솔기',0,0,0,.209).b(-2,-3,-3,3,3,4,'713c28',1).b(-2,1,-3,3,4,2,'905031',1)
     .b(-2,-2,3,3,3,6,'e5a359',1).build();
   vox(e,'손끝',0,0,0,.209).b(-2,-2,-1,3,3,j===3?4:6,'e39b51',1)
     .b(-2,1,0,3,3,j===3?3:5,'f8bc78').build();
   digits.push({d,e})
 }
 const thumb=group(out,'모아 쥔 엄지',-1.93*side,.08,.41);
 vox(thumb,'엄지 끝',0,0,0,.253).b(-2,-2,-1,3,3,9,'df8b4c',1).b(-2,2,1,3,4,8,'f3b66a',1).build();
 return (help,t)=>{
   out.visible=help>.132;old.visible=!out.visible;
   if(!out.visible)return;
   for(const [j,{d,e}] of digits.entries()){
      const k=arc(t,.838+j*.044,1.242+j*.036,3.34,3.896);
      const fist=1-smooth(.148,.864,help);
      d.rotation.set(-.13-.821*k-.926*fist,(j-1.5)*side*.081*(1-k),0);
      e.rotation.x=-.133-.974*k-.616*fist
   }
   const touch=arc(t,1.12,1.44,3.108,3.736);
   thumb.rotation.set(-.481-.241*touch,side*(-.602+.687*touch),side*.21)
 }
}

export function pullThrough(plan,root,air,a,b,traces){
 const {side,turn,ax,az}=plan,friend=side>0?1:0;
 const me=sleeve(root,side);
 let open;
 let focus=1,ago=-1,old=-1,bend=0,help=0,clasp=0,push=0,up=0;
 const target=V(),held=V(),handPoint=V(),elbow=V();
 const wait=()=>a.age-a.finish,local=()=>a.age-a.take;
 a.take=Infinity;a.winterHand=true;
 function accept(){
   if(wait()>2.685&&!isFinite(a.take)){
     a.take=a.age;a.manual=-1;a.follow=true
   }
   return local()>4.726
 }
 // Pad positions 9 and 10 already carry Doyun's notched sole.
 function tick(dt,heldKey){
   const u=wait();if(u<0)return;
   if(heldKey&&!a.heldKey)accept();
   focus=damp(focus,a.manual>a.age&&(!isFinite(a.take)||local()>4.437)?0:1,6.931,dt);
   a.heldKey=heldKey;
   const t=local();
   help=smooth(2.092,3.226,u)*smooth(4.323,3.462,t);
   clasp=arc(t,.528,1.212,3.416,4.295);
   push=smooth(.074,1.086,t);
   up=smooth(1.706,2.954,t);
   bend=arc(t,.743,1.279,1.747,2.961);
   const stride=.81*smooth(.036,.762,t)+.693*smooth(.531,1.184,t);
   const p=place(plan,short*(8+stride)+.049*up+.022*bend-.312*smooth(3.387,4.816,t),side*(.041*sin(PI*stride)+.072*bend));
   a.x=p.x;a.z=p.z;a.y=damp(a.y,p.y,17.41,dt);
   for(const beat of [1.366,1.847,2.228,2.684]){
      if(ago<beat&&u>=beat)MarshAudio.companion('snow',b.x/8,b.y/8,.798,true)
   }
   for(const [i,beat]of [.433,1.027].entries())if(old<beat&&t>=beat){
      const pad=traces.marks[21+i].p;
      MarshAudio.companion('snow',pad.x,pad.z,i?1.856:1.227,true);
      air.scatter(pad,true,i+9,a.age)
   }
   if(old<1.194&&t>=1.194)MarshAudio.play('glovePick',side*.21);
   if(old<2.016&&t>=2.016)MarshAudio.play('pinchStem',side*.14);
   if(old<3.542&&t>=3.542)MarshAudio.play('oilWipe',side*.164);
   if(t>2.765)a.caughtHand=true;
   ago=u;old=t
 }
 function feet(h,rise){
   const u=wait();if(!(u>1.001))return;
   h.rig.rotation.y=PI-turn-side*PI*smooth(.997,2.568,u);
   pivot(h,side,u,rise);
   const t=local(),nod=arc(t,1.191,1.627,1.736,2.353);
   h.torso.rotation.y+=side*.588*smooth(4.67,3.38,u)*smooth(1.171,2.655,u);
   h.head.rotation.y+=side*1.031*smooth(4.67,3.38,u)*smooth(1.024,2.486,u);
   h.torso.rotation.x+=help*(.061+.051*nod)-.092*arc(t,1.746,2.47,2.684,3.761)-.118*smooth(3.642,4.363,t);
   h.head.rotation.x+=.168*help+.171*nod-.073*up+.073*arc(t,4.084,4.298,4.331,4.557);
   h.head.rotation.z+=side*(.079*help-.163*arc(t,3.421,4.087,4.481,5.453));
   (open??=halfGlove(h.palms[friend],side))(help,t);
   if(help<.001){me.rig.visible=false;return}
   h.rig.updateMatrixWorld(true);
   const offer=h.palms[friend];
   const reachOut=h.torso.localToWorld(handPoint.set(side*8.22,22.71+.386*sin(2.41*a.age),14.417));
   const handStart=offer.getWorldPosition(target);
   handStart.lerp(reachOut,help);
   const raised=smooth(.44,1.098,t)*smooth(4.411,3.449,t);
   me.rig.visible=raised>.001;
   me.rig.rotation.y=PI-turn;
   me.rig.position.set(a.x,a.y-.273*bend+.048*up,a.z);
   me.pelvis.position.y=5.57;
   me.rig.updateMatrixWorld(true);
   // Build one meeting point between both shoulders before solving
   // either elbow. Pull is shared by the two arms and the camera.
   const mine=me.torso.localToWorld(V(-side*9,27,0));
   const his=h.torso.localToWorld(V(side*9,27,0));
   const between=V().lerpVectors(his,mine,.49-.064*up);
   between.y-=.129+.046*bend+.042*up;
   const medial=.097+.118*up;
   between.x+=side*az*medial;between.z-=side*ax*medial;
   const lock=arc(t,.581,1.068,3.389,4.204);
   handStart.lerp(between,lock);
   const palm=h.rig.worldToLocal(held.copy(handStart));
   hand(h,friend,palm);
   offer.rotation.set(-.052+up*.134,.183*side,.317*side*help);
   offer.updateWorldMatrix(true,true);
   if(me.rig.visible){
     const self=me.palm,thumb=me.torso.localToWorld(elbow.set(-side*10,14.08,6.22));
     const centre=offer.getWorldPosition(held);
     centre.x-=ax*.108+side*az*.099;
     centre.z-=az*.108-side*ax*.099;
     centre.y+=.061;
     thumb.lerp(centre,clasp);
     thumb.y-=.054*(1-raised);
     const home=me.rig.worldToLocal(thumb.clone());
     hand(me,me.index,home);
     self.rotation.set(-.12+.059*up,side*.18,side*(.116+.512*clasp));
     me.squeeze(t);
     me.rig.updateMatrixWorld(true);
     if(__DEBUG__)a.gripStats=[offer.getWorldPosition(V()).distanceTo(self.getWorldPosition(V())),
       his.distanceTo(offer.getWorldPosition(V())),mine.distanceTo(self.getWorldPosition(V())),clasp,bend]
   }
 }
 function frame(eye){
    const u=wait(),t=local();
    if(u<.537)return;
    const lead=focus*smooth(.527,2.909,u),look=arc(t,.042,.956,2.344,3.531);
    const aim=-.123-.177*help-.364*look+.114*up;
    const bob=.031*push*sin(push*4*PI)+.014*sin(Number.isFinite(t)?3.121*t:0)*look;
    eye.position.y+=bob-.311*bend+.019*up;
    eye.rotation.x+=angle(aim-eye.rotation.x)*lead;
    eye.rotation.y+=angle(-turn-eye.rotation.y)*lead-side*(.123*look+.107*help);
    eye.rotation.z+=side*(.076*bend+.017*look);
    eye.fov+=4.65*bend+6.53*push-3.96*smooth(4,5.261,t)
 }
 return {accept,tick,feet,frame}
}
