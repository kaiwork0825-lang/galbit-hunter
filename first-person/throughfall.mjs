import {treesNear,height,floorY,wet,hash,cos,sin,tau,max,min,hypot,floor,smooth} from './land.mjs';

// Rain caught by a crown continues to fall after a shower. Each impact
// is scheduled in game time and is heard at the same spot as the splash.
export function throughfall(view,game,mesh,cube){
 const list=[],drops=Array.from({length:12},()=>({born:-10}));
 let px,pz,next=0,last=-1,cursor=0;
 mesh.name='잎끝 물방울';
 return (t,w,night)=>{
   const {x,z}=game.s;
   if(px===undefined||t<last||hypot(x-px,z-pz)>2.2){
     if(t<last||px===undefined||hypot(x-px,z-pz)>10){
       for(const d of drops)d.born=-10;
       next=t+.12
     }
     px=x;pz=z;treesNear(x,z,8.5,list)
   }
   last=t;
   const wetness=smooth(.07,.72,w.wet+.38*w.rain)*(1-smooth(.01,.2,w.snow));
   if(list.length&&wetness>.06&&t>=next){
     const n=floor(t*39),tree=list[floor(hash(n,37)*list.length)];
     const r=tree.h*(.084+.096*hash(n,13)),angle=tau*hash(7,n);
     const u=tree.x+cos(angle)*r,v=tree.z+sin(angle)*r;
     const y=max(0,height(u,v),floorY(u,v));
     const h=min(6,tree.y+.54*tree.h-y);
     next=t+(.13+.62*hash(11,n))/wetness;
     if(!tree.hidden&&!tree.frost&&h>1.3&&hypot(x-u,z-v)>.91&&!view.coverNear(u,v).some(b=>
       Math.abs(u-b.x)<b.w&&Math.abs(v-b.z)<b.d&&b.top>y+.15)){
       const d=drops[cursor++%drops.length];
       Object.assign(d,{u,v,y,h,angle,born:t,fall:Math.sqrt(h/4.905),landed:false})
     }
   }
   for(const d of drops){
     const age=t-d.born,dt=age-d.fall;
     if(age<0||age>1.4||dt>.21)continue;
     const color=night?0x94abcd:0xd9edeb;
     if(dt<0){
       const l=.02+.086*age/d.fall;
       cube(mesh,d.u,d.y+d.h-4.905*age*age+.5*l,d.v,.021,l,.021,color);
       continue
     }
     if(!d.landed){
       MarshAudio.drip(d.u,d.v,d.y<.02&&wet(d.u,d.v));
       d.landed=true
     }
     for(let i=0;i<3;i++){
       const a=d.angle+i*2.09,r=dt*(.41+.135*i),size=.028*(1-dt/.21);
       cube(mesh,d.u+cos(a)*r,d.y+.022+dt*(1.04-4.905*dt),d.v+sin(a)*r,size,size,size,color)
     }
   }
 }
}
