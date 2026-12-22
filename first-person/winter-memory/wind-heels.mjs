import {V,group} from '../../art/hunter/voxel.mjs';
import {reach} from '../../art/hunter/model.mjs';
import {Blocks} from '../blocks.mjs';
import {earth} from '../earth-signs.mjs';
import {place,pace,short} from './wind-path.mjs';
import {PI,abs,sin,cos,clamp,min,max,mix,floor,round,smooth,height} from '../land.mjs';

const sign=j=>j%2?1:-1;
export const metres=j=>j*(j>0?short:pace);
function sole(plan,j){
 const s=sign(j);
 const p=place(plan,metres(j),-s*.164);
 const yaw=plan.turn-s*.101;
 const x=sin(yaw),z=-cos(yaw);
 // The boot bottom runs from four cells behind the ankle to seven
 // cells in front. Reject snow under the upper surface of a stair.
 let top=p.y;
 for(const u of [-.123,0,.115,.235])for(const w of [-.141,.141]){
    top=max(top,height(p.x+x*u-z*w,p.z+z*u+x*w))
 }
 return {...p,y:top+.004,yaw,x0:x,z0:z}
}
function stamp(b,p,worn,repaired){
 const {x,z,x0:dx,z0:dz}=p;
 const block=(u,w,d,ink,h=.01)=>{
   const px=x+dx*u-dz*w,pz=z+dz*u+dx*w;
   earth(b,px,pz,d,d,ink,h)
 };
 // Broken blocks on the heel, two cuts across the ball, blown snow
 // along the outside. Each dot sits on its own actual terrace.
 for(let row=0;row<12;row++){
   const edge=row===11?2:row>5&&row<10?4:3;
   for(let col=-edge;col<=edge;col++){
     const rim=abs(col)===edge||row===11||row===0;
     const tread=row===4||row===7||row===9||row===1&&abs(col)<2;
     const side=worn?0x8299b5:0x94adbf;
     const cut=worn?0x55718d:0x6e879f;
     const ink=rim?0xcbdde7:tread?cut:side;
     block((row-4)*.035,col*.032,.047,ink,(rim?.011:tread?.017:.013)+(worn?.013:0))
   }
   if(!worn&&row%2===0){
     block((row-3.7)*.034,(row%4?1:-1)*(edge+.7)*.032,.041,0xf9feff,.014)
   }
 }
 if(repaired)for(let i=0;i<3;i++){
   const u=-.119+i*.031,w=.035+i*.028;
   block(u+.012,w+.007,.034,0xbdcedf,.033);
   block(u,w,.029,0x304c65,.038)
 }
}
export function presses(root,v,plan){
 const marks=[];
 for(let j=-12;j<=13;j++){
   const p=sole(plan,j),pads=[];
   for(const worn of [false,true]){
      const repaired=worn&&j%2===0;
      const ink=group(root,(repaired?'세 땀을 기운 장화 ':worn?'도윤의 왼발 ':'내가 디딘 자리 ')+j);
      const b=new Blocks(ink,v.material,'파인 눈',0);
      stamp(b,p,worn,repaired);
      for(const mesh of b.flush()){mesh.castShadow=false;mesh.receiveShadow=true}
      ink.visible=false;pads.push(ink)
   }
   marks[j+12]={p,pads,seen:-1,j}
 }
 function plant(j,friend,quiet=false){
   const mark=marks[j+12],k=friend?1:0;
   if(!mark)return;
   const packed=mark.seen>=0;
   if(mark.seen<k){
      mark.seen=k;
      mark.pads[1-k].visible=false;
      mark.pads[k].visible=true
   }
   if(!quiet){
      const {x,z}=mark.p;
      MarshAudio.companion('snow',x,z,friend?1.43:1.69,packed)
   }
   return {p:mark.p,packed}
 }
 for(let j=-11;j<=-6;j++)plant(j,j<=-10,true);
 const get=j=>marks[j+12].p;
 // Every stance has the same target as the mark, even after a stop.
 // Swing time uses the phase of the moving body, so half a step
 // cannot trigger a second grind of the snow.
 const hip=V(),pole=V();
 function fit(h,j,power,rise){
   const {rig,pelvis}=h;
   const yaw=rig.rotation.y,dx=sin(yaw),dz=cos(yaw);
   const err=[];
   for(const {s,shoe,thigh,shin} of h.legs){
     const n=2*floor((j+(s===1?0:-1)+.5)*.5)+(s===1?0:1);
     const from=get(n-1),to=get(n+1),u=clamp(j-n+.5),f=smooth(0,1,u);
     const lift=sin(PI*u)*power;
     const x=mix(from.x,to.x,f),z=mix(from.z,to.z,f);
     const y=max(mix(from.y,to.y,f),height(x,z)+.004)+.158*lift;
     const A=x-rig.position.x,B=z-rig.position.z;
     shoe.position.set((A*dz-B*dx)/rig.scale.x-pelvis.position.x,
        3+(y-rig.position.y)/rig.scale.y-pelvis.position.y,
        (A*dx+B*dz)/rig.scale.z-pelvis.position.z);
     shoe.rotation.set((.316-.42*u)*lift,.101*s,0,'YXZ');
     reach(thigh,shin,hip.set(s*4.38,14.35,.35*s),shoe.position,
       pole.set(s*.141,0,1),6.15+rise*.53,5.55+rise*.47,6.1,5.35);
     if(__DEBUG__&&u===1)err.push({shoe,to})
   }
   return err
 }
 return {marks,plant,fit}
}
