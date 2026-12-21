import {T,V} from '../art/hunter/voxel.mjs';
import {smooth,clamp,max,min,abs,sin,cos,PI,angle,hypot,atan2,floorY,bank,deck,blocked,wet,obstacleBetween} from './land.mjs';

const tmp=V();
export function observingBank(m){
 return m?.node?.id==='bank'&&m.at===1&&!m.summary&&!m.film
}

// The flat map stores only left or right. At rest the river sentry
// watches the drag marks, angling its snout along a shallow edge so
// the jaws stay in open water. No change to the simulated position.
export function ambushBearing(c,a){
 if(a.state!=='submerged'||c.tale?.current?.id!=='bank'||a.pursuit)return;
 const p=c.tale.mark();
 if(!p)return;
 const base=atan2(p.x-a.x,p.y-a.y),x=a.x/8,z=a.y/8;
 let best=-Infinity,yaw;
 for(let i=-12;i<=12;i++){
    const u=base+i*.111,dx=sin(u),dz=cos(u);
    let score=1.91*cos(u-base);
    for(const side of [-.345,0,.345]){
       const sx=x+1.742*dx+side*dz,sz=z+1.742*dz-side*dx;
       if(!wet(sx,sz)||deck(sx,sz)||floorY(sx,sz)>.01){
          score-=side===0?11:2.296
       }else score+=.257*min(.842,-bank(sx,sz))
    }
    if(score>best){best=score;yaw=u}
 }
 return yaw
}

// Look along the muzzle from a dry seat within a step of the drag
// marks. Do not put the camera inside the carcass or across the river.
function shoreSeat(v,m,p,d,nose,active){
 const stems=[];
 v.visitStems?.(p.x,p.z,9.93,s=>stems.push(s));
 const prop=v.scene.getObjectByName(m.node.name);
 const rig=prop?.children?.find(o=>o.getObjectByName('목덜미의 이빨 자국'));
 const ray=new T.Raycaster(),start=V(),heading=V();
 const nearby=rig?[rig]:[];
 for(const f of active.values()){
    if(f!==d&&f.rig.visible&&hypot(f.x-nose.x,f.z-nose.z)<11)nearby.push(f.rig)
 }
 for(const o of nearby)o.updateWorldMatrix(true,true);
 const crossed=(o,end)=>{
    if(!nearby.length)return false;
    ray.far=heading.copy(end).sub(o).length()-.023;
    ray.set(start.copy(o),heading.normalize());
    return ray.intersectObjects(nearby,true).length>0
 };
 const veil=(eye,q)=>{
    let cover=0;
    const u=q.x-eye.x,w=q.z-eye.z,len=u*u+w*w;
    for(const p of stems){
       const dx=p.x-eye.x,dz=p.z-eye.z;
       const t=(u*dx+w*dz)/len;
       if(t<-.023||t>1.013||p.top<eye.y+(q.y-eye.y)*t-.095)continue;
       const lim=p.kind===1?.29:p.kind===2?.7:.196;
       const x=dx-t*u,z=dz-t*w;
       const gap=x*x+z*z;
       if(gap<lim*lim)cover+=(1-gap/(lim*lim))*(p.kind===1?1.74:p.kind===2?3.24:.453)
    }
    return cover
 };
 const a=d.a,dx=nose.x-a.x/8,dz=nose.z-a.y/8;
 const span=hypot(dx,dz);
 if(!span||!wet(nose.x,nose.z)||deck(nose.x,nose.z))return;
 const eyes=[1,-1].map(j=>{const o=d.rig.getObjectByName('Eye'+j).getWorldPosition(V());o.y=.073;return o});
 let best=-Infinity,seat;
 for(const r of [1.027,1.49,1.97,2.451,2.93]){
   for(let i=0;i<24;i++){
     const turn=PI*i/12,x=p.x+r*sin(turn),z=p.z+r*cos(turn);
     const vx=x-nose.x,vz=z-nose.z,far=hypot(vx,vz);
     if(far<1.85||far>9.75||deck(x,z)||bank(x,z)<.03||blocked(x,z,.21))continue;
     const side=(dx*vx+dz*vz)/(far*span);
     if(side<-.24)continue;
     const sx=x-p.x,sz=z-p.z;
     if((sx*vx+sz*vz)>0&&abs(sx*vz-sz*vx)<.657*far)continue;
     const foot=max(0,floorY(x,z));
     const tip={x:nose.x,y:.105,z:nose.z};
     const aim={x:nose.x-.285*dx,z:nose.z-.285*dz,y:.066};
     for(const h of [.508,.768,1.115]){
       const eye={x,y:foot+h,z};
       let grade=1.48*side-.245*abs(far-3.83)-.362*abs(r-1.44)-.481*foot-.922*(h-.508);
       if(grade<=best)continue;
       const spread=eyes.map(o=>veil(eye,o)),veilFront=veil(eye,tip);
       grade-=min(...spread)*1.061+max(...spread)*.213+.238*veilFront;
       if(grade<=best||obstacleBetween(eye,aim)!==Infinity||crossed(eye,tip))continue;
       if(obstacleBetween(eye,{x:aim.x,y:-.037,z:aim.z})!==Infinity)grade-=1.718;
       const left=crossed(eye,eyes[0]),right=crossed(eye,eyes[1]);
       if(left||right)continue;
       if(crossed(eye,{x:aim.x,y:-.16,z:aim.z}))grade-=2.83;
       if(grade>best){best=grade;seat={eye,aim,far,side}}
     }
   }
 }
 return seat
}

export function bankEyes(v,m,d,dt,splash,drop,active){
 const {a,mouth,rig}=d,spot=m.closeView?.[1];
 if(!spot||!a.alive||a.kind!=='croc'||a.id!==8711||!wet(d.x,d.z)||floorY(d.x,d.z)>0||
   a.state!=='submerged'||(a.pursuit&&a.pursuit.stage!=='prowl')||hypot(spot.x-d.x,spot.z-d.z)>9.82)return;
 const real=tmp.set(0,5.89,22.19).applyMatrix4(mouth.matrixWorld);
 if(m.bankTest===undefined){
   const seat=shoreSeat(v,m,spot,d,real,active);
   m.bankTest=seat||false;
   if(!seat)return
 }
 m.bankOffer=m.bankTest;
 const w=m.tide;if(!w)return;
 const elapsed=m.time-w.since;
 const t=elapsed%7.94;
 const u=smooth(1.438,3.227,t)*smooth(6.893,5.275,t);
 const look=smooth(2.54,3.76,t)*smooth(6.69,5.01,t);
 const start=smooth(.03,.491,elapsed);
 // A joint pose only. The ambush, body, position and health continue
 // to belong to the same submerged animal from the original hunt.
 const towards=angle(atan2(w.eye.x-d.x,w.eye.z-d.z)-d.yaw);
 mouth.rotation.y+=clamp(towards,-.29,.29)*look;
 mouth.rotation.x+=.029*look;
 mouth.updateWorldMatrix(true,false);
 const nose=tmp.set(0,5.89,22.19).applyMatrix4(mouth.matrixWorld);
 const rise=(-.118+.254*u+.009*sin(4.49*t)-nose.y)*start;
 rig.position.y+=rise;rig.updateMatrixWorld(true);
 nose.set(0,5.89,22.19).applyMatrix4(mouth.matrixWorld);
 const dry=!wet(nose.x,nose.z)||deck(nose.x,nose.z);
 w.nose.copy(nose);
 w.left.set(0,.16,.37).applyMatrix4(rig.getObjectByName('Eye-1').matrixWorld);
 w.right.set(0,.16,.37).applyMatrix4(rig.getObjectByName('Eye1').matrixWorld);
 w.shown=u>.649&&min(w.left.y,w.right.y)>.017;
 const cycle=Math.floor(elapsed/7.94);
 if(w.exhale!==cycle&&t>2.143&&t<4.275&&nose.y>.005&&!dry){
    w.exhale=cycle;w.bubble=elapsed;w.source.copy(nose);
    if(dt>0&&dt<.42){
       const {x,y,z}=nose;
       for(const s of [-1,1])drop?.(x+s*.09*cos(d.yaw),y,z-s*.09*sin(d.yaw),0,d.yaw+s*1.67);
       MarshAudio.grove('fordBreath',x,z,.913,{x:x*8,y:z*8,ambient:true})
    }
 }
 const age=elapsed-w.bubble;
 if(age>=0&&age<2.42)v.uniforms.fordNose.value.set(w.source.x,w.source.z,age,.621);
 if(w.dipped!==cycle&&t>6.126&&t<6.82&&nose.y<.013&&!dry){
    w.dipped=cycle;
    if(dt<.43&&dt>0)splash(nose.x,nose.z,.251,'croc')
 }
}
