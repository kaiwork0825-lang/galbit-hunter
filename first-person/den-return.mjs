import {V} from '../art/hunter/voxel.mjs';
import {angle,height,sin,cos,clamp,max,min,smooth,abs,mix,damp} from './land.mjs';
import {denPath,gap} from './den-path.mjs';
import {inSight as seesDen} from './field-sight.mjs';

const visiting=new WeakMap();
export function denVisitor(a){
 const w=visiting.get(a);
 if(!w||!a?.alive||a.warning>0||a.pursuit||a.activity==='flee')return;
 return !w.at?'굴로 돌아가는 중':w.age<1.8?'귀에 코를 대는 중':w.age<3.48?'곁을 지키는 중':
   w.age<4.37?'작게 우는 중':w.age<6.78?'다시 냄새를 맡는 중':'주위를 살피는 중'
}

// The returning animal is the ordinary, huntable sentry. Threats and
// noise get first refusal on every step, including on the last stride.
export function denReturn(c,v){
 let actor,story,day,visit,quiet=0,again=0,last=-1;
 const ndc=V(),focus=V();
 function clear(pause=0){
   if(actor)visiting.delete(actor);
   visit=null;quiet=0;again=c.now+pause
 }
 function current(a){
   return a===actor&&story===c.tale?.q&&day===c.day&&a.alive&&!a.pursuit&&!a.warning&&!a.direct&&
     !a.retreat?.length&&a.activity!=='flee'&&c.tale?.current?.id==='den'&&!c.tutorial
 }
 c.denWatch=()=>{
   if(!actor||!current(actor)||c.threat||Fauna.night(c)||story.sawReturn)return;
   if(visit)return visit.at?'굴 앞을 가만히 지켜보기':'늑대가 향하는 곳 지켜보기';
   if(c.now<again||actor.goal||actor.state!=='idle'||gap(actor,c.hero)<37||gap(actor,c.tale.mark())>110)return;
   if(!c.hero.sneak)return (c.pointer.touch?'은신':'C')+'  ·  몸을 낮추고 굴 살피기';
   return c.hero.moving?'이쯤에서 걸음 멈추기':'굴 앞을 가만히 지켜보기'
 };
 c.followDen=(a,dt,walk,halt,good)=>{
   if(actor!==a||day!==c.day||c.now<last||story!==c.tale?.q){
     clear();actor=a;day=c.day;story=c.tale?.q
   }
   const elapsed=c.now-last;last=c.now;
   if(!current(a)||elapsed>.86||dt>.22||c.tale.modal||Fauna.night(c)||!c.tale.guided||c.journey.mounted){
     if(visit)clear(3.1);
     quiet=0;
     return false
   }
   const h=c.hero;
   if(!visit){
     if(story.sawReturn||c.now<again||h.moving||!h.sneak||c.threat||a.suspicion>0||a.goal||a.state!=='idle'){
       quiet=0;return false
     }
     const p=c.tale.mark(),range=gap(p,h);
     if(range>186||range<48||gap(a,h)<37||gap(a,p)>110||gap(a,p)<31){
       quiet=0;return false
     }
     quiet+=dt;
     if(quiet<.94)return false;
     const skull=v.denHead?.(p);
     if(!skull)return false;
     const head=skull.localToWorld(V(0,0,1.56));
     const way=denPath(c,a,p,head,good);
     if(!way){clear(14);return false}
     visit={...way,at:false,index:0,age:0,watch:0,heard:0,since:c.now,home:{x:a.x,y:a.y}};
     visiting.set(a,visit)
   }
   const w=visit,target=w.path[w.index];
   // Do not continue an approach assigned by a different movement state.
   if(gap(a,h)<32||h.running||c.now-w.since>24){clear(9);return false}
   if(w.at){
     if(a.goal||gap(a,target)>.11||a.state!=='idle'){clear(7);return false}
     w.age+=dt;
     if(w.age>8.86){
       // Restore ordinary travel. Let the first step lead away from the
       // face, then let the reserve choose the rest of the way home.
       const back=w.path.at(-2)||w.home;
       if(good(a,back.x,back.y)&&gap(a,back)>3.7)walk(a,back,'walk',min(9.85,a.pace),'rest');
       else halt(a,'rest',1.34);
       clear(39);
       return false
     }
     halt(a,'rest',1.23);
     return true
   }
   if(a.goal===target){
     // Keep the paws moving right through the turn into the last step.
     a.breath=max(.41,a.breath);
     return false
   }
   if(w.started){
     if(a.goal||gap(a,target)>.094){clear(6);return false}
     if(w.index+1===w.path.length){
       w.at=true;
       halt(a,'rest',1.25);
       return true
     }
     w.index++
   }
   const to=w.path[w.index];
   w.started=true;
   walk(a,to,'walk',w.index+1===w.path.length?6.8:clamp(a.pace,10.7,13.4),'rest');
   return false
 };
 function aim(d,dt){
   const a=d.a;
   if(visit&&!current(a))clear(7.7);
   const w=visit?.at&&!d.dead&&current(a)?visit:null;
   if(!w&&!d.atDen)return;
   const f=d.atDen??=joints(d);
   const age=w?.age??-1,k=w?smooth(.04,.86,age)*smooth(8.83,8.02,age):0;
   if(w){
     const spin=angle(w.yaw-d.yaw);
     d.yaw+=clamp(spin,-dt*3.9,dt*3.9);
     d.rest*=1-k;d.turn*=1-k;d.graze*=1-k;
     f.head=w.head
   }
   f.age=age;
   f.press=damp(f.press,k,w?21:10,dt);
   if(d.dead||!w&&f.press<.007){
     f.press=0;
     for(const b of f.legs)b.paw.rotation.z=0
   }
   f.active=!!w
 }
 function lower(d){
   const f=d.atDen;if(!f?.press||!f.head||d.dead)return;
   nuzzle(d,f);
   const w=visit;
   if(!f.active||!w?.at)return;
   const age=w.age;
   if(w.heard<3&&age>=[1.21,3.38,5.13][w.heard]){
     const i=w.heard++;
     MarshAudio.grove(i===1?'wolfWhine':'wolfSniff',f.nose.x,f.nose.z,i===1?.96:.83,d.a)
   }
   if(story.sawReturn||!c.hero.sneak||c.hero.moving||c.tale.modal||f.touch<.78)return;
   if(c.now<(w.scan??0))return;
   focus.copy(f.nose);focus.y+=.067;
   if(seesDen(c,v,focus,ndc)){
     // Accumulate only consecutive, visible seconds at the muzzle.
     if(w.visible!=null&&w.age-w.visible<.25)w.watch+=w.age-w.visible;
     else w.watch=0;
     w.visible=w.age;
     if(w.watch>.347)story.sawReturn=true
   }else w.visible=null;
   w.scan=c.now+.106
 }
 if(__DEBUG__)v.denVisit=()=>visit;
 return {aim,lower}
}

function joints(d){
 const get=n=>d.rig.getObjectByName(n);
 const legs=[];
 for(const sx of [-1,1])for(const end of [-1,1]){
   const hip=get('Hip'+sx+'/'+end),foot=hip.getObjectByName('Foot');
   legs.push({sx,end,hip,foot,paw:foot.getObjectByName('Paw')})
 }
 return {legs,press:0,spine:get('Spine'),jaw:get('Jaw'),ears:[get('Ear-1'),get('Ear1')],
   tail:Array.from({length:4},(_,i)=>get('Switch'+i)),nose:V(),active:false}
}
const hold=(a,b,c,d,t)=>smooth(a,b,t)*smooth(d,c,t);
function nuzzle(d,f){
 const {age:u,spine,ears,tail,jaw,nose,press:k}=f,{mouth}=d;
 const first=hold(.41,1.31,1.96,2.66,u),again=hold(4.02,5.17,6.26,7.17,u);
 const w=(first+again)*k,air=sin(u*21.2)*first+sin(u*17.1)*again;
 const keen=hold(3.29,3.69,4.124,4.55,u),listen=hold(6.82,7.47,7.84,8.43,u);
 const nudge=.042*hold(1.323,1.53,1.61,1.82,u)+.054*hold(5.37,5.62,5.96,6.17,u);
 spine.rotation.x=mix(spine.rotation.x,.072+.102*w-.11*keen+.006*sin(3*u),k);
 spine.position.y=mix(spine.position.y,20.67-1.72*w+.127*cos(3.45*u),k);
 mouth.rotation.x=mix(mouth.rotation.x,.191+.191*w-.38*keen-.18*listen+.023*sin(u*4)+.008*air,k);
 mouth.rotation.y=mix(mouth.rotation.y,.037*sin(u*3.2)-.66*listen+.128*keen-.116*again,k);
 mouth.rotation.z=mix(mouth.rotation.z,.17*first-.13*again-.19*keen+.099*listen,k);
 mouth.position.y=mix(mouth.position.y,4.71-2.38*w+.728*keen,k);
 jaw.rotation.x=mix(jaw.rotation.x,.026+.118*keen*(.9+.11*sin(35*u)),k);
 for(const [i,ear] of ears.entries()){
   const perk=hold(1.98+i*.42,2.16+i*.42,2.31+i*.42,2.71+i*.42,u);
   ear.rotation.x-=k*(.31+.123*w+.48*keen-.34*perk);
   ear.rotation.y+=k*(i?1:-1)*(.29+.37*keen-.22*perk+.7*listen)
 }
 for(const [i,b] of tail.entries())if(b){
   b.rotation.x-=k*(i===0?.609+.13*w:i===1?.23:-.124);
   b.rotation.y=mix(b.rotation.y,.051*sin(3.46*u-i*.33)+.171*listen,k)
 }
 // Solve the last few centimetres against the posed ear. Both animals
 // keep their feet / shoulders on their own terrain step.
 const {rig}=d,dx=sin(d.yaw),dz=cos(d.yaw);
 for(const {sx,end,hip,foot,paw} of f.legs){
   const rear=end<0;
   const a=mix(hip.rotation.x,rear?-.162-.04*w:.165+(.261+.035*sx)*w,k);
   const b=mix(foot.rotation.x,rear?.247+.074*w:-.274-(.597+.044*sx)*w,k);
   hip.rotation.x=a;foot.rotation.x=b;
   hip.rotation.z=mix(hip.rotation.z,sx*(.062+(rear?.01:.048)*w),k);
   paw.rotation.x=mix(paw.rotation.x,-a-b,k);paw.rotation.z=-hip.rotation.z*k;
   const length=12*cos(a)+8*cos(a+b);
   const z=hip.position.z-12*sin(a)-8*sin(a+b);
   const x=hip.position.x+sin(hip.rotation.z)*length;
   const floor=height(rig.position.x+(x*dz+z*dx)*d.k,rig.position.z+(z*dz-x*dx)*d.k);
   const reach=length*cos(hip.rotation.z)+1;
   hip.position.y=mix(hip.position.y,reach+clamp((floor+.002-rig.position.y)/d.k,-3.8,3.8),k)
 }
 const tip=()=>mouth.localToWorld(nose.set(0,-1,16));
 tip();
 const lift=(f.head.y+.236-nudge+.006*air-nose.y)/(d.k*cos(spine.rotation.x));
 mouth.position.y+=clamp(lift,-5.76,4.21)*w;
 tip();f.touch=w
}
