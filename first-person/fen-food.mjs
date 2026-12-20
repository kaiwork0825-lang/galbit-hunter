import {glove} from './wool-glove.mjs';
import {bed} from './earth-signs.mjs';
import {sin,cos,PI,max,smooth,abs} from './land.mjs';

export function feedingGround({b,x,z,r,root,brush,needles,leaf,pad,box,study}){
 // A joint with two deep impressions in the broad end, and the smaller
 // scored lines between them. Turn it enough to read both faces.
 const px=x-.337,pz=z+.22,y=max(.026,bed(px,pz),bed(px-.196,pz+.073),bed(px+.196,pz-.073));
 const cream=0xf0d199,gold=0xd0a574,tan=0xac7950,ink=0x4b2d1e;
 const piece=brush.brush(root,'두 송곳니가 남긴 자국');
 for(let j=0;j<19;j++){
   const u=j*.021-.189,k=abs(u)/.191,w=.061+.037*k**3;
   const tone=j%6===1?0xdebd82:cream;
   piece.box(u,-.029,-.003,.021,.054,w,gold);
   piece.box(u,-.019,0,.021,.048,w+.018,tone);
   piece.box(u,.018,.003,.021,.019,w-.011,tone);
   if(j%3)piece.box(u,.011,.031,.019,.013,.017,0xedcd99)
 }
 for(const s of [-1,1]){
   piece.box(.18*s,-.039,0,.073,.073,.109,gold);
   piece.box(.207*s,-.025,0,.052,.068,.087,cream);
   for(const k of [-1,1]){
     piece.box(.208*s,-.031,k*.039,.037,.078,.052,cream);
     piece.box(.213*s,-.012,k*.039,.036,.064,.043,gold);
     piece.box(.243*s,-.014,k*.039,.027,.052,.031,tan)
   }
   const at=.054+s*.054;
   piece.box(at,.033,.007,.028,.009,.034,tan);
   piece.box(at,.041,.013,.019,.002,.025,ink);
   for(let j=0;j<6;j++){
     piece.box(at+.002*j,.036-j*.004,.022+j*.0038,.012,.007,.011,j>3?tan:ink)
   }
 }
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   piece.box(-.119+i*.019+j*.002,.035,.008-j*.008,.006,.004,.009,i===2?gold:tan)
 }
 const bone=piece.finish();
 needles(-.208,.115,.908,.474,58);
 needles(.097,-.987,1.34,.719,61);
 for(let j=0;j<8;j++){
   const u=x-.915+j*.071,v=z-.408+.048*sin(j*.53);
   b.local(u,bed(u,v),v,-.18);
   box(0,.018,0,.032,.049,.214,tan);
   box(0,.046,.024,.031,.053,.154,gold);
   box(0,.082,.039,.031,.042,.086,cream)
 }
 for(let j=0;j<16;j++)leaf(.41+r()*.881,r()-.675,r()*6,.111+r()*.141,j%3?0x817223:0x93632a);
 b.reset();
 const print=pad(.569,.511,1.863,'moon','mud',.406);
 // A clump of earth covers the outer edge but leaves all three toes legible.
 for(let j=0;j<33;j++){
   const a=.467+.741*r(),d=.167+.149*r();
   const u=print.x+cos(a)*d,v=print.z+sin(a)*d;
   b.local(u,bed(u,v),v,r()*6);
   box(0,.007,0,.046+r()*.039,.027+.036*r(),.049+r()*.053,j%2?0x905b38:0x57361c)
 }
 b.reset();
 const hold=glove(brush,bone,-1),wrist=bone.getObjectByName('왼손 장갑');
 const score={x:px-.022,y:y+.156,z:pz,yaw:.107,h:.638,radius:.582,fov:43.83,press:.676};
 const tread={...print,yaw:.496,radius:.62,h:.743};
 return study([score,tread],m=>{
   const t=m&&!m.at?m.time:0;
   const take=smooth(.469,1.054,t)*(1-smooth(1.942,2.508,t));
   const roll=sin(smooth(.702,2.233,t)*PI);
   bone.position.set(px+.018*take,y+.056+.154*take,pz+.05*take);
   bone.rotation.set(.118+.638*roll,.223-.397*take,.021+.109*roll,'YXZ');
   const grasp=smooth(.024,.493,t)*(1-smooth(2.416,2.913,t));
   hold(-.154,.027+.387*(1-grasp),.079+.294*(1-grasp),grasp,-.112,.879);
   if(wrist.visible){
     // Keep the forearm above the ground as the palm rolls the bone.
     wrist.rotation.x=-1.198-bone.rotation.x;
     wrist.rotation.y=.091-bone.rotation.y
   }
   if(t>.51&&!m.lifted){m.lifted=true;MarshAudio.play('dryBone',-.251)}
   if(t>2.445&&!m.rested){m.rested=true;MarshAudio.play('dryBone',-.212,true)}
 })
}
