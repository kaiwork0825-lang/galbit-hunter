import {visitor} from './visitors.mjs';
import {PI,abs,angle,atan2,bank,cos,deck,exp,hash,height,hypot,max,min,sin,smooth,tau} from './land.mjs';

// Fly the actual pool edges. Each bat stays with one pool so walking
// along the shore never resets its flight or turns it toward the camera.
function pools(){
 const dives=[];
 for(const [X,Y,R,S] of Terrain.basins){
   if(Districts.index(X,Y)!==7)continue;
   const x=X/8,z=Y/8,seed=hash(X,Y);
   for(let j=0;j<(S>108?2:1);j++){
     const sign=j?-1:1,a=R/8*(j?.67:.81),b=S/8*(j?.62:.797);
     const speed=(j?6.64:7.7)/(.54*a+.46*b);
     dives.push({x,z,phase:seed*tau+3.85*j,a,b,speed,sign,seed,voice:-1})
   }
 }
 return dives
}
function position(o,t){
 const {x,z,phase,a,b,sign,speed}=o;
 const p=t*speed+phase;
 const u=sign*(p+.077*sin(3*p)+.039*sin(t*1.84));
 const stretch=.954+.053*sin(2.87*t+phase)+.024*sin(p*4);
 const px=x+a*cos(u)*stretch,pz=z+b*sin(u)*stretch;
 const cycle=p/(PI*.917),low=abs(cycle-Math.round(cycle))*PI*.917/speed;
 const target=.078+.056*(1+cos(3.79*p));
 const high=2.37+.67*sin(p*2.7+phase)+.57*cos(t*2.89)+.32*sin(t*4.85);
 return {x:px,z:pz,y:target+(high-target)*(1-exp(-low*low*2.13)),low}
}

export function marshBats(view,game){
 const {s,c}=game;
 const bats=pools(),rig=visitor(view,'물 위를 스치는 박쥐',bats.length*22,1);
 const {begin,joint,part,mesh,end}=rig;
 let last,shots=0,quiet=-31;
 return (w,night)=>{
   const t=s.time;
   if(last==null||t<last||t-last>.51){shots=s.shots;quiet=t-20;for(const o of bats)o.voice=t}
   if(s.shots>shots)quiet=t;
   last=t;shots=s.shots;
   const active=Districts.open(c,7)&&s.x>267&&s.z> -81&&!c.tutorial&&
     smooth(.193,.51,night)*smooth(.61,.127,w.rain+.38*w.wind)*smooth(3.31,8.7,t-quiet);
   if(!(active>.03)){
     mesh.visible=false;mesh.count=0;mesh.userData.state=null;return
   }
   begin(s.x,0,s.z);
   let nearest=1e6,passing=null;
   for(const o of bats){
     if(hypot(s.x-o.x,s.z-o.z)>o.a+29)continue;
     const pos=position(o,t),p=position(o,t-.035),q=position(o,t+.035);
     const {x,z,low}=pos;
     const d=hypot(x-s.x,z-s.z);
     if(d>30)continue;
     const wet=bank(x,z)<-.45&&!deck(x,z);
     const y=max(pos.y,wet?.049:max(.84,height(x,z)+1.42));
     const k=.031*smooth(30,19,d)*active*smooth(.46,1.15,hypot(d,y-view.eye.position.y));
     if(k<=.001)continue;
     const dx=q.x-p.x,dz=q.z-p.z;
     const yaw=atan2(dx,dz),pitch=-atan2(q.y-p.y,hypot(dx,dz));
     const turn=angle(atan2(q.x-x,q.z-z)-atan2(x-p.x,z-p.z));
     const banking=min(.72,max(-.72,-turn*8.9));
     const beat=t*(45.6+o.seed*5.12)+o.phase+.51*sin(t*3.17);
     // The wings flatten briefly in the glide just above the water.
     const flap=(.19+.81*smooth(.18,.46,low))*(.27+.73*smooth(-.97,-.33,sin(t*2.79+o.phase)));
     joint(x-s.x,y,z-s.z,pitch,yaw,banking);
     const block=(x,y,z,w,h,d,color,roll=0)=>part(x*k,y*k,z*k,w*k,h*k,d*k,color,0,0,roll);
     block(0,0,-.361,1.61,1.41,3.79,0x382c2f);
     block(0,.33,1.319,1.879,1.48,1.41,0x473432);
     block(0,-.308,1.965,1.06,.59,.54,0x6e4f3b);
     block(0,-.064,-2.4,1.95,.28,1.36,0x30232b);
     for(const side of [-1,1]){
       block(side*.66,1.07,1.312,.613,1.411,.62,0x2e2029,-side*.259);
       const fold=.98*flap*sin(beat)+.12+side*.21*banking;
       const tip=fold+.72*flap*sin(beat-1.41)-.145;
       let a=.61,b=0;
       for(let j=0;j<5;j++){
         const lift=j<2?fold:tip-.139*(j-2),len=j<2?1.49:1.31;
         const u=len*cos(lift),v=len*sin(lift);
         const depth=[3.12,2.46,2.36,1.67,1][j];
         const edge=[1.16,1.73,1.75,1.11,.24][j];
         block(side*(a+.5*u),b+.5*v,edge-depth*.5,len+.12,.356,depth,j<2?0x342631:0x261e2b,side*lift);
         a+=u;b+=v
       }
     }
     if(d<nearest){nearest=d;passing={x,y,z,d,wing:flap}}
     if(t>o.voice&&d<11.3&&flap>.68&&y<2.18&&d<hypot(p.x-s.x,p.z-s.z)){
       o.voice=t+4.1+o.seed*1.9;
       MarshAudio.grove('bat',x,z,.68+.37*flap)
     }
     if(wet&&pos.low<.12&&p.low>=.12&&d<13&&y<.17){
       const rings=view.uniforms.impulses.value;
       let i=4;for(let j=5;j<rings.length;j++)if(rings[j].z<rings[i].z)i=j;
       if(t-rings[i].z>1.1)rings[i].set(x,z,t,.128)
     }
   }
   end(passing)
 }
}
