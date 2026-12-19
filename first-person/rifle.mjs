import {T,group,vox} from '../art/hunter/voxel.mjs';
import {gun} from '../art/hunter/model.mjs';
import {sin,cos,PI,clamp,abs,smooth,mix} from './land.mjs';

// Same walnut stock, brass bands and gloved hands as the field hunter.
// The eyepiece and cuff are seen much closer here than in the overhead view.
export function rifle(view){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.022,4);
 const {g,palms:[right,left]}=gun(scene,true);
 const hemi=new T.HemisphereLight(0xfff4d9,0xc59384,1.78);
 const key=new T.DirectionalLight(0xffdf9f,2.35),edge=new T.DirectionalLight(0xbcdaff,.82);
 key.position.set(-4,6,-4);edge.position.set(-3,2,5);
 scene.add(hemi,key,edge);
 g.scale.setScalar(.0275);
 g.rotation.order='YXZ';
 const rim=vox(g,'Eyecup',-5.02,5.048,0,.138);
 for(let y=-12;y<12;y++)for(let z=-12;z<12;z++){
   const d=Math.hypot(y+.5,z+.5);
   if(d>12.05)continue;
   const top=y>3&&z<4;
   if(d>8.4){
    const shade=d>11?'1f1c26':d>10?(top?'e0ab56':'a76a31'):d>9?(top?'74665b':'473531'):'14121e';
    rim.b(-3,y,z,2,y+1,z+1,shade);
   }else{
    let c=d>7.65?'171d2a':y>2?'45646b':y>-3?'2f444c':'192937';
    if(y>0&&d<7.1)c=(y+z<.3?'729090':'4d6f78');
    if((y===4&&z<0&&z>=-4)||(z===-5&&y===3))c='c2e3ce';
    if(z===-4&&y===5)c='fff2ba';
    if((z===0||y===-1)&&d>2)c='161b28';
    rim.at(-1,y,z,c);
   }
 }
 rim.build();
 const handle=group(g,'Bolt',-1.45,2.41,0);
 const iron=vox(handle,'Knob',0,0,0,.25);
 iron.b(-2,-1,-2,3,2,10,'4e4c54').b(-1,-5,8,2,1,13,'a76529')
   .b(-3,-9,7,4,-3,14,'251d23',2).b(-3,-8,7,4,-4,14,'574135',2)
   .b(-2,-5,7,2,-4,10,'da9b55',1).build();
 right.position.set(-.8,-1.12,0);
 left.position.set(11.6,-1.12,0);
 function sleeve(hand,s){
   const cuff=group(hand,'Oilskin');
   const wool=vox(cuff,'Cuff',0,0,0,.31);
   // Step down the arm from the leather wrist strap to the orange coat.
   wool.b(-7,-10,-7,7,-4,7,'492928',3)
    .b(-8,-12,-8,8,-7,8,'734126',3).b(-8,-11,-8,8,-9,8,'9f622e',3)
    .b(-8,-14,-8,8,-11,8,'362029',3)
    .b(-10,-20,-10,10,-13,10,'ab4d19',4)
    .b(-10,-19,-10,10,-13,10,'ed891d',5)
    .b(-10,-16,-10,10,-13,10,'ffa82a',5)
    .b(-11,-38,-11,11,-21,11,'81351e',4)
    .b(-12,-34,-11,10,-20,11,'cd5b15',4)
    .b(-12,-33,-9,10,-19,9,'e57d18',3)
    .b(-10,-29,6,9,-20,11,'ff9d18',3)
    .b(-6,-22,-11,7,-20,10,'f99e28',2)
    .b(-7,-10,-8,-4,-8,-6,'ffbe4e').b(-5,-11,-9,3,-10,-7,'eda449')
    .b(-7,-10,4,-6,-8,7,'e3a854').build();
   cuff.rotation.set(s*.51,.19,-.79,'ZXY');
 }
 sleeve(left,1);sleeve(right,-1);
 const fieldwork=group(scene,'Leatherwork');
 const pull=left.clone(),tool=right.clone();
 fieldwork.add(pull,tool);fieldwork.scale.setScalar(.023);
 const knife=vox(tool,'Belt knife',0,0,0,.25);
 knife.b(-3,-13,-3,3,13,3,'6a341e',1)
   .b(-3,9,-4,3,11,4,'d89036',1).b(-3,-12,-4,3,-9,4,'cf8226',1)
   .b(-5,11,-4,6,13,4,'e4b464',2);
 for(let j=0;j<22;j++){
  const taper=j<12?0:Math.floor((j-11)*.72);
  knife.b(-4,13+j,-1,5-taper,14+j,1,'738694')
    .b(-5,13+j,-1,-3,14+j,1,'e2e4cf')
    .b(3-taper,13+j,-1,5-taper,14+j,1,'404151')
 }
 knife.build();
 const hide=group(pull,'Folded hide');
 const leather=vox(hide,'Copper fur',0,0,0,.3);
 leather.b(-13,3,-12,15,6,10,'73351f',3)
  .b(-12,6,-12,15,9,10,'ffda91',2)
  .b(-14,8,-13,14,12,10,'ad4c1b',4)
  .b(-12,10,-13,11,13,8,'ca6727',3);
 for(const [x,z] of [[2,2],[-5,-1],[-3,4],[-8,5],[6,-4]])leather.b(x,12,z,x+2,14,z+2,'ffe4a1');
 leather.b(-1,4,-13,2,14,11,'753e25',1).build();
 function handleHide(s){
   const k=s.skin?.elapsed??(s.kneel>.04?10.5:0);
   const beat=sin(k*4.19),gather=smooth(8.7,9.83,k);
   fieldwork.visible=s.kneel>.05;
   hide.visible=k>8.68;
   fieldwork.position.set(0,-.39*(1-(s.kneel||0)),0);
   pull.position.set(-8+.83*beat+gather*2,-10.17+beat*.46+gather*4.2,-23+gather*2);
   pull.rotation.set(-.45,.27,-.22,'XYZ');hide.rotation.set(1.39,-.08,.09);
   hide.scale.setScalar(.06+.94*gather);
   tool.position.set(10.54+1.33*beat,-9.28+.51*cos(4.19*k)-gather*7.1,-22+.83*beat);
   tool.rotation.set(-.325,.14,.74+.085*beat,'XYZ')
 }
 const flash=new T.PointLight(0xff9636,0,3);flash.position.set(.07,-.05,-1.2);scene.add(flash);
 let prev=-1;
 return function draw(s){
  const {aim=0,t=0,walk=0,stride=0,run=0,down=0,kick=0,tilt=0,cycle=0,dragX=0,dragY=0}=s;
  handleHide(s);
  g.visible=aim<.705&&down<.999;
  if(!g.visible&&!fieldwork.visible)return;
  if(prev!==view.mode){
   prev=view.mode;
   hemi.color.set([0xfff4d9,0xedb6ae,0x9eaccb][prev]);
   hemi.groundColor.set([0xc59384,0x97685b,0x5d6491][prev]);
   key.color.set([0xffdf9f,0xffae6a,0x829bca][prev]);edge.intensity=prev===2?.39:.78;
  }
  const f=smooth(0,.89,aim);
  const yaw=.326+.007*sin(t*1.82)+walk*.022*cos(stride)+run*.22+cycle*.17;
  const breath=.0043*sin(t*1.91)+.0018*cos(t*.87);
  const sway=.012*walk*cos(stride)+.0033*sin(t*1.27);
  const bob=.011*walk*sin(2*stride)+.004*walk*abs(sin(stride));
  g.position.set(mix(.221+sway+clamp(dragX,-.04,.04),0,f),
   mix(-.265+breath+bob-.054*run-.041*cycle+clamp(dragY,-.04,.04),-.139,f)-.48*down,
   mix(-.564+.016*walk*sin(stride),-.273,f)+.083*kick);
  g.rotation.set(-.049+tilt+.026*walk*sin(stride)-.28*cycle,PI/2+yaw*(1-f),
    (.009+.012*walk*cos(stride)-.103*run-.16*cycle-.29*down)*(1-f)+kick*.119,'YXZ');
  handle.position.x=-1.45-2.93*cycle;handle.rotation.x=-cycle*1.14;
  right.position.set(-.8-1.7*cycle,-1.12+4.13*cycle,cycle*2.6);
  flash.intensity=kick*kick*2;
  view.gpu.clearDepth();view.gpu.render(scene,camera)
 }
}
