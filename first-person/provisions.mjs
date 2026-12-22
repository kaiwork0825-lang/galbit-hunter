import {T,group,vox} from '../art/hunter/voxel.mjs';

// Colours and silhouettes follow the field icons in campart.js. Each object
// stands on y=0 in metres with its display face towards +Z.
const {abs,max,min,round,sqrt,sin,cos,hypot}=Math;
const noise=(x,y,z)=>((x*719^y*193^z*73)>>>0)%97;
// Cut the voxels themselves. Each bite reveals a new, curved inner surface.
function food(root,unit){
 const bites=[1,2,3].map(i=>group(root,'Bite '+i));
 root.userData.bites=bites;
 return bites.map(b=>vox(b,'Mouthful',0,0,0,unit))
}

function rice(root){
 const parts=food(root,.0036),v=parts[2];
 // A triangular rice ball folded into a strip of nori. The seaweed
 // continues underneath the rice and up the other side.
 for(let y=0;y<24;y++){
  const w=min(14,15.6-y*.565,11+y*1.25),d=min(8.2,4.5+y,4+(23-y)*.64);
  for(let x=-14;x<14;x++)for(let z=-9;z<9;z++){
   const X=x+.5,Z=z+.5,u=abs(X/w)**3+abs(Z/d)**3;
   const grain=noise(x,y>>1,z);
   if(u>1+(grain<9?.08:0))continue;
   const ink=abs(X)<5&&((abs(Z)>6&&y<10)||y<2);
   const c=ink?(y<2||abs(X)>4?'172934':grain<24?'376166':grain<51?'294c50':'213742'):
    y<2?'dcb984':grain<12?'fff2b7':grain<26?'ffedcc':grain>87?'ffffff':'ffffe8';
   const first=(X+3)**2+(y-23)**2+.7*(Z-3)**2<12**2;
   const second=(X-6)**2+(y-17)**2+.68*(Z-4)**2<12**2;
   parts[first?0:second?1:2].at(x,y,z,c);
  }
 }
 for(const side of [-1,1]){
  for(let y=0;y<6;y++){
   const depth=min(9,6+y),z=side===1?depth-1:-depth;
   v.b(-5,y,z-(side===1?1:0),5,y+1,z+(side===1?1:2),'213742');
   if(y>=2&&y<8)v.at(-4,y,z,'376166');
   if(y>=3&&y<7)v.at(1,y,z,'142b35');
  }
 }
 for(const piece of parts)piece.build();
}

export function joint(root,burnt,raw=false){
 const p=raw?['541d2c','78202b','983338','bd4147','d96061','ffb9a1']:burnt?['241c24','302633','4b3e3e','604d44','806054','9d725b']:
  ['4e2720','763425','a94d24','cb6729','e98f2b','ffbf42'];
 const parts=food(root,.0036),bone=root.userData.bone=group(root,'Bone');
 const v=vox(bone,'Marrow bone',0,-.036,0,.0036);
 bone.position.y=.036;
 // The shaft stays between the two hands until the throwing motion.
 v.b(-19,8,-2,19,12,2,'dcb984',1).b(-19,10,-2,19,12,2,'fff2b7',1);
 for(const s of [-1,1]){
  const x=18*s;
  for(const dz of [-2,2]){
   v.b(x-3,7,dz-2,x+3,13,dz+2,'dcb984',1)
    .b(x-3,9,dz-2,x+3,14,dz+2,'fff2b7',1).b(x-2,12,dz-2,x+2,14,dz+1,'ffffe8',1);
  }
 }
 v.build();
 for(let x=-15;x<15;x++)for(let y=0;y<20;y++)for(let z=-10;z<10;z++){
  const X=x+.5,Y=y+.5,Z=z+.5;
  const r=9.3+sin(X*.43)*.55-X*.065;
  const u=abs(X/14.9)**3+(abs(Y-9.9)/r)**2.35+abs(Z/r)**2.4;
  const n=noise(x>>1,y>>1,z>>1);
  if(u>1+(n<12?.055:0))continue;
  let tint=Y<3?1:Y<8?2:Y<15?3:4;
  const stripe=(x+round(z*.46)+round(y*.24)+50)%7;
  if(!raw&&stripe<2&&Y>10)tint=stripe===0?1:2;
  else if(n<12)tint--;else if(n>76||Y>=18)tint++;
  let c=p[tint];
  if(!burnt&&!raw&&u<.63)c=n>70?'ffbf80':n<20?'d77b52':'e5956a';
  if(u>.8&&Y>=13&&n>87)c=raw?'ebb799':burnt?'806054':'ffdc78';
  if(y>=8&&y<12&&abs(Z)<2)continue;
  const first=(X+6)**2+(Y-17)**2+.7*(Z-5)**2<10.8**2;
  const second=(X-7)**2+(Y-14)**2+.6*(Z-4)**2<11.5**2;
  parts[first?0:second?1:2].at(x,y,z,c);
 }
 for(const piece of parts)piece.build();
}

function berries(root){
 const parts=food(root,.0023),[b,m,v]=parts;
 // Four raspberries assembled from individual drupelets.
 const fruits=[[-7,6,3,m],[6,6,4,v],[-5,10,-7,m],[5,16,-1,b]];
 for(const [cx,cy,cz,fruit] of fruits){
  fruit.b(cx-4,cy-4,cz-4,cx+4,cy+4,cz+4,'8c2230',2);
  for(let j=0;j<4;j++){
   const count=[5,8,8,6][j],r=[2.7,4,4,3][j];
   for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count+.43*j;
    const x=cx+round(r*cos(a)),y=cy+j*3-4,z=cz+round(r*sin(a));
    const c=j===0?'8c2230':j===3||i%3===1?'ee5243':'ca3230';
    fruit.b(x-2,y-2,z-2,x+2,y+2,z+2,c,1)
     .b(x-1,y+1,z-1,x+1,y+2,z+1,j>1?'f98367':'ee5243');
    if(j>=2&&i%2===1)fruit.at(x-1,y+1,z+1,'ffb48b');
   }
  }
  fruit.b(cx-2,cy+4,cz-2,cx+2,cy+6,cz+2,'698038',1);
 }
 for(const s of [-1,1]){
  for(let i=0;i<11;i++){
   const x=4+s*i,y=21+round(i*(s>0?.58:.37)),z=-2-round(i*.25);
   const w=min(3,i+1,11-i);
   b.b(x,y-1,z-w,x+1,y+1,z+w,'385238').b(x,y,z-w,x+1,y+1,z+w,'698038')
    .at(x,y+1,z,'9cac4a').at(x,y,z+w-1,'9cac4a');
  }
 }
 for(const piece of parts)piece.build();
}

// Three rows of dark chocolate. Each raised square catches the sun along
// the upper bevel, with a bite cutting diagonally through the break lines.
function chocolate(root){
 const layers=food(root,.0037);
 for(let x=-9;x<9;x++)for(let y=0;y<27;y++){
   const u=(x+9)%6,w=y%9,seam=!u||!w;
   const bevel=u===1||u===5||w===1||w===8;
   const z=seam?1:bevel?2:3;
   const part=y>=19+round(2*sin(x*.41))-Number(x<0)?0:y>=10+round(1.6*cos(.42*x))?1:2;
   const v=layers[part];
   v.b(x,y,-2,x+1,y+1,z,'502128');
   let c=seam?'361922':u===1?'bd7553':w===8?'d78c5c':u===5||w===1?'57232a':'90432f';
   v.at(x,y,z,c);
   if(w===6&&!bevel&&!seam)v.at(x,y,z,'a95437');
   if(x===-9)v.at(x,y,z-1,'cd7545');
 }
 for(const b of layers)b.build()
}
// A barley-sugar drop with honey stripes. The bite reveals the paler
// centre of the sweet until only the fingertips remain.
function candy(root){
 const layers=food(root,.0036);
 for(let x=-8;x<8;x++)for(let y=0;y<18;y++)for(let z=-6;z<6;z++){
   const X=x+.5,Y=y-8.5,Z=z+.5;
   const d=(X/7.7)**2+(Y/8.9)**2+(Z/5.7)**2;
   if(d>1)continue;
   const swirl=(round(4*Math.atan2(Y,X)+sqrt(X*X+Y*Y)*1.2)+62)%6;
   let c=d<.52?'ffdb6d':Z<0?'b74a13':swirl<2?'ffce3d':swirl<4?'fa9917':'e96a12';
   if(d>.58&&Y>3&&Z>1&&X< -1)c=d>.81?'fff9cb':'ffe178';
   if(Y< -4&&Z>0)c=swirl<2?'ffb827':'c95414';
   const part=Y>3+sin(x*.48)?0:Y> -2+cos(x*.43)?1:2;
   layers[part].at(x,y,z,c)
 }
 for(const b of layers)b.build()
}

function canteen(root){
 const unit=.0035;
 root.userData.lip=54*unit;
 const v=vox(root,'Enamel flask',0,0,0,unit);
 // A flattened flask, gold webbing and the drop emblem on both faces.
 const profile=[[0,8,5],[3,12,8],[8,14,9],[12,15,10],[31,15,10],[38,13,9],
  [42,10,7],[44,6,5],[46,5,5]];
 for(let i=1;i<profile.length;i++){
  const [lo,w,d]=profile[i-1],[hi,W,D]=profile[i];
  for(let y=lo;y<hi;y++){
   const f=(y-lo)/(hi-lo),rx=w+(W-w)*f,rz=d+(D-d)*f;
   const belt=y>=7&&y<13;
   for(let x=-16;x<16;x++){
    const X=x+.5;
    if(abs(X)>=rx+Number(belt))continue;
    const depth=round((rz+Number(belt))*(1-abs(X/(rx+Number(belt)))**2.35)**.43);
    let c=y<3?'213742':y<7||X>12?'376166':X>7||y<19?'458b92':'62bbc0';
    if(X< -9&&y>17||y>37&&X<1)c='afeee2';
    if(X< -11&&y>24&&y<33||X< -1&&y===39)c='d8f7f1';
    if(belt)c=y===7?'85493c':y===12?'ffdc78':X>8?'b88854':y===10?'ffdc78':'dcb984';
    v.b(x,y,-depth,x+1,y+1,depth,c);
   }
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   const w=[1,1,2,2,3,4,4,5,5,5,5,4,3,2][i];
   for(let x=-w;x<w;x++){
    const c=i>=11?'afeee2':i>7&&x<0||i<6&&x>=0?'ffffe8':'fff2b7';
    v.at(x,34-i,s===1?10:-11,c);
   }
  }
 }
 // Rolled brass rim with a dark open mouth and a hint of water inside.
 for(let x=-6;x<6;x++)for(let z=-6;z<6;z++){
  const r=hypot(x+.5,z+.5);
  if(r>5.85)continue;
  for(let y=44;y<54;y++){
   if(y>45&&r<3.7||y>=47&&y<=50&&r>5)continue;
   const c=r<3.7?'184254':y<47?'213742':y===53?'ffdc78':
    y<51?'b88854':x<0?'ffbf42':'e98f2b';
   v.at(x,y,z,c);
  }
 }
 v.build();
}

function spring(root){
 const v=vox(root,'Spring water',0,0,0,.0032);
 // Trace the two palms, with the deepest part along the central seam.
 for(let x=-18;x<18;x++)for(let z=-15;z<15;z++){
  const X=x+.5,Z=z+.5,n=noise(x>>1,0,z);
  const r=(X/16.8)**2+((Z-.9*sin(X*.39))/13.4)**2;
  if(r>1+.072*sin(Z*.85)+.049*cos(X*1.1))continue;
  const edge=r>.87,h=(r>.72&&n>53)?5:4;
  const glint=abs(r-.49)<.09&&x*z<0&&n>58;
  const c=glint||edge&&n>82?'ecfff9':edge&&n>39?'afeee2':n<29?'62bbc0':'83cecb';
  v.b(x,round(3*abs(X/17)),z,x+1,h,z+1,'458b92').at(x,h,z,c);
 }
 v.build(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.79,
  roughness:.27,flatShading:true}),false);
 root.userData.glints=[0,1,2].map(i=>vox(root,'Surface glint',0,0,0,.0015)
  .b(-2-i,0,-1,2+i,1,1,'e5ffff').build());
}

export function provisions(parent){
 const models={};
 for(const [id,build] of Object.entries({rice,chocolate,candy,roast:r=>joint(r,false),char:r=>joint(r,true),
   berry:berries,water:canteen,drink:spring})){
  const root=models[id]=group(parent,id);
  build(root);
 }
 return models
}
