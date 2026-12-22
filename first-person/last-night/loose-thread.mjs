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
 // Unpick the six existing loops from the outer edge inwards.
 // A single moving end stays attached to the last stitch until it slips.
 const coat=seam.getObjectByName('소맷단을 기운 자리');
 const open=group(seam,'풀리는 여섯 땀');
 const loops=[];
 for(let k=0;k<6;k++){
    const at=group(open,'소매의 고리 '+k,-2.756+1.06*k,-5.39-.112*(k%2),3.175);
    vox(at,'풀린 올',0,0,0,.101).b(-4,-3,-3,4,4,3,k%2?'81b972':'a3da8d')
       .b(-3,0,2,3,3,4,'bbdc8c').build();
    loops.push(at)
 }
 const pieces=[];
 for(let i=0;i<15;i++){
   const stitch=group(me.palm,'소맷단의 실');
   vox(stitch,'올',0,0,0,.079).b(-2,-2,-2,2,2,2,i%3===1?'a1cf87':'c4ee99').build();
   pieces.push(stitch)
 }
 const a=V(),b=V(),prev=V(),step=V(),v=V(),up=V(0,1,0);
 function draw(t){
   const slip=smooth(1.93,2.337,t),loose=smooth(2.337,2.676,t);
   coat.visible=t<1.93;open.visible=!coat.visible;
   for(let i=0;i<6;i++){
      const k=loops[i],knot=smooth(5-i,6-i,slip*6);
      k.position.z=3.175+.219*knot;
      k.scale.set(1-.834*knot,1-.317*knot,1+.993*knot);
      k.visible=knot<.998
   }
   const show=smooth(1.638,1.919,t);
   const twist=sin(t*5.226)*.205+sin(t*2.028)*.269;
   const at=me.palm;
   a.set(-1.314,1.094,2.101);
   seam.localToWorld(b.set(2.544-5.3*slip,-5.39,3.32));at.worldToLocal(b);
   // The loose end follows the last loop all the way to the edge
   // before it curls back. An earlier length limit left a gap in midair.
   if(loose>0)b.sub(a).clampLength(0,10.872).add(a);
   prev.copy(a);
   for(const [i,bar] of pieces.entries()){
     bar.visible=show>.14;
     if(!bar.visible)continue;
     const r=(i+1)/pieces.length*show;
     const s=sin(r*3.14159);
     v.copy(a).lerp(b,r);
     v.y-=(.441-.399*slip)*s;
     v.x+=s*(.916-.879*slip);v.z+=(.359-.217*slip)*s;
     step.set(-1.577+2.285*r+.911*sin(r*5.073)+.483*sin(r*13.87)+.677*twist*r,
       1.98+.247*sin(r*8.234)+.253*r,2.09-4.737*r+.46*sin(r*10.712));
     step.lerp(a,1-smooth(0,.103,r));
     v.lerp(step,loose);
     bar.position.copy(v).lerp(prev,.5);
     step.copy(v).sub(prev);
     bar.scale.y=.58+step.length()/.316;
     bar.quaternion.setFromUnitVectors(up,step.normalize());
     prev.copy(v)
   }
 }
 return draw
}
