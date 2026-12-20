import {sin,cos,round,smooth,clamp} from './land.mjs';
import {skyState} from './ephemeris.mjs';

// A miniature south-facing sky. East is on the left. Flatten the
// altitude into the clear strip over the original mountain silhouette.
function bearing(yaw,h){
 return round(47.5-37*sin(yaw)*cos(h))
}
function height(h){
 return round(16-10.5*Math.sqrt(clamp(sin(h)/.83)))
}
function stars(g,box,sky){
 const {starlight,moonlight,milkyWay,ms}=sky;
 if(starlight<.01)return;
 const turn=96*(ms/86164091%1);
 for(let i=0;i<22;i++){
   g.globalAlpha=starlight*(i%4===0?.96:.78)*(1-(i%4===0?.48:.95)*moonlight);
   box((37*i+turn)%96,1+(i*11)%13,1,1,i%3?'#ffefd0':'#9cbef1')
 }
 if(milkyWay>.03){
   g.globalAlpha=milkyWay*.26;
   for(let j=0;j<15;j++){
     const x=(turn+27+j*1.4)%96;
     box(x,j,2+j%3,1,'#aaaeea');
     box(x-4+j%4,j,1,1,'#e6d8f1')
   }
 }
 g.globalAlpha=1
}
function discs(g,box,disk,sky){
 const {sunYaw:S,sunHeight:H,moonYaw:M,moonHeight:A,phase,moonlight,night}=sky;
 if(H>-.006){
   const x=bearing(S,H),y=height(H);
   g.globalAlpha=smooth(-.006,.027,H);
   disk(x,y,8,'#fff5ad4d');disk(x,y,6,'#ffd44d');
   disk(x,y,5,'#fff2a7');disk(x-1,y-1,3,'#fffddd');
   g.globalAlpha=1
 }
 if(A<-.006||phase<.005)return;
 const x=bearing(M,A),y=height(A);
 // Project the Sun onto the Moon's tangent plane, as in the sky shader.
 const right=cos(H)*sin(S-M),up=cos(A)*sin(H)-sin(A)*cos(H)*cos(S-M);
 const face=2*phase-1;
 const alpha=smooth(-.006,.04,A)*smooth(.005,.06,phase);
 g.globalAlpha=.17*moonlight*night;
 disk(x,y,6,'#fff4cc');
 g.globalAlpha=.67*night*alpha;
 disk(x,y,4,'#29304c');
 g.globalAlpha=(.39+.61*night)*alpha;
 const light=A<.16?'#ffd98f':'#fff3d3';
 for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
   const w=19-i*i-j*j;
   if(w>0&&i*right-j*up+face*Math.sqrt(w)>0)
     box(x+i,y+j,1,1,(i===2&&j>=0&&j<2||i===-1&&j===-2)?'#e2d6bf':light)
 }
 g.globalAlpha=1
}
export function horizon(g,c,x,y,w,h){
 Daylight.sky(g,c,x,y,w,h,{stars,discs,sky:skyState(c)})
}
