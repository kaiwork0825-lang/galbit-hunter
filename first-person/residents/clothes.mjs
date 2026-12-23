import {group,vox} from '../../art/hunter/voxel.mjs';

export const ink='30232b',hide='693923',seam='a76539',oak='bc7843',gold='e7a43a',light='ffda72',
 paper='ffe4bb',linen='edd0a1',iron='434553',steel='859395',rope='eab773',rust='b53e26';

// Common fastenings. All garment coordinates are in the standing pose,
// from 0 at ground level to 32 at the shoulders.
export function belt(b,y,z=8,c=hide){
 b.b(-9,y,-7,9,y+3,z,c,2).b(-2,y,z-1,2,y+3,z+1,gold)
  .b(-1,y+1,z,1,y+2,z+1,c)
}
export function bag(b,x,y,z,w,h,base=hide,flap=seam){
 const mid=x+Math.floor(w/2);
 b.b(x,y,z-3,x+w,y+h,z+2,base,1)
  .b(x,y+h-2,z-1,x+w,y+h,z+3,flap,1)
  .b(mid-1,y+h-3,z+1,mid+1,y+h-1,z+3,base)
  .at(mid,y+h-2,z+3,light)
}
export function collar(b,c,edge){
 b.b(-9,28,-7,9,32,7,c,3).b(-7,27,5,7,31,9,c,2)
  .b(-5,27,8,4,28,9,edge)
}
export function straps(b,c,edge,z=8){
 for(const x of [-7,4]){
   b.b(x,20,5,x+3,32,z,c).b(x,29,-7,x+3,32,6,c)
    .b(x,26,z-1,x+3,28,z+1,edge).at(x+1,26,z,c)
 }
}
export function shoulderBag(b,side,y,c=hide,flap=seam){
 for(let k=0;k<15;k++){
   const x=side*(k-7);
   b.b(x-1,29-k,6,x+2,32-k,9,c).at(x,30-k,9,k===5?light:flap)
 }
 bag(b,side<0?-11:4,y,8,7,7,c,flap)
}
export function pack(b,w,h,base,flap){
 b.b(-w,15,-11,w,15+h,-5,base,2).b(1-w,17,-13,w-1,11+h,-9,base,1)
  .b(-w,11+h,-13,w,16+h,-6,flap,2).b(-w+1,13+h,-13,w-1,14+h,-12,base);
 for(const x of [-5,3])b.b(x,17,-14,x+2,15+h,-10,hide).b(x,10+h,-15,x+2,12+h,-13,gold)
}
export function jacket(b,p){
 const {cloth,shade,skin}=p;
 b.b(-7,12,-4,7,16,5,p.pants,1)
  .b(-8,14,-5,8,20,6,shade,2).b(-8,18,-6,8,30,7,cloth,2)
  .b(-7,29,-5,7,32,5,cloth,2).b(-5,30,-4,5,34,5,skin[1],1)
}

// Boot top, leather, binding and toe profile. The two soles keep their
// independent pivots when a resident steps around to greet the hunter.
const shoes=[
 [10,'463828','997340',1],[6,'864229','c08548',2],[12,'182934','435263',1],
 [12,'332c2f','efa627',0],[9,'4c343a','995a57',2],[14,'2d3533','788369',0],
 [8,'563324','956046',1],[6,'313a41','669084',2],[8,'4a2d24','cc852f',0],
 [7,'52262e','b34e47',2],[7,'56392e','95734e',1],[5,'542d1f','bb7a41',0],
 [11,'252c39','9c7030',1],[8,'8b4a2a','dba349',2],[13,'382933','955346',1],
 [11,'47404b','de6d36',2],[10,'423331','b59c61',1],[12,'482b28','b17142',0],
 [7,'663829','b06125',1],[8,'3e2a2c','a37156',2],[9,'695140','ceb48c',0],
 [14,'242a24','5e623d',0],[9,'2b2b37','763739',2],[7,'463127','b58344',1]
];
function boot(node,i,p,side){
 const [top,c,band,r]=shoes[i],x=side<0?-8:1;
 const b=vox(node,side<0?'Left sole':'Right sole');
 b.b(x,5,-3,x+7,17,4,p.pants,1).b(x,14,-4,x+7,18,4,p.pants,1)
  .b(x,2,-4,x+7,top,4,c,1).b(x,top-2,-4,x+7,top,4,band,1)
  .b(x,1,-4,x+8,5,7,c,r).b(x,0,-4,x+8,2,7,ink,r);
 if(top<=8){
   b.b(x+1,4,3,x+6,top+1,5,c,1);
   for(let y=4;y<=top;y+=2)b.b(x+2,y,4,x+6,y+1,5,band);
   if([1,6,8,10,18].includes(i))b.b(x+1,10,3,x+6,13,5,p.shade,1)
 }else if(i!==3&&i!==12)b.b(x,5,-4,x+7,6,5,band,1).at(x+(side<0?1:5),5,4,gold);
 if(i>=15&&i<=17)b.b(x-1,top-1,-5,x+8,top+1,5,linen,2).b(x,2,5,x+8,4,8,iron,1);
 b.build().scale.z=p.depth/p.width
}
function arms(waist,i,p,side){
 const upper=group(waist,'Upper'),lower=group(waist,'Lower'),hand=group(waist,'Palm');
 const a=vox(upper,'Sleeve'),b=vox(lower,'Cuff'),f=vox(hand,'Fingers');
 const {edge,shade,cloth,skin}=p;
 const shirt=[1,4,10,19].includes(i)?linen:i===2?'34435b':i===18?'47603e':cloth;
 const wide=[3,5,9,11,15,16,17,18,20].includes(i);
 const rolled=[1,2,5,6,7,8,14,19,23].includes(i);
 a.b(-3,-8,-3,4,1,4,shirt,2).b(-3,-2,-3,4,0,4,wide?shade:cloth,2);
 if(wide)a.b(-4,-6,-4,4,1,4,cloth,2);
 b.b(-3,-7,-3,3,1,3,rolled?skin[0]:shirt,1);
 if(rolled)b.b(-4,-3,-3,4,0,4,i===2?paper:i===7?'97c2ac':shirt,2).b(-3,-3,-3,3,-2,4,shade,1);
 else b.b(-3,-7,-3,3,-5,3,shade,1).b(-3,-6,-3,3,-5,3,edge,1);
 if(i===2||i===14)for(const y of [-7,-4])a.b(-3,y,-3,4,y+1,4,i===2?paper:edge,2);
 if(i===8){
   for(const y of [-7,-3])a.b(-3,y,-3,4,y+2,4,shade,2);
   a.b(-1,-8,3,1,0,4,hide).b(-3,-8,-1,4,0,1,shade)
 }
 if(i===7&&side<0||i===15&&side>0){
   const x=side<0?-4:3;
   a.b(x,-6,-2,x+2,-1,3,paper).b(x,-4,-1,x+2,-3,2,rust).b(x,-5,0,x+2,-2,1,rust)
 }
 if([0,3,6,12,16,21].includes(i))a.b(-3,-5,-3,4,-4,4,i===12?gold:edge,2);
 if(i===17||i===20)b.b(-4,-7,-4,4,-4,4,i===17?linen:'b06820',2);
 const glove=({3:'54402c',8:'94552b',9:'632e32',12:'452f2e',15:'473440',16:'65452c',17:'64362b',20:'d88d28',21:'3e3825',22:'352835'})[i];
 f.b(-2,-2,-2,3,3,3,glove?shade:skin[1],1).b(-2,-1,-2,3,3,3,glove||skin[0],1)
  .b(-2,0,2,1,3,4,glove||skin[0],1);
 if([8,9,22].includes(i))f.b(-2,-2,-1,3,-1,3,skin[0],1);
 a.build();b.build();f.build()
}
export function limbs(rig,waist,i,p){
 const boots=group(rig,'Leather boots');
 for(const side of [-1,1]){
   boot(boots,i,p,side);
   arms(waist,i,p,side)
 }
}
