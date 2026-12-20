import {T,group,V} from '../art/hunter/voxel.mjs';
import {grip,linework} from './craft-tools.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {trailPaper} from './keepsakes.mjs';
import {silk} from './maple-post.mjs';
import {PI,clamp,cos,sin,mix,smooth,atan2} from './land.mjs';

export function ridgeLesson(c){
 const m=c.tale.modal;
 if(!m?.person||m.node?.id!=='ridge'||m.at!==1)return;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=6.393,t=c.now-m.handTime;
 const lean=smooth(.219,1.117,t)*smooth(end,end-1.171,t);
 const wind=smooth(3.395,4.266,t);
 return {t,end,lean,distance:1.563,turn:.289-.064*wind,tilt:.318-.073*wind,
    name:'산막의 접힌 지도',verb:t<1.19?'지도를 펼치다':t<2.38?'숯가마 가는 길':t<3.974?'돌아오는 길':'손수건과 바람'}
}

// Only one copy of the creased paper and its old charcoal marks. The
// forester sees the back while the player can read the returning arrow.
function paperPair(ctx,waist){
 const root=group(waist,'가을에게 내민 접힌 지도');
 const width=13.256,height=15.39;
 const artwork=trailPaper();
 const sides=[];
 for(const side of [-1,1]){
   const half=ctx.brush(root,side<0?'가는 길':'오는 길');
   const {node,box,finish}=half;
   const x=width*.25*side;
   box(x,-height*.5,0,width*.5,height,.226,0xe5bf79);
   box(x,-height*.482,-.115,width*.465,height*.961,.038,0xdbb571);
   box(x,-.12,-.154,width*.498,.141,.07,0xc19154);
   box(.09*side,-height*.499,-.147,.16,height*.993,.08,0xa96e42);
   finish();
   const card=document.createElement('canvas');
   card.width=59;card.height=137;
   card.getContext('2d').drawImage(artwork,side>0?59:0,0,59,137,0,0,59,137);
   const map=new T.CanvasTexture(card);
   map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
   const face=new T.Mesh(new T.PlaneGeometry(width*.5,height),new T.MeshLambertMaterial({map}));
   face.name='도윤의 자취';face.position.set(x,0,.138);node.add(face);
   const palm=glove(ctx,node,side);
   sides.push({node,palm,side})
 }
 const mark=V();
 function update(t,now){
   const unfold=smooth(.166,1.164,t),tuck=smooth(3.44,4.113,t);
   const lift=smooth(.054,.909,t)-smooth(3.569,4.349,t);
   root.visible=lift>.006;
   if(!root.visible)return;
   const opening=unfold-tuck;
   root.userData.open=opening;
   root.position.set(.269-2.633*tuck,8.049-18.73*(1-lift)+.153*sin(2.163*now),19.17+3.21*(1-lift));
   root.rotation.set(-.299-.351*(1-lift)+.017*sin(1.621*now),-.063+.122*tuck,-.021+.08*tuck+.017*cos(1.87*now),'YXZ');
   root.scale.set(1,.831,1);
   for(const {node,palm,side} of sides){
     node.rotation.y=-side*(.112+.977*(1-opening)+.023*sin(now*1.811+side));
     const contact=side>0?smooth(3.849,3.361,t):1;
     palm(side*6.43,-4.966,.15,contact,-.173,22.74)
   }
   const reverse=smooth(2.163,3.008,t);
   const u=mix(27.6,64.4,reverse),v=mix(19.3,91.8,smooth(1.6,3.049,t));
   const side=u<59?sides[0]:sides[1];
   mark.set((u/118-.5)*width,(.5-v/137)*height,.296);
   mark.applyQuaternion(side.node.quaternion).multiply(root.scale).applyQuaternion(root.quaternion).add(root.position);
   return mark
 }
 return update
}

function leafStick(waist){
 const {mesh,stretch,knot,finish}=linework(waist,'가을이 짚은 길',15);
 const stem=V(),fork=V(),nub=V(),bend=V(),mid=V(),tip=V();
 mesh.visible=false;
 return (palm,mark,reach,age)=>{
   mesh.visible=reach>.001&&!!mark;
   if(!mesh.visible)return;
   mesh.userData.trace=reach;
   const h=palm.position,k=reach;
   // The hooked hazel tip reaches around the left edge of the paper.
   // The guide's fingers stay behind it while the tip traces its face.
   stem.set(.5,.581,1.177).add(h);
   fork.set(-8.745,h.y+.646,20.865).lerp(stem,1-k);
   bend.set(-6.88,h.y+1.197,22.786).lerp(stem,1-k);
   tip.copy(mark).lerp(stem,1-k);
   tip.z+=1.391*sin(PI*smooth(1.63,2.91,age))+.163;
   mid.lerpVectors(bend,tip,.686);mid.z+=.862*k;mid.y+=.417*k;
   stretch(stem,fork,.462*k,0x69321c);
   stretch(fork,bend,.416*k,0x80422a);
   stretch(bend,mid,.373*k,0x66311c);
   stretch(mid,tip,.263*k,0x71331c);
   nub.lerpVectors(mid,tip,.838);
   stretch(nub,tip,.296*k,0x392018);
   for(let j=0;j<3;j++){
     nub.lerpVectors(fork,bend,.201+j*.125);
     knot(nub,.494*k,.604*k,.531*k,j===1?0x982b1e:0xedab4c,.31)
   }
   knot(mid,.481*k,.431*k,.421*k,0xba6d2d);
   knot(tip,.296*k,.306*k,.298*k,0x431913);
   finish()
 }
}

function kerchief(ctx,waist){
 const grip=group(waist,'접어 둔 붉은 손수건');
 const hem=group(grip,'가을에게 보인 소맷단');
 const wave=silk(ctx,hem),hand=glove(ctx,grip,1);
 const end=ctx.brush(hem,'손에 쥔 옷감');
 end.box(.12,-.056,.042,.189,.114,.044,0xb82a1b);
 end.box(.05,-.027,.068,.082,.018,.022,0xfa9257);
 end.finish();
 return (c,t,now)=>{
   const amount=smooth(3.845,4.545,t)-smooth(5.422,6.079,t);
   grip.visible=amount>.008;
   if(!grip.visible)return;
   const w=Moontrail.wind(c);
   const yaw=atan2(-w.y,w.x)-waist.parent.rotation.y-waist.rotation.y;
   const gust=clamp(w.strength*(.876+.131*sin(3.92*now)));
   const lay=cos(yaw);
   grip.position.set(1.44-4.184*lay+5.4*(1-amount),10.134-15.592*(1-amount)+.18*sin(3.67*now),19.72+sin(yaw)*3.09);
   hand(.774,-.775,.271,1,-.153,21.187);
   hem.scale.setScalar(18.14);hem.position.y=1.143;
   hem.rotation.set(0,yaw,.011*sin(2.08*now),'YXZ');
   wave(now,gust,1,smooth(4.013,4.816,t)*smooth(6.17,5.351,t),0);
   grip.userData.downwind=cos(yaw+waist.parent.rotation.y+waist.rotation.y)*w.x-sin(yaw+waist.parent.rotation.y+waist.rotation.y)*w.y
 }
}
export function mapleGuide(a,waist,head,c,material){
 const ctx=fieldBrush(material),{move,hands}=grip(waist);
 let paper,age=-1,last=-1,reach=0;
 const branch=leafStick(waist),cloth=kerchief(ctx,waist);
 const cues=[['mapFold',.601],['mapTap',1.538],['mapTap',3.037],
    ['mapFold',3.655],['openPacket',4.156],['silkWind',4.918]];
 function pose(now,dt,d,talking){
   const m=c.tale.modal,active=talking&&m?.person===a&&m.node.id==='ridge';
   const lesson=active?ridgeLesson(c):null;
   age=lesson?.t??-1;
   const turn=smooth(1.529,3.032,age);
   reach=smooth(.792,1.407,age)*smooth(3.703,3.086,age);
   const show=smooth(4.227,4.881,age)*smooth(6.292,5.415,age);
   if(reach>.001){
     const base=hands[0].position;
     const x=mix(base.x,-11.19+1.539*turn,reach);
     const y=mix(base.y,12.329-5.782*turn,reach);
     const z=mix(base.z,15.023-.963*turn,reach);
     move(0,x,y,z,-.11,.183,.16)
   }
   const read=smooth(.317,1.106,age)*smooth(4.02,3.173,age);
   head.rotation.x+=read*(.239+.12*turn)+.12*show;
   const east=clamp(Math.PI*.5-waist.parent.rotation.y,-.58,.58);
   head.rotation.y+=read*(-.189+.251*turn)+east*show;
   if(age>=0&&last>=0&&age-last<.31)for(const [cue,at] of cues){
     if(last<at&&age>=at){
       if(cue==='mapFold')MarshAudio.play('mapFold',-.137);
       else MarshAudio.grove(cue,a.x/8,a.y/8,cue==='mapTap'?.872:.69)
     }
   }
   last=age
 }
 function rig(now){
   if(age>=0)paper??=paperPair(ctx,waist);
   const mark=paper?.(age,now);
   cloth(c,age,now);
   branch(hands[0],mark,reach,age)
 }
 return {pose,rig}
}
