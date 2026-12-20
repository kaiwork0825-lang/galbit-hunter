import {T,V,vox,group} from '../art/hunter/voxel.mjs';
import {max,sin,cos,smooth} from './land.mjs';
import {herbShape,plantTitle} from './herb-shape.mjs';

// A small field book in the same hand camera as the knife and canteen.
// The paper is redrawn only when its owner changes, never once per frame.
function cover(root){
 const book=group(root,'가죽 채집첩');
 const p=vox(book,'가죽과 황동 고리',0,0,0,.004);
 p.b(-42,-29,-4,42,29,-2,'48281e',3).b(-41,-28,-3,41,28,-1,'864629',2);
 for(const side of [-1,1]){
   const x=side>0?1:-39;
   p.b(x,-27,-1,x+38,27,1,'9e764c').b(x,-26,0,x+38,26,2,'ddb478');
   for(let j=0;j<5;j++)p.b(x,-24+10*j,1,x+38,-23+10*j,2,'f4d594');
   for(let i=0;i<16;i++)p.b(side*40,-23+i*3,-1,side*40+1,-22+i*3,0,'e89f55')
 }
 p.b(-2,-28,-3,2,28,3,'633420',1);
 for(let j=-3;j<=3;j++){
   p.b(-3,7*j-1,2,3,7*j+1,3,'a66524');
   p.b(-2,7*j,3,2,7*j+1,4,'ffcc67')
 }
 p.b(-27,-32,0,-23,-24,2,'ab3f22').b(-26,-31,2,-24,-27,3,'f7b738');
 p.b(-37,24,1,-26,29,2,'44756b').b(-36,27,2,-31,28,3,'adc270');
 p.build();
 const paper=document.createElement('canvas');paper.width=480;paper.height=344;
 const g=paper.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;
 const map=new T.CanvasTexture(paper);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.anisotropy=4;
 const sheet=new T.Mesh(new T.PlaneGeometry(.312,.208),
   new T.MeshStandardMaterial({map,roughness:.96}));
 sheet.position.set(0,0,.00867);sheet.name='현장 채집 기록';book.add(sheet);
 function page(sample){
   const {card,plant,site}=sample;
   const region=Districts.areas[card.zone].name;
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const ink='#44291c',pale='#b68a57',rust='#953d22',leaf='#345544';
   const label=(t,x,y,size,w,c=ink,bold=false)=>{
     g.fillStyle=c;g.textBaseline='middle';g.textAlign='center';
     g.font=(bold?'bold ':'')+size+'px Galmuri,monospace';g.fillText(t,x,y,w)
   };
   rect(0,0,480,344,'#ffe7b8');
   for(let j=0;j<2;j++){
     const x=j*245;
     rect(x+7,7,222,331,'#edc791');rect(x+9,9,218,327,'#ffe4b6');
     rect(x+18,58,201,2,pale);
     for(let k=0;k<9;k++)rect(x+17,88+k*27,202,1,'#edcc9a')
   }
   rect(227,0,26,344,'#c89e63');
   rect(232,0,16,344,'#a67044');
   rect(17,17,202,35,'#67402a');
   label(region,117,35,22,190,'#ffe496',true);
   label(card.name,119,89,23,201,ink,true);
   rect(32,110,176,2,pale);
   g.save();g.translate(119,176);
   Footprints.draw(g,{x:0,y:0,kind:card.kind,dx:site.dx,dy:site.dy},79,['#5f361e','#ab7347','#422317','#f9de9b']);
   g.restore();
   label(Fauna.species[card.kind].name,117,252,24,180,leaf,true);
   label(card.who+'에게 전달',117,299,19,190,ink);
   label(plant?'식생 기록':'현장 표본',361,34,22,188,rust,true);
   label(plant?plantTitle(card.kind):'표본 봉투',362,309,18,184,leaf,true);
   rect(301,284,118,1,pale);
   map.needsUpdate=true
 }
 const strips=[];
 for(const [i,x,y] of [[0,.077,-.035],[1,.074,.044]]){
   const tape=group(book,'종이 띠 '+(i+1),x,y,.021);
   vox(tape,'밀랍 종이',0,0,0,.0019).b(-15,-3,0,15,3,1,'d3a456')
      .b(-14,-2,1,14,3,2,'fce7a2').b(12,-2,2,14,3,3,'dfb169').build();
   tape.rotation.z=i?.082:-.138;strips.push(tape)
 }
 return {book,page,strips}
}

function parcel(root){
 const node=group(root,'종이 표본 봉투');
 vox(node,'접어 넣은 종이',0,0,0,.0027)
   .b(-17,0,0,17,40,3,'ac6936',1).b(-16,1,2,16,40,4,'e2ad65')
   .b(-15,2,3,15,37,5,'f4ce80').b(-17,2,5,17,4,6,'c98344')
   .b(-16,28,5,16,40,6,'9e6231').b(-16,29,6,16,40,7,'ffdf99')
   .b(-14,27,6,14,31,7,'f2c478').b(-12,7,5,12,24,6,'fff2bb')
   .b(-9,10,6,6,11,7,'aa784a').b(-9,13,6,9,14,7,'aa784a')
   .b(-9,16,6,3,17,7,'aa784a').b(-11,20,6,11,22,7,'466752').build();
 const seal=group(node,'밀랍 봉인',0,.073,.019);
 vox(seal,'붉은 밀랍',0,0,0,.0018).b(-8,-8,0,8,8,2,'82291f',5)
   .b(-7,-7,2,7,7,4,'bd4021',4).b(-3,-3,4,3,2,5,'eea14b',2)
   .b(-5,2,4,-3,4,5,'ed9639').b(-2,3,4,0,5,5,'ed9639').b(1,3,4,3,5,5,'ed9639').build();
 return {node,seal}
}
function cutLeaf(root,kind){
 const node=group(root,plantTitle(kind));
 const leaf=vox(node,'뜯긴 가장자리',0,0,0,.00381);
 herbShape(kind,(x,y,z,w,h,d,c)=>leaf.b(x,y,z,x+w,y+h,z+d,c.toString(16).padStart(6,'0')));
 leaf.build();
 return node
}
export function pressbook(root,left,right){
 const rig=group(root,'현장 채집'),{book,page,strips}=cover(rig);
 const envelope=parcel(book),cuts=new Map();
 envelope.node.visible=false;
 const inverse=new T.Quaternion();
 const pos=V(),rot=new T.Quaternion(),orientation=new T.Euler(),to=V();
 let previous,spec;
 const grip=(hand,where,angles,closed=true)=>{
   pos.copy(where).applyQuaternion(book.quaternion).add(book.position);
   rot.setFromEuler(angles).premultiply(book.quaternion);
   hand.place(pos,rot,closed)
 };
 return (sample,s)=>{
   if(!(rig.visible=!!sample))return;
   const {time:t,plant,card,ready}=sample;
   if(previous!==sample){
     if(spec)spec.visible=false;
     if(plant&&!cuts.has(card.kind))cuts.set(card.kind,cutLeaf(book,card.kind));
     spec=plant?cuts.get(card.kind):envelope.node;
     page(sample);previous=sample
   }
   const rise=smooth(.245,1.281,t),exit=smooth(2.588,3.139,t);
   const reach=smooth(0,.593,t),lift=smooth(.593,1.177,t),lay=smooth(1.301,1.818,t);
   const press=smooth(1.741,1.937,t)*smooth(2.203,1.996,t);
   const retreat=smooth(2.249,2.667,t);
   const w=.006*sin(1.77*s.t)+s.walk*.008*cos(1.367*s.stride);
   book.position.set(-.032+w-.115*(1-rise)+.094*exit,-.045-.377*(1-rise)-.386*exit+.63*w,
     -.424-.047*(1-rise)-.094*exit);
   book.rotation.set(-.206-.427*(1-rise)+.033*press-.56*exit,.093+.243*(1-rise),.037-.128*(1-rise)+w*1.9+.26*exit,'YXZ');
   book.updateMatrixWorld();
   grip(left,to.set(-.187,-.064,.001),orientation.set(.018,.177,.172,'YXZ'),'edge');
   spec.visible=ready;
   const baseY=plant?-.069:-.055;
   const X=.079+.127*(1-lay)+.039*(1-lift);
   const Y=baseY+.023*(1-lay)-.154*(1-lift);
   const Z=.011+(1-lay)*(.078-.102*(1-lift));
   spec.position.set(X,Y,Z);
   if(lift<1)spec.position.lerp(pos.set(.137,-.279,-.546).sub(book.position).applyQuaternion(inverse.copy(book.quaternion).invert()),1-lift);
   spec.rotation.set(-.114*(1-lay),-.216*(1-lay),(.389+.078*sin(t*6))*(1-lay),'YXZ');
   envelope.seal.visible=!plant&&t>=1.864;
   for(let j=0;j<2;j++){
     const f=smooth(1.78+.32*j,1.99+.32*j,t);
     strips[j].visible=plant&&f>0;strips[j].scale.x=max(.01,f);
     strips[j].position.x=(j?.062:.076)-.026*(1-f)
   }
   const pinch=plant?.005:.019,flat=smooth(1.72,2.098,t);
   const bx=spec.position.x+.047+.005*flat+.23*retreat,by=spec.position.y+pinch+(plant?.064:.047)*flat-.215*retreat;
   const bz=spec.position.z+.007-.004*press+.079*retreat;
   to.set(bx,by,bz).applyQuaternion(book.quaternion).add(book.position);
   // Reach below the bottom of the view. A canceled reading simply
   // brings the empty hand out of view, with the sprig still on the bank.
   if(!ready)to.set(.232-.044*reach,-.354+.087*reach,-.294-.244*reach);
   orientation.set(-.082-.164*(1-lift),-.061+.056*lay,.069-.169*flat-.227*retreat,'YXZ');
   rot.setFromEuler(orientation).premultiply(book.quaternion);
   right.place(to,rot,'edge')
 }
}
