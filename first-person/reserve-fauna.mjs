import {wolfCoat,raiseRuff,wolfSide,wolfBrush,wolfLeg} from './wolf-coat.mjs';
import {bearCoat,bearFace,bearEar,bearLimbs} from './bear-coat.mjs';
import {threatPose} from './challenge.mjs';
import {vox,group,PI,TAU,sin,cos,abs,max,min} from '../art/hunter/voxel.mjs';

// Chest height, half length, girth, depth, withers, head elevation and head scale.
// The forelegs of the moon tiger stand eleven cells forward of the body centre.
export const build={
 otter:    [ 9,18, 6, 6,1, 2,.87],
 beaver:   [11,16, 9, 8,2, 2,.96],
 raccoon:  [12,15, 7, 7,1, 2,.90],
 squirrel: [10,11, 5, 6,0, 5,.88],
 wolf:     [21,17, 7, 8,2, 6,.96],
 bear:     [19,20,11,11,5, 3,1.22],
 buffalo:  [22,20,11,12,3, 2,1.28],
 tiger:    [21,20, 8, 9,2, 5,1.12],
 leopard:  [19,19, 8, 8,2, 4,.99],
 lynx:     [22,15, 7, 8,1, 6,1.08],
 croc:     [ 7,21, 8, 6,0, 1,1]
};
const sides=[-1,1],black='201922',white='fff7dd';
const {round,floor}=Math;
const feline=kind=>kind==='tiger'||kind==='leopard'||kind==='lynx';
const rodent=kind=>kind==='beaver'||kind==='squirrel';

// Markings wrap over the back. A rosette is broken on one side and offset
// every other row, so its centre shows the lighter coat underneath.
function pelt(kind,id,[deep,dark,fur,light,cream],z,y,u,t,n){
 const v=t+n*.047;
 if(kind==='tiger'){
  if(id==='halfear'&&y>=-2&&y<9){
   const scar=z+round(y*.445);
   if(scar===6||scar===11||scar===7&&y>0&&y<7||scar===12&&y>2&&y<8)return 'fffae3';
   if((scar===8||scar===13)&&y>0)return '763c28'
  }
  if(v<.14)return white;
  const stripe=(z+41+1.2*sin(.26*y+z*.7)+.35*sin(u))%5.9;
  if(stripe<.65+1.52*t&&t>.14+.27*abs(sin(.37*z)))return black;
  if(id==='legend7')return v>.34?cream:light;
  return v<.22?cream:v<.52?fur:light;
 }
 if(kind==='lynx'||kind==='leopard'){
   if(v<.21)return cream;
   const row=floor((y+21)/5),a=(z+48+3*(row%2)+.7*sin(u))%6-3,b=(y+21)%5-2;
   if(kind==='lynx')return a*a+b*b<1.8?deep:v<.49?fur:light;
   const r=a*a+b*b;
   if(r>1.2&&r<5.9&&(a<1||b!==0))return b>0||id==='legend5'?dark:deep;
   return v>.81?fur:light;
 }
 if(kind==='croc')return v<.17?cream:v<.52?dark:v<.82?fur:n>.41?light:fur;
 if(id==='legend6'&&u<4+n*.7&&v>.75)return v>.93?'ffe894':cream;
 if((kind==='otter'||kind==='squirrel')&&v<.25)return cream;
 if(kind==='raccoon'&&v>.72)return n>.4?light:fur;
 return v<.14?deep:v<.38?dark:v<.78?fur:light;
}
function barrel(body,kind,id,c,frame){
 const [,l,r,d,hump]=build[kind],coat=vox(body,'Flank');
 if(kind==='wolf'){wolfCoat(body,coat,frame,c,id);coat.build();return}
 if(kind==='bear'){bearCoat(coat,frame,c,id);coat.build();return}
 for(let z=-l;z<=l;z++){
  const u=z/l,bow=(1-abs(u)**4)**.44,shoulder=max(0,1-abs(u-.59)*2.2);
  const h=round(d*bow+hump*shoulder),bottom=round(d*bow*(.91+.21*shoulder+.09*u));
  for(let y=-bottom;y<h;y++){
   const t=(y+.5+bottom)/(bottom+h);
   const width=round(r*bow*(1-abs(t*2-1)**2.42)**.43*(.96+.09*shoulder));
   const n=sin(z*131+floor(y/2)*43);
   for(let x=-width;x<width;x++)coat.at(x,y,z,pelt(kind,id,c,z,y,abs(x+.5),t,n));
  }
  if(kind==='croc'&&z%3===0){
   for(const x of [-4,-1,2])coat.b(x,h-3,z,x+2,h+1,z+2,c[1]).b(x,h,z,x+2,h+2,z+1,c[3]);
  }
 }
 const y=build[kind][5];
 coat.b(-r+1,-3,l-8,r-1,y+3,l+2,c[2],2);
 if(kind==='buffalo'){
   for(let x=1-r;x<r;x++){
    const top=y+6-round(abs(x)*.43),bottom=-5-round((r-abs(x))*.72);
    coat.b(x,bottom,l-5,x+1,top,l+1,c[1])
      .b(x,bottom,l-2,x+1,top-5,l+2,c[1]);
   }
 }
 coat.build();
}

function muzzle(head,kind,id,c,frame){
 const [deep,dark,fur,light,cream]=c;
 const cat=feline(kind),wolf=kind==='wolf',tiger=kind==='tiger',bull=kind==='buffalo';
 const mask=kind==='raccoon',bear=kind==='bear',otter=kind==='otter';
 const chin=cat?white:bull?dark:cream,ink=tiger?black:deep;
 const end=wolf?15:bull||bear?13:cat||otter?10:11;
 const f=vox(head,'Face');
 f.b(-6,-4,-4,6,6,7,fur,3).b(-5,-5,-2,5,5,8,light,2)
  .b(-4,4,-3,4,7,5,light,2).b(-4,-5,0,4,-3,7,chin,1)
  .b(-4,-4,5,4,1,end,chin,2).b(-3,-2,6,3,2,end-1,light,1)
  .b(-2,-2,end-2,2,0,end+1,black).b(-1,-1,end-1,1,0,end+1,cat?'ac5850':'655450');
 if(cat){
   for(let i=0;i<3;i++)f.b(-3+i,5,1+i*2,3-i,7,2+i*2,ink);
   f.b(-1,3,6,1,5,8,ink);
 }
 if(bull)f.b(-5,-5,5,5,4,12,fur,2).b(-5,-7,9,5,-2,14,deep,1)
   .b(-4,-5,12,4,-2,15,dark).b(-3,-5,14,-1,-4,15,black).b(1,-5,14,3,-4,15,black)
   .b(-3,-1,6,3,4,9,light,1);
 if(wolf)f.b(-2,3,4,2,6,8,dark).b(-1,2,5,1,4,8,fur);
 if(otter){
   // A pale throat, low round ears and two fans of short whiskers.
   f.b(-5,-4,4,5,-1,9,cream,1).b(-4,-5,0,4,-3,7,cream,1)
    .b(-2,-2,9,2,0,11,black).b(-1,-1,10,1,0,11,'64504b');
   for(const s of sides){
     const fan=vox(head,'Whiskers',s*3,-2,9,.24);
     for(let i=0;i<3;i++)for(let j=0;j<5;j++){
       const a=s*(j*4),y=i*3-4+round((i-1)*j*.57);
       fan.b(a-2,y,-j,a+3,y+1,1-j,i===0?'b99572':'ebd5ac')
     }
     fan.build()
   }
   const catchNode=group(head,'Silver fry',0,-4,9.6);
   const fry=vox(catchNode,'Minnow',0,0,0,.51);
   fry.b(-11,-2,-2,10,3,2,'88aaa4',1).b(-9,2,-1,8,4,2,'426d72',1)
     .b(-9,-3,-1,10,-1,2,'f2eacc',1).b(8,-1,-1,13,3,2,'b7c5b9')
     .b(7,-2,-2,8,2,2,'c99060').b(-5,-1,2,8,0,3,'c5d9c3')
     .b(9,0,1,11,2,3,black).b(9,0,-2,11,2,0,black).build();
   vox(catchNode,'Minnow tail',-9*.51,0,0,.51)
     .b(-5,-1,-1,0,2,2,'628a8c').b(-8,-2,0,-4,3,2,'849e90',1)
     .b(-9,-3,0,-7,-1,2,'d19e6c').b(-9,2,0,-7,4,2,'87b3b3').build();
   catchNode.visible=false
 }
 if(rodent(kind))f.b(-1,-6,end-1,1,-3,end,kind==='beaver'?'eda94c':white);
 for(const s of sides){
   const band=(x,y,z,X,Y,Z,col,b=0)=>f.b(s<0?-X:x,y,z,s<0?-x:X,Y,Z,col,b);
   if(bear)bearFace(f,s,frame,c);
   if(cat||wolf||mask){
     band(4,-4,-2,7,2,6,chin,1);band(5,-3,-3,8,1,3,chin,1);
     band(5,0,-1,7,4,5,light,1);band(3,3,5,6,4,8,chin);
     if(mask||wolf){
       band(3,0,5,6,3,8,deep);
       if(wolf){
         // A tapered ochre cheek leaves a narrow tear stripe, with a
         // single catchlight visible in profile as the wolf laps.
         band(5,0,-1,7,3,3,fur);band(5,1,3,7,3,6,dark);
         band(5,0,3,7,1,6,light);band(5,0,5,7,2,7,deep);
         band(4,3,4,6,4,7,cream)
         wolfSide(f,s,frame,c);
       }else band(5,0,-1,7,3,6,deep);
       band(1,-2,7,3,2,9,mask?deep:fur);
     }
     if(cat){
       band(5,-1,3,7,1,6,ink);band(6,-2,-2,8,-1,4,ink);
       band(4,1,5,6,2,7,ink);band(5,3,0,6,5,2,ink);
       band(2,0,7,3,2,8,ink);band(2,-3,9,3,-2,10,dark);
       band(4,-2,6,5,-1,8,white);
       if(kind==='lynx')band(5,-6,-1,7,-2,3,cream,1);
     }
   }
   const eye=group(head,'Eye'+s,s*(cat?3.83:wolf?5.63:bear?4.96:4.49),1.76,wolf?7.48:bear?7.71:7.43);
   eye.rotation.set(0,s*(cat?.42:wolf?.946:.68),s*.15,'YXZ');
   const iris=vox(eye,'Iris',0,0,0,wolf?.482:.42),gold=kind==='leopard'?'a2eacc':'ffbf49';
   iris.b(-3,-3,-2,3,3,2,black,1).b(-2,-2,1,2,2,3,cat||wolf?gold:deep)
     .b(-1,-2,2,1,2,3,black).at(-1,1,3,white).build();
   if(tiger){
     // A white ruff and two broken lines of whiskers catch grazing light.
     band(5,-5,-4,7,-2,1,white,1);
     band(6,-4,-3,9,-1,1,cream,1);
     band(5,-2,4,6,0,7,ink);
     const w=vox(head,'Whiskers',s*3.14,-2.54,8.47,.193);
     for(let j=0;j<2;j++)for(let i=0;i<7;i++){
       const u=i*s*4,y=round(-.91*i+j*(i+.71)),z=-round(i*i*.39)+2;
       w.b(u-2,y,z-2,u+3,y+1,z+1,j?'e5cbb2':'b5987e')
     }
     w.build()
   }
   const ear=group(head,'Ear'+s,s*(bull?6:4),bull?2:4,0),e=vox(ear,'Pinna',0,0,0,tiger?.536:bear?.54:1);
   const pointed=wolf||kind==='lynx'||kind==='squirrel',torn=id==='halfear'&&s>0;
   if(bear)bearEar(e,c);
   else if(bull)e.b(-2,-1,-1,2,6,2,fur,1).b(-1,0,1,1,5,2,dark);
   else if(pointed){
     for(let j=0;j<3;j++)e.b(j-3,j*2,-2,3-j,j*2+3,1,j>1?deep:fur)
       .b(j-2,j*2,1,2-j,j*2+2,2,'b86f59');
     if(wolf)e.b(-1,5,-2,1,9,1,dark).b(-1,6,0,1,8,2,deep);
     else e.b(-1,6,-1,1,9,1,deep).b(0,9,-1,1,11,0,deep);
   }else if(tiger){
     for(let i=0;i<=9;i++){
       const w=i>8?3:i>7?5:i>1?6:5;
       e.b(-w,i,-3,w,i+1,2,ink);
       if(i>0&&i<8)e.b(2-w,i,2,w-2,i+1,3,i<3?'b16e54':'e39475');
       if(i>1&&i<7)e.b(-3,i,-4,3,i+1,-3,white,1)
     }
     if(torn){
       // A crescent through the rim; it stays a silhouette at dusk.
       for(let i=3;i<10;i++){
         const l=[5,3,1,0,-1,-1,-2][i-3];
         e.b(l,i,-4,6,i+1,3,null);
         e.b(l-1,i,-3,l,i+1,3,i===6?'ebbe86':ink)
       }
     }
   }else{
     const high=otter?3:5;
     e.b(-3,0,-2,3,high,2,ink,1).b(-2,1,1,2,high-1,2,'ce8773');
     if(cat)e.b(-1,2,-2,1,4,-1,white);
   }
   e.build();
 }
 f.build();
 const jaw=group(head,'Jaw',0,-4,4),mouth=vox(jaw,'Chin');
 mouth.b(-3,-2,-1,3,1,end-4,chin,1).b(-2,0,0,2,1,end-5,'8a3e3a').build();
 if(cat||wolf||bear){
   vox(head,'Fang').b(-3,-6,end-3,-2,-3,end-2,white).b(2,-6,end-3,3,-3,end-2,white).build();
 }
 if(bull){
   const horn=vox(head,'Horn');
   for(const s of sides)for(let i=0;i<16;i++){
     const a=i*.152,x=s*round(3+12*sin(a)),y=round(6+5*(1-cos(a))-.26*i);
     const r=i<6?2:1;
     horn.b(x-r,y-r,-r,x+r,y+r,2+r,i<5?deep:i<10?'765844':i<13?'bda271':'f4d698',1);
   }
   horn.build();
 }
}

function reptile(head,id,[deep,dark,fur,light,cream]){
 const f=vox(head,'Scales');
 f.b(-7,-2,-5,7,5,10,fur,3).b(-6,-1,6,6,3,20,light,2)
  .b(-5,-1,17,5,3,25,fur,2).b(-4,2,20,4,4,24,light,1);
 const jaw=group(head,'Jaw',0,-2,2),mouth=vox(jaw,'Chin');
 mouth.b(-6,-3,-2,6,1,13,cream,2).b(-5,-3,10,5,1,23,cream,2)
   .b(-4,0,-2,4,1,21,'854840',1);
 // Show a tapered tongue and a shadowed upper palate only in a gape.
 f.b(-4,-2,5,4,-1,19,'583533',1).b(-3,-2,18,3,-1,23,'704239');
 mouth.b(-3,0,3,3,2,15,'aa6860',1).b(-3,0,14,3,1,19,'93504a');
 for(const s of sides){
   const tooth=s>0?2:-3;
   f.b(tooth,-3,23,tooth+1,0,24,'f5e4b1');
   mouth.b(tooth,0,21,tooth+1,2,22,'f5e4b1');
   const x=s*4;
   f.b(x-2,3,2,x+2,7,8,dark,1).b(x-2,6,3,x+2,8,7,light,1)
    .b(x-1,4,6,x+1,7,9,deep).at(s>0?2:-3,3,22,deep);
   // A pair of raised nostrils at the end of the muzzle. These and
   // the brow ridges can clear the water with the jaws still submerged.
   const u=s>0?1:-4;
   f.b(u,3,20,u+3,5,24,fur,1).b(u+1,4,21,u+2,6,23,deep);
   const eye=group(head,'Eye'+s,x,5.61,8.7);
   eye.rotation.y=s*.47;
   vox(eye,'Iris',0,0,0,.5).b(-3,-2,-1,3,2,2,id==='legend1'?'ffd521':'eeb347')
     .b(-1,-2,1,1,2,2,black).at(1,1,2,white).build();
   for(let z=6;z<23;z+=3){
     const u=s>0?z<17?5:4:z<17?-6:-5;
     f.b(u,z%2?-3:-2,z,u+1,0,z+1,white);
     mouth.b(u,0,z-1,u+1,z%2?1:2,z,white);
   }
 }
 mouth.build();f.build();
}

// A chain of articulated sections lets the tapered tail lag behind a turn.
function brush(body,kind,id,c,frame){
 const [,l,,d]=build[kind],croc=kind==='croc',silver=id==='legend5';
 let pivot=group(body,'Switch0',0,croc?0:d*.38,2-l);
 const v=vox(pivot,'Tail');
 if(kind==='squirrel'){
   for(let i=0;i<28;i++){
     const z=round(-2-10*sin(i*.117)),y=round(i*.89),r=i<6?3:i<20?5:4;
     v.b(-r,y,z-5,r,y+2,z+4,c[2],2).b(-r+1,y,z-5,r-1,y+2,z-2,c[3],1);
   }
   v.build();return;
 }
 if(kind==='beaver'){
   v.b(-3,-1,-20,3,2,2,c[1],2).b(-5,-1,-21,5,1,-5,c[0],3);
   for(let z=-19;z<-6;z+=2)for(let x=-4;x<4;x+=2)v.at(x+z%3,0,z,c[1]);
   v.build();return;
 }
 const widths={
  tiger:[2,2,2,2,2],leopard:[3,3,3,3,2],lynx:[2,2],wolf:[3,4,4,2],raccoon:[3,4,3,2],
  bear:[2],buffalo:[1,1,1,2],otter:[4,3,3,2,1],croc:[6,5,4,3,2,1]
 }[kind];
 for(let i=0;i<widths.length;i++){
   if(i)pivot=group(pivot,'Switch'+i,0,0,-6);
   const b=i?vox(pivot,'Tail'):v,r=widths[i],tip=i===widths.length-1;
   if(kind==='wolf'){wolfBrush(b,c,i,frame);b.build();continue}
   const band=kind==='raccoon'||feline(kind);
   b.b(-r,-r,-7,r,r,1,silver?'c3dadd':c[2],r>=2?1:0);
   if(band)b.b(-r,-r,-7,r,r,tip?-2:-4,silver?c[1]:black,r>=2?1:0);
   if(croc)for(let z=-6;z<0;z+=3)b.b(-1,r-1,z,1,r+2,z+2,c[3]);
   if(kind==='buffalo')b.b(-r,-r,-7,r,r,1,tip?c[0]:c[1],1);
   b.build();
 }
}

// Keep upper-arm stripes on the moving shoulder. The darker elbow
// blends into a golden wrist and the toes widen at ground contact.
function tigerLeg(hip,foot,c,knee,a,s,e,half){
 const upper=vox(hip,'Thigh'),lower=vox(foot,'Shin');
 const front=e>0;
 for(let j=-3;j<=knee;j++){
   const high=j<4,elbow=j>8;
   const w=j<0||elbow?2:3;
   const r=(front?5:6)-(elbow?3:j>5?2:high&&j>=0?0:1);
   const u=front?(j<4?1:j>8?-1:0):j<0?-1:j>7?2:1;
   upper.b(-w,-j,u-r,w,1-j,u+r,c[j>6||j<1?3:2],1);
   if(j>1)upper.b(-w,-j,u+r-2,w,1-j,u+r,c[3],1);
   const stripe=(j===-1||j===3||j===7);
   if(stripe){
     upper.b(-w,-j,u-r,w,1-j,u+1,c[0],1);
     upper.b(-w,-j-1,u-1,w,-j,u+2,c[1],1);
   }
   if(elbow)upper.b(-w,-j,u+r-1,w,1-j,u+r,c[4],1)
 }
 upper.build();
 for(let j=0;j<a;j++){
   const wide=j===1||j===2,toe=j>a-4?3:2;
   lower.b(-2,-j,wide?-3:-2,2,1-j,toe,j>a-4?c[4]:c[3],1);
   if(j===2)lower.b(-2,-j,-2,2,1-j,1,c[1],1);
   if(j>a-5&&j<a-2)lower.b(-2,-j,-2,2,1-j,0,white,1)
 }
 lower.build();
 const pad=vox(foot,'Paw',0,1-a,0,.5);
 pad.b(-5,-2,-4,5,2,5,c[4],2).b(-4,0,-3,4,4,5,c[3],2);
 for(let j=0;j<4;j++){
   if(half&&s<0&&front&&!j)continue;
   const x=j*3-6,h=j===0||j===3?8:10;
   pad.b(x,-2,2,x+3,1,h,c[4],1).b(x,-2,h-2,x+3,-1,h,c[1]);
   pad.b(x,0,5,x+3,2,h-1,white,1)
 }
 pad.build()
}

export function beast(kind,id,frame=1){
 const c=Fauna.ramp(kind,id),[h,l,r,,,y,k]=build[kind];
 const rig=group(null,kind),body=group(rig,'Spine',0,h,0),croc=kind==='croc';
 barrel(body,kind,id,c,frame);
 const head=group(body,'Skull',0,y,l+(feline(kind)?3:1));
 head.scale.setScalar(k);
 if(croc)reptile(head,id,c);else muzzle(head,kind,id,c,frame);
 brush(body,kind,id,c,frame);
 const thick=kind==='bear'||kind==='buffalo';
 for(const s of sides)for(const e of sides){
   const w=thick?4:r>=7?3:2,hip=group(rig,'Hip'+s+'/'+e,s*(croc?r:r-w*.83),h,e*round(l*.56));
   const knee=round(h*.57),foot=group(hip,'Foot',0,-knee,0),a=h-knee;
   if(kind==='tiger'){tigerLeg(hip,foot,c,knee,a,s,e,id==='halfear');continue}
   const thigh=vox(hip,'Thigh'),shin=vox(foot,'Shin');
   if(kind==='wolf')wolfLeg(thigh,shin,e>0,knee,a,frame,c);
   else thigh.b(-w,-knee-1,-w-1,w,2,w+1,c[2],1).b(-w,-knee-1,-w,w,2-knee,w,c[1],1);
   if(e<0&&kind!=='wolf')thigh.b(-w,-knee+1,-w,w,3,w+2,c[2],2);
   if(feline(kind))for(let j=2;j<knee-2;j+=4)
     thigh.b(-w,-j,-w-1,w,1-j,w,c[0],1);
   if(kind==='bear')bearLimbs(thigh,shin,e>0,frame,knee,a,c);
   thigh.build();
   const t=max(2,w-1),paws=feline(kind)||kind==='wolf';
   if(kind!=='wolf')shin.b(-t,1-a,-t,t,1,t,c[paws?2:1],1);
   const paw=vox(foot,'Paw',0,1-a,0);
   paw.b(-t,-1,-t,t,1,t+2,paws?c[4]:c[0],1);
   if(paws||kind==='bear'){
     for(let j=-t;j<t;j++)
       paw.b(j,-1,t+1,j+1,0,t+3+(j===0||j===-1?1:0),c[0]);
   }
   if(croc)hip.scale.x=1.42;
   shin.build();paw.build();
 }
 return rig;
}

// Pulse shapes are in seconds rather than frames. Half a step before
// touchdown the toes lift and come forward, then travel back on level ground.
function pulse(t,at,r){
 const x=max(0,1-abs(t-at)/r);
 return x*x*(3-2*x)
}
export function poseBeast(rig){
 const kind=rig.name,get=n=>rig.getObjectByName(n),body=get('Spine'),head=get('Skull'),jaw=get('Jaw');
 const [h,,,,,y]=build[kind],croc=kind==='croc',cat=feline(kind),squirrel=kind==='squirrel';
 const wolf=kind==='wolf',bear=kind==='bear',bull=kind==='buffalo',otter=kind==='otter',beaver=kind==='beaver';
 const small=rodent(kind)||otter||kind==='raccoon',heavy=bear||bull;
 const chewRate=squirrel?18:beaver?12:bull?6.6:8.7;
 const meal=kind==='raccoon'||bear?'root':small||bull?'nibble':'snuffle';
 const ears=sides.map(s=>get('Ear'+s)),eyes=sides.map(s=>get('Eye'+s)),tail=[];
 for(let i=0;get('Switch'+i);i++)tail.push(get('Switch'+i));
 const limbs=sides.flatMap(s=>sides.map(e=>{
   const hip=get('Hip'+s+'/'+e),foot=hip.getObjectByName('Foot');
   return {s,e,hip,foot,paw:foot.getObjectByName('Paw'),knee:-foot.position.y};
 }));
 const neck=head.position.z,bristle=wolf?raiseRuff(rig,ears,tail):null;
 const display=bear||wolf?threatPose(rig,body,head,jaw,ears,limbs):null;
 let last,feeding=false,listening=false,water=0,resting=0,pending=false,immersed=false;
 let lapping=0,prowl=0,low=0;
 const fry=otter&&get('Silver fry'),fin=otter&&get('Minnow tail');
 let mouth=-Infinity,startle=-Infinity,submerge=-Infinity,catchAt=-Infinity,wait=1.75;

 return (t,w,g,alert,look,cycle,lift,fold,flight,snarl=0,swim=0,rest=0,state,pursuit,howl)=>{
   const dt=t-last;last=t;
   const drinking=state==='drink'||state==='scent',dining=state==='graze'||state==='drink';
   const calm=state==='rest'&&alert<.2,below=state==='submerged',stalking=cat&&state==='stalk';
   const feedingNow=dining&&g>.77&&w<.16&&alert<.22;
   const reset=!(dt>=0&&dt<=.3)||state==='dead'||fold;
   let cue;
   if(reset){
     feeding=feedingNow;listening=alert>.5;pending=false;
     mouth=startle=submerge=-Infinity;
     water=swim;resting=calm?1:0;immersed=below;low=below&&swim?1:0;
     lapping=drinking?1:0;prowl=stalking?1:0;
   }else if(dt){
     const follow=1-Math.exp(-9*dt);
     water+=(swim-water)*follow;
     low+=((below&&swim?1:0)-low)*follow;
     lapping+=((drinking?1:0)-lapping)*follow;
     prowl+=((stalking?1:0)-prowl)*follow;
     resting+=((calm?1:0)-resting)*(1-Math.exp(-2.6*dt));
     if(!dining||g<.52)feeding=false;
     if(alert<.23)listening=false;
     // Snarls, rushes and attacks already have cues in the pursuit system.
     if(pursuit?.stage==='guard'||snarl>.07||state==='snarl'||state==='rush'||state==='attack'||state==='stalk'){
       listening=true;pending=false
     }else if(!listening&&alert>.52&&state!=='run'&&state!=='flee'){
       startle=t;listening=true;
       if(beaver&&swim)pending=true;
       else if(!croc)cue=wolf?'bark':heavy?'grunt':'snuffle'
     }else if(!feeding&&feedingNow){
       feeding=true;mouth=t;
       if(drinking||otter&&swim)cue='dip';
       else if(!croc)cue=meal
     }else if(croc&&swim&&below&&!immersed){
       submerge=t;cue='dip'
     }
     immersed=below;
     if(pending&&t-startle>=.208){
       pending=false;
       if(swim)cue='slap'
     }
   }
   // Let calm otters probe for fish between strokes. Use the actual animal
   // from the census, so the field camera, sight and watch request follow it.
   if(otter){
     if(reset||!swim||alert>.29||w>.42){
       catchAt=-Infinity;wait=1.69+.67*sin(.68*t)
     }else if(dt){
       if(!rig.userData.pendingLeaf)wait-=dt;
       if(wait<=0){
         catchAt=t;wait=8.7+2.8*sin(1.337*t);cue='dip'
       }
       if(t-catchAt>=.83&&t-catchAt-dt<.83)cue='surface';
       if(t-catchAt>=1.42&&t-catchAt-dt<1.42)cue='nibble'
     }
   }
   const fish=t-catchAt;
   const noseDown=otter?pulse(fish,.5,.5):0;
   const liftCatch=otter?pulse(fish,1.36,.65)+.63*pulse(fish,2,.51):0;
   const chewFish=otter&&fish>1&&fish<2.33?liftCatch*(.56+.44*sin(18*fish)):0;
   if(otter){
     rig.userData.dart=!reset&&swim&&alert<=.29&&w<=.42?
       (fish<2.586?fish:wait<=.989?-wait:null):null;
     fry.visible=fish>.53&&fish<2.25;
     if(fry.visible){
       fin.rotation.y=.49*sin(fish*32)*min(1,(2.25-fish)*1.42);
       fry.rotation.set(.11*sin(7*t),.075, .19*sin(17*t)+.085*sin(29*t));
       fry.scale.set(max(.01,min(1,(2.25-fish)*1.63)),.93,.97);
       fry.position.z=9.6-4.52*min(1,max(0,fish-1.38))
     }else{
       fry.position.z=9.6
     }
   }
   const eat=t-mouth,alarm=t-startle;
   const step=TAU*cycle,land=1-water,live=1-fold,still=(1-w)*(1-alert)*(1-snarl)*live;
   const breath=sin(t*(squirrel?4.2:heavy?1.92:croc?1.25:2.7)+.13*sin(t*1.29));
   const sleepy=resting*still,watch=alert*(1-snarl),crouch=(.46*rest+.17*snarl)*(cat||wolf||bull||bear?land:1);
   const bite=pulse(eat,.125,.125)*still,drink=lapping*g*land;
   const stoop=(cat||wolf||squirrel)?drink:0;
   const inhale=(pulse(alarm,.135,.135)+.57*pulse(alarm,.39,.12))*watch;
   const pull=(meal==='snuffle'?pulse(eat,.27,.27):0)*still;
   const sniff=inhale+pull;
   const chewing=(1-.87*drink)*max(g*still,min(1,max(0,1.41-eat)*1.63)*still);
   const chew=chewing*(.5-.5*cos(chewRate*(mouth===-Infinity?t:eat)+sin(3.6*t)*.38));
   const root=meal==='root'&&!drinking?g*still:0;
   const bob=sin(t*3.44)*water,roll=sin(step),pad=cos(2*step);
   const paddle=w*water,onFoot=w*land;
   // Float the snout above the surface while the hind feet drive the body.
   // The crocodile brings the eyes, but not the entire head, above water.
   const dive=otter?water*(.74*bite+3.71*noseDown):croc?pulse(t-submerge,.31,.31):0;
   const scan=still*(.16*sin(t*.81)+.08*sin(t*1.47))*(1-.8*sleepy);
   const stalk=prowl*w*land;
   const pitch=(squirrel?.065:croc?.052:.146)*g*land+.017*onFoot*pad+
      (otter?.031:beaver?.012:cat?.019:.005)*paddle*sin(step)+.041*dive-.041*watch*land-.135*liftCatch+
      (squirrel?.168:.195)*stoop;
   body.rotation.set(pitch,(croc?.113:.033)*onFoot*roll+
     (croc?.12:otter?.074:.023)*paddle*roll,.009*breath+.025*onFoot*roll+.029*root*sin(t*6));
   body.position.y=h+.14*breath+.25*onFoot*pad-crouch*h-.091*h*stalk+.21*bob-.46*dive-.138*h*stoop;
   const nod=(croc?.13:small?.46:.63)*g*land+.058*root*sin(9*t)+.082*bite-.076*sniff;
   head.position.y=y+watch*(small?1.16:1.87)-(small?1.65:2.72)*g*land-
      1.9*snarl*(cat?land:1)-1.42*sleepy*land-.87*stalk+.34*sniff+1.38*liftCatch+1.38*water*(croc?0:1)-
      (kind==='lynx'?3.1:bear||cat||wolf||kind==='raccoon'?1.65:0)*drink;
   head.rotation.set(.037+nod-.124*watch+.018*breath+.032*onFoot*pad+.1*sleepy*land+
      (croc?.037:-.087)*water+.13*dive-.153*liftCatch+.093*chewFish,
      (croc?.35:.62)*look+scan+.18*root*sin(4.7*t)-body.rotation.y*.63,
      .024*breath+.06*scan+.058*chew+.056*watch*sin(2.53*t),'YXZ');
   // Follow the hunter without drifting into the idle feeding scan.
   if(pursuit?.stage==='guard'){
     const guard=watch*min(1,pursuit.t*3.1);
     if(croc){
       head.position.y-=guard*1.16;
       head.rotation.x+=guard*.102
     }else{
       body.rotation.x-=guard*(bear?.035:.017);
       head.rotation.x+=guard*(bear?.11:.075);
       head.position.y+=guard*(bear?.69:.29)
     }
   }
   const voice=(wolf?.34:heavy?.18:0)*pulse(alarm,.111,.111);
   if(croc){
     // Lift the nose on a nearly horizontal neck. The submerged back
     // stays level while tail strokes pass through the shallow wake.
     body.rotation.x-=(.053+.004*breath)*low;
     head.rotation.x-=.084*low;
     head.position.y+=(1.04+.1*breath)*low;
     head.rotation.y-=body.rotation.y*.32*low;
     if(snarl>.01){
       const ready=pursuit?.stage==='warn';
       const brace=ready?pulse(pursuit.t,.51,.68):0;
       // The upper jaw rises in a slow arc during the warning. Let the
       // body surge underneath it, then bring both jaws down at contact.
       head.rotation.x-=(.334+.113*brace)*snarl;
       body.rotation.x-=(.039+.029*brace)*snarl;
       head.position.y+=(3.47+1.13*brace)*snarl;
       head.rotation.y*=1-.76*snarl;
     }
   }
   jaw.rotation.set(.018+.014*breath+voice+.225*chewFish+.098*liftCatch+snarl*(.58+.083*sin(9*t))+
      (croc?.025:bull?.19:.155)*chew+(wolf?.092:0)*w,.056*chew,0);
   if(croc){
     jaw.rotation.x+=.141*snarl;
     if(pursuit?.stage==='recover')head.rotation.x+=pulse(1.76-pursuit.t,.11,.11)*.19
   }
   if(wolf)head.position.z=neck;
   if(wolf&&howl&&!fold){
     const close=howl.name==='wolfWarn',raise=howl.weight*(1-.96*snarl)*(1-w*(close?.29:.86));
     const arch=raise*(close?.213:1);
     if(close){
       head.position.z+=.642*howl.open;
       head.rotation.x+=.067*raise-.083*howl.open
     }
     body.rotation.x-=.055*arch;
     head.rotation.x-=arch*(.74+.026*sin(9.13*t));
     head.rotation.y*=1-.74*arch;
     head.position.y+=2.02*arch;
     jaw.rotation.x+=(close?.46:.334+.033*sin(14.211*t)+.012*sin(29*t))*howl.open*(1-snarl);
     if(arch>.1)cue=null
   }
   // This specific veterinary observation is about a tender right hind
   // pad. Transfer weight to the other side, without changing the path
   // or the speed at which the animal can leave the observation area.
   const limp=rig.userData.limp?land*(1-rest)*(1-fold)*(1-snarl):0;
   if(kind==='lynx'){
     rig.userData.sparing=limp;
     body.rotation.z+=.044*limp*(1-.51*onFoot*pad);
     body.position.y-=.21*limp
   }
   const clock=t+sin(.42*t)*.36;
   const blink=max(pulse(clock%5.87,1.54,.124),pulse(clock%9.39,3.04,.087));
   for(let i=0;i<2;i++){
     const side=sides[i],flick=pulse(clock%(i?4.73:5.72),i?1.42:2.72,.16);
     if(ears[i])ears[i].rotation.set(-.2-.47*flick-.57*snarl+.164*watch-.18*sleepy,
       side*((kind==='tiger'?.41:.14)+.21*flick)+look*.42+.12*sin(t*2.66+side),
       -side*(bull?1.66:.39-.24*watch+.07*breath+.21*sleepy));
     eyes[i].scale.y=(1-.98*blink)*(1-.97*fold)*(1-.53*rest)*
       (1-sleepy*(.09+.71*pulse(clock%7.4,4.59,1.04)));
   }
   // The beaver lifts the paddle, strikes once, and lets it trail again.
   // In swimmers the bend travels down the tail as a delayed lateral wave.
   const slap=beaver?water*(.63*pulse(alarm,.117,.117)-.35*pulse(alarm,.234,.091)):0;
   const flick=pulse(clock%5.43,2.13,.48);
   for(let i=0;i<tail.length;i++){
     const delayed=t-i*.143,stroke=step-i*.72;
     let pitch=i?cat&&i>=3?.31:.089:-.49+.27*watch;
     let yaw=.102*sin(1.73*delayed)+.133*w*sin(stroke)+.084*look;
     if(bull){
       pitch=i?0:-1.41+.21*flick;
       yaw+=flick*sin(9*t-.61*i)*.39
     }else if(squirrel){
       pitch=.127*breath+.14*flick-.23*watch+.16*w*sin(step);
       yaw*=1.47
     }else if(croc||otter||beaver){
       pitch=(croc?0:i?.06:-.37)*land+slap+(otter?.092:.022)*paddle*sin(stroke+.8);
       yaw+=water*(croc?.245:otter?.186:.091)*w*sin(stroke);
       if(otter)pitch+=.115*pulse(fish,.43+.065*i,.46)-.08*liftCatch
     }else if(cat){
       yaw+=land*(.206*flick*sin(6*t-.44*i)+.08*snarl*sin(7*t-.39*i))+.131*paddle*sin(stroke);
       pitch=pitch*land-.015*water*(i?sin(delayed*2.9):5)+.026*water*sin(stroke);
       if(kind==='lynx')pitch+=i?.24:.47
     }
     tail[i].rotation.set(pitch+.026*sin(delayed*2.4)*(cat?land:1),yaw,.022*breath);
   }
   // Opposite paws lead half a stride apart. Advance the hind foot before
   // its forefoot leaves the ground. Squirrels instead land in pairs.
   for(const {s,e,hip,foot,paw,knee} of limbs){
     const rear=e<0;
     const q=(cycle+(squirrel?(rear?.75:0):(s>0?.5:0)+(rear?.19:0)))%1;
     const spare=rear&&s<0?limp:0;
     const stance=.58-.269*spare;
     const u=max(0,(q-stance)/(1-stance)),rise=sin(PI*u)*onFoot;
     const drive=(q<stance?q/stance-.5:.5-u*u*(3-2*u))*onFoot*(1-.33*spare);
     const guard=spare*((1-onFoot)*(.83+.091*sin(t*3.69))+.38*rise);
     // Squirrels tuck food between the forepaws. Drinking instead puts
     // their weight on the wrists, as it does for the long-legged cats.
     const hold=squirrel&&!rear?(1-lapping)*g*still:0;
     const bow=rear?0:.67*stoop;
     const bend=(.12+.268*guard+.33*rise+.72*fold+crouch*1.52+.23*stalk+bow)*e;
     const kick=sin(q*TAU)*paddle;
     const roll=s*(croc?.6:water*.26+.056-.24*hold);
     const a=(croc?.54:small?1.11:.92)*drive+bend+kick*(rear?.77:.49)+water*(croc?.83:.25)-1.04*hold;
     const b=-e*(.22+.429*guard+.76*rise+1.15*fold+crouch*2.46+.45*stalk+2*bow)-kick*.5-.96*hold;
     hip.rotation.set(a,0,roll,'ZXY');
     foot.rotation.x=b;
     const anchor=land*(1-fold)*(1-rest)*(1-hold);
     // Rotate at the ankle, not the knee. Keep the pad level during
     // support, then curl the toes briefly as the paw clears the ground.
     paw.rotation.set(anchor*(-a-b+.27*rise*sin(TAU*u)),0,0);
     const reach=(cos(a)*knee+cos(a+b)*(h-knee-1)+1)*cos(roll);
     hip.position.y=anchor*(reach+rise*h*.213+guard*h*.142)+(1-anchor)*body.position.y;
   }
   if(display?.(pursuit,dt,look,fold))cue=null;
   bristle?.(pursuit,dt,t,fold,water,w,rest);
   return cue
 };
}
