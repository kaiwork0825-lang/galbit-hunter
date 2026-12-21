import {sin,cos,atan2,hypot,abs,min,max,PI,floorY,height,blocked,snowy} from './land.mjs';

// Distances here are in the original map's eighths of a metre. Leave
// the cotton-grass and the hoofprint where Requests placed them. Find
// a dry trail in front of the lead animal and behind it for two residents.
export const gaps=[0,24.2,53.8];
export function onLine(lane,s){
 const bend=lane.turn*2.6*(1-cos(.038*s));
 return {x:lane.x+lane.dx*s-lane.dy*bend,y:lane.y+lane.dy*s+lane.dx*bend}
}
function ridge(x,y){
 return Districts.index(x,y)===5&&
   Marsh.shore(x,y)>2&&!Terrain.reserve(x,y,4)&&!Districts.reserve(x,y)&&
   !Crossings.at(x,y,5)&&!blocked(x/8,y/8,.494)
}
function stretch(path,direction,limit){
 let h=floorY(path.x/8,path.y/8),p=0,climb=0,snow=0;
 for(let i=2.4;i<=limit;i+=2.4){
   const {x,y}=onLine(path,i*direction);
   if(!ridge(x,y))break;
   const next=floorY(x/8,y/8);
   if(abs(h-next)>.121||abs(height(x/8,y/8)-next)>.118)break;
   if(snowy(Land.region(x,y),x/8,y/8))snow++;
   climb+=abs(next-h);p=i;h=next
 }
 return {p,climb,snow}
}
export function winterTrail(ticket){
 const p=ticket.home,end=ticket.sites.at(-1),side=atan2(p.y-end.y,p.x-end.x);
 let best,top=-Infinity;
 // Broadside at the first sight of the group. In a tight stand trade a
 // long walk for a shorter one rather than crossing a tree or bare rock.
 for(const step of [0,10,22,34]){
   for(let j=0;j<(step?8:1);j++){
     const off=side+PI*j/4;
     const x=p.x+cos(off)*step,y=p.y+sin(off)*step;
     if(!ridge(x,y))continue;
     for(const k of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6])for(const dir of [1,-1]){
       const a=side+dir*PI/2+k*PI/12;
       const path={x,y,dx:cos(a),dy:sin(a),turn:dir};
       const back=stretch(path,-1,58);
       const n=back.p>55?2:back.p>25?1:0;
       if(top>n*41+181-step)continue;
       const ahead=stretch(path,1,169);
       if(ahead.p<57.5)continue;
       const value=n*41+ahead.p-step-abs(k)*4.7-ahead.climb*3.8-back.climb*1.5+.142*ahead.snow;
       if(value>top){
         best={...path,n,length:ahead.p-2,snow:ahead.snow};top=value;
         if(top>235)return best
       }
     }
   }
   if(best&&best.n===2&&best.length>=104)break
 }
 return best
}
