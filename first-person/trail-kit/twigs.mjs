import {T,group} from '../../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint} from '../blocks.mjs';
import {sin,cos,abs,floor,hash,limit,wet,deck,bank,blocked,protectedSite,height,
        hypot,track,treesNear,smooth,angle,atan2} from '../land.mjs';

const grid=7.5;
const dark=[0x72402a,0x653623,0x805033],tan=[0xc6894c,0xb6733d,0xc59156];

// Forked sticks of a consistent length, with an exposed ochre sapwood tip.
// Each source mesh is shared by the nearby floor scatter.
function stick(material,n){
 const b=new Blocks(new T.Group(),material,'부러진 잔가지',0);
 function segment(x,y,z,length,width,yaw,cut=false){
   b.local(x,y,z,yaw);
   const r=width*.5;
   b.brick(0,0,0,length,width,width,dark[n],WOOD,true);
   b.brick(0,width*.72,.004,length-.012,width*.329,width*.73,tan[n],WOOD);
   if(cut){
     b.brick(length*.5,.006,0,.013,width*.874,width*.83,0xffce7a,WOOD);
     b.brick(length*.5+.008,.017,0,.011,width*.48,width*.51,0xa86a3e,WOOD)
   }
   b.brick(-length*.17,width*.97,-.001,.021,.004,r,tint(dark[n],1.2),WOOD)
 }
 segment(-.171,0,0,.456,.073,.04*n-.047);
 segment(.213,.009,.005,.419,.059,.081*(n-1),true);
 segment(.073,.007,-.123,.354,.044,.91,true);
 segment(.259,.011,-.276,.201,.035,.411,true);
 segment(-.223,.014,.074,.169,.041,-1.07,true);
 segment(-.116,.025,-.026,.225,.034,.17);
 if(n===2)segment(.255,.014,.081,.252,.038,-.74,true);
 const geo=b.flush()[0].geometry;
 return geo
}
function available(x,z){
 return x>limit.west+.5&&x<limit.east-.5&&z>limit.north+.5&&z<limit.south-.5&&
   bank(x,z)>.56&&!deck(x,z)&&!wet(x,z)&&!protectedSite(x,z)&&!blocked(x,z,.47)
}
const neighbours=[];
function choose(i,j,seed){
 const id=(i+1024)*2048+j+1024;
 let best=0,p=null;
 for(let n=0;n<6;n++){
   const k=id+15401*n;
   const x=(i+.079+.842*hash(k,seed+178))*grid,z=(j+.079+.842*hash(k,seed+119))*grid;
   if(!available(x,z))continue;
   const b=height(x,z),q=hash(k,seed-241),yaw=q*6.283,dx=cos(yaw)*.368,dz=-sin(yaw)*.368;
   if(height(x+dx,z+dz)!==b||height(x-dx,z-dz)!==b)continue;
   const edge=abs(track(x,z)-1.31);
   treesNear(x,z,3.7,neighbours);
   const score=1+.34*q+(neighbours.length?.76:0)+2*smooth(2.05,.12,edge);
   if(score>best){
     best=score;p={id,x,z,y:b+.007,yaw,n:floor(hash(k,7)*3)}
   }
 }
 return p
}

export function twigs(view,c,s,game){
 const layer=group(view.scene,'숲길에 떨어진 가지');
 const forms=[0,1,2].map(n=>stick(view.material,n));
 const glint=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffde85}),72);
 glint.name='햇살을 받는 나무껍질';glint.frustumCulled=false;
 glint.instanceMatrix.setUsage(T.DynamicDrawUsage);
 layer.add(glint);view.skipReflection.push(glint);
 const obj=new T.Object3D(),list=[],pool=[],seen=new Set();
 let owner=null,seed,zoneMask,originX,originZ,day,selected;
 function refresh(force=false){
   if(c.tutorial||!c.frontier?.kit||c.awaitDeparture){layer.visible=false;selected=null;return}
   layer.visible=true;
   const k=c.frontier.kit,d=c.frontier.days;
   const u=floor(c.hero.x/(grid*8)),v=floor(c.hero.y/(grid*8));
   if(k!==owner||day!==d||seed!==c.runSeed){
     if(k.day!==d){k.picked=[];k.day=d}
     seen.clear();for(const id of k.picked)seen.add(id);
     owner=k;day=d;seed=c.runSeed;force=true
   }
   if(!force&&originX===u&&originZ===v&&zoneMask===c.frontier.permit)return;
   originX=u;originZ=v;zoneMask=c.frontier.permit;list.length=0;
   for(let i=u-3;i<=u+3;i++)for(let j=v-3;j<=v+3;j++){
     const id=(i+1024)*2048+j+1024;
     if(seen.has(id))continue;
     const a=choose(i,j,seed+day*51363);
     if(!a||!Districts.allowed(c,a.x*8,a.z*8))continue;
     let m=pool[list.length];
     if(!m){
       m=new T.Mesh(forms[a.n],view.material);m.name='나뭇가지';
       layer.add(m);pool.push(m)
     }
     m.visible=true;m.geometry=forms[a.n];
     m.position.set(a.x,a.y,a.z);m.rotation.y=a.yaw;
     a.node=m;list.push(a)
   }
   for(let i=list.length;i<pool.length;i++)pool[i].visible=false
 }
 function focus(){
   refresh();
   selected=null;
   if(!layer.visible||c.tracking||c.reading||s.aiming||s.whistling||c.threat?.alive||s.pitch>.21)return;
   let best=3.3;
   for(const a of list){
     const x=a.x-s.x,z=a.z-s.z,r=hypot(x,z);
     if(r>2.54||abs(a.y-s.y)>.84)continue;
     const off=abs(angle(atan2(x,-z)-s.yaw));
     if(r>.57&&off>.92)continue;
     const score=r+off*.53;
     if(score<best&&!protectedSite(a.x,a.z)){best=score;selected=a}
   }
   return selected
 }
 function take(){
   const a=focus();
   if(!a)return;
   const k=c.frontier.kit,bag=c.wallet.trail;
   if(bag.branches>=99999){game.notice('나뭇가지를 더 담을 수 없어요.');return}
   seen.add(a.id);k.picked.push(a.id);
   bag.branches++;game.sound('branchLift');c.meals.persist();
   const recipe=bag.branches===3&&bag.flint?'   ·   배낭에서 야영을 여세요.':'';
   game.notice('나뭇가지 +1   ·   '+bag.branches+'개 보유'+recipe,1.86);
   selected=null;refresh(true)
 }
 function draw(){
   refresh();
   if(!layer.visible)return;
   let n=0;
   for(const a of list){
     const r=hypot(a.x-s.x,a.z-s.z);
     a.node.visible=r<19.3&&!protectedSite(a.x,a.z);
     if(!a.node.visible||r>11.2||c.lens||s.noHud||s.craft||s.placing>.1)continue;
     const pulse=sin(2.18*s.time+7*hash(481,a.id));
     const bright=smooth(.77,1,pulse),w=(a===selected?.65:.09)+bright;
     const k=w*.044*smooth(11.2,6,r);
     if(k<.008||n+2>glint.instanceMatrix.count)continue;
     obj.position.set(a.x-.097*cos(a.yaw),a.y+.127+bright*.052,a.z+.097*sin(a.yaw));
     obj.quaternion.copy(view.eye.quaternion);
     obj.scale.set(k*.38,k*2,k*.27);obj.updateMatrix();glint.setMatrixAt(n++,obj.matrix);
     obj.scale.set(k*1.47,k*.38,k*.27);obj.updateMatrix();glint.setMatrixAt(n++,obj.matrix)
   }
   glint.count=n;glint.visible=n>0;
   if(n)glint.instanceMatrix.needsUpdate=true
 }
 return {list,focus,take,draw}
}
