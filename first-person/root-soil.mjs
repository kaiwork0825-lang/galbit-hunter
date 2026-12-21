import {cos,footing,height,hypot,max,min,rng,sin,smooth,wet} from './land.mjs';

const colors={
 mud:[0x37251f,0x4e3728,0x604433,0x755539,0x89704c,0x807249],
 roots:[0x432b20,0x60422e,0x735031,0x89623d,0xac804d,0x988144],
 leaves:[0x44251b,0x673723,0x77502e,0x925936,0xb36930,0xd48938],
 pine:[0x39261e,0x573826,0x704930,0x876341,0x9b784b,0x717342],
 night:[0x231b20,0x2e2426,0x37292b,0x433331,0x5a4034,0x625037]
};
const capacity=16;
export function turnedSoil(v,game,swarm,cube,swarms){
 const {c,s}=game;
 const r=rng(87123),digs=[],soil=swarm(capacity*16);
 soil.name='멧돼지와 오소리가 헤친 흙';
 swarms.push(soil);
 let seed,day,px,pz,last=-1;
 game.digs=digs;
 function throwSoil(x,h,z,yaw,surface,kind,slot,k){
   if(hypot(s.x-x,s.z-z)>21)return;
   const boar=kind==='boar',dx=sin(yaw),dz=cos(yaw);
   const len=(boar?9.6:8.15)*k,side=(slot?1:-1)*(boar?-1:1);
   const patch={x,z,dx,dz,y:h,yaw,surface,kind,len,side,boar,bits:[],slot,when:s.time,wear:0};
   for(let i=digs.length-1;i>=0;i--){
     const p=digs[i];
     if(p.kind===kind&&p.slot===slot&&hypot(p.x-x,p.z-z)<.53*len)digs.splice(i,1)
   }
   if(digs.length>=capacity)digs.shift();
   digs.push(patch);
   // The heavy snout pries up sod to one side. A rake of the much
   // smaller claws sends grit under the chest in two narrow fans.
   const dry=surface!=='mud',amount=boar?11:7;
   for(let i=0;i<amount;i++){
     const leaf=i===3&&dry;
     const vx=side*(.4+r()*.88)*(boar?1.21:.793);
     const vz=boar?.75*r()-.39:-.561-.829*r();
     const lift=(boar?2:1.5)*(.48+.61*r())*(dry?1:.844);
     const radius=k*(.51+1.38*r())*(leaf?1.11:1);
     patch.bits.push({x:x+(r()-.5)*.184*len,z:z+(r()-.5)*.174*len,
       vx:vx*dz+vz*dx,vz:vz*dz-vx*dx,lift,radius,leaf,spin:r()*6.28,
       color:leaf?5:i%4+1,land:false,delay:r()*.076})
   }
   MarshAudio.grove('soilScrape',x,z,boar?.638:.423,{ambient:true,x:x*8,y:z*8})
 }
 game.animals.onDig=throwSoil;
 function draw(p,t,night){
   const {x,z,yaw,dx,dz,boar,len}=p;
   const age=t-p.when;
   const shade=colors[night?'night':p.surface]||colors.roots;
   const life=smooth(1,.58,p.wear);
   const width=len*life;
   // Keep each claw mark on its own tread. Avoid coplanar overlaps at
   // repeated digs and keep the furrows visible when the animal moves on.
   for(let i=-1;i<=1;i++){
     const shift=i*len*(boar?.29:.151);
     const u=x+shift*dz,w=z-shift*dx,b=height(u,w);
     if(b!==p.y)continue;
     const size=width*(boar?.338:.0945);
     const length=width*(boar?i?.48:.762:i?.671:.866);
     const thick=(boar?.017:.009)*life*smooth(.23,0,age)+.004;
     cube(soil,u,b+.003+.0011*i,w,size,thick,length,shade[boar&&i?1:0],0,yaw)
   }
   for(const q of p.bits){
     const dt=age-q.delay;
     if(dt<0||q.gone)continue;
     if(!q.land){
       q.u=q.x+q.vx*dt;q.w=q.z+q.vz*dt;
       q.h=p.y+.023+q.lift*dt-4.905*dt*dt;
       const floor=height(q.u,q.w);
       if(q.h<=floor+.01){
         const kind=footing(q.u,q.w,wet(q.u,q.w));
         if(floor<.02||kind==='deck'||kind==='lodge'||kind==='water'){q.gone=true;continue}
         q.land=true;q.h=floor;q.stop=dt
       }
     }
     const rad=q.radius*life;
     const high=rad*(q.leaf?.183:q.land?.68:.97);
     const a=q.land?q.stop:dt;
     const h=q.land?q.h+high*.447:q.h;
     cube(soil,q.u,h,q.w,rad*1.18,high,rad,shade[q.color],q.land?.051:dt*9.51,q.spin+a*7.37,q.land?.069:dt*12.13)
   }
 }
 function update(t,w,night,stage){
   const dt=t-last;
   if(seed!==c.runSeed||last<0||dt<0||dt>2||day!==c.frontier.days||hypot(s.x-px,s.z-pz)>8||stage)digs.length=0;
   seed=c.runSeed;day=c.frontier.days;px=s.x;pz=s.z;last=t;
   for(let i=digs.length-1;i>=0;i--){
     const p=digs[i];
     p.wear+=max(0,dt)*(.016+.075*w.rain+.099*w.snow);
     if(p.wear>=1||hypot(s.x-p.x,s.z-p.z)>35){digs.splice(i,1);continue}
     if(hypot(s.x-p.x,s.z-p.z)<22)draw(p,t,night)
   }
 }
 if(__DEBUG__)v.digTest={update,digs,soil};
 return update
}
