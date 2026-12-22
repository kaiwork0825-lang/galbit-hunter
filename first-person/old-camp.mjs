import {serving} from './last-cup/coffee.mjs';
import {fieldBrush} from './field-hands.mjs';
import {T,V} from '../art/hunter/voxel.mjs';
import {canvas,lantern} from './sites.mjs';
import {hearth} from './campfire.mjs';
import {mug} from './keepsakes.mjs';
import {glove} from './wool-glove.mjs';
import {Blocks,WOOD,LAMP,GRASS} from './blocks.mjs';
import {height,sin,cos,PI,max,smooth,rng} from './land.mjs';

const wood=0x9f622e,brown=0x623622;
function seat(b,x,y,z,angle){
 b.local(x,y,z,angle);
 const box=(x,y,z,w,h,d,c)=>b.brick(x,y,z,w,h,d,c,WOOD,true);
 for(const j of [-1,1]){
   for(const k of [-1,1])box(j*.262,-.146,k*.211,.063,.559,.072,brown);
   box(j*.26,.24,-.267,.069,.759,.088,brown);
   box(j*.26,.393,0,.079,.037,.586,wood);
   box(j*.26,.254,.006,.026,.047,.531,wood)
 }
 for(let i=0;i<5;i++)box(0,.341,-.206+i*.1,.579,.062,.096,i%2?0x815039:wood);
 for(let j=0;j<3;j++)box(0,.654+j*.103,-.289,.657,.091,.068,j%2?0x845039:wood);
 b.reset()
}
function dusk(root,x,y,z){
 const random=rng(563);
 const bugs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffed85}),27);
 bugs.name='해 질 녘의 반딧불';bugs.frustumCulled=false;root.add(bugs);
 const dots=Array.from({length:27},(_,i)=>{
   const u=x-10.2+random()*13.4,v=z-3.94-6.221*random();
   return {u,v,base:max(0,height(u,v))+.42+random()*1.33,speed:.724+random()*.796,phase:i*2.61}
 });
 const ash=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xb93c17}),14);
 ash.name='남은 불씨';ash.frustumCulled=false;root.add(ash);
 const dummy=new T.Object3D();
 return (t,empty,dawn)=>{
   const light=smooth(4.1,9.2,t)*(1-dawn);
   bugs.count=0;
   if(light)for(const {u,v,base,speed,phase} of dots){
     const a=speed*t+phase;
     const k=.031*light*smooth(.051,1,sin(a*1.183));
     if(k<.011)continue;
     dummy.position.set(u+.329*sin(a),base+.146*sin(1.727*a),v+.523*cos(.661*a));
     dummy.scale.set(k,k*.813,k);dummy.updateMatrix();bugs.setMatrixAt(bugs.count++,dummy.matrix)
   }
   bugs.visible=bugs.count>0;bugs.instanceMatrix.needsUpdate=true;
   ash.visible=empty&&dawn<.98;
   if(empty){
     for(let j=0;j<ash.count;j++){
       const a=2.405*j,r=.224+j*.0211,k=(.578+.368*sin(.963*t+j*.76))*(1-dawn);
       dummy.position.set(x+sin(a)*r,y+.111,z+cos(a)*r);
       dummy.scale.set(.063*k,.022*k,.05*k);dummy.updateMatrix();ash.setMatrixAt(j,dummy.matrix)
     }
     ash.instanceMatrix.needsUpdate=true
   }
 }
}
export function steam(bag,opacity=.187){
 const n=28,geometry=new T.BoxGeometry(1,1,1);
 const material=new T.MeshBasicMaterial({color:0xf6e1c4,transparent:true,opacity,depthWrite:false});
 const vapour=new T.InstancedMesh(geometry,material,n),dummy=new T.Object3D();
 vapour.name='두 잔의 김';vapour.frustumCulled=false;bag.add(vapour);
 vapour.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const spot=V();
 return (time,mugs,warm)=>{
   vapour.count=0;
   if(warm)for(let j=0;j<mugs.length;j++){
     const item=mugs[j];if(!item.visible)continue;
     item.getWorldPosition(spot);
     for(let i=0;i<14;i++){
       const u=(time*(.48+.064*j)+i*.07142)%1;
       const a=.029*(1+.71*u)*smooth(0,.12,u)*(1-smooth(.42,.98,u));
       dummy.scale.set(a*1.38,a*.976,a);
       dummy.position.set(spot.x+.015*sin(i*2.42)+.033*sin(time*3+u*4.6),spot.y+.179+.321*u,
          spot.z+.021*cos(i+u*4)+.077*u*u);
       dummy.updateMatrix();vapour.setMatrixAt(vapour.count++,dummy.matrix)
     }
   }
   vapour.visible=!!vapour.count;vapour.instanceMatrix.needsUpdate=true
 }
}
// Both visits use the actual journal position. In the opening the tent
// is intact. Its colour and fire stones match the abandoned site.
export function oldCamp(view,root,point,firstLeaf,shortStem){
 const {material}=view;
 const x=point.x/8+2,z=point.y/8-.32,y=max(.019,height(x,z));
 const guest={x:x-1.123,z:z-1.365};
 guest.y=max(.019,height(guest.x,guest.z));
 const b=new Blocks(root,material,'두 사람이 쉬던 자리',0);
 const ctx=fieldBrush(material),{brush}=ctx,a=1.004;
 canvas(b,x-3.39,z-1.5,3,false);
 hearth(b,x,z,y,false);
 seat(b,guest.x,guest.y,guest.z,a);seat(b,x+1.94,y,z+.961,a-PI);
 b.local(x,y,z);
 const box=(x,y,z,w,h,d,c,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k,true);
 // A side table, its two books and a ground lantern.
 box(-1.79,-.281,.311,.73,.789,.483,wood);
 for(const j of [-1,1])box(-1.79+.196*j,-.127,.311,.066,.646,.514,brown);
 box(-1.79,.499,.311,.441,.062,.254,0xeee2b5);
 box(-1.79,.552,.311,.473,.019,.273,0x6a3827);
 lantern(b,-1.731,.573,.29);
 const stump=brush(root,'도윤의 잔 받침',x-.343,y,z-(firstLeaf===undefined?1.164:1.043));
 for(let i=0;i<4;i++){
   stump.b.local(0,0,0,i*PI/8);
   stump.box(0,-.11,0,.461,.531,.279,i%2?brown:0x713b23);
   stump.box(0,.412,0,.436,.039,.259,0xc68a4c)
 }
 stump.finish();let coffee;
 b.reset();b.flush();
 const memory=brush(root,'빈 의자에 남은 붉은 목도리',guest.x,guest.y,guest.z);
 const ribbon=memory.box;
 memory.node.rotation.y=a;
 for(let i=0;i<7;i++){
   ribbon(-.119+.054*i,.938,-.274,.062,.079,.14,i%3?0xbd3a26:0xde5e36)
 }
 for(let j=0;j<9;j++){
   const side=.134-.031*sin(j*.63);
   ribbon(side,.881-j*.064,-.211+.027*sin(.46*j),.143,.086,.077,j%2?0xa63424:0xef5431,GRASS,.04);
   if(j>6)ribbon(side+.042,.841-j*.064,-.229,.026,.081,.115,0xefaa5d)
 }
 const scarf=memory.finish();
 const guestCup=mug(ctx,root,false);
 guestCup.position.set(x-.343,y+.457,z-1.164);guestCup.rotation.y=1.601;
 const mine=mug(ctx,root,true),held=glove(ctx,mine,-1);
 const steamAt=steam(root),duskAt=dusk(root,x,y,z);
 const fire={node:root,p:{x:(x-2.25)*8,y:(z+.49)*8},lit:true,level:1,struckAt:-7};
 const whistle=signalHand(material,root),{response}=whistle;
 return {x,y,z,guest,frame(t,eye,empty,answer,remaining,dawn=0,clock=t){
   const setDown=smooth(2.14,4.11,t),lift=smooth(1.04,1.983,t)*(1-setDown);
   const shake=.007*sin(clock*2.043);
   const pour=.43+.032*lift;
   const drop=smooth(11.302,13.53,t);
   mine.visible=!empty&&drop<1&&!root.userData.supper;
   if(mine.visible){
     mine.position.set(-.282+.049*lift, -pour+.094*lift+shake-.471*drop,-.773-.069*drop+.018*lift);
     mine.position.applyQuaternion(eye.quaternion).add(eye.position);
     mine.quaternion.copy(eye.quaternion);mine.rotateX(.157);mine.rotateY(-.213);
     held(-.133,.083,.016,1,-.326,.81)
   }
   whistle.node.visible=answer>.01;
   if(whistle.node.visible){
     whistle.node.position.set(.301-.222*answer,-.412+.287*answer,-.538+.184*answer);
     whistle.node.position.applyQuaternion(eye.quaternion).add(eye.position);
     whistle.node.quaternion.copy(eye.quaternion);
     whistle.node.rotateX(.361);whistle.node.rotateY(-.761);
     response(.041,-.042,-.031,1,-.277,.704)
   }
   scarf.visible=empty;
   if(remaining!==undefined){
     mine.visible=true;
     mine.position.set(x-.356,y+.457,z-.922);
     mine.rotation.set(0,-.62,0);
     held(0,0,0,0)
   }
   root.userData.placeCups?.(guestCup,mine,held);
   if(root.userData.tin)steamAt(root.userData.tin.air,[guestCup],true);
   let steaming=true;
   if(remaining!==undefined){
      coffee??=serving(ctx,root,guestCup,mine,firstLeaf,shortStem);steaming=coffee(t,clock)
   }
   if(!root.userData.tin)steamAt(clock,steaming?[guestCup,mine]:[mine],!empty||remaining>.624);
   duskAt(clock,empty,dawn);
   fire.heat=remaining??1;
   fire.lit=!empty||remaining>.042;
   view.storyFlame([fire],clock+7.47,.146);
   if(!fire.lit)view.uniforms.firelight.value=(1-dawn)*(.071+.015*sin(2.44*t))
 },guestCup}
}

// The same brass, cord and right glove as in Doyun's camp.
export function signalHand(material,root){
 const ctx=fieldBrush(material),{brush}=ctx;
 const whistle=brush(root,'내 황동 호루라기');
 for(const j of [-1,1]){
   whistle.box(j*.023,-.004,-.027,.011,.047,.079,0xa76b2a);
   whistle.box(j*.027,.003,-.029,.009,.034,.052,0xfdda7f);
   whistle.box(j*.021,.041,-.031,.005,.006,.065,0xffde8c,LAMP)
 }
 whistle.box(0,-.007,-.029,.048,.052,.071,0xd69c3b);
 whistle.box(0,.044,-.017,.026,.004,.023,0x54311d);
 whistle.box(0,.016,.042,.043,.023,.086,0xebb756);
 whistle.box(0,.038,.022,.033,.004,.027,0xffd56a);
 whistle.box(0,.019,.083,.033,.016,.01,0x643e24);
 whistle.box(0,.038,-.069,.023,.01,.024,0xfad776);
 for(let j=0;j<14;j++){
   whistle.box(-.003-.0042*j,.031-.011*j,-.081+.002*j,.007,.014,.009,j%3?0x982e1e:0xcd4931)
 }
 whistle.finish();const response=glove(ctx,whistle.node,1);
 whistle.node.visible=false;return {node:whistle.node,response}
}
