import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,GRASS} from './blocks.mjs';
import {visitor} from './visitors.mjs';
import {sin,cos,tau,floor,hash,obstacle,hypot,millSite} from './land.mjs';

// The survey marker stays on the bank. The stream heads south-east at
// the bend, so the wheel sits along it and the axle runs back to land.
export function watermill(view,node,scene){
 const {x,y,z}=node.position;
 const {x:X,z:Z,yaw}=millSite,c=cos(yaw),s=sin(yaw);
 const H=1.973;
 const mill=group(node,'물길의 받침',X,-y,Z);
 mill.rotation.y=yaw;
 const pivot=group(mill,'물레바퀴',0,H,0);
 const beam=new Blocks(mill,view.material,'바퀴 받침',0);
 const spoke=new Blocks(pivot,view.material,'물레방아 살',0);
 const box=b=>(x,y,z,w,h,d,r,k=WOOD)=>b.brick(x,y,z,w,h,d,r,k,true);
 const plank=box(beam),tile=box(spoke);
 const tree=0x66402c,wood=0x905332,bark=0x563522,gold=0xd3a05b,rust=0x974e27,iron=0x493433;
 const moss=[0x63713d,0x737839,0x8a8e44,0xafa64e];
 function solid(u,v,w,h){
   obstacle.push({x:x+X+u*c+v*s,z:z+Z+v*c-u*s,w,h:w,top:h,floor:-.85})
 }
 for(const side of [-1,1]){
   const v=side>0?2.35:-1.14;
   for(const leg of [-1,1]){
     const u=leg*1.04;
     plank(u,-.87,v,.372,3.12,.359,bark);
     plank(u,.31,v,.39,1.731,.37,tree);
     for(const h of [.12,.35,1.64,1.76,2.09])plank(u,h,v,.413,.071,.415,h<1?0x444338:iron);
     for(let j=0;j<6;j++)plank(u-leg*j*.156,.67+j*.145,v,.299,.253,.301,tree);
     plank(u,2.221,v,.442,.094,.426,gold);
     solid(u,v,.215,2.33);
     if(side===1)for(let j=-2;j<=2;j++){
       const length=.19+.57*hash(j,leg);
       plank(u+.106*j,2.31-length,v+.23,.114,length,.14,moss[(j+3)%4],GRASS)
     }
   }
   plank(0,1.647,v,2.948,.315,.396,wood);
   plank(0,1.817,v,.657,.392,.403,bark);
   plank(0,2.193,v,.813,.131,.498,tree);
   for(const u of [-.272,.272])plank(u,2.169,v,.068,.218,.076,iron);
   for(let j=0;j<12;j++){
     const dx=hash(j,side)*2.64-1.32;
     const h=.12+.53*hash(j+101,side);
     plank(dx,-.31,v+.37*sin(j),.34+.49*hash(j,217),h+.34,.593,j%3?0x495351:0x636862)
   }
 }
 plank(0,H-.117,.587,.235,.234,4.53,tree);
 for(const v of [-1.49,1.04,2.79]){
   plank(0,H-.176,v,.351,.351,.211,iron);
   plank(0,H-.101,v,.196,.207,.29,rust)
 }
 // A low footway for tending the bronze bearing from the survey bank.
 for(let i=0;i<=8;i++){
   const v=2.67+i*.267;
   plank(0,.476+.011*cos(2*i),v,1.826+.047*sin(i),.118,.252,i%3?wood:0xa76f40);
   for(const edge of [-1,1])plank(.661*edge,.583,v,.042,.022,.043,iron)
 }
 for(const edge of [-1,1]){
   plank(edge*.657,.33,3.714,.154,.161,2.35,tree);
   for(const v of [2.75,4.28]){
     const u=edge*.793;
     plank(u,-.57,v,.171,1.62,.17,tree);
     plank(u,1.04,v,.201,.113,.195,gold);
     solid(u,v,.111,1.147)
   }
 }
 // Separate collision posts follow the diagonal shaft. Keep the
 // inspection boards and the source interaction point unobstructed.
 for(let j=-4;j<=4;j++)solid(j*.491,0,.517,4.32);
 for(let i=0;i<12;i++){
   const a=tau*i/12,u=cos(a),v=sin(a);
   for(let k=0;k<10;k++){
     const r=.402+.183*k;
     tile(u*r,v*r-.099,0,.218,.223,.225,i%3?wood:tree)
   }
   for(let j=0;j<6;j++){
     const angle=a+tau*j/72;
     for(const side of [-1,1]){
       tile(2.037*cos(angle),2.037*sin(angle)-.115,.46*side,.24,.233,.141,j%3?wood:bark);
       tile(2.101*cos(angle),2.101*sin(angle)-.092,.542*side,.184,.184,.046,j%3?tree:iron)
     }
   }
   // Planks and wet edges around both cheeks of the wheel.
   tile(u*2.12,v*2.12-.126,0,.273,.251,1.23,i%3?tree:wood);
   tile(u*2.238,v*2.238-.067,0,.132,.134,1.265,0x45372b);
   for(const side of [-1,1]){
     tile(u*2.072,v*2.072-.096,.607*side,.181,.192,.119,tree);
     tile(u*2.069,v*2.069-.042,.685*side,.093,.087,.043,rust)
   }
 }
 tile(0,-.393,0,.788,.788,1.147,bark);
 for(const side of [-1,1]){
   tile(0,-.334,.62*side,.671,.674,.182,gold);
   tile(0,-.245,.743*side,.486,.49,.138,iron);
   tile(0,-.153,.836*side,.311,.307,.141,rust)
 }
 spoke.flush();beam.flush();
 const water=visitor(view,'바퀴에 맺힌 물방울',60,1);
 mill.add(water.mesh);
 let previous,creak=0;
 return t=>{
   const angle=.559*t+.061*sin(t*1.71)+.039*cos(t*.74);
   pivot.rotation.z=angle;
   if(hypot(scene.hero.x/8-x-X,scene.hero.y/8-z-Z)>30){
     water.mesh.visible=false;previous=undefined;return
   }
   const phase=(angle+Math.acos((H-.04)/2.182))*12/tau;
   const bucket=floor(phase);
   const progress=phase-bucket;
   // Each blade lifts a short ribbon out on the downstream side, then
   // throws a second, smaller run when the next bucket enters the water.
   water.begin(0,0,0);
   for(let i=0;i<26;i++){
     const k=hash(i,bucket),v=hash(i+117,bucket)-.5;
     const q=(progress-.41*k)*2.56;
     if(q>0&&q<1){
       const size=(1-.61*q)*(.032+.05*k);
       water.part(-.92-q*(.34+.45*k),.032+q*(1-q)*(.54+1.4*k),v*1.67,size,size*(1.32+k),size,0xc7f2f0,0,0,.72*q)
     }
     const a=progress*.524-k*.286;
     if(a<0)continue;
     const theta=-1.106+.29*k;
     const h=H+2.163*sin(theta)+a*1.82-12.9*a*a;
     const size=.023+.041*k;
     if(h>.021)water.part(2.163*cos(theta)+a*1.71,h,v*1.169,size,size*(1.02+5.12*a),size,
       i%3?0xc5e7df:0x84cbd1,0,0,.18)
   }
   water.end('spill');
   if(previous!==undefined&&bucket===previous+1){
     MarshAudio.grove('paddle',x+X-.91*c,z+Z+.91*s,.76+.24*sin(angle*7));
     if(t>=creak&&bucket%4===0){
       MarshAudio.grove('axle',x+X+2.34*s,z+Z+2.34*c,.73+.17*cos(bucket));
       creak=t+2.9
     }
   }
   if(t<creak-4)creak=0;
   previous=bucket
 }
}
