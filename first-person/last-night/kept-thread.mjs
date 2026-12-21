import {V} from '../../art/hunter/voxel.mjs';
import {cos,sin,smooth} from '../land.mjs';

// A short length of green wool pinned through the margin of the print.
// Leave the tip free. Each piece pivots about the last, so the wool stays
// attached to the page when the player's wrist turns.
export function keepThread(ctx,paper,c){
 const x=.108,y=.094;
 const wool=ctx.brush(paper,'탁본에 꽂아 둔 초록 실',x,y,.0052);
 const {box}=wool;
 box(.001,-.016,0,.049,.032,.002,0xc49350);
 box(-.001,-.014,.001,.048,.031,.002,0xedc279);
 box(-.006,-.011,.002,.034,.021,.002,0xf6d18b);
 for(const j of [-1,1]){
   box(-.012,j*.005,.004,.006,.006,.005,0x6e4b2b);
   box(-.012,j*.005,.007,.004,.004,.003,0xd9a744)
 }
 box(.0005,-.002,.008,.026,.004,.004,0x895029);
 box(.0005,-.0007,.009,.025,.002,.004,0xffdc87);
 for(let i=0;i<26;i++){
   const a=i*.24166;
   box(.004+.009*cos(a),-.014+.011*sin(a),i<14?.006:.008,.0044,.0045,.005,
     i%5?0x538553:0x7fba68)
 }
 box(.007,-.019,.005,.008,.009,.006,0x396646);
 box(.009,-.02,.01,.008,.006,.004,0x9ac476);
 box(.013,-.027,.009,.004,.008,.006,0x5c8c49);
 box(.016,-.03,.011,.004,.007,.004,0x769f5c);
 const eye=wool.finish(),strand=[];
 for(let i=0;i<19;i++){
   const item=ctx.brush(eye,'실 끝');
   const size=i<17?.0052:.0036;
   item.box(0,-.00823,0,size,.00932,size,i%4?0x44754a:0x58894a);
   item.box(.0004,-.00761,.00143,.00341,.00727,.0035,i%4?0x7cb764:0xa4cb84);
   strand.push(item.finish())
 }
 const point=V(),offset=V();
 return (t,tilt)=>{
   const air=c.weather.wind;
   point.set(.004,-.018,.009);
   for(let i=0;i<strand.length;i++){
     const bit=strand[i],k=i/strand.length,free=smooth(.25,1,k);
     const wind=.071*sin(3.714*t+2.72*k)+.061*cos(t*2.917+1.321*k);
     bit.position.copy(point);
     bit.rotation.set(-.034-free*(.17+.151*tilt+.073*sin(t*4.12-k)),0,
       -.21+.38*sin(11.595*k-.385)+.28*sin(17.1*k+1.304)+free*(.28*tilt+wind*(.48+1.22*air)),'ZXY');
     offset.set(0,-.0078,0).applyQuaternion(bit.quaternion);
     point.add(offset)
   }
 }
}
