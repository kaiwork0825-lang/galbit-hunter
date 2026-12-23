import {group,vox} from '../../art/hunter/voxel.mjs';
import {haircut,headwear} from './hair.mjs';

// Half-size blocks keep the small expressions legible in conversation.
// Face coordinates start at the neck. The front of each cheek is z=16.
const ink='34212a',glint='fff1c8',lip='84382a';
const faces=[
 // cheek half-width, chin, eye spacing, eye height, expression
 [14,10,7,6,'soft'],[15,10,8,5,'eager'],[16,13,8,3,'laugh'],
 [15,12,7,5,'stern'],[14,9,7,5,'happy'],[16,14,8,3,'laugh'],
 [15,10,7,5,'soft'],[14,10,7,6,'calm'],[17,14,9,3,'laugh'],
 [14,9,7,6,'happy'],[15,11,7,4,'eager'],[17,13,8,3,'laugh'],
 [14,11,7,6,'calm'],[15,10,8,5,'soft'],[16,12,8,3,'laugh'],
 [14,9,7,5,'calm'],[15,11,8,5,'eager'],[16,13,8,5,'stern'],
 [14,9,7,6,'soft'],[15,10,8,4,'soft'],[16,12,8,3,'laugh'],
 [16,14,8,4,'scowl'],[14,10,7,6,'alert'],[15,11,7,3,'laugh']
];

// Optical centres follow the eyes. Leave the lenses clear so skin, eye
// shape and blinking survive the side angles of the first-person camera.
function spectacles(f,i,space){
 const [rim,h,cut,weight]=i===1?['38212a',5,1,2]:['632f23',5,3,1];
 const y=8;
 for(const sign of [-1,1]){
   const x=sign*space,r=space-(i===1?1:2);
   for(let u=-r;u<=r;u++)for(let v=-h;v<=h;v++){
     const a=r-Math.abs(u),b=h-Math.abs(v);
     if(a+b<cut||a>=weight&&b>=weight&&a+b>=cut+Math.max(2,weight))continue;
     f.at(x+u,y+v,18,rim)
   }
   f.b(x-r+cut+1,y+h,19,x-r+cut+3,y+h+1,20,'ffe6ad');
   f.b(sign*15,y,3,sign*15+1,y+2,19,rim);
   const arm=x+sign*r;
   f.b(Math.min(arm,sign*15),y,17,Math.max(arm,sign*15)+1,y+2,19,rim);
 }
 f.b(-2,y+1,17,3,y+3,19,rim);
}

function expression(head,f,i,p){
 const [,,space,h,mood]=faces[i],smile=mood==='laugh',firm=mood==='scowl'||mood==='stern';
 const [root,lock]=p.hair;
 const eye=group(head,'Eyes',0,3.65,8.06),dot=vox(eye,'Blink',0,0,0,.5);
 for(const sign of [-1,1]){
   const x=sign*space;
   if(smile){
     const span=[5,14,23].includes(i)?3:4;
     dot.b(x-span+1,0,0,x+span-1,2,1,ink)
        .b(x-span,-1,0,x-span+2,1,1,ink).b(x+span-2,-1,0,x+span,1,1,ink);
     if(i===5||i===11||i===20)f.b(x-3,11,16,x+3,13,17,i===5?lock:'fff1ce')
   }else{
     const lo=-Math.floor(h/2),w=firm||i===16?4:3;
     dot.b(x-2,lo,0,x-2+w,lo+h,1,ink);
     if(!firm)dot.at(x-2,lo+h-1,0,glint);
     if([0,4,7,9,18,19,22].includes(i))dot.at(x+(sign<0?-3:1),lo+h-1,0,root);
     if(firm){
       for(let k=0;k<8;k++){
         const u=sign*(k+3),y=11+Math.floor(k/(mood==='scowl'?2:4));
         f.b(u,y,16,u+1,y+2,18,i===21?'58382c':root)
       }
     }else if(i===10)f.b(x-4,11,16,x+4,13,18,lock).b(x-3,12,17,x+3,13,18,'ab9277');
     else if(i===4||i===19){
       f.b(x-3,12,16,x+3,13,17,lock).at(x+sign*3,11,16,lock);
       if(i===19)dot.b(x-2,1,0,x+2,2,1,root)
     }else if(i===22)f.b(x-4,11,16,x+3,13,17,root).at(x-sign*3,10,16,root);
     else if(i===16){
       const y=sign<0?12:13;
       f.b(x-3,y,16,x+3,y+1,17,root).at(x+sign*3,y-1,16,root)
     }else if(i!==1&&i!==13)f.b(x-3,12,16,x+3,13,17,lock)
   }
 }
 dot.build();
 const mouth=group(head,'Mouth',i===12?.43:0,.12,8.7),m=vox(mouth,'Smile',0,0,0,.5);
 if(smile||mood==='eager'||mood==='happy'){
   const w=[5,8,14].includes(i)?6:smile?5:4;
   m.b(-w,-2,0,w,1,1,'742923').b(-w+1,-3,0,w-1,0,1,'632426')
    .b(-w+2,-3,0,w-2,-2,1,'cd5540');
   if(i!==23&&i!==4&&i!==9)m.b(-w+1,0,0,w-1,1,1,glint);
   if(i===5||i===14)m.b(-4,0,0,4,2,1,glint)
 }else if(mood==='alert')m.b(-2,-2,0,2,2,1,lip).b(-1,-1,0,1,1,1,'542332');
 else{
   m.b(-3,-1,0,3,1,1,firm?'60312a':lip);
   if(firm||mood==='soft')for(const x of [-4,3])m.b(x,firm?-2:0,0,x+1,firm?0:2,1,lip)
 }
 // The lip outline is drawn in half blocks. Keep its vertical travel
 // in whole blocks so the existing closed-mouth pose stays at .33.
 m.build().scale.y=2
}

function whiskers(f,i,p){
 const [root,lock,light]=p.hair;
 function moustache(colour,length,drop){
   for(const side of [-1,1]){
     const x=side<0?-length:1;
     f.b(x,2,16,x+length-1,4,19,colour);
     const tip=side<0?-length:length-3;
     f.b(tip,2-drop,15,tip+3,3,18,colour)
   }
 }
 function beard(colour,h,w){
   f.b(-w,-h,-3,w,-1,16,colour,5).b(-w+3,-h-2,2,w-3,-h,14,colour,3)
    .b(-w+2,-h,13,w-2,-3,18,colour,2);
   for(const side of [-1,1]){
     const x=side<0?-w:w-5;
     f.b(x,-h+2,4,x+5,5,15,colour,2).b(x,-h+3,11,x+4,1,17,colour,1)
   }
 }
 if(i===2){
   beard('ab9080',6,14);moustache('998176',11,3);
   f.b(-8,-6,16,8,-4,18,'d6b598').b(-13,-2,14,-10,2,17,'e7c9a5')
 }else if(i===3)moustache('79524a',11,2);
 else if(i===5){
   beard(lock,9,15);moustache(root,11,4);
   f.b(-10,-8,12,-5,-4,18,'dcc0a5',1).b(-12,-6,10,-10,-3,17,'af9281').b(-4,-10,14,1,-7,17,light)
 }else if(i===6||i===21){
   for(let x=-12;x<=12;x+=3){
     const y=-3+(Math.abs(x)>8?2:0);
     f.b(x,y,14,x+2,y+(i===21?3:1),17,lock)
   }
   if(i===21){
     f.b(-7,-5,10,7,-3,17,'b88d71',1);moustache('976e57',8,4);
     for(let j=0;j<6;j++)f.b(-12+j,9+j,15,-10+j,11+j,17,'bb5342')
   }
 }else if(i===8){
   beard('714938',10,15);moustache(root,10,3);
   for(const [x,h] of [[-12,7],[-9,10],[-6,8],[3,11],[7,7],[10,8]])f.b(x,-h,12,x+2,-3,18,light,1);
   f.b(-5,-12,9,3,-8,17,'8a5b45',2)
 }else if(i===10){
   moustache('805c4d',7,1);
   f.b(-5,-7,8,5,-2,17,'826055',2).b(-3,-8,10,3,-4,17,light,1)
 }else if(i===11){
   beard(lock,5,10);moustache('ebc9a2',10,1);
   f.b(-6,-7,8,6,-4,18,light,2)
 }else if(i===14){
   beard(lock,5,13);moustache(root,10,3);
   f.b(-8,-7,8,8,-5,17,root,2).b(-6,-5,14,0,-4,17,light)
 }else if(i===17){
   beard('602d26',11,14);moustache(root,11,4);
   for(let k=-10;k<12;k+=4)f.b(k,-12+Math.floor(Math.abs(k)*.31),13,k+3,-4,18,k%3?lock:root);
   f.b(-5,-14,7,5,-10,15,root,2)
 }else if(i===20){
   beard(lock,8,14);moustache('f5deb9',11,3);
   f.b(-10,-8,10,10,-4,18,light,3).b(-6,-10,8,6,-7,16,lock,2)
 }
}

export function portrait(head,i,p){
 const f=vox(head,'Face',0,0,0,.5);
 const [w,jaw]=faces[i],[skin,shade,blush]=p.skin;
 f.b(-10,-9,-7,10,1,10,shade,4)
  .b(-jaw,-4,-6,jaw,2,16,skin,3)
  .b(1-w,-2,-11,w-1,8,16,skin,3)
  .b(-w,1,-12,w,18,16,skin,5)
  .b(1-w,12,-11,w-1,22,14,skin,5)
  .b(-12,1,11,12,14,16,skin);
 for(const s of [-1,1]){
   const x=s<0?-w-3:w-2;
   f.b(x,1,0,x+5,10,8,shade,2).b(x+1,3,5,x+4,8,9,blush,1);
   if([0,4,9,14,18,19,23].includes(i))f.b(x+1,0,5,x+4,3,8,'edb049',1).at(x+1,2,7,glint);
   const a=s<0?-12:8;
   if(![3,8,10,17,21].includes(i))f.b(a,3,15,a+4,5,16,blush);
   if([4,6,16,18].includes(i))f.at(a,4,15,'a84f2d').at(a+3,3,15,'b05937').at(a+2,5,15,'c16a41')
 }
 if([2,3,5,8,10,11,17,20,21].includes(i))f.b(-2,4,15,2,8,18,skin,1).b(-2,3,16,2,5,18,shade);
 else f.b(-1,4,16,1,6,17,skin).at(0,4,16,shade);
 haircut(f,i,p);
 whiskers(f,i,p);
 if(i===19)f.at(10,2,15,'8a4833');
 if(i===1||i===13)spectacles(f,i,faces[i][2]);
 expression(head,f,i,p);
 headwear(f,i,p);
 f.build()
}
