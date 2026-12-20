import {T} from '../art/hunter/voxel.mjs';
import {PI,tau,sin,cos,atan2,hypot,abs,min,max,clamp,smooth,mix,damp,angle,hash,rng,
  height,bank,track,treesNear,protectedSite,blocked,noise,cell} from './land.mjs';

// The pair of birches on the bend east of the first bridge. Other stands
// have occasional visitors, with a repeatable choice of tree and trail.
const bend=tree=>tree.x===339/8&&tree.z===368/8;
const sides=[-1,1],unit=.0105;
const pulse=(v,a,r)=>smooth(r,0,abs(v-a));
function clearing(tree,view){
 const {x,z,y,h,rad}=tree,first=bend(tree);
 const seed=hash(x*8,z*8);
 if(tree.wood!==1||tree.frost||h<4.6||!first&&seed>.2)return;
 let score=Infinity,site;
 // A cardinal axis gives the claws a flat face to grip. Sample each
 // landing on the same voxel grid used by the visible forest floor.
 for(const [dx,dz] of [[0,-1],[-1,0],[1,0],[0,1]]){
   for(const reach of [2.75,2.25,1.75]){
     const u=x+dx*reach,v=z+dz*reach;
     const cost=abs(track(u,v)-1.04)+noise(.31*u+3,.31*v)*.45+.07*(2.75-reach);
     if(cost>=score||bank(u,v)<1.53||protectedSite(u,v)||blocked(u,v,.19))continue;
     // Centre each landing on a block so both feet have support even
     // on the descending, stepped bank at the bend.
     const centre=d=>(cell(x+d*dx)-x)*dx+(cell(z+d*dz)-z)*dz;
     const end=centre(1.02),mid=centre(.5*(end+reach)+.04);
     if(mid>=reach-.25||mid<=end+.25)continue;
     const points=[reach,mid,end].map(d=>({d,y:height(x+d*dx,z+d*dz)}));
     const clear=points.every(({d,y:level},i)=>{
       const a=x+d*dx,b=z+d*dz;
       return level>.12&&(i===2?abs(level-y)<.34:abs(level-points[i+1].y)<.2)&&
         !blocked(a,b,.15)&&!view.coverNear(a,b).some(p=>abs(p.x-a)<p.w+.18&&abs(p.z-b)<p.d+.18&&p.top>level+.02)
     });
     if(!clear)continue;
     site={tree,seed,dx,dz,u,v,points,yaw:atan2(dx,dz)};
     if(first)return site;
     score=cost
   }
 }
 return site
}

// The lower trunk in marsh.mjs has a square cross-section and slightly
// tapers at the first bark joint. Match its seeded offset on that face.
function bark(site,level){
 const {dx,dz,tree:{x,z,h,rad}}=site;
 if(level<=.1875*h+.03)return rad*1.08;
 if(site.upper==null){
   const r=rng(Math.imul(x*8,73856093)^Math.imul(z*8,19349663)^735903);
   for(let i=0;i<29;i++)r();
   site.upper=rad*(.945+dx*.35*(r()-.5)+dz*.36*(r()-.5))
 }
 return mix(rad*1.08,site.upper,smooth(.1875*h+.03,.1875*h+.18,level))
}

function animal(view){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),144);
 mesh.name='청설모';mesh.visible=false;mesh.count=0;mesh.receiveShadow=mesh.castShadow=true;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.boundingSphere=new T.Sphere(new T.Vector3(),52);
 const shade=new T.Mesh(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({
   color:0x251c19,transparent:true,depthWrite:false,opacity:.42}));
 shade.rotation.order='YXZ';shade.rotation.x=-PI/2;shade.visible=false;
 view.scene.add(mesh,shade);view.skipReflection.push(mesh,shade);
 const joint=new T.Matrix4(),pose=new T.Object3D(),color=new T.Color();
 const dark=0x5f2e21,back=0x843a22,fur=0xb44a21,ginger=0xd16a2c,amber=0xeb8e41;
 const chin=0xffe7b3,belly=0xf2c583,ink=0x261713;
 function part(x,y,z,pitch=0,yaw=0,roll=0){
   pose.position.set(x,y,z);pose.scale.setScalar(1);
   pose.rotation.set(pitch,yaw,roll,'YXZ');pose.updateMatrix();joint.copy(pose.matrix)
 }
 function box(x,y,z,w,h,d,c,pitch=0,yaw=0,roll=0){
   pose.position.set(x,y,z);pose.scale.set(w,h,d);
   pose.rotation.set(pitch,yaw,roll,'YXZ');pose.updateMatrix();
   pose.matrix.premultiply(joint);
   mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,color.setHex(c))
 }
 mesh.scale.setScalar(unit);
 function limb(x,y,z,u,v,w,width,tint){
   const dx=u-x,dy=v-y,dz=w-z;
   box((x+u)/2,(y+v)/2,(z+w)/2,width,width,hypot(dx,dy,dz)+.7,tint,
     -atan2(dy,hypot(dx,dz)),atan2(dx,dz))
 }
 // Each tuft follows the previous tuft. A flick at the base ripples
 // out to the tip, while a running animal trails its tail for balance.
 function plume(t,motion,alarm,step,air){
   let x=0,y=-4+5*motion,z=-3.4-2*motion;
   for(let i=0;i<13;i++){
     const f=i/12,p=t-.24*f;
     const flick=pulse((p+5.6)%5.6,3.43,.26)+.68*pulse((p+5.6)%5.6,3.86,.21);
     const upright=-.21+2.21*smooth(0,.88,f)+.055*sin(3.24*p)+(.51*flick+.15*alarm)*sin(f*PI*1.24);
     const trail=.47+.22*sin(4.9*f+step)-.32*air+.14*sin(5*p-2.5*f);
     const a=mix(upright,trail,motion),b=(.13+.14*f)*sin(p*2.3)+.16*alarm*sin(14*p);
     const width=3.3+5.9*sin(f*PI)**.62;
     x+=sin(b)*2.64;y+=sin(a)*2.64;z-=cos(a)*2.64;
     part(x,y,z,a,-b);
     box(0,0,0,width,width*1.14,3.38,i<3?back:fur);
     box(0,width*.44,0,width*.74,width*.36,3.56,i%3?ginger:amber);
     box(0,-width*.41,0,width*.71,width*.35,3.57,i<9?dark:back);
     for(const side of sides)box(side*width*.47,.1,0,width*.15,width*.71,3.68,i<3?fur:ginger)
   }
 }
 const nut=new T.Vector3();
 function draw(t,lift,motion,alarm,step,air,turn,bite,voice,grip){
   mesh.count=0;
   const rest=1-motion,breath=.28*sin(5.03*t)*rest;
   plume(t,motion,alarm,step,air);
   part(0,breath,0);
   box(0,0,-.83,10,12-4*motion,9.6+6.6*motion,fur);
   box(0,-1.45*motion,2.41,8.5,11.3-3.4*motion,6+5.1*motion,belly);
   box(0,.18-3*motion,4,6.2,10-5*motion,4+4*motion,chin);
   box(0,2+1.24*motion,-3.1,8.1,8-5*motion,6+4*motion,back);
   box(0,2.6+.63*motion,-4.7,5,5.1-2*motion,3.2+1.5*motion,fur);
   const dip=.12*bite-.22*alarm;
   const hx=sin(turn)*2.3,hy=mix(7.7+breath+1.3*alarm-1.14*bite,2.06,motion),hz=4.55+4.4*motion;
   part(hx,hy,hz,dip,turn,.17*turn);
   box(0,0,0,10,8.6,9,ginger);
   box(0,1.52,-1.7,9,7,7.8,fur);
   box(0,-.1,4,7.8,6.88,3.6,ginger);
   box(0,-1.85,5.39,6.5,3.1,3.93,chin);
   box(0,-2.63,3.93,7.3,2.58,2.37,belly);
   box(0,-.71,7.45,2.58,1.8,1.48,ink);
   box(0,-3.52-.54*voice+.18*bite,5.4,4.68,1.3,3.13,belly);
   const blink=pulse(t%3.72,1.97,.094)*.98;
   for(const j of sides){
     box(j*4.35,-1.64,2,1.73,3.45,5.21,amber);
     box(j*4.04,-2.96,2.76,2.2,2.43,4.63,chin);
     box(j*4.39,1.41,3.1,2.25,3.68,3.22,amber);
     box(j*4.51,1.29,3.4,2.24,2.86*(1-blink),2.95,ink);
     if(blink<.38)box(j*5.02,2.12,4.4,1.44,.79,1.29,0xfff7d9);
     const ear=pulse((t+j*.38+4.1)%4.1,2.6,.17);
     const rake=.14+.37*ear-.07*alarm+.27*motion;
     box(j*3.53,5.62,-1.77,3.5,5.01,2.67,back,-rake,0,-.16*j);
     box(j*3.57,5.3,-.64,2.16,3.97,1.2,amber,-rake,0,-.16*j);
     box(j*4.1,8.55,-1.8-rake*4,2.46,3.44,2.05,dark,-rake,0,-.18*j);
     box(j*4.86,10.56,-2.3-rake*5,1.02,2.56,1.11,back,-rake,0,-.24*j)
   }
   // A pointed acorn with a darker cup. Both hands follow the same
   // object as the animal turns, then the incisors grip it on takeoff.
   nut.set(0,-5.27-.64*alarm,7.24-.87*alarm).applyMatrix4(joint);
   const twist=.32*sin(5*t)+.22*bite;
   part(nut.x,nut.y,nut.z,-.25,turn,twist);
   box(0,0,0,3.18,3.2,3.1,0xb06c25);
   box(0,1.26,0,2.38,1.3,2.51,0xe7a74a);
   box(0,-1.2,0,3.84,1.58,3.62,0x6c4121);
   box(0,-2,.41,.84,1.67,.85,0x502719,-.44);
   part(0,0,0);
   for(const j of sides){
     const stroke=step+.37*j;
     const fore=sin(stroke),hind=sin(stroke+2.4);
     const knee=-3.62-3.47*motion+motion*hind*1.48;
     const curl=air*(1-grip),foot=cos(stroke);
     const pad=-lift+1+motion*(curl*2.28+max(0,foot)*2);
     const toe=1.2-motion*(8.64+4*hind);
     box(j*4.41,-4.43+3.54*motion,knee*.64+1.66*rest,4.34,8.4-2*motion,7.82,ginger,-.38);
     limb(j*4.86,-4,knee*.55,j*4.7,pad,toe-2.1,2.37,fur);
     box(j*4.7,pad,toe,2.89,2,6.53,dark,0,j*.067);
     box(j*4.7,pad+.22,toe+1.8,2.86,1.68,3.45,ginger);

     const px=mix(nut.x+j*2.1,5.1*j,motion),py=mix(nut.y+.16,-lift+1+1.57*curl+2.17*max(0,-foot),motion);
     const pz=mix(nut.z,8.5+3.92*fore,motion);
     const elbow=py*.46-.81-1.38*rest;
     limb(j*4,1.83,2.55,j*5.27,elbow,5.68,2.87,fur);
     limb(j*5.27,elbow,5.68,px,py,pz,2.06,ginger);
     box(px,py,pz,2.04,1.95,2.84,dark);
     box(px,py+.42,pz+.96,1.81,1.6,1.69,amber)
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {mesh,shade,draw}
}

// The same three bounds lead back down to the feeding spot. The last
// bound lands forepaws first on the trunk, then the hind feet catch up.
const leap=.272,run=2*leap+.366,climb=.89;
function route(site,time){
 const {tree,points}=site;
 if(time<2*leap){
   const i=time<leap?0:1,f=time/leap-i,a=points[i],b=points[i+1];
   return {d:mix(a.d,b.d,f),y:mix(a.y,b.y,f)+4.905*leap*leap*f*(1-f),
     pitch:0,air:sin(PI*f),step:tau*(i+f)}
 }
 if(time<run){
   const f=(time-2*leap)/(run-2*leap),a=points[2];
   const y=mix(a.y,tree.y+.64,f)+4.905*(run-2*leap)**2*f*(1-f);
   return {d:mix(a.d,tree.rad*1.08,f),y,pitch:smooth(.08,.86,f),air:sin(PI*f),step:tau*(2+f)}
 }
 const f=clamp((time-run)/climb),step=4*tau*f;
 const level=mix(.64,min(2.28,.326*tree.h-.18),f+.017*sin(step));
 const air=.5-.5*cos(step);
 return {d:bark(site,level)+.005*air,y:tree.y+level,pitch:1,air,step:3*tau+step}
}

export function squirrel(view,game,emit){
 const {s,c}=game,{mesh,shade,draw}=animal(view),near=[];
 const data=mesh.userData;
 let site,last=-1,px,pz,shots=0,scan=0,alarm=0,motion=0,turn=0;
 let phase='eat',began=0,quiet=0,bit=-8,call=-8,scratch=-8;
 function state(name,t){
   phase=name;began=t
 }
 function locate(t){
   treesNear(s.x,s.z,18,near);
   let best=Infinity;
   for(const tree of near){
     const d=bend(tree)?0:hypot(tree.x-s.x,tree.z-s.z);
     if(d>=best)continue;
     const match=clearing(tree,view);
     if(match){best=d;site=match}
   }
   if(!site)return;
   const {u,v,tree}=site;
   Object.assign(data,{tree,home:{x:u,y:site.points[0].y,z:v}});
   state('eat',t);
   quiet=t;bit=t-.28;call=scratch=t-4;motion=alarm=turn=0
 }
 return (t,night,rain)=>{
   const reset=last<0||t<last||hypot(s.x-px,s.z-pz)>7;
   const dt=reset?0:clamp(t-last,0,.22),shot=!reset&&s.shots>shots;
   px=s.x;pz=s.z;last=t;shots=s.shots;
   const dark=night>.52||rain>.68;
   if(c.tutorial||reset||site&&(site.tree.hidden||hypot(site.u-s.x,site.v-s.z)>22)){
     site=null;scan=t
   }
   if(!site&&!c.tutorial&&!dark&&t>=scan){locate(t);scan=t+.72}
   mesh.visible=!!site;shade.visible=false;
   if(!site){data.state='hidden';return}
   const {tree,dx,dz,u,v,seed,yaw}=site;
   const range=hypot(s.x-u,s.z-v),trunk=hypot(s.x-tree.x,s.z-tree.z);
   const creep=s.crouch||s.track?1:s.creep;
   const threshold=1.82-.88*creep+s.walk*(1.33-.81*creep)+s.run*2.6;
   const threat=shot||range<threshold||dark;
   if(threat||trunk<2.15||range<2.86)quiet=t;
   if(phase==='eat'||phase==='watch'){
     if(threat){state('bolt',t);call=t;emit('scold',u,v,.93)}
     else if(phase==='eat'&&(t-began>2.95+seed||range<threshold+.74))state('watch',t);
     else if(phase==='watch'&&t-began>1.32+seed&&range>threshold+.77)state('eat',t)
   }
   const preload=.28;
   let age=t-began,travel=0,spin=0;
   if(phase==='bolt'||phase==='climb'){
     travel=clamp(age-preload,0,run+climb);
     if(travel>=run)phase='climb';
     if(travel>=run+climb){state('cling',t);age=0}
   }
   if(phase==='cling'){
     travel=run+climb;
     if(t-quiet>4.3+seed*2&&age>1.88){state('descend',t);age=0}
   }
   if(phase==='descend'||phase==='return'){
     spin=smooth(.065,.52,age);
     travel=max(0,run+climb-max(0,age-.53)*.83);
     if(travel<run)phase='return';
     if(age>.53+(run+climb)/.83+.24){state('watch',t);age=0;spin=0}
   }
   const rest=phase==='eat'||phase==='watch',backward=phase==='descend'||phase==='return';
   const landing=.53+(run+climb)/.83;
   motion=rest?0:backward?smooth(landing+.24,landing,age):phase==='bolt'?smooth(0,preload,age):1;
   const pose=route(site,travel);
   const {d,y,pitch,air}=pose,step=backward?-pose.step:pose.step;
   const face=yaw+PI+(backward?.59*(1-motion):(PI-.59)*(motion-1));
   const standing=10.5+alarm*.61-1.65*sin(PI*motion);
   const lift=mix(standing,7.36,motion);
   const normal=pitch*PI*.5;
   const r=d+lift*unit*sin(normal);
   mesh.position.set(tree.x+dx*r,y+lift*unit*cos(normal),tree.z+dz*r);
   mesh.rotation.set(-normal,face,0,'YXZ');
   if(spin)mesh.rotateY(PI*spin);
   const x=mesh.position.x,z=mesh.position.z;
   if(phase==='eat'&&age>.31&&t-bit>.57+.21*sin(4.5*bit+seed)){
     bit=t;emit('nibbleNut',x,z,.83+.12*sin(t*5))
   }
   if((phase==='climb'||phase==='descend'&&age>.52)&&t-scratch>.18&&cos(step)>.49){
     scratch=t;emit('claw',x,z,backward?.8:1.03)
   }
   const eating=phase==='eat',biteAge=t-bit;
   const bite=eating?pulse(biteAge,.034,.05)+pulse(biteAge,.115,.05)+pulse(biteAge,.205,.05):0;
   const voice=pulse(t-call,.053,.061)+pulse(t-call,.196,.053);
   const look=rest?clamp(angle(atan2(s.x-x,s.z-z)-face),-.76,.76):.36*sin(3*t);
   const gaze=eating?.119*sin(2.87*t)+.088*sin(5.2*t):look;
   turn=damp(turn,gaze,9,dt);alarm=damp(alarm,eating?0:1,9,dt);
   draw(t+seed*4,lift,motion,alarm,step,air,turn,bite,voice,pitch);
   if(travel<run&&pitch<.42){
     const floor=height(x,z),strength=smooth(.26,.018,y-floor);
     shade.position.set(x,floor+.009,z);
     shade.scale.set(.09,.114+motion*.035,1);shade.rotation.y=face;
     shade.material.opacity=.39*strength;shade.visible=strength>.02
   }
   data.state=phase;data.bite=bite;data.age=age
 }
}
