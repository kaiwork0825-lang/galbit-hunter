import {swimRoute} from './ford-route.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint} from './blocks.mjs';
import {sin,cos,hypot,abs,min,max,atan2,hash,deck,bank,wet,height,blocked,obstacleBetween} from './land.mjs';

// Keep the original two survey clues, home and banks. Find a line into
// the water where a long swimming body clears both shoulders of the ford.
// +Z runs along the animal's track and +X along the stones.
export function fordSite(row){
 const h=row.home,sign=row.sites?.at(-1)||row.survey?.signs?.at(-1);
 const x0=h.x/8,z0=h.y/8,angle=6.283*hash(h.x,h.y);
 const eye=sign&&{x:sign.x/8,z:sign.y/8,y:height(sign.x/8,sign.y/8)+1.57};
 const water=(x,z)=>Districts.index(x*8,z*8)===7&&bank(x,z)<-.32&&height(x,z)<=0&&
    !deck(x,z)&&!Terrain.reserve(x*8,z*8)&&!blocked(x,z,.34);
 const lane=(x,z)=>water(x,z)&&Ecology.terrain('croc',x*8,z*8);
 let best;
 const allowed=(a,x,y)=>Districts.index(x,y)===7&&Ecology.terrain('croc',x,y);
 for(let i=0;i<1096;i++){
   if(i>=243&&best?.ends===2)break;
   const dir=angle+i*2.399963,dx=sin(dir),dz=cos(dir);
   const shift=i<33?0:i<243?.327+(i%11)*.339:1.51+(i%29)*.368;
   const x=x0+cos(i*1.973)*shift,z=z0+sin(i*1.973)*shift;
   if(!lane(x,z))continue;
   const gap=eye?hypot(eye.x-x,eye.z-z):17;
   if(gap<6.77&&best)continue;
   const facing=eye?((eye.x-x)*dx+(eye.z-z)*dz)/gap:.52;
   let cost=abs(.621-facing)*2.143+shift*.21+max(0,11-gap)*.27;
   if(cost>=best?.score)continue;
   const body=(r,t)=>water(x+dx*t+dz*r,z+dz*t-dx*r);
   let lo=0,hi=0;
   for(const dir of [-1,1])for(let k=1;k<=14;k++){
     const t=k*.472*dir;
     if(!body(0,t)||!body(.389,t)||!body(-.389,t))break;
     if(dir<0)lo=-t;else hi=t
   }
   if(lo<2.91||hi<2.56)continue;
   const start=-min(3.382,lo-1.936),end=min(2.615,hi-1.851);
   let safe=true;
   for(let k=0;k<=16;k++){
     const d=start+(end-start)*k/16;
     if(!lane(x+dx*d,z+dz*d)){safe=false;break}
   }
   if(!safe)continue;
   cost+=(3.382+start)*.22+(2.615-end)*.25;
   if(cost>=best?.score)continue;
   const stones=[];let limit=0,ends=0;
   for(const side of [1,-1]){
     let shore=false;
     for(let j=0;j<23;j++){
       const r=side*(1.447+j*.884),t=.134*cos(j*2.41+side+angle);
       const u=x+r*dz+t*dx,w=z-r*dx+t*dz;
       if(deck(u,w)||Terrain.reserve(u*8,w*8)||Districts.index(u*8,w*8)!==7)break;
       if(!wet(u,w)||height(u,w)>.046){shore=true;break}
       if(blocked(u,w,.36))break;
       const level=.124+.048*cos(angle+3.87*j+side);
       const hashCode=hash(u*3,w*3);
       stones.push({x:u,z:w,r,t,side,j,level,hashCode,rx:.361+.046*hashCode,rz:.392+.085*hash(w,u)});
       limit=max(limit,abs(r));
     }
     if(shore)ends++
   }
   if(stones.some(p=>hypot(x0-p.x,z0-p.z)<1.185))continue;
   if(stones.length<4||!stones.some(p=>p.side===1)||!stones.some(p=>p.side===-1))continue;
   cost+=max(0,7-stones.length)*.118+max(0,stones.length-19)*.046+(2-ends)*5.132;
   if(cost>=best?.score)continue;
   if(eye&&obstacleBetween(eye,{x,z,y:.18})!==Infinity)cost+=2.079;
   if(cost>=best?.score)continue;
   const choice={x,z,dx,dz,yaw:atan2(dx,dz),limit,stones,start,end,ends,score:cost};
   if(!swimRoute(h,choice,allowed))continue;
   best=choice;
   if(cost<.382)break
 }
 return best
}

// Wet blocks sit in the channel, low enough to leave the tops dry. The
// two sunken blocks in the middle are deliberately below the swimmer.
export function buildFord(v,site,marked){
 const {x,z,dx,dz,yaw,stones}=site;
 const node=group(v.scene,'선화의 징검다리',x,0,z);
 node.rotation.y=yaw;
 const b=new Blocks(node,v.material,'물때가 낀 현무암',0);
 const box=(u,h,w,s,y,t,c)=>b.brick(u,h,w,s,y,t,c,WOOD,true);
 for(const p of stones){
   const {r,t,level:h,hashCode:a,rx,rz}=p;
   const col=tint(a>.47?0x696760:0x59605d,.87+.27*a);
   // Three offset courses, an exposed corner and a dark waterline.
   box(r,-.631,t,rx*2.331,.666,rz*1.894,0x3a4745);
   box(r,.015,t,rx*1.721,h-.016,rz*2,col);
   box(r,.021,t-.022,rx*2,h-.031,rz*1.39,tint(col,.85));
   box(r-.041,h-.013,t+.027,rx*1.37,.022,rz*1.559,tint(col,1.176));
   box(r+.033,h-.018,t-.024,rx*1.788,.019,rz*1.268,tint(col,1.07));
   box(r+.111,h+.003,t-.081,.086,.009,.051,tint(col,1.36));
   for(let i=0;i<3;i++){
     const u=sin(4.71*i+12.3*a),w=cos(i*2.68+a);
     box(r+u*rx*.803,h-.034,t+w*rz*.58,.112,.038,.093,i?0x556137:0x737d38);
     if(i===1||a>.71)box(r+u*rx*.788,h-.007,t+w*rz*.571,.055,.054,.051,0x959246)
   }
 }
 for(const sign of [-1,1]){
   box(.476*sign,-.671,0,.806,.178,.746,0x424e4a)
 }
 // After the report the herb gatherer leaves a tied warning instead
 // of laying the basket down on the wrong bank again.
 if(marked)for(const side of [1,-1]){
    const p=stones.filter(k=>k.side===side).at(-1);
    if(!p)continue;
    const a=p.r,w=p.t+.508;
    box(a,-.63,w,.078,1.514,.084,0x6c4c34);
    box(a,.789,w,.083,.091,.091,0xae8651);
    for(let i=0;i<4;i++)box(a,.473+i*.043,w,.096,.029,.102,0xcba066);
    box(a,.624,w,.114,.113,.112,0xb1361d);
    for(let i=0;i<6;i++)box(a-.024*i,.625-.067*i,w+.058,.127,.079,.044,i%3?0xb4331a:0xe6582c)
 }
 node.userData.marked=!!marked;
 b.flush();
 return node
}
