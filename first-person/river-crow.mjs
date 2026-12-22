import {T,V} from '../art/hunter/voxel.mjs';
import {inSight} from './field-sight.mjs';
import {visitor} from './visitors.mjs';
import {abs,atan2,cos,sin,min,max,hypot,tau,PI,angle,smooth,mix,damp,cell,treesNear,bank,height,deck,blocked,hash,wet} from './land.mjs';

const ink=0x111419,jet=0x171b24,blue=0x283243,crown=0x303746;
const leg=0x312a29,claw=0x211f23,quill=0x202633,sides=[-1,1],k=.0186;
const pulse=(t,at,width)=>smooth(width,0,abs(t-at));

// A half-metre cell lets the two feet and the tip of the bill meet the
// same surface. Keep off the deer, the trail of mud and the path to it.
export function roost(p){
 const x=p.x/8,z=p.y/8;
 let best=-Infinity,spot;
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   const u=cell(x)+i*.5,v=cell(z)+j*.5;
   const dx=u-x,dz=v-z,r=hypot(dx,dz);
   if(r<1.39||r>3.12||deck(u,v)||wet(u,v))continue;
   const y=height(u,v),d=bank(u,v);
   if(y<.085||d<.386||blocked(u,v,.21))continue;
   const axis=atan2(-dx,-dz);
   // The stag lies on a diagonal. Prefer a dry cell on either flank
   // from which the bird can see the water and peck towards the hide.
   const across=abs(dx*cos(1.203)-dz*sin(1.203));
   const rank=min(1,across)*.63-.69*abs(r-1.692)-.29*abs(d-1.04)-.33*abs(y-height(x,z))+.064*hash(i,j);
   if(rank>best){best=rank;spot={x:u,z:v,y,yaw:axis,h:.51,byDeer:true,live:true}}
 }
 return spot
}

function raven(view){
 const {mesh,begin,joint,part:b,end}=visitor(view,'여울강 둑의 까마귀',104,k);
 mesh.castShadow=mesh.receiveShadow=true;
 const data=mesh.userData;
 const shape=(bird,t,pick,call,turn,alarm,lift,glide,flap,lean,tilt,bend,foot)=>{
   const air=lift>0;
   const tail=.095*sin(t*3.4)+.22*pick+glide*.13;
   const hip=10.66-1.88*pick+alarm*1.22+lift*.517-bend*2;
   const spine=-.15+.31*pick-.136*alarm+tilt;
   begin(bird.x,bird.y,bird.z,bird.yaw,0,lean);
   for(const d of sides){
     const tuck=lift*6.96+max(0,d*foot)*1.29;
     const drag=-lift*5.79+foot*d;
     joint(d*1.89,tuck,drag,.716*lift,d*.094,0);
     b(0,.42,.386,.86,.79,4.33,leg);
     for(const l of sides)b(.77*l,.39,1.116,.621,.63,3.46,claw,0,l*.474);
     b(0,.477,-1.65,.67,.67,1.33,ink);
     joint(d*1.89,0,0);
     const j=4.46+lift*1.97,heel=-1.56-lift*2.92;
     const shaft=(y,z,h,v,w,c)=>b(0,(y+h)/2,(z+v)/2,w,hypot(h-y,v-z)+.61,w,c,atan2(v-z,h-y));
     shaft(tuck+.44,drag,j,heel,.86,leg);
     shaft(j,heel,hip,-.13,1.19,quill)
   }
   joint(0,hip,0,spine);
   b(0,0,0,8.76,7.11,13.42,jet);
   b(0,.41,.17,9.01,6.11,14.33,quill);
   b(0,3.21,-1.39,7.41,2.1,10.14,blue);
   b(0,-2.61,2.88,7.24,2.99,8.62,jet);
   b(0,-2.86,-1.04,6.14,2.22,6.63,ink);
   b(0,.305,-6.42,6.56,4.86,4.41,jet);
   joint(0,hip+6.4*sin(spine),-5.37,spine+.02-tail);
   for(let i=-2;i<=2;i++){
      const fan=.048+.117*lift+.11*abs(lean);
      b(1.39*i,.597-.243*abs(i),-6.17,2.13,1.07,13.42-1.169*abs(i),i%2?jet:quill,0,-i*fan)
   }
   for(const d of sides){
     // Shoulder coverts, the folded elbow and five staggered primaries.
     const swing=lift*(.12+.957*flap);
     const spread=mix(1.49,.18+.18*max(0,flap),lift);
     const z=2.66,y=hip+1.7;
     joint(3.33*d,y,z,spine,d*spread,d*swing);
     b(d*5.08,0,0,11.31,2.19,6.71,jet);
     b(d*5.53,1,1.08,10.71,1.39,4.66,blue);
     b(d*5.23,-.44,-3.45,10.33,1.14,1.76,quill);
     b(d*4.31,1.86,1.57,6.91,.47,1.21,crown);
     const arm=10.37*cos(swing);
     const f=mix(1.58,spread+.241, lift);
     joint(d*(3.33+arm*cos(spread)),y+10.37*sin(swing),z-arm*sin(spread),.058,d*f,d*(swing-lift*.201*cos(40*t)));
     b(3.03*d,0,.43,8.46,1.72,6.29,jet);
     b(2.76*d,.86,1.33,8,.68,3.79,quill);
     for(let i=0;i<5;i++){
       const span=(8.8-i*.82)*(.569+.637*lift);
       b((4.36+span*.41)*d,-i*.16,3.19-1.46*i,span,.958,1.69,
          i%2?quill:ink,0,d*(i-1)*(.038+.065*lift))
     }
   }
   // The feet stay planted as the head darts, then steadies to look
   // upstream. Drive the lower mandible directly from the playing take.
   const h=mix(15.22+1.62*alarm-2.01*bend-2.93*lift+.222*sin(3.26*t),5.72,pick)+1.361*call;
   const reach=6.28+3.11*pick+1.721*lift;
   const throat=atan2(hip-h,reach-3.1);
   joint(0,(h+hip)/2,(reach+3.1)/2,throat);
   b(0,0,0,6.17,6.66,hypot(hip-h,reach-3.1)+2.166,jet);
   b(0,1.126,0,5.896,5.362,hypot(hip-h,reach-3.1)+1.616,quill);
   const bow=1.015*pick-.396*call+.071*sin(t*4.33)*(1-pick)-.057*alarm+.38*tilt;
   joint(0,h,reach,bow,turn*(1-pick),-.23*turn);
   b(0,0,0,6.311,5.31,6.51,jet);
   b(0,2.29,-.11,5.31,1.94,5.63,blue);
   b(0,3.19,.32,4.21,.71,3.91,crown);
   b(0,-2.03,.812,5.61,1.744,4.84,ink);
   const blink=pulse((t+.19*sin(.861*t))%4.57,.893,.073);
   for(const d of sides){
     b(d*3.08,.715,1.117,.812,1.642,1.631,blue);
     b(d*3.56,.768,1.306,.347,1.12-.982*blink,1.04,0x160e10);
     if(blink<.43)b(d*3.757,.999,1.44,.11,.322,.311,0xf4ce93)
   }
   b(0,.11,3.67,2.97,1.81,2.46,ink);
   b(0,-.097,5.073,1.87,1.2,2.59,quill,.136);
   b(0,-.43,6.132,1.23,.873,1.31,ink,.289);
   b(0,-.99-.879*call,4.48,1.824,.68,3.52,ink,.113+.45*call);
   if(call>.12)b(0,-.81-.66*call,4.282,1.42,.455,2.28,0x8a4b38,.234*call);
   data.perch=bird;
   end(air?'fly':call>.043?'riverCry':pick>.3?'probeMud':alarm>.53?'listenBank':'watch')
 };
 return {mesh,shape}
}

// A short run over the grass, one banked turn over the river and a
// straight departure. The body and wings follow the tangent to this
// path. Test that same curve for ground and canopy before committing.
function along(a,d,out){
 const arc=min(11.6,max(0,d-1.28)),end=a.yaw+a.bend*arc/11.6;
 const r=11.6/a.bend,run=min(d,1.28),line=d-arc-run;
 out.x=a.x+run*sin(a.yaw)+r*(cos(a.yaw)-cos(end))+line*sin(end);
 out.z=a.z+run*cos(a.yaw)+r*(sin(end)-sin(a.yaw))+line*cos(end);
 return end
}
function launch(bird,t,dx,dz){
 const yaw=atan2(-dx,-dz),grove=[],at={};
 treesNear(bird.x,bird.z,27,grove);
 let best=-Infinity,path;
 for(let j=-6;j<=6;j++)for(const bend of [.7,-.66]){
   const plan={x:bird.x,y:bird.y,z:bird.z,time:t,yaw:yaw+j*.232,bend,beat:-1};
   let score=1.42*cos(plan.yaw-yaw)+.27*cos(plan.yaw-bird.yaw);
   for(const d of [1.21,2.08,3.26,4.44,5.62,6.94,8.31,9.65,11.5,13.14,15.5,18.3,21]){
     along(plan,d,at);
     const {x,z}=at,y=bird.y+.362*d+.28;
     if(height(x,z)>y-.32)score-=6;
     if(wet(x,z))score+=.19;
     else if(d<4&&blocked(x,z,.48))score-=2.63;
     for(const tree of grove){
       if(tree.y>y+.72||tree.y+tree.h<y-.4)continue;
       const r=tree.r+(y<tree.y+.3*tree.h?.73:1.16+.113*tree.h);
       if((x-tree.x)**2+(z-tree.z)**2<r*r)score-=2.61
     }
   }
   if(score>best){best=score;path=plan}
 }
 return path
}

export function riverCrow(view,game){
 const {s,c}=game,{mesh,shape}=raven(view);
 let session,last,bird,exited=false,flight,origin,rounds,alarm=0,nextCall,call=0,pick=0;
 const focus=V(),screen=V();
 const shadow=new T.Mesh(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({
    color:0x201711,transparent:true,depthWrite:false,opacity:.42
 }));
 shadow.name='강둑의 날개 그림자';
 shadow.rotation.order='YXZ';shadow.rotation.x=-PI/2;shadow.visible=false;
 view.scene.add(shadow);view.skipReflection.push(shadow);
 let seen=0,hold=0;
 function hide(){mesh.visible=shadow.visible=false;if(bird)bird.live=false}
 return (t,dark,rain,stage)=>{
   const tale=c.tale;
   if(stage||c.mode!=='play'||tale.current?.id!=='bank'||tale.q.closed||!c.frontier.permit){
     hide();session=null;return
   }
   const point=tale.mark(),distance=hypot(point.x/8-s.x,point.y/8-s.z);
   if(distance>64||dark>.72||rain>.68){hide();session=null;return}
   if(!session||session!==tale.q||t<last){
     hide();session=tale.q;bird=roost(point);
     origin=last=t;nextCall=.724;rounds=s.shots;
     exited=false;flight=null;alarm=call=pick=seen=hold=0;
     if(bird){
       bird.bearing=bird.yaw;
       if(hypot(s.x-bird.x,s.z-bird.z)<2.06){exited=true;hide()}
     }
   }
   if(exited||!bird)return;
   if(tale.modal?.node?.id==='bank'){exited=true;hide();return}
   const age=t-origin,dt=min(.12,max(0,t-last));last=t;
   const dx=s.x-bird.x,dz=s.z-bird.z,range=hypot(dx,dz);
   const quiet=s.crouch||s.track;
   const flush=s.run>.36?13.1:quiet?3.34:7.11;
   const alarmed=range<flush*1.36||c.threat?.alive||s.shots!==rounds;
   if(!flight&&(range<flush||s.shots!==rounds||c.threat?.alive||dark>.536||rain>.41)){
     flight=launch(bird,t,dx,dz)
   }
   alarm=damp(alarm,alarmed?1:0,13,dt);
   const off=flight?t-flight.time:-1;
   const ahead=off<0?0:max(0,off-.212);
   const up=smooth(.086,.387,off);
   const bend=smooth(0,.117,off)*smooth(.28,.144,off);
   const beat=ahead*4.716+.26*sin(3.1*ahead),glide=smooth(.931,2.22,ahead)*smooth(.29,.66,.5+.5*cos(3.62*ahead));
   const flap=mix(cos(tau*beat),.179,glide);
   let lean=0;
   if(flight){
     const d=ahead*(7.446-5.98/(1+3.38*ahead));
     const heading=along(flight,d,bird);
     lean=-.585*flight.bend*smooth(.41,3.71,d)*smooth(14.9,10.32,d);
     bird.y=flight.y+ahead*(2.76+1.56/(1+2.8*ahead))+.059*up*(1-flap);
     bird.yaw=bird.bearing+angle(flight.yaw-bird.bearing)*smooth(0,.477,off)+heading-flight.yaw;
     if(ahead>5.81){exited=true;hide();return}
     if(ahead>0&&flight.beat<Math.floor(beat)&&beat<7){
        flight.beat=Math.floor(beat);MarshAudio.habitat('crowWing',bird.x,bird.z,.98-.067*beat)
     }
   }
   if(!flight&&age>=nextCall&&range<35&&!c.tracking&&!c.tale.modal){
     const answered=MarshAudio.bankBird(bird);
     nextCall=age+(answered?9.81+2.48*sin(1.38*age):.583)
   }
   const voice=bird.song?.()||0;
   call=damp(call,min(1,voice*1.331),voice>call?32:18,dt);
   const u=(age+.142*sin(age*.887))%6.813;
   const peck=max(pulse(u,3.215,.254),pulse(u,3.761,.195),pulse(u,5.915,.318));
   const was=pick;
   // Leave a breath between the last caw and the next jab. A quiet
   // gap inside the recording is still part of the call.
   hold=bird.song?.echo?.()?.bird==='crow'?.22:max(0,hold-dt);
   pick=peck*(1-alarm)*(1-up)*smooth(.022,0,call)*smooth(.21,.015,hold);
   if(!flight&&!tale.q.sawBankCrow&&!tale.modal&&range<19){
     focus.set(bird.x,bird.y+.19,bird.z);
     const visible=inSight(c,view,focus,screen,.79,19);
     seen=visible?seen+dt:0;
     if(seen>.287&&pick>.648){tale.q.sawBankCrow=true;c.saveRequested=true}
   }
   const dim=smooth(.314,0,ahead);
   shadow.visible=dim>0;
   if(shadow.visible){
     shadow.position.set(bird.x,(flight?.y??bird.y)+.011,bird.z);
     shadow.scale.set(.149+.107*up,.238,1);shadow.rotation.y=bird.yaw;
     shadow.material.opacity=.47*dim
   }
   if(pick>=.72&&was<.72)MarshAudio.habitat('mudTap',bird.x,bird.z,.767);
   const glance=-.214+.51*smooth(.14,.35,u)*smooth(2.65,2.423,u)-.51*pulse(u,4.861,.72);
   const look=mix(glance,angle(atan2(dx,dz)-bird.yaw),alarm);
   const foot=off<0?0:sin(31*off)*smooth(.3,0,off);
   shape(bird,t,pick,call,min(.94,max(-.94,look))*(1-up),alarm,up,glide,flap,lean,.077*flap*up-.269*up, bend,foot)
 }
}
