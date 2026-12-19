import {vox,group,PI,TAU,sin,cos,abs,max,min,mix} from '../art/hunter/voxel.mjs';

const shades={
 ash:'191922 2a2431 39323b 8f8791 e6e3cb',
 moon:'1d1b27 474256 686780 c6c9c7 fffede',
 soot:'1d1821 423742 655b59 8a786a d6bb99'
};
const sides=[-1,1],ebony='1c1723',white='fff9df';
// Height above ground, hip offset, hind legs, forelegs and muzzle pivot.
const anatomy={
 boar:[18,5,-11,10,13],fox:[17,3,-9,9,11],
 rabbit:[10,3,-6,7,8],badger:[11,4,-10,9,12]
};
// Sections from rump to neck. Vary the profile through the shoulders,
// then sculpt matching fur on both sides of the flanks.
const outlines={
 boar:[[-18,15,22,3],[-15,12,26,7],[-10,9,27,8],[0,8,28,9],[8,8,31,10],[14,10,29,8],[18,15,23,4]],
 fox:[[-14,16,20,3],[-10,12,23,5],[0,12,22,5],[9,10,24,6],[13,13,23,5],[16,18,22,3]],
 rabbit:[[-12,7,14,3],[-9,4,18,6],[-4,4,19,7],[3,4,16,6],[9,6,15,5],[12,10,14,3]],
 badger:[[-16,8,14,4],[-12,4,18,7],[-6,4,19,8],[4,4,18,7],[12,5,17,6],[16,8,14,4]]
};
function torso(body,kind,coat,c,h){
 const fur=vox(body,'Haunches'),curve=outlines[kind];
 for(let i=1;i<curve.length;i++){
  const a=curve[i-1],b=curve[i];
  for(let z=a[0];z<b[0];z++){
   const t=(z+.5-a[0])/(b[0]-a[0]);
   const bottom=mix(a[1],b[1],t),top=mix(a[2],b[2],t),r=mix(a[3],b[3],t);
   for(let y=Math.round(bottom);y<Math.round(top);y++){
    const v=(y+.5-bottom)/(top-bottom);
    const w=Math.round(r*max(0,1-abs(v*2-1)**2.55)**.44);
    const n=sin(z*71+Math.floor(y*.5)*39),p=v+.044*n;
    let shade=p<.16?0:p<.38?1:p<.78?2:3;
    if(kind==='fox'&&z>7&&p<.69-z*.018||kind==='rabbit'&&p<.18)shade=4;
    if(kind==='badger'&&p>.6)shade=n>.75?4:n<-.4?2:3;
    if(kind==='boar'&&p>.82)shade=coat==='ash'?3:n>.65?2:1;
    fur.b(-w,y-h,z,w,y-h+1,z+1,c[shade]);
   }
   if(kind==='boar'&&z>-10&&z<15){
    const silver=coat==='ash',spine=Math.round(top)-h;
    const rise=1+Math.round((silver?3:2)*(.5+.5*cos(z*73)));
    fur.b(-3,spine-2,z,3,spine+rise,z+1,c[silver?3:1])
      .b(-2,spine+rise-1,z,2,spine+rise+1,z+1,c[silver?4:2]);
   }
  }
 }
 fur.build();
}

function face(body,kind,c,z,snow){
 const boar=kind==='boar',fox=kind==='fox',rabbit=kind==='rabbit',badger=kind==='badger';
 const head=group(body,'Head',0,boar?1:fox?4:rabbit?3:0,z),v=vox(head,'Muzzle');
 const [dark,shade,coat,light,cream]=c;
 v.b(-5,-4,-4,5,6,8,coat,2).b(-6,-2,-2,6,5,7,coat,2)
  .b(-4,4,-2,4,7,6,light,2).b(-5,-5,1,5,-2,8,cream,2);
 if(boar){
  v.b(-7,-5,-4,7,6,6,shade,3).b(-6,2,0,6,7,7,coat,2)
   .b(-5,-5,4,5,4,11,shade,2).b(-4,-5,9,4,2,14,coat,1)
   .b(-4,-6,11,4,0,16,'844941',1).b(-3,-5,14,3,0,17,'c37c62',1);
  for(const s of sides){
   const x=s*4;
   v.b(x-1,-6,10,x+1,-1,13,cream,1).b(x-1,-3,12,x+1,0,14,'ffe4a4')
     .b(x+(s<0?-1:0),0,13,x+(s<0?0:1),2,14,white)
     .at(s===1?1:-2,-3,16,ebony).at(s===1?1:-2,-2,16,ebony);
  }
 }else if(rabbit){
  v.b(-5,-3,4,5,4,9,light,2).b(-4,-4,5,4,-1,11,cream,1)
   .b(-3,-3,4,3,1,10,light,1).b(-2,-2,9,2,0,11,'d67d73')
   .b(-1,-3,10,1,-2,11,shade);
 }else{
  v.b(-4,-4,4,4,3,10,coat,1).b(-3,-4,8,3,1,13,light,1)
   .b(-3,-5,8,3,-3,13,cream,1).b(-2,-3,12,2,0,15,ebony,1)
   .b(-1,-1,12,1,0,14,'705659');
  if(badger)v.b(-3,1,-3,3,6,8,cream,1).b(-2,-2,7,2,4,10,cream,1)
   .b(-2,-2,9,2,1,13,cream);
 }
 for(const s of sides){
  function band(x,y,z,X,Y,Z,col){v.b(s<0?-X:x,y,z,s<0?-x:X,Y,Z,col)}
  if(fox){
   band(4,-3,-1,7,2,6,cream);band(6,-2,-3,8,1,3,cream);
   band(4,0,1,6,4,6,coat);band(4,3,2,6,4,7,light);
   band(3,-2,6,5,0,8,cream);
  }
  if(badger){
   band(4,-4,-1,6,6,6,cream);band(3,-2,4,5,4,8,dark);
   band(4,0,-2,6,5,6,dark);band(2,-2,7,4,2,10,dark);
   band(5,-3,1,7,0,5,cream);
  }
  const eye=group(head,'Eye'+s,s*(boar?5.25:5),rabbit?2:1.5,boar?6.9:6);
  eye.rotation.y=s*(rabbit?.98:.71);
  vox(eye,'Iris',0,0,0,.5).b(-3,-3,-2,3,3,2,dark,1).b(-2,-2,1,2,3,3,ebony)
   .b(-2,-2,2,2,-1,3,'af6c32').at(-1,1,3,white).at(0,1,3,white).build();
  const ear=group(head,'Ear'+s,3.6*s,4.5,0);
  const e=vox(ear,'Pinna');
  if(rabbit){
   e.b(-2,0,-2,2,13,2,coat,1).b(-2,11,-2,2,15,1,shade,1)
    .b(-2,3,0,2,13,2,cream).b(-1,3,1,1,13,2,'dd8574').b(-1,5,1,1,10,2,'f3ad95');
   if(snow)e.b(-2,12,-2,2,16,1,dark,1).b(-1,12,0,1,14,2,light);
  }else if(badger){
   e.b(-2,-1,-2,2,4,2,cream,1).b(-1,1,1,1,3,2,dark);
  }else{
   for(let i=0;i<4;i++){
    const u=4-i;
    e.b(-u,i*2-1,-2,u,i*2+1,1,fox?dark:shade)
     .b(1-u,i*2-1,0,u-1,i*2+1,2,i===0?coat:i===1?'aa5440':'e68661');
   }
  }
  e.build();
 }
 v.build();
}

export function mammal(species,coatID){
 const snow=species==='snowhare',kind=snow?'rabbit':species;
 const c=shades[coatID]?.split(' ')||Fauna.ramp(species,coatID);
 const [h,x,rear,fore,z]=anatomy[kind];
 const rig=group(null,species),body=group(rig,'Chest',0,h,0);
 torso(body,kind,coatID,c,h);face(body,kind,c,z,snow);
 const fox=kind==='fox',rabbit=kind==='rabbit',boar=kind==='boar';
 const tail=group(body,'Tail',0,3,outlines[kind][0][0]+2),tuft=vox(tail,'Brush');
 if(fox){
  tuft.b(-2,-2,-10,2,2,1,c[1],1).b(-4,-4,-19,4,4,-5,c[2],2)
    .b(-3,1,-18,3,5,-7,c[3],2).b(-4,-3,-22,4,3,-16,c[4],2)
    .b(-2,-2,-26,2,2,-20,white,1);
 }else if(rabbit){
  tuft.b(-3,-4,-6,3,2,1,c[4],2).b(-2,-2,-6,2,3,-2,white,1);
 }else if(boar){
  tuft.b(-1,-12,-3,1,1,0,c[1]).b(-2,-14,-4,2,-10,-1,c[0],1);
 }else tuft.b(-3,-3,-9,3,3,1,c[2],1).b(-2,0,-9,2,3,-4,c[3],1);
 tuft.build();
 for(const s of sides)for(const end of [-1,1]){
  const back=end===-1;
  const leg=group(rig,'Leg'+s+'/'+end,x*s,h,back?rear:fore);
  const fur=vox(leg,'Thigh'),r=rabbit&&back?4:boar?3:2;
  const len=Math.ceil(h*.58);
  fur.b(-r,-len,-r-1,r,2,r+1,c[2],1).b(-r,-len,-r,r,-len+3,r,c[1],1);
  if(rabbit&&back)fur.b(-r,-len,-r,r,4,r+2,c[2],2);
  fur.build();
  const foot=group(leg,'Foot',0,1-len,0),bottom=len-h-1;
  vox(foot,'Paw').b(-2,bottom,-2,2,1,2,c[fox?0:1],1)
   .b(-2,bottom,-2,2,bottom+3,rabbit&&back?(snow?9:7):4,c[rabbit?4:0],1).build();
 }
 return rig
}

export function poseMammal(rig){
 const get=n=>rig.getObjectByName(n);
 const [h]=anatomy[rig.name==='snowhare'?'rabbit':rig.name],head=get('Head'),body=get('Chest'),tail=get('Tail');
 const limbs=sides.flatMap(s=>sides.map(end=>{
  const leg=get('Leg'+s+'/'+end);
  return {s,end,leg,foot:leg.getObjectByName('Foot')}
 }));
 const ears=sides.map(s=>get('Ear'+s)),eyes=sides.map(s=>get('Eye'+s));
 const rabbit=rig.name==='rabbit'||rig.name==='snowhare',boar=rig.name==='boar',fox=rig.name==='fox';
 return (t,w,g,alert,look,cycle,lift,fold)=>{
  const step=TAU*cycle,sway=sin(t*2.7),twitch=max(0,sin(t*4.4))**25;
  body.rotation.set(.09*g+.035*w*sin(step),.04*w*sin(step),.023*sway);
  body.position.y=h+.17*sway+.52*w*cos(step*2)-.5*g;
  head.rotation.set(.1+(fox?.85:.54)*g-.16*alert+.04*sway+.09*w*cos(step),.61*look,.025*sway,'YXZ');
  tail.rotation.set((boar?.08:fox?-.49:-.24)+.39*alert+.17*w*sin(step),.15*sway+.37*twitch,.02*sway);
  for(let i=0;i<2;i++){
   ears[i].rotation.set(-.13-.48*twitch-.38*w,.29*sides[i],-sides[i]*(.47-.24*alert+.08*sway));
   eyes[i].scale.y=(1-.95*max(0,sin(t*1.87))**260)*(1-.97*fold);
  }
  for(const {s,end,leg,foot} of limbs){
   const swing=sin(step+(rabbit?end*1.13+s*.13:s*end*PI*.5));
   const knee=w*max(0,swing)*.61;
   leg.rotation.x=w*.52*swing+end*(.09+fold*.57);
   foot.rotation.x=-end*(.15+knee+fold*.91);
  }
 }
}
