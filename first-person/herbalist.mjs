import {group,vox} from '../art/hunter/voxel.mjs';
import {grip} from './craft-tools.mjs';
import {sin,cos,smooth,damp} from './land.mjs';

function flower(o,x,y,z,tint='ffbc44'){
 for(const [u,w,c] of [[0,2,'ffdf76'],[2,0,tint],[0,-2,'ed8930'],[-2,0,tint]]){
   o.b(x+u-1,y+w-1,z-1,x+u+2,y+w+2,z+1,c)
 }
 o.b(x-1,y-1,z,x+2,y+2,z+2,'9c4822').at(x,y+1,z+2,'ffe698')
}
function leaves(o,x,y,z,s){
 for(let i=0;i<5;i++){
   const u=x+s*i,w=y+i;
   o.b(u-1,w-1,z-1,u+2,w+1,z+1,'43613c');
   o.at(u,w,z+1,i<3?'88a84f':'a6bd60')
 }
}

// Seonhwa's portrait has a yellow flower tucked in the knot at her
// temple. Keep its stem and the herb bunch attached through the nod.
export function herbalist(a,waist,head,c){
 const {move,hands}=grip(waist);
 const pin=group(head,'선화의 머릿수건 꽃',-7.65,10.85,9.59);
 const knot=vox(pin,'수건에 꽂은 들꽃',0,0,0,.74);
 leaves(knot,-1,-3,0,-1);
 leaves(knot,1,-3,-1,1);
 flower(knot,0,0,0);knot.build();
 const basket=vox(waist,'버들 바구니',0,0,0);
 for(const i of [-10,-6,-2,2,6,9]){
   const y=14+Math.round(2*cos(1.98*i));
   basket.b(i,11,-11,i+1,y+3,-10,'80954c').b(i-1,y,-12,i+2,y+4,-9,'699048',1)
     .b(i-1,y+3,-11,i+2,y+5,-10,'a6b95a')
 }
 basket.build();
 const gripAt=group(hands[1],'선화의 약초 다발',.25,0,2.46);
 const bunch=vox(gripAt,'붉은 실과 작은 꽃',0,0,0,.595);
 for(const n of [-1,0,1]){
   const h=n<0?12:n>0?15:19;
   for(let j=-8;j<=h;j++){
     const u=Math.round(n*(.78+.244*j));
     bunch.b(u,j,0,u+1,j+1,2,'647340')
   }
   leaves(bunch,n*2,h-6,-1,n||-1);
   if(n)bunch.b(n*4,h-5,0,n*4+2,h-3,2,'a0ad55');
   flower(bunch,Math.round(n*(.78+.244*h)),h,0,n?'f6943c':'ffbb41')
 }
 bunch.b(-3,5,-1,4,7,3,'ab3620').b(-2,6,3,3,7,4,'ff9e49');
 for(let i=0;i<4;i++)bunch.b(2+i,5-i,1,4+i,6-i,3,'cc5127');
 bunch.build();
 let lift=0,nod=0;
 function pose(now,dt,d,talking){
    const m=talking&&c.witness?.active,back=m?.person===a&&m.returning;
    const t=back?now-m.t:0;
    const signed=back&&m.at>=0&&m.signedAt!=null;
    const pleased=signed?smooth(1.53,2.1,t)*smooth(4.19,2.81,t):0;
    const offer=back?smooth(.16,.91,t)*smooth(3.73,2.67,t):0;
    lift=damp(lift,back&&!signed?.58+.42*offer:talking?.18+.44*pleased:.095,6.18,dt);
    nod=damp(nod,signed&&m.at===0?smooth(1.97,2.19,t)*smooth(2.667,2.31,t):0,16,dt);
    const f=sin(1.69*now+.218);
    move(1,10.3-3.33*lift,2.44+5.69*lift+.213*f,7.116+4.81*lift,-.136+.137*lift,.334,-.229+.182*lift);
    head.rotation.z+=.088*pleased;
    head.rotation.x+=.109*nod
 }
 function rig(now,dt,d,talking,wind){
    const w=typeof wind==='number'?wind:.3;
    gripAt.rotation.set(.039*sin(2.48*now),-.235,.045*cos(2.92*now)+.065+.056*w*sin(now*5.73));
    pin.rotation.z=.129+.054*sin(now*3.91)+.027*w
 }
 return {pose,rig}
}
