import {footing,followBank} from './animal-bank.mjs';
import {treesNear,hypot,min,max,ceil,cos,sin,atan2,clamp,scale,wet} from './land.mjs';

// Radius of the chest in metres, with clearance for the shoulders when
// turning. A ground route uses the trunk index shared with player collision.
const widths={
  moose:.536,bear:.528,buffalo:.535,reindeer:.418,deer:.371,ibex:.31,mouflon:.305,
  waterdeer:.243,tiger:.444,leopard:.367,wolf:.304,lynx:.235,fox:.173,
  boar:.364,badger:.213,otter:.152,beaver:.181,croc:.359,raccoon:.172,
  swan:.234,crane:.159,duck:.138,pheasant:.147,rabbit:.129,snowhare:.143,squirrel:.068
};
const size=a=>(widths[a.kind]||.27)*(a.scale||1);
const distance=(p,q)=>hypot(p.x-q.x,p.y-q.y);
const point=a=>({x:a.x/scale,y:a.y/scale});
const world=p=>({x:p.x*scale,y:p.y*scale});
const between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

// Test the swept disc, including between consecutive coarse simulation
// ticks. A resident can always leave a tree it overlaps in an old save.
function nearest(trees,p,q,r){
 let hit=null,first=Infinity;
 const dx=q.x-p.x,dy=q.y-p.y,ll=dx*dx+dy*dy;
 for(const o of trees){
   const x=o.x-p.x,y=o.z-p.y,R=o.r+r;
   const dot=x*dx+y*dy;
   if(ll&&dot<=0)continue;
   const u=ll?min(1,dot/ll):0;
   if(u>=first)continue;
   if((x-dx*u)**2+(y-dy*u)**2<R*R){
     hit=o;first=u
   }
 }
 return hit
}

// Skirt the side with the shorter clear path. Split only intersecting
// segments and trim corners, so a turn starts before the nose hits bark.
function around(p,q,trees,r,allowed,limit=10){
 const path=[p,q];
 for(let i=1;i<path.length;){
   const a=path[i-1],b=path[i],tree=nearest(trees,a,b,r);
   if(!tree){i++;continue}
   if(path.length>limit)return;
   const d=distance(a,b);
   if(d<.034)return;
   const ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;
   const h=(tree.x-a.x)*ux+(tree.z-a.y)*uy;
   const v=(tree.z-a.y)*ux-(tree.x-a.x)*uy;
   const pad=tree.r+r,extra=min(.276,pad*.49);
   let best=null,score=Infinity;
   for(const side of [v>0?-1:1,v>0?1:-1]){
     // When an endpoint is very close to the trunk, start on its
     // tangent. A point halfway down the span can cut through the root.
     const off=v+side*(pad+extra);
     const lead=min(pad,.42+.36*r);
     const a0=clamp(h-lead,0,d),a1=clamp(h+lead,0,d);
     const turn=t=>({x:a.x+ux*t-uy*off,y:a.y+uy*t+ux*off});
     const l=turn(a0),u=turn(a1);
     if(!allowed(l)||!allowed(u))continue;
     const n1=nearest(trees,a,l,r),n2=nearest(trees,l,u,r),n3=nearest(trees,u,b,r);
     if(n1===tree||n2===tree||n3===tree)continue;
     const cost=distance(a,l)+a1-a0+distance(u,b)+(n1||n2||n3?2.35:0);
     if(cost<score){score=cost;best=[l,u]}
   }
   if(!best)return;
   path.splice(i,0,...best)
 }
 // Keep straight runs long. Remove a corner if the chord still clears
 // the bark with a small buffer for the bend of the torso.
 for(let i=1;i+1<path.length;){
   if(!nearest(trees,path[i-1],path[i+1],r+.092))path.splice(i,1);
   else i++
 }
 if(path.length<=2)return path;
 const curve=[p];
 for(let i=1;i+1<path.length;i++){
   const a=path[i-1],b=path[i],c=path[i+1];
   const back=min(.428,.776/max(distance(a,b),.01)),ahead=min(.428,.776/max(distance(c,b),.01));
   const l=between(b,a,back),u=between(b,c,ahead);
   if(back>.015&&ahead>.015&&!nearest(trees,l,u,r+.022)&&allowed(l)&&allowed(u)){
     curve.push(l,u)
   }else curve.push(b)
 }
 curve.push(q);
 return curve
}

export function grovePaths(){
 const cache=new WeakMap(),placed=new WeakSet(),trees=[];
 function stand(a,good,resident=true){
   if(placed.has(a)||!a.alive||(resident&&a.storyAnimal)||a.state==='fly')return;
   placed.add(a);
   const p=point(a),r=size(a);
   treesNear(p.x,p.y,3.3,trees);
   const trunk=nearest(trees,p,p,r),safe=footing(a);
   if(!trunk&&(!safe||safe(p)))return;
   const o=trunk||{x:p.x,z:p.y,r:0};
   const face=atan2(p.y-o.z,p.x-o.x);
   const water=wet(p.x,p.y);
   for(const reach of [.049,.243,.49,.81]){
     for(let i=0;i<20;i++){
       const angle=face+(i%2?1:-1)*ceil(i/2)*Math.PI/10;
       const d=o.r+r+reach;
       const q={x:o.x+cos(angle)*d,y:o.z+sin(angle)*d};
       if(nearest(trees,q,q,r)||wet(q.x,q.y)!==water||safe&&!safe(q,p))continue;
       const pos=world(q);
       if(!good(a,pos.x,pos.y))continue;
       a.x=pos.x;a.y=pos.y;cache.delete(a);return true
     }
   }
 }
 function plan(a,good,goal=a.goal){
   const p=point(a),q=point(goal),r=size(a),span=distance(p,q);
   if(span<.012)return [];
   treesNear((p.x+q.x)/2,(p.y+q.y)/2,span*.5+2.23,trees);
   if(!trees.length||!nearest(trees,p,q,r))return [];
   const allowed=b=>good(a,b.x*scale,b.y*scale);
   // The animal's chosen resting spot can itself fall inside a trunk.
   // End on its near side without touching its home or its evidence.
   const inside=nearest(trees,q,q,r);
   let stop=q;
   if(inside){
     const dx=p.x-inside.x,dy=p.y-inside.z,k=(inside.r+r+.077)/(hypot(dx,dy)||1);
     stop={x:inside.x+dx*k,y:inside.z+dy*k};
     if(!allowed(stop)||nearest(trees,stop,stop,r))return null
   }
   const points=around(p,stop,trees,r,allowed,a.storyAnimal?42:10);
   if(!points)return null;
   let length=0;
   for(let i=1;i<points.length;i++){
     const d=distance(points[i-1],points[i]);
     for(let j=.53;j<d;j+=.53)if(!allowed(between(points[i-1],points[i],j/d)))return null;
     length+=d
   }
   const steps=points.slice(1).map(world);
   if(!inside)steps.pop();
   else steps.at(-1).last=true;
   if(!a.storyAnimal)a.time+=max(0,length-span)*scale/max(a.velocity,1)+.023*steps.length;
   return steps
 }
 function track(a,good){
   const steps=plan(a,good),safe=footing(a);
   if(!steps||!safe)return steps;
   const path=steps.map(p=>({...point(p),last:p.last}));
   let side;
   const clear=(from,to)=>{
     if(!side){side=[];treesNear(from.x,from.y,9.3,side)}
     return good(a,to.x*scale,to.y*scale)&&!nearest(side,from,to,size(a))
   };
   const next=followBank(point(a),point(a.goal),path,safe,clear);
   if(next===path)return steps;
   return next?.map(p=>({...world(p),last:p.last}))
 }
 function toward(a,good){
   let row=cache.get(a);
   if(!row||row.goal!==a.goal){
     row={goal:a.goal,steps:track(a,good),i:0};cache.set(a,row)
   }
   if(!row.steps)return false;
   while(row.i<row.steps.length){
     const b=row.steps[row.i];
     if(b.last||distance(b,a)>.018)return b;
     row.i++
   }
 }
 // Direct charges stay committed to the telegraphed line. Trees stop
 // that motion instead of turning a rush round a hunter's cover.
 function clear(a,x,y){
   const p=point(a),q={x:x/scale,y:y/scale};
   treesNear((p.x+q.x)/2,(p.y+q.y)/2,distance(p,q)*.5+1.57,trees);
   return !nearest(trees,p,q,size(a))
 }
 function landing(a,goal,good){
   const bird={...a,state:'idle',x:goal.x,y:goal.y};
   return stand(bird,good)?{x:bird.x,y:bird.y}:goal
 }
 // The last animal has a clock, a precise stride accumulator and five
 // fixed sites. Route only its movement, never the sites or saved AI state.
 const trails=new WeakMap(),valid=(_,x,y)=>x>=2928&&x<=4288&&y>=-417&&y<=501;
 function enter(a){return stand(a,valid,false)}
 function sight(a,b,r=.056){
   const p=point(a),q=point(b);
   treesNear((p.x+q.x)/2,(p.y+q.y)/2,distance(p,q)*.5+1.57,trees);
   return !nearest(trees,p,q,r)
 }
 function hunt(a,goal,speed,dt,style,stride){
   if(style==='attack'){
     trails.delete(a);
     const d=distance(a,goal);
     if(d<.001)return true;
     const p=between(a,goal,min(1,speed*dt/d));
     if(clear(a,p.x,p.y))return stride(a,goal,speed,dt,style);
     // Brake on the near side. A charge already aimed cannot bend toward
     // a player who stepped sideways or ducked behind a trunk.
     let l=0,h=1;
     for(let i=0;i<7;i++){
       const mid=(l+h)/2,b=between(a,p,mid);
       if(clear(a,b.x,b.y))l=mid;else h=mid
     }
     if(l>.015)stride(a,between(a,p,l),speed,dt,style);
     a.vx=a.vy=0;
     return true
   }
   let row=trails.get(a);
   if(row&&(row.style!==style||distance(row.goal,goal)>(style==='stalk'?3.44:.001)||
       distance(a,row.at)>.1))row=null;
   if(!row){
     const route=plan(a,valid,goal);
     if(!route){
       // When the closest stand is itself boxed in, find a neighbouring
       // patch at the same site. Never cut across a trunk as a fallback.
       let route2;
       for(let j=0;j<12;j++){
         const yaw=atan2(a.y-goal.y,a.x-goal.x)+ceil(j/2)*(j%2?-1:1)*Math.PI/6;
         const b={x:goal.x+8.65*cos(yaw),y:goal.y+8.65*sin(yaw)};
         if(!valid(a,b.x,b.y))continue;
         const alt=plan(a,valid,b);
         if(!alt)continue;
         route2=alt;if(!alt.at(-1)?.last)route2.push(b);
         break
       }
       if(!route2){a.vx=a.vy=0;return true}
       row={steps:route2}
     }else{
       if(!route.at(-1)?.last)route.push({x:goal.x,y:goal.y,end:true});
       row={steps:route}
     }
     Object.assign(row,{style,i:0,goal:{x:goal.x,y:goal.y}});
     trails.set(a,row)
   }
   let left=speed*dt;
   while(left>1e-6&&row.i<row.steps.length){
     const p=row.steps[row.i],b=p.end?goal:p;
     const d=distance(a,b);
     if(d<.00001){row.i++;continue}
     if(style==='stalk'&&p.end&&!clear(a,b.x,b.y)){
       trails.delete(a);a.vx=a.vy=0;return false
     }
     stride(a,b,speed,min(left,d)/speed,style);
     if(d-left<=.00001)row.i++;
     left-=d
   }
   if(row.i===row.steps.length){trails.delete(a);return true}
   row.at={x:a.x,y:a.y};
   return false
 }
 return {stand,toward,clear,landing,hunt,sight,enter}
}
