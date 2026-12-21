import {group} from '../art/hunter/voxel.mjs';
import {wagtail,billNote} from './wagtail.mjs';
import {abs,sin,cos,PI,hypot,angle,clamp,smooth,obstacleBetween} from './land.mjs';

// Match the centre of the seed head in the CROWN vertex pass. A cap is
// 51 mm wide and 41 mm deep. On a perch the toes close around its sides.
export function leaning(p,t,w){
 const {x,y,z}=p;
 const sweep=x*.63+z*.21-t*1.33-w.cloud*.94;
 const front=sin(sweep+.84*sin(z*.51-t*.37));
 const gust=smooth(-.34,1,front)*(.74+.26*sin(.71*t+z*.19));
 const flutter=sin(x*2.34+z*1.49-t*3.64);
 const u=-.29+.25*front+.88*gust+.16*flutter+w.wind*(.76+1.34*gust);
 const v=.21*cos(sweep*.72)+.14*flutter+w.wind*(.21+.15*front);
 return {x:x+.058*u,y:y-.058*.115*(u*u+v*v),z:z+.058*v}
}

export function seats(v,s,range=4.39){
 const options=[];
 const aim=v.eye.position.clone();
 v.visitStems?.(s.x,s.z,range+.18,p=>{
   if(!p.head)return;
   const {x,y,z}=p.head,d=hypot(x-s.x,z-s.z);
   if(d<1.37||d>range)return;
   aim.set(x,y+.074,z).project(v.eye);
   if(aim.z>=1||aim.z<=0||abs(aim.x)>.793||abs(aim.x)<.21||abs(aim.y)>.389)return;
   const cost=.76*abs(aim.x-(aim.x>0?.473:-.522))+abs(aim.y)+.122*abs(d-2.213);
   options.push({p:p.head,cost,u:aim.x})
 });
 options.sort((a,b)=>a.cost-b.cost);
 const a=options.find(o=>obstacleBetween(v.eye.position,o.p)===Infinity);if(!a)return;
 const second=options.find(o=>a.u*o.u<0&&obstacleBetween(v.eye.position,o.p)===Infinity);
 return second?[a,second]:[a]
}

export function wagtailPair(view,name){
 const root=group(view.scene,name),b={node:root,material:view.material};
 const birds=[1.322,4.718].map(phase=>({
   phase,pose:wagtail(b,{x:0,y:0,z:0},phase,0),voice:{x:0,y:0,ambient:true}
 }));
 return {root,birds}
}

// A small bird needs wing room before landing. Hold the feet close
// together around the stem and shift the weight before pushing away.
export function onStem(b,seat,clock,w,age,off,n,smaller,near=1,calm=false){
 const {target,side,facing,flight,land}=seat;
 const p=leaning(seat.p,clock,w);
 const d=age-land,go=age-off;
 const approach=clamp(-d/.912),leave=clamp(go/3.213);
 const a=approach*(2.135+2.497*approach),out=leave*(7.83+8.66*leave);
 const x=p.x-a*sin(facing)+out*sin(flight);
 const z=p.z-a*cos(facing)+out*cos(flight);
 const y=p.y+.81*approach+.089*sin(PI*approach)+leave*4.39+.294*sin(9*leave);
 const ease=calm?smooth(2.813,1.557,n):1;
 const hush=smooth(0,.137,n)*ease,turn=smooth(.13,.427,n)*ease;
 const voice=age-(seat.song??-10);
 const sing=billNote(voice,seat.alarm);
 const towards=angle(target-facing);
 const act={perch:true,hush,sing,facing:facing+turn*towards*.681,look:towards*(hush*.723-turn*.404)};
 const size=(smaller?.965:1.049)*smooth(1,.792,leave)*smooth(1,.721,approach)*near;
 const dir=go>-.473?flight:facing;
 const foot=y+.034*sin(PI*turn)-.0015;
 b.pose(clock,x,foot,z,size,Math.max(-d-.018,go),dir,
    side*(.29*approach-.53*leave),.568*hush,act);
 b.voice.x=x*8;b.voice.y=z*8;
 return {x,y:foot,z,go,turn}
}
