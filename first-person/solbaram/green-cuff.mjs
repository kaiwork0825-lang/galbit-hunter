import {T,V,group,vox} from '../../art/hunter/voxel.mjs';
import {hand,adjustUpper} from '../../art/hunter/motion.mjs';
import {guide} from '../resident-poses.mjs';
import {pinchingHand} from '../stream-leaves.mjs';
import {sin,cos,smooth,PI,mix,clamp,min,atan2,hypot} from '../land.mjs';
import {plant} from './boot-laces.mjs';

const part=1.158,pass=2*part,pause=3.912,finish=7.645;
const gestures=['바늘 넣기','가운데 기우기','끝까지 꿰매기','도윤의 소매 잡기'];

// Use the right cuff's own axes. From here to the last night, every
// exposed loop covers exactly one of the stitches on the original coat.
function darn(cuff,root,bearing){
 const sewn=cuff.getObjectByName('소맷단을 기운 자리');
 const tear=group(cuff,'찢어진 소매');
 const loops=[],cracks=[];
 const thread=group(cuff,'솔잎 빛 실과 바늘');
 const needle=group(thread,'바느질 바늘');
 vox(needle,'은빛 바늘과 바늘귀',0,0,0,.067)
   .b(0,-1,-1,35,1,1,'a1b4c4').b(3,0,-1,34,1,1,'f9f4d9')
   .b(30,-2,-1,35,2,1,'e9ca7e').b(31,-1,-1,34,1,2,'46532c')
   .b(32,-1,1,34,2,3,'bbefa5').build();
 for(let k=0;k<6;k++){
   const x=-15+k*5,y=-27-k%2;
   const loop=group(tear,'초록 실 '+(k+1));
   vox(loop,'한 땀',0,0,0,.212).b(x,y,13,x+4,-24,16,k%2?'6caa75':'a4d498')
     .b(x+1,y+1,16,x+3,-24,17,k%2?'9bd575':'cbf29b').build();
   const slit=group(tear,'풀린 올 '+(k+1));
   const j=-26-k%2;
   vox(slit,'올이 나간 곳',0,0,0,.106)
     .b(x*2,j*2-1,28,x*2+10,2*j+3,30,'1b1418')
     .b(x*2+2,j*2+2,29,x*2+9,2*j+4,31,k%2?'447957':'569261')
     .b(x*2+1,j*2-3,29,x*2+7,2*j-1,31,'163528')
     .b(x*2+4,j*2+2,30,x*2+6,2*j+6,34,'95ad7c').build();
   loops.push(loop);cracks.push(slit)
 }
 const wool=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.92}),104);
 wool.name='바늘귀를 따라 흐르는 초록 실';
 wool.frustumCulled=false;
 wool.instanceMatrix.setUsage(T.DynamicDrawUsage);
 thread.add(wool);
 const col=new T.Color(),mat=new T.Matrix4();
 const p=V(),q=V(),a=V(),b=V(),eye=V(),along=V(),grip=V(),tug=V(),fixed=V();
 const up=V(1,0,0);
 const left=pinchingHand(root,-1),right=pinchingHand(root,1);
 left.hand.name='소맷단을 받친 손';right.hand.name='바늘을 잡은 손';
 const state={sewn,loops,cracks,needle,left:left.hand,right:right.hand,grip,fixed};
 function move(now){
   const {time:t,progress:raw,lean,take,pull,away,letGo,offer}=now;
   const stage=min(5,Math.floor(raw)),u=clamp(raw-stage);
   const dip=smooth(.023,.302,u)*smooth(.712,.471,u);
   const through=smooth(.257,.6,u),tight=smooth(.508,.786,u);
   const advance=smooth(.811,.986,u),next=min(5,stage+1);
   const k=-2.756+1.06*stage,offset=mix(stage%2,next%2,advance)*.201;
   const laid=stage+(u>.645?1:0);
   state.count=laid;state.dip=dip;
   sewn.visible=laid===6&&raw>=5.957;
   tear.visible=!sewn.visible;
   for(let i=0;i<6;i++){
      loops[i].visible=i<laid;cracks[i].visible=i>=laid
   }
   const retract=1-lean+away;
   const drift=.065*sin(2.54*t);
   const offX=(2.505-.135*stage)*(tight-advance)+.156*sin(PI*through);
   p.set(k+offX+.38*(1-through+advance)+advance*(next-stage)*1.06,
     -5.26-offset-.56*(through-advance)+drift+.517*(tight-advance),
     4.265+.083*cos(t*2.17)-1.508*dip+(.995-.104*stage)*(tight-advance));
   // Let the point pivot through the cloth, then bring the eye up and
   // draw the extra length into a slack arc behind the right thumb.
   p.x+=5.783*retract;p.y-=6.93*retract;p.z+=3.613*retract;
   along.set(1,.27-.844*through+.844*advance,.612+.382*dip-.22*(tight-advance)).normalize();
   needle.position.copy(p);
   needle.quaternion.setFromUnitVectors(up,along);
   eye.copy(p).addScaledVector(along,2.18);
   a.set(k+advance*(next-stage)*1.06,-5.43-offset,3.312);
   // While the needle is still approaching, let the free length hang
   // from its eye. Lay it alongside the left thumb before pulling.
   if(lean<1){
     q.copy(eye);q.y-=2.18;q.z-=1.627;q.x-=1.03;
     a.lerp(q,1-smooth(.043,.687,lean))
   }
   // The far end runs through the eye and around the palm.
   grip.copy(p).addScaledVector(along,1.826);
   tug.set(2.491,-5.829,3.393);
   grip.lerp(tug,take);
   fixed.set(-2.657,-5.88,3.197);
   for(const [arm,s,where,release]of [[left,-1,fixed,1-offer+letGo],[right,1,grip,letGo]]){
      const o=arm.hand;
      o.visible=release<.995&&(s<0||lean>.003);
      if(!o.visible)continue;
      cuff.localToWorld(o.position.copy(where));
      o.position.x+=release*.591*sin(bearing+s*.94);
      o.position.z+=release*.591*cos(bearing+s*.94);
      o.position.y-=.325*release;
      const angle=bearing+s*(.764+.326*release+(s>0?.133+.309*take:0));
      o.rotation.set((s>0?-.058-.16*take:.113)+.13*release-.109*dip*(s>0),angle,s*(.307+.113*pull+.045*sin(t*2.24)),'YXZ');
      arm.open(release+.083*pull,sin(t*2.8))
   }
   right.hand.localToWorld(b.set(.038,.017,.076));
   cuff.worldToLocal(b);
   let cursor=0;
   const node=(x,y,z,k,sz=.147)=>{
     mat.makeScale(sz,sz,sz).setPosition(x,y,z);
     wool.setMatrixAt(cursor,mat);wool.setColorAt(cursor++,col.setHex(k))
   };
   thread.visible=lean>.003&&away<.992;
   if(thread.visible){
     const tension=1-.87*(tight-advance);
     if(raw<5.963)for(let i=0;i<71;i++){
       const h=i/70,lift=sin(h*PI),end=1-.7*sin(PI*advance);
       q.copy(a).lerp(eye,h);q.x-=lift*(.863+.411*sin(h*PI*2))*tension*end;
       q.y+=lift*(.366+.317*cos(7*h))*tension;
       q.z+=lift*(.11+1.393*tension)*end;
       node(q.x,q.y,q.z,i<37?0x76cd77:0xc3f394)
     }
     for(let i=0;i<33;i++){
       const h=i/32;
       q.copy(eye).lerp(b,h);q.y-=.741*sin(h*PI);q.z+=.239*sin(h*PI*2);
       node(q.x,q.y,q.z,i<17?0x93de7d:0x68b363)
     }
     wool.count=cursor;wool.instanceMatrix.needsUpdate=wool.instanceColor.needsUpdate=true
   }

 }
 return {move,state}
}

export function greenCuff(f,v){
 const {stage,plan:p,root}=f;
 const friend=guide(stage,v),rig=friend.rig,now={};
 const ground=p.floor(0,-.164);
 rig.position.set(p.X(0,-.164),ground,p.Z(0,-.164));
 root.add(rig);
 const focus=V(),point=V(),seam=V(),look=V();
 let arm,shirt,smile,round=0,start=-Infinity,until=pause;
 const b={stride:0,moving:false,kneel:1,speed:0,call:false,x:rig.position.x*8,y:rig.position.z*8};
 b.fit=(h,rise)=>{
   const {time:t,offer,meet,pull,smirk,letGo}=now;
   if(!arm){
     arm=h.legs[0].cuff;
     shirt=darn(arm,root,p.bearing);
     smile=group(h.head,'웃음을 참는 입술',0,.326,9.1);
     vox(smile,'입꼬리',0,0,0,.228).b(-7,-1,-1,7,2,1,'703129')
       .b(-8,1,0,-6,3,1,'803522').b(6,1,0,8,3,1,'803522').b(-5,1,0,4,2,1,'ffdf96').build()
   }
   plant(h,rise,1,0);
   const breath=sin(2.728*t);
   const reach=.724+.276*offer;
   const gaze=1-meet;
   const nod=.141*smirk*sin(6.21*t)+.048*sin(2.474*t);
   adjustUpper(h,.147+reach*.105+breath*.013+.113*pull,.133+.087*offer,-.041+.024*smirk,.13);
   h.head.rotation.x=.516*gaze+.057*nod-.17*meet;
   h.head.rotation.y=-.389*gaze;
   h.head.rotation.z=-.078+.201*smirk;
   if(meet){
     h.torso.updateWorldMatrix(true,false);
     h.torso.worldToLocal(point.copy(v.eye.position)).sub(h.head.position);
     h.head.rotation.y=mix(h.head.rotation.y,clamp(atan2(point.x,point.z),-.76,.76),meet);
     h.head.rotation.x=mix(h.head.rotation.x,clamp(atan2(-point.y,hypot(point.x,point.z)),-.67,.67)+nod,meet)
   }
   smile.visible=smirk>.11;smile.scale.set(.78+.28*smirk,.32+.6*smirk,1);
   hand(h,1,point.set(10.747,10.04+.159*breath,8.461));
   hand(h,0,point.set(-9.872+2.811*offer-.76*letGo,10.36+4.13*offer+.084*breath+1.553*pull,
    10.062+8.645*offer+1.79*pull-4.04*letGo));
   h.palms[0].rotation.set(.241+.249*offer,-.282-.159*offer,-.287+.061*sin(2.331*t));
   h.palms[0].scale.set(.864,.819,.859);
   for(const [i,strip]of h.scarf.entries()){
     for(let j=0;j<strip.length;j++)strip[j].rotation.z+=sin(t*3.31-j*.616+i*.38)*.057
   }
 };
 function key(k){
   if(f.t<until||!['KeyE','Enter','Space'].includes(k))return false;
   if(round===4)return true;
   start=f.t;round++;until=start+(round===4?5.752:round===3?pass+.673:pass);
   f.m.buttons=[];f.m.hot=-1;
   return false
 }
 function tick(cross){
   const {X,Z}=p;
   const sound=(id,gain)=>MarshAudio.grove(id,X(0,.47),Z(0,.47),gain,
       {x:X(0,.47)*8,y:Z(0,.47)*8,ambient:true,session:f.sounds});
   if(cross(1.776))sound('sift',.457);
   if(cross(2.941))MarshAudio.play('pinchStem',-.211);
   if(round>0&&round<4){
     for(let j=0;j<2;j++){
       if(cross(start+part*(j+.211)))MarshAudio.play('needleIn',-.167+round*.059);
       if(cross(start+part*(j+.684)))sound('drawCord',.315+j*.043-.008*round)
     }
     if(round===3&&cross(start+pass+.063))MarshAudio.play('glovePick',.243)
   }
   if(round===4){
     if(cross(start+.46))MarshAudio.play('glovePick',.162);
     if(cross(start+.773))sound('drawCord',.593);
     if(cross(start+2.102))MarshAudio.play('oilWipe',-.098);
     if(cross(start+4.441))sound('sift',.367)
   }
   return round===4&&f.t-start>=finish
 }
 function frame(dt){
   const t=f.t,s=t-start,u=round===4?s:-1;
   const progress=round>3?6:round?2*(round-1)+clamp(s/part,0,2):0;
   const near=smooth(1.349,3.563,t)*smooth(2.443,1.218,u);
   const offer=smooth(1.204,2.893,t);
   const lean=smooth(2.532,3.713,t);
   const away=round===3?smooth(pass-.076,pass+.538,s):round===4?1:0;
   const take=smooth(.012,.579,u);
   const pull=smooth(.616,1.058,u)*smooth(1.789,1.246,u);
   const letGo=smooth(1.817,2.838,u);
   const smirk=smooth(2.309,2.839,u)*smooth(6.674,5.111,u);
   const meet=smooth(1.825,.741,t)+smooth(1.49,2.304,u);
   const {eye}=v;
   const x=mix(-.345,-.338,near),z=mix(1.705,1.134,near);
   eye.position.set(p.X(x,z),ground+1.226-.151*near+.003*sin(t*2.277),p.Z(x,z));
   Object.assign(now,{time:t,lean,offer,take,pull,away,letGo,progress,meet,smirk});
   friend.animate(t,dt,p.bearing,b);
   rig.updateMatrixWorld(true);
   shirt.move(now);
   rig.getObjectByName('Eyes').getWorldPosition(focus);
   focus.y-=.218;
   arm.localToWorld(seam.set(.19,-5.511,3.852));
   look.copy(focus).lerp(seam,near*.985);
   eye.lookAt(look);eye.rotateZ(.005*cos(t*2.413)+.158*near);
   eye.fov=48.317-20.818*near;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   if(__DEBUG__)Object.assign(now,{...shirt.state,arm,seam})
 }
 function line(){
   const {t}=f,u=t-start;
   if(t>.391&&t<2.036)return ['도윤','놔둬. 집에 가서 하지 뭐.'];
   if(t>2.091&&t<3.887)return ['나','집에 가면 또 잊어버리잖아.'];
   if(round===1&&u<1.886)return ['도윤','아야.'];
   if(round===2&&u<2.042)return ['나','엄살은. 옷만 찔렀거든?'];
   if(round===3&&u>.872&&u<2.925)return ['나','됐다. 어디 좀 보자.'];
   if(round!==4)return;
   if(u>.516&&u<2.581)return ['나','이 실은 절대 안 끊어져.'];
   if(u>2.744&&u<4.326)return ['도윤','또 터지면?'];
   if(u>4.52&&u<7.128)return ['나','가져와. 몇 번이고 기워 줄게.']
 }
 function prompt(button){
   if(f.t<until)return;
   if(round<4)button(59,339,452,282,'E',gestures[round]);
   else button(59,776,453,152,'E','조사 계속')
 }
 return {key,frame,tick,prompt,line,get done(){return round===4&&f.t>=until},
  get fade(){return round===4?smooth(finish,finish-.448,f.t-start):1},now}
}
