// Doyun shares the hunter's joint lengths, boots and cloth rig. His field
// glasses, rolled wool cap, brass whistle and pack belong to this model.
import {V,group,vox,mix,sin,cos,PI,TAU,min,max,abs} from './voxel.mjs';
import {limbs,ribbons} from './model.mjs';
import {adjustUpper,hand,leg,kneel} from './motion.mjs';
import {miniature} from './field.mjs';

const deep='213b3d',pine='29534d',teal='397267',sage='659578',moss='adbe80';
const ink='2b2029',root='432928',hair='66352a',chestnut='8e4c2e',
  skin='ffc482',tan='df8349',glow='ffe4ac',leather='663527',hide='914829',
  seam='c17637',brass='e79831',gold='ffdd7e',red='c2281c',hot='fe4d22';
const signs=[-1,1];
function portrait(head){
  const v=vox(head,'Face',0,-33,0);
  v.b(-7,31,-6,7,34,7,tan,2).b(-8,33,-6,8,42,8,skin,3)
    .b(-6,34,6,6,40,8,skin).b(-6,39,6,6,41,8,tan)
    .b(-9,36,-8,9,44,6,hair,3).b(-9,32,-9,9,38,0,root,3)
    .b(-8,31,-8,8,36,-3,hair,2).b(-7,32,-9,7,36,-6,root,2)
    .b(-7,40,5,7,43,8,hair,1).b(-6,39,6,-3,41,8,hair)
    .b(-1,34,8,1,36,9,tan).b(-1,35,8,1,36,9,skin)
    .b(-6,31,0,6,33,8,hair,2).b(-4,30,4,4,32,8,hair,1)
    .b(-3,31,7,3,32,9,chestnut).b(-2,33,7,2,34,9,glow);
  const eyes=group(head,'Eyes',0,4.35,8.12),iris=vox(eyes,'Blink',0,0,0,.5);
  for(const s of signs){
    const x=s<0?-9:6,k=s<0?-10:7;
    v.b(x,34,3,x+3,41,6,root,1).b(x,36,3,x+3,40,6,hair)
      .b(k,34,0,k+3,38,4,tan,1).b(k,35,1,k+3,37,4,skin,1)
      .b(s<0?-7:4,32,4,s<0?-4:7,35,7,hair,1)
      .b(s<0?-5:1,34,7,s<0?-1:5,35,9,chestnut)
      .b(s<0?-5:3,33,7,s<0?-3:5,34,9,hair)
      .b(s<0?-6:4,35,7,s<0?-4:6,36,8,'ed8657')
      .b(x,38,-5,x+3,41,1,chestnut,1);
    const i=s<0?-10:6;
    iris.b(i,-3,-1,i+4,3,1,ink).at(i+1,2,1,glow);
  }
  v.build();iris.build();
  const cap=vox(head,'Wool cap',0,-33,0);
  cap.b(-10,40,-9,10,47,9,pine,4).b(-10,44,-9,10,47,9,teal,4)
    .b(-9,46,-8,9,49,8,teal,4).b(-8,48,-7,8,50,7,teal,4)
    .b(-7,49,-6,7,51,6,sage,3).b(-5,50,-5,5,52,5,sage,3)
    .b(-3,51,-3,3,53,3,pine,2).b(-11,40,-10,11,44,10,deep,4)
    .b(-11,41,-10,11,45,10,sage,4).b(-11,44,-10,11,45,10,moss,4)
    .b(-7,41,9,-3,45,11,leather,1).b(-6,42,10,-3,45,11,brass)
    .b(-5,42,10,-4,46,11,gold).at(-6,44,10,gold).at(-4,44,10,glow);
  for(const x of [-6,-3,0,3,6])cap.b(x,45,7,x+1,47,9,pine);
  for(const x of [-6,-3,0,3,6])cap.b(x,41,-10,x+1,44,-9,teal);
  cap.build();
  return eyes;
}
function jacket(g){
  const coat=vox(g,'Pine coat');
  coat.b(-9,14,-6,9,21,6,pine,2).b(-9,18,-6,9,29,7,teal,2)
    .b(-9,26,-6,9,30,7,sage,2).b(-7,29,-5,7,32,6,pine,2)
    .b(-9,16,-6,9,19,7,leather,2).b(-2,16,6,2,19,8,brass)
    .b(-1,17,7,1,18,8,hide).b(-1,19,6,1,29,7,deep);
  for(const x of [-7,4]){
    coat.b(x,23,6,x+3,31,8,leather).b(x,28,7,x+3,30,8,hide)
      .b(x,29,-5,x+3,31,6,hide).b(x,24,7,x+3,26,9,seam)
      .b(x,19,6,x+4,22,8,pine,1).b(x,21,6,x+4,23,8,sage,1);
  }
  coat.build();
  const scarf=vox(g,'Vermilion scarf',0,0,.04);
  scarf.b(-10,29,-8,10,32,8,'92212a',3).b(-9,30,-8,9,33,9,red,3)
    .b(-8,31,5,8,33,9,hot,2).b(-6,29,7,6,31,10,red,1)
    .b(-4,28,7,4,30,10,hot,1).b(-2,27,7,2,29,9,red,1)
    .b(-10,30,-8,-5,34,-3,red,1).b(-10,31,-8,-7,34,-5,hot,1)
    .b(-4,30,9,3,31,10,'ff893a').build();
  const pack=vox(g,'Weathered satchel');
  pack.b(-9,13,-13,9,30,-5,leather,2).b(-8,14,-14,8,29,-7,hide,1)
    .b(-9,23,-15,9,29,-6,seam,2).b(-8,24,-15,8,29,-6,hide,1)
    .b(-8,28,-14,8,30,-8,seam,1).b(-7,15,-15,7,21,-13,leather,1)
    .b(-6,17,-16,6,20,-14,hide,1).b(-2,20,-16,2,28,-13,leather)
    .b(-2,21,-17,2,24,-15,brass).b(-1,22,-17,1,23,-16,gold);
  for(const x of [-7,5])pack.b(x,14,-15,x+2,28,-13,leather).at(x,25,-15,brass);
  pack.build();
  const glasses=group(g,'Binoculars',0,26,8.5);
  const b=vox(glasses,'Field glasses');
  b.b(-5,-3,-1,5,-1,2,'342836');
  for(const x of [-5,1])b.b(x,-6,-1,x+4,1,3,ink,1)
    .b(x,-5,0,x+4,-1,3,'384351',1).b(x,-1,-1,x+4,0,3,brass,1)
    .b(x,0,0,x+4,1,3,'79adb0',1).at(x+1,0,2,'b4e2cc')
    .b(x,-6,0,x+4,-5,3,'25313b').at(x,-3,1,'778383');
  b.build();return glasses;
}

function companion(){
  const rig=group(null,'Doyun'),pelvis=group(rig,'Pelvis'),torso=group(pelvis,'Spine');
  const head=group(torso,'Head',0,33,0),eyes=portrait(head),glasses=jacket(torso);
  const legs=limbs(pelvis,torso,[deep,pine,teal,sage,moss]),scarf=ribbons(torso);
  const palms=signs.map(s=>{
    const palm=group(torso,'Palm');
    vox(palm,'Half glove').b(-3,-2,-2,3,2,3,leather,1).b(-2,1,-2,3,3,3,skin,1)
      .b(-2,-1,2,2,2,3,tan).b(s>0?-3:1,0,0,s>0?-1:3,2,3,skin,1).build();
    return palm;
  });
  const finger=vox(palms[0],'Index').b(-1,1,2,1,3,8,skin).b(-1,2,4,1,3,8,glow).build();
  const pipe=vox(palms[0],'Whistle');
  pipe.b(0,1,-5,2,3,4,brass).b(0,2,-5,2,3,4,gold)
    .b(0,0,2,2,3,5,seam).at(0,2,3,glow).at(0,1,4,ink);
  const whistle=pipe.build();
  rig.scale.setScalar(.033);
  return {rig,pelvis,torso,head,eyes,glasses,legs,scarf,palms,finger,whistle};
}
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
const views=[-5,-39,-70,-133,-179];
function pose(h,row,i){
  // Idle, walk, give directions and kneel each have five views. At camp
  // Doyun can also sit, raise his whistle and turn towards the sound.
  const idle=row<5,walk=row>=5&&row<10,rest=row===20,rising=row===22;
  const u=i/(frames-1),phase=TAU*i/frames;
  const seat=rest||row===21?1:rising?1-smooth(u*1.9):0;
  const call=row===21?smooth(u):0,point=row>=10&&row<15?smooth(u):0;
  const low=row>=15&&row<20?smooth(u):0;
  const a=idle||walk||rest?phase:0,sway=walk?sin(a):0,breath=sin(a);
  const {pelvis,head,eyes,glasses,scarf,legs,finger,whistle}=h;
  const shift=rising?sin(PI*u):0;
  pelvis.position.set(walk?.5*cos(a):0,.32*breath-1.52*sway*sway-4.5*seat,0);
  adjustUpper(h,.02+.09*seat+.07*+walk+.09*point+.22*shift,
    -.06-.12*sway-.33*point-.25*shift,.016*breath,-.06-.10*call+.022*breath);
  head.rotation.y=.08+.08*breath+.07*sway+.28*point-.35*shift;
  head.rotation.z=-.035*cos(a)+.075*call;
  eyes.scale.y=(!walk&&i===12&&(idle||rest))?.1:1;
  glasses.rotation.x=-.06-.12*sway*sway-.16*low-.12*seat;
  glasses.rotation.z=.11*sway;
  for(const b of legs){
    const s=b.s,lift=walk?max(0,s*cos(a)):0;
    leg(h,b,V(5.1*s,3+3.1*lift,1.1*s+seat*(8+1.1*s)+6.4*s*sway),
      lift*(.15-sway*s*.24));
  }
  if(low)kneel(h,low,.67*low);
  const right=V(-11,14+2*abs(sway),4+6.7*sway);
  const left=V(11,14+2*abs(sway),4-6.7*sway);
  right.lerp(V(-9,13,10),seat).lerp(V(-4,27.2,13),call)
    .lerp(V(-8,28.5,19),point).lerp(V(-7,4,17),low);
  left.lerp(V(8,12,10),seat).lerp(V(7,22,8),point).lerp(V(6,11,11),low);
  hand(h,0,right);hand(h,1,left);
  h.palms[0].rotation.set(.11-.27*point,.51*point,-.08);
  finger.visible=point>.48;whistle.visible=!!call;
  for(const [k,strip] of scarf.entries())for(let j=0;j<strip.length;j++){
    const wave=a*(walk?1:2)-j*.71+k*1.8;
    strip[j].rotation.set(j===0?-.2:.04*sin(wave),
      j===0?-.81-.37*k-.41*+walk:.08*sin(wave),
      j===0?.24+.48*k-.24*+walk+.11*cos(wave):.19*sin(wave),'YZX');
  }
  h.rig.updateMatrixWorld(true);
  return rising?mix(-61,133,smooth(u)):row>=20?-61:views[row%5];
}

export const frames=16,rows=23,size=80;
const model=companion();
export function strip(row){
  const out=document.createElement('canvas');
  out.width=size*frames;out.height=size;
  const g=out.getContext('2d');
  // Boot origin (64,76) in the render becomes (40,68) in every tile.
  for(let i=0;i<frames;i++){
    const img=miniature(model.rig,pose(model,row,i));
    for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++){
      if(img.data[(x+y*img.width)*4+3]&&(x<=24||x>=103||y<=8||y>=87))
        throw Error('Clipped Doyun '+[row,i,x,y]);
    }
    g.putImageData(img,size*i-24,-8,24,8,size,size);
  }
  return out.toDataURL().split(',')[1];
}
