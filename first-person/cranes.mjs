import {vox,group,sin,cos,TAU} from '../art/hunter/voxel.mjs';

// Bodies and flight feathers share the same axis as the ground mammals.
// The live census now supplies the pair on the southern reed beds.
function crane(body,[black,ink,ash,ice,white]){
 const wing=vox(body,'Mantle');
 wing.b(-5,-3,-10,5,6,9,ash,3).b(-6,0,-9,6,6,8,ice,3)
 .b(-4,4,-9,4,8,8,white,2).b(-4,1,-14,4,4,-6,ink,2)
 .b(-3,0,-17,3,2,-9,black,1).b(-4,-1,6,4,7,11,ice,2);
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const a=s>0?4:-7,t=5-j*4;
  wing.b(a,-1,t-5,a+3,6-Math.floor(j*.5),t, j>2?ink:ice,1)
   .b(a,1,t-5,a+3,6-Math.floor(j*.5),t,j>3?black:j>2?ash:white,1)
 }
 wing.build();
 const neck=group(body,'Neck',0,5,7);
 vox(neck,'Throat').b(-2,0,0,2,13,4,white,1).b(-1,8,-1,2,22,2,white)
 .b(-1,1,3,2,13,5,ink).b(-1,12,1,2,22,3,black).b(-1,13,-1,0,22,1,ash).build();
 const head=group(neck,'Head',0,21,1);
 const bill=vox(head,'Red cap');
 bill.b(-2,0,-2,3,5,4,white,1).b(-2,4,-2,3,6,2,'cc3322',1)
  .b(-1,0,1,2,3,6,black).b(-1,1,5,2,3,13,'ba9959')
  .b(0,2,12,1,3,16,'e8b851').b(-2,1,1,3,4,4,ink)
  .at(2,3,2,'ffe27b').at(-2,3,2,'ffe27b').build();
}

function mallard(body,[black,ink,ash,ice,white],rare){
 const bottle=rare?ink:'145444',green=rare?ash:'29775a';
 const bronze=rare?ink:'713426',rust=rare?ash:'9e5536',gold='f8c34a';
 const v=vox(body,'Folded wings');
 v.b(-6,-4,-10,6,4,8,ash,3).b(-5,-5,-8,5,1,8,white,3)
  .b(-5,-4,4,5,5,10,bronze,2).b(-4,-2,6,4,4,11,rust,2)
  .b(-4,1,-11,4,5,5,ink,2).b(-3,3,-10,3,6,5,ash,2)
  .b(-4,0,-15,4,3,-9,black,1).b(-2,2,-15,2,4,-12,white)
  .b(-1,3,-15,1,6,-13,black);
 for(const s of [-1,1]){
   const x=s===1?4:-6;
   v.b(x,-2,-10,x+2,3,4,ice,1).b(x,0,-10,x+2,4,-2,ash)
    .b(x,-1,-9,x+2,2,-3,white).b(x,0,-8,x+2,2,-4,rare?ink:'344c9d')
    .b(x,2,-6,x+2,3,-2,ice).b(x,1,-3,x+2,4,3,ash,1);
   for(let j=0;j<4;j++)v.at(x+(s>0?1:0),3-j%2,-2+j,ice);
 }
 v.build();
 const neck=group(body,'Neck',0,2,6);
 vox(neck,'Collar').b(-3,0,-3,3,5,4,bronze,1).b(-3,4,-2,3,6,4,white,1)
  .b(-3,6,-3,3,10,4,bottle,1).build();
 const head=group(neck,'Head',0,8,1);
 const bill=vox(head,'Emerald hood');
 bill.b(-4,-1,-4,4,6,4,bottle,2).b(-3,3,-3,3,7,4,green,1)
  .b(-3,0,2,3,5,5,green,1).b(-3,0,4,3,2,11,gold,1)
  .b(-2,0,10,2,1,11,black).b(-2,-1,5,2,0,10,'cc7b23')
  .b(-2,5,-3,2,7,4,rare?ice:'378b69',1).b(-2,2,4,2,3,7,'ffda65')
  .at(1,2,5,'733c24').at(-2,2,5,'733c24');
 for(const x of [-4,2]){
   bill.b(x,2,2,x+2,4,4,'211725').at(x<0?x:x+1,3,3,white)
     .b(x,4,-2,x+2,5,3,green);
 }
 bill.build();
}

function swan(body,[black,ink,ash,ice,white]){
 const feathers=vox(body,'Plumes');
 feathers.b(-7,-5,-12,7,5,10,ice,3).b(-6,-4,-9,6,6,12,white,3)
 .b(-5,0,-16,5,4,-5,ice,2).b(-3,2,-18,3,5,-11,white,1);
 for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=s>0?5:-8,z=4-i*3;
   feathers.b(x,-2,z-4,x+3,5+i,z+4,i%2?ice:white,1)
    .b(x,2,z-5,x+3,6+i,z,white,1);
 }
 feathers.build();
 const neck=group(body,'Neck',0,2,9);
 const throat=vox(neck,'Throat');
 for(let i=0;i<23;i++){
   const z=Math.round(2+3*sin(i*.3)),r=i<6?3:2;
   throat.b(-r,i,z-r,r,i+1,z+r,white).b(-1,i,z-r,1,i+1,z-r+1,ice);
 }
 throat.build();
 const head=group(neck,'Head',0,22,3);
 vox(head,'Mask').b(-3,-2,-3,3,5,5,white,2).b(-3,-1,3,3,3,6,black,1)
   .b(-2,0,4,2,3,7,'251d21').b(-2,-2,5,2,1,12,'e56822',1)
   .b(-1,-3,10,1,-1,12,black).b(-1,1,6,1,2,9,'ff9337')
   .at(-3,1,4,'f1d48a').at(2,1,4,'f1d48a').build();
}

function pheasant(body,[black,ink,ash,ice,white],rare){
 const wing=vox(body,'Copper wings');
 wing.b(-6,-5,-9,6,6,8,ash,3).b(-5,-3,4,5,6,10,ink,2)
   .b(-5,1,-11,5,6,4,ice,2);
 for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=s>0?4:-7,z=4-i*3;
   wing.b(x,-1,z-5,x+3,4,z+2,i%2?ink:ash,1)
    .b(x,2,z-4,x+3,5,z+1,i%2?ash:ice,1)
    .at(x+(s>0?2:0),1,z,white);
 }
 wing.build();
 const tail=vox(body,'Tail');
 for(let i=0;i<29;i++){
   const z=-9-i,y=2+Math.floor(i*.27),w=i<8?4:i<20?3:i<25?2:1;
   tail.b(-w,y,z,w,y+2,z+1,i%4===2?black:i%4===1?ink:ice);
 }
 tail.build();
 const neck=group(body,'Neck',0,3,6),green=rare?ash:'155247';
 vox(neck,'Collar').b(-3,-1,-3,3,7,4,ash,1).b(-3,5,-2,3,7,4,white,1)
   .b(-3,7,-3,3,12,4,green,1).build();
 const head=group(neck,'Head',0,11,1),hood=vox(head,'Hood');
 hood.b(-3,-2,-4,3,5,5,green,2).b(-1,0,4,1,2,9,white)
   .b(-2,1,4,2,3,7,ice,1);
 for(const x of [-4,2])hood.b(x,-1,0,x+2,4,4,rare?ink:'bb3322',1)
   .b(x,2,2,x+2,3,4,black).at(x<0?x:x+1,2,3,'ffd349')
   .b(x,3,-6,x+2,5,-2,green).b(x,4,-8,x+2,6,-5,black);
 hood.build();
}
export function bird(kind,coat){
 const long=kind==='crane';
 const ramp=coat==='silk'?['20161e','5c4d3c','bc9555','e8c883','fff3c7']:
   coat||kind==='swan'||kind==='pheasant'?Fauna.ramp(kind,coat):long?['191929','292631','a6b5af','dce3d3','fff8db']:
     ['201f25','675850','aaa694','d4cfb8','fff6dc'];
 const [black,ink,ash,ice,white]=ramp;
 const rig=group(null,kind),h=long?25:10,body=group(rig,'Plumage',0,h,0);
 ({crane,duck:mallard,swan,pheasant})[kind](body,ramp,coat);
 for(const s of [-1,1]){
   const foot=group(rig,'Foot'+s,s*(long?3:2),h,s*2),leg=vox(foot,'Webbing');
   if(long)leg.b(0,-h,0,1,0,1,black).b(-1,-12,0,1,-10,2,ink)
    .b(-1,-7,-1,2,3,2,ash).b(-1,-4,-1,2,4,2,ink).b(-1,-h,0,1,-h+1,4,black);
   else leg.b(-1,-h,-1,1,0,1,'e28923').b(-2,-h,0,2,-h+1,5,'ffa931',1);
   leg.build();
   const arm=group(body,'Wing'+s,5*s,3,0),v=vox(arm,'Flight');
   const count=long||kind==='swan'?9:5;
   for(let j=0;j<count;j++){
    const u=s>0?j*5:-j*5-5;
    v.b(u,0,-9-j*.5|0,u+5,2,8-(j>count-4?j-count+4:0),long?j>6?ash:white:ice)
      .b(u,-1,-12-j*.5|0,u+4,1,-6,j>=count*.45?black:ice)
   }
   v.build();arm.visible=false
 }
 return rig
}
export function poseBird(rig){
 const get=n=>rig.getObjectByName(n);
 const body=get('Plumage'),neck=get('Neck'),head=get('Head'),feet=[get('Foot-1'),get('Foot1')];
 const wings=[get('Wing-1'),get('Wing1')],long=rig.name==='crane'||rig.name==='swan';
 return (t,w,g,alert,look,cycle,lift,fold,flight)=>{
   const peck=(.71+.29*cos(t*2.5))*g+.3*fold;
   body.rotation.x=.05+.19*peck;
   neck.rotation.set(.04+.07*sin(t)+peck+flight*1.3,-.13+.13*cos(t*2),.038*sin(t*.52));
   head.rotation.set(.04+.68*peck-1.26*flight,.39*sin(t*1.28)+.42*look,0);
   for(let i=0;i<2;i++){
     const s=i?1:-1;
     wings[i].visible=flight>.02;
     wings[i].rotation.z=s*(.18+.84*sin(t*(long?8.8:19))+.84*(1-flight));
     feet[i].rotation.x=flight*1.48+fold*1.21+.38*w*s*sin(cycle*TAU);
   }
 }
}
