// People at the eight lodges, in Contracts.people order. The field and
// conversation share a single miniature. Local +Z is forward and +Y is up.
import {V,group,vox,TAU,sin,cos,PI,max,min} from './voxel.mjs';
import {miniature} from './field.mjs';
import {reach} from './model.mjs';

const dark='30202a',leather='69382b',seam='9f5a36',oak='bc7546',
  gold='e19c43',light='ffda81',paper='ffe3aa',steel='455566',rust='b94126';
const dyes=[
  ['335343','557753','8faf61'],['86302c','b74b32','e88144'],
  ['29435c','3b6a78','74a2a1'],['a65522','df8a21','f7bd43'],
  ['592538','833859','bb6070'],['49505e','767984','b0aca5']
];
const hair=[
 ['36212a','543029','774032'],['48272c','743f2e','995336'],
 ['653126','a5502b','d77a3d'],['271f2b','392830','634037'],
 ['6b5c5a','ad9480','dfc6a7'],['42323b','6f554c','997461']
];
const peach=['ffce9c','e9905c','f48e62'],tan=['e89f69','bb6645','db684e'];
// coat, hair, features, height, build
const cast=[
 [0,0,'braid',.99,1], [1,1,'tousled',1.02,.96], [2,4,'beard',1.02,1.15],
 [3,4,'moustache',1.05,1.05], [4,3,'bun',.96,.95], [5,2,'longbeard',1.02,1.14],
 [1,2,'stubble',1.05,1.04], [2,1,'bob vet',1,.98], [3,0,'longbeard plaid',1.07,1.2],
 [4,0,'tail',.98,1], [5,5,'goatee',1.04,.99], [0,4,'whitebeard',1,1.2],
 [2,4,'braid',1.02,1], [3,3,'bob glass',.98,.97], [4,2,'beard',1.02,1.1],
 [5,2,'tail snow helmet',.99,1.02], [0,1,'tousled snow',1.03,1], [1,1,'longbeard snow',1.08,1.14],
 [3,0,'braid maple',.98,.99], [4,5,'bun pencil',1,.96], [5,4,'longbeard hive',1.02,1.09],
 [0,4,'scar stubble',1.06,1.14], [1,3,'tail',1.01,1], [2,2,'kerchief bun',.98,1.03]
];
function resident(i){
 const [dye,hue,style,height,build]=cast[i],role=i%3;
 const [shade,coat,trim]=dyes[dye],[root,lock,sheen]=hair[hue];
 const [skin,under,blush]=[3,5,6,9,11,15,17,19,21,23].includes(i)?tan:peach;
 const has=part=>style.split(' ').includes(part);
 const rig=group(null,'Resident'+i);
 rig.scale.set(.032*build,.032*height,.032*build);
 const waist=group(rig,'Waist',0,15,0),head=group(waist,'Head',0,18,0);
 const feet=vox(rig,'Leather boots');
 const body=vox(waist,'Jacket',0,-15,0);
 for(let s of [-1,1]){
   const x=s<0?-8:1;
   feet.b(x,5,-3,x+7,17,4,shade,1).b(x,6,2,x+6,14,4,'544039',1)
    .b(x,2,-4,x+7,9,4,leather,1).b(x,7,-4,x+7,9,4,seam,1)
    .b(x,1,-4,x+8,5,7,'5b3329',2).b(x,3,2,x+7,5,7,seam,1)
    .b(x,0,-4,x+8,2,7,dark,1);
 }
 feet.build();
 body.b(-9,14,-6,9,20,7,shade,2).b(-9,19,-6,9,29,7,coat,2)
  .b(-8,29,-6,8,32,6,trim,2).b(-6,30,-4,6,34,6,under,1)
  .b(-1,19,6,1,31,7,shade).b(-9,16,-6,9,19,7,leather,2)
  .b(-2,16,6,2,19,8,gold).b(-1,17,7,1,18,8,seam);
 for(const y of [20,23,26])body.at(0,y,7,gold);
 for(const s of [-1,1]){
   const x=s<0?-7:3;
   body.b(x,21,6,x+5,26,8,shade,1).b(x,24,6,x+5,26,8,trim)
    .at(x+2,24,8,light).b(x-1,29,-4,x+5,31,4,trim,1);
 }
 if(role===0||has('snow')){
   const r=has('snow')?'e3bf92':i===18?'cd3723':'e27a26';
   body.b(-9,29,-7,9,32,8,r,3).b(-6,28,6,6,31,9,r,2)
    .b(-2,25,7,2,31,9,has('snow')?rust:'fba639',1)
    .b(-9,30,0,-8,32,4,has('snow')?paper:'ffb437');
 }else if(role===1){
   body.b(-4,27,6,4,31,7,paper).b(-2,25,6,2,28,7,paper);
   for(const s of [-1,1]){
     const x=s<0?-6:4;
     body.b(x,24,6,x+2,31,8,leather).b(x,29,-4,x+2,32,6,seam);
     if(has('vet'))body.b(x,21,7,x+1,30,8,steel).b(x-1,20,7,x+2,23,9,'98b3b9');
   }
   if(has('glass'))body.b(-4,21,8,4,25,11,steel).b(-4,22,9,4,23,12,dark);
 }else{
   body.b(-8,12,5,8,24,8,'88432a',2).b(-7,18,7,7,21,9,seam,1);
   for(const x of [-7,4])body.b(x,21,6,x+3,32,8,seam).b(x,26,7,x+3,28,9,gold)
    .b(x,29,-6,x+3,32,6,leather);
   if(has('plaid'))for(const y of [20,25,28])body.b(-9,y,-4,-8,y+1,6,leather);
   if(has('hive'))body.b(-9,26,-6,9,33,8,'bfac91',3).b(-7,28,7,7,30,9,paper);
   if(has('kerchief'))body.b(-11,14,-12,10,28,-5,oak,2).b(-12,26,-13,11,29,-4,leather,2);
 }
 body.build();
 const face=vox(head,'Face',0,-33,0);
 face.b(-6,31,-4,6,34,7,under,2).b(-8,32,-6,8,42,8,skin,3)
   .b(-6,34,5,6,40,8,skin).b(-7,39,-6,7,43,7,under,2);
 for(const s of [-1,1]){
   const x=s<0?-10:7;
   face.b(x,34,0,x+3,38,4,under,1).b(x,35,2,x+3,37,4,blush,1);
   face.b(s<0?-6:4,34,7,s<0?-4:6,35,8,blush);
 }
 const eyes=group(head,'Eyes',0,3.65,8.05);
 const pupil=vox(eyes,'Blink',0,0,0,.5);
 for(const x of [-10,6])pupil.b(x,-3,-1,x+4,3,2,'361f23').at(x+1,2,1,'ffe7b4');
 pupil.build();
 const lip=group(head,'Mouth',.3,.5,8.08);
 vox(lip,'Smile').b(-2,-1,0,2,1,1,'833426').b(-1,-1,0,1,0,1,blush).build();
 face.b(-9,36,-8,9,45,6,lock,3).b(-9,33,-9,9,38,0,root,3)
  .b(-8,32,-8,8,36,-3,root,2).b(-9,39,-6,9,45,8,lock,3)
  .b(-9,40,-7,9,46,7,lock,3).b(-7,45,-6,7,48,6,sheen,3);
 for(const s of [-1,1]){
   const x=s<0?-9:6;
   face.b(x,35,4,x+3,42,6,root).b(x+1,36,4,x+2,41,7,lock);
   face.b(x,40,-4,x+3,44,1,sheen).b(x,39,1,x+3,43,3,lock);
 }
 if(has('bob'))face.b(-10,31,-8,10,44,5,lock,2).b(-10,30,-6,-7,39,6,root,1)
   .b(-9,38,3,-6,44,8,sheen,1).b(-7,39,6,6,42,9,root,1);
 if(has('tousled')||has('pencil')){
   for(let j=0;j<6;j++){
     const x=-10+j*3,h=[41,40,39,40,38,39][j];
     face.b(x,h,5,x+4,h+6,9,lock,1).b(x,h+2,6,x+2,h+5,9,sheen,1)
      .b(x+1,h+4,-3,x+5,h+8,5,lock,2).b(x+1,h+7,-2,x+3,h+9,4,sheen,1);
   }
 }
 if(has('bun'))face.b(-6,39,-15,5,49,-6,lock,3).b(-4,45,-14,3,50,-8,sheen,2);
 if(has('pencil'))face.b(-9,46,-11,6,47,-9,gold).b(-10,46,-11,-8,47,-9,'ed8865');
 if(has('tail'))face.b(-5,38,-13,5,42,-7,root,1).b(-7,25,-15,1,41,-10,lock,2)
   .b(-8,22,-16,-2,34,-12,root,1).b(-7,29,-16,-6,37,-12,sheen);
 if(has('braid')){
   for(let j=0;j<5;j++){
     const z=-5+j*2,y=36-3*j,x=-10+(j%2);
     face.b(x,y,z,x+5,y+5,z+5,root,1).b(x-1,y+1,z+1,x+2,y+4,z+4,lock,1).at(x-1,y+3,z+2,sheen);
   }
   face.b(-10,23,3,-6,25,7,shade).b(-10,20,4,-7,23,7,sheen);
 }
 if(style.includes('beard')||has('stubble')||has('goatee')||has('moustache')){
   const c=has('whitebeard')?'e4d2b8':lock;
   if(!has('stubble')){
     face.b(-5,34,7,5,35,9,c,1).b(-5,33,7,-2,35,9,c).b(2,33,7,5,35,9,c);
     if(!has('goatee'))face.b(-1,35,7,1,36,9,under);
   }
   if(style.includes('beard')){
     const low=has('longbeard')?27:30;
     face.b(-7,low,-3,7,33,9,c,3).b(-8,31,0,-4,36,6,c,1)
       .b(-8,31,3,-4,35,7,sheen,2).b(-6,31,3,-3,34,8,c,1)
       .b(-4,low+1,7,-2,32,9,sheen).at(3,low+2,8,sheen)
       .b(-4,low-1,2,4,low+1,7,c,1);
   }else if(has('stubble'))face.b(-6,31,0,6,33,7,root,2).at(-5,33,7,lock).at(-4,32,7,lock);
   if(has('goatee'))face.b(-3,30,4,3,33,8,lock,1);
 }
 if(has('scar'))face.b(-6,36,7,-5,40,8,'ae5c48');
 if(role===1){
   const g=vox(head,'Glasses',0,-33,0);
   // A single voxel is enough for the wire rims. Bring the eyes forward
   // behind the lenses so neither the brim nor the hair obscures the gaze.
   eyes.position.z=9.21;
   const rim=[4,7,10,22].includes(i)?'754b3a':'412930';
   for(const x of [-8,1])g.b(x,39,9,x+7,40,10,rim).b(x,33,9,x+7,34,10,rim)
    .b(x,34,9,x+1,39,10,rim).b(x+6,34,9,x+7,39,10,rim)
    .b(x+1,34,8,x+6,39,9,'ffe2b8').at(x,38,9,oak).at(x+1,38,9,'fffddd')
    .at(x+1,37,9,'ffecd3').at(x+2,38,9,'c6efee');
   g.b(-1,37,9,1,38,10,rim).b(-10,37,1,-8,38,9,rim).b(-9,37,8,-7,38,10,rim).build();
 }
 face.build();
 const hat=vox(head,'Hat',0,-33,0);
 if(role===0&&!has('helmet')){
   hat.b(-14,40,-12,14,41,14,leather,6).b(-14,41,-12,14,42,14,trim,6)
    .b(-10,42,-9,10,46,10,coat,4).b(-9,46,-8,9,49,9,coat,4)
    .b(-8,49,-7,8,50,8,trim,4).b(-10,42,-9,10,44,10,leather,4)
    .b(-5,43,9,-1,47,11,seam,1).b(-4,44,10,-1,46,11,light).at(-4,46,10,gold);
   if(has('maple')||i===6)hat.ink(-10,48,-4,['..a.b.','b.aaa.','aaaaab','.aaa..','..b...'],has('maple')?{a:'ef4223',b:rust}:{a:'718b40',b:'fbbb55'},'Z');
 }else if(role===2||has('helmet')){
   hat.b(-10,40,-10,10,46,9,coat,4).b(-9,45,-9,9,49,8,coat,4)
    .b(-7,49,-7,7,50,6,trim,3).b(-11,40,-10,11,44,10,shade,4)
    .b(-11,41,-10,11,44,10,trim,4);
   if(has('helmet'))hat.b(-11,42,-8,11,45,10,dark,3).b(-9,41,6,9,47,12,steel,2)
     .b(-7,42,9,7,46,12,seam,1).b(-6,45,10,3,46,12,light).b(-2,42,10,2,44,12,steel);
   else if(has('kerchief'))hat.b(-7,35,-14,6,42,-6,coat,3).b(-12,41,-3,-10,44,2,gold,1)
     .at(-11,44,0,paper).at(-11,45,2,light);
   else if(has('hive'))hat.b(-10,40,3,10,42,13,trim,3);
   else hat.b(-8,41,7,-4,44,10,leather,1).b(-7,42,8,-4,43,10,gold);
 }else if(i===4||i===22)hat.b(-7,40,6,1,45,9,lock,2).b(-8,38,5,-5,42,8,root,1);
 if(hat.cells.size)hat.build();
 const arms=[-1,1].map(s=>{
   const upper=group(waist,'Upper'),lower=group(waist,'Lower'),hand=group(waist,'Palm');
   vox(upper,'Sleeve').b(-3,-8,-3,4,1,4,coat,2).b(-3,-2,-3,4,0,4,trim,2).build();
   vox(lower,'Cuff').b(-3,-7,-3,3,1,3,coat,1).b(-3,-7,-3,3,-5,3,shade,1)
    .b(-3,-6,-3,3,-5,3,trim,1).build();
   vox(hand,'Fingers').b(-2,-2,-2,3,3,3,under,1).b(-2,-1,-2,3,3,3,skin,1)
    .b(-2,0,2,1,3,4,skin,1).build();
   if(s>0&&role===1){
     const cover=vox(hand,'Notes');
     cover.b(-9,-4,-4,2,6,-2,leather).b(-8,-3,-4,1,5,-2,paper)
      .b(-5,4,-4,-2,6,-2,gold).b(-7,1,-4,0,2,-2,oak).b(-7,-1,-4,-2,0,-2,oak);
     cover.build();
   }
   return {s,hand,upper,lower};
 });
 if(role===0)vox(rig,'Walking staff').b(7,0,11,9,37,13,seam)
   .b(7,34,11,9,38,13,oak).b(7,29,11,9,31,13,gold).b(7,2,11,9,5,13,steel).build();
 function pose(frame){
   const speaking=frame<24,busy=frame>=36&&frame<56,turning=frame>=56;
   const u=speaking?frame/24:busy?(frame-36)/20:turning?0:(frame-24)/12;
   const a=TAU*u,breathe=sin(a),pulse=sin(PI*u)**2;
   const beat=speaking?pulse*(.76+.24*cos(a*2)):0;
   // Look along the trail, read the field notes or adjust the apron.
   // Each small action starts and ends on the resting pose.
   const duty=busy?pulse:0,scan=role===0?duty:0,read=role===1?duty:0,tie=role===2?duty:0;
   waist.rotation.set(.018+beat*.062+.08*read+.12*tie,.04-.09*beat-.19*scan,.014*breathe+.04*tie,'YXZ');
   waist.position.y=15+.32*breathe;
   head.rotation.set(-.09+.10*beat+.022*sin(2*a)+.32*read+.25*tie-.09*scan,
     (role===1?-.025:.13)-.04*breathe-.56*scan-.22*read,.028*breathe+.07*beat-.08*read,'YXZ');
   eyes.scale.y=(speaking?frame===17:frame===32||frame===50)?.1:1;
   lip.scale.y=speaking&&frame%3===1?.87:.33;
   for(const {s,hand,upper,lower} of arms){
     const dest=s<0?V(-10+6*tie+4*read,14+8.5*beat+.46*breathe+8*read+6*tie,4+9.8*beat+10*read+6*tie):
       role===0?V(8,21,12):role===1?V(7-2*read,21+beat+6*read,13+2*read):V(10-7*tie,14+beat+5*tie,4+6*tie);
     dest.y-=waist.position.y;
     dest.applyQuaternion(waist.quaternion.clone().invert());
     reach(upper,lower,V(s*9,12,0),dest,V(s*.72,-1,-.75),7.8,7.8,7.7,7.5);
     hand.position.copy(dest);hand.rotation.x=role===1&&s>0?-.53-.36*read:-.07;
   }
   rig.updateMatrixWorld(true);
   return turning?-(frame-56)*51/8:-51+2*sin(a);
 }
 return {rig,pose};
}
// Keep the field poses in columns 0..63. With the hunter now free to
// stand above or below the speaker, add two foreshortened speaking views
// and the two intermediate turns between the side and rear views.
export const frames=96,rows=cast.length,size=64;
function renderPose(model,id){
 if(id<64)return miniature(model.rig,model.pose(id));
 if(id===79||id===80){
   model.pose(0);
   return miniature(model.rig,id===79?-83:-116);
 }
 const rear=id>=81,index=id-(rear?81:64);
 const frame=index<12?index*2:[24,27,33][index-12];
 const yaw=model.pose(frame);
 return miniature(model.rig,yaw+(rear?-96:43));
}
export function strip(i,sample=false){
 const model=resident(i),out=document.createElement('canvas');
 const ids=sample?[0,11]:Array.from({length:frames},(_,k)=>k);
 out.width=64*ids.length;out.height=64;
 const g=out.getContext('2d');
 for(let n=0;n<ids.length;n++){
   const frame=renderPose(model,ids[n]);
   // Pivot is (64,76) in the render and (32,60) in its runtime tile.
   for(let y=0;y<frame.height;y++)for(let x=0;x<frame.width;x++){
     if(frame.data[(x+y*frame.width)*4+3]&&(x<=32||x>=95||y<=16||y>=79))
       throw Error('Clipped resident '+[i,ids[n],x,y]);
   }
   g.putImageData(frame,64*n-32,-16,32,16,64,64);
 }
 model.rig.traverse(o=>o.geometry?.dispose());
 return out.toDataURL().split(',')[1];
}
