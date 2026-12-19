import {T} from '../art/hunter/voxel.mjs';
import {cos,sin,PI,tau,max,hypot,rng,smooth,floor,house,height} from './land.mjs';
import {cranes} from './cranes.mjs';

export function breeze(view,game){
 const {s,d}=game,random=rng(81717),scene=view.scene;
 const ghost=new T.Object3D(),color=new T.Color(),box=new T.BoxGeometry(1,1,1);
 const flock=cranes(view);
 function swarm(n,alpha=1){
   const mesh=new T.InstancedMesh(box,new T.MeshBasicMaterial({transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}),n);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
   mesh.count=0;scene.add(mesh);view.skipReflection.push(mesh);
   return mesh
 }
 function cube(m,x,y,z,w,h,b,c,rx=0,ry=0,rz=0){
   ghost.position.set(x,y,z);ghost.rotation.set(rx,ry,rz);ghost.scale.set(w,h,b);
   ghost.updateMatrix();m.setMatrixAt(m.count,ghost.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 const leaves=swarm(284),dust=swarm(306,.81),cinders=swarm(56,.23),birds=swarm(56),sparks=swarm(33);
 const flakes=Array.from({length:249},(_,i)=>({
   x:(random()-.5)*57,z:random()*51-32,y:random(),speed:random(),angle:random()*tau,i,
   col:[0xffba27,0xe0751c,0xf6d763,0xd84922,0xffc95d,0xa5842c][floor(random()*6)]
 }));
 const seeds=Array.from({length:288},()=>({x:random()*56-28,z:random()*50-34,y:random()*3.91,seed:random()*61}));
 const water=new T.Mesh(new T.RingGeometry(.932,1,24),new T.MeshBasicMaterial({
   color:0xfff4ce,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}));
 water.rotation.x=-PI/2;scene.add(water);view.skipReflection.push(water);
 let last=null,seen=0;
 function update(){
  const t=s.time,dt=last===null?0:max(0,t-last);
  if(last!==null&&t<last){flock.reset();seen=0}
  last=t;flock.update(t,dt,game);
  const night=view.mode===2;
  for(const m of [leaves,dust,cinders,birds,sparks])m.count=0;
  for(const a of flakes){
   const x=a.x+sin(t*.68+a.angle)*.68+.92*cos(t*.45+a.angle);
   const z=a.z+.89*sin(t*.58+a.angle);
   if((x-s.x)**2+(z-s.z)**2>24**2)continue;
   const ground=max(.031,height(x,z));
   const u=(t*(.057+a.speed*.053)+a.y)%1;
   const y=ground+(1-u)*6.87+.28*sin(t*2.41+a.angle)*sin(u*PI);
   const eye=view.eye.position;
   const near=smooth(.39,1.64+.45*s.aim,hypot(x-eye.x,y-eye.y,z-eye.z));
   const w=(.044+a.speed*.049)*smooth(.01,.13,u)*smooth(1,.91,u)*near;
   if(w<.003)continue;
   const spin=t*(1.7+a.speed)+a.angle;
   const c=night?0x948672:a.col;
   cube(leaves,x,y,z,w,w*.61,w*.135,c,spin*.71,spin*.93,1.1*sin(spin))
  }
  for(const a of seeds){
    const x=a.x+.77*cos(.75*t+a.seed),z=a.z+.56*sin(t*.79+a.seed);
    if((x-s.x)**2+(z-s.z)**2>17**2)continue;
    const y=a.y*(night?.6:1)+.258*cos(a.seed*.333+.64*t)+.41;
    const w=(night?.044:.024)*smooth(-.54,.84,sin(t*1.73+a.seed))*smooth(.64,2.02,hypot(x-s.x,z-s.z));
    if(w<.002)continue;
    cube(dust,x,y,z,w,w,w,night?0xffe763:0xffedac)
  }
  for(let j=0;j<10;j++){
   const q=(t*.17+j/10)%1,w=.26+.79*q;
   const x=house.x+1.92+q*(1.92+.46*sin(.78*t+3*q)),z=house.z-.81+q*.66;
   cube(cinders,x,6.17+q*4.71,z,w,w*.89,w,night?0xb8afad:0xfde5bb,.02,q*1.3,0)
  }
  // A distant flock passes the open patch of sky over the fork.
  const window=(t+4.3)%41;
  if(window<13.4&&!night){
    if(window>4.7&&window<5.1&&t-seen>16){game.sound('wings');seen=t}
    for(let i=0;i<7;i++){
     const k=Math.ceil(i/2),m=i%2?1:-1,phase=t*6.5+1.44*i;
     const x=window*4.8-30-k*1.94,y=11.45+.24*sin(phase*.45)+i*.12,z=-31.6+2.72*k*m;
     cube(birds,x,y,z,.67,.112,.21,0x35272c);
     for(const sign of [-1,1]){
      const flap=sin(phase)*.81;
      cube(birds,x-.08,y+.245*sin(flap),z+sign*.289,.32,.113,.623,0x37282a,-flap*sign,0,0);
      cube(birds,x-.25,y+.423*sin(flap)-.066,z+sign*.691,.226,.085,.369,0x36272b,sign*(.4-flap),0,.2)
     }
    }
  }
  if(s.flash){
   const {point,hit}=s.flash,q=(t-s.flash.time)/.39;
   if(q>=0&&q<1&&hit)for(let i=0;i<21;i++){
     const a=i*2.399,spin=i*.82,q2=q*(.22+.57*(i%6)/6),w=.038*(1-q);
     cube(sparks,point.x+q2*cos(a),point.y+q2*sin(a)+.26*q-.371*q*q,point.z+sin(i*1.23)*q2,
       w*2,w,w,[0xffdea1,0xcd7836,0xffab44,0x964729][i%4],a,q,spin)
   }
  }
  const ripple=s.splash?(t-s.splash.time)/.94:1;
  water.visible=ripple<1;
  if(water.visible){
   water.position.set(s.splash.x,.021,s.splash.z);water.scale.setScalar(.13+.83*ripple);water.material.opacity=.61*(1-ripple)
  }
  for(const m of [leaves,dust,cinders,birds,sparks]){
   m.visible=m.count>0;
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 return update
}
