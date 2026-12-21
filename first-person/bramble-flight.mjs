import {inSight} from './field-sight.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {cos,sin,angle,atan2,abs,clamp,min,max,smooth,height,hypot,blocked,wet} from './land.mjs';

// Three beds of cover lie between the hunter and the forest. Choose
// them once, at the river, before the hunter turns. The birds cannot
// follow the camera and this event cannot point at a live target.
export function stormLine(c,p,h){
 const towards=clamp(atan2(-2112-p.x,p.y+1026),-.83,.83);
 let best,score=-Infinity;
 const ray=(x,z)=>c.grovePaths.sight(h,{x:x*8,y:z*8},.13);
 const x=h.x/8,z=h.y/8;
 for(const turn of [0,-.18,.18,-.37,.37,-.62,.62,-.94,.94,-1.14,1.14]){
    const yaw=towards+turn,dx=sin(yaw),dz=-cos(yaw);
    if(abs(yaw)>1.15)continue;
    const runs=[];let weight=-1.18*abs(turn);
    const gap=hypot(p.x-h.x,p.y-h.y);
    if(gap>1.4&&(p.x-h.x)*dx+(p.y-h.y)*dz>.858*gap)weight-=3.06;
    for(const [d,r]of [[14.51,-2.96],[10.14,-.34],[7.04,2.24]]){
      let winner=-Infinity,patch;
      for(const side of [0,.87,-.87,1.624,-1.624]){
        const a=x+d*dx-(r+side)*dz,b=z+d*dz+(r+side)*dx;
        if(blocked(a,b,.41)||wet(a,b))continue;
        const y=height(a,b),v=(ray(a,b)?2.1:0)-.546*abs(y-height(x,z))-.516*abs(side);
        if(v>winner){winner=v;patch={x:a,y:y+.24,z:b}}
        if(v>1.88)break
      }
      if(!patch)break;
      runs.push(patch);weight+=winner
    }
    if(runs.length===3&&weight>score){best={yaw,runs};score=weight}
    if(score>5.88)break
 }
 return best
}

export function riverAlarm(view,{s,c}){
 const stir=view.uniforms.riverRush.value;
 const eyes=V(),at=V(),covey=Array.from({length:8},(_,i)=>({phase:1.113+2.4*i,sang:-10,facing:0}));
 let journal,wave,over=false;
 const free=()=>!c.tutorial&&!c.awaitDeparture&&!c.journey.mounted&&!c.journey.busy&&!c.tale.modal&&!c.threat;
 const bearing=()=>angle(wave.yaw-s.yaw);
 const active=()=>wave&&c.tale.q===journal&&c.tale.current?.id==='mill'&&c.tale.guided&&free();
 c.riverAlarm=()=>{
    if(!active())return;
    const side=bearing();
    if(wave.age<.4)return;
    if(!wave.go||wave.age-wave.go<1.69){
       if(abs(side)>.52)return '가지 꺾인 쪽 보기  ·  '+(abs(side)>2.61?'뒤':side<0?'왼쪽':'오른쪽');
       if(s.pitch<-.33)return '고개를 들어 솔숲 살피기';
       return '솔숲 아래 풀숲 지켜보기'
    }
    if(journal.sawFlight&&wave.age-wave.go<4.4)return '풀숲에서 새가 날아오른 순서 살피기'
 };
 if(__DEBUG__){
   view.riverWave=()=>wave;
   view.riverPlan=(p,h)=>stormLine(c,p,h)
 }
 return function fly(mesh,paint,t,dt,light,shot,reset,parts){
   stir.w=0;mesh.userData.riverFlight=0;
   if(c.tale?.q!==journal){journal=c.tale?.q;over=false;wave=null}
   if(over||!journal)return;
   const story=c.tale;
   if(story.current?.id!=='mill'||!story.guided||!journal.read.includes('burr')){
     if(wave){over=true;wave=null}return
   }
   if(!free()||c.paused||c.book.opened||c.atlas.opened)return;
   const p=story.places.burr||story.mark(Storyline.chapters[1].steps[3],1);
   const dist=hypot(c.hero.x-p.x,c.hero.y-p.y)/8;
   if(!wave){
      if(journal.sawFlight||dist>8.4||light<.31||s.run>.47||shot||reset)return;
      const line=stormLine(c,p,c.hero);
      if(!line){over=true;return}
      wave={...line,age:0,day:c.day,began:c.now,delay:0,go:null,landed:0,
        passed:[0,0,0],look:[0,0,0],visited:0}
   }
   const a=wave;
   if(c.day!==a.day||c.now<a.began-.1||dist>24||reset||shot||light<.034){
      over=true;wave=null;return
   }
   dt=clamp(dt,0,.104);
   const old=a.age,age=a.age+=dt;
   const emit=(k,r,g)=>MarshAudio.grove(k,r.x,r.z,g,{x:r.x*8,y:r.z*8,ambient:true});
   const [far,middle,near]=a.runs;
   if(old<.435&&age>=.435)emit('bough',middle,.831);
   if(!a.go){
      if(age>1.1&&abs(bearing())<.55&&s.pitch>-.34&&s.pitch<.37)a.delay+=dt;
      if(a.delay>.37||age>7.61||age>.95&&dist>6.5){
         a.go=age;emit('fieldPads',far,.201)
      }else return
   }
   const u=age-a.go;
   if(u>6.127){wave=null;over=true;return}
   // The grass parts in a single moving strip, shortly before
   // each group takes off. Never flatten the ground or move a tree.
   if(u<2.731){
      const stage=u<1.02?0:1;
      const from=a.runs[stage],to=a.runs[stage+1];
      const fraction=clamp((u-(stage?1.02:.082))/(stage?1.133:.938));
      const x=from.x+(to.x-from.x)*fraction,z=from.z+(to.z-from.z)*fraction;
      const strength=smooth(0,.21,u)*smooth(2.731,2.127,u);
      stir.set(x,height(x,z),z,strength)
   }
   const visible=[false,false,false];
   const scan=!journal.sawFlight&&u>=(a.nextScan??0);
   if(scan)a.nextScan=u+.083;
   const taps=[[.18,'thicketFlight',far,.994],[.873,'fieldGrass',middle,.284],
               [.98,'thicketFlight',middle,.974],[1.727,'fieldPads',near,.163],
               [2.04,'thicketFlight',near,.987],[2.22,'bramble',near,.83]];
   while(a.landed<taps.length&&u>=taps[a.landed][0]){
     const [,k,r,g]=taps[a.landed++];emit(k,r,g)
   }
   for(let i=0;i<8;i++){
     if(mesh.count+parts>mesh.instanceMatrix.count)break;
     const b=covey[i],j=i<3?0:i<5?1:2,site=a.runs[j];
     const young=u-[.179,.973,2.032][j]-.092*(i-[0,3,5][j]);
     if(young<=0||young>=3.73)continue;
     const turn=i<3?-1:i<5?1:(i===6?-1:1);
     const rise=1-Math.exp(-young*1.99);
     const d=(4.29+.155*i)*young*(.626+.374*smooth(0,.52,young));
     const side=sin(b.phase*3.71),az=a.yaw+turn*(1.972+side*.313+.146*sin(young*2.17+b.phase));
     const x=site.x+.53*side+d*sin(az),z=site.z+.416*cos(b.phase)-d*cos(az);
     const y=site.y+(2.45+.541*cos(b.phase))*rise+1.111*young+.119*sin(young*7.273+b.phase);
     const k=(1.25+.13*sin(b.phase))*smooth(0,.16,young)*smooth(3.73,2.52,young)*light;
     if(k<.013)continue;
     b.facing=Math.PI-az;
     const bank=-turn*(.533*(1-rise)+.226*cos(young*3.311+b.phase));
     paint(b,x,y,z,k,t,1,bank,.139+.79*(1-rise));
     mesh.userData.riverFlight++;
     if(j===2&&!a.passed[i-5]){
        a.passed[i-5]=1;
        MarshAudio.habitat('flutter',x,z,.835)
     }
     if(scan&&!visible[j]&&k>.445&&young<1.9&&inSight(c,view,at.set(x,y,z),eyes,.941))visible[j]=true
   }
   if(scan&&!c.threat){
     for(let j=0;j<3;j++)if(visible[j]){
       if(++a.look[j]>=3)a.visited|=1<<j
     }
     if([3,5,6,7].includes(a.visited)){
       journal.sawFlight=true;c.saveRequested=true;
       story.events.hint('도윤아, 저기 봐. 새들이 다 우리 쪽으로 와.',4.63)
     }
   }
 }
}
