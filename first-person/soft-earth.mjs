import {testClay} from './silt-glove.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {sin,cos,smooth,clamp,PI,mix} from './land.mjs';

// All measurements are in the frame of the paw. Water rises inside the
// central pad. Leave the three toe marks (and the empty place) unobscured.
export function softEarth(b,p){
 const root=group(b.node,'무너지는 진흙의 가장자리',p.x,p.y,p.z);
 root.rotation.y=-p.yaw;
 const {brush}=fieldBrush(b.material);
 const touch=testClay(root,b.material);
 const rim=brush(root,'밀려난 진흙');
 const heap=[];
 for(let i=0;i<21;i++){
   if([2,4,6,7,8,11,12,19].includes(i))continue;
   const t=-1.075+i*.113+.046*sin(i*7.83);
   const x=(.159+.027*cos(4.35*i))*sin(t),z=.076+(.16+.009*sin(11*i))*cos(t);
   const h=.011+.006*sin(i*2.73)+.009*sin(t+.27);
   const loose=i>=13&&i<=17;
   const w=.032+.012*sin(i*1.34);
   if(loose){
      const a=brush(root,'굴러내린 흙',x,.003+h*.55,z);
      a.box(0,-h*.56,0,w,h,.042,i%2?0x583125:0x753e24);
      a.box(-.001,h*.35,.002,w*.82,.009,.029,i===15?0xbe7943:0x965126);
      a.box(.002,-.003,-.019,.013,.012,.017,0x462c23);
      heap.push({node:a.finish(),x,h,z,i:i-13})
   }else{
      rim.box(x,-.014,z,w,h+.014,.009+.021*(1+sin(3*i)),i%2?0x79432e:0x583224);
      if(i%4===1)rim.box(x,h,z,w*.376,.003,.011,0x996038)
   }
 }
 rim.finish();
 const pool=brush(root,'스며드는 흙탕물',-.011,.005,.112);
 // Dark interrupted edges and two short reflections keep the print readable.
 for(const [z,w,c] of [[-.031,.057,0x622e26],[-.019,.086,0x783f2b],[-.006,.124,0x865436],
      [.007,.146,0x876449],[.02,.129,0x76634e],[.033,.085,0x544d43]]){
    pool.b.cap(z*.27,0,z,w,.0131,c)
 }
 pool.b.cap(.018,.0007,.032,.036,.009,0xab9a72);
 pool.b.cap(.047,.0007,.006,.017,.01,0xd1b885);
 pool.b.cap(.026,.0007,-.005,.025,.007,0xae8255);
 pool.finish();
 const ripple=brush(root,'물 고이는 자리',.011,.006,.126);
 for(let i=0;i<11;i++){
    const a=i*.51;
    ripple.b.cap(.041*sin(a),0,.023*cos(a),.009+.013*Math.abs(cos(a)),.006,i>3?0xdbb571:0x492c22)
 }
 ripple.finish();
 return (m,up)=>{
    const first=m?.node?.id==='first'&&!m.summary;
    root.visible=up||first;
    if(!root.visible)return;
    const t=up||m.at>0?12:m.solved&&!m.asking?m.time:-1;
    touch(t);
    const water=smooth(.4,3.87,t);
    pool.node.visible=water>.02;
    pool.node.scale.set(water*1.23,1,1.27*smooth(.27,2.43,t));
    for(const {node,x,h,z,i} of heap){
       const d=Math.abs(i-2),age=t-1.15-.105*d-.031*i;
       const f=clamp(age/.38),fall=smooth(.23,.72,f),roll=smooth(.014,.96,f);
       const r=.083-.023*d+.017*cos(i*3.437);
       // A short slide, a drop, then a small rebound before the clod settles.
       node.position.set(x-roll*r*.526,.004+h*(.55-.36*fall)+.008*sin(PI*roll)
          +.004*sin(PI*clamp((age-.28)/.135)),z-roll*r);
       node.rotation.set(-(1.68-.37*d)*roll,.437*roll,.522*roll);
       node.scale.setScalar(mix(1,.82,fall))
    }
    const u=clamp((t-1.473)/.655);
    ripple.node.visible=u>0&&u<1;
    ripple.node.scale.set(.18+1.04*u,1,.18+.91*u);
    if(first&&t>0&&t<2.5){
       if(!m.clod&&t>=1.28){
         m.clod=true;MarshAudio.grove('soilScrape',p.x,p.z,.409,{x:p.x*8,y:p.z*8})
       }
       if(!m.seep&&t>=1.576){
         m.seep=true;MarshAudio.grove('reedDrop',p.x,p.z,1.037,{x:p.x*8,y:p.z*8})
       }
    }
 }
}
