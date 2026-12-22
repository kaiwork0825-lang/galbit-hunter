import {group,V,vox} from '../../art/hunter/voxel.mjs';
import {Blocks,WOOD,WET} from '../blocks.mjs';
import {sin,cos,PI,smooth} from '../land.mjs';
import {ferrymen} from './ferrymen.mjs';

function canoe(parent,material){
 const hull=group(parent,'은달 호수 · 호수를 건너는 두 사람');
 const b=new Blocks(hull,material,'삼목 배',0);
 const plank=(x,y,z,w,h,d,c,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k);
 for(let j=-12;j<=12;j++){
   const t=Math.abs(j)/12,w=1.36-.953*t*t,x=.171*j,h=(.157+.054*t)*t*t;
   plank(x,h-.223,0,.174,.263,w,0x392527,WET);
   plank(x,h+.04,0,.169,.06,w-.055,0x824328);
   for(const s of [-1,1]){
     const z=.49*w*s;
     for(let i=0;i<4;i++)plank(x,h+.082*i+.018,z,.176,.081,.091,i===2?0xbe712c:i===1?0x863320:0x72331f);
     plank(x,h+.346,z,.177,.061,.126,0xcc8a52);
     plank(x,h+.409,z,.176,.034,.122,0xe1b577);
     if(j%3===0){
       plank(x,h+.207,z+.047*s,.062,.249,.036,0x613323);
       plank(x,h+.392,z+.067*s,.043,.036,.021,0x4e3220)
     }
   }
   if(t===1)plank(x,h,0,.159,.431,w,0xbc6731);
 }
 for(const x of [-.716,.716]){
    plank(x,.298,0,.432,.082,1.212,0xb46539);
    plank(x,.088,.288,.341,.217,.146,0x623321)
 }
 plank(-.47,.281,.661,.155,.241,.074,0x56382c);
 for(const side of [-1,1])plank(-.47+side*.068,.491,.661,.035,.094,.113,0x936336);
 for(let j=0;j<27;j++){
    const a=2*PI*j/27;
    plank(1.515+.182*sin(a),.207,.231+.218*cos(a),.063,.048,.065,0xb1844f);
    plank(1.515+.177*sin(a),.253,.231+.214*cos(a),.064,.052,.064,0xdebf88)
 }
 for(let j=0;j<7;j++)plank(-1.473,.156+.051*j,-.061,.568+.036*j,.05,.413+.027*j,j%2?0x81612d:0xaa8532);
 plank(-1.473,.518,-.061,.736,.02,.543,0x483126);
 for(let j=0;j<6;j++){
   plank(-1.484+.103*j,.446,.257,.05,.182,.042,0xf7b142);
   plank(-1.443+.085*j,.406,.273,.029,.045,.038,0x5a381c)
 }
 b.flush();
 return hull
}

function oar(hull){
 const stem=group(hull,'놋쇠 노받이',-.47,.479,.661);
 const blade=vox(stem,'한쪽 노',0,0,0,.0126);
 blade.b(-3,-3,-80,3,3,111,'be7534',1).b(-2,2,-75,2,4,104,'e7af61')
   .b(-5,-5,-81,5,5,-71,'6c3322',1).b(-5,-4,-4,5,4,6,'603023',1)
   .b(-7,-3,65,7,3,119,'b36632',2).b(-10,-2,75,10,2,117,'bb7635',1)
   .b(-8,-3,105,8,3,113,'91612b').b(-10,-3,113,10,3,118,'533023',1).build();
 return stem
}
export function passage(v,m,bank){
 const {root}=bank,hull=canoe(root,v.material),pin=oar(hull),pose=ferrymen(hull);
 const handle=V(),shaft=V(),tip=V(),base=V();
 const sample=V(),at=V(),wake=v.uniforms.impulses.value,emitter={ambient:true};
 let prev=-20,lastWake=-20,oval=1;
 const rip=(where,now,w)=>{
    wake[oval++%4].set(where.x,where.z,now,w);v.waterMotion(now)
 };
 const drops=Array.from({length:11},(_,i)=>{
   const bead=group(root,'노 끝의 물');
   vox(bead,'물방울',0,0,0,.009).b(-1,-1,-1,1,i%2?3:2,1,i%3?'badce0':'eca963').build();
   bead.visible=false;return bead
 });
 const emit=(name,p,gain)=>{
    emitter.x=p.x*8;emitter.y=p.z*8;MarshAudio.grove(name,p.x,p.z,gain,emitter)
 };
 let wet=false,end=-20;
 function frame(t,now){
   const u=m.time-m.line.at;
   const sub=smooth(.147,.552,t)*smooth(1.573,1.16,t);
   const pull=smooth(.33,1.539,t);
   const ready=smooth(-.717,.272,t),ease=smooth(1.61,2.594,t);
   pin.rotation.set(.157+.374*sub+.022*cos(4*u),-.021+.476*ready-.87*pull+.36*ease,0,'YXZ');
   hull.position.set(-6.52+.713*t+.195*pull-.155*ease+.081*sin(t*1.34),.032+.016*sin(2.63*u),-9.916+.132*sin(u*.572));
   hull.rotation.set(.032*sin(u*2.476)+.041*sub,.044+.041*pull,.009*sin(2.87*u),'YXZ');
   pin.updateMatrix();
   handle.set(0,0,-.922).applyMatrix4(pin.matrix);
   shaft.set(0,0,-.473).applyMatrix4(pin.matrix);
   hull.updateWorldMatrix(true,true);
   const people=pose(t,sub,handle,shaft);
   tip.set(0,0,1.453).applyMatrix4(pin.matrixWorld);
   const under=tip.y<0;
   if(under!==wet){
     wet=under;
     // If the hunter lowered the rifle early, let the first visible stroke
     // move the cat's ear at the instant the blade enters the water.
     if(wet&&m.line.oar===undefined){
       m.line.oar=m.time;
       MarshAudio.play('lakeOar',-.443)
     }
     emit(wet?'swanFeet':'shallows',tip,wet?.747:.816);
     rip(tip,now,wet?.58:.39);
     if(!wet){end=t;root.worldToLocal(base.copy(tip))}
   }
   if(now>lastWake+.412){
      lastWake=now;
      sample.set(-1.776,0,.088).applyMatrix4(hull.matrixWorld);rip(sample,now,.34);
      if(wet)rip(tip,now,.419)
   }
   const dt=t-end;
   for(let j=0;j<drops.length;j++){
      const d=drops[j],k=dt-.017*j;
      d.visible=k>0&&k<.42;
      if(d.visible){
        d.position.copy(base);
        d.position.x+=k*(-.454+.263*sin(j*1.956));
        d.position.z+=k*(.25+.613*cos(j*2.483));
        d.position.y=.009+k*(1.021+.573*sin(j*.462))-4.9*k*k;
        if(d.position.y<.012)d.visible=false
      }
   }
   if(prev<3.057&&t>=3.057)MarshAudio.play('lakeTin',-.107);
   if(prev<1.853&&t>=1.853)MarshAudio.play('lakePin',-.276);
   prev=t;
   at.copy(hull.position);at.y+=.753+.073*smooth(2.871,4.288,t);
   bank.hull=hull;
   if(__DEBUG__)bank.people={people,pin,tip,hull,t,wet};
   return at
 }
 return frame
}
