import {kilnLeaves} from './kiln-leaves.mjs';
import {earth,bed} from './earth-signs.mjs';
import {WOOD,GRASS,tint} from './blocks.mjs';
import {fieldBrush} from './field-hands.mjs';
import {sin,cos,abs,max,min,atan2,PI,hypot,smooth,obstacleBetween,blocked} from './land.mjs';

// Choose a real boot from the approach. A camera directly over the
// player's shoulder can start inside the dome on a northern approach.
// Test the whole lean and a strip either side, including the far lens.
export function backTrail(x,z,h,trail){
 const dx=h.x/8,dz=h.y/8;
 const outside=(u,v)=>hypot((u-x)/2.414,(v-z+2.107)/1.906)>1;
 const angles=[0,.473,-.473,.909,-.909,1.382,-1.382,1.921,-1.921,2.49,-2.49,PI];
 for(let j=trail.length-1;j>=0;j--){
   const mark=trail[j],u=mark.x/8,v=mark.y/8;
   const d=hypot(u-dx,v-dz);
   if(d<1.75||d>9.6||mark.wet||mark.over||!outside(u,v)||blocked(u,v,.11))continue;
   const y=max(.021,bed(u,v))+.148;
   const from=atan2(dx-u,dz-v),r=1.434;
   for(const offset of angles){
     const yaw=from+offset,ax=sin(yaw),az=cos(yaw);
     let good=true;
     for(const k of [0,.51,1.121]){
       const a=u+r*k*ax,b=v+r*k*az;
       if(!outside(a,b)||blocked(a,b,.271)){good=false;break}
     }
     if(!good)continue;
     for(const w of [0,-.24,.24]){
       const a=u+w*az,b=v-w*ax;
       const eye={x:a+r*ax*1.113,z:b+r*az*1.113,y:y+1.11};
       if(obstacleBetween(eye,{x:a,z:b,y})<Infinity){good=false;break}
     }
     if(good)return {x:u,z:v,y,yaw,h:1.139,radius:r,fov:52.8,press:.672,step:j}
   }
 }
 // No dry tread nearby (for example a ford). Stay on the open apron
 // instead of aiming through the kiln at a distant, invented footprint.
 return {x:x-.31,z:z+.267,y:max(.021,bed(x,z))+.136,yaw:-.467,h:.709,radius:1.858,fov:46,press:.44,step:-1}
}

// A roof of laid earth courses over charred wood. Keep the southern
// approach clear around the original investigation point.
export function charcoalKiln(b,x,z,r,post){
 const y=max(.119,bed(x,z-1.26)),center=z-2.107;
 const masonry=[0x715544,0x8b6a49,0x604539,0x946d4d,0x836050,0x715145];
 const coal=[0x31282a,0x352d2a,0x564338,0x1d1b22,0x4d403c];
 const leaf=[0xb7341b,0xd97824,0xe0a137,0xb36520,0x783625];
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 const at=(u,v,a=0)=>b.local(x+u,y,z+v,a);
 const on=(u,v,a=0)=>b.local(x+u,bed(x+u,z+v),z+v,a);
 const pick=a=>a[Math.floor(r()*a.length)];
 post(0,-2.107,1.253,1.568,2.36);
 post(0,-2.107,1.864,1.178,2.239);
 post(0,-2.107,2.171,.772,1.956);
 for(let i=0;i<8;i++){
   const rx=1.872-.019*i*i,rz=1.364-.014*i*i;
   const count=26-2*Math.floor(.122*i*i),level=.284*i;
   for(let j=0;j<count;j++){
     const a=(j+(i%2)*.5)*PI*2/count;
     const u=sin(a)*rx,v=cos(a)*rz;
     if(v>0&&i<5&&abs(u)<(i<3?.743:i===3?.56:.376))continue;
     b.local(x+u,y,center+v,a);
     const w=2*PI*(rx*abs(cos(a))+rz*abs(sin(a)))*1.09/count;
     const shade=abs(u)<.91&&v>0?.62:.99,ink=tint(pick(masonry),shade);
     const first=i===0?.732:.044,h=.269+.057*r();
     box(0,level-first,0,w,h+first,.547,ink);
     box(.013,level+.023,.234,w*.946,h-.029,.134,tint(ink,.84+.28*r()));
     if(r()<.47)box(w*(r()-.5)*.728,level+.156,.302,w*.33,.052,.043,tint(ink,1.21));
     if(i>=4&&r()<.73){
       const moss=r()>.66?0x9e8138:0x757331;
       box(-.044,level+h-.036,.174,w*.98,.066,.258,moss);
       for(let k=0;k<3;k++){
         const rise=.123+.154*r();
         box((k-1)*.081,level+h-.015,.221,.036,rise,.043,k===1?0xaa8b38:moss,GRASS,.036)
       }
     }
   }
 }
 at(0,-2.091);
 box(0,2.19,0,1.439,.157,1.071,0x614338);
 box(0,2.295,0,.987,.126,.893,0x53382f);
 for(let j=0;j<4;j++){
   at(.409,-2.139,j*PI/2);
   box(0,2.241,.291,.664,.627,.189,j%2?0x583b32:0x684835);
   box(0,2.627,.297,.688,.043,.232,0x3c2e2b);
   box(0,2.843,.305,.817,.141,.223,0x342825)
 }
 at(.409,-2.139);
 box(0,2.818,0,.568,.066,.55,0x1a171b);
 // Deep soot; a heavy lintel and a pair of jambs at the fire hole.
 at(0,-1.768);
 box(0,-.539,0,2.532,2.144,.619,0x1c1a1e);
 box(0,-.317,.628,1.642,.391,1.441,0x30292b);
 box(0,-.253,1.096,1.332,.351,.742,0x272426);
 box(0,1.262,.977,.911,.477,.619,0x342924);
 for(const sign of [-1,1]){
   for(let j=0;j<6;j++){
     const dx=sign*(.768-.029*max(0,j-2)**2);
     at(dx,-.547-.034*j,-sign*.122);
     box(0,j*.241-(j?0:.524),0,.36,.26+(j?0:.524),.726,j%2?0x734c39:0x604437);
     box(-sign*.143,j*.241,-.094,.178,.252,1.34,j%2?0x281f20:0x32282a);
     box(-sign*.061,j*.241+.044,.33,.247,.162,.117,j<4?0x533e35:0x382d28)
   }
 }
 at(0,-.512);
 box(0,1.339,0,.928,.264,.779,0x584339);
 box(0,1.32,.105,.821,.141,.66,0x3a2c29);
 box(0,1.554,.246,.731,.127,.303,0x755744);
 for(let j=0;j<16;j++){
   const len=.483+.312*r(),row=Math.floor(j/5);
   at(((j%5)-2)*.188+.021*row,-1.205,.16*(r()-.5));
   box(0,.036+.152*row,0,.168,.147,len,0x1e1d21);
   box(0,.072+.152*row,0,.193,.092,len+.013,0x29272b);
   box(0,.064+.152*row,len*.5,.139,.107,.033,j%2?0x494043:0x3e373a);
   box(.03,.083+.152*row,len*.5+.02,.028,.089,.027,0x231e21)
 }
 b.reset();
 for(let i=0;i<119;i++){
   const a=r()*PI*2,d=r()**.682;
   const px=x+1.687*d*sin(a),pz=z-.218+1.081*d*cos(a);
   earth(b,px,pz,.191+.297*r(),.141+.192*r(),d>.822?0x745036:d>.572?0x5a4030:0x46312b,.003+.000025*i)
 }
 for(let i=0;i<130;i++){
   const a=r()*PI*2,d=r()**.6;
   const px=x+1.43*d*sin(a),pz=z-.058+.727*d*cos(a);
   earth(b,px,pz,.074+.261*r(),.096+.167*r(),d>.8?0x59432d:pick(coal),.007+.000061*i)
 }
 for(let j=0;j<53;j++){
   const u=(r()-.5)*2.564,v=(r()-.5)*1.071;
   on(u,v,r()*PI);
   const h=.056+.069*r(),w=.052+.122*r(),c=pick(coal);
   box(0,-.033,0,w,h,.063+.071*r(),c);
   box(-.03,h-.036,.008,.33*w,.024,.058,tint(c,1.312))
 }
 // A stack of split oak and a rake leaning on its cut ends.
 for(let i=0;i<12;i++){
   const row=Math.floor(i/4),dx=-1.659+(i%4)*.187-.067*row;
   at(dx,-.331+r()*.081,-.136);
   const dy=.143*row;
   box(0,dy-(row?0:.431),0,.196,.142+(row?0:.431),1.126,0x533729);
   box(0,dy+.021,0,.143,.136,1.118,0x844d2f);
   box(0,dy+.013,.565,.134,.101,.023,0xc58a53);
   box(.019,dy+.017,.578,.028,.066,.012,0x64312a)
 }
 const ctx=fieldBrush(b.material),tool=ctx.brush(b.node,'숯을 긁던 쇠갈퀴',x-1.243,bed(x-1.243,z+.486),z+.486);
 tool.box(0,.021,0,.062,1.747,.064,0x965a31);
 tool.box(0,.036,0,.081,.287,.088,0x564040);
 tool.box(0,1.612,0,.074,.063,.078,0xc29c67);
 tool.box(0,.051,0,.37,.057,.132,0x3a2b2a);
 for(let j=0;j<6;j++)tool.box((j-2.5)*.063,-.031,.054,.031,.111,.112,0x55423c);
 const rake=tool.finish();
 rake.rotation.set(-.439,.221,.359,'YXZ');
 const pile=[];
 for(let j=0;j<29;j++){
   const u=(j%2?1:-1)*(.348+1.44*r()),v=.024+.799*r();
   const px=x+u,pz=z+v;
   const c=pick(leaf),shade=tint(c,.76);
   const py=max(.016,bed(px,pz))+.026;
   const segment=ctx.brush(b.node,'숯검정 위의 단풍잎',px,py,pz);
   segment.box(0,0,0,.079,.01,.059,c);
   segment.box(0,.002,-.029,.034,.012,.071,c);
   for(const side of [-1,1])segment.box(.042*side,.001,-.019,.026,.01,.054,c);
   segment.box(0,.009,.029,.009,.007,.095,shade);
   const mesh=segment.finish(),a=r()*6;
   mesh.rotation.y=a;
   pile.push({mesh,a,x:px,y:py,z:pz,lag:.861+.421*r(),span:.55+.68*r()})
 }
 const first={x,y:y+.763,z:z-.241,yaw:-.271,h:.255,radius:3.061,fov:49.7,bias:.361};
 const back={};let examined;
 b.node.userData.inspect=[first,back];
 if(__DEBUG__)b.node.userData.backTrail=(h,trail)=>backTrail(x,z,h,trail);
 b.reset();
 const wave=kilnLeaves(ctx,b.node);
 let drifting=false;
 return c=>{
   wave(c.extraStep);
   const m=c.tale.modal;
   if(drifting&&(m?.node?.id!=='charcoal'||m.at)){
     for(const {mesh,a,x,y,z} of pile){mesh.position.set(x,y,z);mesh.rotation.set(0,a,0)}
     drifting=false
   }
   if(m?.node?.id!=='charcoal')return;
   const q=c.tale.q;
   if(!m.at){
     const t=m.time;drifting=true;
     if(!m.cinder&&t>.933){
       m.cinder=true;
       const a=q.shadow;
       if(a){
         const echo=c.extraStep;
         if(!echo.heard&&!echo.land())MarshAudio.grove('prowl',a.x/8,a.y/8,.95,a)
       }
       else MarshAudio.play('reedGust',.616)
     }
     for(const {mesh,a,x,y,z,lag,span} of pile){
       const u=smooth(lag,lag+span,t);
       const lift=sin(PI*u);
       mesh.position.set(x-.212*lift,y+(.127+.149*span)*lift,z-.087*lift);
       mesh.rotation.set(1.114*lift,a+2.933*u,.772*lift)
     }
     return
   }
   m.showTracks=true;
   if(examined!==m){
     Object.assign(back,backTrail(x,z,c.hero,q.boots||[]));
     examined=m
   }
 }
}
