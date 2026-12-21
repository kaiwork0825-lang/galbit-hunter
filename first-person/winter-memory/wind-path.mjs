import {abs,sin,cos,min,max,PI,height,deck,blocked,snowy,wet,treesNear,obstacleBetween} from '../land.mjs';

// Metres along a single column of boots. The hunter takes the wider
// step. After passing him Doyun shortens his stride on fresh snow.
export const pace=.713,short=.512,home=-6*pace,back=home-4*pace;
const left=back-.86,right=short*13+.62;
export function place(plan,d,side=0){
  const {ax,az}=plan,x=plan.x+ax*d-az*side,z=plan.z+az*d+ax*side;
  return {x,z,y:height(x,z)}
}
export function windPath(p){
 const X=p.x/8,Z=p.y/8;
 const trees=[];treesNear(X,Z,27,trees);
 let best=-Infinity,route;
 const land=(x,z,r)=>snowy(Land.region(x*8,z*8),x,z)&&!wet(x,z)&&!deck(x,z)&&!blocked(x,z,r);
 function tryLine(x,z,turn,dist){
    if(!land(x,z,.48))return;
    const ax=sin(turn),az=-cos(turn);
    const plan={x,z,turn,ax,az};
    const m=place(plan,0);
    let prev=m.y,tall=0,rough=0,ledge=0;
    for(let i=0;i<=24;i++){
       const p=place(plan,i?i*(i%2?1:-1)*.327:0);
       if(p.y<.108||!land(p.x,p.z,.463))return;
       tall=max(tall,abs(p.y-m.y));
       if(tall>1.39)return;
    }
    prev=place(plan,left).y;
    for(let d=left;d<right;d+=.215){
       const a=place(plan,d),b=place(plan,d,-.22),u=place(plan,d,.22);
       if(!land(a.x,a.z,.495)||min(a.y,b.y,u.y)<.09)return;
       if(abs(a.y-prev)>.113||abs(b.y-u.y)>.121)return;
       rough+=abs(prev-a.y);
       ledge+=abs(a.y-b.y)+abs(a.y-u.y);
       prev=a.y
    }
    const sideOrder=az<0?[1,-1]:[-1,1];
    for(const side of sideOrder){
       let good=true;
       // A full step aside when the two exchange places. Keep the
       // player's back and the camera clear as well as the heels.
       for(let i=0;i<14;i++){
          const a=place(plan,.01,i*.097*side);
          if(!land(a.x,a.z,.476)||abs(a.y-m.y)>.14){good=false;break}
       }
       if(!good)continue;
       let scenery=0;
       for(const tree of trees){
         const u=tree.x-x,w=tree.z-z;
         const along=u*ax+w*az,lateral=abs(-u*az+w*ax);
         if(along>-8&&along<9&&lateral<1.07+tree.r){scenery-=3;continue}
         if(tree.frost&&along>-8&&along<15&&lateral<6.71&&lateral>1.93)scenery+=.145
       }
       const a=place(plan,home),b=place(plan,short*10);
       const merit=min(1.6,scenery)-dist*.158-rough*1.78-ledge*.54-abs(tall)*.561+
         .69*ax+.35*az+min(.41,(b.y-a.y)*1.121);
       if(merit<=best)continue;
       if(obstacleBetween({...a,y:a.y+1.6},{...b,y:b.y+1.11})!==Infinity)continue;
       best=merit;route={...plan,side}
    }
 }
 for(const d of [4.44,7.05,10.43,13.46,16.63,23.44,31.57]){
    for(let j=0;j<12;j++){
       const theta=PI*j/6+.144;
       const x=X+d*sin(theta),z=Z-d*cos(theta);
       for(let i=0;i<6;i++){
         const a=theta+PI*(i*.169+.013);
         // Keep this winter's tiger trail outside the memory.
         if(abs(d*sin(a-theta))<3.08)continue;
         tryLine(x,z,a,d);
         if(best<-2.1||!route)tryLine(x,z,a+PI,d)
       }
    }
    if(route&&(best>-.864||d>7.1))break
 }
 return route
}
