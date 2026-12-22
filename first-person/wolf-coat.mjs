import {vox} from '../art/hunter/voxel.mjs';

const {abs,min,max,round,floor,sin}=Math;
function soften(a,b,u){
 const x=min(1,max(0,(u-a)/(b-a)));
 return x*x*(3-2*x)
}
function shade(a,b,f){
 const x=parseInt(a.replace('#',''),16),y=parseInt(b.replace('#',''),16);
 return [16,8,0].map(j=>round(((x>>j)&255)*(1-f)+((y>>j)&255)*f).toString(16).padStart(2,'0')).join('')
}
// Match the three existing voices without rounding the gameplay size.
export const wolfFrame=size=>size<.993?0:size<1.116?1:2;

// Tuck up the abdomen in front of the hind legs. Bring the fur up
// over the withers and down the front of the chest to meet the throat.
export function wolfCoat(body,coat,frame,[ink,dark,fur,tip,bib],id){
 const build=frame-1;
 const silver=id==='legend2',edge=silver?'fff7dd':shade(tip,bib,.621);
 const back=shade(ink,dark,.739),neck=shade(fur,tip,.521);
 const contour=shade(fur,dark,.544);
 const crest=vox(body,'Hackles',.014,0,-.019);
 for(let z=-17;z<20;z++){
   const side=z+.5;
   const hip=soften(7.4,0,abs(side+10));
   const rib=soften(10.3,0,abs(side-5));
   const chest=soften(13,0,abs(side-11));
   const throat=soften(11,0,abs(side-15));
   const tail=soften(-18,-12,side)**.51,chin=soften(20.4,15.7,side)**.46;
   const cover=tail*chin;
   const h=round((6.8+1.03*hip+1.53*chest+4.8*throat+build*.83*chest)*cover);
   const j=round((5+2.14*hip+2.6*rib+3.19*chest+1.76*throat+build*(.59+.75*chest))*cover);
   const width=(5.39+1.31*hip+1.19*rib+1.45*chest+1.19*throat+build*(.52+chest*.46))*cover;
   for(let y=-j;y<h;y++){
     const u=(y+j+.5)/(h+j);
     const w=round(width*max(0,1-abs(2*u-1)**2.32)**.446);
     for(let x=-w;x<w;x++){
       const q=abs(x+.5),l=floor((z+floor(y/4))/3);
       const n=sin(l*57.45+floor(q/2)*12.39);
       const saddle=.663-.131*hip+.052*chest+.05*n;
       const v=u+.025*n;
       let tone=v<.187?bib:v<.326?neck:v<saddle?fur:v<saddle+.112?contour:v<.885?dark:back;
       if(z>8){
         const t=(z-8)*.061+.28-.039*q+n*.049;
         if(v<t)tone=v<t-.165?bib:edge;
         else if(v<t+.096)tone=tip;
         if(v>.81)tone=silver&&side>12?edge:n<-.38?contour:dark
       }
       coat.at(x,y,z,tone)
     }
   }
   // One movable guard coat, buried several voxels deep at rest.
   if(z>=0&&z<=15){
     const w=round(1.62+1.72*chest+.67*throat+.29*build);
     for(let x=-w;x<w;x++){
       const q=abs(x+.5),a=sin(23*floor((z+q)/2)+floor(q)*.97);
       const top=h+round(.68+.28*a+.76*chest-.311*q);
       crest.b(x,h-5,z,x+1,top,z+1,silver&&z>9?tip:contour)
          .b(x,top-2,z,x+1,top,z+1,silver&&z>9?edge:a>.48?dark:back);
       if(a<-.58&&q<1.56)crest.at(x,top,z,silver&&z>9?bib:contour)
     }
   }
 }
 for(let x=-6-frame;x<6+frame;x++){
   const q=abs(x+.5);
   const low=round(-10.26-build*.839+q*.76);
   const end=q<2?21:q<5?20:19;
   coat.b(x,low,13,x+1,7-round(q*.57),end-1,edge);
   coat.b(x,low+1,16,x+1,4-round(q*.531),end,q>5?edge:bib);
   if(q>4)coat.b(x,low+3,11,x+1,7-round(q*.11),17,neck)
 }
 crest.build()
}

export function raiseRuff(rig,ears,tail){
 const ruff=rig.getObjectByName('Hackles');
 let level=0;
 return (state,dt,t,fold,water,walk,rest)=>{
   const stage=state?.stage;
   const watch=stage==='guard',call=stage==='challenge';
   const facing=watch?.38+.387*soften(.3,3.32,state.t):call?1:stage==='prowl'||stage==='warn'?.83:stage==='rush'?.61:0;
   const goal=facing*(1-fold)*(1-water);
   if(!(dt>=0&&dt<.3)||fold)level=goal;
   else level+=(goal-level)*(1-Math.exp(-dt*(goal>level?5.3:3.14)));
   rig.userData.hackles=level;
   ruff.position.y=-.39+level*(2.91+.103*sin(t*5.87));
   // The heavy end follows the root. Let the tail straighten as
   // the wolf watches, then drop as the muzzle lifts to howl.
   const lift=call?soften(.08,.78,state.t)*soften(3.24,2.44,state.t):0;
   const step=(1-fold)*(1-water);
   for(let i=0;i<tail.length;i++){
     const bone=tail[i],wave=t-.149*i;
     const base=i===0?-.695+.263*walk+.347*level-.141*lift+.279*rest:
       i===1?-.171+.142*level:i===2?.145:.202-.127*level;
     const swing=.058*sin(2.819*wave)+.094*walk*sin(7.191*wave);
     bone.rotation.x+=(base+swing-bone.rotation.x)*step;
     bone.rotation.y*=1-.76*level
   }
   if(level<.001)return;
   for(const [index,ear] of ears.entries()){
     ear.rotation.x-=.224*level;
     ear.rotation.z+=(index?-1:1)*.253*level
   }
 }
}

export function wolfSide(f,sign,frame,[,dark,fur,tip,bib]){
 const stroke=(x,y,z,X,Y,Z,tone)=>f.b(sign<0?-X:x,y,z,sign<0?-x:X,Y,Z,tone);
 const shade1=shade(fur,dark,.474),edge=shade(tip,bib,.475);
 // The cheek sweeps back below the dark eye. Keep the catchlight clear.
 stroke(3,3,5,5,4,7,tip);
 stroke(5,-1,0,7,1,4,edge);
 stroke(4,-3,-3,6,1,2,bib);
 stroke(3,1,-4,6,4,0,fur);
 if(frame){
   stroke(5,-3,-4,8,0,2,edge);
   stroke(5,0,-3,7,2,1,shade1)
 }
 if(frame===2){
   stroke(5,-2,-5,8,1,-1,shade(tip,fur,.291));
   stroke(4,3,-4,6,5,2,dark)
 }
}
export function wolfBrush(tuft,c,i,frame){
 const [ink,deep,fur,tip]=c;
 for(let z=-7;z<1;z++){
   const d=i*6-z,r=round((d<7?2.5+d*.213:d<14?4:d<18?3.68:max(1,3.68-(d-18)*.391))+.27*(frame-1));
   for(let y=-r;y<r;y++){
     const w=r-(r>2&&abs(y+.5)>r-1?1:0);
     const v=y/r,l=d>19+(v<.23?1:0);
     const col=l?ink:v<-.52?tip:v<.26?fur:deep;
     tuft.b(-w,y,z,w,y+1,z+1,col)
   }
 }
}

// Settle onto the lower shoulder and the outside of the cheek.
// Tuck only the two lower legs so that toe positions stay on the soil.
export function settleWolf(d,drop){
 const {rig,k,bulk,side,zones:{head}}=d;
 rig.rotation.x-=.061*drop;
 rig.position.y+=k*(1.071*bulk-.229)*drop;
 head.position.x=side*(.606-.968*bulk)*drop;
 const inward=bulk===0?1.51:bulk===1?.633:.3;
 for(const e of [-1,1]){
   const lower=rig.getObjectByName('Hip'+(-side)+'/'+e);
   lower.position.x=-rig.getObjectByName('Hip'+side+'/'+e).position.x+side*inward*drop;
   lower.rotation.z-=side*((bulk===0?.049:bulk===1?.059:.103)+e*.0067)*drop
 }
}

// The hock points rearward. Leave the ankle hinge, paw pad and contact
// probe at the same positions so the legs still plant on the terrain.
export function wolfLeg(upper,lower,front,knee,ankle,frame,[,dark,fur,tip,bib]){
 const tawny=shade(tip,fur,.43),heel=shade(fur,dark,.46);
 for(let j=-3;j<=knee;j++){
   const f=soften(1,knee,j),back=front?0:round(1.51*sin(.314*(j+1)));
   const w=round((front?2.96:3.59)+.58*(frame-1)-f*(front?.96:1.49));
   const r=round((front?4.27:5.42)-f*(front?2.09:3.31));
   const z=front?-round(.76*f):back;
   for(let i=-r;i<=r;i++){
     const half=max(1,w-(abs(i)>=r?1:0));
     let color=j>knee-4?tawny:i<-1?heel:i>r-2&&front?tawny:fur;
     if(!front&&i<0&&j<4-i*.3)color=i<=-r+1?dark:heel;
     if(j===knee&&i<r)color=heel;
     upper.b(-half,-j,z+i,half,1-j,z+i+1,color)
   }
 }
 const w=frame===0?1:2;
 lower.b(-2,1-ankle,-2,2,1,2,tawny,1);
 lower.b(-w,-ankle+1,-2,w,-ankle+5,2,tip,1);
 lower.b(-2,1-ankle,-1,2,4-ankle,2,tip,1);
 lower.b(-1,1-ankle,1,1,3-ankle,2,bib);
 lower.b(-1,-3,-3,1,1,0,heel,1);
 if(!front)lower.b(-2,-2,-4,2,2,1,heel,1)
}
