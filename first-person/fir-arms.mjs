// The bottom two whorls belong to their terrain mesh. Remember ranges
// of vertices, not copies of the trees. Unloaded tiles own no springs.
import {V} from '../art/hunter/voxel.mjs';
import {treesNear,hypot,smooth,max,min} from './land.mjs';
const arms=new WeakMap();

export function bindBranches(mesh,groups){
 if(!groups.length)return;
 const buffer=mesh.geometry.attributes.position;
 for(const g of groups){
    g.buffer=buffer;
    arms.set(g.tree,g)
 }
 mesh.geometry.addEventListener('dispose',()=>{
   for(const g of groups){
     g.buffer=null;
     if(arms.get(g.tree)===g)arms.delete(g.tree)
   }
 })
}

function prepare(g){
 // Compute bounds and retain the rest positions only for touched limbs.
 let i=g.start;
 const data=g.buffer.array;
 for(const b of g.limbs){
   let x=Infinity,X=-Infinity,z=Infinity,Z=-Infinity,y=Infinity;
   b.first=i;
   for(;i<b.end;i+=3){
     x=min(x,data[i]);X=max(X,data[i]);y=min(y,data[i+1]);
     z=min(z,data[i+2]);Z=max(Z,data[i+2])
   }
   Object.assign(b,{x,X,z,Z,y,rise:0,goal:0})
 }
 g.ready=true
}

function move(g,b,h){
 const a=g.buffer,data=a.array;
 if(!b.rest){
    b.rest=data.slice(b.first,b.end);
    if(b.snow)b.origin={...b.snow};
    const dx=g.tree.x-(b.x+b.X)*.5,dz=g.tree.z-(b.z+b.Z)*.5;
    const k=.354/max(1.01,hypot(dx,dz));
    b.dx=dx*k;b.dz=dz*k
 }
 const dx=b.dx*h,dz=b.dz*h;
 for(let i=0,j=b.first;j<b.end;i+=3,j+=3){
   data[j]=b.rest[i]+dx;
   data[j+1]=b.rest[i+1]+h;
   data[j+2]=b.rest[i+2]+dz
 }
 if(b.snow){
    b.snow.x=b.origin.x+dx;b.snow.y=b.origin.y+h;b.snow.z=b.origin.z+dz
 }
 // The camera may face away for the entire encounter. Bound the
 // pending ranges until Three uploads this mesh again.
 if(a.updateRanges.length>=24){
   a.clearUpdateRanges();a.addUpdateRange(0,data.length)
 }else a.addUpdateRange(b.first,b.end-b.first);
 a.needsUpdate=true;b.rise=h;
 if(h===0)b.rest=null
}

export function underFirs(c){
 const moving=new Set(),near=[],chin=V(),nape=V(),nose=V();
 function press(b,p,r,h){
   // A rounded envelope keeps a swaying tip in contact as the head
   // moves sideways. With the tips raised, they draw in toward the trunk.
   const dx=max(0,b.x-p.x,p.x-b.X),dz=max(0,b.z-p.z,p.z-b.Z);
   if(dx>r||dz>r)return;
   const d=hypot(dx,dz),force=smooth(r,r*.693,d);
   if(force>0)b.goal=max(b.goal,min(1.685,p.y+h-b.y)*force)
 }
 function touch(d){
   if(!(d.rig.userData.reared>.009))return;
   const head=d.mouth.matrixWorld,k=d.k;
   chin.set(0,0,0).applyMatrix4(head);
   nose.set(0,-1,10).applyMatrix4(head);
   nape.set(0,3,9).applyMatrix4(d.zones.chest.matrixWorld);
   treesNear(d.x,d.z,4.9,near);
   for(const tree of near){
     const g=arms.get(tree);
     if(!g?.buffer||tree.hidden||hypot(tree.x-d.x,tree.z-d.z)>4.4)continue;
     if(!g.ready)prepare(g);
     for(const b of g.limbs){
        press(b,chin,13.6*k,10.6*k);
        press(b,nose,11.3*k,8.5*k);
        press(b,nape,16*k,10.3*k);
        if(b.goal>0)moving.add(g)
     }
   }
 }
 function finish(dt){
   for(const g of moving){
     if(!g.buffer){moving.delete(g);continue}
     let highest=null,frost=null,height=0,live=false;
     for(const b of g.limbs){
       if(!b.rise&&!b.goal)continue;
       // Press up with the shoulder, return a little more slowly.
       let h=max(b.goal,b.rise+(b.goal-b.rise)*(1-Math.exp(-5.41*dt)));
       if(!b.goal&&(h<.003||dt>.35))h=0;
       if(h!==b.rise)move(g,b,h);
       if(h>height){height=h;highest=b}
       if(b.snow&&h>(frost?.rise||.015))frost=b;
       if(h>0)live=true;
       b.goal=0
     }
     if(height>.171&&!g.shed){
       g.shed=true;
       const t=g.tree;
       if(t.powder?.length)c.looseSnow?.(t,frost?.snow||{x:(highest.x+highest.X)/2,z:(highest.z+highest.Z)/2});
       else MarshAudio.grove('bough',t.x,t.z,.39)
     }
     if(!live){moving.delete(g);g.shed=false}
   }
 }
 return {touch,finish,...(__DEBUG__?{moving,find:t=>arms.get(t)}:{})}
}
