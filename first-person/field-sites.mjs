import {watchPost} from './guide-flag.mjs';
import {firstPaw} from './first-paw.mjs';
import {abandoned} from './marsh-ruin.mjs';
import {boundaryTree} from './fen-tree.mjs';
import {foodCache} from './fen-cache.mjs';
import {drinkingPool} from './fen-water.mjs';
import {feedingGround} from './fen-food.mjs';
import {fenSigns} from './fen-signs.mjs';
import {tigerDen} from './fen-lair.mjs';
import {crossingPrint} from './maple-echo.mjs';
import {charcoalKiln} from './maple-kiln.mjs';
import {windPost} from './maple-post.mjs';
import {snowTrack,lodgeSmoke,winterView} from './snow-path.mjs';
import {reedHide} from './reed-hide.mjs';
import {splashStones} from './splash-stones.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,GRASS} from './blocks.mjs';
import {height,lodgeSeat,deck,bridgeY,obstacle,atan2,cos,sin,abs,max,rng,reserveSite} from './land.mjs';
import {packTrail,scratchedPine} from './pine-signs.mjs';
import {riverSigns} from './river-signs.mjs';
import {stag,poseStag} from './stag.mjs';
import {beast,poseBeast} from './reserve-fauna.mjs';

const ground=(x,z)=>deck(x,z)?bridgeY:max(.018,height(x,z));
const oak=0x915330,bark=0x653921,iron=0x403136,ash=0xc9904f,linen=0xefd08a;
const moon=['lair','prey','drink','cache','scrape'];
const stops=Storyline.chapters.flatMap(({steps},zone)=>
 steps.filter(step=>step.at).map(step=>({step,zone})));

// Only load a known clue or a landmark explicitly mentioned on its page.
// Looking into a new region must never choose the snow cabin ahead of time.
export function fieldSites(view,s,kit){
 const live=new Map();
 let frame=0;
 function place(p,art,name,kind,remote=false){
   const d2=remote?0:(s.hero.x-p.x)**2+(s.hero.y-p.y)**2;
   if(d2>(104*8)**2||!Districts.allowed(s,p.x,p.y))return;
   const key=art+'/'+(kind||'')+'/'+p.x+'/'+p.y;
   let site=live.get(key);
   if(!site){
     if(d2>(87*8)**2)return;
     if(art==='bed'||art==='herb')reserveSite(p,art==='herb'?1.3:2.6);
     const node=group(view.scene,name),b=new Blocks(node,view.material,name,0),bodies=[];
     const block=body=>{obstacle.push(body);bodies.push(body)};
     const update=build(b,p,art,kind,kit,block,view.touchWater);
     b.flush();
     live.set(key,site={node,bodies,update})
   }
   site.frame=frame;
   site.update?.(s,view.uniforms.clock.value)
 }
 function populate(){
   const t=s.tale,q=t.q;
   for(const {step,zone} of stops){
     const flag=step.id==='watch'&&t.current?.id==='water';
     const roof=step.id==='cabin'&&t.modal?.node?.id==='drift'&&t.modal.at===1;
     if(roof){
       const p=t.mark(step,zone),plan=t.modal.closeView;
       if(plan&&!plan[1])plan[1]=winterView(p);
       place(p,step.art,step.name,undefined,true);continue
     }
     if(zone>q.chapter||!(q.read.includes(step.id)||t.guided&&(step===t.current||flag)))continue;
     place(t.mark(step,zone),step.art||step.id,step.name,step.art==='blind'?step.film:step.art==='flag'?step.id:undefined)
   }
   if(t.modal?.node?.id==='echo'&&q.overlap&&q.shadow){
     const a=q.overlap,stride=q.boots.find(b=>b.x===a.x&&b.y===a.y&&b.over);
     if(stride)place({...a,stride,behind:q.shadow},'overprint',t.current.name)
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

function build(b,p,art,kind,{lodge,canvas,hearth,lantern},block,touchWater){
 const x=p.x/8,z=p.y/8,y=ground(x,z),r=rng(Math.round(p.x*81+p.y*119));
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 const at=(u=0,v=0,a=0)=>b.local(x+u,ground(x+u,z+v),z+v,a);
 const post=(dx,dz,w,h,top)=>block({x:x+dx,z:z+dz,w,h,top:y+top,floor:y-.38});
 at();
 switch(art){
 case 'first':return firstPaw(b,x,z,r);
 case 'ruin':
   canvas(b,x-1.39,z-1.82,3,true);
   hearth(b,x+2,z-.32,ground(x+2,z-.32),true);
   post(-1.39,-1.82,1.58,1.33,1.879);
   post(1.657,-1.484,.23,.23,.599);
   return abandoned(b,x,z,r,post);
 case 'cabin': {
   // The original trigger remains at the foot of the steps.
   const decor=lodgeSmoke(b,p,r),seat=lodgeSeat(p);
   porchSteps(b,p,r);
   lodge(b,x,seat.y,z-3.87,3,block,true,null,seat);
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
   return decor
 }
 case 'overprint':return crossingPrint(b,p,r);
 case 'kiln':return charcoalKiln(b,x,z,r,post);
 case 'flag':return kind==='watch'?watchPost(b,x,y,z,post):windPost(b,x,y,z,post);
 case 'blind':return reedHide(b,p,kind,r,block);
 case 'lair':return tigerDen(fenSigns(b,x,z,r,post));
 case 'wolfden': case 'bed': {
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
   const small=['fox','badger','raccoon','lynx'].includes(kind);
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
     rock(s*w,h+.186,.988,1.216,.318,.153,0x9a8066);
     if(snow)rock(s*w,h+.548,.374,1.334,.161,1.287,0xe6ebda)
   }
   for(let j=-1;j<=1;j++){
     rock(.711*j,1.41,0,1.131,.876-.179*abs(j),1.922,0x8b7862);
     rock(.711*j,2.266-.18*abs(j),0,.988,.191,1.643,snow?0xe9edde:0x7c803f)
   }
   {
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
     box(0,-.061,0,.144+r()*.222,.091+r()*.093,.119,i%2?0x957849:0x75583d)
   }
   if(art==='wolfden'){
     fallen(b.node,x-1.116,z+.75,true);
     return scratchedPine(b,x,z,r,post)
   }
   if(Fauna.species[kind]?.predator){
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
 case 'prey':{
   fallen(b.node,x+.421,z-1.137,false);
   return feedingGround(fenSigns(b,x,z,r,post))
 }
 case 'burr': {
   const update=riverSigns(b,x,z,r,art);
   const root=b.node.userData.trunk;
   post(root.x-x,root.z-z,.176,.18,2.118);
   return update
 }
 case 'scrape':return boundaryTree(fenSigns(b,x,z,r,post));
 case 'water':return splashStones(b,x,z,r);
 case 'cache':return foodCache(fenSigns(b,x,z,r,post));
 case 'herb': {
   for(let i=0;i<17;i++){
     at((r()-.5)*.981,(r()-.5)*.811,r()*6);
     const h=.16+r()*.456;
     box(0,-.061,0,.041,h+.071,.043,0x5d7232,GRASS,.03);
     box(.072,h*.672,0,.184,.091,.062,0x8d9f43,GRASS,.051);
     box(0,h,0,.116,.176,.111,kind==='pheasant'?0xe9ad39:0xc0bd62,GRASS,.063)
   }
   break
 }
 case 'pack':return packTrail(b,x,z,r);
 case 'drift':return snowTrack(b,x,z,r);
 case 'drink':return drinkingPool(fenSigns(b,x,z,r,post),touchWater);
 }
}

// The line of the stairs is the same eased support used by the eye.
// Each riser overlaps the snow bank so a cut through the slope is solid.
function porchSteps(b,p,r){
 const {x,y,z,flight:f}=lodgeSeat(p);
 if(!f)return;
 b.local(x,y,z);
 const board=(x,y,z,w,h,d,c)=>b.brick(x,y,z,w,h,d,c,WOOD,true);
 for(let j=0;j<f.n;j++){
   const at=(j+.5)*f.step,h=.21-(j+1)*f.rise;
   const oak=j%3?0x995631:0x87432a;
   board(0,h-.449,at,2.029,.385,f.step+.021,0x56332a);
   board(0,h-.087,at,2.104,.087,f.step+.023,oak);
   board(0,h-.071,at+f.step*.5,2.102,.033,.047,0xca8446);
   for(let i=0;i<7;i++)board(r()-.5,h-.002,at+(r()-.5)*f.step*.77,.051+.241*r(),.006,.017,i%2?0x783d21:0xb47042);
   for(const d of [-1,1]){
     const cap=.064+.11*r();
     board(d*.751,h-.004,at,.038,.011,.038,0x3a2a28);
     board(d*.977,h-.006,at,.224,cap,f.step+.017,0xe4ece5);
     board(d*.812,h-.004,at,.104,.044+r()*.039,f.step*.73,0xc1d1d7);
     if(j===f.n-1||j%5===1&&j<f.n-3){
       board(d*.975,h-.436,at,.181,1.091,.176,0x5e3926);
       board(d*.975,h+.565,at,.201,.072,.204,0x392b29);
       board(d*.975,h+.637,at,.231,.042,.232,0xbc8346);
       board(d*.975,h+.675,at,.242,.081,.246,0xf2f4ec)
     }
   }
 }
 b.reset()
}
