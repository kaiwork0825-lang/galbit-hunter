import {clamp,cos,sin,tau,hypot,hash,smooth,floor,deck,floorY} from './land.mjs';

// A contact belongs to a rendered tuft, not to a material under a boot.
// A sweep is short even on a slow frame. Standing still, moving the eye,
// using a bridge or skipping time cannot start a new stroke.
export function passingStems(view,game,mesh,cube){
 const {s,c}=game;
 const loose=Array.from({length:16},()=>({born:-10}));
 let recent=new WeakMap();
 mesh.name='스친 이삭과 이슬';
 let px,pz,when,again=0,index=0;
 function scatter(p,t,wet,strength,dx,dz){
   const n=floor(p.x*31)+floor(p.z*27),a=hash(n,9);
   const water=wet>.28&&a<wet;
   if(!water&&(!p.kind&&a>.27||p.kind===2||strength<.27))return;
   const count=water?3:p.kind===1?2:1;
   const awayX=(p.x-s.x)/p.r,awayZ=(p.z-s.z)/p.r;
   for(let i=0;i<count;i++){
     const q=loose[index];index=(index+1)%loose.length;
     const b=tau*hash(n,i+72),k=hash(n,i+38),v=.41+.44*strength;
     q.x=p.x+.14*awayX+.054*cos(b);q.z=p.z+.14*awayZ+.054*sin(b);
     q.y=p.top-.076*strength-.096*i;
     q.water=water;q.life=water?.53:1.26+.44*k;
     q.vx=v*(.64*awayX+.26*dx+.49*cos(b));
     q.vz=v*(.64*awayZ+.26*dz+.49*sin(b));
     q.vy=(water?.22:.497)+k*.51;q.spin=b;
     q.base=floorY(q.x,q.z);
     q.born=t+.032*i
   }
 }
 function contact(t,w,elapsed,step){
   if(t<again||!c.hero.moving||deck(s.x,s.z)||c.tale.modal||c.conversation.active||
      c.journey.rest||c.work||s.fill||c.book.opened||c.paused||!view.visitStems)return;
   const speed=step/elapsed,dx=(s.x-px)/step,dz=(s.z-pz)/step;
   const x=s.x+.12*dx,z=s.z+.12*dz;
   const y=floorY(s.x,s.z);
   let point,force=0;
   view.visitStems(x,z,1.83,p=>{
     const high=p.top-y;
     if(high<.312||high>1.91||recent.get(p)>t)return;
     const back=clamp((x-p.x)*dx+(z-p.z)*dz,0,step);
     const u=x-p.x-dx*back,v=z-p.z-dz*back;
     const dist=(u*u+v*v)/(p.r*p.r);
     if(dist>=1)return;
     const reach=.42+.58*smooth(.34,.973,high);
     const weight=reach*(.47+.53*(1-dist));
     if(weight>force){point=p;force=weight}
   });
   if(!point)return;
   const quiet=c.hero.sneak||c.tracking||c.lens;
   const moisture=clamp(w.wet+.47*w.rain);
   const pan=clamp(((point.x-s.x)*cos(s.yaw)+(point.z-s.z)*sin(s.yaw))*.72/point.r,-.71,.71);
   const weight=force*(quiet?.393:.71+.425*smooth(1,5.3,speed));
   MarshAudio.stems(point.kind,pan,weight,speed,moisture);
   scatter(point,t,moisture,weight,dx,dz);
   recent.set(point,t+1.64);
   again=t+.354+.176*hash(floor(53*point.x),floor(71*point.z))+(quiet?.22:0);
   if(__DEBUG__)view.lastStem={point,pan,weight,speed,t,moisture}
 }
 return (t,w,night,stage)=>{
    const elapsed=t-when,step=hypot(s.x-px,s.z-pz);
    if(when===undefined||elapsed<0||elapsed>.377||step>2.2||stage){
      if(elapsed<0)recent=new WeakMap();
      again=t;
      for(const q of loose)q.born=-10;
      if(__DEBUG__)view.lastStem=null
    }else if(elapsed>0&&step>.36*elapsed&&step<6.54*elapsed){
      contact(t,w,elapsed,step)
    }
    px=s.x;pz=s.z;when=t;
    for(const q of loose){
      const u=t-q.born;
      if(u<0||u>q.life||q.born<0)continue;
      const wet=q.water;
      const drift=wet?u:.56*(1-Math.exp(-1.91*u));
      const gust=wet?0:w.wind*.47*u*u+.133*u;
      const x=q.x+q.vx*drift+gust,z=q.z+q.vz*drift+.22*gust;
      const y=q.y+q.vy*drift-(wet?4.89:.398)*u*u;
      if(y<=q.base+.026||hypot(x-s.x,z-s.z)<.29)continue;
      const size=(wet?.016:.022)*(1-smooth(.6,1,u/q.life));
      const hue=wet?night?0x778eac:0xbad6da:night?0x80745d:0xeec67b;
      cube(mesh,x,y,z,size,size*(wet?1.19+3.32*u:1.67),size*.74,hue,
           wet?-.05:q.spin+6.49*u,q.spin,wet?0:q.spin-4.79*u)
    }
 }
}
