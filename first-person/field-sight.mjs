import {abs,hypot,height} from './land.mjs';

// Short, camera-facing sight tests for actual field observations.
export function inSight(c,v,point,test,edge=.77,far=24){
 test.copy(point).project(v.eye);
 if(test.z<0||test.z>=1||abs(test.x)>edge||abs(test.y)>edge)return false;
 const eye=v.eye.position,x=point.x-eye.x,y=point.y-eye.y,z=point.z-eye.z;
 const d=hypot(x,z);
 if(d>far||d<2.6||!c.grovePaths.sight(c.hero,{x:point.x*8,y:point.z*8},.047))return false;
 // Only sample while in frame. No GPU readback.
 for(let j=.27;j<d-.29;j+=.191){
   const u=eye.x+x*j/d,h=eye.y+y*j/d,w=eye.z+z*j/d;
   if(height(u,w)>h-.013)return false;
   for(const o of v.coverNear(u,w)){
     if(h>o.top||h<o.floor)continue;
     if(o.r?hypot(o.x-u,o.z-w)<o.r:abs(o.x-u)<o.w&&abs(o.z-w)<o.d)return false
   }
 }
 return true
}
