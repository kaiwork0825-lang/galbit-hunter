import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint} from './blocks.mjs';
import {max,min,abs,sin,cos,mix,PI} from './land.mjs';
import {earth,bed,impression} from './earth-signs.mjs';

// Every offset is relative to the animal's way out. On a bend the trail may
// cross a ledge. Seat each clod separately and keep loose pieces on dry land.
function displaced(p){
 const {b,at,ground,anchor,box,x,z,r,kind,mud,snow,shore,soil,yaw}=p;
 const beaver=kind==='beaver',wide=kind==='croc',root=kind==='boar';
 const length=wide?1.073:root?.526:.873,width=wide?.32:beaver?.272:.216;
 const earthTint=snow?0x89775e:shore?0x573c2b:0x6a4128;
 const curve=f=>.064*sin(f*5.4+2.34);
 for(let i=0;i<42;i++){
   const f=i/41,w=width*(.63+.47*sin(PI*f)),a=curve(f),l=length*(f*2-1);
   const [cx,cz]=at(a,l);
   earth(b,cx,cz,w*2.32,w*1.84,tint(earthTint,1.12+r()*.24),.004+i*.00011);
   earth(b,cx,cz,w*1.7,w*1.24,tint(earthTint,.874+r()*.19),.009+i*.000097);
   for(const side of [-1,1]){
     const edge=a+side*w*(1.02+r()*.53);
     const [u,v]=at(edge,l);
     if(bed(u,v)<0)continue;
     anchor(edge,l,r()*.57);
     const h=.017+.086*r()**1.61;
     const C=tint(mud,.94+r()*.31);
     box(0,-.042,0,.115+r()*.146,h+.049,.102+r()*.093,C);
     if(i%2)box(0,h+.002,0,.072,.02,.061,tint(C,1.21));
     if(i%4===1){
       box(.046,h,-.041,.021,.024,.137,i%3?0x957136:0x6d712b);
       box(.037,h+.019,-.104,.031,.03,.041,0xc09953)
     }
     b.reset();
     if(!root&&i%7!==0){
       const [x,z]=at(a+side*w*(beaver?.582:.301),l);
       earth(b,x,z,.045,.065,snow?0x715944:0x402c24,.014+i*.000076)
     }
   }
 }
 if(beaver){
   // Pair of tooth bevels cut through dark bark. The wood slivers fan
   // out from the cut rather than being a repeated billboard.
   const staff=(a,l,ang,len,w)=>{
     const [x,z]=at(a,l);
     if(bed(x,z)<0)return;
     const along=-yaw+ang;
     let floor=bed(x,z);
     for(const d of [-len/2,len/2]){
       const y=bed(x+sin(along)*d,z+cos(along)*d);
       if(y>floor+.095)return;
       floor=max(floor,y)
     }
     b.local(x,floor,z,along);
     box(0,.001,0,w,w*.88,len,0x5d3720);
     box(-w*.093,w*.791,.013,w*.81,w*.24,len*.947,0x93532a);
     box(w*.34,w*.95,-len*.095,w*.124,.012,len*.52,0xecaf58);
     for(let j=0;j<5;j++){
       const f=j/4;
       box((.132-f*.159)*w,1.021*w,-.327*len+j*w*.291,w*(.374+.392*f),.012,w*.323,j%2?0xffce74:0xe19d49)
     }
     for(const k of [-1,1]){
       for(let i=0;i<4;i++){
         const a=(1-i*.217)*w;
         box(-.038*w*i,(.088+.113*i)*w,k*(len*.5+i*w*.281),a,a*.858,.316*w,i%2?0xe99a46:0xffce76)
       }
     }
     b.reset()
   };
   staff(.251,.073,-.467,.583,.163);
   staff(-.42,-.305,-.89,.512,.078);
   staff(-.325,.422,.672,.29,.066);
   for(let i=0;i<37;i++){
     const a=.262+(.5-r())*1.032,l=(r()-.5)*1.148;
     if(ground(a,l)<0)continue;
     anchor(a,l,r()*PI);
     box(0,.018,0,.031+r()*.034,.024,.04+r()*.109,i%3?0xd28d44:0xffce76);
     b.reset()
   }
 }else if(root){
   for(let i=0;i<6;i++){
     const a=(r()-.5)*.683,l=(r()-.5)*.74;
     if(ground(a,l)<0)continue;
     anchor(a,l,r()*PI);
     box(0,.019,0,.157,.105,.119,0xa97532);
     box(.039,.108,.024,.097,.039,.084,0xcd9344);
     for(let k=0;k<3;k++)box(.022*k,.021+.032*k,-.1-.064*k,.029,.042,.131,0xe3bf72)
   }
 }
 b.reset();
 for(const side of [-1,1]){
   const [u,v]=at(side*(width+.198),side*.682*length);
   impression(b,u,v,yaw+side*.127,kind,wide?.333:beaver?.221:.255,soil)
 }
 const bits=[];
 for(let k=0;k<16;k++){
   const side=k%2===0?-1:1,l=(r()-.5)*length*1.361;
   const from=curve((1+l/length)*.5)+side*(width+.064);
   const [X,Z]=at(from,l),[U,V]=at(from-side*(.14+r()*.132),l+r()*.214);
   const y=bed(X,Z)+.076,Y=bed(U,V)+.024;
   if(Y>y-.047||Y<0||y<.08)continue;
   const obj=group(b.node,'미끄러지는 흙덩이'),layer=new Blocks(obj,b.material,'조각',0);
   const w=.034+r()*.054;
   layer.brick(0,-w*.42,0,w,w*.8,w*.92,tint(mud,.8+r()*.492),WOOD,true);
   layer.brick(.013,w*.32,0,.634*w,.028,w*.642,tint(mud,1.33),WOOD,true);
   layer.flush();obj.position.set(X,y,Z);
   bits.push({obj,X,Z,U,V,y,Y,off:.064+r()*.423,speed:side*(.71+r()*.957)})
 }
 let start=null,crumble=false;
 return (art,c,s,reading,d)=>{
   if(start==null){
     if(!reading)return;
     start=s.time;MarshAudio.grove('soilScrape',x,z,.914)
   }
   const age=s.time-start;
   if(crumble)return;
   let finished=true;
   for(const {obj,X,Z,U,V,y,Y,off,speed} of bits){
     const t=max(0,age-off),hit=Math.sqrt((y-Y)/4.905),f=min(1,t/(hit+.19));
     finished&&=f>=1;
     const dx=mix(X,U,f),dz=mix(Z,V,f);
     const fall=t<hit?y-4.905*t*t:Y+.042*abs(sin(PI*2*(t-hit)/.19))*(1-f);
     obj.position.set(dx,max(fall,bed(dx,dz)+.026),dz);
     obj.rotation.set(f*speed,f*speed*.623,-2.33*f*speed)
   }
   crumble=finished
 }
}


function coat(p){
 const special=p.ticket?Contracts.find(p.ticket.id)?.coat:null;
 if(!p.ticket&&p.site.type==='fur'){
   if(p.kind==='deer')return [0x945129,0xce7837,0xe8a647,0xffd575,0xfffcda];
   if(p.kind==='boar')return [0x4e4442,0x766966,0xa6a099,0xd3cabe,0xfff6df];
   if(p.kind==='fox')return [0x59505e,0x747078,0xaba9a9,0xe3dcd7,0xfffbef]
 }
 return Fauna.ramp(p.kind,special).map(h=>parseInt(h.slice(1),16))
}

// The animal caught the fibres on one recurved thorn. Hold their roots
// together while letting the tips split apart under their own weight.
function snag(p,parent,size){
 const {r,kind}=p,fur=group(parent,'가시에 엉킨 보호털');
 const layer=new Blocks(fur,p.b.material,'털과 솜털',0);
 const colors=coat(p),tiger=kind==='tiger',ring=kind==='raccoon';
 const rare=p.ticket&&Contracts.find(p.ticket.id)?.coat;
 const long=['wolf','bear','mouflon','fox','buffalo'].includes(kind);
 for(let i=0;i<28;i++){
   const a=(i%7-3)*.027,b=(Math.floor(i/7)-1.5)*.033;
   const span=.246+.174*r()+(long?.061:0);
   const curl=(r()-.51)*.124;
   const dark=(tiger&&i%7<2)||(ring&&i%8===3);
   const shade=rare==='legend6'&&i%7>=2&&i%7<=4?4:
     rare==='legend2'&&i%7<2?4:i%5===1?1:i%2?3:2;
   for(let j=0;j<13;j++){
     const t=j/12;
     const C=j<2?colors[4]:dark?0x38272a:j===12||j>8&&i%3===1?colors[4]:colors[shade];
     const w=.026*(1-.66*t*t);
     const x=a*(.431+t*1.146)+.037*sin(5.41*t)+curl*t*t;
     const z=(.527+sin(t*2.92))*b+.039*sin(t*4.31)-.103*t;
     layer.brick(x,-span*t,z,w,span/12+.008,w,tint(C,.862+.17*sin(i*2.34+j*.143)),WOOD,true)
   }
 }
 layer.flush();fur.scale.setScalar(size);return fur
}

// The fractured stem and the live fork are one plant. Only the bent end
// can swing, around the remaining strip of bark under the pale splinters.
function bramble(p){
 const {b,x,z,site,at,ground,anchor,box,yaw,r,snow,mud}=p;
 const snapped=site.type==='branch';
 const twig=0x744027,bark=0x522c21;
 const region=Land.region(site.x,site.y);
 const foliage=snow?[0x355046,0x607351,0x97a687]:
     region==='maple'?[0x923620,0xc35429,0xe29735]:[0x4f6827,0x748a2f,0xabaa3e];
 function leaf(layer,u,y,v,size,j){
   const color=foliage[j%3];
   layer.brick(u,y,v,.141*size,.051*size,.098*size,tint(color,.807),WOOD,true);
   layer.brick(u+.018*size,y+.044*size,v-.011*size,.102*size,.041*size,.084*size,snow&&j%2?0xe6f4fc:color,WOOD,true);
   if(j%4===2&&!snow){
     layer.brick(u+.036,y-.051,v+.025,.044,.057,.044,j%3?0xb03e23:0xc26825,WOOD,true);
     layer.brick(u+.036,y-.017,v-.013,.04,.052,.049,0xd86625,WOOD,true)
   }
 }
 const row=snapped?-.27:-.334;
 const [X,Z]=ground(row,-.17)>=0?at(row,-.17):[x,z];
 const y=bed(X,Z);
 b.local(X,y,Z,-yaw);
 for(let j=0;j<=13;j++){
   const t=j/13,w=.116-.058*t;
   box(.039*sin(5.62*t),-.131+j*.054,.017*sin(t*4),w,.069,w,j%4?bark:twig)
 }
 for(let k=0;k<9;k++){
   const angle=k*2.402+r()*.423;
   const len=.252+r()*.391,dx=sin(angle)*len,dz=cos(angle)*len;
   const h=.302+r()*.405;
   if(dx>.009&&dz>-.214&&k>1)continue;
   for(let j=0;j<12;j++){
     const t=j/11,u=t*dx-.072*sin(t*2.406),v=dz*t;
     const Y=.106+t*h+.081*sin(t*2.62)+.038*k;
     const w=.051-.024*t;
     box(u,Y,v,max(w,abs(dx)/10+.024),.086,max(w,abs(dz)/10+.009),j%4?twig:bark);
     if(j>5&&j%2)leaf(b,u,Y+.013,v,.761+r()*.569,k*4+j);
     if(j%4===3)box(u+.04,Y+.043,v,.077,.031,.031,snow?0xb68761:0xb67949)
   }
 }
 const rise=snapped?.582:.79;
 for(let j=0;j<13;j++){
   const t=j/12,w=snapped?.132-.04*t:.073-.033*t;
   const u=-.038+t*.351,h=mix(.291,rise,t),v=t*.181;
   box(u,h,v,w,.066,w,j%3?twig:bark);
   if(!snapped&&j%4===3){
     box(u+.049,h+.036,v,.083,.038,.027,0x914c2e);
     box(u+.091,h+.029,v,.025,.044,.024,0xd59859)
   }
 }
 const pivot=group(b.node,snapped?'섬유에 걸린 가지':'걸린 털과 가시');
 pivot.position.set(X+cos(yaw)*.313-sin(yaw)*.181,y+rise+.047,Z+cos(yaw)*.181+sin(yaw)*.313);
 const branch=new Blocks(pivot,b.material,'가시 끝',0);
 let tuft;
 if(snapped){
   for(let i=0;i<11;i++){
     const u=.317+(r()-.5)*.117,v=.181+(r()-.5)*.089;
     const h=.067+.116*r();
     box(u,rise+.049,v,.025,h,.027,i%3?0xe4a252:0xffd98b);
     box(u+.011,rise+h+.023,v,.015,.064,.018,0xffdd93)
   }
   for(let j=0;j<17;j++){
     const t=j/16,w=.093-.061*t;
     branch.brick(.729*t,-.307*t,-.524*t,w+.02,.077-.035*t,w+.018,
       j<3?0xcc8645:j%4?twig:bark,WOOD,true);
     if(j>=7&&j%3===1)leaf(branch,.729*t,-.307*t+.02,-.524*t,.913,j+1);
     if(j===10||j===14){
       for(let k=0;k<6;k++){
         branch.brick(.729*t+k*.021,-.307*t+k*.026,-.524*t-k*.054,.031,.054,.079,twig,WOOD,true);
         if(k===5)leaf(branch,.729*t+k*.021,-.307*t+k*.026,-.524*t-k*.054,.87,j)
       }
     }
   }
   tuft=snag(p,pivot,.412);tuft.position.set(.121,-.063,-.026);
   for(let j=0;j<18;j++){
     const a=r()-.274,l=(r()-.52)*.897;
     if(ground(a,l)<0)continue;
     anchor(a,l,2.31*r());
     box(0,.007,0,.019+.04*r(),.015,.062+.126*r(),j%3?0xd79949:twig)
   }
 }else{
   for(let j=0;j<9;j++){
     const t=j/8;
     branch.brick(.026*j,.087*sin(t*3.47),-.01*j,.052-.023*t,.066-.024*t,.043-.024*t,
       j>5?0xffd58a:j%2?twig:bark,WOOD,true)
   }
   tuft=snag(p,pivot,1);tuft.position.set(.182,.048,-.078)
 }
 b.reset();branch.flush();
 for(let j=0;j<22;j++){
   const [X,Z]=at((r()-.469)*.622,(r()-.47)*1.384);
   earth(b,X,Z,.093+.165*r(),.162+.113*r(),tint(mud,.791+.332*r()),.006+.00023*j)
 }
 const phase=r()*PI;
 let start=-9,last=-1;
 return (art,c,s,reading,d)=>{
   const t=s.time;
   if(reading&&t-start>2.717){
     start=t;
     MarshAudio.grove('bramble',x,z,snapped?.933:.565)
   }
   if(d>7.6&&t-start>1.563&&last>0)return;
   last=t;
   const u=t-start;
   const wind=(.441+.846*c.weather.wind)*(.743*sin(t*2.341+phase)+.292*sin(t*4.79));
   const brush=sin(11.52*u)*Math.exp(-3.163*u);
   pivot.rotation.set(.039*wind-.229*brush,-yaw,-.059*wind-.376*brush,'YXZ');
   tuft.rotation.set(-.127+.23*wind+.489*brush,.317*sin(t*1.832),-.132+.118*wind-.57*brush)
 }
}

export const bankArtists={soil:displaced,fur:bramble,branch:bramble};
