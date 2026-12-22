import {T,group,vox} from '../../art/hunter/voxel.mjs';
import {sin,cos,smooth,hash} from '../land.mjs';

// View-space metres. The edge of the stone and the bent steel share one
// contact point. A short, dry scrape precedes the shower that catches.
export function kindling(root,left,right){
 const kit=group(root,'부싯돌과 부시');
 const stone=group(kit,'부싯돌'),iron=group(kit,'쇠부시');
 const pebble=vox(stone,'깨진 청회색 돌',0,0,0,.0037);
 pebble.b(-5,-3,-3,12,11,3,'25303a',2).b(2,4,-4,17,13,3,'415364',2)
   .b(4,9,-3,18,14,2,'768d95',1).b(7,12,-2,18,15,1,'c2d3ca',1)
   .b(-2,3,1,7,10,4,'537482',2).b(10,3,2,15,9,3,'22303a')
   .b(4,4,2,9,9,4,'426074',1).b(5,9,2,10,11,3,'81a2aa').build();
 const striker=vox(iron,'활 모양 쇠부시',0,0,0,.0035);
 striker.b(-18,6,-3,5,11,2,'303039',1).b(-19,9,-2,5,11,2,'909998')
   .b(-19,10,-2,3,11,2,'f1d8a4').b(-20,-6,-3,-15,9,2,'564e47',1)
   .b(-20,-5,-3,-18,9,1,'b8c0bc').b(-18,-9,-3,2,-4,2,'42383a',1)
   .b(-17,-7,1,2,-5,3,'967349').b(-9,6,1,-3,11,3,'c2803b',1)
   .b(-8,9,2,-4,11,4,'ffc464').build();
 const trail=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),31);
 trail.name='부시에서 튄 불티';trail.frustumCulled=false;kit.add(trail);
 const dummy=new T.Object3D(),col=new T.Color(),p=new T.Vector3(),q=new T.Quaternion(),euler=new T.Euler();
 function place(hand,m,x,y,z,u,v,r,grip=true){
   p.set(x,y,z);q.setFromEuler(euler.set(u,v,r,'YXZ'));
   hand.place(p,q,grip);
   if(m){m.position.copy(p);m.quaternion.copy(q)}
 }
 return a=>{
   kit.visible=!!a;
   if(!a)return;
   const t=a.time;
   stone.visible=iron.visible=t>1.08;trail.visible=false;
   if(t<1.08){
     for(const [j,hand] of [right,left].entries()){
       const b=t-(j?.423:.097),u=smooth(0,.28,b)*smooth(.641,.35,b),side=j?-1:1;
       if(u>.06)place(hand,null,side*(.262-.136*u),-.327+.202*u,-.268-.227*u,.283,-.19*side,.081*side,false)
     }
     return
   }
   const lift=smooth(1.08,1.52,t)*smooth(3.02,2.461,t);
   const flick=d=>smooth(-.146,.012,d)*smooth(.204,.079,d);
   const f=flick(t-1.713)+flick(t-a.strike);
   const hit=t<a.strike-.25?1.713:a.strike;
   const recoil=smooth(-.023,.076,t-hit)*smooth(.255,.113,t-hit);
   const y=-.416+lift*.31;
   place(left,stone,-.184+.119*lift-.005*recoil,y-.013-.005*recoil,-.391,.178,.083,-.063,'edge');
   place(right,iron,.239-.094*lift-.09*f+.027*recoil,y+.073-.059*f-.042*recoil,-.398-.051*recoil,.105+.206*f,-.045,.276-.42*f);
   const dt=t-hit;
   if(dt<0||dt>.47)return;
   trail.count=0;
   for(let j=0;j<(hit===a.strike?31:11);j++){
     const u=dt-hash(j,19)*.041;
     if(u<0||u>.245+.211*hash(j,21))continue;
     const turn=j*2.398,r=(.088+.61*hash(17,j))*u;
     const w=.0021+.0029*hash(j,62);
     dummy.position.set(.003+sin(turn)*r,-.063+cos(turn)*r*.52-1.87*u*u,-.411-u*(.754+2.26*hash(9,j)));
     dummy.rotation.set(.4+u*2,turn+u,.6*sin(j));
     dummy.scale.set(w,w,.019+hash(43,j)*.027);dummy.updateMatrix();
     trail.setMatrixAt(trail.count,dummy.matrix);
     trail.setColorAt(trail.count++,col.setHex(u<.078?0xfff9c5:u<.177?0xffc83a:0xff7414))
   }
   trail.visible=trail.count>0;
   if(trail.visible){trail.instanceMatrix.needsUpdate=true;trail.instanceColor.needsUpdate=true}
 }
}
