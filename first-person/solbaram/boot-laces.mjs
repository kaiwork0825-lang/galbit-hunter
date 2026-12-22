import {group,V,T,vox} from '../../art/hunter/voxel.mjs';
import {reach} from '../../art/hunter/model.mjs';
import {adjustUpper,hand} from '../../art/hunter/motion.mjs';
import {guide} from '../resident-poses.mjs';
import {sin,cos,smooth,PI,max,clamp,mix,damp,height,atan2,hypot} from '../land.mjs';

// In boot coordinates. Both loops start at the same knot, even while
// he is walking. Leave the short brass ends free to swing after the pull.
function bootLaces(shoe){
 const laces=group(shoe,'여덟 번째 매듭',0,1.765,4.179);
 const eyelets=vox(laces,'가죽과 황동 고리',0,0,0,.195);
 eyelets.b(-11,-4,-3,11,3,1,'66392e',1);
 for(const sign of [-1,1]){
   const x=sign*9;
   for(let i=0;i<3;i++){
     const y=2-i*3,z=1+i*3;
     eyelets.b(x-1,y-2,z-1,x+2,y+1,z+1,'fba93d').at(x,y-1,z,'4c3025');
     if(i===2)continue;
     for(let j=0;j<18;j++)eyelets.b(sign*(9-j),y-1-Math.floor(j/6),z+Math.floor(j/6)+1,
       sign*(9-j)+1,y+1-Math.floor(j/6),z+Math.floor(j/6)+3,sign>0?'ffce67':'d4882d')
   }
 }
 eyelets.b(-2,-1,0,3,3,4,'874422').b(-2,1,0,3,4,4,'ffe493',1).build();
 const rope=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.86}),154);
 rope.instanceMatrix.setUsage(T.DynamicDrawUsage);
 rope.name='풀었다 다시 묶은 끈';
 rope.frustumCulled=false;laces.add(rope);
 const mat=new T.Matrix4(),tone=new T.Color();
 let cursor=0;
 const ends=[V(),V()];
 function node(x,y,z,tint,wide=.321){
   mat.makeScale(wide,wide,wide).setPosition(x,y,z);
   rope.setMatrixAt(cursor,mat);rope.setColorAt(cursor++,tone.setHex(tint))
 }
 function draw(t,u,step){
   cursor=0;
   for(let i=0;i<2;i++){
     const s=i?1:-1;
     const lead=i?.24:0;
     const pull=smooth(1.029+lead,1.848+lead,u)*smooth(2.972+lead,2.149+lead,u)*(i?.692:1)+
       smooth(3.037+lead,3.513+lead,u)*smooth(4.449,3.839+lead,u)*(i?.929:.502);
     const loop=1-smooth(1.019+lead,1.843+lead,u)*smooth(3.931-lead,2.783-lead,u);
     const len=(2.974+.39*i)*loop;
     if(loop>.061)for(let j=0;j<39;j++){
       const f=j/38,round=sin(f*PI);
       node(s*(.05+len*round),.346+(.826*round+.511*sin(f*PI*2))*loop,
         .526+(.137*sin(f*PI*2)+round*.574)*loop,j>19?0xb85b23:0xffda81)
     }
     const tip=ends[i];
     const drift=.32*step*sin(t*13.675+2*i);
     tip.set(s*(3.58+.102*i+2.349*pull),-.287+(i?2.342:2.914)*pull+drift,1.82-.461*pull-.58*s*(1-loop));
     for(let j=0;j<32;j++){
       const f=j/31;
       node(f*tip.x,.161*(1-f)+f*tip.y+sin(f*PI)*(.42-.917*pull),
         .69+f*(tip.z-.69),j>27?0xfff2a3:i?0xf7bd62:0xe68e3f,j>27?.39:.317)
     }
   }
   rope.count=cursor;rope.instanceMatrix.needsUpdate=true;rope.instanceColor.needsUpdate=true
 }
 return {laces,ends,draw}
}

// A palm with a free thumb and a bent forefinger. Their pinch point
// sits on the brass tip of the lace. Both wrists turn with the boot.
function leather(h){
 const closed=[];
 for(let i=0;i<2;i++){
   const palm=h.palms[i],s=i?1:-1;
   const old=palm.getObjectByName('Half glove');
   const detail=group(palm,'장갑을 낀 손');
   detail.scale.x=s;
   const b=vox(detail,'사슴 가죽과 네 손가락',0,0,0,.237);
   b.b(-6,-4,-10,7,4,3,'522729',2).b(-6,-3,-8,7,5,3,'80402b',2);
   b.b(-5,0,-6,6,6,3,'a95836',1).b(-6,3,-9,7,6,-6,'e69753',1);
   b.b(-5,4,-8,6,6,-7,'ffe3a2');
   for(let k=0;k<4;k++)b.b(-4+3*k,4,-6,-3+3*k,6,-5,'a35937');
   // Three curled fingers, separate knuckles and a free index pad.
   for(let n=0;n<3;n++){
     const x=-2+3*n,z=7-n;
     b.b(x,-3,0,x+3,4,z,'582621',1)
      .b(x,-2,2,x+3,4,z,'9d4b2c').b(x,-4,5-n,x+3,2,z+2,'dc7845',1)
      .b(x,-3,z,x+3,2,z+2,'f4a459',1).b(x+1,4,2,x+3,5,5,'c56839')
   }
   b.b(-6,-3,-1,-2,4,6,'763224',1).b(-6,-2,2,-2,4,6,'c86438',1)
    .b(-6,-4,5,-2,2,9,'f6a658',1).b(-7,-6,7,-3,-2,11,'c1603d',1)
    .b(-10,-6,7,-6,-3,11,'f8a75d',1).b(-10,-4,8,-6,-3,10,'ffd283')
    .b(-9,0,-3,-4,5,3,'723026',1).b(-10,1,-1,-6,5,4,'a74f33',1)
    .b(-11,0,3,-6,4,7,'ea8d4e',1).b(-10,-2,6,-6,3,11,'faaf66',1)
    .b(-10,2,7,-7,3,10,'ffd899').build();
   const pinch=V(-8*s,-2.51,8.73).multiplyScalar(.237);
   closed.push({old,detail,pinch,grip:new T.Quaternion(),offset:V()})
 }
 return closed
}

// Check the sole, including the rolling toe on the rear foot. The ankle
// marker alone can clear the needles while the boot is still in the slope.
export function plant(h,rise,low,rest){
 const k=rise*(1-low);
 for(const b of h.legs){
   const {shoe,thigh,shin,s}=b;
   if(rest)shoe.position.y+=1.06*rest+(s>0?1.13:.451)*sin(rest*PI);
   shoe.updateWorldMatrix(true,false);
   let up=0;
   const p=V();
   for(const z of [-3.94,.13,6.954])for(const x of [-2.96,0,2.96]){
     p.set(x,-3,z).applyMatrix4(shoe.matrixWorld);
     up=max(up,height(p.x,p.z)-p.y)
   }
   if(up<.0002&&!rest)continue;
   shoe.position.y+=up/h.rig.scale.y;
   reach(thigh,shin,p.set(s*4.38,14.35,.35*s),shoe.position,
     V(s*.16,low*(s<0?-1.96:.74),1),6.15+k*.53,5.55+k*.47,6.1,5.35)
 }
}

export function walkBeside(c,v,root,plan){
 const person=guide(c,v),rig=person.rig;
 root.add(rig);
 const b={stride:0,call:false},at=V(),pt=V(),palm=V();
 let cord,smile,fy,last=0,hands;
 const now={},ptAngle=new T.Euler(),inverse=new T.Quaternion();
 b.fit=(h,rise)=>{
   const {t,u,nod,low,turn,step,pull,loop,roll,glance,stoop,stir,take,look,laugh}=now;
   if(!cord){
     cord=bootLaces(h.legs[1].shoe);hands=leather(h);
     smile=group(h.head,'입가에 번진 웃음',0,.436,9.056);
     vox(smile,'입꼬리',0,0,0,.265).b(-7,-3,-1,7,2,1,'531c16',1).b(-5,0,0,6,2,1,'ffebb9')
       .b(-4,-3,0,5,-1,1,'b75538').b(-9,1,0,-6,3,1,'ffbe71').b(6,1,0,9,3,1,'ffbe71').build()
   }
   const rest=now.rest;
   if(rest)h.pelvis.position.y-=1.06*rest;
   plant(h,rise,low,rest);
   cord.draw(t,u,step);
   if(__DEBUG__)now.ends=cord.ends;
   smile.visible=laugh>.11;
   smile.scale.set(.65+.38*laugh,.35+.474*laugh+.092*sin(t*14.3),1);
   if(low>.0001){
     const a=low*low*(3-2*low);
     const bow=stoop*a;
     const lift=glance*a;
     const lean=.023+.281*a+.342*bow-.139*lift+.033*nod;
     adjustUpper(h,lean-.085*rest,.269*bow-.137*lift+.042*roll+.839*rest,
       -.071*bow+.027*rest,.012+.072*bow-.24*lift);
     if(rest){
       rig.updateMatrixWorld(true);
       // The leading knee goes first, then the elbows settle on it.
       for(const i of [0,1]){
          h.palms[i].getWorldPosition(at);rig.worldToLocal(at);
          pt.set(i?11.17:4.684,i?10.013:9.48,i?4.37:9.36);
          hand(h,i,at.lerp(pt,rest))
       }
     }
   }
   h.head.rotation.y+=-.481*turn+.183*stoop+.032*sin(t*1.3);
   h.head.rotation.x+=.349*stoop+.057*nod+.036*stir;
   if(rest){
      h.head.rotation.y+=.745*rest;h.head.rotation.x-=.396*rest
   }
   const meet=smooth(2.059,2.909,t)*smooth(3.846,3.161,t)+look;
   if(meet){
     h.torso.updateWorldMatrix(true,false);
     h.torso.worldToLocal(pt.copy(v.eye.position)).sub(h.head.position);
     h.head.rotation.y=mix(h.head.rotation.y,clamp(atan2(pt.x,pt.z),-.761,.761)+.021*roll,meet);
     h.head.rotation.x=mix(h.head.rotation.x,clamp(atan2(-pt.y,hypot(pt.x,pt.z)),-.646,.637)+.073*nod,meet)
   }
   h.head.rotation.z+=-.087*glance+.039*roll;
   for(const [i,strip]of h.scarf.entries()){
     for(let j=0;j<strip.length;j++)strip[j].rotation.z+=sin(t*3.453-j*.54+i*.28)*.054
   }
   for(const {old,detail} of hands){old.visible=take<.001;detail.visible=!old.visible}
   if(!take)return;
   // Convert the two tips to the hunter's frame and solve both sleeves
   // against those positions after adjusting knee height on uneven ground.
   rig.updateMatrixWorld(true);
   for(const i of [0,1]){
     const s=i?1:-1;
     at.copy(cord.ends[i]);cord.laces.localToWorld(at);rig.worldToLocal(at);
     const p=h.palms[i];
     palm.setFromMatrixPosition(p.matrixWorld);rig.worldToLocal(palm);
     const {pinch,grip,offset}=hands[i];
     grip.setFromEuler(ptAngle.set(.243+.258*pull+.045*roll,-s*(.471-.219*pull),s*(.345+.053*stir),'YXZ'));
     pt.copy(at).sub(offset.copy(pinch).applyQuaternion(grip));
     palm.lerp(pt,take);
     hand(h,i,palm);
     grip.premultiply(inverse.copy(h.torso.quaternion).invert());
     p.quaternion.slerp(grip,take)
   }
 };
 function move(t,u,said){
   const dt=max(0,t-last);last=t;
   const stroll=clamp(t/2.562);
   const stride=stroll*(1.544-.544*stroll);
   const turn=smooth(1.297,2.262,t)*smooth(3.73,3.01,t);
   const walk=said==='knot',stay=said==='hurt';
   const returnToTrail=walk?smooth(6.766,8.298,u):0;
   const forward=walk?clamp((u-7.836)/3.624):0;
   const resumed=walk?smooth(7.693,8.136,u):0;
   const step=1-smooth(1.658,2.623,t)+resumed;
   const pivot=smooth(2.067,3.472,t);
   const low=smooth(3.207,4.624,t)*(stay?1:smooth(7.353,6.207,u));
   const glance=smooth(4.467,5.358,u)*(stay?1:smooth(6.732,5.624,u));
   const stoop=smooth(3.639,4.868,t)*smooth(5.146,4.196,u)*(1-.808*glance);
   const take=smooth(4.254,4.977,t)*smooth(5.31,4.289,u);
   const pull=smooth(1.233,1.919,u)*smooth(2.83,2.067,u)+smooth(3.116,3.741,u)*smooth(4.455,3.817,u)*.656;
   const loop=1-smooth(1.201,1.85,u)*smooth(3.86,2.813,u);
   const laugh=smooth(4.864,5.33,u)*smooth(7.57,6.759,u);
   const roll=sin(t*4.29),stir=sin(t*8.76)*stoop,look=smooth(4.449,5.176,u)*smooth(8.108,6.672,u);
   const syllable=sin(t*12.57);
   const nod=syllable*.47*(smooth(2.356,2.68,t)*smooth(3.626,3.213,t)+smooth(2.048,2.55,u)*smooth(4.21,3.749,u))+sin(t*14.911)*laugh;
   const rest=stay?smooth(6.852,8.829,u):0;
   Object.assign(now,{t,u,turn,low,step,pivot,pull,loop,glance,stoop,roll,stir,take,look,nod,laugh,said,rest});
   const x=mix(-2.985,.181,stride)+.114*pivot+2.486*forward,z=-.364+.169*stride+.28*forward;
   const ground=plan.floor(x,z);
   fy=damp(fy??ground,ground,18,dt);
   rig.position.set(plan.X(x,z),fy,plan.Z(x,z));
   b.x=rig.position.x*8;b.y=rig.position.z*8;
   b.speed=step*(1.65-.812*resumed);b.stride=.135+stride*5*PI+4.487*PI*forward;
   b.moving=step>.112;b.kneel=low;
   const direction=plan.bearing+PI*.5-2.486*pivot-.191*turn+.092*look+2.486*returnToTrail+.721*rest;
   person.animate(t,dt,direction,b);
   rig.updateMatrixWorld(true);
   return {x,z,fy,cord,h:rig}
 }
 return {rig,move,now}
}
