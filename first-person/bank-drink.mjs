import {V} from '../art/hunter/voxel.mjs';
import {abs,angle,bank,clamp,cos,damp,floorY,height,hypot,max,min,PI,sin,smooth,wet} from './land.mjs';

// The source visit is only an intention. A steep, dry ledge or a boardwalk
// is not a drinking place. Keep all four feet around the simulation anchor
// and look for exposed water the animal can reach by leaning its shoulders.
const water=(x,z)=>wet(x,z)&&height(x,z)<=0&&floorY(x,z)<=0;
const lip=V();
const reach={ibex:20.1,mouflon:20.1,moose:22.1,reindeer:24.5};
function look(d,x,z,y,swim){
 if(swim>.08||y>.012+d.k*9.7||bank(x,z)>d.k*29)return;
 const length=(reach[d.kind]||25.93)*d.k;
 let best=-Infinity,turn;
 for(let i=0;i<24;i++){
   const yaw=d.yaw+i*PI/12,dx=sin(yaw),dz=cos(yaw);
   const u=x+length*dx,v=z+length*dz;
   if(!water(u,v)||height(x+dx*length*.62,z+dz*length*.62)>y+.053)continue;
   const score=-bank(u,v)+.124*cos(yaw-d.yaw)+.141*Number(water(u-.11*dx,v-.11*dz));
   if(score>best){best=score;turn=yaw}
 }
 return turn
}

export function lowerDeer(d,x,z,y,swim,allowed,dt,t){
 let r=d.rig.userData.bend;
 if(r&&(d.dead||hypot(r.x-x,r.z-z)>1.1||dt>.29)){
    delete d.rig.userData.bend;r=null
 }
 if(!allowed&&!r)return;
 if(!r){
    const yaw=look(d,x,z,y,swim);
    r=d.rig.userData.bend={x,z,yaw,feet:[0,0,0,0],forward:reach[d.kind]||25.93,age:0,pitch:0,wet:false,beat:0,last:-5,drips:0,raise:0,turn:0}
 }
 if(r.yaw===undefined){
    if(!allowed)delete d.rig.userData.bend;
    return
 }
 const steer=allowed&&d.alert<.18&&swim<.1;
 const error=angle(r.yaw-d.yaw);
 // A few short turning steps take the weight off alternate front feet
 // before the neck extends. The turn stops as soon as an alarm starts.
 if(steer)d.yaw+=clamp(error,-dt*1.49,dt*1.49);
 r.turn=steer?smooth(.025,.48,abs(error)):0;
 r.age+=dt;
 // Hold the forefeet on the lower step at the shoreline. The two
 // hind legs stay on the separate blocks supporting their weight.
 if(r.facing!==d.yaw||r.base!==y){
    r.facing=d.yaw;r.base=y;r.at=[];
    const cs=cos(d.yaw),sn=sin(d.yaw);
    for(let j=0;j<4;j++){
      const side=j%2?1:-1,dx=side*d.k*5.6,dz=d.k*((j>=2?-14:12)+side*2.1);
      const floor=height(x+dx*cs+dz*sn,z-dx*sn+dz*cs);
      r.at.push(clamp((floor-y+.004)/d.k,-5.9,5.1))
    }
 }
 const parked=1-smooth(.02,.33,hypot(r.x-x,r.z-z));
 for(let j=0;j<4;j++)r.feet[j]=damp(r.feet[j],r.at[j],12,dt)*parked;
 const down=steer&&abs(error)<.28;
 r.drinking=down;
 r.pitch=clamp(r.pitch+dt*(down?1.21:-(d.alert>.1?3.4:2.22)));
 const bend=smooth(0,1,r.pitch);
 r.bend=bend;
 r.sip=.5+.5*sin(t*6.41+.76*sin(t*2.07));
 // Mouth in local voxels above the plane. The dark upper lip touches
 // first, followed by a tiny release between draws of water.
 r.plane=(.006+.007*r.sip-y)/d.k;
 if(!steer&&r.pitch===0&&!r.wet&&!r.drips&&hypot(r.x-x,r.z-z)>.31)delete d.rig.userData.bend
}

export function drinkContact(d,t,range,dt,onSip,onDrop){
 const r=d.rig.userData.bend;
 if(!r||r.yaw===undefined||dt<=0||dt>.29||d.dead)return;
 lip.set(0,-5.84,13.17).applyMatrix4(d.mouth.matrixWorld);
 const {x,y,z}=lip;
 const contact=r.drinking&&r.bend>.956&&y<.021&&y>-.026&&water(x,z);
 if(contact){
    if(!r.wet){r.wet=true;r.last=t-.49;r.beat=0;r.drips=0;r.raise=0}
    if(t-r.last>.656&&r.sip<.46){
      r.last=t;
      if(range<38**2)onSip?.(x,z,r.beat,d.kind,d.length);
      r.beat++
    }
 }else if(r.wet&&y>.052){
    r.drips=r.beat?2:0;r.wet=false;r.raise=0
 }
 if(r.drips){
    r.raise+=dt;
    if(r.raise>(r.drips===2?.019:.103)){
       if(range<23**2)onDrop?.(x,y,z,r.drips,d.yaw);
       r.drips--
    }
 }
}

// New rings occupy the shared wildlife slots. A droplet detached on
// alert keeps its own velocity and can land back on a dry bank.
export function drinkingWater(view,game,swarm,cube){
 const {s,animals}=game,beads=swarm(8,.87);
 beads.name='물 마신 주둥이에서 떨어지는 물방울';
 const drops=Array.from({length:8},()=>({start:-1}));
 let next=0;
 function ring(x,z,k){
   const waves=view.uniforms.impulses.value;
   let slot=4;
   for(let i=5;i<waves.length;i++)if(waves[i].z<waves[slot].z)slot=i;
   if(s.time-waves[slot].z>.51)waves[slot].set(x,z,s.time,k)
 }
 animals.onSip=(x,z,i,kind,len)=>{
   const dist=hypot(s.x-x,s.z-z);
   if(dist>17)return;
   const size=clamp(len,.5,1.28);
   ring(x,z,.242+.199*size);
   MarshAudio.grove?.('deerSip',x,z,.599+.133*sin(i*3.88)+.154*size)
 };
 animals.onDrop=(x,y,z,j,yaw)=>{
    Object.assign(drops[next++%drops.length],{x,y,z,start:s.time,vx:-.15*sin(yaw),vz:-.15*cos(yaw),size:j===2?.021:.015})
 };
 return (t,night)=>{
   for(const a of drops){
     if(a.start<0)continue;
     const u=t-a.start;
     if(u<0||u>.773){a.start=-1;continue}
     const x=a.x+u*a.vx,y=a.y+u*(.39-u*4.905),z=a.z+u*a.vz;
     if(y<=max(0,height(x,z),floorY(x,z))){
       a.start=-1;
       if(water(x,z))ring(x,z,a.size*10.6);
       continue
     }
     cube(beads,x,y,z,a.size,a.size*(1.4+u*3),a.size,night?0x9fb2bd:0xf1fbdb,.18,.3,.09)
   }
 }
}
