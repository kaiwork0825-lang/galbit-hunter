import {PI,tau,hypot,min,max,abs,cos,sin,atan2,floorY,blocked} from './land.mjs';

// All points in this file use the survey scale (8 per metre). Leave the
// contract home and both survey marks intact. A male on a dry bank may
// step down to the inlet, provided the walking segment stays on his side.
const at=(p,x,y,d)=>({x:p.x+x*d,y:p.y+y*d});
const shore=p=>Marsh.shore(p.x,p.y);
const pass=p=>Districts.index(p.x,p.y)===0&&!Terrain.reserve(p.x,p.y,0)&&
   Ecology.terrain('duck',p.x,p.y)&&!blocked(p.x/8,p.y/8,.257);
const wet=p=>shore(p)<-2.24&&floorY(p.x/8,p.y/8)<=0;
function stepDown(home,p){
 const n=Math.ceil(hypot(p.x-home.x,p.y-home.y)/1.936);
 for(let i=1;i<n;i++)if(!pass(at(home,p.x-home.x,p.y-home.y,i/n)))return false;
 return true
}
function corridor(p,x,y,compact=false){
 // Search from the landing to the launch. Check both wingtips while
 // the duck is close to the water, then check each voxel row for decks.
 let end;
 for(let j=0;j<=176;j+=4){
    const a=at(p,x,y,j);
    if(!wet(a)||!wet(at(a,y,-x,4.3))||!wet(at(a,y,-x,-4.3)))break;
    if((compact?j>=20&&j%8===4:j>=68&&j%12===8)&&pass(a))end=j
 }
 if(!end)return;
 for(let j=0;j<=end;j+=.86){
    if(!wet(at(p,x,y,j)))return
 }
 return {end,launch:at(p,x,y,end)}
}
export function inlet(row){
 const home=row.home,last=row.sites.at(-1)||home;
 const heading=atan2(home.y-last.y,home.x-last.x);
 const stops=[];
 for(let j=0;j<=52.5;j+=3.5){
   for(let n=0;n<(j?12:1);n++){
     const a=n*tau/12+heading;
     const p=at(home,cos(a),sin(a),j);
     if(!wet(p)||!pass(p))continue;
     stops.push({p,gap:j,score:min(-shore(p),10)-.8*j})
   }
 }
 let chosen,high=-Infinity;
 stops.sort((a,b)=>b.score-a.score);
 for(const {p,gap,score}of stops){
    if(high>score+10)break;
    if(!stepDown(home,p))continue;
    for(let i=0;i<18;i++){
       const delta=PI*(.313+.111*Math.floor(i/2))*(i%2?1:-1);
       const theta=heading+delta,x=cos(theta),y=sin(theta);
       const meet=at(p,x,y,8.87);
       if(!wet(meet)||!pass(meet))continue;
       const path=corridor(meet,x,y);
       if(!path)continue;
       const best=score+.046*path.end-4.59*abs(cos(delta)-.18);
       if(best>high){high=best;chosen={p,meet,...path,gap,x,y}}
    }
    if(chosen&&gap>chosen.gap+3.49)break
 }
 if(!chosen){
   // A bank can have a crenellated strip of unsuitable walking ground.
   // Cross the strip by air only when the entire short hop is clear.
   for(const {p,gap}of stops){
     const hop=!stepDown(home,p);
     if(hop){
       let clear=true;
       for(let j=0;j<gap;j+=1.3){
         const a=at(home,p.x-home.x,p.y-home.y,j/gap);
         if(blocked(a.x/8,a.y/8,.439)||Terrain.reserve(a.x,a.y,0))clear=false
       }
       if(!clear)continue
     }
     for(let i=0;i<36;i++){
       const theta=heading+tau*i/36,x=cos(theta),y=sin(theta),meet=at(p,x,y,8.87);
       if(!wet(meet)||!pass(meet))continue;
       const path=corridor(meet,x,y,true);
       if(!path)continue;
       if(path.end<66&&path.end>44){
           const launch=at(meet,x,y,44);
           if(pass(launch)){path.end=44;path.launch=launch}
       }
       const best=path.end-gap*.2;
       if(best>high){high=best;chosen={p,meet,...path,gap,x,y,hop,paddle:path.end<66}}
     }
     if(chosen)break
   }
 }
 return chosen||null
}
