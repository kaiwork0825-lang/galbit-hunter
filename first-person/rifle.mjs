import {T,group,vox} from '../art/hunter/voxel.mjs';
import {hands} from './hands.mjs';
import {gun} from '../art/hunter/model.mjs';
import {gunFinish} from './gun-finish.mjs';
import {sin,cos,PI,clamp,abs,smooth,mix} from './land.mjs';

// Same walnut stock, brass bands and gloved hands as the field hunter.
// The eyepiece and cuff are seen much closer here than in the overhead view.
export function rifle(view){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.022,4);
 const {g,palms:[right,left]}=gun(scene,true);
 const hemi=new T.HemisphereLight(0xfff4d9,0xc59384,1.78);
 const key=new T.DirectionalLight(0xffdf9f,2.35),edge=new T.DirectionalLight(0xbcdaff,.82);
 key.position.set(-4,6,-4);edge.position.set(-3,2,5);
 const ember=new T.PointLight(0xff8735,0,4.7,2);
 scene.add(hemi,key,edge,ember);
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
 const fit=gunFinish(g);
 const handleItems=hands(scene);
 if(__DEBUG__)view.handScene=scene;
 const flash=new T.PointLight(0xff9636,0,3);flash.position.set(.07,-.05,-1.2);scene.add(flash);
 const palette=[[0xfff4d9,0xc59384,0xffdf9f],[0xedb6ae,0x97685b,0xffae6a],[0x9eaccb,0x5d6491,0x829bca]]
  .map(p=>p.map(c=>new T.Color(c)));
 return function draw(s,note){
  const {aim=0,t=0,walk=0,stride=0,run=0,down=0,kick=0,tilt=0,cycle=0,dragX=0,dragY=0}=s;
  const working=handleItems(s,note);
  g.visible=!note&&!s.cook&&aim<.705&&down<.999;
  if(!g.visible&&!working)return;
  if(g.visible)fit(s.rifleId,s.optic,s.barrel);
  const {bonfire,firelight,amber,night}=view.uniforms;
  const i=night.value>.001?1:0,mixLight=i?night.value:amber.value;
  hemi.color.lerpColors(palette[i][0],palette[i+1][0],mixLight);
  hemi.groundColor.lerpColors(palette[i][1],palette[i+1][1],mixLight);
  key.color.lerpColors(palette[i][2],palette[i+1][2],mixLight);
  edge.intensity=.78-.39*night.value;
  // The hands use a second camera. Put the fire in the same direction
  // as it is in the landscape, even as the hunter turns away.
  ember.position.copy(bonfire.value).applyMatrix4(view.eye.matrixWorldInverse);
  ember.intensity=firelight.value*(.9+night.value*4.4)*smooth(.6,1.21,ember.position.length());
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
  if(s.lift){
    const travel=s.lift*(1-f);
    g.position.y-=travel*.033;
    g.position.z+=Math.abs(travel)*.024;
    g.rotation.z-=travel*.092;
    g.rotation.y+=travel*.054
  }
  handle.position.x=-1.45-2.93*cycle;handle.rotation.x=-cycle*1.14;
  right.position.set(-.8-1.7*cycle,-1.12+4.13*cycle,cycle*2.6);
  flash.intensity=kick*kick*2;
  view.gpu.clearDepth();view.gpu.render(scene,camera)
 }
}
