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
  if(id==='halfear'&&z>5&&z<16&&y<6&&y>-4&&((z+round(y*.4))%4===1))return 'f6dcaa';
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
 if(kind==='wolf'){
   if(z>9&&u<7&&id==='legend2')return v>.64?white:cream;
   if(v<.16||z>10&&v<.45)return cream;
   if(v>.66-.11*cos(z*.36))return n>.52?fur:dark;
 }
 if(id==='legend6'&&u<4+n*.7&&v>.75)return v>.93?'ffe894':cream;
 if((kind==='otter'||kind==='squirrel')&&v<.25)return cream;
 if(kind==='raccoon'&&v>.72)return n>.4?light:fur;
 return v<.14?deep:v<.38?dark:v<.78?fur:light;
}
function barrel(body,kind,id,c){
 const [,l,r,d,hump]=build[kind],coat=vox(body,'Flank');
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
 if(kind==='wolf'||kind==='bear'||kind==='buffalo'){
   const wolf=kind==='wolf';
   for(let x=1-r;x<r;x++){
    const top=y+6-round(abs(x)*.43),bottom=-5-round((r-abs(x))*.72);
    coat.b(x,bottom,l-5,x+1,top,l+1,c[wolf?3:1])
      .b(x,bottom,l-2,x+1,top-5,l+2,wolf?id==='legend2'?white:c[4]:c[1]);
   }
 }
 coat.build();
}

function muzzle(head,kind,id,c){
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
 if(rodent(kind))f.b(-1,-6,end-1,1,-3,end,kind==='beaver'?'eda94c':white);
 for(const s of sides){
   const band=(x,y,z,X,Y,Z,col,b=0)=>f.b(s<0?-X:x,y,z,s<0?-x:X,Y,Z,col,b);
   if(cat||wolf||mask){
     band(4,-4,-2,7,2,6,chin,1);band(5,-3,-3,8,1,3,chin,1);
     band(5,0,-1,7,4,5,light,1);band(3,3,5,6,4,8,chin);
     if(mask||wolf){
       band(3,0,5,6,3,8,deep);band(5,0,-1,7,3,6,deep);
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
   const eye=group(head,'Eye'+s,s*(cat?3.83:4.49),1.76,7.43);
   eye.rotation.set(0,s*(cat?.42:.68),s*.15,'YXZ');
   const iris=vox(eye,'Iris',0,0,0,.42),gold=kind==='leopard'?'a2eacc':'ffbf49';
   iris.b(-3,-3,-2,3,3,2,black,1).b(-2,-2,1,2,2,3,cat||wolf?gold:deep)
     .b(-1,-2,2,1,2,3,black).at(-1,1,3,white).build();
   const ear=group(head,'Ear'+s,s*(bull?6:4),bull?2:4,0),e=vox(ear,'Pinna');
   const pointed=wolf||kind==='lynx'||kind==='squirrel',torn=id==='halfear'&&s>0;
   if(bull)e.b(-2,-1,-1,2,6,2,fur,1).b(-1,0,1,1,5,2,dark);
   else if(pointed){
     for(let j=0;j<3;j++)e.b(j-3,j*2,-2,3-j,j*2+3,1,j>1?deep:fur)
       .b(j-2,j*2,1,2-j,j*2+2,2,'b86f59');
     if(kind!=='wolf')e.b(-1,6,-1,1,9,1,deep).b(0,9,-1,1,11,0,deep);
   }else{
     const high=otter?3:torn?3:5;
     e.b(-3,0,-2,3,high,2,ink,1).b(-2,1,1,2,high-1,2,bear?dark:'ce8773');
     if(torn)e.b(-3,2,-2,-1,4,1,ink);
     if(cat&&!torn)e.b(-1,2,-2,1,4,-1,white);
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
 for(const s of sides){
   const x=s*4;
   f.b(x-2,3,2,x+2,7,8,dark,1).b(x-2,6,3,x+2,8,7,light,1)
    .b(x-1,4,6,x+1,7,9,deep).at(s>0?2:-3,3,22,deep);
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
function brush(body,kind,id,c){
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
   const band=kind==='raccoon'||feline(kind);
   b.b(-r,-r,-7,r,r,1,silver?'c3dadd':c[2],r>=2?1:0);
   if(band)b.b(-r,-r,-7,r,r,tip?-2:-4,silver?c[1]:black,r>=2?1:0);
   if(croc)for(let z=-6;z<0;z+=3)b.b(-1,r-1,z,1,r+2,z+2,c[3]);
   if(kind==='wolf'||kind==='buffalo')b.b(-r,-r,-7,r,r,1,tip?c[0]:c[1],1);
   b.build();
 }
}

export function beast(kind,id){
 const c=Fauna.ramp(kind,id),[h,l,r,,,y,k]=build[kind];
 const rig=group(null,kind),body=group(rig,'Spine',0,h,0),croc=kind==='croc';
 barrel(body,kind,id,c);
 const head=group(body,'Skull',0,y,l+(feline(kind)?3:1));
 head.scale.setScalar(k);
 if(croc)reptile(head,id,c);else muzzle(head,kind,id,c);
 brush(body,kind,id,c);
 const thick=kind==='bear'||kind==='buffalo';
 for(const s of sides)for(const e of sides){
   const w=thick?4:r>=7?3:2,hip=group(rig,'Hip'+s+'/'+e,s*(croc?r:r-w*.83),h,e*round(l*.56));
   const knee=round(h*.57),foot=group(hip,'Foot',0,-knee,0),a=h-knee;
   const thigh=vox(hip,'Thigh'),shin=vox(foot,'Shin');
   thigh.b(-w,-knee-1,-w-1,w,2,w+1,c[2],1).b(-w,-knee-1,-w,w,2-knee,w,c[1],1);
   if(e<0)thigh.b(-w,-knee+1,-w,w,3,w+2,c[2],2);
   if(feline(kind))for(let j=2;j<knee-2;j+=4)
     thigh.b(-w,-j,-w-1,w,1-j,w,c[0],1);
   thigh.build();
   const t=max(2,w-1),paws=feline(kind)||kind==='wolf';
   shin.b(-t,-a,-t,t,1,t,c[paws?2:1],1);
   const paw=vox(foot,'Paw');
   paw.b(-t,-a,-t,t,2-a,t+2,paws?c[4]:c[0],1);
   if(paws||kind==='bear'){
     // The right forepaw's missing outer toe matches the print in the notebook.
     for(let j=-t;j<t;j++)if(!(id==='halfear'&&s<0&&e>0&&j===-t))
       paw.b(j,-a,t+1,j+1,1-a,t+3+(j===0||j===-1?1:0),c[0]);
   }
   if(croc)hip.scale.x=1.42;
   shin.build();paw.build();
 }
 return rig;
}

export function poseBeast(rig){
 const kind=rig.name,get=n=>rig.getObjectByName(n),body=get('Spine'),head=get('Skull'),jaw=get('Jaw');
 const [h,,,,,y]=build[kind],croc=kind==='croc',cat=feline(kind),squirrel=kind==='squirrel';
 const ears=sides.map(s=>get('Ear'+s)),eyes=sides.map(s=>get('Eye'+s)),tail=[];
 for(let i=0;get('Switch'+i);i++)tail.push(get('Switch'+i));
 const limbs=sides.flatMap(s=>sides.map(e=>{
   const hip=get('Hip'+s+'/'+e);
   return {s,e,hip,foot:hip.getObjectByName('Foot')};
 }));
 return (t,w,g,alert,look,cycle,lift,fold,flight,snarl,swim,rest)=>{
   const step=TAU*cycle,breath=sin(t*2.62),twitch=max(0,sin(t*4.42))**22;
   const crouch=.46*rest+.17*snarl,low=croc?.6:1;
   body.rotation.set(.11*g+.024*w*cos(2*step),.036*w*sin(step),.012*breath);
   body.position.y=h+.13*breath+.39*w*cos(2*step)-crouch*h;
   head.position.y=y+2*alert-3*g-snarl*2;
   head.rotation.set(.04+.52*g-.15*alert+.04*breath+.046*w*cos(2*step),.64*look,.024*breath,'YXZ');
   jaw.rotation.x=.025+.023*breath+snarl*(.58+.083*sin(9*t))+.12*g*abs(sin(5.4*t));
   for(let i=0;i<2;i++){
     if(ears[i])ears[i].rotation.set(-.22-.42*twitch-.42*snarl,.14*sides[i],
       -sides[i]*(kind==='buffalo'?1.66:.39-.25*alert+.07*breath));
     eyes[i].scale.y=(1-.98*max(0,sin(t*1.66))**230)*(1-.97*fold)*(1-.53*rest);
   }
   for(let i=0;i<tail.length;i++){
     const pitch=kind==='buffalo'?(i?0:-1.39):squirrel?.071*breath:
       croc?0:i===0?-.52+.34*alert:cat&&i>=3?.36:.072;
     tail[i].rotation.set(pitch+.042*sin(2.4*t-i*.53),.15*sin(t*1.7-i*.72)+
       (croc?.28:.14)*w*sin(step-i*.71)+.12*look,.026*breath);
   }
   for(const {s,e,hip,foot} of limbs){
     const phase=step+(squirrel?1.54*e+s*.11:e*s*PI*.5);
     const swing=sin(phase)*w,knee=max(0,cos(phase))*w;
     hip.position.y=body.position.y;
     hip.rotation.set(low*.49*swing+e*(.12+.72*fold+crouch*1.52),0,s*(croc?.72:.09*swim+.056));
     foot.rotation.x=-e*(.22+.54*knee+1.15*fold+crouch*2.46);
   }
 };
}
