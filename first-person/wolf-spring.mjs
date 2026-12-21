import {V,vox} from '../art/hunter/voxel.mjs';
import {sin,cos,abs,angle,clamp,hypot,max,min,smooth,mix,damp,height} from './land.mjs';
import {shale,springSite,springReach} from './spring-site.mjs';

const atWater=new WeakMap();
export const lapping=a=>atWater.get(a)?.drinking;
export function springPhoto(a,v,bounds){
 const r=atWater.get(a);
 if(!r?.drinking||!a.alive||a.warning>0||a.activity!=='drink'||a.state!=='graze')return;
 const ndc=r.p.copy(r.chin).project(v.eye);
 const {u=0,r:y=0,crop=1}=bounds||{};
 const x=.5+.5*ndc.x,z=.5-.5*ndc.y;
 if(ndc.z<0||ndc.z>=1||x<u+.012||x>u+crop-.012||z<y+.02||z>y+crop-.014)return;
 if(r.rig.worldToLocal(r.p.copy(v.eye.position)).z< -17)return;
 if(bounds){
    const d=-r.p.copy(r.chin).applyMatrix4(v.eye.matrixWorldInverse).z;
    if(v.covered(x,1-z,.039*crop,.044*crop,d-.11,false)>.36)return
 }
 return 'spring'
}

// Only the observation wolf returns to this spring. Pursuit, noise, scent,
// the two clues and the 2 s watch still run through the original reserve.
export function wolfSpring(c,v){
 const q=Contracts.jobs[33],u=v.uniforms;
 let site,home,dispose,visit,next=0,who,owner;
 function atLip(){
   if(!dispose||!site||c.tutorial)return;
   return springReach(site,c.hero)
 }
 function update(){
   if(owner!==c.hero&&c.hero){owner=c.hero;Supplies.bindSpring(owner,atLip)}
   const book=c.frontier;
   const row=book&&(Requests.ongoing(c,q)||book.log.find(r=>r.id===q.id));
   const centre=row?.home;
   if(home!==centre){
     home=centre;
     visit=null;site=null;next=0;who=null;
     dispose?.();dispose=null;
     u.spring.value.set(880,880,0,0);u.springRing.value.set(0,0,-10)
   }
   if(!home)return;
   const d=hypot(home.x-c.hero.x,home.y-c.hero.y)/8;
   if(d>112){
     if(dispose){dispose();dispose=null;u.spring.value.set(880,880,0,0)}
     return
   }
   if(d>97)return;
   if(site===null)site=springSite(centre);
   if(!site||dispose)return;
   const {x,z,dx,dz}=site;
   dispose=shale(v,site);
   u.spring.value.set(x+dx*1.079,z+dz*1.079,dx,dz)
 }
 c.springAt=()=>dispose?site:null;
 c.followSpring=(a,dt,walk,halt,good)=>{
   if(!site||!dispose||a.resident||a.warning>0||a.activity==='flee'||a.pursuit||a.retreat?.length)return false;
   const ticket=Requests.owner(c,a);
   if(!ticket||ticket.id!==q.id||!Requests.confirm(ticket)||!Requests.able(c,q))return false;
   if(a!==who){who=a;next=0;visit=null}
   const gap=hypot(a.x-site.goal.x,a.y-site.goal.y);
   if(visit?.arrived&&gap<.15&&!a.goal&&a.state!=='alert'){
     visit.age+=dt;
     if(visit.age>9.45){
       halt(a,'rest',1.7);visit=null;next=c.now+12;
       return true
     }
     const t=visit.age;
     const sip=(t>1.11&&t<4.14)||(t>5.57&&t<8.61);
     halt(a,sip?'drink':'rest',1.05);
     return true
   }
   if(visit&&a.goal===site.goal)return false;
   // A root, cliff, stepping animal or alarm can interrupt the walk.
   // Let the animal leave on its own route before trying again.
   if(visit&&gap>=.15)next=c.now+7.65;
   visit=null;
   if(ticket.sighting?.spring||c.now<next||dt>.4||
     hypot(a.x-c.hero.x,a.y-c.hero.y)>295||!good(a,site.goal.x,site.goal.y))return false;
   if(gap<.15){
     visit={arrived:true,age:0};
     halt(a,'rest',1.05);return true
   }
   if(gap>219)return false;
   visit={arrived:false,age:0};
   walk(a,site.goal,'walk',max(9.1,min(14,a.pace)),'rest');
   return false
 };
 function status(a){
   return who===a&&visit?.arrived&&dispose&&Requests.able(c,q)&&Requests.owner(c,a)&&!a.warning&&!a.pursuit&&!a.goal&&
    !a.retreat?.length&&hypot(site.goal.x-a.x,site.goal.y-a.y)<.15&&
    (a.state==='idle'||a.activity==='drink'&&a.state==='graze')?visit.age:null
 }
 return {update,status,get site(){return site}}
}

function joints(d){
 const spine=d.rig.getObjectByName('Spine'),jaw=d.mouth.getObjectByName('Jaw');
 // The tongue meshes live outside the hit list and only on this clone.
 const tongue=vox(jaw,'물을 뜨는 혀',0,.49,10.14,.42);
 tongue.b(-3,-1,-3,3,1,6,'ad5555').b(-2,-2,5,2,0,9,'e18377').b(-2,-1,8,2,1,10,'d97868').build();
 const tip=jaw.getObjectByName('물을 뜨는 혀');
 const legs=[];
 for(const side of [-1,1])for(const end of [-1,1]){
   const hip=d.rig.getObjectByName('Hip'+side+'/'+end);
   const foot=hip.getObjectByName('Foot'),paw=foot.getObjectByName('Paw');
   legs.push({hip,foot,paw,side,end})
 }
 const ears=[-1,1].map(n=>d.mouth.getObjectByName('Ear'+n));
 const tail=[0,1,2,3].map(n=>spine.getObjectByName('Switch'+n));
 const r={spine,jaw,tip,legs,ears,tail,rig:d.rig,p:V(),chin:V(),tuck:0,drink:0,count:0,last:0};
 atWater.set(d.a,r);return r
}

export function approachSpring(d,t,dt,spring){
 const age=!d.dead?spring.status(d.a):null;
 if(age===null&&!d.seep)return;
 const r=d.seep??=joints(d);
 if(!d.dead&&age!==null){
   const turn=angle(spring.site.yaw-d.yaw);
   d.yaw+=clamp(turn,-dt*2.84,dt*2.84)
 }
 const close=age!==null&&abs(angle(spring.site.yaw-d.yaw))<.15;
 r.site=age!==null?spring.site:r.site;
 const k=age===null?0:smooth(.08,.649,age)*smooth(9.44,8.78,age);
 const first=age<4.74;
 const x=age-(first?.76:5.18);
 const sip=!close?0:smooth(-.13,.48,x)*smooth(3.74,3.28,x);
 r.drink=damp(r.drink,sip,age===null?12:18,dt);
 r.tuck=damp(r.tuck,k,age===null?10:14,dt);
 r.active=age!==null;
 r.age=age;
 // During the pause the ears turn independently and the head looks up.
 r.scan=age===null?0:smooth(4.17,4.66,age)*smooth(5.46,4.76,age);
 r.time=t;
 const phase=x*(first?3.36:3.009)+.046*sin(x*8.7);
 r.phase=phase;
 r.stroke=phase-Math.floor(phase);
 r.lift=sin(Math.PI*r.stroke)**2;
 if(d.dead||age===null&&r.tuck<.016&&r.drink<.016){
   r.tip.visible=false;r.drinking=false;
   r.tuck=r.drink=0;
   for(const {paw} of r.legs)paw.rotation.z=0;
   return
 }
 if(age!==null){
   d.graze=0;d.rest=0;
   d.turn=mix(d.turn,0,r.tuck)
 }
}

export function lapSpring(d,dt,v,bead){
 const r=d.seep;
 if(!r||d.dead||!r.tuck&&!r.drink||!r.site)return;
 const {spine,tip,legs,jaw,tuck:k,drink:w,time:t,scan,lift,site}=r;
 const {rig,mouth}=d;
 const q=1-w;
 for(let i=0;i<r.tail.length;i++){
   const bone=r.tail[i];
   if(!bone)continue;
   const u=t-i*.093;
   bone.rotation.x-=k*(i?i===1?.113:-.087:.213+.26*w);
   bone.rotation.y+=.098*k*sin(2.8*u-.15)
 }
 for(let i=0;i<r.ears.length;i++){
   const ear=r.ears[i];
   const listen=scan+.281*w*max(0,sin(t*6+i*3))**7;
   ear.rotation.y+=listen*(i?-.42:.95);
   ear.rotation.x-=.281*w-.12*listen
 }
 spine.rotation.x=mix(spine.rotation.x,.223+.008*cos(5.21*t),w);
 spine.position.y=mix(spine.position.y,18.79+.095*sin(t*4),w);
 mouth.rotation.x=mix(mouth.rotation.x-.172*scan,.483+.029*lift,w);
 mouth.rotation.y=mix(mouth.rotation.y+.519*scan,.024*sin(t*4.11),w);
 mouth.rotation.z*=q;
 jaw.rotation.x=mix(jaw.rotation.x,.098+.081*lift,w);
 jaw.rotation.y*=q;
 tip.visible=w>.948&&lift>.12;
 tip.scale.z=.42*(.24+.76*lift);
 tip.rotation.x=.082+.18*lift;
 // The bottom of the jaw skims the pool. The extension of the tongue
 // changes independently, so the chin stays out of the water.
 mouth.position.y=mix(mouth.position.y,2.31,w);
 const chin=r.chin;
 jaw.localToWorld(chin.set(0,-2,11));
 const target=site.water+.053-.018*lift;
 const adjust=(target-chin.y)/(d.k*cos(spine.rotation.x));
 mouth.position.y+=clamp(adjust,-5.72,4.84)*w;
 const dx=sin(d.yaw),dz=cos(d.yaw);
 for(const {hip,foot,paw,side,end} of legs){
   const back=end<0;
   const a=mix(hip.rotation.x,back?-.186:.469+.036*side,w);
   const b=mix(foot.rotation.x,back?.314:-1.03-.068*side,w);
   hip.rotation.x=a;foot.rotation.x=b;
   hip.rotation.z=mix(hip.rotation.z,side*(back?.062:.153),w);
   paw.rotation.x=mix(paw.rotation.x,-a-b,k);
   paw.rotation.z=-hip.rotation.z*k;
   if(k>.01){
     const z=hip.position.z-12*sin(a)-8*sin(a+b);
     const x=hip.position.x+sin(hip.rotation.z)*(12*cos(a)+8*cos(a+b));
     const floor=height(rig.position.x+(x*dz+z*dx)*d.k,rig.position.z+(z*dz-x*dx)*d.k);
     const reach=(12*cos(a)+8*cos(a+b))*cos(hip.rotation.z)+1;
     hip.position.y=mix(hip.position.y,reach+clamp((floor+.002-rig.position.y)/d.k,-3.7,3.7),k)
   }
 }
 jaw.localToWorld(chin.set(0,-2,11));
 tip.localToWorld(r.p.set(0,-1.6,8.7));
 const reach=r.p.y-site.water;
 const last=r.drinking;
 r.drinking=r.active&&w>.981&&d.a.activity==='drink'&&abs(chin.y-target)<.014;
 if(last&&!r.drinking){r.drops=2;r.up=0}
 if(r.drops>0&&dt>0){
   r.up+=dt;
   if(r.up>(r.drops===2?.041:.135)){
     bead?.(chin.x,chin.y,chin.z,r.drops--,d.yaw)
   }
 }
 const contact=r.drinking&&reach<.009;
 // At low frame rates the tip can pass through the surface and come
 // back up between two poses. Count each real stroke once, without
 // replaying a backlog after a pause or an interruption.
 const peak=Math.floor(r.phase-.5)+.5;
 const crossed=r.drinking&&last&&r.previous<peak&&r.phase-peak<.53;
 if((contact&&!r.wet||crossed)&&dt>0&&dt<.26&&t-r.last>.191){
   r.last=t;r.count++;
   v.uniforms.springRing.value.set(r.p.x,r.p.z,v.uniforms.clock.value);
   MarshAudio.grove?.('springLap',r.p.x,r.p.z,.65+.136*sin(7.89*t))
 }
 r.previous=r.phase;r.wet=contact;r.reach=reach
}
