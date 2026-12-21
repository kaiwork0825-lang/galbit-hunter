import {sin,cos,smooth,max,blocked,clamp} from './land.mjs';
import {bed} from './earth-signs.mjs';

// The leaves are disturbed just once, in the direction of the noise.
// After the first impact a few dry leaves lift higher and settle slowly.
export function kilnLeaves(ctx,root){
 const leaves=[];
 for(let i=0;i<19;i++){
   const c=ctx.brush(root,'밟힌 낙엽이 튀어 오른 자리');
   const ink=[0xc33a17,0xfab22d,0xad3113,0xffcc51,0xe34618][i%5];
   c.box(0,0,0,.092,.012,.061,ink);
   c.box(.003,.003,-.021,.049,.013,.079,ink);
   c.box(0,.008,.018,.007,.006,.097,0x6a321e);
   const mesh=c.finish();
   mesh.visible=false;
   leaves.push({mesh,i})
 }
 let source;
 return cue=>{
   const from=cue?.origin;
   if(!source&&!from)return;
   const fresh=source!==from;
   source=from;
   for(const l of leaves){
     const {mesh,i}=l;
     mesh.visible=false;
     if(!from)continue;
     if(fresh){
       const {x,z,dx,dz}=from;
       const side=.623*cos(i*2.146),along=i<8?1.504+.211*i:2.441+.231*(i-8);
       l.x=x+dx*along+side*dz;l.z=z+dz*along-side*dx;
       l.valid=bed(l.x,l.z)>.017&&!blocked(l.x,l.z,.08);
       l.lift=i<8?.191+.167*absSin(i*2.47):.561+.478*absSin(i*3.783);
       l.span=i<8?.605+.329*absSin(i):1.596+.796*absSin(i*1.76);
       l.delay=i*.064+.097*sin(i*2.72)
     }
     const t=cue.age-l.delay;
     if(!l.valid||t<=0||t>=5.66)continue;
     mesh.visible=true;
     const k=clamp(t/l.span),f=1-(1-k)**1.63;
     const lift=4*k*(1-k);
     const along=.324*f,lateral=.143*lift*sin(i+f*7.4);
     const u=l.x+along*from.dx+lateral*from.dz,v=l.z+along*from.dz-lateral*from.dx;
     mesh.position.set(u,.016+max(.02,bed(u,v))+l.lift*lift,v);
     mesh.rotation.set((1.038+.73*sin(8*k+i))*lift,i+f*5.242,-.881*lift);
     mesh.scale.setScalar((1.12+.298*cos(i*2.411))*smooth(0,.054,t)*(1-smooth(3.19,5.66,t)))
   }
 }
}
const absSin=u=>Math.abs(sin(u));
