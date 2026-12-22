import {group} from '../../art/hunter/voxel.mjs';
import {willow,maple} from '../stream-leaves.mjs';
import {smooth,sin,cos,PI,clamp} from '../land.mjs';

// The 2nd chapter was optional. Don't populate the stump or make
// the sound of a leaf for a hunter who never stopped at the bend.
export function finalLeaf(ctx,root,cup,first,shortStem=false){
 if(first!=='willow'&&first!=='maple')return ()=>{};
 const at=group(root,'진 사람이 커피 사기');
 at.position.copy(cup.position);
 const me=first==='maple';
 const flag=me?maple(at,shortStem):willow(at);
 flag.name=me?'커피에 빠진 단풍잎':'커피에 빠진 버들잎';
 flag.scale.setScalar(.469);
 // Two of Doyun's spectators on the cut surface of the log.
 const fans=[];
 for(const [x,z,theta] of [[.121,.067,-.362],[.154,.14,.387]]){
   const fan=willow(at);
   fan.scale.setScalar(.455);
   fan.rotation.y=theta;
   fan.position.set(x,-.0058,z);fans.push(fan)
 }
 let onTray=false;
 const spray=[];
 for(let i=0;i<13;i++){
    const {box,finish}=ctx.brush(at,'커피에 비친 잎맥');
    box(0,0,0,.013,.001,.003,i%4?0xa46132:0xffcb6f);
    const o=finish();spray.push(o)
 }
 let heard=false;
 return (t,clock)=>{
   at.position.copy(cup.position);
   if(!onTray&&root.userData.placeCups){
     onTray=true;
     fans[0].position.set(-.094,-.0001,.119);
     fans[1].position.set(-.053,-.0001,.172)
   }
   const elapsed=t-17.796;
   flag.visible=t>16.316;
   const f=clamp(1+elapsed/1.48),air=1-f,fall=air*air;
   const roll=f*PI;
   const bob=Math.max(0,elapsed);
   const bounce=Math.exp(-11.392*bob);
   const calm=smooth(17.796,18.632,t);
   const dx=-.006+.007*sin(clock*2.71)*calm,dz=-.008+.005*cos(clock*1.367)*calm;
   const tip=.1451-.0011*sin(bob*41)*bounce;
   flag.position.set(dx-.124*air-.317*fall+.081*sin(roll*4)*air,
     tip+.276*air+.868*fall+.056*sin(roll*3)*air,
     dz+.294*fall+.058*air-.126*sin(roll*3)*air);
   flag.rotation.set(.656*sin(7*roll)*air+.019*calm*sin(clock*2.745),
     -.795+.19*sin(clock*1.7)*calm+1.42*air+.927*sin(roll*5)*air,
     .881*sin(roll*6)*air+.137*sin(bob*34)*bounce,'YXZ');
   if(flag.visible&&elapsed>=0&&!heard){
      heard=true;
      if(elapsed<.18)MarshAudio.play('lastLeaf',.046)
   }
   const ring=clamp(bob/.457);
   for(const [i,o]of spray.entries()){
      o.visible=ring>0&&ring<1;
      if(!o.visible)continue;
      const theta=2*PI*i/spray.length,r=.016+.043*ring;
      o.rotation.y=theta;
      o.position.set(dx+sin(theta)*r,.1458+.000735*sin(i+clock*12),dz+cos(theta)*r);
      o.scale.setScalar(.86*sin(PI*ring))
   }
 }
}
