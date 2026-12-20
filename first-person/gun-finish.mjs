import {color,vox} from '../art/hunter/voxel.mjs';

// Walnut, birch, mountain green, ebony, and Doyun's cherry wood.
// Four wood tones, four blued-steel tones, and three grades of metal trim.
const finishes=[
 '64352a 8d4826 a05a2e cc7a38 252330 394052 596575 93a0a3 c88132 e8ad49 ffd574',
 '98643d bd8447 e6b469 f5d38b 374449 596e77 8e9da1 e3e8ce 879ca4 c9d4d0 fff3cd',
 '24342b 34503b 416145 728654 18262a 25423d 466757 89977d a05831 d88648 ffc17e',
 '2e1820 462327 61312b 8b5033 181522 292332 47404c 8b7973 bf7323 ecb34d ffe395',
 '501d22 842729 a03629 c35832 161d31 233655 415879 8097a6 b1652e da9042 fdd38a'
].map(row=>row.split(' '));
const glass=[
 '192937 2f444c 45646b 4d6f78 729090 c2e3ce',
 '152d44 254f66 427a95 5a97ab 93c4cc d9f3dc',
 '142e32 25594f 488078 519587 8fc0a0 f2edc5',
 '271e3b 413b6e 685787 8b699a c896a6 ffe8c3',
 '161c38 234969 326f98 4596b2 80d4c3 f1ffd6'
].map(row=>row.split(' '));
const metal=finishes.map(row=>row.map(color)),lens=glass.map(row=>row.map(color));
const aliases=[
 '574135','b6672e','','','1f1c26 251d23','473531','74665b 4e4c54','',
 'a76a31 a76529','e0ab56 e4a04c da9b55','f5d07b'
];
const source=finishes[0].flatMap((c,i)=>[c,...aliases[i].split(' ').filter(Boolean)]
 .map(key=>({pigment:color(key),slot:i,optic:false})))
 .concat(lens[0].map((pigment,slot)=>({pigment,slot,optic:true})));

// Vox bakes directional shading and ambient occlusion into each face.
// Match the original pigment once and keep its individual light multiplier.
// The gloves and sleeves have their own geometry and never enter this pass.
function stain(mesh){
 const attr=mesh.geometry.attributes.color,original=attr.array.slice(),marks=[];
 for(let i=0;i<original.length;i+=3){
   for(const {pigment,slot,optic} of source){
     const gain=original[i]/pigment.r;
     if(Math.abs(original[i+1]-gain*pigment.g)>1e-6||Math.abs(original[i+2]-gain*pigment.b)>1e-6)continue;
     marks.push({i,gain,slot,optic});break
   }
 }
 return (id,scope)=>{
   attr.array.set(original);
   for(const {i,gain,slot,optic} of marks){
     if(!(optic?scope:id))continue;
     const c=optic?lens[scope][slot]:metal[id][slot];
     attr.array[i]=Math.min(1,c.r*gain);
     attr.array[i+1]=Math.min(1,c.g*gain);
     attr.array[i+2]=Math.min(1,c.b*gain)
   }
   attr.needsUpdate=true
 }
}

// Inlaid panels face the hunter's eye. The small crest is repeated in the
// larger profile of each piece, from bright birch to an heirloom pair of birds.
function inlay(parent,id){
 if(!id)return;
 const [wood,grain,,honey,dark,iron,steel,edge,patina,brass,gold]=finishes[id];
 const v=vox(parent,'Inlay',0,0,0,.125);
 v.b(-15,11,-13,36,24,-11,dark).b(-14,12,-14,35,23,-12,id===1?steel:iron,1);
 for(const x of [-13,31])v.b(x,16,-14,x+3,19,-13,patina).at(x+1,18,-14,gold);
 const ink={a:brass,b:gold,c:patina,d:dark};
 if(id===1){
   // A tiny branch with pairs of leaves in a brushed silver escutcheon.
   for(let j=0;j<29;j++)v.at(-5+j,15+Math.floor(j/6),-14,dark);
   for(let j=0;j<3;j++)v.ink(-2+j*8,20+j,-14,[
     'aa.....','daa....','.dda...','....daa','....dd.','.......','...bb..','..bb...'
   ],ink);
   v.b(-30,12,-13,-26,24,-11,steel).b(-29,12,-14,-28,24,-11,gold);
   // The birch rifle has a slim two-piece nickel bridge.
   for(const x of [-23,29]){
     v.b(x,24,-11,x+5,50,11,steel,1).b(x,49,-10,x+5,51,10,edge,1);
     v.b(x+1,25,-12,x+4,28,-10,dark).at(x+2,26,-12,edge)
   }
   v.b(-75,14,-13,-39,18,13,honey,3).b(-69,18,-13,-44,19,13,grain,2)
 }else if(id===2){
   v.ink(-5,21,-14,[
     '...............b...............',
     '..............bab..............',
     '.........a...bbabb.....a.......',
     '........aba.bb...ab...aba......',
     '.......a...aa.....ab.aa.aa.....',
     '.....aa...aa.......aa.....aa...',
     '..aaa...aa..........aa......aaa',
     'cc.....c..............cc.......'
   ],ink);
   // Ribbed copper binding on the rear of the action.
   v.b(-32,11,-14,-18,24,14,wood,2);
   for(let x=-30;x<-17;x+=4)v.b(x,10,-15,x+2,25,15,x===-26?brass:patina,1);
   // An oilskin cheek rest and a pair of raised protective shoulders.
   v.b(-84,12,-15,-42,20,15,wood,3).b(-79,20,-14,-46,22,14,grain,2);
   for(const x of [-72,-53])v.b(x,11,-15,x+4,23,15,patina,2);
   for(const x of [-5,22]){
     v.b(x,26,-11,x+4,61,11,dark,1).b(x,58,-10,x+4,63,10,iron,1);
     v.b(x,52,-11,x+4,55,11,patina,1)
   }
   for(let x=73;x<=103;x+=5)v.b(x,7,-14,x+3,16,-12,grain)
 }else if(id===3){
   for(const s of [-1,1]){
     v.ink(10,21,-14,[
       'b.......a.........','ab.....aa.....a...','.ab...aa...aaa....',
       '..ab.ca..aa....acc','b..baaaabaaaaabaaa','..ab.ca..aa....acc',
       '.ab...aa...aaa....','ab.....aa.....a...','b.......a.........'
     ],ink,'X',s);
     v.b(-15,s>0?23:11,-14,36,s>0?24:12,-13,brass)
   }
   v.b(-31,11,-14,-17,24,14,dark,2).b(-30,23,-14,-18,25,14,brass,2);
   for(const x of [-30,-20])v.b(x,11,-15,x+2,25,15,gold,1);
   v.ink(-28,21,-14,['...a...','..aba..','.aabaa.','abbdbba','.aabaa.','..aba..','...a...'],ink);
   // A pair of chased gold mounts and a carved cheekpiece.
   for(const x of [-17,27]){
     v.b(x,24,-10,x+7,50,10,iron,2).b(x,49,-9,x+7,52,9,brass,2)
      .b(x+2,24,-11,x+5,51,-9,brass).b(x+3,37,-12,x+4,43,-10,gold)
   }
   v.b(-81,12,-14,-42,18,14,wood,3).b(-74,18,-13,-47,20,13,grain,3);
   for(const x of [-65,-62,-41])v.b(x,11,-14,x+1,19,14,brass,1);
   v.b(94,23,-8,141,26,8,dark,2).b(108,26,-4,138,27,4,brass,1)
 }else{
   for(const s of [-1,1])v.ink(10+s,21,-14,[
     '..............aa','..bb........aaa.','.a..a....aaaa...',
     'b...aa.aaaaa....','....aaaabb......','.....abbbaaaa...',
     '.......c.....aaa','.......c........'
   ],ink,'X',s);
   v.b(-32,12,-14,-19,24,14,wood,1);
   for(let x=-31;x<-19;x+=3)v.b(x,11,-15,x+2,25,15,x===-25?brass:grain,1);
   v.b(-29,24,-9,-28,25,9,honey);
   // The old rifle still carries the scarlet cord on its forward mount.
   for(let x=22;x<=40;x+=4)v.b(x,29,-10,x+3,51,10,x===30?patina:grain,1);
   v.b(26,26,-11,34,31,-7,brass,1).b(28,28,-12,32,30,-9,gold);
   for(let x=-32;x<=-21;x+=8)v.b(x,27,-13,x+2,53,13,patina,1)
 }
 // Bright line across the top of the action, below the scope mounts.
 v.b(-14,24,-12,35,25,-10,id===3?gold:edge);
 return v.build()
}

// A ring follows the same +X axis as the original voxel bore and eyecup.
function ring(v,a,b,inner,outer,c){
 for(let y=-outer;y<outer;y++)for(let z=-outer;z<outer;z++){
   const r=Math.hypot(y+.5,z+.5);
   if(r>=inner&&r<=outer)v.b(a,y,z,b,y+1,z+1,c)
 }
}
function scope(parent,id,level){
 if(!level)return;
 const [,,,,dark,iron,steel,edge,patina,brass,gold]=finishes[id];
 const v=vox(parent,'Optic',-5.02,5.048,0,.138),radius=12+level;
 // Indexed ocular ring, with a raised witness mark at twelve o'clock.
 ring(v,-3,2,11,radius,dark);
 ring(v,-4,-3,11,radius,level>2?brass:steel);
 ring(v,-5,-4,11,12,iron);
 for(let j=0;j<16;j++){
   const a=j*Math.PI/8,r=radius-.7,y=Math.floor(Math.cos(a)*r),z=Math.floor(Math.sin(a)*r);
   v.b(-5,y,z,-2,y+1,z+1,j%4?edge:gold)
 }
 v.b(-5,radius-2,-1,3,radius+1,1,brass);
 // Broad elevation drum with a notched cap. At higher grades a second
 // dial protrudes towards the eye from the left of the tube.
 const h=19+level;
 v.b(27,16,-9,46,h,9,dark,4).b(27,h,-9,46,h+1,9,brass,4)
  .b(26,h+1,-10,47,h+4,10,iron,5).b(29,h+4,-7,44,h+5,7,steel,4)
  .b(35,h+4,-7,37,h+5,0,gold);
 for(let j=31;j<44;j+=3)v.b(j,h+1,-10,j+1,h+4,-9,edge);
 if(level>=2){
   v.b(29,-7,-15,44,7,-9,dark,2).b(30,-6,-16,43,6,-14,brass,2)
    .b(31,-5,-17,42,5,-15,iron,2).b(36,-2,-17,38,4,-16,gold)
 }
 // The objective hood extends beyond the original front glass. Leave
 // the tube open at the leading edge, so its silhouette stays hollow.
 const tip=106+level*6;
 // Seat the hood over the corners of the original square objective.
 v.b(81,-11,-11,106,11,11,iron);
 ring(v,105,106,0,10,glass[level][2]);
 ring(v,81,tip,10,radius,iron);
 ring(v,82,85,10,radius+1,steel);
 ring(v,tip-4,tip-1,10,radius+1,brass);
 if(level>=3){
   ring(v,tip-8,tip-6,10,radius+1,patina);
   ring(v,10,16,9,13,dark);
   ring(v,12,14,9,14,brass)
 }
 if(level===4)ring(v,89,92,10,radius+1,gold);
 return v.build()
}

function jacket(parent,id,level,extension){
 if(!id&&!level)return;
 const [,grain,,,dark,iron,steel,edge,patina,brass,gold]=finishes[id];
 const v=vox(parent,'Barrel',16,2.28,0,.16);
 const tip=Math.round((18.7+extension)/.16);
 if(id===1){
   ring(v,7,14,3,6,steel);ring(v,12,14,3,7,edge)
 }else if(id===2||id===4){
   const wrap=id===4?grain:patina;
   for(let j=0;j<5;j++)ring(v,6+j*4,9+j*4,3,7,j===2?brass:wrap)
 }else if(id===3){
   ring(v,5,26,3,6,dark);ring(v,7,10,3,7,gold);ring(v,21,23,3,7,brass)
 }
 if(level){
   const end=tip-31,start=end-5-level*7;
   ring(v,start,end,3,6,iron);
   for(let j=0;j<level;j++)ring(v,start+7*j,start+7*j+3,4,7,j===0?brass:steel);
   ring(v,end-4,end-2,4,7,edge)
 }
 if(level>=2||id===3){
   ring(v,tip-12,tip-3,4,8,dark);
   ring(v,tip-6,tip-4,4,8,level===4?gold:brass)
 }
 return v.build()
}

export function gunFinish(g){
 const steel=g.getObjectByName('BluedSteel').geometry;
 const pos=steel.attributes.position,rest=pos.array.slice();
 const dyes=['WalnutStock','BluedSteel','Eyecup','Knob'].map(name=>stain(g.getObjectByName(name)));
 let rifleId=0,optic=0,barrel=0,plate,hood,band;
 function remove(mesh){
   if(mesh){g.remove(mesh);mesh.geometry.dispose()}
 }
 return (id=0,glassLevel=0,barrelLevel=0)=>{
   if(id===rifleId&&optic===glassLevel&&barrel===barrelLevel)return;
   const extension=[0,-3.4,.85,7.4,2.25][id]+barrelLevel*.46;
   if(id!==rifleId||optic!==glassLevel){
     for(const dye of dyes)dye(id,glassLevel);
     remove(hood);hood=scope(g,id,glassLevel)
   }
   if(id!==rifleId){
     remove(plate);plate=inlay(g,id)
   }
   if(id!==rifleId||barrel!==barrelLevel){
     // Stretch only the span between the wood and foresight. The muzzle
     // keeps its shape and the original receiver and both palms stay put.
     for(let i=0;i<rest.length;i+=3){
       const x=rest[i];
       pos.array[i]=x+extension*Math.max(0,Math.min(1,(x-17)/12))
     }
     pos.needsUpdate=true;steel.computeBoundingSphere();
     remove(band);band=jacket(g,id,barrelLevel,extension)
   }
   rifleId=id;optic=glassLevel;barrel=barrelLevel
 }
}
