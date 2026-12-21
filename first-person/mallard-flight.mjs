import {PI,min,max,smooth,mix,clamp,sin,cos,hypot,height,floorY} from './land.mjs';
const floor=(x,y)=>max(0,height(x/8,y/8),floorY(x/8,y/8));
const limit=7.25;
export const journey=a=>a.state==='fly'&&a.goal?.reedFlight;

// Over the water the flight ends with a glide on the webs. The landing
// is still moving forward; the brake extends past first contact.
export function departure(a,p,phase){
 const length=hypot(p.x-a.x,p.y-a.y);
 if(length<.052)return;
 const approach=phase==='arrive',hop=phase==='hop';
 const speed=approach?min(112,62+.31*length):hop?35:126;
 const push=hop?.204:.324,stop=hop?.453:approach?.914:.756;
 const glide=hop?.267:approach?.586:.418;
 const duration=max(length/speed+(push+stop)/2,push+stop+.117);
 const start=floor(a.x,a.y),wet=start===0&&Marsh.wet(a.x,a.y);
 const peak=hop?.756:approach?min(2.25,.018*length):min(16,length*.049);
 const reedFlight={x:a.x,y:a.y,ux:(p.x-a.x)/length,uy:(p.y-a.y)/length,length,start,wet,
    phase,duration,peak,push,stop,age:0,touch:duration-glide};
 a.goal={x:p.x,y:p.y,reedFlight};a.activity='travel';a.state='fly';a.flight=0;
 a.pause=0;a.vx=reedFlight.ux;a.vy=reedFlight.uy;a.time=a.routeTime=duration;a.velocity=speed;
 return reedFlight
}
export function route(s,t){
 const {length,push,stop,touch,duration,peak}=s;
 t=clamp(t,0,duration);
 const gain=length/(duration-.5*(push+stop));
 const d=t<push?.5*gain*t*t/push:t>duration-stop?length-.5*gain*(duration-t)**2/stop:gain*(t-.5*push);
 const x=s.x+s.ux*d,y=s.y+s.uy*d;
 const z=clamp(t/touch);
 const off=s.start*(1-smooth(.04,.87,z));
 // Climb steeply for travel from a remote lagoon. The final takeoff
 // instead stays in the shallow corridor tested from the survey.
 const up=s.phase==='travel'?min(1,sin(PI*z)*max(1,length/472)):sin(PI*z);
 // As the wings fan out the vertical descent shallows. Finish with
 // a small residual speed while the feet skim, before the body settles.
 const flare=(1-z)*touch;
 const f=clamp(flare/min(.438,.46*touch));
 const lift=t<touch?peak*up*(.112+.888*f*(2-f)):0;
 return {x,y,h:8*max(0,off+lift-floor(x,y))}
}
export function pass(a,s,dt,halt){
 s.age=min(s.duration,s.age+dt);
 const p=route(s,s.age);
 a.x=p.x;a.y=p.y;a.flight=p.h;a.time=s.duration-s.age;
 a.vx=s.ux;a.vy=s.uy;
 if(Math.abs(s.ux)>.014)a.face=Math.sign(s.ux);
 if(s.age>=s.duration){
    a.x=a.goal.x;a.y=a.goal.y;
    halt(a,'rest',s.phase==='arrive'?5.6:1.65)
 }
 return true
}
export function flutter(s){
 return smooth(0,.186,s.age)*smooth(s.touch+.39,s.touch+.044,s.age)
}
export function skimming(d,s,t){
 const leave=s.wet?1-smooth(0,.123,s.age):0,r=s.age-s.touch;
 const skim=smooth(-.001,.238,r);
 d.depth=limit*max(leave,skim);
 const glide=skim*(1-smooth(.238,.51,r));
 return -d.depth*d.k+.008*(leave+skim)*sin(t*3.8)+glide*.013
}

export function brake(d,s,t){
 const {rig,k}=d,body=rig.getObjectByName('Plumage'),neck=rig.getObjectByName('Neck');
 const r=s.age-s.touch,opening=flutter(s),extend=smooth(-.541,-.066,r)*smooth(.338,.068,r);
 const near=max(1-smooth(.04,.486,s.age),smooth(-.61,-.117,r));
 const fan=opening*near;
 const settling=smooth(-.114,.12,r)*smooth(.481,.199,r);
 const flap=sin((r+.108)*2*PI*4.45);
 const pitch=.369*extend+.116*settling;
 body.rotation.x-=pitch;neck.rotation.x+=pitch*.57;
 const head=rig.getObjectByName('Head');
 head.rotation.x+=pitch*.43;
 for(let i=0;i<2;i++){
   const side=i?1:-1;
   const blade=rig.getObjectByName('Wing'+side),tip=rig.getObjectByName('Wrist'+side);
   const foot=rig.getObjectByName('Foot'+side);
   // Hold the outer primaries above the surface, first as brakes and
   // again when the chest settles and the bird folds the wings.
   blade.rotation.z=mix(blade.rotation.z,side*(.737+.315*flap),near);
   tip.rotation.z=mix(tip.rotation.z,side*(.196+.081*flap),near);
   blade.rotation.x-=.289*fan;
   blade.rotation.y+=side*.224*fan;
   const paddle=.63+.19*sin(t*4.7+side);
   const pushing=(1-smooth(0,.21,s.age))*paddle;
   const landing=-.404+.038*side;
   const swing=mix(mix(1.42,landing,extend),paddle,smooth(.083,.375,r));
   foot.rotation.x=mix(pushing,swing,smooth(0,.211,s.age));
   // Foot geometry spans from z=-1 at the heel to z=6 at the toe.
   // The lower rear corner touches before the bill and tail.
   const heel=10-10*cos(landing)+sin(landing);
   foot.position.y=10-(heel+.013/k)*extend;
 }
}
export function rings(d,s,dt,touch){
 if(!(dt>0&&dt<.243))return;
 const hit=(at,power,r=0)=>{
   if(s.age-dt>=at||s.age<at)return;
   const p=route(s,at),x=p.x/8+s.ux*r,z=p.y/8+s.uy*r;
   if(Marsh.wet(x*8,z*8))touch?.(x,z,power,s.ux,s.uy,power*.573)
 };
 if(s.wet)hit(.067,.407,-.131);
 hit(s.touch,.667,.061);
 hit(s.touch+.139,.485,.052);
 hit(s.touch+.257,.271)
}
