import {V} from '../art/hunter/voxel.mjs';
import {clamp,obstacleBetween} from './land.mjs';
import {paper,red,ivory,mint,gold} from './paint.mjs';

const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function wounded(c){
 const f=c.frontier;
 return !c.tutorial&&!!(f.bleed||f.injury||f.health<99.99)
}

// The same pose that receives a shot supplies the position of the warning.
// No timers in the UI. If pursuit is gone, the very next frame is clean.
const stack=[],pin=V(),yellow='#ffdc31',angry='#ff3926';
function alertMark(p,v,c,s,ui,d){
 const {a,zones,rig}=d;
 if(!a.alive||d.dead||!rig.visible||!zones)return;
 const stage=a.storyAnimal?a.mode:a.pursuit?.stage;
 const guarded=stage==='guard'||stage==='stalk';
 if(!guarded&&stage!=='challenge'&&stage!=='prowl'&&stage!=='warn'&&stage!=='snarl'&&stage!=='rush')return;
 const eye=v.eye,o=eye.position,head=zones.head,wet=a.kind==='croc';
 head.localToWorld(pin.set(0,wet?5.61:2,wet?8.7:3.25));
 if(wet)pin.y=Math.max(pin.y,.037);
 const range=pin.distanceTo(o);
 if(range<.19||obstacleBetween(o,pin)<Math.hypot(pin.x-o.x,pin.z-o.z)-.12)return;
 const xx=pin.x,yy=pin.y,zz=pin.z;
 pin.project(eye);
 if(pin.z< -1||pin.z>1||Math.abs(pin.x)>.977||Math.abs(pin.y)>1.01)return;
 const x=Math.round(480+480*pin.x),headY=270-270*pin.y;
 const m=head.matrixWorld.elements;
 const lift=Math.hypot(m[4],m[5],m[6])*(wet?2.8:a.kind==='wolf'?8.95:7.36);
 pin.set(xx,yy+lift,zz).project(eye);
 let y=Math.round(Math.min(headY-13,270-270*pin.y-10));
 if(!wet){
   // Include upright ears and a raised muzzle. At close range the
   // shoulders can rise above the eyes when the animal starts running.
   const top=(joint,h,z)=>{
     pin.set(0,h,z).applyMatrix4(joint.matrixWorld).project(eye);
     if(pin.z>=-1&&pin.z<=1&&Math.abs(pin.x)<1.11)y=Math.min(y,Math.round(260-270*pin.y))
   };
   top(head,a.kind==='wolf'?13:8,1);
   top(head,2,a.kind==='wolf'?16:13);
   top(zones.chest,a.kind==='bear'?16:a.kind==='wolf'?14+d.bulk+3*rig.userData.hackles:10,10)
 }
 let iconHeight=29;
 if(s.aim>.55){
   const glass=c.lens?.glass||s.wasGlass;
   // Lens.rim is the union of the two 213 px circles. Allow for
   // its rim stroke and the width of the marker on either barrel.
   const centre=Math.abs(x-480);
   const dx=glass?Math.max(91-Math.max(0,centre-11),centre-80):centre;
   const half=Math.sqrt(Math.max(0,(glass?205:211)**2-dx*dx));
   if(!half||Math.abs(headY-270)>half+12)return;
   const edge=Math.ceil(270-half)+1;
   // A high howl may just fit under the arc. Take those few pixels
   // from the sign, keeping its dot above the nose and clear of the rim.
   iconHeight=Math.max(20,Math.min(29,y-edge+4));
   y=Math.max(edge+iconHeight,y)
 }
 // The nearest muzzle can hide another pack member just as a trunk
 // can. Do not put two warnings on the same silhouette.
 const span=Math.max(10,(headY-y-7)*1.14);
 for(let i=0;i<stack.length;i+=4){
   const dx=Math.abs(stack[i]-x);
   if(dx<stack[i+3]&&headY>stack[i+1]-7&&headY<stack[i+2]+2.27*stack[i+3])return;
   if(dx<19&&Math.abs(stack[i+1]-y)<32)y=stack[i+1]-32
 }
 if(y<33)y=33;
 if(y>531||y>headY-6)return;
 stack.push(x,y,headY,span);
 const hot=!guarded,face=hot?angry:yellow,rim=hot?'#801d14':'#a66013';
 // Round both ends of a stroke to the pixel grid to avoid hairlines.
 const rect=iconHeight===29?p.rect:(u,v,w,h,color)=>{
   const scale=iconHeight/29;
   const x0=Math.round((u-x)*scale),y0=Math.round((v-y)*scale);
   p.rect(x+x0,y+y0,Math.max(1,Math.round((u+w-x)*scale)-x0),Math.max(1,Math.round((v+h-y)*scale)-y0),color)
 };
 // Pixel strokes with a charcoal outline remain legible on snow and water.
 const dark='#211711',shine=hot?'#ffae72':'#fff9ad';
 rect(x-6,y-29,12,4,dark);rect(x-8,y-27,16,9,dark);
 rect(x-7,y-18,14,5,dark);rect(x-6,y-13,12,4,dark);
 rect(x-5,y-10,10,10,dark);rect(x-6,y-8,12,6,dark);
 rect(x-5,y-27,10,2,rim);rect(x-6,y-25,12,7,rim);
 rect(x-5,y-18,10,5,rim);rect(x-4,y-13,8,2,rim);
 rect(x-4,y-27,8,2,face);rect(x-6,y-25,10,6,face);
 rect(x-5,y-19,9,4,face);rect(x-4,y-15,7,3,face);
 rect(x-4,y-26,6,2,shine);rect(x-5,y-24,2,4,shine);
 rect(x-4,y-8,8,6,rim);rect(x-4,y-8,7,5,face);rect(x-3,y-8,3,2,shine);
 if(hot){
   rect(x-12,y-23,3,8,dark);rect(x+9,y-23,3,8,dark);
   rect(x-11,y-22,2,5,face);rect(x+9,y-22,2,5,face)
 }
 if(__DEBUG__)ui.dangerMarks.push({id:a.id,x,y,stage,face,headY,iconHeight})
}

export function danger(p,c,s,ui,v,animals){
 if(__DEBUG__)ui.dangerMarks=[];
 if(!ui.playing||ui.hide||c.tutorial||c.work||c.peril.revive)return;
 const f=c.frontier,u=c.peril;
 if(u.flash>0||f.bleed){
   const strength=clamp((u.flash||0)*.69+(f.bleed?.13:0));
   p.vignette(still?Math.min(.21,strength):strength,209,550,'#a12511')
 }
 if(!c.lens?.photo&&ui.mode==='play'){
   stack.length=0;
   if(animals.risks.length>1)animals.risks.sort((l,r)=>l.at.distanceToSquared(v.eye.position)-r.at.distanceToSquared(v.eye.position));
   for(const d of animals.risks)alertMark(p,v,c,s,ui,d)
 }
 if(u.status>0&&u.report){
   const w=240,x=c.lens?18:480-w/2,y=c.lens?24:ui.simple?17:ui.touch?71:79;
   p.bevel(x,y,w,30,'#241913eb',4);p.rect(x+5,y,w-10,2,u.flash>0?red:mint);
   p.text(u.report,x+w/2,y+15,13,ivory,'center',false,1,w-18)
 }
}

// Keep the status and the bandage count together in the survival panel.
export function aid(p,c,x,y,w,mobile){
 const {text,rect,bevel}=p,f=c.frontier,n=f.supply.bandage;
 const busy=c.meals.action?.type==='bandage';
 const state=f.bleed?'출혈':f.injury?'부상':'체력 회복';
 const col=f.bleed?red:mint;
 rect(x+8,y,w-16,1,'#835834');
 text(state,x+12,y+15,12,col,'left',true);
 if(busy){
   text('붕대 감는 중',x+w-11,y+14,12,ivory,'right');
   p.bar(x+9,y+25,w-18,clamp(c.meals.action.time/c.meals.action.duration),mint,2)
 }else{
   const u=x+w-119;
   bevel(u,y+5,112,21,n?'#513621':'#382b24',3);
   // Tiny roll of linen with a folded edge.
   rect(u+10,y+11,10,10,'#c59a65');rect(u+9,y+9,11,10,paper);
   rect(u+11,y+11,6,6,'#a87a4d');rect(u+13,y+13,2,2,'#492c23');
   rect(u+18,y+19,6,2,'#ffdda5');
   text((mobile?'':'V  ')+'붕대  '+n,u+67,y+15,12,n?ivory:'#dab198','center',false,0,84)
 }
}
