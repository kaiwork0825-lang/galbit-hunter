import {visitor} from './visitors.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,CROWN,tint} from './blocks.mjs';
import {cos,hash,height,hypot,max,min,PI,rng,sin,smooth,tau} from './land.mjs';
import {skyState} from './ephemeris.mjs';

const coal=0x342928,ink=0x241f24,dark=0x462c24,oak=0x795038,bark=0x613f2d,
      bone=0xead9b3,white=0xffefcc,gold=0xf29c2d,straw=0xd89145,
      red=0xbd3121,rust=0x7d2b1e,slate=0x5c5b52,stone=0x797268;
const sides=[-1,1];
export function guardian(view,node,s,b,solid){
 const {x:X,y:Y,z:Z}=node.position,r=rng(9137);
 // The journal describes an eastward gaze. Build in the plane of the
 // carving, then rotate the face, hanging knots and relief as a unit.
 const p=(x,y,z,w,h,d,color,wind=0,k=WOOD)=>b.brick(x,y,z,w,h,d,color,k,true,wind);
 b.local(0,0,0,PI/2);
 p(0,-.72,0,.793,4.739,.792,dark);
 p(0,-.22,0,.868,4.147,.599,bark);
 solid(0,0,.412,.419,4.419);
 for(const side of sides){
   for(let i=0;i<9;i++){
     const h=.09+r()*.73,x=(r()-.5)*.691;
     p(x,r()*(2.096-h),side*.399,.024+r()*.072,h,.041,i%2?oak:0x573222)
   }
 }
 for(let i=0;i<4;i++){
   const w=1.16-i*.147;
   p(0,-.2+i*.143,0,w,.164,w*.973,i===3?dark:slate)
 }
 // A single log, roughly squared at the cheeks. Dark end grain frames
 // the pale engraved panels rather than forming a white rectangular box.
 for(const [w,y,h,d,c] of [
   [1.04,2.032,.248,.963,oak],[1.416,2.196,.366,1.01,dark],
   [1.639,2.455,1.17,1.065,bark],[1.516,3.591,.284,1.012,oak],
   [1.26,3.821,.187,.808,dark],[1.072,4.007,.054,.651,0xa4794a]
 ])p(0,y,0,w,h,d,c);
 for(const sign of sides){
   const x=sign*.693;
   p(x,3.639,0,.391,.531,.67,coal);
   p(sign*.667,4.089,0,.328,.168,.556,coal);
   p(sign*.625,4.223,0,.182,.081,.386,0x443738);
   p(sign*.84,2.713,0,.133,.776,.696,oak);
   for(let i=0;i<4;i++)p(sign*.859,2.649+i*.224,.023,.131,.091,.71-i*.15,coal)
 }
 for(const face of sides){
   const line=(x,y,z,w,h,d,c)=>p(x,y,z*face,w,h,d,c);
   line(0,2.269,.509,1.183,1.537,.166,bone);
   line(0,2.458,.546,1.423,1.213,.124,bone);
   line(0,3.621,.487,1.14,.267,.144,bone);
   line(0,2.172,.512,.931,.164,.182,white);
   // Forehead, crown and the dark bridge of the nose.
   line(0,3.228,.615,.12,.653,.084,coal);
   for(let i=0;i<3;i++)line(0,3.355+.197*i,.621,.332+.151*i,.086,.091,coal);
   line(0,3.802,.565,.101,.122,.077,coal);
   line(0,2.464,.718,.061,.247,.096,ink);
   line(0,2.386,.727,.29,.061,.091,ink);
   for(const side of sides){
     const q=(u,h,w,l,d,c,a=.631)=>line(side*u,h,a,w,l,d,c);
     q(.683,3.833,.248,.287,.167,0xaf644a,.337);
     q(.66,3.856,.129,.16,.098,0xe2935c,.432);
     for(let j=0;j<3;j++){
       const u=.52+.11*j;
       q(u,3.39+.092*j,.161,.129,.103,coal);
       q(u,2.617-.092*j,.194,.102,.092,coal);
       q(u,2.84-.04*j,.207,.107,.09,coal)
     }
     // Recessed amber eye and sloping eyebrow.
     q(.377,2.934,.398,.171,.134,ink,.672);
     q(.381,2.994,.192,.154,.092,gold,.731);
     q(.379,2.994,.061,.139,.044,ink,.779);
     q(.431,3.074,.043,.038,.046,white,.784);
     for(let j=0;j<4;j++)q(.194+.121*j,3.039+.063*j,.164,.124,.153,coal,.733);
     q(.617,3.218,.156,.072,.146,white,.634);
     q(.192,2.738,.197,.283,.116,white,.645);
     q(.286,2.423,.46,.316,.242,white,.706);
     q(.236,2.39,.223,.061,.146,0xdbbf92,.729);
     q(.432,2.309,.106,.155,.113,bone,.716);
     for(let j=0;j<3;j++)q(.154+.125*j,2.542+.079*(j%2),.04,.047,.034,oak,.836)
   }
   line(0,2.721,.724,.348,.135,.214,coal);
   line(0,2.64,.765,.224,.096,.182,ink);
   line(0,2.812,.84,.182,.049,.023,0x91574a)
 }
 // A braided rope, worn cloth strips and three hard-wood votive tags.
 for(let i=0;i<2;i++){
   const top=1.47+.225*i;
   p(0,top,0,.954,.184,.958,i?rust:0x985529);
   for(const side of sides)for(let j=0;j<10;j++){
     const c=j%2?0xdfac60:0xb57b43,v=-.427+.095*j;
     p(v,top+.024*(j%2),.479*side,.087,.131,.054,c);
     p(.479*side,top+.024*(j%2),v,.057,.131,.087,c)
   }
 }
 p(0,1.88,0,.991,.163,.979,red);
 p(0,1.966,0,1.021,.039,.991,0xf57628);
 for(const side of sides){
   p(side*.471,1.693,.441,.19,.271,.283,red);
   const length=side===1?7:10;
   for(let i=0;i<length;i++){
     const x=(.519+(side===1?.009:.052)*i+.024*sin(.84*i))*side,h=1.704-.112*i;
     p(x,h,.471,.159,.144,.049,i===length-2?straw:i%3?red:rust,.016*i)
   }
 }
 const clacks=[];
 for(let i=-1;i<=1;i++){
   const x=.149*i,l=.375-.076*i;
   p(x,1.387,.517,.032,.268,.033,0xd5a758);
   const piece=group(node,'나루의 나무패',.532,1.431,-x);
   const g=new Blocks(piece,view.material,'각인',0);
   g.brick(0,-l,0,.073,l,.12,i===0?red:0xc7803c,WOOD,true);
   g.brick(.041,-l+.075,0,.023,.044,.136,straw,WOOD,true);
   g.brick(.041,-l+.147,0,.026,.113,.039,coal,WOOD,true);
   g.brick(.041,-l+.186,0,.026,.046,.089,coal,WOOD,true);
   g.flush();clacks.push({piece,l,a:0,v:0})
 }
 // Lamp faces the water. A small stone footing stands under its rim.
 const dx=.853,dz=-1.219,base=height(X+dx,Z+dz)-Y;
 b.reset();
 p(dx,base-.41,dz,.64,.562,.638,slate);
 p(dx,base+.12,dz,.677,.132,.669,stone);
 p(dx,base+.237,dz,.334,.36,.341,slate);
 p(dx,base+.548,dz,.533,.123,.51,stone);
 p(dx,base+.66,dz,.326,.384,.336,0xffb646,0,10);
 p(dx,base+.714,dz,.334,.231,.351,0xffeba6,0,10);
 for(const side of sides)for(const edge of sides)p(dx+side*.193,base+.596,dz+edge*.195,.078,.465,.075,dark);
 for(let i=0;i<3;i++){
   const w=.739-i*.179;
   p(dx,base+1.023+.095*i,dz,w,.106,w,i===1?stone:slate)
 }
 p(dx,base+1.326,dz,.129,.132,.128,stone);
 solid(dx,dz,.239,.249,base+1.436);
 for(let i=0;i<31;i++){
   const theta=tau*i/31,d=.739+.37*r(),x=d*cos(theta),z=d*sin(theta);
   const u=X+x,v=Z+z,y=height(u,v)-Y;
   if((x-dx)**2+(z-dz)**2<.263||y+Y<.049)continue;
   const h=.19+.419*r(),c=i%4===1?0xffc237:i%7===0?0xca7043:white;
   p(x,y-.093,z,.032,h+.106,.031,0x5a643c,.019,CROWN);
   p(x,y+h,z,.17,.054,.085,c,.022,CROWN);
   p(x,y+h+.005,z,.073,.053,.161,tint(c,1.09),.022,CROWN);
   p(x,y+h+.051,z,.063,.048,.058,0xea8721,.023,CROWN);
   if(i%3===0)p(x,y-.163,z,.247,.289,.21,i%2?slate:stone)
 }
 const light=view.uniforms.jetty.value;
 const moths=nightVisitors(node);
 let last=-1,wait=0;
 return t=>{
   const {night}=skyState(s);
   light.set(X+dx,Y+base+.863,Z+dz,smooth(.11,.91,night)*(.93+.034*sin(6.7*t)+.023*sin(t*12.47)));
   const wind=s.weather.wind;
   moths(t,dx,base+.863,dz,light.w,s.weather,hypot(X-s.hero.x/8,Z-s.hero.y/8));
   const reset=last<0||t<last||t-last>.45;
   if(reset){wait=t+1.1;for(const a of clacks)a.a=a.v=0}
   // Three uneven suspended pieces, with a shared gust. Resolve the
   // tightest gap at the end of the shorter piece before playing a hit.
   let impulse=0;
   for(let dt=reset?0:t-last;dt>0;){
     const h=min(1/90,dt),now=t-dt;dt-=h;
     const pulse=.57+.46*sin(1.23*now+.57*sin(now*.69));
     for(let i=0;i<3;i++){
       const a=clacks[i],gust=sin(.95*i+4.76*now+.47*sin(1.31*now));
       a.v+=h*(wind*9.1*gust*pulse-9.81*sin(a.a)/a.l-2.16*a.v);
       a.a+=a.v*h;
       a.piece.rotation.z=.29*wind+.046*cos(2.73*now)
     }
     for(let k=0;k<3;k++)for(let i=1;i<3;i++){
       const left=clacks[i-1],right=clacks[i],l=right.l;
       const gap=.149+l*(sin(right.a)-sin(left.a));
       if(gap>=.121)continue;
       const push=(.121-gap)*.5/l;
       left.a-=push;right.a+=push;
       const closing=left.v-right.v;
       if(closing>0){
         impulse=max(impulse,closing*l);
         left.v-=.77*closing;right.v+=.77*closing
       }
     }
   }
   for(const a of clacks)a.piece.rotation.x=a.a;
   if(impulse>.068&&wait<t){
     MarshAudio.grove('charm',X+.52,Z,min(1,.47+1.17*impulse));
     wait=t+5.29+4.83*hash(783,Math.floor(t))
   }
   last=t
 }
}

function nightVisitors(node){
 const {mesh,begin,joint,part,end}=visitor({scene:node},'등불의 밤나방',24,1);
 mesh.material.emissive.setHex(0x7d5731);
 return (t,x,y,z,light,w,d)=>{
   const activity=smooth(.24,.72,light)*smooth(.46,.12,w.rain+.32*w.wind)*smooth(15,9,d);
   if(activity<.08){mesh.visible=false;return}
   begin(x,y,z);
   for(let i=0;i<3;i++){
     const time=t*(1+.198*i)+i*7.14;
     const a=1.84*time+.63*sin(3.44*time);
     const turn=i===1?-1:1,d=.58+.161*cos(4.47*time);
     const u=turn*d*cos(a),v=d*sin(a);
     const high=.21+.358*sin(2.583*time)+.128*cos(5.66*time);
     const w=.023*activity;
     joint(u,high,v,-.33*cos(2.583*time),-a*turn,.42*cos(a));
     part(0,0,-.004,w*.86,w*.61,w*2.1,0xaa7449);
     for(const side of sides){
       const beat=.61+.82*cos(time*46.1);
       part(side*w*cos(beat),w*sin(beat),0,w*1.89,w*.238,w*1.48,0xf5d996,0,.232*side,beat*side);
       part(side*w*.65*cos(beat),w*.65*sin(beat),-w*.87,w*1.14,w*.23,w*.87,0xb9814a,0,0,beat*side)
     }
   }
   end({activity})
 }
}
