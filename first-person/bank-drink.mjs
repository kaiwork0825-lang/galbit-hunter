import {V} from '../art/hunter/voxel.mjs';
import {abs,angle,bank,clamp,cos,damp,floorY,height,hypot,max,min,PI,sin,smooth,wet} from './land.mjs';

// The source visit is only an intention. A steep, dry ledge or a boardwalk
// is not a drinking place. Keep all four feet around the simulation anchor
// and look for exposed water the animal can reach by leaning its shoulders.
const water=(x,z)=>wet(x,z)&&height(x,z)<=0&&floorY(x,z)<=0;
const lip=V();
const reach={ibex:20.1,mouflon:20.1,moose:22.1,reindeer:24.5};
function look(d,x,z,y,swim){
 const young=d.young||d.rig?.userData.young;
 const short=d.kind==='ibex'||d.kind==='mouflon';
 const limit=short?(young?7.3:7.94):9.7;
 if(swim>.08||y>.012+d.k*limit||bank(x,z)>d.k*29)return;
 const length=(reach[d.kind]||25.93)*d.k,shift=.039+d.k*.48;
 let best=-Infinity,turn,edge=false;
 // Use the same compass rays on arrival even if a tree forced a turn.
 // A narrow corner between two dry cells may fit the muzzle only
 // between the first rays. Check the half angles only at such a bank.
 for(let i=0;i<64;i++){
   if(i===32&&(turn!==undefined||!edge))break;
   const yaw=((i%32)+(i<32?0:.5))*PI/16,dx=sin(yaw),dz=cos(yaw);
   const u=x+length*dx,v=z+length*dz;
   if(!water(u,v)||height(x+dx*length*.62,z+dz*length*.62)>y+.053)continue;
   edge=true;
   // Keep the lip clear throughout the short side-to-side drinking motion.
   if(!water(u+dz*shift,v-dx*shift)||!water(u-dz*shift,v+dx*shift)||
      !water(u-.041*dx,v-.041*dz)||bank(u,v)>-.036)continue;
   const score=-bank(u,v)+.141*Number(water(u-.11*dx,v-.11*dz));
   if(score>best){best=score;turn=yaw}
 }
 return turn
}


// Refine a nearby drinking stop before the last stretch of travel. The
// source simulation still walks there, rejects collisions and leaves tracks.
// Do not spend time on the remote census or redirect contract animals.
export function drinkingStop(scene,shape,stag){
 const pi2=2*PI;
 return function stop(a,to,good,clear,occupied){
   const form=shape[a.kind];
   if(form?.[0]!==stag||a.storyAnimal||a.id>=8000||a.id===scene.quest?.targetId||
    hypot(scene.hero.x-to.x,scene.hero.y-to.y)>488)return to;
   const px=to.x/8,pz=to.y/8,k=form[2]*(a.scale||1);
   const yaw=Math.atan2(to.x-a.x,to.y-a.y);
   const test={kind:a.kind,k,young:!!a.young};
   function sip(x,z){
     if(bank(x,z)<.082)return;
     const y=.013+max(0,height(x,z),floorY(x,z));
     const turn=look(test,x,z,y,0);
     if(turn===undefined)return;
     const r=(reach[a.kind]||25.93)*k;
     const u=x+sin(turn)*r,v=z+cos(turn)*r;
     // The path finder can turn a corner on its way here. Test the
     // chest and the short reach of the muzzle at the destination.
     if(scene.grovePaths){
       const end={x:x*8,y:z*8,kind:a.kind,scale:a.scale};
       if(!scene.grovePaths.clear(end,end.x,end.y)||
          !scene.grovePaths.sight(end,{x:u*8,y:v*8},k*4.65))return
     }
     return turn
   }
   if(sip(px,pz)!==undefined)return to;
   // Start with a short shuffle. A blind ledge, tree, dock or another
   // animal can make every candidate invalid. Graze at the original goal then.
   const aim=Math.atan2(bank(px-.22,pz)-bank(px+.22,pz),bank(px,pz-.22)-bank(px,pz+.22));
   for(const dist of [.183,.346,.61,.914,1.21]){
     let best,score=Infinity;
     for(let i=0;i<12;i++){
       const ang=aim+pi2*i/12,x=px+sin(ang)*dist,z=pz+cos(ang)*dist;
       const gap=bank(x,z);
       if(gap<.082||gap>29*k)continue;
       const orient=sip(x,z);
       if(orient===undefined)continue;
       const X=8*x,Y=8*z;
       const cost=abs(gap-11*k)-.157*cos(orient-yaw);
       if(cost>=score||!good(a,X,Y)||occupied(a,X,Y)||!clear(a,X,Y))continue;
       best={x:X,y:Y};score=cost
     }
     if(best)return best
   }
   return null
 }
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
   MarshAudio.grove?.('deerSip',x,z,.599+.133*sin(i*3.88)+.154*size,null,size)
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
       if(water(x,z)){
         ring(x,z,a.size*10.6);
         MarshAudio.grove?.('chinDrop',x,z,a.size>.018?.91:.54)
       }
       continue
     }
     cube(beads,x,y,z,a.size,a.size*(1.4+u*3),a.size,night?0x9fb2bd:0xf1fbdb,.18,.3,.09)
   }
 }
}
