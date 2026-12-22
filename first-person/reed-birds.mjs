import {riverAlarm} from './bramble-flight.mjs';
import {reedLookout} from './reed-lookout.mjs';
import {oldPerch} from './buntings.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {PI,tau,cos,sin,hypot,atan2,angle,mix,hash,floor,round,min,max,clamp,smooth,damp,
  height,bank,track,blocked,protectedSite,bridges,bridgeY,snowy} from './land.mjs';

// Use the actual post tops in marsh.mjs. A few birds like the clearing
// over the water, especially at the first crossing from the parking area.
function bridgeFlocks(){
 const groups=[];
 for(const b of bridges){
  const seed=hash(b.x,b.y);
  if((b!==bridges[0]&&seed<.69)||snowy(Land.region(b.x,b.y),b.x/8,b.y/8))continue;
  const length=b.length/8,n=max(2,round((length-.6)/2.8)),birds=[];
  const side=b===bridges[0]||seed>.85?1:-1;
  for(const [post,rail] of [[1,side],[2,side],[2,-side]]){
   const d=.3+post*(length-.6)/n,w=rail*(b.r-1)/8;
   birds.push({x:b.x/8+b.dx*d-b.dy*w,z:b.y/8+b.dy*d+b.dx*w,
     y:bridgeY+(post===n?.791:.755),yaw:atan2(-b.dy*rail,b.dx*rail),perched:true})
  }
  groups.push(flock(birds,seed))
 }
 return groups
}

function flock(birds,seed){
 for(let i=0;i<birds.length;i++){
   const b=birds[i];
   b.phase=hash(round(b.x*8),round(b.z*8))*tau;
   b.yaw??=b.phase;
   b.facing=b.yaw;b.sang=-10;
   b.lag=i*.105+.045*sin(b.phase)+.045
 }
 return {birds,seed,x:birds[0].x,z:birds[0].z,travel:0,away:false,heading:0}
}

// Sample one patch per cell on entering it. Hops stay on the same level
// half-metre tile, clear of trunks, investigation sites, and the bridges.
function foragers(i,j){
 const seed=hash(i+571,j);
 if(seed<.49)return;
 const birds=[];
 for(let k=0;k<16&&birds.length<3;k++){
   const root=birds[0];
   const x0=root?root.x:i*19+9.5,z0=root?root.z:j*19+9.5;
   const span=root?3.3:14;
   const x=floor((x0+span*(hash(i+17*k,j+24)-.5))*2)*.5+.25;
   const z=floor((z0+span*(hash(j-13*k,i+38)-.5))*2)*.5+.25;
   const edge=bank(x,z);
   if(edge<.62||edge>3.9||track(x,z)>1.55||protectedSite(x,z)||blocked(x,z)||
      snowy(Land.region(x*8,z*8),x,z)||birds.some(b=>hypot(b.x-x,b.z-z)<.66))continue;
   birds.push({x,z,y:height(x,z)})
 }
 if(birds.length>1)return flock(birds,seed)
}

// One instanced draw, including the articulated wings. These small
// passers-by never enter the hunt's target, evidence or collision lists.
export function reedBirds(view,game){
 const {s,c}=game,rails=bridgeFlocks(),pair=oldPerch(view,game);
 let patches=new Map();
 const lookout=reedLookout(view,game),flight=riverAlarm(view,game);
 const parts=29;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts*24);
 mesh.name='갈대숲 멧새';mesh.frustumCulled=false;mesh.count=0;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);view.scene.add(mesh);
 const pose=new T.Object3D(),colour=new T.Color();
 const body=new T.Matrix4(),joint=new T.Matrix4();
 function transform(x,y,z,w,h,d,pitch,yaw,roll){
   pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,roll,'YXZ');
   pose.scale.set(w,h,d);pose.updateMatrix()
 }
 function part(x,y,z,pitch=0,yaw=0,roll=0){
   transform(x,y,z,1,1,1,pitch,yaw,roll);joint.multiplyMatrices(body,pose.matrix)
 }
 function box(x,y,z,w,h,d,col,pitch=0,yaw=0,roll=0){
   transform(x,y,z,w,h,d,pitch,yaw,roll);pose.matrix.premultiply(joint);
   mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,colour.setHex(col))
 }
 function paint(b,x,y,z,k,t,fly,banking,climb){
   const p=b.phase,u=(t*(.31+.05*sin(p))+p)%1;
   const still=1-(b.watch||0),offer=b.offer||0;
   const hop=sin(PI*clamp((u-.35)/.074))*(1-fly)*still;
   const age=t-b.sang;
   const note=(o,l)=>sin(PI*clamp((age-o)/l));
   const singing=age>=0&&age<.5?(b.reply?note(0,.161)+note(.227,.224):note(0,.119)+note(.142,.194)+note(.386,.084))*(1-fly):0;
   const peck=sin(PI*clamp((u-.64)/.11))*(1-fly)*(1-singing)*still;
   const stroke=t*(43+4*cos(p))+p,beat=sin(stroke);
   const roll=banking*fly,bob=hop*(b.perched?.031:.092);
   const stride=(b.perched?.018:.095)*hop;
   transform(x+stride*sin(b.facing),y+bob*k,z+stride*cos(b.facing),k,k,k,0,b.facing,0);
   body.copy(pose.matrix);
   const wing=b.phase<3.8?0x835033:0x74543f,dark=0x3c2c2b;
   if(fly<.94){
     part(0,0,0);
     for(const sign of [-1,1]){
       box(sign*.021,.028+.026*fly,0,.009,.052,.009,0x73402a);
       box(sign*.021,.005+.052*fly,.007,.013,.01,.036,0x8a5135)
     }
   }
   // The body rises between downstrokes. Pivot the neck separately to
   // get a short, quick peck and a longer look around before each hop.
   part(0,.095+.014*fly*beat+.002*sin(t*4+p),0,.49*peck-.16*(1-fly)-climb*fly,0,roll);
   body.copy(joint);
   // Remember the two live poses at the old camp. The neck hinges
   // independently from the body when the birds pass a grain.
   if(b.reply!==undefined)b.breast=mesh.count;
   box(0,0,0,.095,.081,.134,0xb17b47);
   box(0,-.026,.019,.083,.047,.106,0xf1d194);
   box(0,.027,-.017,.086,.041,.108,wing);
   box(0,.008,-.092,.056+.028*fly,.019,.109,dark,.18+.15*sin(t*5+p));
   box(0,.021,-.083,.043,.012,.096,wing,.18);
   const look=(smooth(-.22,.2,sin(t*2.1+p))-.5)*1.46*(1-fly)*still;
   part(0,.046-.031*peck+.006*singing,.053+.018*peck+.022*offer,.64*peck+.26*fly-.19*singing+.133*offer,look);
   if(b.reply!==undefined)b.crown=mesh.count;
   box(0,0,0,.077,.068,.075,0xe8cc9d);
   box(0,.025,-.004,.079,.032,.077,0x99461f);
   box(0,-.021,.035,.035,.032,.014,dark);
   box(0,.007,.052,.028,.011,.034,0x362b29);
   box(0,-.002-.008*singing-.004*offer,.05,.024,.009,.03,0x67442e,.39*singing+.267*offer);
   if(b.grain>.01){
     const g=b.grain;
     box(0,.001,.059+.011*g,.017*g,.021*g,.018*g,0xffb02f,.042,0,.46)
   }
   for(const sign of [-1,1]){
     box(sign*.039,.004,.003,.008,.015,.063,dark);
     box(sign*.043,.007,.021,.009,.017,.016,0x150f18);
     box(sign*.039,-.011,-.007,.008,.014,.023,0x664331)
   }
   for(const sign of [-1,1]){
     // Sweep folded primaries backwards against the flank. At full
     // extension the wrist trails the shoulder by a fraction of a stroke.
     const flap=.89*beat+.19,span=sign*fly;
     part(sign*.041,.017,.022,0,sign*1.48*(1-fly),span*flap);
     box(sign*.043,0,0,.095,.052-.036*fly,.029+.048*fly,wing);
     box(sign*.061,.017-.006*fly,0,.017,.01,.034+.039*fly,0xf7d996);
     const tip=span*(.36*cos(stroke)-.32);
     box(sign*(.088+.041*cos(tip)),sign*.041*sin(tip),-.011,.088,.017,.055,dark,0,0,tip);
     box(sign*(.088+.037*cos(tip))-.011*sin(tip),sign*.037*sin(tip)+.011*cos(tip),
       -.018,.074,.009,.016,0xc48c51,0,0,tip)
   }
 }
 let prevX,prevZ,last=-1,shots=0,quiet=-1,cell,listen=0,nextSong=0;
 function update(f,t,dt,shot,light){
   if(hypot(f.x-s.x,f.z-s.z)>31)return;
   let range=Infinity;
   for(const b of f.birds)range=min(range,hypot(s.x-b.x,s.z-b.z));
   const flush=shot&&range<23||range<(s.track||s.crouch?1.15:3.35+s.run*2.35);
   if(flush&&light>.2){
     f.until=t+9+f.seed*9;
     if(!f.away){
       if(f.travel===0)f.heading=atan2(f.x-s.x,f.z-s.z);
       f.audible=f.travel<.4&&range<9&&t>=quiet&&!c.awaitDeparture&&!c.journey.busy;
       if(f.audible)quiet=t+2.25;
       f.away=true
     }
   }else if(f.away&&t>f.until&&range>(s.track||s.crouch?2.4:4.7))f.away=false;
   const previous=f.travel;
   f.travel=clamp(f.travel+(f.away?dt:-dt*.82),0,3.72);
   if(!light||f.travel>=3.72)return;
   if(!c.awaitDeparture&&!c.journey.busy&&!f.away&&f.travel===0&&t>nextSong&&listen>1.42&&range<7&&light>.49){
     const b=f.birds.reduce((p,q)=>hypot(q.x-s.x,q.z-s.z)<hypot(p.x-s.x,p.z-s.z)?q:p);
     b.sang=t;nextSong=t+11+9*f.seed;
     MarshAudio.habitat('bunting',b.x,b.z)
   }
   for(const b of f.birds){
     const u=clamp((f.travel-b.lag)/3.4),fly=smooth(0,.053,u);
     const turn=f.heading+.29*sin(b.phase)+.27*sin(4*u+b.phase);
     const flight=18*u*(.75+.25*smooth(0,.29,u));
     const x=b.x+flight*sin(turn);
     const z=b.z+flight*cos(turn);
     if(f.away&&f.audible&&dt>0&&dt<.25&&f.travel<1.46){
       const a=f.travel-b.lag;
       if(a>=0&&previous-b.lag<0)MarshAudio.habitat('flutter',x,z,.97);
       else if(a>.12&&Math.floor(a*6.7)>Math.floor((previous-b.lag)*6.7))
         MarshAudio.habitat('flutter',x,z,.72*smooth(1.4,.2,a))
     }
     const y=b.y+4.2*(1-(1-u)**4)+u*(1.6+sin(b.phase))+fly*.32*sin(8*u+b.phase);
     const d=hypot(x-view.eye.position.x,y-view.eye.position.y,z-view.eye.position.z);
     const k=light*smooth(24,15,d)*smooth(.44,1.2,d)*smooth(1,.67,u)*(1+.075*cos(b.phase));
     if(k<.012||mesh.count+parts>mesh.instanceMatrix.count)continue;
     const rest=b.yaw+.38*sin(t*1.4+b.phase);
     const yaw=rest+angle(turn+(f.away?0:PI)-rest)*fly;
     b.facing+=angle(yaw-b.facing)*damp(0,1,16,dt);
     paint(b,x,y,z,k,t,fly,-.32*cos(4*u+b.phase),f.away?.13+.51*(1-u)**8:-.06)
   }
 }
 // The six buntings in the seventh chapter break cover at the precise
 // footprint reached by the pursuer. Reuse the field rig and the source
 // event's clock, including pauses during observation.
 const alarm=Array.from({length:6},(_,i)=>({phase:2.399*i+.15,sang:-10,facing:0}));
 function disturbed(t){
   const post=c.tale?.modal?.flush;
   const scatter=post||c.tale?.guided&&c.tale.cat?.scatter;
   mesh.userData.startled=0;
   if(!scatter)return;
   const x=scatter.x/8,z=scatter.y/8,dir=scatter.dir;
   for(let i=0;i<alarm.length;i++){
     const b=alarm[i],u=clamp((scatter.age-.081*i)/(3.7-.081*i));
     if(!u)continue;
     const f=post?post.heading+2.843+(i-2.51)*.238+.204*sin(6*u+b.phase):dir*(1.01+.18*i+.17*sin(6*u+b.phase));
     const d=(16+1.21*i)*u*(.74+.26*smooth(.01,.24,u));
     const X=x+dir*(.12+.2*i)+d*sin(f),Z=z+.64*sin(b.phase)+d*cos(f);
     const y=max(.031,height(x,z))+(post?.797+3.63*(1-(1-u)**4):.25+5.36*(1-(1-u)**4))
       +u*(2.62+1.67*sin(b.phase))+.31*sin(7*u+b.phase);
     const range=hypot(X-s.x,Z-s.z);
     const size=(post?1.682:1.33)*smooth(0,.039,u)*smooth(1,.72,u)*smooth(51,28,range)*smooth(.39,1,range);
     if(size<.021||mesh.count+parts>mesh.instanceMatrix.count)continue;
     b.facing=f;
     paint(b,X,y,Z,size,t,1,-dir*.36*cos(5*u+b.phase),.13+.71*(1-u)**8);
     mesh.userData.startled++
   }
 }
 function publish(){
   mesh.visible=mesh.count>0;
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 // A memory has a separate clock. Only animate its two birds, keeping
 // every foraging flock and the player's field observations untouched.
 view.fireBirds=film=>{
   mesh.count=0;
   mesh.userData.fromFire=film?.clearing?.flush?.(paint,film.time)??0;
   publish()
 };
 return (weather,darkness)=>{
   const t=s.time,reset=t<last||last<0||hypot(s.x-prevX,s.z-prevZ)>8;
   const dt=reset?0:t-last,shot=!reset&&s.shots>shots;
   if(reset){
     patches.clear();cell=null;quiet=t+.16;nextSong=t;listen=0;
     for(const f of rails){f.travel=0;f.away=false;for(const b of f.birds)b.sang=-10}
   }
   if(shot)nextSong=t+11;
   listen=shot||reset||s.walk>.2||dt>.25||hypot(s.x-prevX,s.z-prevZ)>.032?0:listen+dt;
   last=t;shots=s.shots;prevX=s.x;prevZ=s.z;
   const x=floor(s.x/19),z=floor(s.z/19);
   if(cell!==x*4096+z){
     cell=x*4096+z;
     const near=new Map();
     for(let i=x-2;i<=x+2;i++)for(let j=z-2;j<=z+2;j++){
       const id=i*4096+j;
       near.set(id,patches.has(id)?patches.get(id):foragers(i,j))
     }
     patches=near
   }
   const light=smooth(.68,.19,darkness)*smooth(.58,.1,weather.rain+weather.snow);
   lookout(t,dt,light,shot,reset,listen);
   mesh.count=0;
   mesh.userData.fromFire=0;
   if(pair(mesh,paint,t,dt,light,shot,reset))nextSong=t+3.455;
   disturbed(t);
   flight(mesh,paint,t,dt,light,shot,reset,parts);
   for(const f of rails)update(f,t,dt,shot,light);
   for(const f of patches.values())if(f)update(f,t,dt,shot,light);
   publish()
 }
}
