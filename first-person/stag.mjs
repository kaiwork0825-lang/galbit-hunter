import {calfShape,firstCoat} from './first-coat.mjs';
// Sika and water deer. Axes and scale match the hunter.
// +Y is up and +Z points from rump to nose. The origin stays between the hooves.
import {landHoof} from './cloven.mjs';
import {V,group,vox,PI,TAU,sin,cos,sqrt,min,max,abs,mix} from '../art/hunter/voxel.mjs';
const clamp=t=>min(1,max(0,t)),ease=t=>{const k=clamp(t);return k*k*(3-2*k)};
const round=Math.round,fl=Math.floor,S=[-1,1];
const autumn={
 ebony:'211923',ink:'33202a', umber:'52292a',wood:'743429',walnut:'863a23',rust:'a54822',
 coat:'bd5725',cinnamon:'d46928',chestnut:'e58331',ginger:'f19943',honey:'ffb354',
 cream:'ffd292',butter:'ffe6ac',pale:'fff1ca',white:'fff9e5',blush:'e68865',
 ear:'b54f3a',inside:'773336',hoof:'45302e', hoofTop:'64402d'
};
const hash=(x,y,z)=>((Math.imul(x+29,73427)^Math.imul(y+56,62197)^Math.imul(z+87,16831))>>>0)%97;
const section=(vals,p)=>{
 let i=1;while(i<vals.length-1&&p>vals[i][0])i++;
 const a=vals[i-1],b=vals[i],u=clamp((p-a[0])/(b[0]-a[0]));
 return a.slice(1).map((v,j)=>mix(v,b[j+1],u));
};
// The spotting is painted on the fur, including its stepped side faces.
// Our tracking clue is a large four-pointed star between the smaller flecks.
const dots=[[-16,32,1.45],[-12.7,34.5,1.15],[-10.5,29,1.18],[-14,25.5,1.05],
  [-8,34,1],[-8.5,24.5,1.25],[-1,25.6,.86],[1.6,33.1,1.28],[3.2,28.7,1.35],
  [7.4,34.3,1.2],[8.5,30.5,.95],[11.1,32.4,.82]];
function flank(z,y,star,C){
 const dx=abs(z+4.5),dy=abs(y-30);
 if(star&&((dx<=.57&&dy<=4.1)||(dx<=3.95&&dy<=.55)||dx+dy<2.65))return dx+dy<2?C.white:C.butter;
 for(const [u,v,r] of dots)if(((z-u)/r)**2+((y-v)/(r*.88))**2<1.12)return y<v?C.cream:C.pale;
}
function barrel(chest,C,kind,coatID,young){
 const coat=vox(chest,'Copper_Pelt');
 const profile=[[-21,28,32,2],[-20,24,35,4.8],[-17,21,37,7.6],[-13,20,38,8.6],
   [-9,21,37.7,8.3],[-5,20.4,37.2,7.6],[-1,19.7,37.4,7.85],
   [5,18.2,38,8.65],[9,18,38.6,8.6],[13,18.5,38.5,7.65],
   [16,21,36,6.3],[18,24,34,4.5],[19,26,31,2.1]];
 for(let z=-21;z<19;z++){
  let [low,top,r]=section(profile,z+.5);
  if(young){low+=1.51;top-=.54;r*=.865}
  for(let y=fl(low);y<top;y++){
   const t=(y+.5-low)/(top-low);if(t<0||t>1)continue;
   const w=round(r*Math.pow(max(0,1-abs(t*2-1)**2.75),.43));
   for(let x=-w;x<w;x++){
    const u=abs(x+.5),n=hash(fl(u*.5),fl(y*.5),fl((z+22)*.5)),v=t+(n<17?-.034:n>88?.028:0);
    let c=v<.12?C.wood:v<.28?C.rust:v<.47?C.coat:v<.7?C.cinnamon:v<.9?C.chestnut:C.ginger;
    if(u<1.1&&t>.89)c=C.coat;
    if(t<.175&&z>=-14&&z<11)c=t<.085?C.butter:C.cream;
    if(z<-16&&y>22&&y<34&&u<(33-y)*.4+3.3)c=y>31?C.cream:y<25?C.pale:C.butter;
    if(z<-17&&y<31&&u>6.4)c=C.walnut;
    if(z>14&&u<5&&t<.7)c=t<.36?C.cream:C.honey;
    const fleck=young?firstCoat(kind,z+.5,y+.5,u,t,C):kind==='deer'&&u>3.9&&flank(z+.5,y+.5,coatID==='star',C);
    if(coatID==='legend0'&&t>.74+.04*sin(z*.6)+.025*(n%3))c=t>.84?C.white:C.pale;
    coat.at(x,y,z,fleck||c);
   }
  }
 }
 coat.build();
 const tail=group(chest,'Flag',0,32.2,-18.4);
 vox(tail,'White_Tail').b(-3,-2,-4,3,3,1,C.coat,1).b(-3,-2,-6,3,2,-2,C.butter,1)
   .b(-2,0,-7,2,3,-3,C.cinnamon,1).b(-2,-1,-8,2,2,-4,C.pale,1)
   .b(-1,-1,-9,1,1,-7,C.white).b(-2,1,-6,2,3,-3,C.ginger,1).build();
 return tail;
}
function mantle(chest,C){
 const neck=group(chest,'Neck',0,30.8,10.3),v=vox(neck,'Bib');
 for(let y=-3;y<=21;y++){
   const [w,b,f]=section([[-3,6.8,-6.5,7],[2,7,-7,8.3],[7,6.1,-6,7.8],
     [11,5.2,-5,6.9],[15,4.65,-4,5.8],[19,4.4,-3.3,4.5],[22,4,-3.4,4]],y);
   for(let z=fl(b);z<f;z++)for(let x=-8;x<8;x++){
     const p=(z+.5-b)/(f-b),u=abs(x+.5);
     if(p<=0||p>1||u>w*(1-abs(p*2-1)**2.5)**.48)continue;
     let c=p<.13?C.walnut:p<.25?C.rust:p<.5?C.coat:p<.74?C.cinnamon:C.chestnut;
     if(p>.49&&p<.68&&y>6)c=C.chestnut;
     const flare=y>15?.68:y>10?.73:y>4?.81:.83;
     if(p>flare+(hash(0,fl(y/2),0)<38?.045:0))c=p>.9?C.pale:C.cream;
     if(p<.13&&u<1.8)c=C.wood;
     v.at(x,y,z,c);
   }
 }
 for(const [y,z] of [[4,-8],[7,-7],[10,-6],[13,-5]])v.b(-2,y,z,2,y+3,z+3,C.rust,1);
 v.build();
 return neck;
}

// Tapering beams in half-sized voxels, with a forward brow tine, a
// shorter fork and pale worn tips. Every branch grows out of a beam cell.
function crown(head,s,kind,coat){
 const rack=vox(head,'Antler_'+(s>0?'L':'R'),0,0,0,.5);
 const shades=coat==='legend0'?['883705','bd570b','e77b0a','ff9a12','ffbe33','ffdb5d','fff9b8']:
   coat==='legend3'?['77634d','988665','b9aa85','d3c19b','e8dabc','f7edcf','fffbe4']:
   kind!=='deer'?['3d3031','60433a','805d46','aa805c','caab80','dad1a2','ffedbf']:
   ['663621','844726','a8622d','c7843b','e8a253','ffca77','ffe3a0'];
 const sweep=path=>{
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],steps=Math.ceil(3*Math.hypot(...b.slice(0,3).map((q,k)=>q-a[k])));
   for(let i=0;i<=steps;i++){
    const [xx,yy,zz,r,shade]=a.map((v,k)=>mix(v,b[k],i/steps));
    const X=s*(xx*2),Y=yy*2,Z=zz*2,q=r*2;
    for(let x=fl(X-q);x<X+q;x++)for(let y=fl(Y-q);y<Y+q;y++)for(let z=fl(Z-q);z<Z+q;z++){
      const dx=(x+.5-X)/q,dy=(y+.5-Y)/q,dz=(z+.5-Z)/q;
      if(abs(dx)**3+abs(dy)**3+abs(dz)**3>1.1)continue;
      const k=round(shade+.54*dy+.27*dz-.32*s*dx);
      rack.at(x,y,z,shades[min(6,max(0,k))]);
    }
   }
  }
 };
 if(kind==='ibex'||kind==='mouflon'){
   // Ribbed alpine horns. The ram's spiral wraps below its ears before turning forward.
   const ram=kind==='mouflon',path=[];
   for(let j=0;j<=32;j++){
    const u=j/32,a=u*(ram?5.46:1.96),r=ram?11-6*u:21;
    path.push([3.5+(ram?10:6)*u,ram?4+r*sin(a):5+r*sin(a),
      ram?-6+r*cos(a):2-1.32*r*(1-cos(a)),
      (ram?3.55:2.34)*(1-.82*u)+(j%2?.28:0),1+4*u-(j%2?.74:0)]);
   }
   sweep(path);
 }else if(kind==='moose'){
   sweep([[3,5,-1,1.8,.6],[8,8,-2,1.8,1.5],[15,9,-1,1.6,2.4]]);
   const w=coat==='legend4'?1.23:1;
   for(let i=-9;i<=9;i++){
    const r=1-(i/10)**2;
    sweep([[11,8,-1,1.3,1.5],[15*w,9,i*.71-1,1.35,2.4],
      [(16+6*r)*w,10+5*r,i-2,1.2,3.65]]);
    if(i%3===0)sweep([[(16+6*r)*w,10+5*r,i-2,1.2,3.45],[(20+6*r)*w,13+6*r,i*1.3-2,1,4.5],
      [(21+6*r)*w,15+8*r,i*1.58-2,.6,6]]);
   }
 }else if(kind==='reindeer'){
   sweep([[3,4,-1,1.46,1],[7,10,-7,1.4,2],[12,19,-11,1.28,3],[13,25,-9,1.1,4],
     [13,28,-3,1,4.7],[12,29,4,.7,5.4],[12,32,6,.6,6]]);
   sweep([[6,8,-6,1.24,2],[6,11,1,1,3],[5,10,9,.92,4],[4,12,13,.6,6]]);
   sweep([[6,10,7,.93,4],[6,14,9,.65,6]]);
   sweep([[11,17,-10,1.14,3],[10,21,-6,.79,4],[10,23,0,.56,6]]);
   for(let i=0;i<3;i++)sweep([[13,26+i,-7+i*4,1,4],[14,30+i,-8+i*4,.8,5],[14,33+i,-7+i*4,.54,6]]);
 }else{
 sweep([[3.7,4.1,-1.3,1.62,.1],[4.5,7,-1.5,1.55,.65],[6.5,10,-3,1.34,1.7],
   [9,12.3,-5.9,1.16,2.3],[11.8,16,-7.4,1.0,3],[12.4,19.2,-7.8,.82,4],
   [11.5,22.2,-7.6,.55,5.8]]);
 sweep([[5.3,8.3,-2.2,1.16,1.85],[5.4,10,1.45,.98,2.65],[4.9,12.2,4.1,.77,4.2],[4.3,15.2,5.55,.54,6]]);
 sweep([[8.7,12.1,-5.6,1.12,2.2],[8,15.6,-3.7,.94,3.2],[7.3,18.5,-2.1,.73,4.3],[7.6,21.5,.7,.49,6]]);
 sweep([[11.7,15.9,-7.4,1.04,3.1],[14,17.7,-7.8,.86,4],[16.2,20.7,-8,.64,5],[16.7,22.6,-7.7,.49,6]]);
 }
 rack.build(undefined,false);
}
function portrait(chest,C,kind,coatID,young){
 const skull=group(chest,'Poll'),f=vox(skull,'Forehead');
 // Broad forehead and a tapered muzzle, lighter eye rings and two glossy
 // inset eyes. The muzzle sits forward of the chin so it reads head on.
 f.b(-6,-5,-5,6,6,6,C.coat,3).b(-7,-3,-5,7,5,6,C.cinnamon,3)
  .b(-6,-5,-3,6,4,7,C.chestnut,2).b(-5,-6,-1,5,-3,8,C.cream,2)
  .b(-6,4,-5,6,7,5,C.chestnut,3).b(-5,5,-3,5,7,5,C.ginger,2)
  .b(-4,4,3,4,6,7,C.ginger,1).b(-3,3,6,3,5,8,C.chestnut,1)
  .b(-4,-4,5,4,3,9,C.cinnamon,1).b(-4,-6,6,4,1,11,C.chestnut,2)
  .b(-4,-6,7,4,-2,12,C.butter,1).b(-4,-5,9,4,-2,13,C.butter,2)
  .b(-3,-4,8,3,0,12,C.ginger,1).b(-2,0,6,2,2,10,C.chestnut,1)
  .b(-2,-1,9,2,1,11,C.honey,1).b(-2,3,7,2,5,8,C.honey)
  .b(-1,2,7,1,4,8,C.ginger).b(-1,5,5,1,6,7,C.honey);
 for(const s of S){
   const box=(l,y,z,r,Y,Z,c,b=0)=>f.b(s<0?-r:l,y,z,s<0?-l:r,Y,Z,c,b);
   box(4,-3,1,7,3,5,C.chestnut,1);box(5,-3,0,7,-1,4,C.ginger,1);
   box(4,-2,4,6,4,7,C.cream,1);box(3,2,5,6,4,7,C.honey);
   box(4,3,4,7,4,6,C.honey);box(6,2,2,7,4,5,C.ginger);
   box(5,3,4,6,4,7,C.butter);box(6,1,0,7,2,2,C.ginger);
   box(5,-3,1,7,-2,3,C.honey);box(5,0,1,7,1,2,C.cream);
   box(4,-3,4,6,0,7,C.ginger,1);box(5,-2,3,7,-1,5,C.honey,1);box(4,-4,4,6,-3,6,C.butter,1);
   box(3,-5,7,5,-3,10,C.butter,1);
   box(4,5,-3,6,7,0,C.coat,1);box(1,1,6,3,4,8,C.chestnut,1);
   box(1,5,4,3,6,6,C.honey,1);
 }
 f.build();
 const snoot=vox(skull,'Velvet_nose',0,0,0,.5);
 snoot.b(-6,-7,21,6,-2,27,C.ink,2).b(-5,-6,23,5,-1,27,'4b3031',1)
   .b(-5,-6,22,5,-3,28,'291e27',2).b(-4,-7,24,4,-5,28,C.ebony,1)
   .b(-3,-8,24,3,-6,27,C.ink).b(-5,-5,26,-3,-3,28,'160f18')
   .b(3,-5,26,5,-3,28,'160f18').b(-3,-2,25,2,-1,27,'906252')
   .b(-1,-9,25,1,-7,26,C.wood).b(-3,-10,24,3,-9,26,C.walnut).build();
 const jaw=group(skull,'Jaw',0,-4.8,4);
 vox(jaw,'White_chin').b(-3,-2,-1,3,0,8,C.cream,1)
   .b(-3,-2,4,3,0,8,C.pale,1).b(-2,-1,7,2,0,9,C.white).build();
 const eyes=[],ears=[];
 for(const s of S){
   const id=s>0?'L':'R';
   const eye=group(skull,'Eye_'+id,s*5.32,.76,5.45);
   eye.rotation.y=s*.86;eye.rotation.z=-s*.065;
   const lid=vox(eye,'Kohl_'+id,0,0,0,.44);
   lid.b(-4,-3,-3,4,4,3,C.umber,1)
    .b(-3,-4,-1,3,4,3,'351f21',1).b(-3,-3,2,3,4,4,'241821',1)
    .b(-2,-2,3,2,3,4,'160f18').b(-2,-3,3,2,-2,4,'9f5124')
    .b(-2,1,3,0,3,4,C.white).at(-1,1,4,C.white).at(1,-1,3,'d98e43');
   if(s>0)lid.b(2,2,-1,5,4,2,C.umber,1);else lid.b(-5,2,-1,-2,4,2,C.umber,1);
   lid.build();eyes.push(eye);
   const ear=group(skull,'Ear_'+id,s*5.1,3.2,-2.35);
   const v=vox(ear,'Leaf_ear_'+id,0,0,0,.5);
   // Tall leaf-shaped ears with a camel edging, dark tip and warm interior.
   for(let y=0;y<23;y++){
    const [w]=section([[0,2.3],[5,4.8],[10,6],[15,4.8],[19,3.2],[22,1]],y);
    const h=round(w),bend=-round((y-9)**2/68),tip=y>18;
    v.b(-h,y,bend-3,h,y+1,bend+1,tip?C.wood:y<5?C.coat:C.rust,1)
     .b(-h,y,bend,h,y+1,bend+2,tip?C.walnut:C.honey);
    if(y>=3&&y<19)v.b(2-h,y,bend+1,h-2,y+1,bend+2,y<8?C.inside:y<14?C.ear:C.blush);
    if(y>7&&y<16)v.at(-s*2,y,bend+1,C.blush);
    if(y>4&&y<10)v.at(s*(h-2),y,bend+1,C.butter);
   }
   v.build();ears.push(ear);
   if(kind!=='waterdeer'){if(!young)crown(skull,s,kind,coatID)}
   else{
    ear.scale.set(1.1,1.34,1);
    if(!young)vox(skull,'Fang_'+id,s*3.2,-4.3,9,.5).b(-1,-7,-1,1,1,1,C.white)
      .b(-1,-9,-2,1,-5,0,C.butter).build();
   }
 }
 if(kind==='moose'){
   skull.scale.set(1.09,1.12,1.24);
   if(young)vox(skull,'Muzzle').b(-4,-6,7,4,0,13,C.walnut,2).b(-3,-5,11,3,-1,15,C.wood,1).build();
   else vox(skull,'Muzzle').b(-5,-7,6,5,1,13,C.walnut,2).b(-4,-6,11,4,-1,15,C.wood,2)
     .b(-3,-5,14,3,-2,16,C.ink,1).b(-2,-13,1,2,-4,5,C.wood,1)
     .b(-1,-15,2,1,-9,4,C.umber).build();
 }else if(!young&&kind==='ibex'){
   vox(skull,'Tuft').b(-2,-10,7,2,-5,11,C.wood,1).b(-1,-13,7,1,-9,10,C.ink,1).build();
 }
 return {skull,eyes,ears,jaw};
}

function buildLeg(rig,s,rear,C){
 const id=(rear?'Rear':'Fore')+(s>0?'L':'R');
 const top=group(rig,'Top_'+id),bone=group(rig,'Bone_'+id),
       shank=group(rig,'Shank_'+id),hoof=group(rig,'Fetlock_'+id);
 const v=vox(top,'Thigh_'+id);
 if(rear){
   v.b(-4,-7,-5,4,2,5,C.coat,2).b(-4,-6,-4,4,2,5,C.cinnamon,2)
    .b(-3,-10,-4,3,-5,4,C.rust,2).b(-3,-9,-3,3,-5,4,C.coat,1)
    .b(-2,-11,-2,2,-7,3,C.rust,1);
 }else{
   v.b(-3,-6,-4,3,3,5,C.coat,2).b(-3,-5,-3,3,2,4,C.cinnamon,1)
    .b(-3,-9,-3,3,-3,4,C.rust,2).b(-3,-8,-2,3,-4,3,C.coat,1)
    .b(-2,-11,-2,2,-7,3,C.rust,1);
 }
 v.build();
 const m=vox(bone,'Calf_'+id);
 m.b(-2,-9,-2,2,1,2,C.walnut,1).b(-2,-7,-2,2,1,2,C.rust,1)
  .b(-2,-8,0,2,0,2,C.coat,1).b(-2,-11,-2,2,-7,2,C.wood,1)
  .b(-1,-11,1,1,-6,2,C.cinnamon);
 if(rear)m.b(-2,-7,-3,2,1,2,C.rust,1).b(-2,-10,-3,2,-8,2,C.walnut,1);
 m.build();
 vox(shank,'Stocking_'+id,0,0,0,.5)
  .b(-3,-3,-4,3,3,4,C.walnut,2).b(-3,-18,-3,3,0,3,C.wood,1)
  .b(-3,-14,-3,3,-3,3,C.walnut,1).b(-2,-13,2,2,-4,3,C.coat)
  .b(-3,-20,-3,3,-14,3,C.umber,1).b(-4,-19,-4,4,-16,3,C.wood,2)
  .b(-2,-17,2,2,-15,3,C.cream).build();
 const foot=vox(hoof,'Split_hoof_'+id,0,0,0,.5);
 foot.b(-3,-3,-3,3,2,4,C.umber,1).b(-4,-5,-3,4,-2,5,C.hoofTop,2)
  .b(-4,-6,-3,4,-4,7,C.ebony,2).b(-4,-5,0,4,-2,6,C.hoof,1)
  .b(-3,-5,4,3,-3,7,'593834',1).b(-1,-6,4,0,-3,7,C.ebony)
  .b(-3,-3,4,0,-2,5,'996444').build();
 return {id,s,rear,top,bone,shank,hoof};
}
const down=V(0,-1,0);
function align(g,a,b,len){
 const line=b.clone().sub(a);g.position.copy(a);
 g.scale.y=line.length()/len;g.quaternion.setFromUnitVectors(down,line.normalize());
}
function stride(leg,chest,u,w,g,l,fold,swim,support,slope){
 const {s,rear,top,bone,shank,hoof}=leg;
 const hip=V(4.75*s,rear?29.7:29,rear?-12:10.9)
   .applyQuaternion(chest.quaternion).add(chest.position);
 // A four-beat lateral walk. Each foot is planted for 62% of its cycle
 // and advances in a curved arc, bending the wrist or hock on the way.
 const run=slope?.run||0,stance=slope?.stance||.62;
 const q=(u+(s===1?.5-.405*run:0)+(rear?.19+.16*run:0))%1;
 const swing=clamp((q-stance)/(1-stance)),lift=sin(PI*swing);
 const pace=q<stance?.5-q/stance:ease(swing)-.5;
 const slack=(1-w)*(s*(rear?2.1:2.35));
 const kick=(rear?-.56:.32)*lift;
 const reach=slope?mix(slope.length,slope.bound,run)*stance/slope.k:16;
 let z=(rear?-13.25:12.42)+slack+pace*reach*w+
            g*(rear?-.85:-.85+s*.46)+l*(s===-1&&!rear?2.1:0);
 let px=s*(rear?5.3:5.1)+s*g*.68;
 if(slope){
   const contact=landHoof(leg,slope,px,z,hip,w,q,swing);
   px=contact.side;z=contact.along;support=contact.support
 }
 const y=3+support+w*(rear?3.8:4.45)*lift+l*(!rear&&s===-1?4.6:0)+fold*(rear?6+s:9+s);
 // Bring the hooves in first. Solve hip, knee and ankle against the
 // new position so that every segment stays joined during a fall.
 const stroke=TAU*q;
 const treadY=mix(y,8+2.77*sin(stroke)+1.31*cos(stroke),swim);
 const treadZ=mix(z,(rear?-16:12)+5.22*cos(stroke),swim);
 const foot=V(px,treadY,treadZ+fold*(rear?4+s:-3-s));
 const hock=foot.clone().add(V(.2*s,9.15-w*lift*1.95-fold*2.5,rear?-2.2+kick*w-3*fold:.25+w*lift*2.9+5*fold));
 if(slope){
   // Let the fetlock follow a reaching leg instead of lengthening
   // only the thigh when a toe lands below the animal.
   const span=foot.distanceTo(hip),reach=clamp((span-23.8)/9.28);
   const t=min(.892,reach*.92);
   const point=hip.clone().sub(foot).multiplyScalar((9.23+1.32*reach)/max(1,span)).add(foot);
   hock.lerp(point,t);
   hip.lerp(foot,clamp((span-31)/max(1,span))*.694)
 }
 const line=hock.clone().sub(hip),len=line.length();line.normalize();
 const pole=V(s*.11,0,rear?1:-1);
 pole.addScaledVector(line,-line.dot(pole)).normalize();
 const high=rear?9.8:8.43,low=rear?10.34:8.53;
 const along=(len*len+high*high-low*low)/(2*len);
 const bend=min((rear?5.05:1.8)+lift*w*2.6+fold*5.1,sqrt(max(rear?8.9:.6,high*high-along*along)));
 const joint=hip.clone().addScaledVector(line,along).addScaledVector(pole,bend);
 align(top,hip,joint,10);align(bone,joint,hock,10);align(shank,hock,foot,9.4);
 hoof.position.copy(foot);hoof.rotation.set(w*lift*(.52-.65*swing)+l*(!rear&&s===-1?.4:0)+.31*fold,s*.08,0,'YXZ');
}

// Build a single master per coat. Clones share the expensive voxel meshes,
// while every animal keeps its own skeleton and animation clock.
export function stag(kind,coatID,young=false){
 const rig=group(null,kind),chest=group(rig,'Chest');
 const [wood,walnut,coat,chestnut,cream]=Fauna.ramp(kind,coatID);
 const C=coatID==='star'?autumn:{...autumn,wood,walnut,coat,chestnut,cream,
   rust:walnut,cinnamon:coat,ginger:chestnut,honey:cream};
 barrel(chest,C,kind,coatID,young);
 const neck=mantle(chest,C);
 if(kind==='moose'||kind==='reindeer'){
   const moose=kind==='moose';
   neck.scale.set(moose?1.4:1.19,moose?.82:.94,1.2);
   const tuft=vox(neck,'Mane');
   for(let i=-5;i<=5;i++){
    const l=moose?C.walnut:C.pale;
    tuft.b(i,-5-Math.abs(i%2),6,i+1,11,10-~~(abs(i)/2),l);
    tuft.b(i,8,5,i+1,16,8,moose?C.coat:C.cream);
    tuft.b(i,-2,-10,i+1,12-i%2,-4,moose?C.rust:C.wood);
   }
   tuft.build();
   if(young)neck.getObjectByName('Mane').scale.set(.76,.74,.77);
 }else if(kind==='ibex'||kind==='mouflon'){
   neck.scale.set(1.19,.7,1.11);
   chest.getObjectByName('Copper_Pelt').scale.x=1.1;
 }
 portrait(chest,C,kind,coatID,young);
 for(const rear of [false,true])for(const s of S)buildLeg(rig,s,rear,C);
 if(young)calfShape(rig);
 return rig
}
export function poseStag(rig){
 const get=name=>rig.getObjectByName(name);
 const chest=get('Chest'),neck=get('Neck'),skull=get('Poll'),jaw=get('Jaw'),tail=get('Flag');
 const pair=n=>[get(n+'_R'),get(n+'_L')];
 const eyes=pair('Eye'),ears=pair('Ear');
 const water=rig.name==='waterdeer',heavy=rig.name==='moose',ram=rig.name==='mouflon';
 const mountain=ram||rig.name==='ibex',caribou=rig.name==='reindeer';
 const young=rig.userData.young;
 const pace=(heavy?.72:caribou?.89:mountain?1.14:1)*(young?1.156:1);
 const nose=get('Velvet_nose'),bib=get('Bib'),lip=V();
 const legs=[false,true].flatMap(rear=>S.map(s=>{
   const id=(rear?'Rear':'Fore')+(s>0?'L':'R');
   return {s,rear,top:get('Top_'+id),bone:get('Bone_'+id),shank:get('Shank_'+id),hoof:get('Fetlock_'+id)}
 }));
 // Follow the animal's own feeding and warning transitions. Crossing the
 // same threshold on many render passes must only produce one sound.
 let last=-1,pluck=-10,sniff=-10,feeding=false,listening=false;
 function cue(t,g,a,w,state,fold){
  const dt=t-last;
  last=t;
  const crop=state==='graze'&&a<.2&&w<.2;
  const hear=state!=='run'&&state!=='flee'&&w<.65;
  if(dt<0||dt>.3||state==='dead'||fold){
   pluck=sniff=-10;
   feeding=crop&&g>=.82;listening=a>=.55;
   return
  }
  if(!dt)return;
  if(!crop||g<.6)feeding=false;
  if(a<.24)listening=false;
  if(hear&&!listening&&a>=.55){
   listening=true;
   if(mountain&&t-sniff<7.71)return;
   sniff=t;
   return 'sniff'
  }
  if(crop&&!feeding&&g>=.82){
   feeding=true;pluck=t;
   return 'pluck'
  }
 }
 function pose(t=0,w=0,g=0,a=0,look=0,cycle=t/1.5,lift=0,fold=0,_flight,_snarl,swim=0,_rest,state){
  const c=(cycle%1+1)%1,step=c*TAU,clock=TAU*t/6;
  const breath=sin(clock*2*pace);
  const bob=.55+.45*cos(clock*6),slow=sin(clock);
  const slope=rig.userData.slope;
  const lean=.045*g+.018*w*sin(step*2)+.003*breath+(slope?.pitch||0)+(slope?.rock||0);
  chest.rotation.set(lean,w*.025*sin(step),w*.016*cos(step)+(slope?.roll||0),'YXZ');
  chest.position.copy(V(0,29,0).sub(V(0,29,0).applyQuaternion(chest.quaternion)));
  chest.position.add(V(.5*w*sin(step),.22*breath-.82*g+.49*w*cos(2*step)+.38*a,0));
  const bend=.54+w*(.11+.045*sin(2*step))-.21*a+.02*breath+.128*swim;
  const sound=cue(t,g,a,w,state,fold);
  const live=1-fold,focus=a*(1-w*.78);
  const since=t-pluck,alarm=t-sniff;
  const pull=ease(since/.09)*pulse(since,.16,.128)*(1-a)*live;
  const inhale=ease(alarm/.09)*(pulse(alarm,.16,.12)+.64*pulse(alarm,.47,.093))*focus;
  const breathIn=sin(clock*2*pace+.28*sin(.93*t)-.22);
  if(caribou)rig.userData.chestBreath=breathIn;
  const scan=sin(t*.92*pace+.71*sin(t*1.37));
  // Heavier antlers damp side-to-side motion. A short mountain neck
  // reaches the grass with a little extra nod at the poll.
  const turn=heavy?.61:caribou?.81:ram?.89:1;
  // The ears lock on before the head catches up. Keep the idle glance
  // while feeding, but centre the muzzle on the listener during an alert.
  neck.rotation.set(mix(bend,2.28+.041*bob,g)-.054*pull-.029*inhale,
    turn*mix(-.092+.06*slow+.17*look+.062*g*scan,.27*look,focus),.022*slow,'YXZ');
  skull.rotation.set(mix(.085+.021*breath+.04*w*cos(2*step)-.11*a-.361*swim,.94+.081*bob+(mountain?.18:heavy?.085:0),g)-.06*pull-.064*inhale,
    turn*mix(-.28+.12*scan+.55*look+.05*w*cos(step)+g*.09*slow,.96*look,focus),
    .028*slow+.049*focus*look+.035*pull,'YXZ');
  if(slope){
    // A browsing animal follows the hillside. With its head raised
    // the eyes stay nearer the horizon as the spine tilts.
    const steady=1-.91*g;
    neck.rotation.x-=.43*steady*slope.pitch;
    skull.rotation.x-=.41*steady*slope.pitch;
    skull.rotation.z-=.66*steady*slope.roll
  }
  // The lower incisors crop once, then a sideways grinding stroke
  // continues as the deer lifts its head. Drinking keeps the chin still.
  const chew=8.41*pace*t+.68*sin(2.76*t);
  const grinding=max(.9*g,1-ease((since-.54)/1.25))*(1-w)*(1-a)*live;
  const strength=grinding*(state==='drink' ? .16 : 1-.88*pull);
  jaw.rotation.set(.021+strength*(.094-.084*cos(chew)),.056*strength*sin(chew),0,'YXZ');
  nose.position.set(0,.15*inhale+.043*breathIn*live,.22*inhale+.08*pull);
  nose.scale.x=1+.056*inhale+.011*live*breathIn;
  bib.scale.x=1+.016*live*breathIn+.019*inhale;
  if(mountain){
    // The ears turn first. A short breath lifts the nose and then
    // tips the horns forward as the animal shifts its weight.
    const blow=live*focus*ease(alarm/.082)*pulse(alarm,.146,.113);
    const settle=live*focus*ease(alarm/.17)*pulse(alarm,.354,.139);
    neck.rotation.x-=.064*blow-.038*settle;
    skull.rotation.x-=(ram?.085:.119)*blow-.067*settle;
    nose.scale.x+=.117*blow;
    jaw.rotation.x+=.045*blow;
    bib.scale.x+=.036*blow
  }
  // Separate clocks keep a tail sweep independent of a fly at one ear.
  const q=t*pace%7.31;
  const blink=max(pulse(q,1.79,.077),pulse(q,5.93,.085),.64*pulse(q,6.23,.049));
  for(let i=0;i<2;i++){
    const s=S[i],ear=ears[i],eye=eyes[i];
    const flick=i?pulse(q,2.94,.123)+.53*pulse(q,3.22,.084):
      pulse(q,.92,.1)+.68*pulse(q,5.37,.112);
    const twitch=young?.63*pulse(q,i?4.28:4.066,.184):0;
    const swivel=(flick+twitch)*(1-.74*focus)+.12*sin(2.17*t+i*2.48);
    const point=focus*(1+.24*s*look);
    ear.rotation.set(-.28-.12*w-.07*g+.23*point-.41*swivel,
      s*(.34+.13*slow-.32*point+.83*swivel)+.21*focus*look,
      -s*((water?.58:mountain?.76:heavy?1.14:.98)-(young?.195:0)+.08*slow-.24*point+.26*swivel),'YXZ');
    const shut=max(blink*(1-.66*focus),fold);
    eye.scale.y=1-.95*shut;
    eye.position.y=.76-.49*shut
  }
  const sweep=(pulse(t%5.67,1.98,.154)-.61*pulse(t%5.67,2.21,.132))*(1-.68*a);
  tail.rotation.set(-.68+.061*breath+.21*w*sin(2*step)+(heavy?.41:1.29)*a+.48*abs(sweep),.14*slow+turn*.7*sweep,0,'YXZ');
  skull.position.copy(V(0,20.1*neck.scale.y,0).applyQuaternion(neck.quaternion).add(neck.position));
  const drink=rig.userData.bend,reach=drink?.bend||0;
  if(reach){
    // Fold at the shoulders and then solve the foreleg joints against
    // their original planting points. A small nod moves the lower jaw.
    const deep=clamp(-drink.plane*.117),sip=drink.sip;
    const lean=mix(chest.rotation.x,.078+.064*deep+.022*Number(mountain),reach);
    chest.rotation.x=lean;
    chest.position.z-=reach*(lean-.045)*29;
    neck.rotation.set(mix(neck.rotation.x,2.285+.093*deep+.14*Number(mountain),reach),
       mix(neck.rotation.y,.034*scan,reach),neck.rotation.z*(1-reach),'YXZ');
    skull.rotation.set(mix(skull.rotation.x,1.046+.032*sip+.037*deep,reach),
       mix(skull.rotation.y,.037*slow,reach),skull.rotation.z*(1-reach),'YXZ');
    skull.position.copy(lip.set(0,20.1*neck.scale.y,0).applyQuaternion(neck.quaternion).add(neck.position));
    lip.set(0,-5.84,13.17).multiply(skull.scale).applyQuaternion(skull.quaternion).add(skull.position)
       .applyQuaternion(chest.quaternion).add(chest.position);
    chest.position.y+=reach*max(-9.23,min(3,drink.plane-lip.y));
    chest.position.z+=reach*max(-2.4,min(5.1,drink.forward-lip.z));
    jaw.rotation.x+=.046*reach*(1-sip);
    bib.scale.x+=.02*reach*pulse(sip,.66,.2);
    tail.rotation.y*=1-.42*reach
  }
  const stance=drink||rig.userData.atTree,pivot=stance?.turn||0;
  const nibble=rig.userData.atTree?0:g+reach*(1-g);
  for(const b of legs)stride(b,chest,pivot?(stance.age*1.5)%1:c,w+.23*pivot,nibble,
      (rig.userData.slope?0:lift)+.14*pivot,fold,swim*(1-fold),stance?.feet?.[(b.rear?2:0)+(b.s>0?1:0)]||0,
      slope);
  return sound
 }
 return pose;
}
function pulse(t,center,width){
 const u=(t-center)/width;
 return Math.exp(-u*u)
}
