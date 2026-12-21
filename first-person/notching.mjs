import {nickAt} from './tree-study.mjs';
import {T,group,V,vox} from '../art/hunter/voxel.mjs';
import {smooth,sin,PI,clamp,mix} from './land.mjs';
import {fieldKnife} from './dressing.mjs';

// The sheath, not the tree, takes the marks. Convert three landmarks
// through the current view before placing the knife in the hand camera.
export function notching(parent,left,right){
 const root=group(parent,'발톱 간격 옮기기'),scabbard=group(root,'칼집');
 const leather=vox(scabbard,'누빈 가죽과 황동',0,0,0,.0025);
 for(let i=-78;i<=61;i++){
   const w=13-Math.floor(8*Math.max(0,(i-16)/46)**1.62);
   leather.b(i,-w,-6,i+1,w,6,'492a26');
   leather.b(i,-w+2,-7,i+1,w-2,7,'7b4025');
   leather.b(i,-w+4,6,i+1,w-4,8,'99542e');
   if(i%5===0&&i> -68)for(const d of [-1,1])leather.b(i,d*(w-3)-1,7,i+3,d*(w-3),8,'ffba69')
 }
 leather.b(-80,-14,-7,-72,14,8,'985d29',2).b(-77,-14,-8,-75,14,9,'f6b856',1)
   .b(-61,-14,-8,-56,14,9,'482725',1).b(-54,-14,-8,-50,14,9,'562c22',1)
   .b(-44,-14,-8,-42,14,9,'cb8235',1).b(52,-9,-7,57,9,8,'a36a31',1)
   .b(57,-8,-7,63,8,8,'d79c43',1).b(62,-6,-6,66,6,7,'ffca72',1).build();
 for(const i of [-66,-46,55])vox(scabbard,'놋쇠 못',i*.0025,0,.02,.0018)
   .b(-3,-3,0,3,3,2,'653521',1).b(-2,-2,2,2,2,3,'ffd17d',1).build();
 const marks=Array.from({length:3},(_,i)=>{
   const cut=group(scabbard,'칼집 눈금 '+(i+1));
   vox(cut,'새로 드러난 속가죽',0,0,0,.0012).b(-2,-26,0,3,0,2,'47251f')
     .b(-1,-24,1,2,-1,3,'ffd38a').build();
   return cut
 });
 const {handle,shine}=fieldKnife(root);shine.visible=false;
 const grip=V(),target=V(),delta=V(),rotation=new T.Quaternion(),angle=new T.Euler();
 const tips=[V(),V(),V()];
 let stamp=null,previous=-1;
 return note=>{
   root.visible=!!note;
   if(!note)return;
   const {time:t,points,eye}=note;
   if(stamp!==points||t<previous){stamp=points;previous=-1}
   const raised=smooth(.062,.56,t)*smooth(2.83,2.351,t);
   if(raised<=0){root.visible=false;previous=t;return}
   const distance=.567,unit=distance*Math.tan(28*PI/180);
   for(let i=0;i<3;i++){
     const d=tips[i],p=points[i];d.set(p.x,p.y,p.z).project(eye);
     d.set(d.x*unit*16/9,d.y*unit,-distance)
   }
   const mid=tips[1],reach=raised;
   const x=mid.x-.027+.0017*sin(t*3.35),y=clamp(mid.y-.019,-.133,-.054);
   scabbard.position.set(x,y-(1-reach)*.36,-distance+.044*(1-reach));
   scabbard.rotation.set(.062,-.064,.013+.217*(1-reach)+.011*sin(t*2.14));
   grip.set(-.139,-.015,.006).applyQuaternion(scabbard.quaternion).add(scabbard.position);
   rotation.setFromEuler(angle.set(.21,.35,-1.34+.23*(1-reach),'YXZ'));
   left.place(grip,rotation,true);
   const first=nickAt(0),interval=nickAt(1)-first;
   let px=0,pressure=0;
   for(let i=0;i<3;i++){
     const start=nickAt(i),local=t-start,amount=smooth(0,.159,local);
     const p=tips[i].x-mid.x+.027;
     const cut=marks[i];
     cut.visible=amount>0;
     cut.position.set(p,.025,.022);
     cut.scale.y=amount;
     if(i===0)px=p;
     else px=mix(px,p,smooth(-.22,-.035,local));
     pressure+=smooth(-.073,.009,local)*smooth(.263,.16,local);
     if(t>=start&&previous<start&&local<.114)MarshAudio.play('nick',-.23)
   }
   const turn=clamp((t-first)/interval,0,2.72),phase=turn%1;
   const stroke=smooth(0,.399,phase)*smooth(.69,.365,phase);
   const bring=smooth(.297,.634,t)*smooth(2.321,1.862,t);
   const lift=sin(PI*smooth(.374,.934,phase));
   target.set(px+.007*(1-pressure),.029-stroke*.036+.024*lift,.022+.049*(1-pressure));
   target.applyQuaternion(scabbard.quaternion).add(scabbard.position);
   target.y-=(1-bring)*.34;
   target.x+=.176*(1-bring);
   handle.rotation.set(-.494-.16*pressure,-.217-.15*lift,1.014+.103*stroke-.31*(1-bring),'YXZ');
   delta.set(.006,.202,0).applyQuaternion(handle.quaternion);
   handle.position.copy(target).sub(delta);
   right.place(handle.position,handle.quaternion,true);
   previous=t
 }
}
