import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint} from './blocks.mjs';
import {sin,cos,hash,max,min,abs,smooth,exp} from './land.mjs';

const ink=0x463333,red=0xc93e23,light=0xfda346,ash=0xac7346;
const white=0xe8f0f1,blue=0x9aaebf,lamp=0xecad45,bronze=0xa66834,shade=0x673d25;

export function rescueBell(view,node,s,b,post,solid,pennant){
 const local=(name,x,y,z)=>group(node,name,x,y,z);
 const block=parent=>new Blocks(parent,view.material,'구조대의 종',0);
 const box=g=>(x,y,z,w,h,d,c,k=0)=>g.brick(x,y,z,w,h,d,c,WOOD,true,k);
 const board=box(b);
 const sides=[-1,1];
 // A pitched shingle cap, paired trestles and survey ribbons. The caps
 // extend over the timbers, with little uneven accumulations on the lee.
 for(const side of sides){
   const dx=side*1.493;
   post(dx,0,4.04,.342);
   board(dx,3.431,0,.407,.23,.435,0x7e5039);
   for(const h of [.79,3.518,3.71,3.92])board(dx,h,0,.392,.081,.395,ink);
   for(let i=0;i<6;i++)board(dx-side*i*.123,3.021+.121*i,0,.211,.24,.312,ash);
   for(const face of sides){
     board(dx,3.573,face*.22,.141,.142,.051,lamp);
     for(let j=0;j<4;j++)board(dx,.58+j*.18,j*.15*face,.212,.26,.255,0x62422e)
   }
 }
 board(0,3.792,0,4.35,.346,.651,shade);
 for(let j=0;j<4;j++){
   const w=4.931-.15*j,h=4.081+j*.13,d=1.57-.362*j;
   board(0,h,0,w,.14,d,ink);
   board(0,h+.082,0,w+.081,.147,d+.045,j===3?white:0xd4e2e8);
   for(const side of sides){
     const v=side*d*.51;
     board(0,h-.017,v,w,.081,.059,0x59636a);
     if(!j)for(let i=0;i<16;i++){
       const u=(hash(i+21,side)-.5)*w,k=hash(i,side);
       board(u,h-.02,v,.179+k*.21,.12,.111,white);
       if(k>.51){
         const length=.081+.21*hash(i,91);
         board(u,h-length,v,.059,length,.067,0xb1d4e3);
         board(u,h-length-.087,v,.031,.09,.03,0xe3f5ff)
       }
     }
   }
 }
 pennant(b,1.676,3.667,0,13,red,light);
 // The rescued hikers' stone cairn. Narrow incisions in slate weather
 // to different colours. No new names or stories enter the quest log.
 for(let j=-1;j<=1;j++){
   for(let i=0;i<(j?2:3);i++){
     const w=(j?1.26:1.59)-i*.197,h=.278*i;
     board(j*1.361,h-.59,0,w,.893,w*.81,i%2?0x636169:0x797977);
     board(j*1.361,h+.249,0,w+.02,.123,w*.766,blue);
     board(j*1.361,h+.341,0,w-.067,.071,w*.746,white)
   }
   for(const face of sides){
     const v=face*(j?.558:.614);
     board(j*1.361,.111,v,.433,.411,.131,0x48494d);
     const carving=[['74635','52475','46753'],['57425','62573','43531'],['36547','52635','74651']][j+1];
     for(let i=0;i<3;i++){
       const dx=j*1.361+(i-1)*.109;
       for(let k=0;k<5;k++)for(let bit=0;bit<3;bit++){
         if(!(Number(carving[i][k])&(1<<bit)))continue;
         board(dx+(bit-1)*.025,.387-k*.035,v+face*.071,.023,.029,.017,0xbeb5a0)
       }
       board(dx,.184,v+face*.07,.01,.017,.02,0xaaa18c)
     }
   }
 }
 solid(0,0,1.971,.632,4.33);
 const bell=local('바람종',0,3.838,0),bellShape=block(bell),tile=box(bellShape);
 const striker=local('바람종 추',0,3.534,0),rodShape=block(striker),rod=box(rodShape);
 tile(0,-.396,0,.129,.441,.146,ink);
 tile(0,-.456,0,.32,.141,.326,lamp);
 function ring(h,r,k,hue){
   // Octagonal bell mould. The lower lip is hollow so a low observer
   // can see the striker contact the inner bronze band.
   for(const side of sides){
     tile(0,h,side*(r-.069),1.416*r,k,.151,hue);
     tile(side*(r-.069),h,0,.148,k,1.416*r,tint(hue,.846));
     for(const face of sides)tile(side*r*.716,h,face*r*.716,.34*r,k,.34*r,tint(hue,1.139))
   }
 }
 tile(0,-.591,0,.786,.174,.774,shade);
 for(let j=0;j<7;j++){
   const h=-.612-j*.14,r=.413+j*.032;
   ring(h,r,.146,j===1||j===6?shade:j%2?0x97572c:bronze);
   if(j===0||j===2||j===5)ring(h+.024,r+.016,.038,0xe49d41);
   if(j===3)for(const side of sides)for(let k=-1;k<=1;k++){
     tile(k*.171,h+.021,side*r,.096,.081,.046,lamp);
     tile(side*r,h+.021,k*.171,.046,.081,.096,lamp)
   }
 }
 ring(-1.563,.737,.129,lamp);ring(-1.609,.69,.065,shade);
 rod(0,-1.457,0,.081,1.488,.08,ink);
 rod(0,-1.37,0,.239,.282,.24,0x674532);
 rod(0,-1.277,0,.258,.084,.262,0xde9e38);
 rod(0,-1.831,0,.045,.391,.049,shade);
 rod(0,-2.239,0,.195,.434,.047,red,.036);
 rod(0,-2.116,0,.205,.054,.051,lamp,.031);
 rod(.061,-2.362,0,.082,.128,.041,red,.051);
 rod(-.048,-2.41,0,.078,.184,.041,red,.061);
 bellShape.flush();rodShape.flush();
 let last,hit=-50,next=0,sign=1,n=0;
 return t=>{
   const w=s.weather.wind,point=node.position;
   if(last==null||t<last||t-last>1.12){
     next=t+2.46;hit=t-50;sign=1;n=0
   }
   last=t;
   if(w<.079&&next-t>1.31&&next-t<1.73)next=t+2.53;
   const wind=w*(.086*sin(1.48*t)+.073*cos(2.29*t));
   if(t>=next){
     hit=t;sign=-sign;
     const pause=10.9+5.91*hash(n++,71)-w*6.42;
     next=t+max(6,pause);
     MarshAudio.grove('bell',point.x,point.z,.78+w*.38)
   }
   const a=t-hit,peak=.401;
   const swing=-sign*smooth(1.31,0,next-t);
   const echo=sign*exp(-.927*a)*cos(4.23*a);
   const sway=wind*(1.-min(1,abs(swing)+exp(-.88*a)));
   striker.rotation.z=peak*(swing+echo)+sway;
   striker.rotation.x=w*.118*sin(2.77*t);
   bell.rotation.z=.043*exp(-1.34*a)*sin(a*7.17)*sign+.17*sway;
   bell.rotation.x=.013*w*cos(t*1.21)
 }
}
