// A split hoof lands on one stair. Shoulders span several steps
// and carry the weight more gradually than a planted ankle.
import {sin,cos,max,min,abs,hypot,mix,smooth,clamp,damp,cell,grid,deck,bridgeY,height} from './land.mjs';
function sample(slot,x,z){
 const u=cell(x),v=cell(z);
 if(u!==slot.x||v!==slot.z){
   slot.x=u;slot.z=v;
   const h=height(x,z);
   slot.y=deck(x,z)?max(h,bridgeY):max(h,0)
 }
 return slot.y
}

// A light animal covers less ground per stride. At a gallop the two
// hind feet come down first, then the leading forefoot clears the lip.
export function advanceStag(d,ds,dt){
 if(dt<=0)return;
 // Restore and streaming can move a rig across a whole valley in one
 // frame. That displacement is neither a stride nor the start of a gallop.
 if(ds>max(.34,dt*13)){d.gallop=0;return}
 if(ds<=0){d.gallop=damp(d.gallop||0,0,14,dt);return}
 const speed=min(12,ds/dt);
 const sprint=d.a.state==='run'||d.a.state==='flee';
 const aim=smooth(sprint?1.92:2.44,sprint?3.87:4.71,speed);
 const run=d.gallop=damp(d.gallop||0,aim,16.45,dt);
 d.bound=clamp(d.stride*(1.51+.044*speed),1.22,3.59);
 const length=mix(d.pace||d.stride,d.bound,run);
 d.cycle+=min(ds/length,dt*mix(2.55,3.91,run))
}
export function hoofBeat(d,previous){
 const slope=d.rig.userData.slope,run=slope?.run;
 if(slope?.alpine&&run<=.038&&d.walk>.86&&!slope.bend){
   // A softer rear contact falls just before each forehoof at a walk.
   const hit=Math.floor((d.cycle+.19)*2);
   if(hit!==Math.floor((previous+.19)*2)&&Math.floor(d.cycle*2)===Math.floor(previous*2))
     return hit%2?3:2
 }
 if(!(run>.6))return;
 // Index 0 is the right forefoot. Index 3 is the left hind.
 const cycle=d.cycle,down=.31+.245*run;
 const fore=Math.floor(cycle)!==Math.floor(previous);
 const back=Math.floor(cycle-down)!==Math.floor(previous-down);
 return fore?0:back?3:-1
}

export function supportStag(d,dt,ds,range,swim){
 const {rig,x,z,yaw,k}=d,info=rig.userData;
 if(d.dead||range>44**2||swim>.035||info.atTree){
   info.slope=null;d.pace=0;return
 }
 const p=info.slope??={fl:{},fr:{},bl:{},br:{}};
 const bend=p.bend=info.bend?.bend||0;
 const u=sin(yaw),v=cos(yaw),f=k*12.75,b=k*5.65;
 const fl=sample(p.fl,x+f*u+b*v,z+f*v-b*u),fr=sample(p.fr,x+f*u-b*v,z+f*v+b*u);
 const bl=sample(p.bl,x-f*u+b*v,z-f*v-b*u),br=sample(p.br,x-f*u-b*v,z-f*v+b*u);
 const rise=(fl+fr-bl-br)*.5,roll=(fl+bl-fr-br)*.5;
 const pitch=clamp(-.84*Math.atan(rise/(2*f)),-.399,.399);
 const cant=clamp(.52*Math.atan(roll/(2*b)),-.198,.198);
 const home=rig.position.y,run=(d.gallop||0)*d.walk;
 const phase=d.cycle%1;
 // Retain one frame on the ground when a fast stride is longer
 // than the entire stance interval on a low frame rate display.
 const advance=dt>0?d.cycle-(p.previous??d.cycle):0;
 p.alpine=d.kind==='ibex'||d.kind==='mouflon';
 if(dt>0||!p.stance)p.stance=max(.62-.384*run,p.alpine?min(.397,advance+.002):0);
 p.run=run;p.bound=d.bound||d.stride;
 const anticipate=clamp(ds/max(dt,.001),0,6.4)*.076;
 const floor=mix(home,(fl+fr+bl+br)*.25+.009,.82)-anticipate*pitch;
 const step=clamp(floor,home-3.77*k,home+3.58*k);
 const climb=smooth(.09,.61,hypot(rise/(2*f),roll/(2*b)));
 const length=d.stride*(1-.259*climb);
 p.init=dt>.29||ds>max(.34,dt*13)||p.y===undefined;
 p.tilt=p.init?pitch:damp(p.tilt,pitch,6.83+7*run,dt);
 p.rock=run*.108*sin(2*Math.PI*(phase+.197));
 p.cant=p.init?cant:damp(p.cant,cant,6.15,dt);
 p.y=p.init?step:damp(p.y,step,10.2+7.98*run,dt);
 p.u=u;p.v=v;p.k=k;p.dt=dt;
 if(dt>0||!p.race)p.race=clamp(ds/max(.0001,d.cycle-(p.previous??d.cycle)),p.bound*.72,p.bound*1.35);
 p.previous=d.cycle;
 p.length=d.pace=p.init?length:damp(p.length,length,5.19,dt);
 const air=smooth(.135,.386,phase)*smooth(.64,.397,phase);
 // The jaw solves against the original bank level. Release the trunk
 // to that height without disabling independent hoof contact.
 p.pitch=p.tilt*(1-bend);p.roll=p.cant*(1-bend);
 rig.position.y=mix(p.y+run*k*(5.43*air-.74),home,bend);
 p.root=rig.position.y;p.x=x;p.z=z
}

// The toes of the alpine species span several centimetres. Find
// room for both halves on this step before committing to the landing.
function ledge(x,z,p,s){
 const cx=cell(x),cz=cell(z),edge=grid*.5;
 const u=abs(p.u*cos(.08)+s*p.v*sin(.08)),v=abs(p.v*cos(.08)-s*p.u*sin(.08));
 const reachX=p.k*(2*v+2.5*u)+.002,reachZ=p.k*(2*u+2.5*v)+.002;
 const sx=x<cx?-1:1,sz=z<cz?-1:1;
 const overX=abs(x-cx)+reachX>edge,overZ=abs(z-cz)+reachZ>edge;
 if(overX||overZ){
   const y=height(cx,cz);
   const lipX=overX&&height(cx+sx*grid,cz)!==y,lipZ=overZ&&height(cx,cz+sz*grid)!==y;
   if(lipX||overX&&overZ&&!lipZ&&height(cx+sx*grid,cz+sz*grid)!==y)x=cx+sx*(edge-reachX);
   if(lipZ)z=cz+sz*(edge-reachZ)
 }
 return [x,z]
}

export function landHoof(leg,p,px,z,hip,w,q,swing){
 const {s,rear}=leg;
 const {k,u,v}=p;
 const h=leg.stone??={here:{},from:{},to:{}};
 const ox=sin(s*.08),oz=cos(s*.08);
 const dx=k*(v*(px+ox)+u*(z+oz)),dz=k*(v*(z+oz)-u*(px+ox));
 // At rest, tuck the hoof nearer the trunk if a step is too high.
 // Walking plans the whole following step before toe-off. Never
 // recompute a shorter foothold with weight already on the leg.
 let x=p.x+dx,b=p.z+dz;
 if(p.run>.038&&swing){
   const behind=smooth(0,.48,swing)*smooth(1,.61,swing);
   const t=(rear?.93:-1.52)*k*p.run*behind;
   x+=u*t;b+=v*t
 }
 let y=sample(h.here,x,b);
 const limit=8.6-2.3*p.bend,lean=(hip.y-29)*(1-p.bend);
 if(p.run<=.038&&w<.68&&abs((y-p.root)/k-lean)>limit){
   for(let i=1;i<=16;i++){
     const m=1-i/16*smooth(.68,.1,w);
     x=p.x+m*dx;b=p.z+m*dz;
     y=sample(h.here,x,b);
     if(abs((y-p.root)/k-lean*m)<limit)break
   }
 }
 if(p.alpine&&p.run<=.038&&!p.bend&&(p.init||w<.86||!swing&&!h.fixed&&!h.travel)){
   [x,b]=ledge(x,b,p,s);
   y=sample(h.here,x,b)
 }
 if(p.init||w<.86||p.run>.038)h.fixed=h.travel=false;
 if(p.init||p.run<=.038){h.flight=0;h.last=null}
 if(p.run>.038){
   // Keep the shank folded over the uneven bank between contacts.
   const arc=sin(Math.PI*swing);
   if(arc>0){
     // At speed a hoof can clear several steps before it returns to
     // ground. Interpolate between its last push and predicted landing.
     const length=mix(p.length,p.bound,p.run);
     const sx=(px+ox)*k,sz=((rear?-13.25:12.42)+oz)*k+
       .5*p.stance*length+(1-q)*p.race;
     const tx=p.x+sx*v+sz*u,tz=p.z+sz*v-sx*u;
     const landing=sample(h.to,tx,tz);
     if(p.init||!h.flight||h.flight>swing){
       h.off=h.last??sample(h.from,tx-u*p.race,tz-v*p.race);
       h.touch=landing
     }else h.touch=mix(h.touch,landing,.15+.72*swing);
     const rise=clamp((h.touch-h.off)*.28,-.096,.096);
     const level=mix(h.off,h.touch,smooth(0,1,swing+4*swing*(1-swing)*rise));
     const over=level+arc*k*p.run*(rear?3.57:4.12);
     y=max(y-(rear?3.8:4.45)*k*arc*.96,over)
   }else h.last=y;
   h.flight=swing
 }else if(w>=.86){
   if(h.travel&&!swing){
     h.fixed=true;h.x=h.endX;h.z=h.endZ;h.travel=false
   }
   if(!swing&&!h.fixed){h.fixed=true;h.x=x;h.z=b}
   if(!swing){
     const error=hypot(x-h.x,b-h.z);
     if(error>max(.158,5.16*k)){
       // Steer out of an abrupt turn without snapping back to neutral.
       const move=min(1,(.88+3.45*error)*p.dt/error);
       h.x+=move*(x-h.x);h.z+=move*(b-h.z)
     }
     x=h.x;b=h.z;y=sample(h.here,x,b)
   }else{
     if(!h.travel){
       const sx=(px+ox)*k,sz=((rear?-13.25:12.42)+oz)*k+(.31+1-q)*p.length;
       const stride=p.length;
       let xx=p.x+sx*v+sz*u,zz=p.z+sz*v-sx*u;
       if(p.alpine&&!p.bend)[xx,zz]=ledge(xx,zz,p,s);
       h.fromX=h.fixed?h.x:xx-stride*u;h.fromZ=h.fixed?h.z:zz-stride*v;
       h.start=sample(h.from,h.fromX,h.fromZ);
       h.endX=xx;h.endZ=zz;h.end=sample(h.to,xx,zz);
       // On a climb the hoof rises before sweeping forward. On a
       // descent reach beyond the lip before letting the toe drop.
       const rise=clamp((h.end-h.start)/(.18+k*3),-1,1);
       h.wait=.127*max(0,rise);h.reach=1+.127*min(0,rise);
       h.drop=-.155*min(0,rise);h.top=1-.155*max(0,rise);
       h.extra=0;
       for(let i=1;i<16;i++){
         const a=i/16,m=smooth(h.wait,h.reach,a);
         const level=sample(h.mid??={},mix(h.fromX,xx,m),mix(h.fromZ,zz,m));
         const arc=sin(Math.PI*a);
         const base=mix(h.start,h.end,smooth(h.drop,h.top,a));
         const over=(level-base)/arc-k*(rear?3.27:3.81);
         h.extra=max(h.extra,min(6.07*k,over))
       }
       h.fixed=false;h.travel=true
     }
     const t=smooth(h.wait,h.reach,swing);
     x=mix(h.fromX,h.endX,t);b=mix(h.fromZ,h.endZ,t);
     const arc=sin(Math.PI*swing);
     const at=sample(h.here,x,b);
     y=mix(h.start,h.end,smooth(h.drop,h.top,swing))+arc*h.extra;
     y=max(y,at-(rear?3.8:4.45)*k*arc*.95)
   }
 }
 const localX=x-p.x,localZ=b-p.z;
 const pitch=w*sin(Math.PI*swing)*(.52-.65*swing);
 const toe=cos(pitch)-3*sin(pitch);
 h.side=(localX*v-localZ*u)/k-ox*toe;
 h.along=(localX*u+localZ*v)/k-oz*toe;
 h.support=(y+.003-p.root)/k-(3-3*cos(pitch)-sin(pitch));
 return h
}
