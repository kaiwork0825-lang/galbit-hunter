import {V,group,vox} from '../../art/hunter/voxel.mjs';
import {guide} from '../resident-poses.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {glove} from '../wool-glove.mjs';
import {mug} from '../keepsakes.mjs';
import {signalHand,steam} from '../old-camp.mjs';
import {handUp} from '../canyon-call.mjs';
import {skyState} from '../ephemeris.mjs';
import {PI,abs,sin,cos,angle,atan2,max,min,clamp,mix,smooth,damp,blocked,hypot,floorY,height,bank,wet,rememberCamp,bootAt} from '../land.mjs';
import {hand} from '../../art/hunter/motion.mjs';

const ground=(x,z)=>max(.013,height(x,z),floorY(x,z));

// Choose an actual walkable approach in the seed's own marsh. The tent
// and abandoned packs came later. The friends can meet here for the first
// time even on the narrow strips of dry land in a different expedition.
export function path(p){
 const x=p.x/8+1.38,z=p.y/8-.71;
 let best=-Infinity,place;
 function test(a,b){
   const u=x+a,w=z+b,y=ground(u,w);
   if(blocked(u,w,.42)||wet(u,w))return;
   for(let j=0;j<24;j++){
     const turn=j*PI/12+.117,dx=sin(turn),dz=-cos(turn);
     let fit=0,near=0,slope=0,last=y;
     for(let l=.26;l<=10.4;l+=.26){
       const U=u+dx*l,W=w+dz*l,h=ground(U,W);
       if(blocked(U,W,.359)||wet(U,W)||abs(h-last)>.16)break;
       slope+=abs(h-last);last=h;fit=l;
       if(l<2.83&&abs(y-h)>.122)break;
       if(bank(U,W)<2.6)near+=.074
     }
     const score=fit+near-.6*slope+.447*cos(turn);
     if(fit>=2.55&&score>best){
       place={X:u,Z:w,x:u+dx*fit,z:w+dz*fit,turn,walk:fit};best=score
     }
   }
 }
 for(const [a,b] of [[0,0],[-1.12,0],[1.24,.55],[.41,-1.02]])test(a,b);
 // The old site can be wedged against a crossing, a tree or a wet bank.
 // In the memory we met within earshot of the cups, on the nearest
 // dry clearing with enough space for the approach and both hands.
 for(let l=2.65;l<23&&!(place?.walk>=5.43);l+=2.15){
    for(let i=0;i<16;i++){
       const a=i*PI/8+.414;
       test(l*sin(a),l*cos(a));
       if(place?.walk>8.5)break
    }
 }
 return place
}

export function cupPath(c,v,m){
 const p=c.tale.mark(m.node,0);
 rememberCamp(p);
 const plan=path(p);
 if(!plan)return null;
 const root=group(v.scene,'도윤과 둘이서 · 두 번 불기');
 const ruin=v.scene.getObjectByName(m.node.name),show=ruin?.visible;
 if(ruin)ruin.visible=false;
 const hiding=v.scene.children.filter(o=>o.visible&&o.userData.presentDay);
 for(const o of hiding)o.visible=false;
 const {X,Z}=plan,fy=ground(X,Z);
 const {eye}=v,stage=Object.create(c),weather={...c.weather,rain:0,wet:.135,snow:0,wind:.183,cover:.141,pulse:0,fog:.054};
 stage.hero={...c.hero,x:plan.x*8,y:plan.z*8,moving:false,running:false};stage.weather=weather;
 stage.walkingMemory=true;
 stage.sun=Daylight.path(.303);stage.sun.skyDay=0;
 const other=guide(c,v);
 const {rig}=other;
 const base=V(X,fy,Z);
 root.add(rig);rig.position.copy(base);
 const bank={root,call:signalHand(v.material,root)};
 const ctx=fieldBrush(v.material);
 function tin(){
   const cup=mug(ctx,root,false);
   const coffee=ctx.brush(cup,'도윤이 탄 커피');
   for(let i=0;i<4;i++){
     coffee.b.local(0,.154,0,PI*i/4);
     coffee.box(0,0,0,.144,.003,.061,0x612f16)
   }
   coffee.b.reset();
   coffee.box(.009,.158,-.039,.052,.002,.013,0xc88346);
   coffee.box(-.024,.158,-.032,.027,.002,.008,0xe0ab63);
   coffee.box(.042,.158,.027,.017,.002,.009,0xa56427);
   const surface=coffee.finish();
   const bubbles=[];
   for(let j=0;j<5;j++){
     const b=ctx.brush(cup,'잔 가장자리에 번지는 거품');
     b.box(0,0,0,.006+.003*(j%2),.003,.004,0xd39048);
     bubbles.push(b.finish())
   }
   cup.userData.impact=(t,side)=>{
     const on=t>=.855&&t<1.793;
     const k=t-.855,energy=on?(1-k/.938)**2:0;
     const roll=on?sin(k*24.73)*energy:0;
     surface.position.y=roll*.0018;
     surface.rotation.z=.093*side*roll;
     for(let j=0;j<bubbles.length;j++){
       const v=bubbles[j],l=(k-j*.023)/.331;
       v.visible=on&&l>0&&l<1;
       if(!v.visible)continue;
       const x=side*(.061+.013*sin(l*PI+j));
       v.position.set(x,.156+.011*roll+(.014+.008*sin(j*1.47))*sin(l*PI),-.023+j*.011);
       v.scale.setScalar(sin(PI*l))
     }
   };
   return cup
 }
 const guest=tin(),mine=tin(),held=glove(ctx,mine,1);
 mine.name='내 양철잔';
 const steamAt=steam(root,.098);
 // Curl four open fingertips around the wire, above the lower lug.
 // The palm and sleeve meet at the same animated grip used by the IK.
 const grip=vox(guest,'손잡이를 쥔 반장갑',.158,.084,0,.007);
 grip.b(0,-6,-6,10,6,5,'784026',1).b(5,-4,-6,11,6,5,'95512f',1)
     .b(-2,-5,1,6,6,6,'814326',1).b(1,4,-5,8,6,5,'ad653d',1)
     .b(-5,6,-4,5,8,3,'e59b52',1).b(-6,7,-2,1,9,2,'ffc87d');
 for(let j=0;j<4;j++){
   const y=4-j*3,x=-5+(j===3?2:0);
   grip.b(x,y-1,-5,4,y+1,0,'a55b34',1).b(x-1,y-1,-4,x+3,y+1,3,'df9252',1)
     .b(x-1,y,-2,x+1,y+1,3,'f7b16b')
 }
 grip.build();
 const a={x:plan.x,z:plan.z,base:ground(plan.x,plan.z),yaw:plan.turn-PI+1.24,pitch:-.093,walk:0,
   speed:0,age:0,since:-11,at:Infinity,meet:Infinity,toast:Infinity,again:3.43,lead:null,step:0,first:null};
 const b={stride:0,moving:false,kneel:0,point:0,speed:0,part:0,blowing:true,call:false,time:0,x:X*8,y:Z*8};
 const distance=()=>hypot(a.x-X,a.z-Z);
 const goal=()=>atan2(X-a.x,a.z-Z);
 function call(){
   if(a.age-a.since<1.71||a.meet!==Infinity)return;
   if(isFinite(a.at)&&a.age-a.at<1.26){a.waitReply=true;return}
   a.waitReply=false;
   a.since=a.age;
   a.first??='me';a.answered=true;
   a.again=a.age+1.636;MarshAudio.play('glovePick',.12)
 }
 function sound(){
   // The first note starts only after the mouthpiece reaches the lips.
   a.at=a.age;a.first??='him';a.again=a.age+6.318;
   a.side=angle(goal()-a.yaw);a.pan=.867*sin(a.side);
   a.breath=false
 }
 function move(dt,x,z){
   const len=max(1,hypot(x,z)),step=dt*2.92/len;
   const u=(x*cos(a.yaw)+z*sin(a.yaw))*step,w=(x*sin(a.yaw)-z*cos(a.yaw))*step;
   const ok=(x,z)=>!blocked(x,z,.256)&&!wet(x,z)&&hypot(x-X,z-Z)<plan.walk+1.27&&hypot(x-X,z-Z)>1.33;
   const oldX=a.x,oldZ=a.z;
   if(ok(a.x+u,a.z))a.x+=u;
   if(ok(a.x,a.z+w))a.z+=w;
   const d=hypot(a.x-oldX,a.z-oldZ);
   a.speed=damp(a.speed,d>.003?1:0,10,dt);
   a.walk+=d;
   if(a.walk>a.step+.89){
     a.step+=.89;
     const step=bootAt(a.x,a.z,a.yaw,PI*a.walk/.89,weather.wet);
     MarshAudio.companion(step.kind,step.x,step.z,2.92)
   }
   a.base=damp(a.base,ground(a.x,a.z),17,dt);
   if(!d&&(x||z))a.stuck=(a.stuck||0)+dt;
   else a.stuck=0
 }
 function tick(dt,x,z,turn,look){
   const prev=a.age;a.age+=dt;
   if(a.meet===Infinity){
     a.yaw+=turn;a.pitch=clamp(a.pitch+look,-1.18,.959);
     move(dt,x,z);
     if(a.age>=a.again)sound();
     if(a.waitReply&&a.age-a.at>=1.26)call();
     if(a.age>=a.at+.422&&prev<a.at+.422){
       a.side=angle(goal()-a.yaw);a.pan=.866*sin(a.side);
       MarshAudio.play('whistleup',a.pan)
     }
     if(a.age>=a.since+.481&&prev<a.since+.481)MarshAudio.play('whistledown',.07);
     if(a.age>1.8&&distance()<2.741&&abs(angle(goal()-a.yaw))<.63&&abs(a.pitch)<.82&&a.age-a.at>1.497&&a.age-a.since>1.441){
       a.meet=a.age;a.lead={x:a.x,z:a.z,yaw:a.yaw,pitch:a.pitch};a.again=Infinity
     }
     return
   }
   const ago=a.age-a.meet,t=a.age-a.toast;
   const f=smooth(.033,1.263,ago);
   a.speed*=1-f;
   a.yaw+=angle(goal()-a.yaw)*min(1,dt*5.9);
   const k=1.525/max(.01,hypot(a.lead.x-X,a.lead.z-Z));
   a.x=mix(a.lead.x,X+(a.lead.x-X)*k,f);
   a.z=mix(a.lead.z,Z+(a.lead.z-Z)*k,f);
   a.base=damp(a.base,ground(a.x,a.z),10,dt);
   // Frame the face above the rims even when the approach crosses
   // the edge of the old clearing. Keep both boots on the actual cell.
   base.y=ground(X,Z);
   const level=atan2(base.y-a.base,distance());
   a.pitch=mix(a.lead.pitch,level-.11,f)-.121*smooth(-.13,.684,t)*smooth(2.01,.914,t);
   if(t>=.857&&prev-a.toast<.857)MarshAudio.play('tinToast',.016);
   if(t>=2.613&&prev-a.toast<2.613)MarshAudio.play('friendLaugh',-.168);
   if(t>=3.218&&prev-a.toast<3.218)MarshAudio.play('ownLaugh',.1)
 }
 const up=V(),off=V(),end=V(),dir=V(),ray=V();
 let smile;
 const rise=t=>smooth(.041,.856,t)*smooth(2.372,.952,t);
 b.offer=h=>{
    const age=a.age-a.meet,t=a.age-a.toast;
    const grin=smooth(2.219,2.65,t)*smooth(4.839,4.03,t);
    const laugh=grin?sin(t*16.65)*grin:0;
    if(!smile){
      smile=group(h.head,'참지 못한 웃음',0,.67,9.16);
      vox(smile,'입꼬리',0,0,0,.344)
        .b(-6,-3,-1,6,1,1,'451e16').b(-6,0,0,6,2,1,'fff2b3')
        .b(-4,-3,0,4,-2,1,'be6947').b(-8,1,-1,-5,3,1,'ffdb96').b(5,1,-1,8,3,1,'ffdb96').build()
    }
    smile.visible=grin>.13;
    smile.scale.set(.65+.378*grin,.46+.392*grin+.17*laugh,1);
    h.head.rotation.z+=.094*grin;
    if(age>0)h.head.rotation.x+=.029*sin(age*4.06)*smooth(.9,1.47,age)+.094*laugh;
    h.eyes.scale.y*=1-.481*grin-.198*laugh;
    h.torso.rotation.x+=.073*grin+.041*laugh;
    const r=rise(t);
    if(age>0){
       const beat=smooth(.16,.35,age)*smooth(.896,.519,age)+.542*smooth(2.32,2.76,age)*smooth(3.43,2.9,age);
       const glance=smooth(.44,1.017,age)*smooth(1.811,1.267,age);
       h.head.rotation.x+=.072*beat+.157*glance;
       h.head.rotation.y+=.182*glance;
       h.torso.rotation.x+=.047*beat
    }
    const lift=smooth(2.28,3.24,age);
    const arm=age>0?smooth(.44,1.759,age):0;
    // Keep the mug in the free hand even while Doyun is signalling.
    // Both the hand target and the rim move in the companion's frame.
    up.set(12,16.1+.171*sin(a.age*2.747),6.4).lerp(off.set(14.37,16.3+.126*sin(a.age*2.747),8.92),arm);
    up.y-=1.74*sin(arm*PI);
    up.lerp(off.set(14.132,27.342,11.724),lift);
    up.lerp(off.set(4.478,33.897,13.762),r);
    hand(h,1,up);h.palms[1].visible=false;
    if(grin)hand(h,0,off.set(-10,14+6.44*grin,6+3.461*grin))
 };
 function frame(dt,refresh){
    const age=a.age-a.meet,t=a.age-a.toast;
    const r=rise(t);
    const bob=.021*a.speed*sin(PI*2*a.walk/.89);
    eye.position.set(a.x,a.base+1.61+bob+.0047*sin(1.876*a.age),a.z);
    eye.rotation.set(a.pitch,-a.yaw,.002*a.speed*cos(PI*a.walk/.89),'YXZ');
    eye.fov=60-3*smooth(.1,1.28,age);eye.updateProjectionMatrix();eye.updateMatrixWorld();
    b.call=isFinite(a.at)&&a.age-a.at<1.671;b.time=b.call?4.6-(a.age-a.at):0;
    rig.position.y=base.y=ground(X,Z);
    other.animate(a.age,dt,atan2(a.x-X,a.z-Z),b);
    rig.updateMatrixWorld(true);

    guest.userData.impact(t,-1);
    mine.userData.impact(t,1);
    guest.position.copy(up).multiply(rig.scale).applyQuaternion(rig.quaternion).add(rig.position);
    // Both handles stay on the outside of the pair. Roll his wrist
    // behind the rim as I lift the other mug from the right.
    const wrist=.143+1.218*r;
    guest.position.add(off.set(-.174*cos(wrist),-.089,.174*sin(wrist)).applyQuaternion(rig.quaternion));
    guest.rotation.set(-.018,rig.rotation.y+wrist,.019,'YXZ');
    const show=smooth(2.788,3.75,age)*(1-smooth(2.637,3.706,t));
    mine.visible=show>.001;
    if(mine.visible){
      dir.set(.284,-.72+.361*show,-.655).applyQuaternion(eye.quaternion);
      mine.position.copy(eye.position).add(dir);
      ray.set(.197,0,.014).applyQuaternion(eye.quaternion);ray.y=.002;
      mine.position.lerp(end.copy(guest.position).add(ray),r);
      mine.rotation.set(.034,-a.yaw,.052-.045*r,'YXZ');
      held(.148,.071,.016,1,-.413,.944);
      if(__DEBUG__)a.separation=guest.position.distanceTo(mine.position)
    }
    steamAt(a.age,[guest,mine],true);
    handUp({film:'falls',time:a.age,canyonAt:a.since},bank,eye);
    stage.hero.x=a.x*8;stage.hero.y=a.z*8;
    const sky=skyState(stage);
    const mode=sky.night>.56?2:sky.amber>.35?1:0;
    if(mode!==v.mode)v.light(mode);
    weather.drift=1.83+6.21*a.age;weather.fall=2+a.age;weather.cloud=1.247+.5*a.age;
    v.paint(a.age+18,refresh,weather,stage)
 }
 function close(keep){
    if(keep)m.howFound=a.first;
    if(ruin)ruin.visible=show;
    for(const o of hiding)o.visible=true;
    v.scene.remove(root);
    root.traverse(o=>{
      o.geometry?.dispose();
      if(o.isInstancedMesh){o.dispose();o.material.dispose()}
    })
 }
 return {a,goal,distance,stage,frame,tick,call,close,plan}
}
