import {T,V,group,vox} from '../art/hunter/voxel.mjs';
import {reach} from '../art/hunter/model.mjs';
import {villager} from './resident-poses.mjs';
import {Blocks,WOOD,LAMP} from './blocks.mjs';
import {atan2,hypot,sin,cos,clamp,damp,smooth,floorY,obstacle} from './land.mjs';

// Keep the green brim, golden feather and forked moustache of the shop's
// pixel portrait. The resident rig supplies the gaze and speaking poses.
function outfitter(node){
 const {rig,animate}=villager({look:2,person:2});
 rig.name='태수';rig.rotation.y=0;node.add(rig);
 const waist=rig.getObjectByName('Waist'),head=rig.getObjectByName('Head');
 const cap=rig.getObjectByName('Hat');
 cap.removeFromParent();cap.geometry.dispose();
 const russet='a63323',red='da5030',tan='d8994c',wheat='efbe6a',cream='ffe0a0',brown='724029';
 const forest='273731',pine='345144',moss='527451',leaf='82a455',gold='ffbd39';
 const hat=vox(head,'깃털 모자',0,.026,0,1.009);
 hat.b(-15,8,-13,15,9,15,forest,8).b(-15,9,-13,15,10,15,pine,8)
    .b(-13,10,-12,13,11,13,moss,7).b(-11,11,-11,11,13,11,'bd6920',6)
    .b(-10,13,-10,10,16,10,pine,5).b(-8,16,-8,8,18,8,moss,4)
    .b(-7,18,-7,7,19,7,leaf,4).b(-8,12,9,6,13,11,gold)
    .b(4,11,9,8,15,12,brown,1).b(5,12,11,7,14,13,gold);
 for(let j=0;j<10;j++){
   const x=5+Math.floor(.79*j),y=13+j;
   hat.b(x,y,8,x+3,y+1,11,j>7?wheat:'e98728').at(x+1,y,11,j%3?gold:'fff089')
 }
 hat.b(12,22,8,16,23,11,'fff089');
 hat.build();
 const beard=vox(head,'흰 수염',0,0,.065,.5);
 for(const s of [-1,1]){
   const x=s<0?-14:4;
   beard.b(x,0,15,x+10,3,20,'ffdb99',2)
    .b(x+2,2,17,x+8,4,20,'fff0c5',1)
    .b(s<0?-14:9,-3,13,s<0?-9:14,2,19,'dea374',1)
    .b(s<0?-12:5,11,15,s<0?-5:12,13,18,'ffdb99',1)
 }
 beard.b(-9,-5,14,9,-1,19,'dea374',2).b(-7,-8,12,7,-4,18,'ae7960',2)
   .b(-5,-7,16,5,-4,19,'ffdb99',1).b(-3,-9,14,3,-6,17,'dea374',1).build();
 for(const sleeve of waist.children){
   const cloth=sleeve.children[0];
   if(!cloth||!['Sleeve','Cuff'].includes(cloth.name))continue;
   const a=cloth.geometry.attributes.color.array;
   for(let i=0;i<a.length;i+=3){a[i]*=1.86;a[i+1]*=1.14;a[i+2]*=.41}
 }
 const apron=vox(waist,'가죽 앞치마',0,.031,.022,1.014);
 apron.b(-8,-2,6,8,10,9,'6a3524',1).b(-6,7,7,6,13,9,'874429')
   .b(-7,1,8,7,6,10,'a8552c',1).b(-7,5,9,7,6,10,tan)
   .b(-2,3,9,2,6,11,brown).b(-1,4,10,1,6,11,wheat);
 for(const x of [-7,4]){
   apron.b(x,9,7,x+3,16,9,'ac6237').b(x,11,8,x+3,13,10,tan)
    .at(x+1,12,9,cream)
 }
 for(let x=-6;x<=6;x+=2)apron.at(x,8,9,wheat);
 apron.b(-10,12,-6,10,16,8,pine,3).b(-8,14,-6,8,17,8,russet,3).b(-6,14,6,5,16,10,red,2)
    .b(1,12,8,4,16,10,russet).b(2,14,9,4,16,11,red)
    .b(-6,8,9,-4,10,10,'44625a').b(-6,9,9,-4,10,10,'66a48c').build();
 const arms=[-1,1].map((side,i)=>{
   const joint=name=>waist.children.filter(o=>o.name===name)[i];
   return {side,upper:joint('Upper'),lower:joint('Lower'),palm:joint('Palm'),
     shoulder:V(side*9,12,0),elbow:V(side*.73,-1,-.68),target:V()}
 });
 // One hand holds a folded sample, the other rests at the open ledger.
 vox(arms[0].palm,'견본 가죽',0,0,0,.5)
   .b(-6,-3,6,7,7,8,'723623').b(-5,-4,7,6,5,9,'bf6a36')
   .b(-4,-5,8,4,-3,9,tan).b(-5,4,6,6,6,9,wheat)
   .b(-4,6,-1,6,7,8,tan).at(-3,3,9,cream).at(-1,2,9,cream).build();
 let gaze=0,busy=0;
 const inverse=new T.Matrix4();
 return (t,dt,dx,dz,d,trading)=>{
   const attention=trading?1:(1-smooth(4,9,d))*smooth(-1,.1,dz);
   gaze=damp(gaze,attention*clamp(atan2(dx,dz),-1.23,1.23),7,dt);
   busy=damp(busy,trading?1:0,6,dt);
   // Keep the feet behind the counter. Follow the customer with the head
   // first, then let the shoulders catch up as the merchant greets them.
   animate(t,dt,gaze*.22,24,trading);
   const lift=(.5-.5*cos(t*1.32))**3;
   head.rotation.y+=gaze*.78;
   head.rotation.x+=(1-attention)*(.19+.13*lift);
   waist.updateMatrix();rig.updateMatrix();
   inverse.multiplyMatrices(rig.matrix,waist.matrix).invert();
   for(const {side,upper,lower,palm,shoulder,elbow,target} of arms){
     const present=lift*(1-busy)+busy*(.61+.24*sin(t*3.1));
     if(side<0)target.set(-.31+.11*present,1.039+.221*present,.474+.048*present);
     else target.set(.267+.049*sin(t*1.1),1.056+.012*cos(3*t)+.057*busy,.527+.037*sin(t*2.1));
     target.applyMatrix4(inverse);
     reach(upper,lower,shoulder,target,elbow,7.8,7.8,7.7,7.5);
     palm.position.copy(target);
     palm.rotation.set(-.15-.13*present,-.14*side,.11*side+.058*sin(t*1.72))
   }
 }
}

function stall(node,material){
 const b=new Blocks(node,material,'가죽 매입상',0);
 const bark=0x563128,oak=0x91502b,grain=0xb7753e,seal=0xa53a27,
   tan=0xd29551,gold=0xe8ae54,cream=0xffde9f,iron=0x30313a,steel=0x577275;
 const box=(x,y,z,w,h,d,c,wind=0,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 // Four rope-bound posts. The roof slopes down towards the customer.
 for(const s of [-1,1])for(const rear of [false,true]){
   const x=s*1.133,z=rear?-.51:.739,h=rear?2.84:2.57;
   box(x,-.25,z,.139,h+.36,.134,bark);
   box(x-.017,.02,z+.068,.061,h,.012,oak);
   for(const y of [.15,.82,h-.12])for(let j=0;j<3;j++)box(x,y+j*.046,z,.165,.039,.166,j===1?tan:grain);
   box(x,h,z,.184,.068,.19,gold)
 }
 box(0,2.465,.736,2.67,.124,.14,bark);
 box(0,2.737,-.51,2.68,.114,.14,bark);
 for(let i=-6;i<=6;i++){
   const x=i*.22,c=i%2?0x245256:0x366a67;
   for(let j=0;j<10;j++){
     box(x,2.858-j*.041,-.77+.194*j,.224,.078,.204,c)
   }
   const drop=.176+(i%2?.076:.02);
   box(x,2.52-drop,1.004,.224,drop+.027,.059,c,.014);
   box(x,2.52-drop,1.035,.22,.041,.036,gold,.014);
   box(x,2.485,1.046,.224,.049,.034,cream,.009)
 }
 // Split red pennants carry the pale silhouette of a stretched hide.
 for(const s of [-1,1])for(let j=0;j<9;j++){
   const x=s*1.14,y=2.54-j*.052;
   box(x,y,1.065,.366,.055,.042,seal,.004*j);
   const width=[0,5,4,3,3,4,5,0,0][j];
   if(width)box(x,y,1.092,width*.046,.053,.023,cream,.004*j);
   if(j===8)box(x,y,1.092,.368,.053,.023,gold,.004*j)
 }
 // A full spotted pelt stretches between two pegs at the back.
 box(0,1.925,-.502,2.37,.108,.114,oak);
 box(0,.338,-.505,2.38,.115,.238,grain);
 const widths=[6,8,7,6,5,5,6,6,6,5,5,6,7,8,6,4,2];
 for(const [i,w] of widths.entries()){
   const y=1.844-i*.079;
   box(-.808,y,-.387,w*.085,.084,.076,i<2?oak:grain,.002*i);
   box(-.808,y,-.346,w*.055,.082,.024,i<13?0xc98240:tan,.002*i);
   for(const s of [-1,1]){
     const x=-.808+s*w*.039;
     box(x,y,-.347,.063,.082,.036,cream,.002*i);
     if(i>2&&i<12&&(i+s)%3!==0)box(-.808+s*(.084+.039*cos(i*4)),y,-.326,.047,.047,.024,cream,.002*i)
   }
 }
 for(const x of [-1.028,-.588])box(x,1.851,-.405,.045,.171,.228,gold);
 // An upright walnut rifle with a brass-banded scope and leather sling.
 box(.831,.44,-.399,.203,.541,.194,oak);
 box(.839,.436,-.386,.268,.07,.221,iron);
 box(.791,.732,-.355,.161,.674,.156,grain);
 box(.878,.839,-.344,.114,.517,.181,iron);
 box(.865,1.311,-.348,.067,.829,.091,steel);
 for(const y of [1.29,1.47,2.031])box(.864,y,-.345,.106,.048,.121,gold);
 for(const y of [.964,1.158])box(.965,y,-.345,.154,.051,.062,iron);
 box(1.02,.851,-.339,.082,.516,.106,steel);
 for(const y of [.846,1.248])box(1.02,y,-.336,.121,.118,.14,iron);
 for(const y of [.873,1.294])box(1.02,y,-.331,.125,.031,.147,gold);
 for(let i=0;i<10;i++)box(.729-.123*sin(i*.34),.577+.073*i,-.373,.052,.087,.062,bark);
 // Blanket, bound ledger, pencil and folded skins on the cedar counter.
 for(let j=0;j<4;j++)box(0,.799,.461+j*.14,2.418,.095,.137,j%2?grain:oak);
 box(0,.65,.84,2.38,.174,.114,bark);
 box(0,.733,.899,2.36,.072,.019,tan);
 box(0,.898,.684,1.046,.018,.561,0x345153);
 box(0,.511,.958,1.046,.399,.046,0x345153);
 for(const x of [-.426,.426])box(x,.51,.986,.042,.394,.019,gold);
 for(let j=-4;j<=4;j++)box(j*.076,.458,.964,.024,.061,.044,cream,.016);
 box(.064,.914,.718,.543,.036,.355,bark);
 for(const s of [-1,1]){
   box(.064+s*.125,.946,.718,.239,.019,.327,cream);
   for(let j=0;j<4;j++)box(.064+s*.125,.965,.645+.048*j,.145-.016*(j%2),.004,.013,j?oak:seal)
 }
 box(.358,.916,.715,.024,.023,.314,seal);
 for(let j=0;j<3;j++){
   const u=-.782+.022*sin(3*j);
   box(u,.894+j*.091,.681,.528,.098,.436,j===0?bark:j===1?grain:oak);
   box(u,.919+j*.091,.901,.478,.047,.025,j===1?cream:tan)
 }
 for(const x of [-.919,-.64])box(x,.89,.683,.046,.299,.494,bark);
 // Twin pans suspended from a narrow balance beam.
 box(.782,.892,.687,.319,.053,.242,bark);
 box(.782,.94,.687,.04,.536,.049,tan);
 box(.782,1.383,.693,.616,.043,.062,gold);
 box(.782,1.351,.736,.096,.102,.068,bark);
 box(.782,1.383,.776,.036,.036,.019,cream);
 for(const side of [-1,1]){
   const x=.782+.236*side;
   box(x,1.37,.702,.041,.043,.194,gold);
   for(const z of [.618,.787])box(x,1.117,z,.018,.268,.017,grain);
   box(x,1.104,.697,.211,.031,.201,gold);
   box(x,1.079,.697,.157,.026,.152,oak);
   for(let j=0;j<(side===1?3:1);j++)box(x,1.135+j*.025,.702,.098,.027,.081,j%2?tan:cream)
 }
 // A paper lantern stays readable in the rain and after sunset.
 box(-1.29,2.055,.885,.024,.47,.024,bark);
 box(-1.29,1.8,.885,.212,.264,.213,0xffac43,0,LAMP);
 box(-1.29,1.826,.889,.221,.201,.224,0xffd676,0,LAMP);
 for(const y of [1.768,2.051])box(-1.29,y,.885,.251,.052,.257,iron);
 box(-1.29,1.622,.884,.052,.148,.052,seal,.026);
 b.flush()
}

export function trader(view,s){
 const x=s.trader.x/8,z=s.trader.y/8,y=floorY(x,z);
 const node=group(view.scene,'태수의 가죽 가게',x,y,z);
 const solids=[
   {x,z,r:.354,top:y+2.06},{x,z:z+.666,w:1.206,h:.281,top:y+.945},
   {x:x-.804,z:z-.442,w:.335,h:.115,top:y+2.016},
   {x:x+.845,z:z-.442,w:.295,h:.115,top:y+2.141}
 ];
 for(const side of [-1,1])for(const dz of [-.51,.739])
   solids.push({x:x+side*1.133,z:z+dz,r:.081,top:y+2.59});
 for(const body of solids){body.floor=y-.22;body.hidden=true;obstacle.push(body)}
 let pose;
 return (dt=0)=>{
   const dx=s.hero.x/8-x,dz=s.hero.y/8-z,d=hypot(dx,dz);
   node.visible=!s.tutorial&&d<72;
   for(const body of solids)body.hidden=!node.visible;
   if(!node.visible)return;
   if(!pose){
     stall(node,view.material);pose=outfitter(node);
     view.shadow(x,z+.24,1.64,1.26,.69);
     view.shadow(x,z+.65,1.39,.46,.76);
     view.maskTex.needsUpdate=true
   }
   pose(s.now,dt,dx,dz,d,!!s.market)
 }
}
