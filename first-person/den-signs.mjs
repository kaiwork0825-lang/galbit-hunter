import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,WET,tint} from './blocks.mjs';
import {earth,bed,impression} from './earth-signs.mjs';
import {denAngle} from './den-sites.mjs';
import {sin,cos,abs,max,min,smooth,tau} from './land.mjs';

// Field sites carry the large silhouette. These finer marks can only be
// read on the current leg. A low track leads out in the reported bearing.
function threshold(p){
 const {b,site,ticket,kind,x,z,r,soil,snow,yaw,at,box,mud}=p;
 const facing=denAngle(ticket.sites,site),reeds=kind==='croc',grass=Dens.label(kind)===Dens.label('deer');
 const inside=(u,v)=>[x+u*cos(facing)+v*sin(facing),z+v*cos(facing)-u*sin(facing)];
 const size=kind==='bear'?.427:kind==='tiger'||reeds?.371:kind==='moose'?.364:kind==='wolf'?.314:.264;
 for(let i=0;i<3;i++){
   const turn=i===2;
   const [u,v]=turn?at(.086,grass||reeds?1.392:1.203):inside(i?.127:-.135,(reeds||grass?1.063:.304)+.375*i);
   if(bed(u,v)<0)continue;
   const h=size*(i?.847:1);
   for(let l=0;l<12;l++){
     const d=h*(.18+.177*r()),a=2.4*l;
     earth(b,u+d*cos(a),v+d*sin(a),h*.358,h*.438,tint(mud,.91+r()*.341),.007+.00034*l)
   }
   impression(b,u,v,turn?yaw:-facing+.046*i,kind,h,soil)
 }
 const fish=kind==='raccoon',scar=Fauna.species[kind]?.predator;
 for(let i=0;i<25;i++){
   const [u,v]=inside((i%2?1:-1)*(.288+r()*.493),r()*.771+.214+(reeds||grass?.383:0));
   if(bed(u,v)<0)continue;
   b.local(u,bed(u,v),v,facing+r()*.793);
   const C=snow?0x94a5b6:mud;
   box(0,-.027,0,.061,.041+r()*.014,.083,tint(C,.791+r()*.319));
   if((fish||reeds)&&i%3===1){
     box(-.008,.027,-.009,.043,.01,.038,i%3?0x86abac:0xe6ebce,WET);
     box(.012,.034,-.012,.024,.011,.031,0xc3d4b4,WET)
   }else if(!scar&&!fish){
     box(-.013,.021,.022,.023,.019,.146,grass?0xedcc69:i%3?0xd1a254:0xe4ddad)
   }
 }
 if(scar&&!reeds){
   const [u,v]=inside(.577,.624);
   if(bed(u,v)>=0){
     b.local(u,bed(u,v),v,facing-.419);
     fragment(box,.716)
   }
 }
 b.reset();
 let wake=-100;
 return (art,c,s,reading)=>{
   if(!reading||s.time-wake<3.661||art.site.found)return;
   wake=s.time;
   MarshAudio.grove(reeds||grass?'reedBrush':fish?'bough':scar?'settle':'soilScrape',x,z,.67)
 }
}
function fragment(box,m){
 const bit=(u,h,v,w,t,d,c)=>box(u*m,h*m,v*m,w*m,t*m,d*m,c);
 bit(0,.041,0,.608,.074,.089,0xb09973);
 bit(.012,.084,0,.567,.049,.071,0xe2d1a4);
 for(const i of [-1,1]){
   bit(i*.289,-.001,0,.134,.124,.149,0xc3aa81);
   bit(i*.297,.059,.033,.147,.117,.096,0xeee0bd);
   bit(i*.296,.071,-.061,.111,.073,.086,0xddc393)
 }
}

// Fresh cuts follow the real vector to the next clue. Thin streaks are
// split at the voxel boundaries, so they never span a step or a creek.
function dragged(p){
 const {b,r,at,ground,anchor,box,mud,snow,soil,kind,yaw}=p;
 const wet=kind==='croc',boar=kind==='boar',wide=kind==='tiger'||kind==='bear';
 const cut=snow?0x829aae:wet?0x463222:0x573521;
 for(let j=0;j<71;j++){
   const along=-.851+j*.0306,a=.084*sin(j*.125)+.021*sin(j*.328);
   const d=(.168+.064*r())*(1-.68*smooth(45,71,j));
   const [u,v]=at(a,along);
   earth(b,u,v,d*2,.131,tint(mud,.79+.269*r()),.004+j*.000054);
   for(let l=0;l<(boar?3:2);l++){
     if(r()<.156)continue;
     const [x,z]=at(a+(l*.141-.096),along);
     earth(b,x,z,.049,.071,tint(cut,.981+.254*r()),.011+j*.000067)
   }
   const side=a+(j%2?1:-1)*(d+.029*r());
   if(ground(side,along)<0)continue;
   anchor(side,along,r()*.653-.358);
   const h=.016+r()*.067;
   box(0,-.077,0,.036+.066*r(),h+.077,.091,tint(mud,.96+.331*r()));
   if(j%6===1)box(.015,h-.004,0,.021,.016,.14,snow?0x8b754f:j%2?0x948138:0xd6a357);
   b.reset()
 }
 for(const [i,[a,l]] of [[-.335,-.432],[.446,.311],[-.246,.897]].entries()){
   const [u,v]=at(a,l);
   if(bed(u,v)<0)continue;
   impression(b,u,v,yaw+(i===1?-.187:.086),kind,(wide?.43:.337)*(i===0?.86:1),soil)
 }
}
function fishRemains(p){
 const {box,anchor,b,r,ground}=p;
 // One opal-green caudal fin and the ribs of the fish. Fragments
 // of silver skin are swept up in the mud on both sides of the trail.
 anchor(0,0,1.083);
 for(let j=0;j<17;j++){
   const z=.329-j*.041;
   box(.023*sin(j*.253),.038,z,.049,.044,.057,0xd3c593);
   box(.023*sin(j*.253),.075,z,.034,.032,.04,0xffe7b5);
   if(j===0||j%2)continue;
   for(const s of [-1,1]){
     const w=.024+.119*sin(j*.183);
     box(s*w*.53,.051,z+.031,w,.027,.029,0xf3e0b4);
     box(s*w,.047,z+.051,.027,.032,.053,0xc8c49c)
   }
 }
 for(let j=0;j<5;j++){
   const w=.023+.015*j;
   for(const s of [-1,1])box(s*w,.041,.35+.028*j,.053,.049-.003*j,.047,j>3?0x326266:0x689087,WET)
 }
 box(0,.039,-.367,.144,.088,.146,0x668783,WET);
 box(.014,.099,-.342,.108,.041,.121,0x9fc6b6,WET);
 box(-.032,.131,-.382,.047,.027,.049,0x1f3138);
 box(-.026,.156,-.368,.013,.008,.016,0xe5f2d6);
 for(let j=0;j<49;j++){
   const a=(r()-.5)*1.114,v=(r()-.5)*1.729;
   if(ground(a,v)<0)continue;
   anchor(a,v,r()*tau);
   box(0,.012,0,.043,.029,.057,j%2?0x527c78:0x758580,WET);
   box(.005,.035,0,.037,.015,.039,j%3?0xa8c7be:0xe6e2c2,WET)
 }
 b.reset()
}
function roots(p){
 const {b,r,ground,anchor,box}=p;
 for(let i=0;i<6;i++){
   const s=i%2?1:-1,f=.4*r();
   for(let j=0;j<8;j++){
     const a=s*(.147+j*.041),l=(f-.091)*s+.051*sin(j*.773+i);
     if(ground(a,l)<0)continue;
     anchor(a,l,i*.377);
     const h=.041+.087*sin(j*.401);
     box(0,-.022,0,.13,h+.014,.107,j%3?0x69381d:0x834925);
     box(-.024,h-.024,.014,.067,.054,.063,j>5?0x7a5029:0xcc8536);
     if(j===0)box(.022,h+.016,.014,.076,.016,.063,0xfbd679)
   }
 }
 // Cracked banded shells among the uprooted corms.
 for(let j=0;j<9;j++){
   const a=(r()-.5)*.787,l=(r()-.594)*1.358;
   if(ground(a,l)<0)continue;
   anchor(a,l,r()*tau);
   box(0,.014,0,.127,.077,.106,0x72391c);
   box(.01,.069,0,.103,.043,.097,0xd8a652);
   box(.013,.104,0,.073,.037,.069,0x994726);
   box(.008,.14,0,.053,.02,.041,0xf5cb88);
   box(-.055,.047,.018,.034,.041,.058,0x423730)
 }
 b.reset()
}
function comb(p){
 const {anchor,box,b,r,ground}=p;
 anchor(-.041,.051,-.741);
 box(0,-.076,0,.84,.145,.483,0x623620);
 for(let j=0;j<7;j++){
   box(0,.055,j*.064-.2,.79+.141*r(),.033,.064,j%2?0x9a582c:0xb5783c)
 }
 for(let j=0;j<55;j++){
   if(j===8||j===51||j%11===1||r()<.105)continue;
   const i=j%11;
   const a=.069*(i-5),d=.078*(Math.floor(j/11)-2)+(i%2)*.031,h=.124+.029*r();
   box(a,.09,d,.078,h-.041,.078,0xb86722);
   box(a,h+.035,d,.071,.051,.073,0xfaa828);
   box(a,h+.086,d,.051,.009,.053,j%2===1?0x753410:0xffdc40,WET)
 }
 for(let i=0;i<27;i++){
   const a=(r()-.5)*1.32,l=(r()-.5)*1.36;
   if(ground(a,l)<0)continue;
   anchor(a,l,r()*tau);
   box(0,-.016,0,.077,.078,.091,0xd78025);
   box(0,.057,0,.073,.018,.065,0xf7bc51);
   box(0,.072,0,.043,.013,.044,0x973d14)
 }
 b.reset()
}

// The coat colour belongs to the prey. A tuft lifts on the sheltered
// side of the track when the player kneels to read it.
function looseCoat(p,bear){
 const {b,x,z,r,kind,snow,box,at,ground,anchor}=p;
 const winter=kind==='leopard'||snow;
 const tuft=winter?[0x85818b,0xbdbbbe,0xf2e7cc]:
   kind==='tiger'?[0x493120,0x886044,0xc29b62]:[0x815332,0xbd995e,0xe5c68b];
 if(!bear){
   anchor(0,0,kind==='wolf'?1.265:-.887);
   fragment(box,kind==='tiger'?1.183:.932);
   anchor(-.086,-.246,-.666);
   fragment(box,.571)
 }else for(let j=0;j<44;j++){
   const a=(r()-.5)*.853,l=(r()-.5)*.791;
   if(ground(a,l)<0)continue;
   anchor(a,l,r()*tau);
   box(0,.017,0,.057,.073,.062,j%3?0x7c251c:0xb6371a);
   box(.004,.071,-.007,.029,.032,.031,0xe5612e);
   box(-.043,.049,-.015,.049,.017,.079,j%2?0x72562c:0x56582b)
 }
 b.reset();
 const tufts=[];
 for(let i=0;i<6;i++){
   const a=(i%2?1:-1)*(.206+.231*r()),l=.231*i-.68;
   if(ground(a,l)<0)continue;
   const [u,v]=at(a,l),node=group(b.node,'풀에 걸린 털');
   node.position.set(u,bed(u,v)+.031,v);
   const brush=new Blocks(node,b.material,'움직이는 털끝',0);
   for(let j=0;j<19;j++){
     const dy=.023+.047*r(),len=.077+.154*r(),side=(r()-.5)*.132;
     brush.brick(side,dy*.333,-len*.231,.025,dy,len*.572,tuft[j%2],WOOD,true);
     brush.blade(side,dy,-len*.39,.026,dy,.27,.012,-len*.668,tuft[j%3],0,WOOD,.17)
   }
   brush.flush();
   tufts.push({node,angle:-p.yaw+(r()-.5)*1.23,phase:i*1.735})
 }
 return (s,c,wake)=>{
   for(const {node,angle,phase} of tufts){
     const bend=(.043+.066*c.weather.wind)*sin(phase+s.time*3.2);
     node.rotation.set(.074+bend+.214*wake,angle+bend*.431+.24*wake,0,'YXZ')
   }
 }
}
function swarm(p){
 const {b,r,x,z}=p,bees=[];
 for(let i=0;i<3;i++){
   const node=group(b.node,'벌집으로 돌아온 꿀벌');
   const m=new Blocks(node,b.material,'꿀벌',0);
   m.brick(0,-.017,0,.043,.04,.071,0xeaa82b,WOOD,true);
   for(const j of [-1,1]){
     m.brick(0,-.016,j*.019,.043,.043,.018,0x352522,WOOD,true);
     m.brick(j*.022,.014,0,.033,.012,.051,0xe7ede0,WOOD,true)
   }
   m.flush();bees.push({node,phase:r()*tau,f:1.923+r()*.532})
 }
 return (s,c,wake)=>{
   const t=s.time;
   for(const {node,phase,f} of bees){
     const a=t*f+phase,dist=.32+.137*cos(a*2.582)+wake*.57;
     const u=x+cos(a)*dist,v=z+sin(a)*dist,h=.358+.114*sin(a*1.88)+.25*wake;
     node.position.set(u,max(bed(u,v)+.148,bed(x,z)+h),v);
     node.rotation.set(.317*sin(2*a),-a,.224*sin(3.71*t),'YXZ')
   }
 }
}
function remains(p){
 const {x,z,kind,ticket}=p;
 const honey=Contracts.find(ticket.id).key===26;
 dragged(p);
 let stir,cue;
 if(kind==='croc'){fishRemains(p);cue='wetPad'}
 else if(kind==='boar'){roots(p);cue='soilScrape'}
 else if(honey){comb(p);stir=swarm(p);cue='bee'}
 else{stir=looseCoat(p,kind==='bear');cue='sift'}
 let start=-10;
 return (art,c,s,reading,d)=>{
   const t=s.time;
   if(reading&&t-start>2.754){
     start=t;
     MarshAudio.grove(cue,x,z,cue==='bee'?1.224:.759)
   }
   if(stir&&d<10.56){
     const age=t-start;
     stir(s,c,smooth(.06,.48,age)*smooth(1.814,.584,age))
   }
 }
}

export const shelterArtists={bed:threshold,kill:remains};
