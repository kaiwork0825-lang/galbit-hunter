import {T} from '../art/hunter/voxel.mjs';
import {PI,tau,cos,sin,atan2,hypot,min,max,round,smooth,clamp,mix,angle,
  hash,bridges,bridgeY,bank,wet,height,floorY,snowy} from './land.mjs';

// Pick a real post top, avoiding the reed birds on the opposite rail.
// The bird needs a clear run out over water deep enough for a plunge.
function fishingSites(){
 const sites=[];
 for(const b of bridges){
   const seed=hash(b.x,b.y),first=b===bridges[0];
   if((!first&&seed>.54)||snowy(Land.region(b.x,b.y),b.x/8,b.y/8))continue;
   const n=max(2,round((b.length/8-.6)/2.8)),gap=(b.length/8-.6)/n;
   const rail=first||seed<.3?-1:1;
   for(let j=1;j<n;j++){
     const x=b.x/8+b.dx*(.3+j*gap)-b.dy*rail*(b.r-1)/8;
     const z=b.y/8+b.dy*(.3+j*gap)+b.dx*rail*(b.r-1)/8;
     const dx=-b.dy*rail*1.875+b.dx*.85,dz=b.dx*rail*1.875+b.dy*.85;
     const u=x+dx,v=z+dz;
     if(!wet(u,v)||bank(u,v)>-1.39||floorY(u,v)>-.29||height(u,v)>-.27||
        !wet(x+.48*dx,z+.48*dz))continue;
     sites.push({x,z,dx,dz,yaw:atan2(dx,dz),rail,seed});break
   }
 }
 return sites
}

// The little fisher is a visitor, separate from the huntable census.
export function kingfisher(view,game,{call,wing,dive}){
 const {s,c}=game,sites=fishingSites();
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),60);
 mesh.name='물가 물총새';mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);view.scene.add(mesh);
 const pose=new T.Object3D(),body=new T.Matrix4(),joint=new T.Matrix4(),color=new T.Color();
 const sides=[-1,1],ink=0x172037,blue=0x12537b,sky=0x31bfd3,turquoise=0x0b879c;
 const copper=0xd96427,amber=0xffa441,ivory=0xfff4d5;
 function transform(x,y,z,pitch,yaw,roll,k){
   pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,roll,'YXZ');
   pose.scale.setScalar(k);pose.updateMatrix()
 }
 function part(x,y,z,pitch=0,yaw=0,roll=0){
   transform(x,y,z,pitch,yaw,roll,1);joint.multiplyMatrices(body,pose.matrix)
 }
 function box(x,y,z,w,h,d,col,pitch=0,roll=0){
   pose.position.set(x,y,z);pose.rotation.set(pitch,0,roll);
   pose.scale.set(w,h,d);pose.updateMatrix();
   mesh.setMatrixAt(mesh.count,pose.matrix.premultiply(joint));
   mesh.setColorAt(mesh.count++,color.setHex(col))
 }
 const pulse=(t,mid,width)=>smooth(width,0,Math.abs(t-mid));
 const top=bridgeY+.755;
 function draw(t,x,y,z,k,yaw,pitch,roll,flight,spread,look,tilt,voice,fish){
   const stroke=41*t+.92*sin(8*t),beat=sin(stroke);
   const breath=.5+.5*sin(t*5.41),quiet=1-flight;
   // Keep the feet on the cap while the body gathers itself to fly.
   if(quiet>.03&&y>=top){
     y-=.078*(1-100*k)*quiet;
     transform(x,max(top,y-7.8*k),z,0,yaw,0,k);joint.copy(pose.matrix);
     for(const j of sides){
       box(2*j,1.8*quiet,0,1.1,3.6*quiet,1.1,0xd95722);
       box(2*j,.47,.35,1.4,.94,4.8,0xff8c3a)
     }
   }
   transform(x,y+k*(.27*breath*quiet+1.06*beat*spread),z,pitch,yaw,roll,k);
   body.copy(pose.matrix);joint.copy(body);
   box(0,0,-.7,9,9,14,copper);
   box(0,-1.2,2,8,7.4+.24*breath,10,amber);
   box(0,1,-3,8,8,12,turquoise);
   box(0,4.8,-3,5,1.4,12,sky);
   box(0,-2,-4,6,5,10,copper);
   const flick=.09*sin(5*t)*quiet;
   box(0,1.5,-10,6+3*spread,2.1,8,blue,.16+flick);
   box(0,2.5,-10,4,1.1,7,0x2195ae,.16+flick);
   box(0,2.3,6,7,5,4,ivory);
   // Broad head, white neck patches and a line of blue crown spots.
   part(0,5.3-2.1*flight,5.5+1.8*flight,tilt,look,.31*look);
   box(0,1,0,10,8,10,blue);
   box(0,4.5,0,9,3,9,0x096674);
   box(0,-2.9,2.3,7,2.8,6.5,ivory);
   const blink=pulse(t%3.73,1.18,.074)*quiet;
   for(const j of sides){
     box(j*5,2.4,1.4,1.1,1.6,7.8,sky);
     box(j*5,-1.4,-.3,1.3,3.1,6.5,copper);
     box(j*5,-1.2,-4.4,1.1,2.8,2.4,ivory);
     box(j*5,.5,2.5,1.12,1.4,6,ink);
     box(j*5.55,.81,2.9,1.1,2.5-2*blink,2.25,0x151524);
     if(blink<.42)box(j*6.13,1.32,3.45,.38,.67,.63,0xfff3ca);
     for(let i=-1;i<=1;i++)box(j*2.74,6,i*3,1.5,.64,1.36,sky)
   }
   box(0,.61,9,2.25,1.36,9,ink);
   box(0,.44,14,1.18,.93,3.1,0x232539);
   box(0,-.51-.63*voice-.48*fish,9,1.8,1.04,8.6,0x5d372b,.18*voice+.12*fish);
   if(fish>.05){
     // Grip just behind the head. The tail hangs below the bill and
     // flexes free until the bird tips its head up to swallow.
     const shift=7*(1-fish),wag=.68*sin(t*34)*fish;
     box(0,-2.24*fish,12-shift,1.95*fish,7.2*fish,2.22*fish,0xe9f4d7,0,-.16);
     box(-.94*fish,-2.43*fish,12-shift,.86*fish,6.8*fish,2.26*fish,0x6096a6,0,-.16);
     for(const j of sides)box(j*.96*fish,-.18,12.58-shift,.68,.61,.61,ink);
     box(-.64*fish+wag,-6.8*fish,12-shift,2.98*fish,2.45*fish,.89,0x86b8c6,0,.4*wag)
   }
   for(const j of sides){
     // The upper wing folds towards the tail. The primaries flex a
     // fraction of a stroke behind the wrist on each recovery.
     part(j*4.57,1.35,3,0,j*1.53*(1-spread),j*spread*(.22+beat*.94));
     box(j*4,0,0,9,6.7-5.1*spread,2+6.8*spread,blue);
     box(j*4.5,1.8-spread,0,7,2.6-spread,2.35+5.46*spread,turquoise);
     for(let i=1;i<=3;i++)box(j*i*2.2,.37,1.19,.99,1.13,.61,sky);
     const bend=spread*(.41*cos(stroke)-.32);
     for(let i=0;i<3;i++){
       const d=(2.9+i*.59)*(.81+.39*spread);
       box(j*(8+d*cos(bend)),d*sin(bend)+1-i,-spread*i*2,2*d+.35,1.7,1.65+1.12*spread,
         i===0?0x187395:i===1?blue:0x183c60,0,j*bend)
     }
   }
 }
 let site,last=-1,shots=0,start,lastX,lastZ,away=0,flightX,flightY,flightZ,depart,returnAt;
 let x,y,z,yaw,pitch,flightYaw,flightPitch,catchSize=0;
 return (w,darkness)=>{
   const t=s.time;
   const reset=last<0||t<last||t-last>1||hypot(s.x-lastX,s.z-lastZ)>8;
   const shot=!reset&&s.shots>shots,old=last;
   last=t;lastX=s.x;lastZ=s.z;shots=s.shots;
   mesh.visible=false;mesh.count=0;
   const light=smooth(.56,.1,darkness)*smooth(.58,.11,w.rain+w.snow)*smooth(.91,.46,w.wind);
   if(reset||!light||site&&hypot(s.x-site.x,s.z-site.z)>13)site=null;
   if(!light)return;
   if(!site){
     site=sites.find(p=>hypot(p.x-s.x,p.z-s.z)<12);
     if(!site)return;
     x=site.x;z=site.z;y=top+.078;yaw=site.yaw;pitch=-.35;away=0;start=null;catchSize=0
   }
   const b=site,range=hypot(s.x-b.x,s.z-b.z),stealth=s.track||s.crouch;
   const flush=shot||range<(stealth?1.05:2.55+s.run*1.65);
   const heard=!c.awaitDeparture&&!c.journey.busy&&t-old<.26;
   const scan=.42*sin(1.92*t)+.17*sin(4.15*t);
   const face=b.yaw-b.rail*(.87+.17*scan);
   if(flush){
     returnAt=t+12;
     if(away!==1){
       away=1;depart=t;start=null;
       flightX=x;flightY=y;flightZ=z;flightYaw=yaw;flightPitch=pitch;
       if(heard&&range<8)wing(x,z)
     }
   }
   let flight=0,spread=0,roll=0,look=0,tilt=0,voice=0,fish=0,k=light*smooth(12,8,range);
   if(away){
     const a=t-depart;
     if(away===1&&a>2.24){
       if(t<returnAt||range<(stealth?2:3.25))return;
       away=2;depart=t
     }
     const u=away===1?a:max(0,2.24-(t-depart));
     const r=4*u;
     k*=smooth(2.24,1.33,u);flight=smooth(0,.11,u);spread=flight;
     x=(away===1?flightX:b.x)+r*sin(b.yaw);
     y=(away===1?flightY:top+.078)+2.6*(1-Math.exp(-u*1.5));
     z=(away===1?flightZ:b.z)+r*cos(b.yaw);
     const turn=smooth(0,.31,u);
     yaw=away===1?flightYaw+angle(b.yaw-flightYaw)*turn:face+angle(b.yaw+PI-face)*turn;
     pitch=away===1?mix(flightPitch,-.45,turn):mix(-.38,.26,turn);
     if(away===1)fish=catchSize;
     if(away===2){tilt=.27*(1-turn);look=scan*(1-turn)}
     if(away===2&&!u)away=0
   }else{
     if(start===null&&range<3.95&&light>.61&&!c.awaitDeparture&&!c.journey.busy)start=t;
     const age=start===null?-1:t-start;
     if(age>21+12*b.seed)start=null;
     const u=age-2.38,drop=clamp(u/.84),home=clamp((u-1.025)/1.235);
     const watch=smooth(.57,1.84,age)*smooth(2.45,2.25,u);
     const hop=pulse(u,-.067,.139)+pulse(u,2.32,.121);
     const feed=pulse(u,3.98,.24);
     x=b.x;z=b.z;y=top+.078-.017*hop;
     yaw=face+angle(b.yaw-face)*watch;
     pitch=-.38+.32*watch+.11*hop;
     look=scan*(1-watch);
     tilt=.27+.61*watch-.36*feed+.12*pulse(age,.79,.21);
     voice=pulse(age,1.51,.12)+pulse(age,7.18,.12)+feed;
     catchSize=fish=smooth(1.003,1.04,u)*smooth(4.13,3.91,u);
     if(u>=0&&u<1.025){
       const dist=drop*(1.74-.74*drop);
       x+=b.dx*dist;z+=b.dz*dist;
       y=max(-.27,top+.078+u*(2.66-4.905*u));
       flight=smooth(0,.043,u);spread=smooth(-.04,.1,u)*smooth(.71,.36,u);
       const descent=atan2(9.81*u-2.66,4.25-3.61*drop);
       pitch=mix(-.06,descent,smooth(0,.12,u));tilt*=1-smooth(0,.12,u)
     }else if(u>=1.025&&u<2.26){
       const arc=sin(PI*home),curve=.24*arc;
       x+=b.dx*(1-home)-b.dz*curve;z+=b.dz*(1-home)+b.dx*curve;
       y=mix(-.22,top+.078,home)+1.25*arc+.085*sin(tau*home);
       flight=smooth(1,.96,home);
       spread=smooth(.057,.2,home)*smooth(1,.87,home);
       yaw=b.yaw+PI-.56*cos(PI*home);
       pitch=-1.23+1.34*smooth(0,.56,home)-.59*smooth(.78,1,home);
       roll=-.38*arc;tilt=0
     }
     if(u>=2.26){
       const turn=smooth(2.32,2.84,u);
       yaw=b.yaw+PI+.56+angle(face-b.yaw-PI-.56)*turn;
       pitch=-.48+.1*turn;tilt=(.27-.36*feed)*turn;
       y+=.032*sin(PI*turn)
     }
     const hit=at=>t>=start+at&&old<start+at;
     if(start!==null&&old<t&&t-old<.26){
       if(heard&&(hit(1.42)||hit(7.09)))call(x,z);
       if(heard&&(hit(2.38)||hit(3.61)))wing(x,z);
       if(hit(3.22))dive(b.x+b.dx,b.z+b.dz,.65);
       if(hit(3.47))dive(x,z,.41)
     }
   }
   if(flight&&range<6)view.waterMotion(t);
   if(k<.025||y<-.2)return;
   draw(t,x,y,z,k*.01,yaw,pitch,roll,flight,spread,look,tilt,voice,fish);
   mesh.visible=true;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
 }
}
