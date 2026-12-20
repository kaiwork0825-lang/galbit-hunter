import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,GRASS} from './blocks.mjs';
import {height,deck,bridgeY,obstacle,atan2,cos,sin,abs,max,rng,reserveSite} from './land.mjs';
import {packTrail,scratchedPine} from './pine-signs.mjs';
import {riverSigns} from './river-signs.mjs';
import {stag,poseStag} from './stag.mjs';
import {beast,poseBeast} from './reserve-fauna.mjs';

const ground=(x,z)=>deck(x,z)?bridgeY:max(.018,height(x,z));
const oak=0x915330,bark=0x653921,iron=0x403136,ash=0xc9904f,linen=0xefd08a;
const moon=['lair','prey','drink','cache','scrape'];
const stops=Storyline.chapters.flatMap(({steps},zone)=>
 steps.filter(step=>step.at).map(step=>({step,zone})));

// Resolve t.mark only for the current clue or pages already in the journal.
// Looking into a new region must never choose the snow cabin before its chapter.
export function fieldSites(view,s,kit){
 const live=new Map();
 let frame=0;
 function place(p,art,name,kind){
   const d2=(s.hero.x-p.x)**2+(s.hero.y-p.y)**2;
   if(d2>(104*8)**2||!Districts.allowed(s,p.x,p.y))return;
   const key=art+'/'+(kind||'')+'/'+p.x+'/'+p.y;
   let site=live.get(key);
   if(!site){
     if(d2>(87*8)**2)return;
     if(art==='bed'||art==='herb')reserveSite(p,art==='herb'?1.3:2.6);
     const node=group(view.scene,name),b=new Blocks(node,view.material,name,0),bodies=[];
     const block=body=>{obstacle.push(body);bodies.push(body)};
     const update=build(b,p,art,kind,kit,block);
     b.flush();
     live.set(key,site={node,bodies,update})
   }
   site.frame=frame;
   site.update?.(s,view.uniforms.clock.value)
 }
 function populate(){
   const t=s.tale,q=t.q;
   for(const {step,zone} of stops){
     if(zone>q.chapter||!(q.read.includes(step.id)||t.guided&&step===t.current))continue;
     place(t.mark(step,zone),step.art||step.id,step.name)
   }
   if(t.guided&&q.chapter===7&&!q.closed&&['lair','hunt'].includes(t.current.id)){
     for(const a of t.cat.sites())place(a,moon[a.id],a.name)
   }
   for(const a of s.marks)if(a.lair)place(a.lair,'bed',a.lair.name,a.kind);
   for(const p of s.frontier.dens)place(p,'bed',p.name,p.kind);
   for(const ticket of Requests.tickets(s)){
     const job=Requests.job(s,ticket);
     for(const p of ticket.sites){
       if(p.type==='bed')place(p,'bed',p.sign,job.kind);
       if(!p.found&&job.type==='plant'&&p.type==='feed')place(p,'herb',p.sign,job.kind)
     }
   }
 }
 return ()=>{
   frame++;
   if(!s.tutorial)populate();
   for(const [key,site] of live){
     if(site.frame===frame)continue;
     for(const b of site.bodies){
       const i=obstacle.indexOf(b);
       if(i>=0)obstacle.splice(i,1)
     }
     view.scene.remove(site.node);
     kit.destroy(site.node);
     live.delete(key)
   }
 }
}

function fallen(node,x,z,wolf){
 const rig=wolf?beast('wolf'):stag('deer'),k=wolf?.031:.032,h=wolf?21:29,r=wolf?7:9;
 const yaw=wolf?-1.017:1.203;
 rig.scale.setScalar(k);
 rig.traverse(o=>{if(o.name.startsWith('Antler'))o.visible=false});
 const pose=wolf?poseBeast(rig):poseStag(rig);
 pose(0,0,.54,0,0,0,0,1,0,0,0,0);
 rig.rotation.set(.061,yaw,1.56,'YXZ');
 rig.position.set(x+k*h*.82*cos(yaw),ground(x,z)+k*r*.94,z-k*h*.82*sin(yaw));
 node.add(rig);return rig
}

function build(b,p,art,kind,{lodge,evidence,lantern},block){
 const x=p.x/8,z=p.y/8,y=ground(x,z),r=rng(Math.round(p.x*81+p.y*119));
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 const at=(u=0,v=0,a=0)=>b.local(x+u,ground(x+u,z+v),z+v,a);
 const post=(dx,dz,w,h,top)=>block({x:x+dx,z:z+dz,w,h,top:y+top,floor:y-.38});
 at();
 switch(art){
 case 'ruin': case 'first':
   evidence(b,p,art==='ruin');
   break;
 case 'cabin':
   // The original trigger remains at the foot of the steps.
   lodge(b,x,ground(x,z-3.87),z-3.87,3,block,true);
   at(1.72,-.79);
   box(0,-.191,0,1.03,.774,.572,bark);
   box(0,.57,0,1.113,.14,.625,ash);
   for(const s of [-1,1]){
     box(.218*s,.718,0,.199,.238,.199,s<0?0x837e72:0x9baca7);
     box(.218*s,.926,0,.221,.038,.215,linen);
     box(.218*s,.958,0,.159,.013,.164,iron);
     box(.353*s,.765,0,.103,.124,.065,0xb6b09f)
   }
   lantern(b,-.61,.721,0);
   break;
 case 'flag': {
   post(0,0,.138,.138,4);
   box(0,-.45,0,.268,4.471,.268,bark);
   for(const h of [.61,2.91,3.878])box(0,h,0,.301,.117,.301,ash);
   box(0,4.012,0,.221,.24,.224,linen);
   const flag=group(b.node,'바람을 읽는 붉은 천',x,y+3.811,z);
   const cloth=new Blocks(flag,b.material,flag.name,0);
   for(let j=0;j<18;j++){
     const h=.751-max(0,j-11)*.092,u=.171+j*.117,v=sin(.698*j)*.083,fall=.014*j;
     cloth.brick(u,-h-fall,v,.13,h,.082,j%4?0xbb341c:0xa22f22,WOOD,true,.012*j);
     cloth.brick(u,-.1-fall,v,.13,.106,.094,0xf77937,WOOD,true,.012*j)
   }
   cloth.flush();
   return s=>{
     const w=Moontrail.wind(s);
     flag.rotation.y=atan2(-w.y,w.x);
     flag.rotation.z=-.26*(1-w.strength)+sin(s.now*3.6)*.044
   }
 }
 case 'blind':
   // The hunter can stand in the gap behind the reed screen and look through it.
   at(0,-1.21);
   post(0,-1.21,2.283,.127,3.12);
   for(let j=-12;j<=12;j++){
     const a=.186*j,h=2.726+r()*.287,c=j%3?0x9a813b:0xb39149;
     box(a,-.612,0,.181,1.913,.169,c);
     box(a,2.018,0,.182,h-2.01,.154,c);
     if(abs(j)>7)box(a,1.285,0,.183,.783,.171,c);
     box(a,h-.068,0,.217,.283,.566,j%2?0xb9a045:0xdaba59,GRASS,.061)
   }
   for(const h of [.203,1.178,2.017,2.683])box(0,h,0,4.93,.139,.237,oak);
   for(const s of [-1,1]){
     box(s*2.224,-.372,0,.195,3.4,.276,bark);
     for(let j=0;j<7;j++)box(2.221*s,-.382,.202+j*.166,.142,2.83-j*.14,.169,ash);
     post(2.22*s,-.512,.097,.532,2)
   }
   break;
 case 'wolfden': case 'lair': case 'bed': case 'kiln': {
   const nest=kind==='croc';
   if(art==='bed'&&(nest||Dens.label(kind)===Dens.label('deer'))){
     // The source distinguishes a grass bed from a den even on a legend hunt.
     for(let i=0;i<(nest?71:43);i++){
       const a=r()*6.283,d=.88+r()*(nest?.81:.48);
       at(d*cos(a),d*.701*sin(a),-a);
       box(0,-.14,0,.137,.19+r()*(nest?.239:.082),.457,i%3?0x967748:0xc7a453);
       if(i%3===1){
         const h=(nest?.87:.35)+r()*.37;
         box(.231,-.127,0,.046,h+.135,.061,0x8e913d,GRASS,.05);
         if(nest)box(.231,h,0,.088,.266,.099,0x754032,GRASS,.05)
       }
     }
     if(nest)for(let i=0;i<3;i++){
       at(.31*cos(i*2.4),.223*sin(i*2.4));
       box(0,-.034,0,.173,.223,.192,0xe8d998)
     }
     break
   }
   const small=['fox','badger','raccoon','lynx'].includes(kind),kiln=art==='kiln';
   const scale=small?.55:kind==='wolf'||art==='wolfden'?.78:1;
   const snow=Districts.index(p.x,p.y)===5;
   const dz=-1.49*scale;
   at(0,dz);
   const rock=(u,v,w,a,h,d,c)=>box(u*scale,v*scale,w*scale,a*scale,h*scale,d*scale,c);
   rock(0,-.511,-.42,3.711,2.215,1.68,0x44332d);
   rock(0,-.265,.326,1.54,1.753,.558,0x261f21);
   for(const s of [-1,1])for(let j=0;j<5;j++){
     const w=1.352-j*j*.041,h=j*.418;
     rock(s*w,h-.384,.344,1.31,.936,1.223,r()>.5?0x715849:0x877465);
     rock(s*w,h+.186,.988,1.216,.318,.153,kiln?0x534037:0x9a8066);
     if(snow)rock(s*w,h+.548,.374,1.334,.161,1.287,0xe6ebda)
   }
   for(let j=-1;j<=1;j++){
     rock(.711*j,1.41,0,1.131,.876-.179*abs(j),1.922,kiln?0x695247:0x8b7862);
     rock(.711*j,2.266-.18*abs(j),0,.988,.191,1.643,snow?0xe9edde:kiln?0x443835:0x7c803f)
   }
   if(kiln){
     rock(0,2.134,-.248,.713,.762,.778,0x604538);
     rock(0,2.879,-.248,.872,.129,.914,0x362829)
   }else{
     for(const s of [-1,1]){
       rock(s*1.981,-.316,.21,.812,1.58,1.262,0x71584b);
       rock(s*2.244,-.29,.146,1.047,.888,.971,0x877064);
       rock(s*1.969,1.225,.198,.804,.153,1.264,snow?0xe6ebda:0x7a803c)
     }
     for(let i=0;i<28;i++){
       const u=(r()-.5)*2.32;
       rock(u,2.37-.18*(abs(u)>.36),r()*1.54-.72,.135+r()*.36,.109+r()*.217,.25,
         snow?0xf1f5e8:i%3?0x626638:0x8e8d43)
     }
   }
   post(0,dz,1.911*scale,.812*scale,2.393*scale);
   for(let i=0;i<21;i++){
     at((r()-.5)*3.398*scale,(r()-.51)*1.112*scale);
     box(0,-.061,0,.144+r()*.222,.091+r()*.093,.119,kiln?(i%2?0x212024:0x443634):i%2?0x957849:0x75583d)
   }
   if(art==='wolfden'){
     fallen(b.node,x-1.116,z+.75,true);
     return scratchedPine(b,x,z,r,post)
   }
   if(Fauna.species[kind]?.predator||art==='lair'){
     at(.84,.562,-.487);
     box(0,.043,0,.57,.081,.115,0xd3c4a2);
     for(const s of [-1,1])box(.271*s,.016,0,.123,.166,.186,0xe5d5a9)
   }
   break
 }
 case 'bank':
   return riverSigns(b,x,z,r,art,fallen(b.node,x,z,false));
 case 'reedbed':
   return riverSigns(b,x,z,r,art);
 case 'prey':
   fallen(b.node,x,z,false);
   for(let j=0;j<14;j++){
     at(-1.838+j*.137,.239*sin(j*.5));
     box(0,-.025,0,.183,.069,.17+r()*.222,j>8?0x794033:0x735335)
   }
   break;
 case 'burr': {
   const update=riverSigns(b,x,z,r,art);
   const root=b.node.userData.trunk;
   post(root.x-x,root.z-z,.176,.18,2.118);
   return update
 }
 case 'scrape':
   at(0,-.35);
   post(0,-.35,.321,.279,3.1);
   for(let i=0;i<21;i++){
     const u=.189*sin(i*.239);
     box(u,-.443+i*.177,0,.714,.199,.558,i%2?bark:0x734327);
     if(i>=14)continue;
     for(const s of [-1,1]){
       box(u+s*.124*i,.211+.157*i,0,.205,.221,.146,bark);
       if(i%4===2)box(u+s*.124*i,.413+.157*i,0,.097,.239,.109,0x8f5b38)
     }
   }
   for(const s of [-1,1])for(let j=-1;j<=1;j++)for(let i=0;i<7;i++){
     box(-.105+j*.183+.046*i+.188*sin((11+i/2)*.239),1.57+i*.105,s*.291,.075,.171,.049,linen)
   }
   break;
 case 'water':
   for(let i=0;i<10;i++){
     at((r()-.5)*3.03,(r()-.5)*1.844,r()*6);
     const w=.417+r()*.326,h=.121+r()*.198;
     box(0,-.181,0,w,h+.173,w,0x54473d);
     box(0,h-.027,0,w*.833,.117,w*.835,0x748078);
     for(let j=0;j<5;j++)box(.091*j-.184,h+.099+j*.024,0,.111,.063,j===0||j===4?.061:.18,j===4?0x334647:0xf7ecd1)
   }
   break;
 case 'herb': case 'cache': {
   const herb=art==='herb';
   for(let i=0;i<(herb?17:34);i++){
     at((r()-.5)*(herb?.981:3.2),(r()-.5)*(herb?.811:1.317),r()*6);
     if(art==='cache'){
       box(0,-.16,0,.38,.268+r()*.104,.216,i%2?0xa26c39:0x69412c);
       box(0,.17,0,.24,.043,.078,i%2?ash:oak)
     }else{
       const h=.16+r()*.456;
       box(0,-.061,0,.041,h+.071,.043,0x5d7232,GRASS,.03);
       box(.072,h*.672,0,.184,.091,.062,0x8d9f43,GRASS,.051);
       box(0,h,0,.116,.176,.111,kind==='pheasant'?0xe9ad39:0xc0bd62,GRASS,.063)
     }
   }
   break
 }
 case 'pack':return packTrail(b,x,z,r);
 case 'drift': case 'drink':
   for(let i=0;i<5;i++){
     at((i-2)*.689,.378*sin(i*4.773),-.348);
     const c=art==='drift'?0x627082:0x633a25;
     box(0,.021,0,.291,.045,.351,c);
     const n=i%2?4:3;
     for(let j=0;j<n;j++)box(.212+.027*sin(j),.021,(j-(n-1)*.5)*.129,.144,.053,.102,c)
   }
   break
 }
}
