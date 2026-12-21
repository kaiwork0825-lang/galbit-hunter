import {group} from '../art/hunter/voxel.mjs';
import {Blocks} from './blocks.mjs';
import {sin,cos,smooth,bank,wet,deck,min,hypot} from './land.mjs';

// Same meanders as the long streaks in ripples.mjs. Near a shoal the
// current bends along the bank. Test the whole track, including a little
// clearance for wakes, once when the bend streams in.
const bend=x=>.29*x-5.8*cos(x*.081+3)-2.35*cos(x*.136+.3);
const open=(x,z)=>bank(x,z)<-.212&&wet(x,z)&&!deck(x,z);
export function channel(at,len,a){
 let best,grade=-1;
 const side=cos(a)<0?-1:1;
 for(const depth of [.49,.86,1.28,1.86,2.49]){
   const [x,z]=at(0,-len-depth),h=bend(x);
   if(!open(x,z))continue;
   for(const edge of [.08,.49,.91]){
     const vx=1-edge+cos(a)*side*edge,vz=-sin(a)*side*edge;
     const path=d=>[x+d*vx,z+(bend(x+d)-h)*(1-edge)+d*vz];
     const follow=s=>{
       let u=.17;
       for(;u<4.96;u+=.164){
         const [X,Z]=path(s*u);
         if(!open(X,Z))break
       }
       return s*(u-.164)
     };
     const lo=follow(-1),hi=follow(1),span=hi-lo;
     const score=min(7.81,span)*.63+min(2.31,hi,-lo)-edge*.7-depth*.73;
     if(span>1.64&&score>grade){
       best={path,lo,hi,span};grade=score
     }
   }
 }
 return best
}

function drifting(root,material,k){
 const node=group(root,k===0?'물 위에 떨어진 들꽃':'흘러가는 꽃잎');
 const b=new Blocks(node,material,'젖은 꽃잎',0);
 const tone=[0xffeddc,0xff9276,0xffd250,0xffbe8a,0xffedde,0xffebc2][k];
 const petal=(x,z,angle,ca,cb)=>{
   b.local(x,.026,z,angle);
   b.brick(0,0,.014,.072,.016,.113,ca,11,false,-1);
   b.brick(0,.009,.059,.05,.022,.06,cb,11,false,-1);
   b.brick(0,.002,-.034,.039,.014,.049,0xfaaa33,11,false,-1)
 };
 if(!k){
   for(let j=0;j<5;j++){
     const a=j*1.2566;
     petal(.05*sin(a),.05*cos(a),a,0xffc379,tone)
   }
   b.reset();b.brick(0,.047,0,.062,.036,.064,0xffb227,11,false,-1)
 }else{
   petal(0,0,.54,tone,k%2?0xffdea8:0xfff3d2);
   if(k%2)petal(.163,.126,-.5,tone,0xffc7ae)
 }
 for(const m of b.flush())m.castShadow=false;
 return node
}
export function petals(b,shore){
 const {a,at,len}=shore,track=channel(at,len,a);
 if(!track)return ()=>{};
 shore.track=track;
 const {path,lo,span}=track;
 const [cx,cz]=path(0);
 const root=group(b.node,'물살을 따라가는 꽃잎');
 const fleet=[.013,.194,.306,.514,.742,.857].map((phase,k)=>({
   phase,node:drifting(root,b.material,k),pace:.067*sin(k*5.183)
 }));
 root.userData.lane={lo,span};
 return (c,t)=>{
   root.visible=hypot(c.hero.x/8-cx,c.hero.y/8-cz)<14;
   if(!root.visible)return;
   for(const {phase,node,pace} of fleet){
     const f=(phase+(t*.787+pace*sin(t*.712))/span)%1,u=f*span;
     const [x,z]=path(lo+u);
     const w=.056*sin(2.379*t+11*phase);
     node.position.set(x+w*.31,.003*sin(4.12*t+phase*8),z+w);
     node.rotation.y=phase*31+t*(phase>.41?-.69:.62)+.29*sin(1.92*t+phase*17);
     const scale=smooth(0,min(.731,span*.22),min(u,span-u));
     node.visible=scale>.03;
     const race=c.tale?.modal?.race;
     node.scale.setScalar(scale*(race?.468:1.234))
   }
 }
}
