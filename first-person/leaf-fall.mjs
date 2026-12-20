import {T,vox} from '../art/hunter/voxel.mjs';
import {cos,deck,floorY,height,hypot,max,min,rng,sin,smooth,tau,treesNear,wet} from './land.mjs';

// Released at the outer edge of a particular branch. The same orientation,
// collision and colour survive the change from falling to floating.
export function mapleFall(view,game){
 const geo=vox(new T.Group(),'maple').b(-3,0,-2,3,1,2,'ffffff')
   .b(-1,0,-4,1,1,-2,'fff2de').b(-4,0,-2,-3,1,0,'ffe2c8').b(3,0,-2,4,1,0,'ffe2c8')
   .b(-4,0,1,-3,1,3,'ebcab3').b(3,0,1,4,1,3,'ebcab3').b(-.48,0,2,.48,1,4,'c58866').build().geometry;
 geo.translate(0,-.5,0);
 const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true}),155);
 mesh.name='단풍비';mesh.frustumCulled=false;mesh.receiveShadow=true;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 view.scene.add(mesh);view.skipReflection.push(mesh);
 const bone=new T.Object3D(),color=new T.Color(),pockets=new Map(),trees=[],r=rng(43119);
 let px,pz,last=-1,scan=0,across=0,nextRoll=0,nextSound=0;
 function release(tree,p,n,w,age=0){
   const shoots=tree.shoots;
   if(!shoots?.length)return;
   const branch=Math.floor(r()*shoots.length);
   for(let i=0;i<n;i++){
     if(p.leaves.length>=11)break;
     const a=shoots[(branch+(i%3)*2)%shoots.length];
     const u=r()*tau;
     p.leaves.push({x:a.x+.19*cos(u),y:a.y,z:a.z+.19*sin(u),phase:u,c:a.c,
       size:.013+r()*.009,speed:.61+.58*r(),yaw:r()*tau,age:-.19*i,rest:0,weight:.66+.41*r(),wet:false});
     if(age>0)advect(p.leaves.at(-1),age*r(),w,true)
   }
 }
 function advect(a,dt,w,warm){
   const drift=.23+w.wind*1.39;
   while(dt>0){
     const h=min(dt,warm?.098:.04);dt-=h;a.age+=h;
     if(a.age<=0)continue;
     const theta=a.phase+a.age*(2.77+a.speed);
     if(a.rest>0){
       a.rest+=h;
       if(a.wet){
         const x=a.x+h*(.084*drift+.093+.028*sin(theta)),z=a.z+.037*h*cos(.61*theta);
         if(wet(x,z)&&!deck(x,z)){a.x=x;a.z=z;a.yaw+=h*(.34+.22*cos(theta))}
       }
       continue
     }
     const breeze=.49+.5*sin(a.x*.44+a.z*.22-across);
     const x=a.x+h*(drift*(.49+.57*breeze)+.99*cos(theta)),z=a.z+h*(.26*drift+.89*sin(theta*.66));
     const y=a.y-h*a.speed*(1+.67*sin(theta*1.63))*(1+.54*w.rain),shield=deck(x,z);
     const water=!shield&&wet(x,z),base=water?.028:shield?floorY(x,z)+.021:height(x,z)+.013;
     a.x=x;a.y=max(y,base);a.z=z;
     a.yaw+=h*(.91*a.weight+2.1*sin(.59*theta));
     if(y<=base){
       a.wet=water;a.rest=.001;
       if(water&&!warm&&hypot(a.x-px,a.z-pz)<13){
         const waves=view.uniforms.impulses.value;
         let k=4;
         for(let i=5;i<waves.length;i++)if(waves[i].z<waves[k].z)k=i;
         if(game.s.time-waves[k].z>1.1)waves[k].set(x,z,game.s.time,.073)
       }
     }
   }
 }
 return (t,w)=>{
   const {x,z,aim}=game.s;
   const reset=last<0||t<last||hypot(px-x,pz-z)>8;
   const dt=reset?0:min(.22,t-last);
   if(reset){pockets.clear();scan=0;across=0;nextRoll=t+1.64;nextSound=t}
   px=x;pz=z;last=t;across+=dt*(.96+w.wind);
   mesh.count=0;
   if(t>=scan){
     scan=t+.43;
     for(const tree of pockets.keys())if(tree.hidden||hypot(x-tree.x,z-tree.z)>23)pockets.delete(tree);
     if(x>275&&z< -31&&z> -227){
       treesNear(x,z,20,trees);
       for(const tree of trees){
         if(!tree.shoots?.length||pockets.has(tree))continue;
         const p={next:t+.5+r()*3.9,leaves:[]};
         pockets.set(tree,p);release(tree,p,2,w,6)
       }
     }
   }
   let active=0,wetLeaves=0;
   for(const [tree,p] of pockets){
     const d=hypot(tree.x-x,tree.z-z);
     if(!tree.hidden&&t>=p.next){
       const roll=d<12&&t>=nextRoll&&w.wind>.095;
       const n=roll?4+Math.floor(6*w.wind):r()<.7?1:2;
       release(tree,p,n,w);
       p.next=t+(1.47+2.77*r())/(.72+w.wind);
       if(roll){
         nextRoll=t+3.7+r()*4.1;
         if(t>nextSound){
           MarshAudio.grove('sift',tree.x,tree.z,(.55+.59*w.wind)*(1-.42*w.wet));
           nextSound=t+2
         }
       }
     }
     for(let i=p.leaves.length-1;i>=0;i--){
       const a=p.leaves[i];
       advect(a,dt,w,false);
       const life=a.wet?9:4.48;
       if(a.rest>=life||a.age>24){p.leaves.splice(i,1);continue}
       if(a.age<0||mesh.count>=mesh.instanceMatrix.count)continue;
       const dist=hypot(view.eye.position.x-a.x,view.eye.position.y-a.y,view.eye.position.z-a.z);
       const size=a.size*smooth(.48,1.4+aim,dist)*smooth(19,13,dist)*smooth(0,.31,a.age)*smooth(life,life-2,a.rest);
       if(size<.002)continue;
       if(a.wet)wetLeaves++;
       if(!a.rest)active++;
       const flutter=smooth(.35,0,a.rest),angle=a.phase+a.age*(2.77+a.speed);
       bone.position.set(a.x,a.y,a.z);
       bone.rotation.set(flutter*1.06*sin(angle*1.19),a.yaw,flutter*.65*sin(angle+.31),'YXZ');
       bone.scale.set(size,.36*size,size);bone.updateMatrix();
       mesh.setMatrixAt(mesh.count,bone.matrix);mesh.setColorAt(mesh.count++,color.setHex(a.c))
     }
   }
   mesh.visible=mesh.count>0;mesh.userData.state={active,wetLeaves};
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
}
