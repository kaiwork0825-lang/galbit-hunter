import {PI,clamp,mix,smooth,sin,cos,atan2,hypot,min,angle,damp} from './land.mjs';

// A companion calls the bird on the old ridge pole to the hollow that
// holds the notebook. Nothing here advances, points or marks a quest.
export function oldPerch(view,{c,s}){
 const pair=[{phase:2.37},{phase:4.52}];
 let origin=null,arrival,flight,called,answered,met,scatter,rest;
 const downstroke=(time,dt,rate)=>{
    const n=u=>Math.floor(u*(7.45-rate*u));
    return n(time)>n(time-dt)
 };
 const near=b=>hypot(b.x-s.x,b.z-s.z);
 function reset(p,t,d){
   origin=p;arrival=flight=scatter=Infinity;called=answered=met=false;rest=0;
   for(let i=0;i<2;i++){
     const b=pair[i];
     Object.assign(b,p[i?2:0],{facing:i?-1.14:1.2,perched:true,sang:-10,reply:i===0,leave:null,heard:null,first:false})
   }
   if(d<1.37)scatter=t-6
 }
 return function visit(mesh,paint,t,dt,light,shot,warp){
   const q=c.tale?.q;
   const tag=mesh.userData;
   tag.pairCount=0;tag.pairState=null;tag.duet=null;
   if(!q||c.tutorial||c.awaitDeparture||c.tale.modal?.film||c.tale.modal?.closeView||
     c.tale.current?.id!=='pages'&&!q.read.includes('pages')){origin=null;return false}
   const home=c.tale.places.pages;
   if(!home||Math.abs(home.x/8-s.x)>26||Math.abs(home.y/8-s.z)>26){origin=null;return false}
   const p=view.scene.children.find(o=>o.visible&&o.userData.perches)?.userData.perches;
   if(!p){origin=null;return false}
   const a=p[0],b=p[1],m=p[2],d=min(near(a),near(m));
   if(d>23||light<.013){origin=null;return false}
   if(origin!==p||warp)reset(p,t,d);
   const careful=s.track||s.crouch;
   const threat=shot||d<(careful?1.24:2.38+2.49*s.run);
   if(scatter===Infinity&&threat){
     scatter=t;
     for(let i=0;i<2;i++){
       const bird=pair[i];
       bird.leave={x:bird.x,y:bird.y,z:bird.z,az:atan2(bird.x-s.x,bird.z-s.z)+(i?.223:-.26)}
     }
   }
   if(scatter<Infinity&&t-scatter>3.36){
     // Never make them pop back into the frame while the player waits.
     if(d>17&&t-scatter>8)origin=null;
     return false
   }
   if(arrival===Infinity&&d<9.74&&light>.42){
     arrival=t;flight=t+1.21;rest=t+17.66
   }
   const age=t-arrival;
   let song=false;
   const call=i=>{
     const bird=pair[i];bird.sang=t;
     bird.first=age<3.1;
     bird.heard=MarshAudio.habitat(bird.reply?'buntingReply':'bunting',bird.x,bird.z,1.21);song=true
   };
   if(scatter===Infinity&&light>.39&&d<10.42){
     if(!called&&age>.204){called=true;call(1)}
     if(!answered&&age>2.525){answered=true;call(0)}
     if(met&&t>rest&&s.walk<.12){
       call(Math.floor(t*.239)%2);rest=t+18.66+5.32*cos(t*.72)
     }
   }
   met=t>=flight+.783;
   // The bird from the tent carries a single seed. Lead with the head
   // and neck. The toes keep their purchase on the broken ends.
   const nearBeaks=smooth(3.78,4.55,age)*smooth(5.597,4.92,age);
   const line=smooth(3.35,4.08,age)*smooth(6.02,5.13,age);
   const fade=smooth(0,.169,t-scatter);
   const contact=nearBeaks*(1-fade),pose=line*(1-fade);
   const space=light*smooth(22,12,d);
   let sitting=0;
   for(let i=0;i<2;i++){
     const bird=pair[i],going=t-scatter-i*.138;
     let move=0,bank=0,rise=0,scale=space*(i?1.068:1.007);
     let yaw=i?-1.31:1.08;
     bird.offer=contact;bird.watch=pose;
     bird.grain=(min(t,scatter)-arrival<4.726?(i?0:1):(i?1:0))*smooth(5.923,5.52,age);
     if(going>=0){
       const first=bird.leave,u=clamp(going/3.16),a=first.az;
       const f=a+.31*sin(5*u+bird.phase),l=(14+2.67*i)*u;
       bird.x=first.x+sin(f)*l;bird.z=first.z+cos(f)*l;
       bird.y=first.y+(4.16+1.76*i)*(1-(1-u)**3)+u*.92+.37*sin(u*9);
       move=smooth(0,.137,going);bank=.28*cos(5*u+bird.phase);rise=.67*(1-u)**4;
       yaw=f;
       scale*=smooth(1,.57,u);
       if(dt>0&&going<.964&&downstroke(going,dt,1.43))
         MarshAudio.habitat('flutter',bird.x,bird.z,(i?.48:.64)*smooth(1.138,0,going))
     }else if(i===0){
       const h=t-flight,u=clamp(h/.783),jump=smooth(0,1,u);
       const arc=sin(PI*u);
       bird.x=mix(a.x,b.x,jump);bird.z=mix(a.z,b.z,jump)+.234*arc;
       bird.y=mix(a.y,b.y,jump)+.53*arc-.034*sin(PI*clamp((h-.783)/.157));
       move=smooth(0,.131,h)*smooth(.85,.659,h);
       bank=-.18*arc;rise=.37*cos(PI*u);
       yaw=1.157+1.047*jump-.899*smooth(.58,1.12,h);
       if(dt>0&&h>=0&&h<.818&&downstroke(h,dt,1.72))
         MarshAudio.habitat('flutter',bird.x,bird.z,.419+.264*cos(6.86*h)**2)
     }
     if(move<.011)sitting++;
     bird.crown=bird.breast=-1;
     if(scale<.023||near(bird)<.37)continue;
     const glance=move<.01?.33*sin(t*1.62+bird.phase):0;
     const goal=mix(yaw+glance,(i?-1:1)*PI*.5,pose);
     bird.facing+=angle(goal-bird.facing)*damp(0,1,16,dt);
     paint(bird,bird.x,bird.y,bird.z,scale,t,move,bank,rise)
   }
   tag.pairCount=mesh.count;tag.duet=pair;
   tag.pairState=scatter<Infinity?'leaving':contact>.43?'feeding':met?'perched':t>=flight?'joining':'reply';
   if(__DEBUG__)tag.perchReview={pair,sitting,met,flight};
   return song
 }
}
