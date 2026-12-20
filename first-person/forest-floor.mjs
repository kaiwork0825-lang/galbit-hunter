import {T,vox} from '../art/hunter/voxel.mjs';
import {treesNear,height,bank,track,protectedSite,blocked,cos,sin,smooth,hash,tau,hypot,floor,abs,min,max,rng,atan2} from './land.mjs';

const gold=[0xb5762c,0xd39531,0xc3842d,0xe2ac40,0xa16627];
const russet=[0xa44420,0xbe5923,0xce6a26,0xae5221,0xe39332];
const clear=(x,z)=>bank(x,z)>1.3&&track(x,z)>.93&&!protectedSite(x,z);
const ground=(x,z)=>height(x,z)+.026;

// Pick one lee-side pocket of litter per deciduous crown. Prefer open
// shoulders where the leaves can roll clear of the taller undergrowth.
function pocket(tree,view){
 const r=rng(hash(tree.x*64,tree.z*64)*4294967296),leaves=[];
 const palette=tree.type===2?russet:gold;
 let u,v,best=Infinity;
 for(let i=0;i<5;i++){
   const a=r()*tau,d=1.85+r()*1.5,x=tree.x+cos(a)*d,z=tree.z+sin(a)*d;
   const score=abs(track(x,z)-1.65)+r()*.28;
   if(score>=best||!clear(x,z))continue;
   u=x;v=z;best=score
 }
 if(best===Infinity)return leaves;
 const limit=3+floor(r()*3);
 for(let i=0;i<9&&leaves.length<limit;i++){
   const a=r()*tau,d=r()*.61,x=u+cos(a)*d,z=v+sin(a)*d;
   if(!clear(x,z)||leaves.some(p=>hypot(p.x-x,p.z-z)<.19)||blocked(x,z,.08))continue;
   const y=ground(x,z);
   if(view.coverNear(x,z).some(b=>abs(b.x-x)<b.w+.08&&abs(b.z-z)<b.d+.08&&b.top>y))continue;
   leaves.push({x,y,z,yaw:r()*tau,scale:.021+r()*.009,color:palette[floor(r()*palette.length)],
     seed:r(),roll:0,active:false,ready:0})
 }
 return leaves
}

function toss(p,angle,k,t){
 const a=angle+(p.seed-.5)*1.68,speed=k*(2.32+1.04*p.seed);
 p.vx=cos(a)*speed;p.vz=sin(a)*speed;p.vy=k*(2.68+.57*sin(p.yaw));
 p.spin=(p.seed<.5?-1:1)*(9+6*p.seed);p.active=true;p.ready=t+2.8
}

// Light leaves shed forward speed quickly. A bent edge catches air,
// rocks sideways on the descent and flattens out on the last skid.
function roll(p,dt,wind){
 while(dt>0&&p.active){
   const h=min(dt,1/60);dt-=h;
   const x=p.x+p.vx*h,z=p.z+p.vz*h;
   let y=ground(x,z);
   if(y>p.y+.035||!clear(x,z)){
     p.vx*=-.24;p.vz*=-.24;y=ground(p.x,p.z)
   }else{p.x=x;p.z=z}
   p.vy-=(6.4+2.1*p.vy)*h;
   p.y+=p.vy*h;
   const hit=p.y<=y;
   if(hit){
     p.y=y;p.vy=p.vy<-.72?-.32*p.vy:0;
     p.spin*=.67
   }
   const drag=1-h*(hit?10:2.05);
   p.vx*=drag;p.vz*=drag;
   if(!hit){
     p.vx+=wind*h*1.7;p.vz+=h*(wind*.48+.83*sin(p.roll))
   }
   p.yaw+=h*p.spin*.44;p.roll+=h*p.spin;
   if(hit&&p.vy===0&&hypot(p.vx,p.vz)<.09){p.active=false;p.roll=0}
 }
}

export function forestFloor(view,game,{scatter}){
 const geo=vox(new T.Group(),'leaf').b(-3,0,-1,3,1,1,'ffffff').b(-2,0,-2,2,1,2,'ffffff')
   .b(-1,0,-1,1,1,0,'f1dfc8').b(3,0,-1,4,1,0,'d6b897').build().geometry;
 geo.translate(0,-.5,0);
 const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true}),160);
 mesh.name='숲길 낙엽';mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 view.scene.add(mesh);view.skipReflection.push(mesh);
 const pose=new T.Object3D(),color=new T.Color(),trees=[],patches=new Map();
 let last=-1,px,pz,cx,cz,nextWind=0,nextSound=0;
 return (w,darkness)=>{
   const {x,z,time:t}=game.s,dx=x-px,dz=z-pz,step=hypot(dx,dz);
   const reset=last<0||t<last||step>8;
   const dt=reset?0:min(.2,t-last),walking=dt>0&&step>.12*dt&&step<7*dt;
   if(reset){patches.clear();nextWind=t+1.8;nextSound=t}
   if(reset||hypot(x-cx,z-cz)>1.2){
     cx=x;cz=z;treesNear(x,z,13,trees);
     for(const tree of patches.keys())if(tree.hidden||hypot(tree.x-x,tree.z-z)>15)patches.delete(tree);
     for(const tree of trees)if(!tree.frost&&tree.wood!==2&&tree.type!==3&&!patches.has(tree))
       patches.set(tree,pocket(tree,view))
   }
   px=x;pz=z;last=t;
   const dry=1-.68*smooth(.1,.85,w.wet+w.rain),wind=w.wind*dry;
   const fx=walking?x+.79*dx/step:x,fz=walking?z+.79*dz/step:z;
   let sound=0,sx,sz;
   mesh.count=0;
   for(const [tree,leaves] of patches){
     if(tree.hidden)continue;
     for(const p of leaves){
       const d=hypot(x-p.x,z-p.z);
       if(!p.active&&d>7.6)continue;
       if(!p.active&&dt>0&&p.ready<=t){
         let k=0,a=0;
         if(walking&&hypot(p.x-fx,p.z-fz)<.69){
           a=atan2(dz,dx);k=min(1,.38+.116*step/dt)*dry
         }else{
           for(const b of view.uniforms.passers.value)if(b.w>.12&&hypot(p.x-b.x,p.z-b.y)<.36+b.w){
             a=atan2(p.z-b.y,p.x-b.x);k=min(.87,.41+.49*b.w)*dry;break
           }
         }
         if(!k&&wind>.29&&t>=nextWind&&d>1.4&&d<5.9){
           const phase=p.x*.63+p.z*.21-t*1.33-w.cloud*.94;
           if(sin(phase+.84*sin(p.z*.51-t*.37))>.94){
             a=.31;k=.32+.41*wind;nextWind=t+4.2+4*p.seed
           }
         }
         if(k){
           toss(p,a,k,t);
           if(k>sound){sound=k;sx=p.x;sz=p.z}
         }
       }
       if(p.active)roll(p,dt,wind);
       if(d>7.6||mesh.count>=mesh.instanceMatrix.count)continue;
       const size=p.scale*smooth(7.6,5.45,d),tilt=p.active?smooth(0,.084,p.y-ground(p.x,p.z)):0;
       pose.position.set(p.x,p.y,p.z);
       pose.rotation.set(1.39*sin(p.roll)*tilt,p.yaw,.59*sin(.74*p.roll)*tilt,'YXZ');
       pose.scale.set(size,.46*size,size);pose.updateMatrix();
       mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,color.setHex(p.color))
     }
   }
   if(sound&&t>=nextSound){scatter(sx,sz,sound);nextSound=t+.28}
   mesh.visible=mesh.count>0;
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
}
