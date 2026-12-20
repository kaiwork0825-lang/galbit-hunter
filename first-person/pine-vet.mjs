import {T,group,vox} from '../art/hunter/voxel.mjs';
import {sin,cos,smooth,damp,rng} from './land.mjs';
import {grip,contact} from './craft-tools.mjs';
import {stripedTuft} from './river-signs.mjs';

function loupe(palm){
 const stem=group(palm,'수의사의 황동 돋보기',.4,.71,1.89);
 const glass=group(stem,'유리',1.88,6.49,0);
 const x=vox(stem,'원목 손잡이',0,0,0,.246);
 for(let j=0;j<8;j++){
   const c=j<4?'6b3722':j===5?'e3b762':'ac733c';
   x.b(j-2,j*2-1,-2,j+3,j*2+3,2,c,1)
 }
 x.b(5,14,-2,10,18,2,'915525').build();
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

export function pineVet(a,waist,head,c,material){
 const {hands,move}=grip(waist);
 const lens=loupe(hands[0]);
 const plate=group(hands[1],'기록판의 표본 봉투',-5.71,4.297,-1.689);
 const card=vox(plate,'수의사의 표본지',0,0,0,.251);
 card.b(-13,-31,-2,13,1,0,'e6bf79').b(-12,-30,-1,12,1,1,'fff1ba');
 for(let i=0;i<4;i++)card.b(-11,-28+i*2,1,-7+i%2,-27+i*2,2,'b47442');
 card.b(-5,-2,0,4,2,4,'734129').b(-4,-1,3,3,1,5,'eda944').build();
 const fur=group(plate,'검은 띠가 있는 털',-1.03,-.18,.485);
 stripedTuft(fur,material,rng(c.runSeed^0x682));
 fur.scale.set(19.2,20.1,9.2);
 const sound=contact(a);
 let up=0,show=0,zoom=0,age=0,seen=false;
 function pose(now,dt,d,talking){
   const m=c.tale.modal;
   const reading=talking&&m?.person===a&&m.node.id==='mill';
   const close=reading&&!m.at;
   if(!reading)age=0;else age+=dt;
   const look=smooth(.53,1.52,age)*smooth(5.03,3.83,age);
   const idle=.5+.5*sin(now*1.354);
   const frame=reading?close?.58+.42*look:.2:0;
   up=damp(up,frame,6.09,dt);
   show=damp(show,reading?1:0,8.375,dt);
   zoom=damp(zoom,close?look:0,8,dt);
   seen=reading||show>.01;
   const study=sin(age*2.43);
   if(seen){
     const x=-9.57+8.13*zoom+.69*study*zoom;
     move(0,x,-.76+3.29*up+.04*zoom+.64*study*zoom,4.74+6.86*up+2.07*zoom,-.081-.136*up,.17*up,-.53*up+.123*study);
     move(1,7.21+.647*zoom,4.02+3.34*up+.21*idle,12.56+.43*up,-.512+.148*up,-.114*up,.072*study*zoom);
     head.rotation.x+=.387*zoom+.059*up;
     head.rotation.y+=.067*zoom-.032*study*zoom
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
