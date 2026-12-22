import {group,V} from '../../art/hunter/voxel.mjs';
import {sin,mix,smooth,floorY,jeep} from '../land.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {glove} from '../wool-glove.mjs';
import {skyState} from '../ephemeris.mjs';

// A static interior for the one close-up. This scenery has no collision,
// inventory, movement or interaction after the cut.
export function passenger(view,root,c){
 const {eye}=view,{x,z}=jeep,y=floorY(x,z);
 const parked=view.scene.getObjectByName('지프'),visible=parked.visible;
 parked.visible=false;
 const interior=group(root,'비어 있는 조수석',x,y,z);
 const ctx=fieldBrush(view.material);
 const shell=ctx.brush(interior,'지프 실내');
 const b=shell.box;
 const steel=0x525838,frame=0x373a26,oak=0x85502e,hide=0x69432d,light=0xae7044,shadow=0x3d2923,crease=0x523325;
 b(0,.315,0,2.92,.057,1.835,0x312626);
 b(0,1.795,0,2.92,.125,1.845,frame);
 for(const sign of [-1,1]){
   b(-.54,.338,sign*.884,2.736,.64,.085,frame);
   b(-.54,.643,sign*.823,2.736,.246,.04,steel);
   b(-.54,.914,sign*.829,2.736,.064,.104,0x403730);
   b(-.54,.977,sign*.83,2.736,.018,.119,0x967247);
   for(const u of [-1.61,-.507,.779])b(u,.76,sign*.865,.072,1.08,.085,frame);
   b(.08,.799,sign*.773,.395,.079,.082,shadow);
   b(.08,.865,sign*.766,.379,.029,.102,oak);
   b(.342,.813,sign*.768,.048,.042,.058,0xd8a854);
   b(.33,.78,sign*.763,.126,.034,.027,0x44382b);
   for(let j=0;j<13;j++)b(.689-j*.083,.661,sign*.795,.013,.073,.017,frame)
 }
 b(1.378,1,0,1.081,.095,1.771,steel);
 b(.741,.385,0,.222,.687,1.583,frame);
 b(.703,.739,.44,.167,.291,.638,steel);
 b(.616,.885,.41,.013,.058,.21,0x382f26);
 b(.608,.89,.41,.017,.033,.167,0xb39163);
 b(-.823,.407,0,.579,.871,1.65,hide);
 // Rolled seams and a few threadbare patches in the seat.
 const px=.036,pz=.452,top=.758;
 b(px,top-.193,pz,.684,.143,.615,crease);
 b(px,top-.092,pz,.659,.067,.593,hide);
 for(let j=-4;j<=4;j++){
   const offset=j*.062;
   const h=top-(j%3===0?.004:0);
   b(px,h-.041,pz+offset,.602,.041,.06,j%2?0x814d31:0x895636);
   b(px+.29,h-.047,pz+offset,.047,.05,.062,light);
   b(px+.322,h-.109,pz+offset,.034,.098,.062,oak)
 }
 for(const side of [-1,1]){
   b(px,top-.038,pz+side*.292,.649,.058,.051,hide);
   b(px,top+.012,pz+side*.285,.645,.012,.014,light);
   for(let j=0;j<13;j++)b(px+.286-j*.045,top+.025,pz+side*.285,.024,.003,.008,0xd1a36b)
 }
 for(let j=0;j<7;j++){
   const dx=-.258-.017*j;
   b(dx,.763+j*.093,pz,.158,.101,.616,hide);
   b(dx+.082,.774+j*.093,pz,.023,.081,.542,j%2?oak:0x8e5838);
   for(const sign of [-1,1])b(dx+.103,.761+j*.093,pz+.282*sign,.038,.114,.047,light)
 }
 b(-.367,1.418,pz,.141,.166,.418,hide);
 b(-.29,1.431,pz,.028,.134,.392,oak);
 b(-.323,.61,.101,.086,.51,.034,shadow);
 b(-.319,.934,.094,.096,.107,.048,0x9e6134);
 b(-.301,.955,.07,.064,.046,.017,0xcfa36e);
 shell.finish();
 const leather=ctx.brush(interior,'도윤의 장갑'),q=leather.box;
 const dark=0x243329,deep=0x314337,olive=0x5b6846,edge=0x958656,stitch=0xeac478;
 q(0,.001,.009,.122,.033,.129,dark);
 q(0,.026,.013,.119,.015,.114,deep);
 q(-.001,.04,.017,.103,.01,.085,0x45563e);
 for(let j=0;j<4;j++){
   const u=.047-j*.031,l=[.091,.101,.087,.062][j];
   q(u,.003,.041+l*.5,.03,.035,l,dark);
   q(u,.033,.045+l*.5,.027,.01,l-.009,olive);
   q(u,.008,.045+l,.027,.023,.017,0x735134);
   for(let k=0;k<2;k++)q(u,.043,.063+k*.031,.021,.003,.006,deep)
 }
 for(let j=0;j<4;j++)q(.055+j*.009,.003,.006+.015*j,.037,.036,.037,j===3?0x9f7245:deep);
 q(0,.003,-.062,.127,.04,.049,olive);
 q(0,.041,-.058,.128,.017,.026,0x9f3727);
 q(0,.058,-.067,.128,.005,.007,0xdd6532);
 q(.028,.058,-.057,.022,.01,.019,stitch);
 q(.028,.068,-.057,.008,.002,.006,0x825020);
 // Twin swallows embroidered on the back of his half-glove.
 for(const [u,v,n] of [[-.022,.024,4],[.019,.004,3]]){
   for(let j=0;j<n;j++)for(const a of [-1,1])q(u+a*j*.005,.05,v+j*.004,.006,.004,.006,stitch);
   q(u,.05,v-.004,.005,.004,.012,stitch);
   for(const a of [-1,1])q(u+a*.005,.05,v-.011,.006,.004,.008,stitch)
 }
 for(let j=0;j<6;j++)q(-.044+j*.016,.05,-.02,.009,.003,.004,edge);
 const relic=leather.finish(),fist=group(interior,'장갑을 쥐는 손'),grip=glove(ctx,fist,1);
 const start=V(px+.052,top+.004,pz+.009),aim=V(),hold=V(),h=V();
 const bed=V(x,y,z);
 return {close(){parked.visible=visible},frame(t,clock,stage,refresh){
   const turn=smooth(33.21,35.687,t),reach=smooth(35.688,36.321,t);
   const raise=smooth(36.262,37.362,t),study=smooth(37.7,40.06,t),lower=smooth(41.11,43.60,t);
   const breath=.006*sin(clock*2.08);
   eye.position.set(-.119+.206*turn-.072*raise,1.421+breath-.062*turn+.094*raise,-.363+.093*reach-.132*raise);
   eye.position.add(bed);
   aim.set(.558-.472*turn+.063*raise+.38*lower,.977-.21*turn+.322*raise+.345*lower,.391-.049*raise+.274*lower).add(bed);
   eye.lookAt(aim);eye.fov=53.83-8.26*turn-2.51*raise+8*lower;eye.updateProjectionMatrix();eye.updateMatrixWorld();
   hold.set(.108+.031*study,1.193+breath+.026*study-.429*lower,.082-.039*study-.306*lower);
   relic.position.lerpVectors(start,hold,raise);relic.position.y+=.061*sin(raise*Math.PI);
   relic.rotation.set(mix(0,-.819-.115*study,raise),-.84+.917*raise-.34*study,.071*raise+.126*study,'YXZ');
   h.set(-.042,.031+.024*(1-raise),-.068).applyQuaternion(relic.quaternion).add(relic.position);
   fist.position.copy(h);fist.quaternion.copy(relic.quaternion);
   fist.rotateY(Math.PI+.908*(1-raise));fist.rotateX(-Math.PI*.5);fist.rotateZ(-.092*(1-raise));
   grip(0,-.012,.003,reach,.147,.831);
   const w=stage.weather;
   w.fall=clock;w.drift=3+5.42*clock;w.cloud=6+.41*clock;
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   stage.sun=Daylight.path(.062);stage.sun.skyDay=0;
   const {night,amber}=skyState(stage),tone=night>.56?2:amber>.35?1:0;
   if(view.mode!==tone)view.light(tone);
   view.storyFlame([],clock,0);
   view.paint(7.47+clock,refresh,w,stage)
 }}
}
