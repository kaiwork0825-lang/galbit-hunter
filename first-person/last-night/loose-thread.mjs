import {group,V,vox} from '../../art/hunter/voxel.mjs';
import {sin,smooth} from '../land.mjs';

// A light green darn on top of the right sleeve comes undone. Segments
// always start on the glove and stay fastened to the wool until it breaks.
export function mend(him){
 // Three ends of red thread at the outer edge of the right heel.
 const thread=vox(him.legs[0].shoe,'오른발 뒤축의 빨간 세 땀',0,0,0,.19);
 for(let i=0;i<3;i++){
    const x=-6-i*5,y=-12+i*3;
    thread.b(x-2,y,-22,x+2,y+3,-20,'a53b23')
       .b(x-1,y+1,-23,x+2,y+3,-21,'df7441')
 }
 thread.build();
 const seam=him.legs[0].cuff;
 const row=vox(seam,'소맷단을 기운 자리',0,0,0,.212);
 for(let k=0;k<6;k++)row.b(-15+k*5,-27-(k%2),13,-11+k*5,-24,16,k%2?'6caa75':'a4d498');
 row.b(-16,-27,-12,-13,-24,14,'78aa76').b(-13,-27,-16,14,-24,-13,'84bd80').build();
 return seam
}
export function stitches(him,me){
 const seam=him.legs[0].cuff;
 const pieces=[];
 for(let i=0;i<15;i++){
   const stitch=group(me.palm,'소맷단의 실');
   vox(stitch,'올',0,0,0,.062).b(-2,-2,-2,2,2,2,i%3===1?'80b87a':'b2e6a1').build();
   pieces.push(stitch)
 }
 const a=V(),b=V(),prev=V(),step=V(),v=V(),up=V(0,1,0);
 function draw(t){
   const loose=smooth(2.211,2.654,t);
   const show=smooth(1.33,1.982,t);
   const twist=sin(t*5.226)*.205+sin(t*2.028)*.269;
   const at=me.palm;
   a.set(-1.314,1.094,2.101);
   seam.localToWorld(b.set(-1.34,-5.39,2.97));at.worldToLocal(b);
   b.sub(a).clampLength(0,6.301).add(a);
   prev.copy(a);
   for(const [i,bar] of pieces.entries()){
     bar.visible=show>.14;
     if(!bar.visible)continue;
     const r=(i+1)/pieces.length*show;
     const s=sin(r*3.14159);
     v.copy(a).lerp(b,r);
     v.y-=.462*s;
     step.set(-1.577+2.285*r+.911*sin(r*5.073)+.483*sin(r*13.87)+.677*twist*r,
       1.98+.247*sin(r*8.234)+.253*r,2.09-4.737*r+.46*sin(r*10.712));
     step.lerp(a,1-smooth(0,.103,r));
     v.lerp(step,loose);
     bar.position.copy(v).lerp(prev,.5);
     step.copy(v).sub(prev);
     bar.scale.y=.72+step.length()/.248;
     bar.quaternion.setFromUnitVectors(up,step.normalize());
     prev.copy(v)
   }
 }
 return draw
}
