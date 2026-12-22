import {group} from '../art/hunter/voxel.mjs';
import {Blocks,tint,choose,WET,WOOD} from './blocks.mjs';
import {clamp,height,floorY,wet,deck,treesNear,blocked,hypot,abs,min,max,sin,cos,hash,track,rng} from './land.mjs';

// Start from the real quest's unmodified home. Use the same permanent
// topography and tree index on a return visit, even after the hand-in.
// A low shelf must carry the toes. A higher shelf forms the back wall.
export function springSite(home){
 const x0=home.x/8,z0=home.y/8,trees=[];
 const seed=hash(home.x,home.y)*6.28;
 treesNear(x0,z0,9,trees);
 let best;
 // Preserve existing shale shelves. Dense woods and the steeper
 // ridges occasionally need an extra scan facing back across the slope.
 for(let i=0;i<2224;i++){
   if(i===288&&best)break;
   const a=seed+2.39996323*i,r=i<288?1.42+(i%7)*.31+(i>=156?1.39:0):1.36+3.56*((i*.71828183)%1);
   const x=x0+r*sin(a),z=z0+r*cos(a);
   if(wet(x,z)||deck(x,z)||!Ecology.terrain('wolf',x*8,z*8)||Districts.index(x*8,z*8)!==3)continue;
   if(trees.some(t=>hypot(t.x-x,t.z-z)<t.r+.591))continue;
   const yaw=i<288?a+.46*((i*7)%5-2):a+6.283*((i*.41421356)%1),dx=sin(yaw),dz=cos(yaw);
   const cx=x+1.12*dx,cz=z+1.12*dz;
   if(wet(cx,cz)||deck(cx,cz)||Terrain.wall(cx*8,cz*8))continue;
   if(trees.some(t=>hypot(t.x-cx,t.z-cz)<t.r+1.02))continue;
   const at=(u,v)=>height(x+v*dx+u*dz,z+v*dz-u*dx);
   const y=height(x,z),foot=max(y,floorY(x,z));
   let cost=0,top=y;
   for(const side of [-1,1]){
     const f=at(.19*side,.395),h=at(.19*side,-.259);
     cost+=abs(f-y)+abs(h-y);
     top=max(top,at(side*.29,.691),at(side*.31,1.14))
   }
   if(cost>(i<288?.19:.3245)||top-y>.098)continue;
   top=max(top,at(0,.79),at(0,1.04),at(0,1.32));
   const water=max(top+.044,foot+.061);
   if(water-foot>.148)continue;
   const ridge=at(0,1.76),rise=ridge-y;
   if(rise<(i<288?-.31:-.39)||rise>.56)continue;
   const path=track(cx,cz);
   const rank=cost*21+(water-foot-.06)*5+abs(rise-.18)*1.37+.048*r+
      abs(floorY(x,z)-y)*1.6+(path<1.6?7:path<2.34?1:0);
   if(best&&rank>best.rank||blocked(x,z,.28)||blocked(cx,cz,.4))continue;
   best={x,z,y,foot,water,rank,yaw,dx,dz,home,x0,z0,goal:{x:x*8,y:z*8}};
   if(rank<.107||rank<.261&&i>=64)break
 }
 return best
}


// A shallow spring on a bed of wet shale. Unlike the sea-level river,
// this little sheet of water must stay at the exact height of its shelf.
export function shale(view,site){
 const {x,water,z,yaw}=site;
 const root=group(view.scene,'산 아래 옹달샘',x,water,z);
 root.rotation.y=yaw;
 const b=new Blocks(root,view.material,'샘가의 이끼와 물줄기',0);
 const random=rng((x*131189+z*51)|0);
 const stone=[0x676152,0x615c4d,0x68594c,0x4f5150,0x535750,0x595648];
 const moss=[0x60803b,0x658046,0x7b883a,0x878942,0x858648,0x747d32];
 function rock(u,v,h,w,d,k=0,wet=1){
   const tone=choose(stone,random());
   const a=(random()-.49)*.64;
   b.local(u,h,v,a);
   const drop=min(.081,.246*h+.011);
   b.brick(0,-.641,0,w,.636-drop,d,tint(tone,.67),WET);
   b.brick(0,-drop-.036,0,w*.974,drop+.016,d*.973,tone,wet?WET:WOOD);
   b.brick(0,-.023,0,w*.826,.023,d*.872,tint(tone,1.18),wet?WET:WOOD);
   for(let i=0;i<k;i++){
     const cx=w*(random()-.5)*.78,cz=d*(random()-.5)*.786;
     const s=.041+.128*random();
     b.brick(cx,-.037,cz,s,.029+.043*random(),s*.92,choose(moss,random()),WOOD)
   }
 }
 for(let i=0;i<18;i++){
   const a=i*.349,side=sin(a),l=cos(a);
   const r=.58+.057*sin(6*a);
   const u=r*side,v=1.081+.48*l;
   const h=max(.018,.071+.036*l+.058*random()-.068*max(0,-l));
   if(v<.74&&abs(u)<.29)rock(u,v+.005,.016,.218,.121);
   else rock(u,v,h,.224+random()*.195,.219+random()*.155,3+3*(i%3),v<1.4)
 }
 // Overlapping side stones leave an opening at the lip for the muzzle.
 rock(-.19,1.813,.414,.862,.692,19);
 rock(-.51,1.552,.317,.443,.742,9);
 rock(-.677,1.23,.185,.402,.398,13);
 rock(.535,1.63,.267,.647,.516,15);
 rock(.843,1.73,.136,.296,.503,8);
 rock(.112,1.51,.197,.385,.32,7);
 rock(-.137,1.525,.172,.327,.29,5);
 rock(-.038,1.481,.223,.209,.257,4);
 b.reset();
 // Flat lit surface with a second darker patch where the spring deepens.
 for(let j=-7;j<=7;j++){
   const d=.08*min(5,1+7-abs(j)+Number(abs(j)<5));
   b.brick(.002*j,-.318,1.088+j*.061,d*2,.317,.0612,0x394b46,WET);
   b.face(.002*j-d,-.001,1.088+j*.061-.0305,d*2,.001,.061,2,0x3e6a63,13)
 }
 b.brick(-.018,-.01,1.405,.062,.214,.037,0x8cbdbe,14);
 for(let i=0;i<8;i++){
   const q=i/8;
   b.brick(-.023+.029*q,.183-.194*q**2,1.368-.155*q,.066-.022*q,.036,.033,0x9ccfc5,14)
 }
 for(const side of [-1,1])for(let j=0;j<7;j++){
   const u=side*(.65+.33*random()),v=.798+1.18*random();
   rock(u,v,random()*.116-.049,.136+.181*random(),.147+random()*.202,2);
   const size=.143+.238*random();
   for(let i=0;i<7;i++){
     const a=2.4*i+j,d=size*(.54+.76*random()),h=size*(.59+.47*random());
     const color=choose(moss,random());
     b.local(u,-.008,v,a);
     for(let k=0;k<6;k++){
       const p=k/6;
       b.brick(0,h*(1.92*p-1.3*p*p),p*d,.026+.058*sin(3.14*p),.052,.057,tint(color,.76+p*.617),WOOD)
     }
   }
 }
 b.flush();
 return ()=>{view.scene.remove(root);root.traverse(o=>o.geometry?.dispose())}
}

// Do not wade through the spout or reach into the pool through its
// rear wall. The low lip on either side can be reached without moving.
export function backStone(p,x,z){
 const dx=x-p.x,dz=z-p.z;
 if(abs(dx)>3||abs(dz)>3)return false;
 const u=dx*p.dz-dz*p.dx,t=dx*p.dx+dz*p.dz;
 return (t-1.82)**2/.327+(u+.073)**2/.81<1||
    (t-1.43)**2/.119+(u+.553)**2/.192<1
}

export function springReach(p,hero){
 const x=hero.x/8,z=hero.y/8;
 const u=x-p.x,v=z-p.z;
 if(abs(u)>3||abs(v)>3||u*p.dx+v*p.dz>1.326||backStone(p,x,z))return;
 const cross=clamp((u*p.dz-v*p.dx)*.21,-.168,.168);
 const X=p.x+p.dx*.968+p.dz*cross,Z=p.z+p.dz*.968-p.dx*cross;
 const reach=hypot(X-x,Z-z);
 if(reach>1.47||abs(floorY(x,z)-p.water)>.382)return;
 return {x:X,z:Z,y:p.water,yaw:Math.atan2(X-x,z-Z),reach}
}
