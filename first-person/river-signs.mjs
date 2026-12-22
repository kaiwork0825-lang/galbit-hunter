import {raceCourse} from './leaf-race.mjs';
import {petals,channel} from './stream-petals.mjs';
import {riverCollection} from './river-collection.mjs';
import {V,group,vox} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,GRASS} from './blocks.mjs';
import {bank,wet,deck,sin,cos,hypot,atan2,abs,max,min,smooth,mix,PI,cell} from './land.mjs';
import {bed,earth,impression} from './earth-signs.mjs';

// Local +Z is inland. Probe the actual bend picked by Tale.locate instead
// of assuming that the two banks are parallel, or even face each other.
export function shoreline(x,z){
 let a=0,len=0,best=Infinity;
 for(let j=0;j<48;j++){
   const angle=j*PI/24,u=sin(angle),v=cos(angle);
   for(let d=.32;d<4.2;d+=.074){
     if(bank(x-u*d,z-v*d)>-.07||deck(x-u*d,z-v*d))continue;
     const score=d-.3*bank(x+u,z+v)+.08*bank(x-u*2.1,z-v*2.1);
     if(score<best){best=score;a=angle;len=d}
     break
   }
 }
 const u=sin(a),v=cos(a);
 function at(i,j){return [x+v*i+u*j,z-u*i+v*j]}
 return {a,at,len}
}

function drag(b,x,z,r,rig){
 const shore=shoreline(x,z),{a,at,len}=shore;
 const drift=petals(b,shore);
 b.reset();
 // A dark, damp centre with crumbs thrown to either side. It runs
 // right down to the waterline, including the last half-height ledge.
 for(let i=0;i<30;i++){
   const f=i/29,v=mix(.32,-len-.48,f),w=.135+.073*sin(3.14*f);
   const centre=.087*sin(5.34*f);
   const [X,Z]=at(centre,v);
   earth(b,X,Z,w*2.25,w*2,0x755034,.006+i*.00017);
   earth(b,X,Z,w*1.64,w*1.58,f>.46?0x4b3728:0x563626,.012+i*.00017);
   for(const s of [-1,1]){
     const [px,pz]=at(centre+s*w*(1.14+r()*.49),v);
     if(wet(px,pz))continue;
     b.local(px,bed(px,pz),pz,a+s*.2);
     b.brick(0,-.048,0,.044+r()*.085,.067+r()*.039,.079+r()*.089,
       i%4?0x91603a:0xb18956,WOOD);
     if(i%5===0)b.brick(.018,.022,0,.041,.045,.182,i%3?0xa4984b:0xcfae64,WOOD,true);
     b.reset()
   }
 }
 const mark=vox(rig.getObjectByName('Neck'),'목덜미의 이빨 자국',0,0,0,.5);
 for(const j of [12,21]){
   const u=j===12?12:11;
   mark.b(u-3,j-1,-6,u+1,j+4,-2,'733b25');
   mark.b(u-3,j,-5,u+1,j+3,-2,'402724');
   mark.b(u-2,j,-5,u+1,j+1,-3,'2f2221')
 }
 const cuts=mark.build();
 const neck=cuts.localToWorld(V(5.82,8.93,-2.18));
 const p=at(1.001,.61);
 impression(b,cell(p[0]),cell(p[1]),-a,'tiger',.329,'wet');
 b.node.userData.line={a,len};
 b.node.userData.inspect=[
   {x:neck.x,y:neck.y,z:neck.z,yaw:-1.096,radius:1.21,h:1.137,fov:39},
   {x,y:bed(x,z)+.29,z,yaw:a-.62,radius:3.64,h:2.04,fov:52}
 ];
 return drift
}

// Bent stalks fan out from the river. Keep wet panicles, seed husks
// and the drops they carry in the same moving group.
function reeds(b,x,z,r){
 const shore=shoreline(x,z),{a,at,len}=shore;
 const drift=petals(b,shore);
 const course=raceCourse(shore,shore.track);
 if(__DEBUG__)b.node.userData.streamCheck=(x,z)=>{
    const v=shoreline(x,z);
    return raceCourse(v,channel(v.at,v.len,v.a))
 };
 const plant=group(b.node,'강에서 기슭으로 꺾인 갈대',x,0,z);
 plant.rotation.y=a;
 const m=new Blocks(plant,b.material,'짓눌린 갈대와 씨방',0);
 const dropSites=[];
 const dirt=(i,j)=>max(-.07,bed(...at(i,j)));
 const against=sin(a)*.86+cos(a)*.37;
 const slant=-(cos(a)*.86-sin(a)*.37)*(.55+.18*against);
 for(let k=0;k<27;k++){
   const i=(k%9-3.7)*.209+(r()-.5)*.171;
   const j=-len+.12+Math.floor(k/9)*.31+r()*.21;
   const y=dirt(i,j),span=.955+r()*.739;
   const dx=slant+max(0,-i-.111)*.92+(r()-.5)*.483;
   const y1=.18+r()*.193,y2=dirt(i+dx,j+span)+.103+r()*.133;
   const straw=[0xc9953b,0xd8b653,0xadb04f,0x918037,0xdfb958][k%5];
   m.local(i,y,j);m.brick(0,-.311,0,.041,y1+.33,.05,0x837736,WOOD);
   m.brick(0,y1-.042,0,.058,.057,.081,0xf8db81,WOOD,true);
   const pieces=10,tilt=atan2(dx,span);
   let prev=y+y1;
   for(let n=1;n<=pieces;n++){
     const f=n/pieces,X=i+dx*f,Z=j+span*f;
     const Y=max(dirt(X,Z)+.06,mix(y+y1,y2,f)+.085*sin(PI*f));
     m.local(X,Y,Z,tilt);
     m.brick(0,min(0,prev-Y)-.02,-.047,.04,abs(Y-prev)+.045,span/pieces+.066,n%5?straw:0x9c7731,WOOD,true);
     if(n===3||n===6){
       const side=k%2?-1:1;
       m.brick(side*.042,.006,0,.115,.033,.242,0xa8a344,GRASS,true,.038);
       m.brick(side*.073,.038,.208,.064,.027,.23,0xd0b64a,GRASS,true,.042)
     }
     if(n===pieces){
       const c=0x895126;
       if(k%3!==2&&k%5!==0){
         m.brick(0,-.041,.163,.072,.096,.339,c,GRASS,true,.017);
         m.brick(-.003,.039,.143,.066,.027,.261,k%3?0xb57438:0xd8a254,GRASS,true,.017);
         m.brick(0,-.022,.344,.05,.063,.061,0xe0b25d,GRASS,true,.017)
       }
       if(k%3!==2&&k%5!==0)dropSites.push([X,Y+.088,Z+.108])
     }
     prev=Y
   }
 }
 // Unbroken stands leave a clear opening where the animal came out.
 b.reset();
 for(const side of [-1,1])for(let k=0;k<22;k++){
   const i=side*(1.153+r()*.786),j=-len-.395+r()*1.158;
   const [X,Z]=at(i,j),Y=dirt(i,j);
   const h=.68+r()*1.02;
   for(let n=0;n<5;n++){
     const angle=n*2.46,reach=.16+r()*.348;
     b.blade(X,Y-.04,Z,.052+r()*.047,h*(.33+.57*r()),angle,
       reach*sin(angle),reach*cos(angle),k%3?0x9b9940:0xb8a950,.158)
   }
   if(k%3===2)continue;
   b.brick(X,Y-.38,Z,.039,h+.38,.039,0x948039,GRASS,false,.086);
   b.brick(X,Y+h-.21,Z,.087,.293,.084,k%4?0x814528:0xb07230,GRASS,true,.117);
   b.brick(X,Y+h+.07,Z,.034,.14,.032,0xe4bc65,GRASS,true,.132)
 }
 m.flush();
 const [rockX,rockZ]=at(-.996+slant,.625),rockY=bed(rockX,rockZ);
 b.local(rockX,rockY,rockZ,a+.24);
 for(const [u,v,y,w,h,d,col] of [
   [0,0,-.37,1.01,.56,.685,0x625a4b],[.043,.037,.172,.882,.193,.59,0x817b61],
   [.057,.058,.343,.68,.124,.448,0x999577],[.105,.09,.451,.454,.052,.278,0x8e914e],
   [.248,-.061,.354,.311,.037,.19,0x9ba446],[.5,.091,-.121,.31,.245,.291,0x71674d]
 ])b.brick(u,y,v,w,h,d,col,WOOD);
 // The toe pattern is always on one flat step, just inland of the rock.
 const [pawX,pawZ]=at(slant-1.046,1.462);
 let px,pz,best=Infinity;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const u=cell(pawX)+.5*i,v=cell(pawZ)+.5*j;
   if(wet(u,v)||deck(u,v)||hypot(u-rockX,v-rockZ)<.719)continue;
   const side=(u-x)*cos(a)-(v-z)*sin(a);
   if(side>slant-.739)continue;
   const score=hypot(u-pawX,v-pawZ)+max(0,bed(u,v)-.48)*.383;
   if(score<best){px=u;pz=v;best=score}
 }
 if(px==null){px=cell(pawX);pz=cell(pawZ)}
 b.reset();earth(b,px,pz,.47,.478,0x936640,.007);
 for(let j=0;j<26;j++){
   const u=sin(j*2.4)*.236,v=cos(j*2.4)*.252;
   earth(b,px+u,pz+v,.097+r()*.127,.092+r()*.11,j%3?0x956944:0x735133,.008+j*.00018)
 }
 impression(b,px,pz,PI-a,'moon',.404,'wet');
 b.node.userData.line={a,len,px,pz,slant};
 const [tx,tz]=at(slant*.73,.38);
 const [qx,qz]=at(slant*.77,.38-min(1.203,.48*len));
 b.node.userData.inspect=[
   {float:course&&{site:()=>b.node,course},x:qx,y:bed(tx,tz)+.06,z:qz,yaw:a+.342,radius:3.069,h:2.562,fov:55.5},
   {x:mix(px,tx,.089),y:bed(px,pz)+.048,z:mix(pz,tz,.089),yaw:a-.322,radius:1.417,h:1.39,fov:41}
 ];
 const drops=[];
 // Each cluster is a single draw with the field's own fog, sun and shadow.
 for(let j=0;j<4;j++){
   const node=group(plant,'이슬 맺힌 갈대 끝');
   const g=new Blocks(node,b.material,'물방울',0);
   for(let k=j;k<dropSites.length;k+=4){
     const [X,Y,Z]=dropSites[k],w=.036+r()*.019;
     g.brick(X,Y-.024,Z,w,.044,w,0x77c7ce,11,true);
     g.brick(X-.008,Y+.011,Z+.007,w*.67,.026,w*.69,0xedffff,11,true)
   }
   g.flush();drops.push({node,base:dropSites[j]})
 }
 const drop=group(plant,'갈대 끝에서 떨어지는 물방울');
 const gem=new Blocks(drop,b.material,drop.name,0);
 gem.brick(0,-.019,0,.039,.049,.04,0x95d6de,11,true);
 gem.brick(.007,.017,0,.025,.028,.031,0xffffff,11,true);
 gem.flush();drop.visible=false;
 let last=-1,start=-10,cycles=0,landed=false,crossed=false;
 return (c,t)=>{
   drift(c,t);
   const dx=c.hero.x/8-x,dz=c.hero.y/8-z,d=hypot(dx,dz);
   if(last===t)return;
   const dt=t-last;last=t;
   if(d>13){plant.rotation.x=0;drop.visible=crossed=false;return}
   const wind=c.weather.wind;
   if(d>6)crossed=false;
   if((!crossed&&d<4.91||t-start>7.4+1.96*sin(cycles*4.657)&&d<7.3)&&t-start>1.4){
     crossed=d<4.91;cycles++;start=t;landed=false;
     if(dt>0&&dt<.3)MarshAudio.grove('reedBrush',x,z,.68+.42*wind)
   }
   const age=t-start,j=cycles%4;
   const pulse=smooth(0,.29,age)*smooth(1.44,.28,age);
   plant.rotation.x=.006*wind*sin(t*2.1)+.012*pulse*sin(12*age)+.014*smooth(1.33,.23,d);
   for(let k=0;k<4;k++){
     const o=drops[k].node;
     o.position.y=.004*sin(4*t+k*2.5);
     o.visible=k!==j||age<.344||age>2.62
   }
   const [X,Y,Z]=drops[j].base,fall=age-.343,duration=Math.sqrt(max(.01,Y-dirt(X,Z))/4.905);
   drop.visible=fall>0&&fall<duration;
   if(drop.visible){
     drop.position.set(X,Y-4.905*fall*fall,Z+.027*fall);
     drop.scale.y=1+fall*3.5
   }
   if(!landed&&fall>=duration){
     landed=true;
     const [u,v]=at(X,Z);
     if(dt<.3&&fall<duration+.16)MarshAudio.grove('reedDrop',u,v,.78)
   }
 }
}

function bramble(b,x,z,r){
 const yaw=.876,dx=sin(yaw),dz=cos(yaw),y=bed(x,z);
 const at=(u,v)=>[x+dz*u+dx*v,z-dx*u+dz*v];
 const rootX=-.492,rootZ=-.266;
 const [X,Z]=at(rootX,rootZ);
 b.local(x,y,z,yaw);
 const bar=(i,h,j,w,d,c)=>b.brick(i,h,j,w,d,w,c,WOOD,true);
 for(let i=0;i<18;i++){
   const f=i/17,u=rootX+.13*sin(f*6.1),w=.29-.134*f;
   bar(u,bed(X,Z)-y-.426+i*.136,rootZ,w,.181,i%4?0x573421:0x744427)
 }
 const leaves=(i,h,j,k)=>{
   const leaf=k%3?0x839030:0xa6a543;
   const size=.133+.083*r(),wind=.056+r()*.023;
   b.brick(i,h,j,size,.083,size*.84,0x4c5b27,GRASS,true,wind);
   b.brick(i+.033,h+.077,j-.026,size*.91,.052,size*.861,leaf,GRASS,true,wind);
   if(k%6===2)for(let n=0;n<3;n++){
     const a=n*2.1;
     bar(i+.093*sin(a),h-.062+.031*sin(k+a),j+.096*cos(a),.073,.082,n===0?0x972c1a:0xc94824)
   }
 };
 // Side shoots have an open centre, leaving a clear silhouette for the
 // hooked thorn. Keep fork heights relative to the sloped river terrace.
 const base=bed(X,Z)-y;
 for(let k=0;k<11;k++){
   const a=2.403*k,span=.67+r()*.72,h=.48+r()*.91;
   const from=.18+k*.102;
   const side=k%2?1:-1;
   for(let n=0;n<13;n++){
     const t=n/12,u=rootX+t*span*sin(a)+.08*sin(4*t),v=rootZ+span*t*cos(a);
     const Y=base+from+h*t+.121*sin(t*4.5);
     const w=.147-.084*t;
     b.brick(u,Y,v,max(w,.119*abs(sin(a))),.145,max(w,.113*abs(cos(a))),n<8?0x654127:0x825032,WOOD,true);
     if(n===5||n===9){
       bar(u+side*.081,Y+.094,v,.055,.146,0x653b23);
       bar(u+side*.111,Y+.202,v,.041,.081,0xc48c5d)
     }
     if(n<8||v>.026&&u>-.152&&Y>1&&Y<1.84)continue;
     leaves(u,Y+.072,v,n+k);
     if(n%2===0)leaves(u+.11*side,Y+.126,v+.107,k-n)
   }
 }
 // A low thorn, its point bent back, and the small flakes left when
 // barbed guard hairs are tugged free.
 for(let j=0;j<=14;j++){
   const t=j/14,u=mix(rootX,.46,t),v=mix(rootZ,.474,t);
   const h=mix(base+.58,1.378,t)+.131*sin(t*PI);
   bar(u,h,v,.129-.04*t,.131,j<12?0x764327:0x945b30);
   if(j%4===2)for(let n=0;n<3;n++)bar(u-.027*n,h+.081+n*.044,v+.021*n,.052-.009*n,.062,n===2?0xefba78:0x502d1c)
 }
 for(let j=0;j<6;j++)bar(.46-.027*j,1.437+j*.036,.512+.019*j,.08-.008*j,.061,j>3?0xffce91:0x54301e);
 for(let i=0;i<33;i++){
   const t=r()*6.28,l=.39+r()*1.092;
   const u=rootX+l*sin(t),v=rootZ+l*cos(t);
   const H=bed(...at(u,v))-y-.052;
   bar(u,H,v,.079,.221,0x583321);leaves(u,H+.17,v,i)
 }
 const [tx,tz]=at(.382,.596);
 const node=group(b.node,'가시에 걸린 황갈색 털',tx,y+1.573,tz);
 const stem=group(node,'빠져나온 털');
 stripedTuft(stem,b.material,r);
 b.node.userData.inspect=[
   {x:tx,y:y+1.449,z:tz,yaw:yaw-.273,radius:1.128,h:.23,fov:42},
   {x:tx,y:y+1.248,z:tz,yaw:yaw+.393,radius:1.673,h:.38,fov:46}
 ];
 b.node.userData.trunk={x:X,z:Z};
 return riverCollection(b,node,stem,yaw,stripedTuft)
}

export function riverSigns(b,x,z,r,art,body){
 if(art==='bank')return drag(b,x,z,r,body);
 if(art==='reedbed')return reeds(b,x,z,r);
 if(art==='burr')return bramble(b,x,z,r)
}

// Reuse the banding and root colour when the vet opens the packet.
export function stripedTuft(node,material,r){
 const tuft=new Blocks(node,material,'밝은 뿌리와 검은 띠',0);
 for(let i=0;i<17;i++){
   const u=(i%6-2.5)*.023,v=.019*Math.floor(i/6),l=.211+r()*.129;
   const wave=(r()-.5)*.076;let h=.012;
   for(let j=0;j<=11;j++){
     const t=j/11,dy=.017+t*l;
     const c=j<2?i%2?0xffe1a4:0xf5d69b:
       j>=8&&j<=9?i%2?0x301e1d:0x472b1b:
       i%3===0?0xe28a32:i%3===1?0xffbc50:0xd98228;
     const w=j===11?.008:j===0?.013:.021;
     tuft.brick(u*(.36+t*1.18)+.091*t+.051*sin(t*5)+wave*t,-dy,
       v+.068*sin(2.47*t)+.048*t,w,h+dy+.005,w,c,WOOD,true);
     h=-dy
   }
 }
 tuft.flush();
}
