import {oldSpecimen} from './ferry/pair-slips.mjs';
import {fieldBrush} from './field-hands.mjs';
import {T,group,vox} from '../art/hunter/voxel.mjs';
import {sin,cos,smooth,damp,rng} from './land.mjs';
import {grip,contact} from './craft-tools.mjs';
import {stripedTuft} from './river-signs.mjs';

function loupe(palm){
 const stem=group(palm,'수의사의 황동 돋보기',.4,.71,1.89);
 const glass=group(stem,'유리',1.88,8.87,1.18);
 const x=vox(stem,'원목 손잡이',0,0,0,.246);
 for(let j=0;j<8;j++){
   const c=j<4?'6b3722':j===5?'e3b762':'ac733c';
   x.b(j-2,j*2-1,-2,j+3,j*2+3,2,c,1)
 }
 x.b(5,14,-2,10,18,2,'915525')
  .b(6,17,-1,10,21,3,'583424').b(6,20,0,10,24,4,'955a2d')
  .b(6,23,1,10,26,5,'b48748').b(6,25,2,10,29,6,'ecd576').build();
 const rim=vox(glass,'황동 테',0,0,0,.218);
 for(let u=-14;u<=14;u++)for(let v=-14;v<=14;v++){
   const d=Math.hypot(u,v);
   if(d>13.16||d<10.32)continue;
   const c=v>3?u>1?'fae7a1':'f3bf59':v< -6?'9e6232':'cf9144';
   rim.b(u,v,-1,u+1,v+1,2,c);
   if(d>12.167)rim.at(u,v,2,'75421d')
 }
 rim.build();
 const g=new T.Mesh(new T.CircleGeometry(2.399,22),new T.MeshStandardMaterial({
   color:0xc6f0f4,roughness:.154,transparent:true,opacity:.222,depthWrite:false,side:T.DoubleSide}));
 glass.add(g);
 const shine=vox(glass,'기울인 렌즈에 비친 하늘',0,0,0,.185);
 for(let j=0;j<4;j++)shine.b(-9+j,5+j,1,-7+j,7+j,2,'fcffdd');
 shine.b(5,-9,1,8,-8,2,'c6f0e9').build();
 return stem
}

// A second leaf opens about a linen hinge. Keep short pale underfur
// visible below the dark guard hairs, unlike the band across the river tuft.
function comparison(plate){
 const flap=group(plate,'재인의 늑대 털 표본',-3.237,-.43,-.263);
 const b=vox(flap,'먹색 끈과 표본지',0,0,0,.238);
 b.b(-26,-30,-2,0,2,0,'a27a48').b(-25,-29,-1,0,1,1,'ecce90');
 for(let j=0;j<3;j++){
   b.b(-2,-6-8*j,-2,1,-4-8*j,2,'ab7640');
   b.b(-1,-6-8*j,1,2,-5-8*j,2,'db9e50')
 }
 b.b(-17,-2,0,-8,1,4,'36433b').b(-16,-1,3,-9,0,5,'81aa9e');
 for(let i=0;i<6;i++)b.b(-22+i*2,-28,1,-21+i*2,-27+(i%3),2,'714628');
 b.build();
 const r=rng(50231);
 const strand=vox(flap,'회색 겉털과 엷은 속털',0,0,0,.094);
 for(let j=0;j<29;j++){
   let x=Math.round(-33+(r()-.5)*18);
   const pale=j<14;
   const count=7+Math.floor(r()*5)+(pale?0:4);
   const z=4+Math.floor(j/6),bend=-.69+(r()-.5)*1.56;
   for(let i=0;i<count;i++){
     const y=-5-i*4;
     const col=pale?(j%2?'bbb8a4':'ddd1a9'):i>count-4?(j%2?'353335':'4e4840'):i>5?(j%2?'786d5c':'605951'):(j%2?'c6b088':'a28c70');
     strand.b(x,y-5,z,x+(i<count-2?3:2),y,z+2,col);
     x+=Math.round(bend+.78*sin(.59*i+j*.7))
   }
 }
 strand.build();return flap
}

// After the vet has shown the wolf hair, the hunter takes out the
// folded slip seen at the river. The two samples face each other again.
function returnSample(waist,material){
 let note;
 return (m,now,show)=>{
   if(!show){
     if(note)note.visible=false;
     return
   }
   if(!note){
     const {old,hold}=oldSpecimen(fieldBrush(material),waist,material,stripedTuft,-1);
     note=old;note.name='재인이 묶어 준 붉은 실';
     note.scale.set(21.68,20.49,20.9);
     hold(-.135,-.259,.009,1,-.208,.886)
   }
   const t=m.time,lift=smooth(.131,1.32,t),lag=1-lift;
   const examine=smooth(.817,1.63,t),breath=.102*sin(now*2.14);
   note.visible=lift>.001;
   note.position.set(-5.94-3.46*lag+.819*examine,13.7-20.82*lag+breath-.279*examine,17.38+4.86*lag-.72*examine);
   note.rotation.set(-.196-.41*lag+.046*examine,.132+.057*lag,-.08-.25*lag+.071*examine);
   if(!m.threadSound&&t>.212){m.threadSound=true;MarshAudio.play('mapFold',-.243)}
   if(!m.alongside&&t>1.36){m.alongside=true;MarshAudio.play('glovePick',-.14)}
 }
}

export function sampleView(c){
 const m=c.tale.modal;
 if(!m?.person||m.node?.id!=='mill')return;
 m.studyAt??=c.now;
 const t=c.now-m.studyAt;
 const out=m.at?smooth(.03,.91,m.time):0;
 if(m.at&&c.tale.q.pairedFur){
   const from=smooth(.52,1.565,t-m.time)*smooth(6.56,5.34,t-m.time);
   const back=smooth(2.96,4.88,m.time);
   return {lean:from*(1-out)+(.812-.52*back)*out,distance:1.442,tilt:.288,turn:.032}
 }
 return {lean:smooth(.52,1.565,t)*smooth(6.56,5.34,t)*(1-out),distance:1.442,tilt:.281,turn:.032}
}

export function pineVet(a,waist,head,c,material){
 const {hands,move}=grip(waist);
 const lens=loupe(hands[0]),showNote=returnSample(waist,material);
 const plate=group(hands[1],'기록판의 표본 봉투',-5.71,4.297,-1.689);
 const card=vox(plate,'수의사의 표본지',0,0,0,.251);
 card.b(-13,-31,-2,13,1,0,'e6bf79').b(-12,-30,-1,12,1,1,'fff1ba');
 for(let i=0;i<4;i++)card.b(-11,-28+i*2,1,-7+i%2,-27+i*2,2,'b47442');
 card.b(-5,-2,0,4,2,4,'734129').b(-4,-1,3,3,1,5,'eda944').build();
 const fur=group(plate,'검은 띠가 있는 털',-1.03,-.18,.485);
 stripedTuft(fur,material,rng(c.runSeed^0x682));
 fur.scale.set(19.2,20.1,9.2);
 const sound=contact(a),flap=comparison(plate),glass=lens.getObjectByName('유리');
 let turn=0,attend=0;
 let up=0,show=0,zoom=0,age=0,seen=false;
 function pose(now,dt,d,talking){
   const m=c.tale.modal;
   const reading=talking&&m?.person===a&&m.node.id==='mill';
   const close=reading&&!m.at;
   const second=reading&&m.at&&c.tale.q.pairedFur;
   showNote(m,now,second);
   if(!reading)age=0;else age+=dt;
   if(!seen&&!reading)attend=0;
   const look=smooth(.64,1.64,age)*smooth(6.08,5.01,age);
   const reference=smooth(2.73,3.75,age);
   turn=damp(turn,close?reference:0,8,dt);
   const unfold=smooth(.57,1.52,age)*(second?smooth(.697,.046,m.time):1);
   flap.visible=reading&&unfold>.006;
   flap.rotation.set(-.197*unfold,-3.089*(1-unfold)+.406*unfold,0,'YXZ');
   if(reading){
     m.readingLens??={glass,power:0};
     m.readingLens.glass=glass;
     m.readingLens.power=look*(close?1:smooth(.315,.016,m.time))
   }
   const idle=.5+.5*sin(now*1.354);
   const frame=reading?close?.58+.42*look:second?.93:.2:0;
   up=damp(up,frame,6.09,dt);
   show=damp(show,reading?1:0,8.375,dt);
   zoom=damp(zoom,close?look:second?.093:0,8,dt);
   seen=reading||show>.01;
   const study=sin(age*2.43);
   if(seen){
     const x=-9.57+(8.01-5.938*turn)*zoom+.35*study*zoom;
     move(0,x,-.76+.19*up-.389*zoom+.236*turn*zoom+.167*study*zoom,4.74+6.86*up+2.915*zoom+1.637*turn*zoom,-.081-.136*up,.17*up,-.53*up+.123*study);
     move(1,7.21+.647*zoom,4.02+3.34*up+.21*idle,12.56+.91*up,-.464+.165*up,-.058*up,.031*study*zoom);
     const glance=second?smooth(.22,1.13,m.time)*smooth(4.65,3.13,m.time):0;
     attend=damp(attend,glance,7.61,dt);
     head.rotation.x+=.387*zoom+.059*up+.308*attend;
     head.rotation.y+=.067*zoom-.032*study*zoom-.217*attend
   }
   lens.rotation.set(-.184*up,.16*sin(age*1.87),.453*up);
   const magnitude=.68+.32*up;lens.scale.setScalar(magnitude);
   plate.scale.setScalar(Math.max(.01,smooth(.008,.81,show)));
   plate.visible=seen;
   fur.rotation.z=.024*sin(now*3.46)+.027*c.weather.wind;
   if(reading){
     sound('openPacket',Math.min(age,6)/16,.019,.696);
     sound('glassClink',Math.min(age,6)/16,.126,.831)
   }
 }
 return {pose,rig(){}}
}
