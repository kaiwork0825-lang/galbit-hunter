import {speaking} from './village-talk.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {villager,guide} from './resident-poses.mjs';
import {Blocks,choose,palette,tint,WOOD,LAMP,BARK} from './blocks.mjs';
import {round,rng,height,floorY,obstacle,atan2,hypot,jeep} from './land.mjs';
import {sites,dyes,lantern} from './sites.mjs';
import {workshop} from './hamlets.mjs';
import {trader} from './trader.mjs';

// Each lodge keeps the field book's identities and its own working clothes.
function actors(view,s){
 const cast=Villagers.folks.map(a=>{
   const x=a.x/8,z=a.y/8,y=floorY(x,z);
   view.shadow(x,z,.47,.34,.8);
   view.shadow(x+.13,z+.47,.34,.72,.48,-.27);
   const body={x,z,r:.33,floor:y,top:y+2.04};
   obstacle.push(body);
   return {a,body}
 });
 let friend;
 return dt=>{
   const {hero,now}=s;
   for(const person of cast){
     const {a,body}=person;
     const dx=hero.x-a.x,dz=hero.y-a.y,d=hypot(dx,dz);
     const visible=!s.tutorial&&Districts.open(s,a.zone)&&d<550;
     body.x=visible?a.x/8:-1e4;
     if(!visible){if(person.rig)person.rig.visible=false;continue}
     // Only instantiate the articulated figures when their station comes into view.
     if(!person.rig){
       Object.assign(person,villager(a,s,view.material));
       person.rig.position.set(body.x,body.floor,body.z);
       if(a.zone===5)person.lips=person.rig.getObjectByName('Mouth');
       view.scene.add(person.rig)
     }
     person.rig.visible=true;
     const talking=s.book?.contact===a||s.tale.modal?.person===a&&!s.tale.modal.asking;
     const face=s.storyFacing;
     person.animate(now,dt,face?.person===a?-face.yaw:atan2(dx,dz),d,talking,talking?speaking(s,a):null,s.weather.wind);
     if(person.lips&&d<81)view.whisper?.(person.lips,person.rig.rotation.y,talking,a.look)
   }
   const b=s.tutorial?.buddy;
   if(!b){if(friend)friend.rig.visible=false;return}
   if(!friend){friend=guide(s,view);view.scene.add(friend.rig)}
   const rig=friend.rig,x=b.x/8,z=b.y/8;
   rig.visible=!s.arriving;rig.position.set(x,floorY(x,z),z);
   const to=(b.point||b.kneel)&&Tutorial.goal(s)||hero;
   friend.animate(now,dt,b.moving?b.heading:atan2(to.x-b.x,to.y-b.y),b)
 }
}

export function outpost(view,s){
 const stations=Villagers.houses.map(({x,y,zone})=>{
   x/=8;
   const z=y/8,base=height(x,z),node=group(view.scene,Districts.areas[zone].village);
   view.shadow(x+.4,z+.2,4.3,4,.78);
   view.shadow(x+.6,z+.4,3.6,4,.62);
   return {x,z,base,zone,node}
 });
 parkedJeep(view);
 const animate=actors(view,s),camp=sites(view,s,lodge),shopkeeper=trader(view,s);
 view.maskTex.needsUpdate=true;
 return (dt=0)=>{
   let nearest=Infinity;
   for(const station of stations){
     const {x,z,base,zone,node}=station,d=hypot(s.hero.x/8-x,s.hero.y/8-z);
     node.visible=d<120&&Districts.open(s,zone);
     if(!node.visible)continue;
     if(!node.children.length)buildStation(view,station);
     if(d<nearest){
       nearest=d;
       view.uniforms.lodge.value.set(x,base+1.56,z+.75)
     }
   }
   animate(dt);camp();shopkeeper(dt)
 }
}

function buildStation(view,{x,z,base,zone,node}){
 const town=new Blocks(node,view.material,node.name,0);
 // Match Villagers.house's roof dyes and keep the doorway on the original path.
 lodge(town,x,base,z-1.6,[0,2,0,1,2,3,1,0][zone],b=>obstacle.push(b),zone===5);
 for(const sign of [-1,1]){
   const u=x+sign*4.75,y=height(u,z);
   town.local(u,y,z);
   for(const a of [-.84,0,.84]){
     town.brick(a,-.18,0,.15,1.1,.16,0x67402b);
     town.brick(a,.89,0,.18,.1,.2,0xc48649)
   }
   for(const dy of [.24,.57])town.brick(0,dy,.079,2,.18,.12,0x975331);
   town.brick(0,.729,.08,2,.04,.13,0xd29252);
   obstacle.push({x:u,z,w:1,h:.11,top:y+.98,floor:y-.19});
 }
 town.local(x+3.6,base,z+1.4);
 town.brick(0,-.28,0,.16,2.78,.16,0x67412c);
 town.brick(.45,2.32,0,1.21,.16,.19,0xc68848);
 town.brick(.89,2.09,0,.04,.27,.04,0x362623);
 lantern(town,.89,1.67,0);
 if(zone)workshop(town,x,z,zone);
 town.reset();town.flush();
}

function lodge(b,x,base,z,decor,block,snow=false,part,shelter){
 const r=rng(311);
 const pick=a=>choose(a,r()),log=palette('774220 874822 884925 935328 9b572e a15f33'),
   roof=dyes[decor],
   brown=0x4d2921,oak=0xbd783b,light=0xffc355,black=0x2b2124;
 const box=(x,y,z,w,h,d,c,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k,true);
 const post=(x,y,z,h)=>box(x,y,z,.18,h,.18,brown);
 b.local(x,base,z);
 block({x,z,w:3.04,h:2.23,top:base+4,floor:base-.7});
 part?.('foundation');
 box(0,-.74,0,6.18,.99,4.65,0x685043);
 for(let j=0;j<13;j++){
   const y=.18+.208*j;
   for(const s of [-1,1]){
    const k=j%2===0?.35:0;
    const c=pick(log);
    part?.('wall',s,j);
    box(0,y,2.14*s,6.18+k,.202,.225,c);
    box(0,y+.166,2.14*s,6.18+k,.03,.235,tint(c,1.28));
    box(2.91*s,y,0,.24,.202,4.84-k,pick(log));
    for(const t of [-1,1])box(s*2.91,y+.028,(2.43-.5*k)*t,.18,.142,.024,oak);
   }
 }
 for(const d of [-1,1]){
  for(let j=0;j<12;j++){
   part?.('gable',d,j);
   box(0,2.825+j*.146,d*2.147,6.09-j*.51,.148,.174,pick(log));
  }
 }
 for(const s of [-1,1]){
  const x=1.76*s;
  part?.('window',s);
  box(x,1.01,2.28,1.39,1.36,.1,black);
  box(x,1.12,2.336,1.18,1.15,.04,light,LAMP);
  for(const d of [-1,1]){
   box(x+.63*d,1.01,2.41,.116,1.35,.13,brown);
   for(let i=0;i<3;i++)box(x+.853*d,1.05+.42*i,2.31,.32,.39,.094,0x484836)
  }
  box(x,1.11,2.39,.062,1.15,.095,brown);
  box(x,1.62,2.395,1.31,.066,.085,brown);
  box(x,.95,2.407,1.58,.12,.23,oak);box(x,2.3,2.41,1.5,.137,.26,brown);
  part?.('side',s);
  box(3.05*s,1.1,0,.07,1.26,1.52,brown);
  for(let i=0;i<3;i++)box(3.11*s,1.21,.442*(i-1),.06,1,.364,light,LAMP);
 }
 part?.('frame');
 box(0,.23,2.285,1.32,2.21,.125,brown);
 for(let j=0;j<6;j++){
   part?.('door',0,j);
   box(.175*(j-2.5),.245,2.37,.17,2.04,.09,0x734129+j*0x050300)
 }
 part?.('hinges');
 for(const y of [.44,1.84])box(0,y,2.42,1.07,.11,.08,0x432721);
 if(shelter){
   for(const y of [.978,1.727])box(0,y,2.423,1.059,.106,.063,0x673927);
   box(.364,1.318,2.427,.151,.245,.035,black);
   box(.364,1.375,2.465,.093,.091,.042,0xefad4d);
   box(.364,1.398,2.49,.026,.049,.015,black);
   box(.507,1.482,2.454,.168,.039,.047,0x9c6939);
   box(.513,1.523,2.455,.154,.018,.045,0xced9d9)
 }else{
   box(.348,1.08,2.457,.093,.16,.088,0xe4b054);
   box(0,1.51,2.432,.27,.27,.082,light,LAMP)
 }
 // Shingles, a broad broken ridge line and a stone flue.
 for(const s of [-1,1])for(let j=0;j<14;j++){
   const x=(j+.5)*.254*s,y=4.724-.146*j;
   part?.('rafter',s,j);
   box(x,y-.05,.47,.33,.22,6.72,brown);
   for(let i=0;i<16;i++){
     if(i%4===0)part?.('shingles',s,j,i/4);
     box(x,y+.052,(i-7.5)*.421+.47,.335,.168+r()*.036,.416,pick(roof))
   }
   part?.('eave',s,j);
   box(x,y+.029,3.864,.39,.204,.151,oak);
   if(snow){
     box(x,y+.237,.51,.35,.155,6.82,j%4?0xe1e8da:0xf1f0df);
     if(j%3===0)box(x,y-.072,3.94,.082,.35,.089,0xc6d9d8)
   }
 }
 part?.('ridge');
 box(0,4.832,.47,.36,.22,6.999,0x683323);
 if(snow)box(0,5.042,.47,.46,.116,7.05,0xf4f3df);
 for(let i=0;i<7;i++){
   part?.('flue',0,i);
   box(1.92,3.38+.27*i,-.8,.72,.263,.75,i%2?0x6c5346:0x866757)
 }
 part?.('cap');
 box(1.92,5.206,-.8,.88,.19,.86,0x423136);
 for(let i=0;i<27;i++){
   part?.('plank',0,i);
   box((i-13)*.232,.058,3,.225,.152,1.5,pick(log))
 }
 for(const s of [-1,1]){
   part?.('post',s);
   post(2.81*s,0,3.54,3.24);
   part?.('rail',s);
   post(1.08*s,.179,3.54,.94);
   box(1.974*s,.967,3.54,1.9,.13,.19,oak);
   for(let i=0;i<6;i++)box((1.24+i*.28)*s,.2,3.54,.061,.81,.094,brown);
   part?.('lantern',s);
   box(.824*s,1.63,2.59,.23,.33,.21,0xffdd78,LAMP);
   for(const y of [1.579,1.94])box(.824*s,y,2.59,.29,.066,.27,black);
   box(.824*s,1.75,2.478,.08,.367,.23,black);
   block({x:x+1.96*s,z:z+3.53,w:.96,h:.092,top:base+1.08,floor:base});
 }
 part?.('step');
 if(!shelter?.flight)box(0,-.05,3.892,2.04,.157,.32,0xb37843);
 for(const x of [-2.32,-1.65,2.41])for(let i=0;i<(x< -2?2:1);i++){
   part?.('crate',x,i);
   box(x,.212+i*.55,2.87,.601,.546,.56,0xa76131);
   for(const s of [-1,1])box(x+s*.185,.221+i*.55,2.87,.071,.55,.59,0x402828);
 }
 // A pair of antlers above the door.
 part?.('antlers');
 for(const s of [-1,1])for(let j=0;j<8;j++){
   const y=3.19+j*.066,x=s*(.12+j*.11);
   box(x,y,2.385,.15,.1,.104,0xf1cf95);
   if(j===3||j===6)box(x,y+.054,2.387,.059,.244,.076,0xffdeb0);
 }
 box(0,2.86,2.344,.31,.43,.185,0xd6a96a);
 b.reset()
}

function parkedJeep(view){
 const node=group(view.scene,'지프');
 const {x,z}=jeep,y=floorY(x,z);
 node.position.set(x,y,z);
 view.shadow(x,z,2.31,1.2,.84);
 // Leave the line of sight open over the low bonnet.
 obstacle.push({x,z,w:2.16,h:1.09,floor:y+.2,top:y+1.2},
   {x:x-.585,z,w:1.45,h:.95,floor:y+1.2,top:y+2.1});
 jeepModel(view,node)
}
// The closing shot reuses the parked prop. Only that copy gets axles
// and animated tyres. Neither one has controls, fuel or storage.
export function jeepModel(view,node,wheels){
 const b=new Blocks(node,view.material,'지프');
 const ink=0x201c22,black=0x31282a,rubber=0x393235,
 sage=0x777a43,olive=0x55582e,bright=0x9b9b5a,shade=0x353f24,tan=0xae6027;
 const box=(x,y,z,w,h,d,c,k=BARK)=>b.brick(x,y,z,w,h,d,c,k,true);
 b.local(0,0,0);
 box(0,.316,0,3.98,.27,1.66,ink);
 box(.03,.48,0,4,.61,1.72,olive);
 box(-.62,.924,0,2.74,.92,1.75,olive);
 box(1.296,1.071,0,1.436,.125,1.68,sage);
 box(-.585,1.776,0,2.885,.144,1.858,shade);
 box(-.585,1.87,0,2.91,.065,1.879,bright);
 for(const s of [-1,1]){
   box(.823,1.212,s*.39,.07,.54,.733,0x466263);
   box(.861,1.625,s*.39,.013,.118,.733,0x8db1a0);
   const z=.887*s;
   box(-.519,1.163,z,2.616,.608,.071,ink);
   for(const x of [-1.318,-.421,.38]){
    box(x,1.216,z*1.028,.675,.514,.058,0x435455);
    box(x,1.53,z*1.04,.675,.174,.045,0x779594);
    for(let i=0;i<5;i++)box(x+.06-i*.086,1.277+.09*i,z*1.071,.142,.086,.016,0xadc3ad);
   }
   for(const x of [-.88,0,.779])box(x,1.099,z*1.067,.081,.688,.067,olive);
   box(-.244,.587,z,1.57,.539,.073,sage);
   box(-.3,.392,z*1.05,1.752,.086,.276,black);
   box(-.29,.459,z*1.08,1.8,.032,.278,0x82745d);
   box(-.75,.991,z*1.076,.23,.057,.091,ink);
   box(.721,1.26,z*1.153,.13,.194,.242,shade);
   box(0,.724,z*1.076,.193,.193,.048,0xdbb867);
   box(0,.788,z*1.102,.28,.055,.043,0xf6dfa1);
   for(let x of [-1.293,1.312]){
    box(x,.826,z,1.149,.144,.392,shade);
    box(x,.937,z,1.11,.054,.388,sage);
    for(const t of [-1,1])box(x+t*.498,.668,z,.219,.201,.377,shade);
    let tyre=box,parts;
    if(wheels){
      const hub=group(node,'산길 바퀴',x,.456,z);
      wheels.push(hub);
      parts=new Blocks(hub,view.material,'바퀴살',0);
      tyre=(u,y,v,w,h,d,c)=>parts.brick(u-x,y-.456,v-z,w,h,d,c,BARK,true)
    }
    for(let j=-4;j<=4;j++){
     const w=2*round(Math.sqrt(22-j*j))*.095;
     tyre(x,.02+(j+4)*.097,z,w,.102,.414,Math.abs(j)>3?ink:rubber);
     if(Math.abs(j)<4)tyre(x,.016+(j+4)*.096,z*1.22,w*.892,.102,.114,ink);
     if(Math.abs(j)<3)tyre(x,.03+(j+4)*.095,z*1.274,j%2===0?.323:.474,.096,.091,olive);
    }
    tyre(x,.345,z*1.312,.206,.23,.077,bright);
    tyre(x,.398,z*1.375,.115,.115,.039,black);
    parts?.flush();
   }
   box(2.05,.687,s*.602,.114,.364,.37,shade);box(2.123,.728,s*.602,.071,.255,.265,0xcac3a0);
   box(-2.021,.718,s*.712,.074,.246,.158,0xb33822);
   box(-1.041,1.999,s*.781,1.998,.072,.063,ink);
   box(-1.536,1.955,s*.417,.791,.387,.637,tan);
 }
 for(let j=-3;j<=3;j++)box(2.023,.597,j*.112,.092,.438,.074,ink);
 for(let j=-4;j<=4;j++)box(-2.105,.729+(4+j)*.092,0,.37,.093,2*round(Math.sqrt(22-j*j))*.091,black);
 box(-2.31,1.017,0,.08,.294,.333,sage);
 for(const s of [-1,1]){
   box(2.023*s,.369,0,.27,.211,2.048,black);box(2.03*s,.519,0,.274,.054,2.058,0x716157);
   box(-1.54+.247*s,1.963,0,.078,.39,1.53,0x552a1d);
   box(-1,.942+.995,0,2.049,.082,1.54,ink);
   box(-.47,2.014,s*.263,.977,.272,.643,0x906438);
   box(-.47+s*.31,2.035,0,.083,.27,1.224,0x39241d)
 }
 b.flush();
}
