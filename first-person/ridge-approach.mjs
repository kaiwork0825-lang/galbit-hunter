import {hypot,abs,min} from './land.mjs';
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const turns=[[1,0],[0,-1],[-1,0],[0,1],[1,1],[1,-1],[-1,-1],[-1,1]];

// Ordinary roaming picks a nearby patch. A herd mate may have a bank
// between it and the leader. Search only for the approach, in small
// batches while the deer is resting, then let roaming execute each leg.
export function* approach(c,a,dest,good){
 const start={x:a.x,y:a.y,i:0,j:0,cost:0,score:0},open=[start],seen=new Map([[0,0]]);
 const stride=13,span=gap(a,dest);
 const clear=(p,q)=>{
   if(!c.grovePaths.clear({kind:a.kind,scale:a.scale,x:p.x,y:p.y},q.x,q.y))return false;
   const steps=Math.ceil(gap(p,q)/3.15);
   for(let i=1;i<=steps;i++)if(!good(a,p.x+(q.x-p.x)*i/steps,p.y+(q.y-p.y)*i/steps))return false;
   return true
 };
 if(clear(start,dest))return [dest];
 for(let count=0;open.length&&count<721;count++){
   if(count&&count%19===0)yield;
   let best=0;
   for(let i=1;i<open.length;i++)if(open[i].score<open[best].score)best=i;
   const p=open[best];open[best]=open.at(-1);open.pop();
   if(p.cost>seen.get(p.i*4096+p.j))continue;
   const dist=gap(p,dest);
   if((dist<47||count%13===4)&&clear(p,dest)){
     const route=[dest];
     for(let b=p;b;b=b.prev)route.push(b);
     const hops=[];
     // String-pull the grid path to avoid a visible zigzag.
     for(let i=route.length-1;i>0;){
       let j=i-1;
       while(j>0&&clear(route[i],route[j-1]))j--;
       hops.push({x:route[j].x,y:route[j].y});i=j
     }
     return hops
   }
   for(const [u,v] of turns){
     const i=p.i+u,j=p.j+v,k=i*4096+j;
     const cost=p.cost+stride*(u&&v?Math.SQRT2:1);
     if(seen.has(k)&&seen.get(k)<=cost+.0001)continue;
     const b={x:start.x+i*stride,y:start.y+j*stride,i,j,cost,prev:p};
     const remain=gap(b,dest);
     if(cost+remain>span+min(500,191+span*.8)||!clear(p,b))continue;
     const cross=abs((b.x-dest.x)*(start.y-dest.y)-(b.y-dest.y)*(start.x-dest.x))/(span||1);
     b.score=cost+1.27*remain+.012*cross;
     seen.set(k,cost);open.push(b)
   }
 }
}
