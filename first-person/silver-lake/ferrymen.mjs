import {group,vox,V} from '../../art/hunter/voxel.mjs';
import {resident} from '../../art/hunter/residents.mjs';
import {reach} from '../../art/hunter/model.mjs';
import {smooth,sin,cos,PI,mix} from '../land.mjs';

// Two people doing something utterly ordinary out on the lake.
// Hand targets live in hull space. Both elbows follow the moving cup,
// and the oar stays put in its rowlock during the hand-over.
function seated(hull,left){
 const side=left?-1:1;
 const {rig}=resident(left?2:3);
 const waist=rig.getObjectByName('Waist'),head=rig.getObjectByName('Head');
 const eyes=rig.getObjectByName('Eyes'),mouth=rig.getObjectByName('Mouth');
 rig.traverse(o=>{
   if(['Leather boots','Walking staff','Notes'].includes(o.name))o.visible=false
 });
 const unit=left?.0348:.034;
 rig.scale.set(unit,unit*1.026,unit);
 rig.rotation.y=-side*1.571+.21*side;
 rig.position.set(.716*side,.371-15*rig.scale.y,0);
 hull.add(rig);
 const lap=vox(waist,'접은 무릎',0,0,0,.532);
 for(const s of [-1,1]){
   lap.b(s*8-6,-4,2,s*8+6,4,20,'34252a',2).b(s*8-6,-4,17,s*8+6,3,24,'533b36',2)
    .b(s*8-5,-13,16,s*8+5,0,24,'4d3329').b(s*8-5,-14,16,s*8+5,-9,29,'271e28',1)
 }
 lap.build();
 const arms=[-1,1].map((s,i)=>{
    const joint=n=>waist.children.filter(o=>o.name===n)[i];
    const upper=joint('Upper'),lower=joint('Lower'),hand=joint('Palm');
    const base=V(9*s,12,0),pole=V(s*.72,-1,-.496);
    const dest=V(),pivot=V();
    return (at,angle)=>{
      dest.copy(at);
      if(__DEBUG__)hand.userData.dest=at.clone();
      pivot.copy(dest).applyMatrix4(hull.matrixWorld);waist.worldToLocal(pivot);
      reach(upper,lower,base,pivot,pole,7.9,7.9,7.8,7.5);
      hand.position.copy(pivot);hand.rotation.set(-.12,angle,-.12*s);
      if(__DEBUG__)hand.userData.reach=pivot.distanceTo(base)
    }
 });
 const near=left?arms[0]:arms[1],far=left?arms[1]:arms[0];
 const breath=left?2.22:0;
 function pose(t,lean,look,nod,hold){
   waist.rotation.set(.05+lean,.09*side*lean,.013*sin(3.48*t+breath),'YXZ');
   head.rotation.set(.048+.026*sin(2.11*t+breath)-lean*.419+nod,side*(.038+.125*look+.026*sin(t*1.48)),.06*side*look,'YXZ');
   const u=(t+42+breath)%3.367;
   eyes.scale.y=.102+.898*smooth(.017,.087,Math.abs(u-.48));
   mouth.scale.y=.148+.508*hold*(.58+.42*sin(21*t+breath));
   waist.updateWorldMatrix(true,false)
 }
 return {near,far,pose,rig}
}
function thermos(hull){
 const pot=group(hull,'낡은 보온병',1.32,.164,-.115);
 const b=vox(pot,'밀랍 가죽끈',0,0,0,.0139);
 b.b(-6,0,-6,6,23,6,'515e3b',2).b(-6,4,-5,6,19,5,'7d8c52',2)
   .b(-6,19,-6,6,21,6,'cba370',2).b(-5,23,-5,5,29,5,'372824',1)
   .b(-3,26,-3,3,31,3,'c48839',1).build();
 const mug=group(hull,'양철잔 하나');
 const cup=vox(mug,'하얀 사기질',0,0,0,.0084);
 cup.b(-10,-11,-10,10,10,10,'e6c396',3).b(-10,-8,-10,10,7,10,'ffeba9',3)
   .b(-11,9,-11,11,12,11,'2b494c',4).b(-9,11,-9,9,12,9,'653326',3)
   .b(-9,11,5,2,13,7,'a4612b',1).b(-1,11,5,6,13,6,'f6c77d')
   .b(-16,5,-2,-9,9,2,'b5c3a3').b(-18,-5,-2,-15,7,2,'f8e1b3')
   .b(-17,-7,-2,-9,-4,2,'b6bc9c').build();
 const steam=[];
 for(let j=0;j<7;j++){
   const w=group(mug,'김');
   vox(w,'따뜻한 잔',0,0,0,.006).b(-2,-1,-2,2,2,2,j%3?'f6e7c7':'fff1cb',1).build();
   steam.push(w)
 }
 function animate(t,tilt){
   mug.rotation.z=tilt;
   for(let j=0;j<steam.length;j++){
     const u=(33+t*.962+j/steam.length)%1;
     const w=steam[j];
     w.position.set(.015*sin(4.4*t+j*.698)-.157*u*u,.101+.241*u,.029*cos(.64*j+t));
     w.scale.setScalar(sin(PI*u)*(1-tilt))
   }
 }
 return {mug,animate}
}
export function ferrymen(hull){
 const back=seated(hull,true),bow=seated(hull,false),{mug,animate}=thermos(hull);
 const tip=V(),other=V(),value=V(),stay=V();
 function frame(t,stroke,handle,shaft){
   const h=smooth(1.487,2.921,t),release=smooth(3.077,3.723,t),bring=smooth(3.331,4.675,t);
   const grab=smooth(1.972,2.769,t),rest=smooth(4.708,5.516,t),tipUp=smooth(4.646,5.113,t)*smooth(5.909,5.371,t);
   const held=h*(1-bring);
   const pass=smooth(1.831,2.725,t)*(1-smooth(3.197,4.438,t));
   const lean=.196*pass,roll=.036*sin(t*6.4)*h*(1-bring);
   mug.position.set(.449*(1-h)-.323*bring,
    .676+.104*h+.049*bring+.064*sin(PI*h)-.089*rest,
    .231+.053*held-.06*bring);
   animate(t,.592*tipUp+roll);
   const answer=smooth(3.28,3.49,t)*smooth(4.38,3.932,t);
   back.pose(t,.103*stroke+lean-.087*tipUp,grab,.088*pass-.148*tipUp,answer);
   bow.pose(t,.127+.154*h*(1-release),h,.045*sin(t*8.051)*answer+.127*held,answer*.47);
   hull.updateWorldMatrix(true,false);
   const turn=smooth(3.316,4.446,t);
   const lift=smooth(3.954,4.608,t)*smooth(6.093,5.532,t);
   mug.rotation.set(0,turn*PI/2,.549*tipUp+roll,'ZXY');
   if(lift>0){
     // Turn the handle toward the drinker's near hand. The upper lip
     // touches the rim opposite the handle through the whole sip.
     const mouth=back.rig.getObjectByName('Mouth');
     mouth.updateWorldMatrix(true,false);
     const lip=tip.set(0,0,1).applyMatrix4(mouth.matrixWorld);
     hull.worldToLocal(lip);
     mug.position.lerp(lip.sub(value.set(0,.1008,-.0924).applyQuaternion(mug.quaternion)),lift)
   }
   const take=tip.set(-.135,0,0).applyQuaternion(mug.quaternion).add(mug.position);
   const hold=other.set(.106,-.027,-.016).applyQuaternion(mug.quaternion).add(mug.position);
   // Two hands on the oar at first. Release one once its weight is on
   // the wooden pin, leaving the shaft in the far hand.
   back.near(value.copy(shaft).lerp(take,grab),-.152+.228*tipUp);
   back.far(handle,.104);
   bow.near(value.copy(hold).lerp(stay.set(.442,.514,.197),release),.112);
   bow.far(stay.set(.413,.549+.027*sin(t*1.812),-.185),-.06);
   if(__DEBUG__)return {take:take.toArray(),hold:hold.toArray(),grab,release,lift,back:back.rig,bow:bow.rig}
 }
 return frame
}
