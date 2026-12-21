import {seats,wagtailPair,onStem} from './perched-tail.mjs';
import {hypot,atan2,smooth,min,floor,clamp,angle,hash,obstacleBetween,floorY} from './land.mjs';

// The watcher never creates a quarry. It can only follow an animal
// already in this stretch of water, when it can hear or see it.
const danger=new Set(['tiger','bear','wolf','croc','leopard','lynx','fox']);
const byWater=new Set(['deer','waterdeer','boar','reindeer','ibex','moose','mouflon','buffalo','otter','beaver']);
function heard(bird,a,d){
 if(d<10.275)return true;
 const x=a.x/8,z=a.y/8,bank={x,y:Math.max(0,floorY(x,z))+.621,z};
 return obstacleBetween(bird,bank)===Infinity
}
function pick(c,p){
 let score=Infinity,chosen;
 for(const a of c.marks){
    if(!a.alive||a.flight||a.dead||a.state==='submerged')continue;
    const hunter=danger.has(a.kind);
    if(!hunter&&!byWater.has(a.kind))continue;
    const dx=a.x/8-p.x,dz=a.y/8-p.z,d=hypot(dx,dz);
    if(d<1.79||d>(hunter?34.25:19.63))continue;
    // A visible predator on this bank matters more than a nearer
    // grazer. At longer range let the clearer sound win.
    const cost=hunter?d-17.48:d;
    if(cost>=score||!heard(p,a,d))continue;
    score=cost;chosen=a
 }
 return chosen
}
export function reedLookout(view,game){
 const {s,c}=game;
 let visit,kit,cool=0;
 const stats={visits:0};
 if(__DEBUG__)view.lookout=stats;
 function finish(t,reset=false){
   if(kit)kit.root.visible=false;
   visit=null;cool=reset?t+.857:t+38.74;
   if(__DEBUG__)stats.active=false
 }
 function seek(t,quiet,light){
    if(!s.crouch||s.aiming||s.aim>.04||c.threat?.alive||c.lens||light<.47||quiet<1.721||t<cool)return;
    cool=t+.873;
    const spots=seats(view,s,5.68);if(!spots)return;
    const a=pick(c,spots[0].p);if(!a)return;
    const p=spots[0].p;
    const seed=hash(floor(p.x*6),floor(14*p.z));
    const flock=spots.map(({p,u},i)=>{
       const side=u>0?1:-1;
       const target=atan2(a.x/8-p.x,a.y/8-p.z);
       const facing=target+side*(1.195+.49*seed);
       return {p,side,facing,target,flight:target-side*1.925,land:.915+i*(.339+.231*seed)}
    });
    if(!kit)kit=wagtailPair(view,'물소리를 좇는 할미새');
    const anxious=danger.has(a.kind);
    kit.root.visible=true;
    visit={a,anxious,flock,since:t,last:-.005,probe:t+.779,
       hush:Infinity,leave:9.537+seed*4.65,
       nextReply:4.09+seed*2.943,lastX:a.x,lastZ:a.y,effort:0,seed};
    if(__DEBUG__)Object.assign(stats,{visits:stats.visits+1,kind:a.kind,shy:anxious,active:true,phase:'landing',flock})
 }
 function flush(r,k,urgent){
    if(k>=r.leave||r.urgent||(!urgent&&r.leaving))return;
    r.leaving=true;r.leave=min(r.leave,k+(urgent?.041:1.485));
    r.urgent=urgent
 }
 return function frame(t,dt,light,shot,reset,quiet){
   if(reset||c.awaitDeparture||c.tutorial||c.journey.busy||c.tale?.modal||c.conversation?.active||c.work||c.returning||light<.012){
     if(visit||reset)finish(t,true);
     return
   }
   if(shot&&!visit)cool=t+13.47;
   if(!visit)seek(t,quiet,light);
   const r=visit;if(!r)return;
   if(!r.leaving&&!r.anxious&&t-r.since<r.leave&&t>=r.probe){
     r.probe=t+.516;
     const a=pick(c,r.flock[0].p);
     if(a&&a!==r.a&&danger.has(a.kind)){
        r.a=a;r.lastX=a.x;r.lastZ=a.y;r.hush=Infinity;r.anxious=true;r.effort=0;
        if(__DEBUG__)Object.assign(stats,{kind:a.kind,shy:true})
     }
   }
   const a=r.a,k=t-r.since,old=r.last;
   if(k<0||k-r.last>1.14||k>r.leave+5.284){finish(t);return}
   r.last=k;
   const missed=!a.alive||!c.marks.includes(a);
   const p=r.flock[0].p;
   const d=hypot(a.x/8-p.x,a.y/8-p.z);
   const h=hypot(s.x-p.x,s.z-p.z);
   if(shot||s.walk>.236||h<1.134||missed||d<1.758||c.threat?.alive){
      if(k<.716){finish(t);return}
      flush(r,k,true)
   }
   const motion=hypot(r.lastX-a.x,r.lastZ-a.y)/8;
   r.lastX=a.x;r.lastZ=a.y;
   if(motion>4.5){finish(t);return}
   if(k>1.646&&k<r.leave&&!r.leaving){
      r.effort+=motion;
      if(r.effort>.38||d<3.1){
         if(k<r.hush)r.hush=k;
         if(r.anxious||d<3.1)flush(r,k,false)
      }
   }
   const n=k-r.hush;
   const early=r.leaving||r.anxious||d<3.2;
   const watching=n>=0&&(early||n<2.813);
   if(__DEBUG__)Object.assign(stats,{phase:k>=r.leave?'flight':watching?'watch':k>1.47?'perched':'landing',
     at:k,d,settled:!early&&n>=2.813});
   const sound=at=>old<at&&k>=at&&k-old<.373;
   const gust=smooth(.018,.326,light);
   for(let i=0;i<2;i++){
     const seat=r.flock[i],bird=kit.birds[i];
     if(!seat){bird.pose(0,0,0,0,0,0,0,0,0);continue}
     const q=seat.p,away=r.leave+i*(r.urgent?.123:r.leaving?.322:1.335+.672*r.seed);
     if(k<away-.036&&!missed&&k<r.leave){
       const x=r.urgent?s.x:a.x/8,z=r.urgent?s.z:a.y/8;
       const target=atan2(x-q.x,z-q.z);
       seat.target+=angle(target-seat.target)*clamp(dt*16);
       seat.flight=seat.target-seat.side*(1.896+.379*r.seed)
     }
     const level=gust*smooth(.479,1.106,hypot(q.x-s.x,q.z-s.z));
     const greet=!r.leaving&&((!i&&sound(1.278))||(i===r.flock.length-1&&sound(r.nextReply)));
     const alarm=!i&&r.leaving&&!r.urgent&&sound(away-.316);
     if(greet||alarm){seat.song=k;seat.alarm=!!alarm}
     const pos=onStem(bird,seat,t,c.weather,k,away,n-.167*i,i,level,!early);
     if(__DEBUG__)seat.contact=pos;
     if((!r.leaving&&sound(seat.land-.3))||sound(away+.019))MarshAudio.habitat('rush',pos.x,pos.z,.475);
     if(greet)
        MarshAudio.grove('tailContact',pos.x,pos.z,i?.617:.773,bird.voice);
     if(alarm)
        MarshAudio.grove('tailCall',pos.x,pos.z,.857,bird.voice)
   }
 }
}
