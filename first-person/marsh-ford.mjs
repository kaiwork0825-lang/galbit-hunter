import {swimRoute,toFord} from './ford-route.mjs';
import {T,V} from '../art/hunter/voxel.mjs';
import {fordSite,buildFord} from './ford-site.mjs';
import {steppingStones} from './stepping-stones.mjs';
import {sin,hypot,abs,min,max,smooth,obstacleBetween,damp} from './land.mjs';
import {insideGlass} from './lake-sails.mjs';

const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const startled=a=>!a.alive||a.warning>0||a.pursuit||a.direct||a.activity==='flee'||
   a.retreat?.length||['run','alert','rush','charge'].includes(a.state);
export function marshFord(c,v){
 const q=Contracts.jobs[70];
 const breath=new T.Vector4(0,0,0,0);v.uniforms.fordNose={value:breath};
 let row,site,ford,ticket,actor,trip,quiet=0;
 function clear(){
   if(ford){
     ford.removeFromParent();
     ford.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
     steppingStones(null)
   }
   ford=actor=trip=null;quiet=0
 }
 function update(){
   breath.w=0;
   const active=c.frontier&&Requests.ongoing(c,q);
   const next=active||c.frontier?.log.find(o=>o.id===q.id&&o.survey?.sighting);
   if(row!==next){
     clear();row=next;ticket=active;site=null
   }
   if(!row?.home||c.tutorial)return;
   const range=gap(c.hero,row.home)/8;
   if(range>96){if(ford)clear();return}
   if(!ford&&range<85){
     if(site===null)site=fordSite(row);
     if(site){
       ford=buildFord(v,site,!active);
       steppingStones(site)
     }
   }
   if(!ford)return;
   const a=active&&c.roaming.animal(active.target);
   if(actor!==a){actor=a;trip=null}
   if(!a||startled(a)||!Requests.able(c,q)||!Requests.confirm(active)){
      if(trip)quiet=c.now+3.58;
      trip=null
   }
 }
 c.followFord=(a,dt,walk,halt,good)=>{
   if(!ticket||!ford||a!==actor||dt>.311||startled(a)||!Requests.able(c,q)||!Requests.confirm(ticket))return false;
   if(!trip){
     if(c.now<quiet||gap(c.hero,a)>314||gap(a,ticket.home)>198||ticket.sighting?.ford)return false;
     const path=swimRoute(a,site,good);
     if(!path){quiet=c.now+5.114;return false}
     trip={path,state:'inlet',elapsed:0,offset:site.start,pace:0,breath:0,surfaced:false}
   }
   const r=trip;
   r.elapsed+=dt;
   function next(state){r.state=state;r.elapsed=0}
   function drift(to,speed){
     const dx=to.x-a.x,dz=to.y-a.y,d=hypot(dx,dz);
     if(d<.008){halt(a,'rest',.51);r.pace=0;return true}
     r.pace=damp(r.pace,speed,4.56,dt);
     const k=min(1,r.pace*dt/d);
     const x=a.x+dx*k,y=a.y+dz*k;
     if(!good(a,x,y)){trip=null;quiet=c.now+3.146;halt(a,'rest',.85);return false}
     a.goal=null;a.vx=dx/d;a.vy=dz/d;a.state='walk';a.activity='travel';
     if(abs(a.vx)>.04)a.face=Math.sign(a.vx);
     walk(a,x,y,dt);
     return k===1
   }
   if(r.state==='inlet'){
     if(drift(r.path[0],10.53)){
       r.path.shift();
       if(!r.path.length)next('turn')
     }
   }else if(r.state==='turn'){
     halt(a,'rest',.67);
     if(r.elapsed>.912)next('glide')
   }else if(r.state==='glide'){
     const reach=max(-1.109,site.start*.462);
     if(drift(toFord(site,reach),6.63*(1-.42*smooth(reach-.75,reach,r.offset))))next('rise')
   }else if(r.state==='rise'){
     halt(a,'rest',.89);
     r.breath=smooth(.13,1.33,r.elapsed)*smooth(5.57,4.26,r.elapsed);
     if(r.elapsed>5.63)next('leave')
   }else if(drift(toFord(site,site.end),6.28)){
     halt(a,'rest',3.41);trip=null;quiet=c.now+11.72
   }
   r.offset=(a.x/8-site.x)*site.dx+(a.y/8-site.z)*site.dz;
   return true
 };
 function live(a){return a===actor&&trip&&ford&&!startled(a)&&Requests.able(c,q)&&Requests.confirm(ticket)?trip:null}
 // Require the raised head and at least one of the bordering stones
 // in the same photograph. A sighting in open water does not prove
 // which path is blocked.
 function snapshot(d,lens,view){
   const r=live(d.a);
   if(!r||!r.surfaced||r.state!=='rise'||r.breath<.816||!view||view.cover>.244)return false;
   const {u,r:top,crop}=view;
   function inPrint(p,tolerance){
     const z=-p.clone().applyMatrix4(v.eye.matrixWorldInverse).z;
     p.project(v.eye);
     const x=.5+.5*p.x,y=.5-.5*p.y;
     return p.z>0&&p.z<1&&insideGlass(lens,x,y)&&x>u+.025*crop&&x<u+.975*crop&&y>top+.045*crop&&y<top+.955*crop&&
       v.covered(x,1-y,.026*crop,.031*crop,z-tolerance,true)<.46
   }
   const nose=V(0,5.53,22.22).applyMatrix4(d.mouth.matrixWorld);
   const eyes=V(0,6.51,7.89).applyMatrix4(d.mouth.matrixWorld);
   if(nose.y<.022||eyes.y<.057||blocks(eyes)||!inPrint(eyes,.38)||!inPrint(nose,.29))return false;
   return site.stones.some(p=>!p.j&&inPrint(V(p.x,p.level,p.z),.64))
 }
 const nose=V();
 function surface(d,r,dt,splash,drop){
   const head=d.mouth,t=r.elapsed,b=r.breath;
   if(r.state!=='rise'||!ford)return;
   const lean=smooth(.72,2.144,t)*smooth(4.78,3.438,t);
   head.rotation.y+=.178*lean;
   head.rotation.x+=b*.023+.015*lean*sin(t*2.114);
   head.position.y+=.714*b;
   head.updateWorldMatrix(true,false);
   nose.set(0,5.89,22.19).applyMatrix4(head.matrixWorld);
   if(dt>.27)return;
   const {x,y,z}=nose;
   if(dt>0&&!r.surfaced&&b>.179&&y>.008){
      r.surfaced=true;r.at=t;r.x=x;r.z=z;
      for(const sign of [-1,1])drop?.(x+.102*sign*site.dz,y,z-.102*sign*site.dx,0,d.yaw+sign*1.86);
      MarshAudio.grove?.('fordBreath',x,z,.932,{x:8*x,y:8*z,ambient:true})
   }
   if(r.surfaced&&t-r.at<2.36)breath.set(r.x,r.z,t-r.at,.495);
   if(dt>0&&!r.dipping&&t>4.75&&y<.126){
      r.dipping=true;r.returned=t;r.x=x;r.z=z;
      splash(x,z,.168,'croc')
   }
   if(r.dipping)breath.set(r.x,r.z,t-r.returned,.277)
 }
 // A stone that masks the brow must block the glass even though it
 // can be stepped on. This segment is expressed in the ford's own axes.
 function blocks(p){
   if(!ford)return false;
   const eye=v.eye.position,u=(eye.x-site.x)*site.dz-(eye.z-site.z)*site.dx,
     w=(eye.x-site.x)*site.dx+(eye.z-site.z)*site.dz;
   const du=(p.x-eye.x)*site.dz-(p.z-eye.z)*site.dx||1e-8;
   const dw=(p.x-eye.x)*site.dx+(p.z-eye.z)*site.dz||1e-8;
   for(const q of site.stones){
     if(q.level<p.y)continue;
     const a=(q.r-q.rx-u)/du,b=(q.r+q.rx-u)/du;
     const f=(q.t-q.rz-w)/dw,g=(q.t+q.rz-w)/dw;
     const t=min(1,max(a,b),max(f,g));
     if(t>=max(0,min(a,b),min(f,g))&&eye.y+(p.y-eye.y)*t<q.level)return true
   }
   return false
 }
 // Watch the visible brow or the two nostrils inside the actual
 // brackets (56 x 28 HUD pixels). This code never enters rifle ray tests.
 const eyePoint=V(),projected=V();
 function glimpse(d){
   if(!d||d.dead||!live(d.a)||d.frame==null)return;
   for(const side of [-1,1,0]){
     eyePoint.set(side*4,side?6.24:5.38,side?8.37:22.23).applyMatrix4(d.mouth.matrixWorld);
     if(eyePoint.y<.014)continue;
     const p=projected.copy(eyePoint).project(v.eye);
     if(p.z<0||p.z>=1||abs(p.x)*480>26||abs(p.y)*270>13)continue;
     if(!blocks(eyePoint)&&obstacleBetween(v.eye.position,eyePoint)===Infinity)
       return {a:d.a,distance:eyePoint.distanceTo(v.eye.position)}
   }
 }
 c.fordActivity=a=>{
   const r=live(a);if(!r)return;
   return r.breath>.28?'물 위로 숨을 내쉼':r.state==='leave'?'몸을 낮추는 중':r.state==='glide'?'돌 틈으로 접근 중':'수면 아래를 헤엄침'
 };
 function info(){return {site,ford,actor,trip,ticket,row}}
 return {update,live,surface,info,blocks,glimpse,snapshot,get actor(){return actor},get site(){return site}}
}
