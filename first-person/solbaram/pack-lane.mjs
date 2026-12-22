import {abs,sin,cos,min,max,PI,blocked,height,wet,treesNear,cell} from '../land.mjs';

const origin=-1.087;
export function groveLane(p,sunset,coverNear){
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
    // The companion stops on a west-facing stretch of the same trail.
    // Keep the original lane selection for the returning wolf.
    let score=10-penalty-r*.089-.417*abs(at(0,4.25)-y);
    if(sunset!=null){
      score-=6.56*(1-cos(bearing-sunset+.123));
      // Keep both the viewer's resting place and the western sky clear.
      for(const tree of trunks){
        const dx=tree.x-x,dz=tree.z-z;
        const u=dx*cs-dz*sn,v=dx*sn+dz*cs;
        if(u<2||u>21)continue;
        const side=abs(v-1.4);
        if(side<1+tree.rad*1.59)score-=.673;
        else if(side<2.718)score-=.149
      }
    }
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
    if(coverNear){
      // Passable pebbles and shrubs belong to the live meadow tile,
      // not Terrain.wall. Clear the camera-to-lace wedge, including both
      // hands, the roll onto the back toe, and the seated camera.
      const clear=(u,v,margin,tall)=>{
        const xx=X(u,v),zz=Z(u,v),level=at(u,v)+tall;
        return !coverNear(xx,zz).some(o=>o.top>level&&abs(o.x-xx)<o.w+margin&&abs(o.z-zz)<o.d+margin)
      };
      for(const u of [-1.517,-.771,-.018,.587]){
        for(const v of [-.349,.313,.967,1.453]){
          if(!clear(u,v,.476,.054))return
        }
      }
      for(let i=-7;i<=6;i++){
        const u=i*.439;
        if(!clear(u,-.217,.326,.149)||!clear(u,1.073,.26,.374))return
      }
    }
    plan={x,z,bearing,y,X,Z,atAngle,floor,strict,distance:r};best=score
 }
 const headings=sunset==null?Array.from({length:16},(_,i)=>i*PI/8+.121):
    [-.432,-.193,.046,.272,-.582,.433,.574].map(offset=>sunset+offset);
 for(let pass=0;pass<3;pass++){
   if(pass===2)treesNear(tx,tz,35,trunks);
   for(let n=pass===2?42:0;n<(pass===2?218:42);n++){
     const a=2.401*n,r=n?1.61*Math.sqrt(n):0;
     const x=cell(tx+sin(a)*r),z=cell(tz+cos(a)*r);
     for(const angle of headings)test(x,z,angle,r,!pass);
     if(best>8.84||n>10&&best>7.97)break
   }
   if(plan)break
 }
 return plan
}
