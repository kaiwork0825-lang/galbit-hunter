import {V,group,mix,vox,TAU,sin,cos,sqrt,max,abs} from './voxel.mjs';
// The field sprite wears a warm yellow peaked cap, red neckerchief,
// burnt orange coat and square plum-brown leather rucksack.
const walnut='64352a', hide='8d4826',honey='cc7a38',oak='a05a2e',ink='39232a',
      light='ffec98', gold='e8ad49', brass='c88132', buckle='ffd574',
      amber='ffa522',sun='ffc22f',citrus='ffda54',wax='ed801b',ochre='cd5c20',rust='a64424',
      hair='4c2825',midHair='663426',darkHair='382129',hHair='8c4427',
      skin='ffd295',skin2='ffb26a',ear='de7845',blush='f4965c',
      wine='832133',red='ce301e',verm='f34a23',tangerine='ff732c',
      blueBlack='252330',iron='394052',steel='596575',edge='93a0a3';
const S=[-1,1];
function face(head){
 const a=vox(head,'Face',0,-33,0);
 // stepped oval, with ears below the hair and square rosy cheeks
 a.b(-7,32,-5,7,34,7,skin2,3).b(-8,33,-6,8,41,8,skin,3)
  .b(-6,34,6,6,40,8,skin).b(-7,39,4,7,41,8,skin2,1)
  .b(-7,40,-6,7,43,7,skin2,2);
 for(const s of S){
  const shift=s===1?0:-1;
  a.b(s===1?7:-10,34,0,s===1?10:-7,38,4,skin2,1)
   .b(s===1?9:-10,35,1,s===1?10:-9,37,3,ear)
   .b(s===1?4:-6,35,7,s===1?6:-4,36,8,blush)
   .at(s*6+shift,35,6,blush)
   .at(s*6+shift,34,6,skin2);
 }
 const eyes=group(head,'Blink',0,3.75,7.97);
 const e=vox(eyes,'CoffeeEyes',0,0,0,.5);
 for(const s of S){
  const x=s===1?6:-10;
  e.b(x,-3,-1,x+4,3,1,'321f23')
   .b(x,-3,0,x+4,-2,1,'573027').at(x,2,0,'4a2720').at(x+3,-3,0,'8c492a')
   .at(x+1,2,0,'fff1c5');
 }
 e.build();
 const h=a;
 h.b(-9,36,-8,9,43,6,midHair,3).b(-9,33,-8,9,38,0,hair,2)
  .b(-8,32,-8,8,36,-3,darkHair,2).b(-7,31,-8,7,35,-5,hair,1)
  .b(-8,38,-6,8,42,7,hair,2);
 for(const s of S){
  h.b(s===1?6:-9,36,3,s===1?9:-6,41,6,hair,1)
   .b(s===1?7:-9,35,3,s===1?9:-7,38,5,midHair)
   .b(s===1?6:-8,38,5,s===1?8:-6,41,7,midHair);
  const x=s===1?8:-9;
  h.ink(x,39,-6,['..abbaaa..','..bcaabc..','..bcaabb..','..abbaa...','..aa.b....','...a......'],{a:hair,b:midHair,c:hHair},'Z');
 }
 h.ink(-6,37,-8,['abbbbbaabbba','bcaababbacbb','bbaababbacba','ababbabaabba','aadbaaaaadda','..a..dd..a..'],{a:hair,b:midHair,c:hHair,d:darkHair});
 for(const s of S)h.b(s<0?-10:8,34,0,s<0?-8:10,38,4,skin2,1).b(s<0?-10:9,35,1,s<0?-9:10,37,3,ear);
 h.build();
 const cap=vox(head,'SaffronCap',0,-32.3,0);
 // Deep underbrim, rounded crown and a short backward seam
 cap.b(-10,40,-9,10,42,9,ochre,4)
    .b(-10,41,-9,10,43,9,wax,4)
    .b(-10,43,-9,10,46,9,amber,4)
    .b(-9,46,-9,9,48,9,amber,4)
    .b(-9,48,-8,9,49,8,sun,4)
    .b(-8,49,-7,8,50,7,sun,3)
    .b(-7,50,-6,7,51,6,sun,3)
    .b(-5,51,-5,5,52,5,sun,2)
    .b(-3,52,-3,3,53,3,citrus,2)
    .b(-1,53,-1,1,54,1,ochre);
 // two-tone leather trim on rear of cap
 cap.b(-10,41,-9,10,43,5,ochre,3)
    .b(-6,41,-10,6,42,-9,rust)
    .b(-3,41,-10,3,43,-9,walnut)
    .b(-2,41,-10,2,42,-9,honey);
 // brim curls down gently at the sides, sunlit upper rim
 cap.b(-10,40,2,10,41,13,ochre,4).b(-10,41,2,10,42,13,sun,4)
    .b(-8,40,11,8,41,13,amber,1)
    .b(-6,41,12,6,42,13,citrus);
 for(const s of S){
  const x=s===1?9:-10;
  cap.b(x,40,3,x+1,42,9,wax).b(x,42,-4,x+1,43,5,ochre)
     .b(s===1?8:-10,40,7,s===1?10:-8,41,10,amber,1);
 }
 // accents on the cap follow the voxel grid rather than the screen
 cap.b(-6,48,6,-2,49,8,citrus,1).b(-5,49,5,-2,50,7,citrus,1)
    .b(-5,50,3,0,51,6,citrus,1).b(-4,51,1,0,52,5,citrus,1)
    .b(-5,47,8,-3,48,9,sun).at(-4,48,7,light).at(-4,49,6,light)
    .at(-3,50,5,light).at(-2,50,5,light)
    .b(5,43,8,6,46,9,wax).b(-6,43,8,-5,46,9,wax)
    .b(4,46,8,5,48,9,wax);
 for(let i=-4;i<5;i+=2)cap.at(i,42,8,amber);
 cap.build();
 // Brass trail pin stitched to the side of the cap. A small split leaf.
 const pin=vox(head,'LeafPin',-10.025,-32.3,0,.5);
 pin.b(-1,84,-7,1,92,2,hide,0).b(-1,85,-8,1,91,3,hide)
    .ink(-1,91,-7,['.........','.....bbb.','....bbb..','..a.b....','..aa..aa.','...aaa...','..a......','.........'],{a:buckle,b:light},'Z');
 pin.build();
 return eyes;
}
function body(g){
 const v=vox(g,'WaxedCoat');
 v.b(-8,14,-5,8,17,6,rust,2).b(-8,17,-5,8,27,6,ochre,2)
  .b(-9,18,-6,9,24,6,wax,2)
  .b(-9,24,-6,9,28,6,amber,2)
  .b(-9,28,-5,9,30,6,sun,2)
  .b(-7,30,-5,7,32,5,ochre,2)
  .b(-8,15,-5,8,18,6,ochre,2);
 // jacket overlap, brass snaps, pockets
 v.b(-1,15,5,1,29,6,ochre).b(-1,18,5,0,28,6,amber);
 for(const y of [19,23,26])v.at(0,y,6,brass).at(-1,y,6,buckle);
 for(const s of S){
  const x=s<0?-7:2;
  v.b(x,19,5,x+5,23,7,ochre).b(x,21,6,x+5,23,7,amber).at(x+2,21,6,hide);
  v.b(s<0?-8:5,25,5,s<0?-5:8,29,6,amber);
  const j=s===1?5:-7;
  v.b(j,19,5,j+2,30,7,walnut)
   .b(j,29,-5,j+2,31,6,hide)
   .b(j,30,-5,j+2,31,6,honey)
   .b(j,22,6,j+2,24,7,brass)
   .b(j,23,6,j+2,24,7,buckle).b(j,24,6,j+1,29,7,hide);
 }
 v.b(-9,15,-6,9,18,7,ink,2).b(-9,17,-6,9,18,7,walnut,2)
  .b(-2,15,6,2,18,8,brass).b(-1,16,7,1,17,8,walnut)
  .b(-2,17,7,2,18,8,buckle);
 for(const s of S){
  const x=s<0?-10:7;
  v.b(x,13,0,x+3,18,5,walnut,1).b(x,16,0,x+3,18,6,hide,1)
   .b(x,17,1,x+3,18,5,honey).at(s===1?9:-10,15,3,gold);
 }
 v.build();
 const c=vox(g,'RedKnot',0,0,.032);
 c.b(-9,30,-7,9,33,8,wine,3).b(-9,32,-7,9,34,8,red,3)
  .b(-7,30,5,7,33,9,red,2)
  .b(-5,29,5,5,32,9,verm,1).b(-3,28,6,3,30,8,red,1)
  .b(-2,27,6,1,29,8,wine)
  .b(-8,32,3,8,34,9,verm,3)
  .b(-3,31,8,6,32,9,red)
  .b(-7,30,-9,0,34,-5,red,1)
  .b(-10,30,-7,-5,34,-3,wine,1)
  .b(-10,31,-7,-6,34,-4,verm,1);
 c.ink(-5,33,8,['.ooovvvvv..','vvvrrrrrroo','rrrwwrrrvv.','.vvvvrvvr..','..vrrrwv...'],{o:tangerine,v:verm,r:red,w:wine});
 c.build();
}
function pack(parent){
 const v=vox(parent,'LeatherRucksack');
 const purple='45303a',deep='332533',side='604037',face='735044',lid='885033',glow='b87743';
 v.b(-8,15,-13,8,29,-5,deep,2)
  .b(-9,16,-14,9,28,-5,purple,2)
  .b(-8,17,-14,8,25,-7,side,1)
  .b(-8,16,-14,8,18,-6,deep,1)
  .b(-8,22,-15,8,28,-7,lid,1)
  .b(-9,25,-14,9,28,-6,glow,1)
  .b(-7,27,-14,7,29,-6,hide,1)
  .b(-6,24,-15,6,26,-14,face)
  .b(-6,17,-15,6,21,-13,purple).b(-6,20,-15,6,22,-13,lid)
  .b(-6,22,-15,6,23,-13,walnut);
 for(const s of S){
  const i=s===1?4:-6;
  v.b(i,17,-16,i+2,28,-14,ink).b(i,18,-16,i+1,27,-15,walnut)
   .b(i,21,-16,i+2,23,-15,brass).b(i,22,-16,i+2,23,-15,buckle)
   .b(i,27,-15,i+2,29,-6,walnut);
 }
 v.b(-2,23,-16,2,26,-15,honey).b(-1,24,-16,1,25,-15,buckle)
  .b(8,17,-12,11,24,-6,walnut,1).b(8,22,-12,11,24,-6,honey,1)
  .b(10,20,-10,11,24,-9,hide).at(10,21,-10,buckle);
 // Field blanket with a readable spiral on each end
 const wool='566451',fleck='81845c',shade='384a43';
 v.b(-10,27,-14,10,31,-9,wool)
  .b(-10,28,-15,10,30,-8,wool)
  .b(-10,30,-14,10,31,-9,fleck);
 for(const s of S){
  const i=s===1?4:-6;
  v.b(i,27,-15,i+2,31,-8,walnut).b(i,30,-14,i+2,32,-9,hide)
   .b(i,28,-15,i+2,29,-14,honey);
  v.ink(s===1?9:-10,30,-14,['aaaaa','bbaab','babbb','bbbbb'],{a:fleck,b:shade},'Z');
 }
 // Little enameled water bottle, leather retaining strap
 v.b(-11,17,-12,-8,23,-6,'295158',1)
  .b(-11,18,-12,-9,23,-6,'437c78',1)
  .b(-11,21,-12,-9,23,-7,'77a194',1)
  .b(-11,22,-11,-9,24,-8,edge)
  .b(-11,24,-11,-9,25,-8,iron)
  .b(-11,18,-10,-10,22,-8,walnut).at(-11,20,-10,gold);
 v.build();
}
export function limbs(root,upper,cloth=[ochre,wax,amber,sun,citrus]){
 const [shade,low,mid,bright,edge]=cloth;
 const pant=vox(root,'RidingBreeches');
 pant.b(-8,12,-5,8,17,5,'67382b',2).b(-7,13,-5,7,15,5,'7a4030',1);
 pant.build();
 return S.map((s,k)=>{
  const id=s===-1?'R':'L',i=s===-1?-4:3;
  const thigh=group(root,'Thigh_'+id), shin=group(root,'Calf_'+id), shoe=group(root,'Ankle_'+id);
  let v=vox(thigh,'Trouser_'+id);
  v.b(-4,-7,-4,4,1,4,'78402e',1).b(-4,-5,-4,4,0,4,'84432a',1)
   .b(-3,-7,3,3,-4,4,'643529').b(-2,-6,3,2,-5,4,'995033')
   .b(i,-5,-2,i+1,0,2,'61322a');
  v.build();
  v=vox(shin,'Gaiter_'+id);
  v.b(-4,-6,-4,4,1,4,'4e2e2a',1)
   .b(-4,-1,-4,4,1,4,hide,1).b(-4,0,-4,4,1,4,honey,1)
   .b(-3,-5,3,3,-1,4,walnut).b(-1,-5,3,1,-1,4,ink)
   .b(-4,-4,-4,4,-3,4,'6d392b',1).at(i,-4,1,gold);
  v.build();
  v=vox(shoe,'Boot_'+id);
  v.b(-4,-3,-4,4,-1,7,'241e27',1)
   .b(-4,-2,-4,4,0,7,'492830',1)
   .b(-4,-1,-4,4,1,6,walnut,1)
   .b(-4,0,-4,4,2,4,'553127',1)
   .b(-3,-1,5,3,0,7,'79402d')
   .b(-2,0,4,2,1,6,hide)
   .b(-2,1,3,2,2,4,'a56436').b(-4,-3,0,4,-2,1,'33252a');
  v.build();
  const sleeve=group(upper,'Shoulder_'+id),cuff=group(upper,'Elbow_'+id);
  v=vox(sleeve,'Jacket_'+id);
  v.b(-3,-8,-3,3,2,3,shade,1)
   .b(-3,-6,-3,3,2,3,mid,1)
   .b(-3,0,-3,3,3,3,bright,1)
   .b(-2,2,-2,2,3,2,edge,1)
   .b(-3,-7,-3,3,-5,3,low,1);
  v.b(s===1?2:-3,-3,-2,s===1?3:-2,0,2,low);
  v.build();
  v=vox(cuff,'Sleeve_'+id);
  v.b(-3,-7,-3,3,1,3,low,1).b(-3,-4,-3,3,-1,3,mid,1)
   .b(-3,-7,-3,3,-6,3,shade,1)
   .b(-3,-9,-3,3,-7,3,walnut,1)
   .b(-3,-8,-3,3,-7,3,hide,1).at(s===1?2:-3,-8,0,buckle);
  v.build();
  return {s,thigh,shin,shoe,sleeve,cuff};
 });
}
export function gun(parent,etched){
 const g=group(parent,'HuntersRifle');
 const v=vox(g,'WalnutStock',0,0,0,.5);
 // Local +X runs along the bore. The grip is at the origin.
 v.b(-26,-5,-3,-12,3,3,walnut,1)
  .b(-26,-6,-3,-20,2,3,walnut,1)
  .b(-25,-3,-3,-11,3,3,oak,1).b(-25,2,-3,-10,4,3,honey,1)
  .b(-13,-2,-3,-6,3,3,oak,1)
  .b(-9,-2,-2,15,2,2,hide)
  .b(-8,-3,-2,-3,1,2,walnut)
  .b(-6,-5,-2,-2,1,2,walnut)
  .b(-27,-6,-3,-25,4,3,blueBlack)
  .b(4,-1,-3,27,2,3,oak,1).b(5,1,-3,29,3,3,honey,1)
  .b(24,0,-2,31,3,2,hide);
 for(const z of [-3,2]){
  if(etched)v.ink(-23,1,z,['a...a..a...a.','.a.a....a.a..','..b......b...'],{a:'f5d07b',b:'e4a04c'});
  v.ink(6,1,z,['aaaaaabaaaaabaaaa','b.a.ba..b.a.aba..'],{a:honey,b:'b6672e'});
 }
 v.build();
 const m=vox(g,'BluedSteel',0,.015,0,.503);
 m.b(-6,2,-3,13,6,3,iron,1).b(-6,4,-3,13,6,3,steel,1)
  .b(10,3,-2,29,6,2,blueBlack)
  .b(15,4,-2,37,6,2,iron).b(29,3,-2,31,6,2,blueBlack)
  .b(28,3,-1,63,6,1,iron).b(34,5,-1,63,6,1,steel)
  .b(58,3,-2,64,6,2,blueBlack)
  .b(59,6,-1,61,8,1,steel).b(59,7,-1,61,8,1,gold)
  .b(63,3,-1,64,6,1,'171722')
  .b(8,-2,-3,11,4,3,blueBlack)
  .b(13,1,-3,15,6,3,iron)
  .b(27,0,-3,29,5,3,blueBlack)
  .b(28,1,-3,29,5,3,brass)
  .b(2,-4,-1,8,-3,1,blueBlack).b(7,-4,-1,8,2,1,blueBlack)
  .b(1,-4,-1,2,0,1,blueBlack).b(3,-2,-1,4,-1,1,brass)
  .b(-4,6,-2,-1,9,2,blueBlack).b(6,6,-2,9,9,2,blueBlack);
 for(const z of [-3,2])m.b(-4,4,z,7,5,z+1,edge).b(9,3,z,11,6,z+1,gold);
 m.b(-9,8,-2,17,12,2,iron).b(-8,11,-2,16,12,2,steel)
  .b(-10,7,-3,-5,13,3,blueBlack,1).b(-10,8,-3,-6,12,3,iron)
  .b(-9,7,-3,-8,13,3,steel).b(-5,8,-2,-4,12,2,brass)
  .b(0,12,-2,5,14,2,blueBlack).b(1,14,-2,4,15,2,steel)
  .b(11,7,-3,19,13,3,blueBlack,1).b(14,7,-3,16,13,3,steel)
  .b(18,8,-2,19,12,2,'255057').b(18,10,-2,19,12,1,'70b7b5')
  .b(-10,8,-2,-9,12,2,'47646c').at(-10,11,0,'fee6a4')
  .b(1,8,-3,5,12,3,blueBlack).b(2,9,-3,4,11,3,brass);
 if(etched){
  // Doyun’s heirloom has twin brass birds, a long muzzle and a warm scope ring.
  m.b(60,3,-2,68,6,2,iron).b(63,3,-2,65,6,2,gold).b(67,5,-1,69,8,1,buckle)
   .b(14,7,-3,17,13,3,gold,1).b(24,2,-3,26,6,3,brass)
   .b(-7,2,-3,-4,6,3,gold).b(40,3,-2,42,6,2,gold);
 }
 m.build();
 const palms=[];
 for(const s of S){
  const h=group(g,s===-1?'RightPalm':'LeftPalm');
  const v=vox(h,s===-1?'Glove_R':'Glove_L',0,0,0,.5);
  v.b(-5,-4,-5,5,4,5,ink,2)
   .b(-5,-3,-5,5,4,5,walnut,2).b(-5,-4,-4,5,-2,4,hide,2)
   .b(-4,0,2,4,4,5,hide,1)
   .b(-4,3,1,4,5,5,skin2,1)
   .b(-3,4,2,3,5,5,skin)
   .b(-4,1,-4,4,5,-2,skin2,1)
   .b(-4,-1,3,4,1,5,oak,1);
  if(s>0)v.b(-5,1,2,-2,4,5,skin,1);
  else v.b(2,1,2,5,4,5,skin,1);
  v.build();palms.push(h);
 }
 return {g,palms};
}
export function ribbons(parent){
 const all=[];
 for(let k=0;k<2;k++){
  let prev=parent;
  const rows=[],count=k===0?5:4;
  for(let j=0;j<count;j++){
   const g=group(prev,'Scarf_'+k+'_'+j,...(j?[-3,0,0]:[-8,32-k*1.4,-5.8-k*.6]));
   const v=vox(g,'Cloth_'+k+'_'+j,0,0,0,.5),y=k===0?3:2;
   v.b(-6,-y,-1,0,y,1,k?red:verm);
   v.b(-6,-y,-1,0,-y+1,1,k?wine:red);
   v.b(-6,y-1,-1,0,y,1,k?verm:tangerine);
   if(j>=count-1){
    v.b(-8,-y,-1,-5,0,1,k?wine:red);
    v.b(-5,0,-1,-3,2,1,k?verm:'ffa94f');
   }
   const cloth=v.build();cloth.scale.x=1.025;rows.push(g);prev=g;
  }
  all.push(rows);
 }
 return all;
}
const down=V(0,-1,0);
export function reach(a,b,p,q,pole,len,far,rest1,rest2){
 let dir=q.clone().sub(p),L=dir.length();dir.normalize();
 let guide=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize();
 const u=L>len+far?L*len/(len+far):(len*len-far*far+L*L)/(2*L);
 let high=sqrt(max(.04,len*len-u*u));
 const m=p.clone().addScaledVector(dir,u).addScaledVector(guide,high);
 function part(j,A,B,D){
  const line=B.clone().sub(A);j.position.copy(A);j.scale.y=line.length()/D;
  j.quaternion.setFromUnitVectors(down,line.normalize());
 }
 part(a,p,m,rest1);part(b,m,q,rest2);
}
export function hunter(etched=false){
 const rig=group(null,'MarshHunter'),pelvis=group(rig,'Pelvis'),torso=group(pelvis,'Spine');
 const head=group(torso,'Head',0,33,0),eyes=face(head);
 body(torso);pack(torso);
 const scarf=ribbons(torso),legs=limbs(pelvis,torso),{g:rifle,palms}=gun(torso,etched);
 rig.scale.setScalar(.032);
 function pose(time=0,walk=0,aim=0,wind=1,stridePhase=time){
  const a=time*TAU/3, t=stridePhase*TAU;
  const breath=sin(a),swing=sin(t),stride=walk*swing;
  const rise=.25*breath*(1-walk)-1.65*walk*swing*swing-.85*aim;
  pelvis.position.set(.5*walk*cos(t),rise,0);
  torso.rotation.set(.018+.061*walk+.05*aim,-.04-.125*stride-.76*aim,.016*sin(a)*(1-walk)+.034*walk*cos(t),'YXZ');
  torso.position.copy(V(0,15,0).sub(V(0,15,0).applyQuaternion(torso.quaternion)));
  head.rotation.set(mix(-.01+.022*sin(a)+.01*walk*sin(2*t),.031,aim),mix(.10+.08*sin(a)+.06*stride,.665,aim),mix(-.03*cos(a),.205,aim),'YXZ');
  head.position.set(-3.62*aim,33.3+.055*breath-.35*aim,.4+.08*aim);
  eyes.scale.y=1-.95*max(0,1-abs((time%3)-2.32)*12);
  for(const [k,row] of scarf.entries())for(let j=0;j<row.length;j++){
   const u=a*2-j*.74+k*1.66;
   row[j].rotation.set(j===0?-.2:.04*sin(u),j===0?-.62-.36*walk-.4*k:.078*sin(u),j===0?.13+.43*k-.24*walk+.10*cos(u)*wind:.2*sin(u)*wind+.08*sin(t-j*.6)*walk,'YZX');
  }
  const pitch=.258+.025*breath+.04*walk*cos(t*2);
  rifle.rotation.set(-.08*(1-aim),mix(-.41-.03*sin(a),-.915,aim),mix(pitch,.005,aim),'YZX');
  rifle.position.set(-5.55+7.6*aim,21+mix(.4,.055,aim)*breath+.55*walk*cos(t*2)+9.42*aim,9.2+6.06*aim);
  palms[0].position.set(-.8,-1.12,0);palms[1].position.set(10.6-5.36*aim,-1.12,0);
  for(const [j,b] of legs.entries()){
   const s=b.s;
   const hand=palms[j].position.clone().applyQuaternion(rifle.quaternion).add(rifle.position);
   reach(b.sleeve,b.cuff,V(s*(9-.85*aim),27+1.2*aim,(s===1?3.65:2.65)*aim),hand,V(s*(.78+.26*aim),-1,-.28),7.35,9.25,7.2,9.4);
   const sway=walk*swing*s,lift=walk*max(0,s*cos(t));
   const sole=V(s*(5.18+.65*aim)-pelvis.position.x,3+lift*3.1-rise,1.1*s*(1-walk)+6.08*sway+aim*s*2.15);
   const hip=V(s*4.38,14.35,.35*s);
   reach(b.thigh,b.shin,hip,sole,V(s*.14,0,1),6.15,5.55,6.1,5.35);
   b.shoe.position.copy(sole);
   b.shoe.rotation.set(lift*(.1-sway*.3),s*(.16-.09*walk),0,'YXZ');
  }
  rig.updateMatrixWorld(true);
 }
 pose();return {rig,pose,pelvis,torso,head,eyes,legs,rifle,scarf,palms};
}
