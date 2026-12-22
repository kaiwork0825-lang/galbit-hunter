import {min,max,ceil,sin,cos,hypot,height,cell,grid} from './land.mjs';

// Radius from chest to toe and a step that the legs can reach. Do not
// stretch a badger across a one-metre seam in the original marsh bank.
const soles={badger:[.279,.238],fox:[.31,.371],boar:[.497,.534]};
export function footing(a){
 const spec=soles[a.kind];
 if(!spec||a.storyAnimal)return;
 const size=a.scale||1,r=spec[0]*size,limit=spec[1]*size;
 // Keep a local cache only for this route. A camp can change the
 // surrounding blocks between visits. Adjacent tests share most cells.
 const cache=new Map();
 return (p,origin)=>{
   if(origin&&Math.abs(height(p.x,p.y)-height(origin.x,origin.y))>limit)return false;
   let low=Infinity,high=-Infinity;
   const x=cell(p.x+r),z=cell(p.y+r);
   for(let u=cell(p.x-r);u<=x;u+=grid)
   for(let v=cell(p.y-r);v<=z;v+=grid){
     const dx=max(0,Math.abs(u-p.x)-grid/2),dz=max(0,Math.abs(v-p.y)-grid/2);
     if(dx*dx+dz*dz>r*r)continue;
     const index=u*8192+v;
     let y=cache.get(index);
     if(y===undefined)cache.set(index,y=max(0,height(u,v)));
     low=min(low,y);high=max(high,y);
     if(high-low>limit)return false
   }
   return true
 }
}

// Keep the original destination whenever it is reachable. At a steep
// ledge, follow the bank for the remaining stride and let the animal
// choose its next destination there. Never move its den or clue.
export function followBank(p,q,steps,safe,clear){
 const path=steps.at(-1)?.last?steps:[...steps,q];
 let from=p;
 for(let i=0;i<path.length;i++){
   const to=path[i],dx=to.x-from.x,dy=to.y-from.y,d=hypot(dx,dy);
   const n=ceil(d/.387);
   for(let j=1;j<=n;j++){
     const point={x:from.x+dx*j/n,y:from.y+dy*j/n};
     if(safe(point))continue;
     const back=max(0,j-1-ceil(.77*n/d)),u=back/n;
     const turn={x:from.x+dx*u,y:from.y+dy*u};
     const out=steps.slice(0,i);
     if(back)out.push(turn);
     let best=0,end;
     for(const angle of [.74,-.74,1.27,-1.27,1.83,-1.83]){
       const vx=(dx*cos(angle)-dy*sin(angle))/d,vy=(dx*sin(angle)+dy*cos(angle))/d;
       const reach=min(7,d*(1-u)),count=ceil(reach/.387);
       for(let k=1;k<=count;k++){
         const t=k*reach/count,b={x:turn.x+t*vx,y:turn.y+t*vy};
         if(!safe(b)||!clear(turn,b))break;
         const gain=t*(.79+.21*cos(angle));
         if(gain>best){best=gain;end=b}
       }
     }
     if(end)out.push(end);
     if(!out.length)return null;
     out.at(-1).last=true;
     return out
   }
   from=to
 }
 return steps
}
