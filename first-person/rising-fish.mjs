import {group,vox} from '../art/hunter/voxel.mjs';
import {sin,cos,atan2,abs,hypot,rng,hash,round,wet,bank,deck,height,floorY,snowy} from './land.mjs';

// Follow the current shoal, even if a ripple has carried it down a bank.
// Reject the full path through the shallows, including rocks and planks.
function crossing(view,s,sign){
 for(const b of view.uniforms.shoals.value){
   const x=b.x,z=b.y,d=hypot(s.x-x,s.z-z);
   if(b.w<.55||b.z>1.55||d<1.74||d>5.4||snowy(Land.region(x*8,z*8),x,z))continue;
   const dx=bank(x+.55,z)-bank(x-.55,z),dz=bank(x,z+.55)-bank(x,z-.55);
   const len=hypot(dx,dz);
   if(len<.08)continue;
   const u=-sign*dz/len,v=sign*dx/len;
   let clear=true;
   for(let i=-3;i<=3;i++){
     const a=x+.24*i*u,h=z+.24*i*v;
     if(deck(a,h)||!wet(a,h)||bank(a,h)>-.65||floorY(a,h)>-.12||height(a,h)>-.09||
       view.coverNear(a,h).some(p=>p.top>-.05&&abs(a-p.x)<p.w+.16&&abs(h-p.z)<p.d+.16)){
       clear=false;break
     }
   }
   if(!clear)continue;
   for(const r of view.uniforms.impulses.value){
     if(s.time>=r.z&&s.time-r.z<2.6&&hypot(x-r.x,z-r.y)<3.1)clear=false
   }
   if(clear)return {x,z,u,v}
 }
}

export function risingFish(view,game,impact){
 const {s,c}=game,random=rng(7814),fish=group(view.scene,'여울의 은빛 물고기');
 const scale=.012;
 vox(fish,'은빛 옆줄',0,0,0,scale)
   .b(-2,-3,-5,2,3,7,'b8d4ca').b(-2,-2,-7,2,2,9,'c3dacc')
   .b(-2,1,-6,2,3,7,'517e78').b(-1,2,-4,1,4,5,'406968')
   .b(-2,-3,-4,2,-1,7,'fff1cf').b(-2,0,-7,2,1,5,'86a9a4')
   .b(-2,-1,4,2,1,5,'d58449').b(-2,0,6,2,1,7,'162834')
   .b(-1,-1,9,1,1,10,'deb979').b(0,3,-4,1,5,0,'779698')
   .b(-3,-2,0,3,-1,3,'e2a058').build();
 const tail=vox(fish,'꼬리지느러미',0,0,-6*scale,scale)
   .b(-1,-2,-4,1,2,1,'92b8b5').b(-1,1,-4,1,2,0,'426b6d')
   .b(0,-2,-7,1,2,-4,'88a6a1').b(0,1,-9,1,3,-6,'789196')
   .b(0,-3,-9,1,-1,-6,'dea962').build();
 fish.visible=false;
 let last=-1,x,z,shots,quiet=0,wait,next=0,arc;
 return (w,darkness)=>{
   const t=s.time,dt=t-last,d=hypot(x-s.x,z-s.z);
   const reset=last<0||dt<0||dt>.32||d>4,shot=!reset&&shots<s.shots;
   last=t;x=s.x;z=s.z;shots=s.shots;
   if(reset){arc=null;next=t;quiet=0}
   if(shot)next=t+14;
   fish.visible=false;
   if(c.awaitDeparture||c.journey.busy){quiet=0;arc=null;return}
   if(!arc){
     const hour=c.sun.hour;
     if(reset||shot||s.walk>.15||d>.01||t<next||darkness>.42||w.wind>.53||
        w.rain+w.snow>.16||hour>.23&&hour<.67||deck(x,z)){
       quiet=0;return
     }
     if(!quiet)wait=2.5+2.7*hash(round(x*2),round(z*2));
     quiet+=dt;
     if(quiet<wait)return;
     quiet=0;
     const path=crossing(view,s,random()<.5?1:-1);
     if(!path)return;
     const speed=2.64+.57*random();
     arc={...path,start:t+.052,speed,duration:2*speed/9.81,up:false,down:false};
     next=t+23+random()*19
   }
   const a=arc,u=t-a.start,r=1.2*(u/a.duration-.5);
   if(!a.up&&u>=0){
     a.up=true;impact(a.x-.6*a.u,a.z-.6*a.v,.39,'rise')
   }
   if(u>=a.duration){
     if(!a.down){impact(a.x+.6*a.u,a.z+.6*a.v,.74,'plunge');a.down=true}
     if(u>=a.duration+.066){arc=null;return}
   }
   fish.position.set(a.x+r*a.u,u*(a.speed-4.905*u),a.z+r*a.v);
   fish.rotation.set(atan2(u*9.81-a.speed,1.2/a.duration),atan2(a.u,a.v),.39*sin(14*u),'YXZ');
   tail.rotation.y=.66*sin(42*u);
   fish.visible=true;view.waterMotion(t)
 }
}
