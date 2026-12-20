import {T} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';
import {cos,height,max,PI,sin,smooth,tau} from './land.mjs';

const ink=0x302128,log=0x70422d,wood=0x9d6134,light=0xe2a753,gold=0xffde82,iron=0x453337;
const ground=(x,z)=>max(.018,height(x,z));

// Only the new fixture needs a moving mesh. Stamp each piece in its final
// pose, then animate its vertex range about its own peg, hook or hinge.
function assemble(batch,draw){
 const b=new Blocks(batch.node,batch.material,'쉼터 가꾸기',0);
 const pieces=[],pos=b.chunk(0,0).pos;
 draw(b,move=>pieces.push({start:pos.length,origin:b.transform,move}));
 const [{geometry}]=b.flush(),{position,normal}=geometry.attributes;
 geometry.boundingSphere.radius+=3;
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 const out=position.array,n=normal.array,rest=out.slice(),norm=n.slice();
 for(let j=0;j<pieces.length;j++){
   const p=pieces[j],end=pieces[j+1]?.start??pos.length;
   p.pose=({x=0,y=0,z=0,scale=1,sx=scale,sy=scale,sz=scale,dx=0,dy=0,dz=0,pitch=0,roll=0})=>{
     const u=p.origin.x+x,v=p.origin.y+y,w=p.origin.z+z;
     const c=cos(pitch),s=sin(pitch),a=cos(roll),r=sin(roll);
     for(let i=p.start;i<end;i+=3){
       const X=(rest[i]-u)*sx,Y=(rest[i+1]-v)*sy,Z=(rest[i+2]-w)*sz,h=c*Y-s*Z;
       out[i]=u+dx+a*X-r*h;
       out[i+1]=v+dy+r*X+a*h;
       out[i+2]=w+dz+s*Y+c*Z;
       const ny=c*norm[i+1]-s*norm[i+2];
       n[i]=Math.round(a*norm[i]-r*ny);
       n[i+1]=Math.round(r*norm[i]+a*ny);
       n[i+2]=Math.round(s*norm[i+1]+c*norm[i+2])
     }
   }
 }
 return t=>{
   for(const p of pieces)p.move(t,p.pose);
   position.needsUpdate=normal.needsUpdate=true
 }
}

function cookRack(b,part){
 for(const side of [-1,1]){
   const x=side*.86;
   part?.((t,pose)=>{
     const dt=t-(side>0?.43:0),up=smooth(.18,.79,dt);
     pose({x,scale:smooth(.05,.36,dt),pitch:(up-1)*1.44,
       dy:.12*(1-up)-.055*sin(PI*smooth(.74,.88,dt))})
   });
   b.brick(x,-.26,0,.125,1.88,.135,log);
   b.brick(x,1.62,0,.116,.038,.127,light);
   b.brick(x,1.32,.09,.116,.165,.089,wood);
   for(const k of [.27,1.24])b.brick(x,k,0,.145,.078,.159,0x583630);
 }
 part?.((t,pose)=>{
   const k=smooth(1.13,1.9,t),lift=sin(PI*k);
   pose({y:1.49,z:.13,scale:smooth(1.05,1.36,t),dz:.74*(1-k),
     dy:1.23*(k-1)+.65*lift,roll:-.21*lift})
 });
 b.brick(0,1.43,.13,2.08,.123,.118,wood,WOOD,true);
 for(const side of [-1,1])b.brick(1.046*side,1.446,.13,.019,.092,.091,light);
 for(const side of [-1,1])for(let j=0;j<3;j++){
   const x=side*.86,y=1.398+j*.051;
   part?.((t,pose)=>pose({x,y,z:.078,scale:smooth(1.89,2.07,t-j*.053-.12*(side+1))}));
   b.brick(x,y,.067,.164,.041,.322,0xd2a761,WOOD,true)
 }
 part?.((t,pose)=>{
   const grab=smooth(2.22,2.87,t),swing=smooth(2.83,3.76,t);
   pose({y:1.48,z:.13,scale:smooth(2.18,2.49,t),dx:-.51*(1-grab),
     dy:-.27*(1-grab)+.29*sin(PI*grab),dz:.93*(1-grab),
     pitch:.31*cos(3.6*PI*swing)*(1-swing),roll:.17*(1-grab)})
 });
 // The iron loops, bail and kettle settle as one pendulum on the beam.
 for(const side of [-1,1]){
   const x=side*.29;
   b.brick(x,1.04,.052,.043,.534,.045,iron);
   b.brick(x,1.55,.13,.055,.045,.213,0x746863);
   b.brick(x,1.42,.215,.046,.145,.044,iron);
   b.brick(side*.359,.967,.052,.155,.091,.152,0x756259,WOOD,true)
 }
 b.brick(0,.63,.052,.49,.1,.49,ink,WOOD,true);
 b.brick(0,.709,.052,.642,.37,.534,iron,WOOD,true);
 b.brick(0,.716,.052,.529,.37,.647,iron,WOOD,true);
 b.brick(0,.788,.052,.545,.036,.659,0x635252);
 b.brick(0,1.04,.052,.76,.09,.62,0x887462,WOOD,true);
 b.brick(0,1.04,.052,.623,.092,.76,0x887462,WOOD,true);
 b.brick(0,1.125,.052,.586,.014,.609,0x913e21);
 for(let j=0;j<7;j++){
   const a=j*2.4,r=j===0?0:.206;
   b.brick(sin(a)*r,1.136,.052+cos(a)*r,.087,.037,.068,[0xdc8439,0xf3b962,0x8c9c58][j%3])
 }
}

function chest(b){
 b.brick(0,-.17,0,1.42,.76,.74,wood);
 b.brick(0,.59,0,1.48,.081,.8,iron);
 b.brick(0,.68,0,1.43,.18,.76,light);
 b.brick(0,.47,.411,.18,.26,.076,gold);
 for(const s of [-1,1]){
   b.brick(.41*s,0,0,.119,.88,.839,iron);
   b.brick(.41*s,.85,0,.13,.064,.841,light)
 }
}

function storage(b,part,oldY){
 const rise=oldY-b.transform.y;
 part?.((t,pose)=>{
   const k=1-smooth(.05,.64,t);
   pose({dx:.66*k,dy:rise*k+.056*sin(PI*k),dz:-.49*k})
 });
 chest(b);
 let leg=0;
 for(const side of [-1,1])for(const s of [-1,1]){
   const x=.923*s,z=.398*side,delay=leg++*.164;
   part?.((t,pose)=>{
     const k=smooth(.56,1.08,t-delay);
     pose({x,z,scale:smooth(.5,.77,t-delay),pitch:side*1.41*(1-k),
       dy:.23*(1-k)-.04*sin(PI*smooth(1.02,1.17,t-delay))})
   });
   b.brick(x,-.27,z,.177,1.23,.17,log);
   b.brick(x,.71,z,.192,.102,.178,iron);
   b.brick(x,.735,z+.098*side,.047,.048,.03,light)
 }
 for(let j=0;j<5;j++){
   const z=(j-2)*.24;
   part?.((t,pose)=>{
     const k=smooth(1.35,1.83,t-.18*j);
     pose({z,y:.94,scale:smooth(0,.43,k),dx:(j%2?1:-1)*.59*(1-k),
       dy:.46*(1-k)+.14*sin(k*PI),pitch:.68*(k-1),roll:.151*(1-k)})
   });
   b.brick(0,.94,z,2.37,.15,.23,j%2?wood:0xb57841,WOOD,true);
   for(const side of [-1,1])b.brick(.931*side,1.09,z,.042,.012,.048,iron);
   if(j===4)b.brick(0,.87,.58,2.41,.1,.08,light)
 }
 for(let j=0;j<3;j++){
   const y=1.09+j*.133;
   part?.((t,pose)=>{
     const k=smooth(2.39,2.886,t-j*.15);
     pose({x:-.688,y,scale:smooth(0,.42,k),dx:.25*(k-1),dy:.53*(1-k),pitch:.37*(k-1)})
   });
   b.brick(-.688,y,.02,.761-j*.054,.136,.657,0x723a26,WOOD,true);
   b.brick(-.677,y+.03,.02,.802-j*.054,.071,.733,j%2?0xe2aa62:0xac6032,WOOD,true)
 }
 for(const side of [-1,1]){
   const z=side*.149;
   part?.((t,pose)=>{
     const k=smooth(2.878,3.29,t-.14*side);
     pose({x:-.687,y:1.501,z,scale:smooth(0,.49,k),dz:.39*side*(1-k),
       dy:.29*(1-k)+.24*sin(k*PI),pitch:(k-1)*3.6})
   });
   b.brick(-.687,1.49,z,.442,.232,.241,0xe5d6ad,WOOD,true);
   b.brick(-.687,1.481,z,.106,.251,.26,0x924127,WOOD,true)
 }
 part?.((t,pose)=>{
   const k=smooth(3.19,3.8,t);
   pose({x:.597,y:1.96,scale:smooth(0,.51,k),dy:.49*(1-k)+.21*sin(k*PI),
     roll:.82*(1-k)+.087*sin(PI*smooth(3.74,3.94,t))})
 });
 // A notched axe buried edge down, with the grip slanted toward the hunter.
 b.brick(.44,1.088,0,.521,.23,.158,iron,WOOD,true);
 b.brick(.44,1.082,0,.589,.071,.169,0xc9c8a8);
 for(let j=0;j<9;j++)b.brick(.476+.033*j,1.27+.077*j,0,.117,.112,.105,j>5?log:wood)
}

function rainBarrel(b,part){
 const {x,y,z}=b.transform;
 const swivel=j=>b.local(x,y,z,j*tau/12);
 part?.((t,pose)=>pose({scale:smooth(.01,.36,t)}));
 b.brick(0,-.21,0,.768,.282,.776,log);
 b.brick(0,.056,0,.83,.035,.523,wood);
 b.brick(0,.062,0,.521,.032,.83,wood);
 for(let j=0;j<12;j++){
   // Start on the far side and meet above the brass tap.
   const i=(j%2?-1:1)*Math.ceil(j/2)+6,a=i*tau/12;
   swivel(i);
   part?.((t,pose)=>{
     const k=smooth(.08,.49,t-.07*j),d=.29*(1-k);
     pose({x:.46*sin(a),z:.46*cos(a),scale:smooth(0,.53,k),dx:d*sin(a),
       dy:.38*(1-k)+.15*sin(PI*k),dz:d*cos(a),pitch:.31*(1-k)*cos(a),roll:.31*(k-1)*sin(a)})
   });
   const c=[0x9e5d34,0xaa6f39,0xb27b43,0x90532e][i%4];
   b.brick(0,-.121,.458,.269,1.369,.107,c);
   b.brick(0,.226,.504,.291,.789,.092,c);
   b.brick(0,1.245,.458,.258,.025,.102,i%3?0xc99052:0xdda65c)
 }
 for(const lower of [true,false]){
   const h=lower?.194:.986;
   part?.((t,pose)=>{
     const dt=t-(lower?0:.38),k=smooth(.85,1.25,dt);
     pose({y:h,scale:smooth(.84,.99,dt)*(1+.126*(1-k)),sy:smooth(.86,1.04,dt),
       dy:(1.39-h)*(1-k)+.043*sin(PI*smooth(1.25,1.38,dt))})
   });
   for(let j=0;j<12;j++){
     swivel(j);
     b.brick(0,h,.533,.303,.109,.061,0x4f4141,WOOD,true);
     b.brick(.058,h+.038,.573,.038,.039,.023,0xb58e60)
   }
 }
 swivel(0);
 part?.((t,pose)=>{
   const k=smooth(1.45,1.78,t);
   pose({y:.53,z:.57,scale:smooth(0,.53,k),dz:.26*(1-k),roll:.91*(k-1)})
 });
 b.brick(0,.461,.573,.18,.18,.104,0x935b27);
 b.brick(0,.506,.667,.094,.103,.247,light,WOOD,true);
 b.brick(0,.403,.755,.111,.128,.111,light,WOOD,true);
 b.brick(0,.595,.672,.053,.149,.054,0xba7827);
 b.brick(0,.715,.672,.219,.058,.091,gold,WOOD,true);
 part?.((t,pose)=>{
   const k=smooth(1.54,2.31,t);
   pose({y:1.19,scale:smooth(0,.11,k),dy:1.034*(k-1),roll:.074*sin(6*PI*k)*sin(PI*k)})
 });
 for(let j=-3;j<=3;j++){
   const w=[.877,.839,.721,.476][Math.abs(j)];
   b.brick(0,1.117,j*.119,w,.063,.12,j%2?0x387f8b:0x458e95)
 }
 b.brick(-.096,1.18,-.184,.364,.013,.043,0x87ced3);
 b.brick(.136,1.18,.111,.211,.018,.048,0xabdcda);
 b.brick(.019,1.18,.17,.118,.016,.038,0x87ced3);
}

function settlement(b,part,dye,pennant){
 const {x,z}=b.transform;
 rainBarrel(b,part);
 const u=x-1.13,v=z-1.89;
 b.local(u,ground(u,v),v);
 part?.((t,pose)=>{
   const k=smooth(2.09,3.13,t),hit=sin(PI*smooth(3.05,3.25,t));
   pose({scale:smooth(1.94,2.44,t),pitch:1.51*(k-1)+.031*hit,dy:.25*(1-k)-.1*hit})
 });
 b.brick(0,-.26,0,.15,4.31,.15,log);
 b.brick(0,4.03,0,.29,.177,.29,light);
 b.brick(0,4.195,0,.18,.067,.18,gold);
 for(const h of [.31,1.3,3.19,3.97])b.brick(0,h,0,.177,.064,.177,0xc58642);
 b.brick(-.098,1.27,0,.03,2.73,.035,0xd1ac6f);
 pennant(b,0,3.94,0,18,dye,gold,i=>{
   part?.((t,pose)=>{
     const q=i/17,hoist=smooth(3.15,3.78,t),unroll=smooth(3.61,4.24,t);
     const folded=max(0,q-unroll);
     pose({y:3.94,scale:smooth(3.13,3.39,t),sy:smooth(3.18,3.71,t),
       dx:.083*sin(folded*18.7)-1.47*folded,dy:2.61*(hoist-1)-.18*folded,
       dz:.09*(1-cos(folded*18.7))+.18*q*sin(12*q-13*t)*sin(PI*unroll)})
   })
 })
}

export function campFixtures(batch,x,z,level,dye,pennant,stage){
 let animate=null;
 const add=(required,dx,dz,draw)=>{
   if(level<required)return;
   const u=x+dx,v=z+dz;
   const drawAt=(b,part)=>draw(b.local(u,ground(u,v),v),part);
   if(stage===required)animate=assemble(batch,drawAt);
   else drawAt(batch)
 };
 add(2,2.25,-.49,cookRack);
 const oldY=ground(x-3.64,z);
 if(level<3)chest(batch.local(x-3.64,oldY,z));
 else add(3,-4.3,.49,(b,part)=>storage(b,part,oldY));
 add(4,4.95,.8,(b,part)=>settlement(b,part,dye,pennant));
 return animate
}
