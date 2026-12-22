import {snowpack} from './snowpack.mjs';
import {treesNear,cos,sin,hypot,smooth,snowy,max,min,PI,hash,height,rng} from './land.mjs';

// The clumps start at a real overhanging block, accelerate to the
// ground, then break in a low puff. The sound has the same two contacts.
export function powder(view,game,cube,frost,mist){
 const {s,c}=game,ground=snowpack(view,game);
 const trees=[],flurries=[],exhales=[],r=rng(4921567);
 let last=-1,shots,px,pz,scan=0,exhale=0;
 const colors=[0xf0fafb,0xe9f2f3,0xc8dce3,0xdce5ec];
 function shed(t,w,alarm){
   treesNear(s.x,s.z,16,trees);
   const eye=view.eye;
   let best=Infinity,source;
   for(const a of trees){
     if(!a.powder?.length||a.hidden)continue;
     const ax=a.x-s.x,az=a.z-s.z,d=hypot(ax,az);
     const facing=(ax*sin(s.yaw)-az*cos(s.yaw))/max(.1,d);
     const phase=a.x*.63+a.z*.21-t*1.33-w.cloud*.94;
     const wind=sin(phase+.84*sin(a.z*.51-t*.37));
     if(!alarm&&facing<-.31&&d>4||d<2.1)continue;
     const score=d*.26-facing*3.54-1.35*wind+hash(a.x*17+t,a.z)*3.2;
     if(score>=best)continue;
     best=score;
     let nearest=Infinity;
     for(const p of a.powder){
       const r=hypot(p.x-eye.position.x,p.z-eye.position.z)+.52*p.y;
       if(r<nearest){nearest=r;source=p}
     }
   }
   if(!source)return false;
   return scatter(source,t,w,alarm)
 }
 c.looseSnow=(tree,mark)=>{
   const nearest=tree.powder.reduce((a,b)=>hypot(a.x-mark.x,a.z-mark.z)<hypot(b.x-mark.x,b.z-mark.z)?a:b);
   scatter(nearest,s.time,c.weather,true)
 };
 function scatter(source,t,w,alarm){
   const {x,y,z,dx,dz}=source;
   const burst={x,y,z,t,granules:[],settled:0,alarm};
   for(let i=0;i<39;i++){
     const a=i*2.4,k=r()**1.3,large=i%6===0;
     const vx=dx*.55+cos(a)*.92*k+w.wind*.84,vz=dz*.55+sin(a)*1.11*k;
     const h=height(x+vx,z+vz);
     burst.granules.push({vx,vz,h,delay:r()*.306,size:(large?.121:.042)*(.46+.71*r()),k})
   }
   if(flurries.length>=3)flurries.shift();
   flurries.push(burst);
   MarshAudio.grove('bough',x,z,alarm?1:.49+w.wind*.301);
   return true
 }
 function visitor(t,night){
   const a=c.backSnow;
   if(!a?.awake)return;
   const time=t-a.started;
   if(time<0||time>2.78)return;
   const wind=Moontrail.wind(c),yaw=a.turn;
   for(let j=0;j<16;j++){
     const age=(time-.033*j)/1.963;
     if(age<=0||age>=1)continue;
     const arc=.18+.58*age;
     const x=a.x+sin(yaw)*arc+.148*cos(j*2.4)*age+wind.x*age*.51;
     const z=a.z-cos(yaw)*arc+.155*sin(j*1.72)*age+wind.y*age*.51;
     const y=a.y+.736+.29*age**2+.036*sin(j*.834)+.053*cos(age*7+j*.67);
     const d=(.154+.329*age)*sin(PI*age)**.69*(.84+.23*cos(j*3.56));
     cube(mist,x,y,z,d,d*.72,d*.89,night?0xc9d9ea:0xf6f6ef,.38*age,j,.42*age)
   }
 }
 function bloom(t,night,w){
   const snow=night?0x8696c4:0xf4f9ff;
   for(let j=flurries.length-1;j>=0;j--){
     const p=flurries[j],age=t-p.t;
     if(age>3.45){flurries.splice(j,1);continue}
     let hits=0,uSum=0,vSum=0;
     for(let i=0;i<p.granules.length;i++){
       const a=p.granules[i],dt=age-a.delay;
       if(dt<0)continue;
       const g=4.87-2.71*a.k,h=max(0,a.h);
       const land=Math.sqrt(max(.001,p.y-h)/g),u=min(land,dt);
       const v=dt-land,expand=smooth(0,.69,v);
       const x=p.x+a.vx*(u+expand*.42)+.113*cos(i+u*3);
       const z=p.z+a.vz*(u+expand*.42)+.107*sin(i+u*4);
       const y=max(h,p.y-g*u*u);
       if(v>0&&!p.settled){hits++;uSum+=x;vSum+=z}
       const width=a.size*(1-smooth(.0,.27,v));
       if(width>.001)cube(frost,x,y+.4*width,z,width*1.3,width,width,night?0xadbae8:colors[i%4],u*4,i,u*3.72);
       if(i%3===1){
         const cloud=.53*smooth(.04,.34,u)*(1-smooth(.13,1.1,v));
         if(cloud>.01)cube(mist,x+.23*expand,y+.18+expand*.37,z,cloud*(1+expand),cloud*.72,cloud,snow,0,i,0)
       }
     }
     if(hits>=7&&!p.settled){
       p.settled=1;
       MarshAudio.grove('settle',uSum/hits,vSum/hits,p.alarm?.96:.64+.213*w.wind)
     }
   }
 }
 return (t,w,night)=>{
   ground(t,w);
   const reset=last<0||last>t||t-last>1||hypot(px-s.x,pz-s.z)>6;
   const shot=!reset&&shots<s.shots;
   last=t;shots=s.shots;px=s.x;pz=s.z;
   if(reset){
     scan=t+1.87;exhale=t+.72;
     flurries.length=0;exhales.length=0
   }
   if(s.x<91||s.z> -189||!snowy(Land.region(s.x*8,s.z*8),s.x,s.z)){
     frost.visible=mist.visible=false;return
   }
   const hushed=c.backSnow&&(c.backSnow.age<3.14||c.backSnow.awake&&t-c.backSnow.started<3.31);
   if(shot||t>=scan&&!hushed){
     const triggered=shed(t,w,shot);
     scan=t+(triggered?9.1+6.8*r()-4.6*w.wind:1.64)
   }
   bloom(t,night,w);visitor(t,night);
   if(c.lens||s.aim>.09||c.meals.consuming||s.kneel>.03||c.journey.busy||c.meals.cook||c.conversation.active){
     exhales.length=0;exhale=t+.64;return
   }
   const e=view.eye.position;
   // Keep the last puff on the wind. Heavy breathing takes over the
   // rhythm until the hunter has warmed up.
   if(s.chill)exhale=t+1.26;
   if(t>=exhale){
     exhales.push({t,x:e.x,y:e.y-.126,z:e.z,dx:sin(s.yaw),dz:-cos(s.yaw),rise:sin(s.pitch)*.49,
       scale:.84+.42*s.run+.28*r()});
     exhale=t+3.37-1.65*s.run-.47*s.walk+.3*sin(t*1.81)
   }
   for(let j=exhales.length-1;j>=0;j--){
     const breath=exhales[j],age=t-breath.t;
     if(age>1.63){exhales.splice(j,1);continue}
     for(let i=0;i<9;i++){
       const q=(age-i*.048)/1.177;
       if(q<0||q>1)continue;
       const d=.172+.672*q-.21*q*q;
       const x=breath.x+breath.dx*d+q*(.14*w.wind+.089*cos(i*9.8));
       const z=breath.z+breath.dz*d+q*.093*sin(i*3.79);
       const y=breath.y+breath.rise*d+.165*q-.031+.048*sin(5.1*q+i);
       const r=sin(PI*q)*(.067+.16*q)*breath.scale*smooth(.213,.39,hypot(e.x-x,e.z-z));
       if(r>.001)cube(mist,x,y,z,r,r*.69,r,night?0xb1c1e4:0xe5f1f9,.4*q,i,.42*q)
     }
   }
 }
}
