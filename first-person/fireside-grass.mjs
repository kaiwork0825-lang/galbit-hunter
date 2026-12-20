import {Blocks,GRASS,tint} from './blocks.mjs';
import {sin,cos,abs,min,max,height,rng,smooth} from './land.mjs';

// Pick the last firm step on this seed's bank. On a narrow bank, the
// first view over the water is through reeds directly beside the camp.
export function grassEdge(view,root,x,z){
 let score=-Infinity,source;
 const landing=max(.02,height(x-1,z-1.49));
 for(let j=0;j<14;j++)for(const dx of [.452,.862,.075,1.238,-.369,1.621]){
   const u=x+dx,v=z-5.344+.251*j,y=height(u,v);
   const dry=min(height(u-.231,v+.298),height(u+.25,v+.298),y);
   const k=(dry>.04?10:dry)-abs(dx-.489)*1.029-.176*j-abs(y-landing)*1.426;
   if(k>score){score=k;source={x:u,z:v,y:max(.022,y)}}
 }
 const {x:u,z:w}=source;
 const seed=rng(733);
 const [left,right,back]=[0,1,2].map(()=>new Blocks(root,view.material,'바스락거리는 갈대밭',0));
 const gold=[0x957241,0xa58545,0xce9856,0x8b7a3f,0x796434];
 for(let i=0;i<269;i++){
   const dx=(seed()-.5)*4.78,dz=(seed()-.763)*2.571;
   const px=u+dx,pz=w+dz,y=height(px,pz);
   // Keep the folding chair, stump and the sightline above the cup clear.
   if(pz>z-2.57&&px<x-.138||pz>z-2.029||abs(px-x+1.234)<.731&&pz>z-2.912)continue;
   const r=seed(),s=seed(),hole=dz>-.27&&abs(dx-.231*dz)<.44;
   const h=(1.092+.803*r-.13*abs(dx)-.279*max(0,dz))*(hole?.246:1);
   const b=abs(dx)<.91&&dz>-.97?(dx<0?left:right):back;
   const ink=gold[i%5],base=min(y-.061,source.y-.073);
   const end=max(y,source.y)+h,angle=s*6.283;
   for(let k=0;k<4;k++){
     const a=k*1.61+angle,v=h*(.153+.307*seed());
     b.blade(px,base,pz,.061+.065*r,end-base-.24*seed(),a,cos(a)*v,sin(a)*v,
       tint(ink,.56+.261*seed()),.129,GRASS,.125)
   }
   if(hole||i%4===0)continue;
   b.blade(px,base,pz,.034,end-base+.07,angle,.063,.026,ink,.117,GRASS,.66);
   for(let k=0;k<2;k++){
     b.blade(px+.061,end-.041,pz+.025,.057,.244+.083*r,angle+k*1.717,.06,.024,
       i%3?0xc4a471:0xae925c,.158,GRASS,.487,.115)
   }
 }
 back.flush();
 const focus=[left,right].map(side=>{
   const [mesh]=side.flush();
   if(mesh){
     mesh.geometry.translate(-u,-source.y,-w);
     mesh.position.set(u,source.y,w)
   }
   return mesh
 });
 source.sway=time=>{
   for(let j=0;j<2;j++){
     const m=focus[j];if(!m)continue;
     const t=time-.091*j;
     const sway=(at,force,span)=>{
       const u=t-at;
       return u<0||u>span?0:force*sin(u*18)*(1-smooth(.06,span,u))
     };
     const part=smooth(19.203,19.617,t)*(1-smooth(19.89,20.609,t));
     m.rotation.z=(j?-1:1)*(sway(13.43,.108,1.03)+sway(14.62,.071,.812)+sway(18.22,.06,.45)+.31*part);
     m.rotation.x=.121*part
   }
 };
 return source
}
