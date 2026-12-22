import {group} from '../../art/hunter/voxel.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {mug} from '../keepsakes.mjs';
import {height,PI,cos,sin,max} from '../land.mjs';

function spot(c){
 const x=c.camp.x/8+1.237,z=c.camp.y/8+.442;
 return {x,z,y:max(.018,height(x,z))}
}
function allowed(c){
 return !c.tutorial&&c.tale?.q?.closed&&c.tale.q.memories.includes('ending')
}
// Looking down at the tin is a separate gesture. Standing in camp
// without looking at it still gives ordinary access to the camp.
export function inspectTin(c,s){
 if(!allowed(c)||c.tracking||c.lens||c.approach||c.returning||c.work||s.aiming||s.aim>.1||c.near||c.tale.modal)return false;
 const a=spot(c),dx=a.x-c.hero.x/8,dz=a.z-c.hero.y/8,r=Math.hypot(dx,dz);
 if(r>2.83)return false;
 const vertical=Math.atan2(a.y+.58-s.y-1.61+.53*s.creep,r);
 return Math.abs(s.pitch-vertical)<.276&&(r<.18||dx*sin(s.yaw)-dz*cos(s.yaw)>.935*r)
}
export function homeTin(view,c){
 let root,folded,tin,thread;
 function make(){
   const ctx=fieldBrush(view.material),{x,z,y}=spot(c);
   const o=group(view.scene,'본부에 가져온 빈 잔',x,y,z);
   const {box,b,finish}=ctx.brush(o,'수선한 통나무');
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     b.local(0,0,0,a);
     box(0,-.131,.226,.14,.605,.056,j%2?0x683d25:0x774529);
     box(.029,-.022,.253,.022,.452,.023,j%3?0x482821:0x8e5327);
     box(0,.436,.194,.135,.049,.089,0xc58747);
     box(0,.455,.157,.117,.032,.064,0xd9a257)
   }
   b.reset();
   box(0,.337,0,.297,.149,.287,0xbf814b);
   box(0,.484,0,.23,.004,.217,0xd49752);
   for(let j=0;j<4;j++)box(.121-.026*j,.489,.139+.012*j,.036,.012,.017,0x89472a);
   // Two bands of the faded scarf remain visible even at dusk.
   for(let j=0;j<6;j++){
     const a=.143+.032*j;
     box(-.155,.487,.014+.031*j,.127,.013,.037,j===4?0xd59848:0x9d3828);
     box(-.15,.493-a,.215,.137,a,.022,0x943528)
   }
   box(-.15,.209,.214,.137,.041,.025,0x83241a);
   box(-.15,.237,.234,.137,.02,.019,0xdeaa58);
   for(let i=0;i<6;i++)box(-.206+.022*i,.139+.005*(i%3),.217,.02,.076,.017,0x7e291e);
   finish();
   tin=mug(ctx,o,false);
   tin.name='기다리는 잔';tin.position.set(.031,.489,.019);tin.rotation.y=-.585;
   thread=mending(ctx,tin);
   const envelope=ctx.brush(o,'잔 밑에 접어 둔 쪽지',.068,.492,.081);
   envelope.box(0,-.004,0,.209,.006,.132,0xc3834f);
   envelope.box(0,.002,0,.206,.005,.13,0xeac688);
   envelope.box(.041,.007,.012,.108,.002,.101,0xffdc94);
   envelope.box(.079,.009,.021,.025,.001,.03,0x96412a);
   envelope.box(.079,.01,.021,.016,.001,.019,0xc26131);
   folded=envelope.finish();folded.rotation.y=-.432;
   view.shadow(x,z,.427,.386,.52);
   return o
 }
 return ()=>{
   if(!allowed(c)){if(root)root.visible=false;return}
   root??=make();folded.visible=!!c.tale.q.tinLine;
   tin.position.y=folded.visible?.501:.489;
   thread(c.now,c.tale.q.missedSleeve);
   root.visible=Math.hypot(c.hero.x-c.camp.x,c.hero.y-c.camp.y)<264
 }
}

// The frayed thread from the red pass is wound around the handle only if
// the hunter actually caught his friend's cuff. The knot stays on the tin
// as the short free end moves on the breeze.
function mending(ctx,tin){
 const knot=group(tin,'도윤의 소맷단에서 풀린 실',.151,.128,0);
 const loop=ctx.brush(knot,'손잡이에 감은 세 바퀴');
 for(let i=0;i<3;i++){
   loop.box(0,-.009*i,0,.035,.008,.046,[0x8dc987,0xb2e6a1,0x729957][i])
 }
 loop.box(.011,-.009,.023,.019,.019,.019,0xb7df8d);
 loop.box(.021,-.014,.026,.013,.012,.014,0x86c477);
 loop.finish();
 let last=knot;
 const chain=[];
 for(let i=0;i<7;i++){
   const tuft=ctx.brush(last,'초록 실 한 올',i?0:.021,i?-.016:-.019,i?0:.027);
   tuft.box(0,-.008,0,.009,.018,.009,[0x91ce8c,0x8bc87d,0xa7d88a][i%3]);
   if(i===6)tuft.box(.002,-.018,.001,.004,.013,.006,0xc3eda3);
   last=tuft.finish();chain.push(last)
 }
 return (clock,on)=>{
   knot.visible=!!on;
   if(!on)return;
   const wave=.55+.45*sin(1.043*clock);
   for(let i=0;i<chain.length;i++){
      const a=chain[i],p=clock*4.147-i*.49;
      a.rotation.x=(i?-.011:.25)+.055*sin(p*.531);
      a.rotation.z=(i?-.046:.356)+wave*(.084*sin(p)+.047*cos(6.713*clock-i*.47))
   }
 }
}
