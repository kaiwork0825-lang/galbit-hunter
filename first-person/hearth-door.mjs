import {group,V} from '../art/hunter/voxel.mjs';
import {PI,mix,sin,cos,smooth,rng} from './land.mjs';
import {tint} from './blocks.mjs';
import {TIN,SNOWLIGHT} from './hearth-light.mjs';
import {lodgeKey} from './articles.mjs';
import {glove} from './wool-glove.mjs';

// The porch opens onto the same room as the five keepsakes. Coordinates
// are relative to the sill. +Z faces the valley, the hinge is on the left.
const edge=.584,front=2.492,lockX=.393,lockY=1.194,lockZ=.098;
const black=0x261e23,iron=0x49404a,brass=0xc5893f,rim=0xffcd6d;
function timber(ctx,root){
 const {box,finish}=ctx.brush(root,'서리가 앉은 문지방');
 const r=rng(5708);
 for(const d of [-1,1]){
   for(let i=0;i<16;i++){
     const y=i*.213;
     box(d*1.904,y,0,2.544,.212,.224,tint(0x82452f,.82+.26*r()));
     box(d*1.904,y+.164,.11,2.544,.028,.018,0xad6940);
     box(d*1.904,y+.193,.108,2.544,.023,.021,0x492b26);
     if(i%3!==1)box(d*(.77+r()*.09),y+.172,.126,.186,.037,.058,0xccd8dc,SNOWLIGHT)
   }
   box(d*.687,0,.053,.196,2.326,.237,0x603224);
   box(d*.611,0,.158,.047,2.265,.038,0xaa6b3e);
   box(d*.756,0,.168,.023,2.245,.036,0x4b2a28);
   for(let i=0;i<43;i++){
     const x=d*(.644+r()*.099);
     box(x,2.2*r(),.172,.005,.031+.24*r(),.006,i%2?0x74412d:0x875033)
   }
   for(let i=0;i<12;i++){
     const y=.099+i*.191,h=.02+r()*.076;
     box(d*.745,y,.181,.084,.048,.029,iron);
     box(d*.748,y+.043,.189,.075,.016,.033,0xced5d7,SNOWLIGHT);
     if(i%2===0)box(d*.778,y+.058-h,.203,.021,h,.012,0xb6cbd9,SNOWLIGHT)
   }
 }
 box(0,2.233,0,1.594,.942,.235,0x552d23);
 box(0,-.112,.449,2.73,.118,1.16,0x58403a);
 box(0,-.022,.071,1.179,.056,.269,0x976a46);
 box(0,.017,.164,1.177,.026,.051,0xdba256);
 for(let i=0;i<12;i++){
   const x=(i-5.5)*.182;
   if(Math.abs(x)>.32)box(x,0,.551,.184,.03+r()*.059,.853,0xd8e7e8,SNOWLIGHT)
 }
 finish();
 const hinge=group(root,'안쪽으로 열리는 산막 문',-edge,0,0);
 const slat=ctx.brush(hinge,'잣나무 널문',edge,0,0);
 const plank=slat.box;
 plank(0,.032,-.023,1.166,2.197,.05,0x391f1e);
 for(let i=0;i<8;i++){
   const x=(i-3.5)*.145,oak=tint(0xac6033,.91+.181*r());
   plank(x,.036,.013,.141,2.183,.06,oak);
   plank(x-.068,.041,.043,.008,2.18,.006,tint(oak,1.323));
   plank(x+.066,.041,.043,.008,2.18,.006,tint(oak,.662));
   for(let j=0;j<39;j++){
     const w=.002+r()*.008;
     plank(x+(r()-.5)*.114,.091+1.788*r(),.044,w,.027+.281*r(),.003,tint(oak,j%4?1.1:.79))
   }
 }
 for(const y of [.216,.821,1.533,1.874]){
   plank(0,y,.041,1.151,.127,.043,0x75391e);
   plank(0,y+.111,.065,1.151,.017,.014,0xc9864c);
   for(let i=0;i<8;i++)plank((i-3.5)*.145,y+.05,.063,.021,.021,.011,iron,TIN)
 }
 slat.finish();
 return {hinge,door:slat.node}
}

// A four-screw escutcheon, frost in the seam and a sliding cross bolt.
// The blank behind the keyway turns with the bit, independently of the door.
function barrel(ctx,door){
 const {box,finish}=ctx.brush(door,'철제 자물쇠와 빗장',lockX,lockY,.046);
 box(0,-.111,0,.155,.255,.02,black);
 box(0,-.104,.013,.136,.238,.018,iron);
 box(0,-.119,.015,.095,.274,.017,iron);
 for(const d of [-1,1]){
   box(d*.066,-.105,.021,.009,.239,.007,0x957b58);
   for(const y of [-.089,.103]){
     box(d*.047,y,.024,.019,.019,.008,0xffce70,TIN);
     box(d*.047,y+.007,.029,.014,.004,.003,0x6e381d)
   }
 }
 for(let i=0;i<24;i++){
   const a=i*PI/12,x=.05*cos(a),y=.05*sin(a);
   box(x,y-.009,.031,.018,.018,.016,i<12?rim:brass,TIN)
 }
 box(.117,.069,.024,.124,.063,.033,black);
 box(.105,.074,.04,.096,.041,.011,0x97816e);
 box(.119,.116,.042,.122,.008,.023,0xd9d5ca,SNOWLIGHT);
 box(.164,.131,.037,.03,.008,.014,0xe3e3dc,SNOWLIGHT);
 finish();
 const cylinder=ctx.brush(door,'회전하는 열쇠 구멍',lockX,lockY,lockZ);
 cylinder.box(0,-.044,-.011,.068,.088,.017,0xda9a47,TIN);
 cylinder.box(0,-.032,-.009,.085,.064,.017,0xedb859,TIN);
 cylinder.box(0,-.016,.001,.034,.032,.005,black);
 cylinder.box(0,-.042,.001,.019,.041,.006,black);
 cylinder.box(0,-.014,.003,.023,.025,.005,0x120c0e);
 cylinder.finish();
 const bolt=ctx.brush(door,'문빗장',lockX+.143,lockY+.079,.098);
 bolt.box(0,-.004,0,.14,.033,.024,0x5a4538);
 bolt.box(0,.024,0,.14,.009,.025,0xc58449,TIN);
 bolt.box(-.051,-.011,.018,.018,.046,.018,0xd39c54,TIN);
 bolt.finish();
 return {bolt:bolt.node,cylinder:cylinder.node}
}

export const thresholdTime=4.78;
export function porch(ctx){
 const {stage,eye}=ctx,root=group(stage,'눈 묻은 산막 입구',0,0,front);
 const {hinge,door}=timber(ctx,root);
 const {bolt,cylinder}=barrel(ctx,door);
 const grip=group(root,'자물쇠로 가는 손',lockX,lockY,lockZ);
 const key=lodgeKey(ctx,grip),take=glove(ctx,grip,1);
 const hand=grip.getObjectByName('오른손 장갑');
 const spread=glove(ctx,door,-1);
 const braceHand=door.getObjectByName('왼손 장갑');
 let last=-1;
 const eyeFrom=V(),target=V();
 function update(m){
   if(!m.unlocking){root.visible=false;return false}
   const t=m.time;
   const raise=smooth(.198,1.081,t),lower=smooth(2.481,3.023,t);
   const insert=smooth(1.097,1.437,t)-smooth(2.214,2.543,t);
   const twist=smooth(1.547,1.911,t)-smooth(2.006,2.273,t);
   const slide=smooth(1.732,1.933,t);
   const push=smooth(2.993,4.224,t);
   const arrive=smooth(3.214,thresholdTime,t);
   const curl=1-raise+lower;
   const angle=-PI*.473*twist;
   grip.visible=curl<.998;
   grip.position.set(lockX+.124*curl,lockY-.354*curl,lockZ+.126+.173*curl-.095*insert);
   key.rotation.set(PI*.5-.736*curl,.164*curl,-PI*.5+angle,'ZYX');
   take(.017+.018*twist,-.055+.014*twist,.069,1,.309,.874);
   hand.rotation.z+=angle*.584;
   hand.rotation.y+=.331*twist;
   cylinder.rotation.z=angle;
   bolt.position.x=lockX+.143-.073*slide;
   hinge.rotation.y=1.561*push;
   const brace=smooth(2.484,2.994,t)-smooth(3.193,3.537,t);
   spread(.106,1.264,.116,brace,-.115,.943);
   if(braceHand.visible)braceHand.rotation.y-=hinge.rotation.y*.922;
   const near=smooth(.031,1.351,t)-smooth(2.204,3.541,t);
   const step=smooth(2.757,3.617,t);
   const sway=sin(8.211*t)*(.0017+.012*sin(PI*arrive));
   eyeFrom.set(.164-.079*near-.125*step,1.49-.161*near,front+.795-.344*near+.087*step);
   eyeFrom.lerp(V(.053,1.542,1.991),arrive);
   eye.position.copy(eyeFrom);
   eye.position.y+=sway+.021*sin(PI*2*arrive);
   const ahead=smooth(2.731,4.128,t);
   target.set(mix(.391,.053,ahead),mix(1.185,1.119,ahead),mix(front+.164,-2.019,ahead));
   eye.lookAt(target);
   eye.fov=55-13*near;
   eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
   const hits=[['ringGrip',.422,.29],['bitSlide',1.106,.074],['barrelCatch',1.799,.113],
     ['bitOut',2.287,.28],['hingeWood',3.013,-.197],['boardStep',3.588,-.126],['boardStep',4.217,.112]];
   for(const [cue,time,pan] of hits)if(last<time&&t>=time&&t-time<.36)MarshAudio.play(cue,pan);
   last=t;
   return true
 }
 return update
}
