import {abs,sin,cos,min,max,PI,blocked,height,wet,treesNear,cell} from '../land.mjs';

const origin=-1.087;
export function groveLane(p){
 const tx=p.x/8,tz=p.y/8;
 let best=-Infinity,plan;
 const trunks=[];
 treesNear(tx,tz,28,trunks);
 function test(x,z,bearing,r,strict){
    const sn=sin(bearing),cs=cos(bearing);
    const X=(u,v)=>x+u*cs+v*sn,Z=(u,v)=>z-u*sn+v*cs;
    // The mother has to turn without sweeping her muzzle through a trunk.
    for(const tr of trunks){
       const u=(tr.x-x)*cs-(tr.z-z)*sn,v=(tr.x-x)*sn+(tr.z-z)*cs;
       const add=tr.rad*1.39+.32;
       if(u< -5.6-add||u>6.15+add)continue;
       if(v>-.84-add&&v<1.66+add)return;
       if(v>0&&v<5&&abs(u)<4.61-.779*v+add)return
    }
    const at=(u,v=0)=>height(X(u,v),Z(u,v));
    const y=at(origin,.382);
    if(y<.1)return;
    let penalty=0,last=at(-5.5,-.46);
    for(let j=0;j<=46;j++){
       const u=-5.52+j*.25;
       for(const v of [-.44,.32,1.08]){
          const h=at(u,v);
          if(h<.05||abs(h-y)>(strict?.265:.46)||abs(h-last)>.28)return;
          if(v<0){penalty+=abs(h-last);last=h}
          if(abs(u)<1.5&&abs(h-y)>(strict?.091:.19))return;
          penalty+=abs(h-y)*.012
       }
    }
    const score=10-penalty-r*.089-.417*abs(at(0,4.25)-y);
    if(score<best)return;
    const floor=(u,v=0)=>at(u,v);
    const atAngle=(u,v,h=0)=>({x:X(u,v),y:h,z:Z(u,v)});
    for(const [u,v] of [[0,4.26],[-.81,3],[1.05,3],[origin,.37],[0,0],[1.8,0]]){
       if(abs(y-at(u,v))>.29||blocked(X(u,v),Z(u,v),.36)||wet(X(u,v),Z(u,v)))return
    }
    for(let j=0;j<=36;j++){
       const u=j/3-5.59;
       const w=u>-.2?.39:-.421;
       if(blocked(X(u,w),Z(u,w),.34)||wet(X(u,w),Z(u,w)))return
    }
    plan={x,z,bearing,y,X,Z,atAngle,floor,strict,distance:r};best=score
 }
 for(let pass=0;pass<3;pass++){
   if(pass===2)treesNear(tx,tz,35,trunks);
   for(let n=pass===2?42:0;n<(pass===2?218:42);n++){
     const a=2.401*n,r=n?1.61*Math.sqrt(n):0;
     const x=cell(tx+sin(a)*r),z=cell(tz+cos(a)*r);
     for(let j=0;j<16;j++)test(x,z,j*PI/8+.121,r,!pass);
     if(best>8.84||n>10&&best>7.97)break
   }
   if(plan)break
 }
 return plan
}
