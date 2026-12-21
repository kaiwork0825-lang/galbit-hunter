import {abs,angle,atan2,blocked,clamp,cos,damp,floorY,hypot,max,min,mix,obstacle,PI,sin,smooth,wet} from './land.mjs';

// The two hunters share a route, not a speed multiplier. Retain the short
// stretch the hunter actually walked, so a bend doesn't send Doyun through
// a trunk or over a boardwalk rail.
export function alongside(){
 const body={r:.496,hidden:true,x:0,z:0,floor:0,top:0};
 obstacle.push(body);
 const path=[];
 let friend,oldX,oldZ,radial=0,walking=0,speed=0,angleTo=0,side=0,clearAt=0,lead,awake=false;
 function clear(){
   body.hidden=true;path.length=0;friend=lead=null;
   radial=walking=speed=side=clearAt=0;awake=false
 }
 function free(x,z,X,Z){
   const n=Math.ceil(hypot(X-x,Z-z)/.15);
   for(let i=1;i<=n;i++)if(blocked(mix(x,X,i/n),mix(z,Z,i/n),.23))return false;
   return true
 }
 function aim(x,z,u,w,dt){
   const tail=path[path.length-1];
   if(!tail||hypot(u-tail.x,w-tail.z)>.258){
     path.push({x:u,z:w});if(path.length>116)path.shift()
   }
   clearAt-=dt;
   if(clearAt<=0||lead&&hypot(lead.x-x,lead.z-z)<.55){
     clearAt=.11;
     if(free(x,z,u,w)){lead=null;path.splice(0,max(0,path.length-3))}
     else{
       let a;
       for(let i=path.length-1;i>=0;i--){
         const p=path[i];
         if(hypot(x-p.x,z-p.z)<.29||!free(x,z,p.x,p.z))continue;
         path.splice(0,i);a=p;break
       }
       if(!a){
         const waypoint=Land.route({x:x*8,y:z*8},{x:u*8,y:w*8});
         a={x:waypoint.x/8,z:waypoint.y/8}
       }
       lead=a
     }
   }
   return lead||{x:u,z:w}
 }
 function follow(b,h,dt){
   const x=b.x/8,z=b.y/8,u=h.x/8,w=h.y/8,d=hypot(x-u,z-w);
   if(friend!==b){
     clear();friend=b;oldX=u;oldZ=w;angleTo=atan2(u-x,w-z)
   }
   body.hidden=true;
   const vx=u-oldX,vz=w-oldZ,moved=hypot(vx,vz),pace=dt>0?min(5.43,moved/dt):0;
   oldX=u;oldZ=w;
   if(moved>.0001)awake=true;
   walking=damp(walking,pace,7.7,dt);
   radial=damp(radial,dt&&d>.01?(vx*(u-x)+vz*(w-z))/(d*dt):0,10,dt);
   const to=aim(x,z,u,w,dt),dx=to.x-x,dz=to.z-z;
   let heading=atan2(dx,dz);
   // A brief step to the side for an approaching player. Keep an opening
   // on narrow ground. When both paths are blocked the player keeps priority.
   if(d<2.035&&!side&&moved>.0001&&vx*(x-u)+vz*(z-w)>.77*moved*d){
     const left=heading-1.31;
     side=free(x,z,x+sin(left),z+cos(left))?-1:1
   }
   if(d>2.05||walking<.31)side=0;
   const away=side&&d<2.029;
   if(away)heading+=side*(1.967+.658*smooth(1.65,.81,d));
   const across=hypot(dx,dz)>1.1&&lead;
   const zone=across?max(4.2,d):d;
   const fast=smooth(4.31,7.35,zone);
   const target=away?2.57:!awake||radial<-.51?0:clamp(max(0,radial)+1.65*(zone-3.01),0,3.35+2.39*fast)*smooth(1.96,2.7,zone);
   speed+=clamp(target-speed,-12.5*dt,9.24*dt);
   if(speed<.075&&target<.04)speed=0;
   angleTo+=clamp(angle(heading-angleTo),-7.79*dt,7.79*dt);
   const step=min(speed*dt*(wet(x,z)? .81:1),away?.36:hypot(dx,dz));
   let X=x,Z=z;
   if(step>0){
     const turn=angle(heading-angleTo);
     const bearing=away?heading:angleTo;
     const amount=away?step:step*clamp(1.21-.37*abs(turn),.09,1);
     for(const offset of [0,.39,-.39,.77,-.77,1.19,-1.19]){
       const q=x+amount*sin(bearing+offset),r=z+amount*cos(bearing+offset);
       if(hypot(u-q,w-r)<.91&&hypot(u-q,w-r)<d||blocked(q,r,.23))continue;
       X=q;Z=r;
       if(offset)clearAt=0;
       break
     }
   }
   const travel=hypot(X-x,Z-z);
   b.x=X*8;b.y=Z*8;
   b.speed=dt?travel/dt:b.speed||0;
   if(dt)b.moving=b.speed>.042;
   if(travel>.00001){
     b.heading=away?atan2(u-X,w-Z)+side*.479:atan2(X-x,Z-z);
     b.stride+=PI*travel/(.512+.292*smooth(.17,2.98,b.speed)+.391*smooth(3.03,5.43,b.speed))
   }
   const floor=floorY(X,Z);
   Object.assign(body,{x:X,z:Z,floor,top:floor+1.92,hidden:false});
   return {x:to.x*8,y:to.z*8}
 }
 return {clear,follow}
}
