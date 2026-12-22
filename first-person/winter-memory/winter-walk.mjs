import {pressedStraw} from './pressed-straw.mjs';
import {snowHeel} from './snow-print.mjs';
import {winterPair} from './snow-perch.mjs';
import {pullThrough} from './warm-hand.mjs';
import {V,group} from '../../art/hunter/voxel.mjs';
import {hand} from '../../art/hunter/motion.mjs';
import {guide} from '../resident-poses.mjs';
import {skyState} from '../ephemeris.mjs';
import {sin,cos,PI,angle,smooth,damp,atan2,max,min,abs,clamp,mix,hypot,floor} from '../land.mjs';
import {windPath,place,pace,short} from './wind-path.mjs';
import {presses,metres} from './wind-heels.mjs';
import {winterAir} from './wind-air.mjs';

const ease=(t,a,b,c,d)=>smooth(a,b,t)*smooth(d,c,t);
const number=u=>floor(u+.5);
export function winterWalk(c,v,m){
 const p=c.tale.mark(m.node,5),plan=windPath(p);
 if(!plan)return;
 const root=group(v.scene,'작년 겨울 · 한 줄로 난 눈길');
 const present=v.scene.getObjectByName(m.node.name);
 const hiding=v.scene.children.filter(o=>o.visible&&(o.userData.presentDay||o===present));
 for(const o of hiding)o.visible=false;
 const traces=presses(root,v,plan),air=winterAir(root,plan);
 const straw=pressedStraw(v.scene,traces);
 const birds=winterPair(v,root,plan);
 const {eye}=v,stage=Object.create(c);
 const weather={...c.weather,rain:0,wind:.736,wet:.11,snow:.261,cover:.29,pulse:0,fog:.113};
 const {turn,side}=plan;
 const at=place(plan,metres(-6)),there=place(plan,metres(-10));
 stage.hero={...c.hero,x:at.x*8,y:at.z*8,moving:false,running:false};
 stage.sun=Daylight.path(.316);stage.sun.skyDay=0;
 stage.tutorial=null;stage.tale={modal:{observation:true}};stage.weather=weather;
 stage.walkingMemory=true;
 const guest=guide(stage,v),{rig}=guest;
 root.add(rig);
 const a={age:0,j:-6,x:at.x,z:at.z,y:at.y,speed:0,stop:Infinity,give:Infinity,finish:Infinity,
     yaw:turn,pitch:-.18,manual:-1,follow:false,started:false,turned:false,link:0,auto:false,pass:0,
     again:0,steps:0,extra:0,soft:0,keep:false};
 a.perch=!!birds;
 const heel=snowHeel(a,traces);
 const b={j:-10,x:there.x*8,y:there.z*8,ground:there.y,stride:0,step:0,speed:0,
   moving:true,kneel:0,point:0,time:0,call:false,history:true,power:0};
 // The key also lets returning players revisit the whole walk on an
 // expedition made before there were small tracks at the water's edge.
 const linked=m.fromBook||c.tale.q.smallPaw===(c.tale.q.lake?'lakeA':'lakeB');
 const glove=linked?pullThrough(plan,root,air,a,b,traces):null;
 const toward=()=>atan2(b.x/8-a.x,a.z-b.y/8);
 const bank=()=>hypot(b.x/8-a.x,b.y/8-a.z);
 let planted=[],voice=0,head;
 const elbow=V();
 b.offer=h=>{
   const t=a.age-a.give,hold=a.age-a.stop;
   const check=smooth(1.13,2.74,t)*smooth(4.796,2.872,t);
   const twist=smooth(4.6,8.91,b.j)*smooth(4.67,3.38,a.age-a.finish);
   const noticing=ease(hold,.176,.76,1.338,2.322)*(1-smooth(0,.6,t));
   const nod=ease(hold,2.238,2.53,2.551,2.831)+ease(t,1.414,1.632,1.69,1.98);
   const drift=sin(a.age*2.68);
   h.torso.rotation.x+=.087+.028*cos(b.stride)+.11*noticing;
   h.torso.rotation.y-=side*(.35*check+.588*twist);
   h.head.rotation.x+=.113+.174*noticing+.08*nod-.095*check-.15*twist;
   h.head.rotation.y-=side*(.611*check+1.031*twist);
   h.head.rotation.z+=.063*nod;
   h.eyes.scale.y*=.87-.117*b.power-.213*nod;
   head=h.head;
   for(const [k,strip] of h.scarf.entries())for(const [i,s] of strip.entries()){
     const phase=6.38*a.age-i*.663+k*.84;
     s.rotation.x+=.042*drift+.043*sin(phase);
     s.rotation.z+=.049*sin(phase*.87)+.018*cos(phase*1.63)
   }
   // As he passes, his near mitten opens the space alongside him.
   const signal=ease(t,.866,1.578,1.903,2.644);
   if(signal){
     const index=side>0?0:1;
     const wrist=h.palms[index];
     elbow.copy(wrist.position).applyQuaternion(h.torso.quaternion).add(h.torso.position).add(h.pelvis.position);
     elbow.lerp(V(-side*16.87,26.499+2.326*cos(4.427*t),6.3),signal);
     hand(h,index,elbow);
     wrist.rotation.set(.25,-.23*side,-.23*side)
   }
 };
 b.fit=(h,rise)=>{planted=traces.fit(h,b.j,b.power,rise);glove?.feet(h,rise)};
 function pass(){
   if(isFinite(a.give)||a.age-a.stop<4.075)return;
   a.give=a.age;a.manual=-1;a.auto=false;a.follow=true;
   MarshAudio.play('glovePick',.31*side)
 }
 function cue(){
   if(isFinite(a.finish))return glove?glove.accept():a.age-a.finish>1.41;
   if(isFinite(a.stop)&&!isFinite(a.give))pass();
   else if(!isFinite(a.stop)||a.age-a.give>3.38)a.auto=!a.auto;
   return false
 }
 function press(A,j,friend){
    const before=number(A.j),after=number(j);
    A.j=j;
    for(let k=before+1;k<=after;k++){
       const mark=traces.plant(k,friend);
       if(mark)air.scatter(mark.p,mark.packed,k,a.age);
       A.steps=(A.steps||0)+1;
       if(friend&&a.j===0&&a.give===Infinity)a.extra++
    }
 }
 function tick(dt,u,w,turnBy,look){
    a.age+=dt;
    const studying=heel.tick(w,turnBy,look);
    if(studying){w=turnBy=look=0}
    const walk=!studying&&(w>.28||a.auto);
    if(walk||a.age>10.881||abs(turnBy)+abs(look)>.002)a.peeking=false;
    const join=a.age-a.give,stop=a.age-a.stop;
    if(!isFinite(a.stop)){
       if(walk)a.started=true;
       a.speed=damp(a.speed,walk?1:0,12,dt);
       const next=min(0,a.j+a.speed*dt*2.12);
       press(a,next,false);
       if(!next){
          a.stop=a.age;a.caught=b.j;a.auto=false;a.speed=0
       }
    }else if(join>=3.41&&!isFinite(a.finish)){
       a.speed=damp(a.speed,walk?1:0,12,dt);
       a.pass=min(1,a.pass+a.speed*dt*1.19);
       if(a.pass===1)press(a,min(8,a.j+a.speed*dt*2.141),false);
       if(a.j===8){a.finish=a.age;a.speed=0;a.auto=false}
    }
    // His last full step falls after the hunter stops. The distant
    // crunch on the maple path later uses this same gap.
    let j=damp(b.j,a.j-4,5.18,dt);
    if(isFinite(a.stop))j=mix(a.caught,-4,smooth(0,.317,stop))+smooth(.367,1.16,stop);
    if(isFinite(a.give)){
       j=-3+7.15*smooth(.439,4.227,join);
       j+=min(7.85,max(0,a.j+.468*a.pass)*.928)
    }
    const change=abs(j-b.j);
    b.power=damp(b.power,change>.0001?1:0,13.617,dt);
    b.speed=dt?min(change/dt*pace,2.21):0;
    press(b,j,true);
    b.stride=b.j*PI+32*PI;
    b.time=a.age;
    const other=place(plan,metres(b.j));
    b.x=other.x*8;b.y=other.z*8;
    b.ground=damp(b.ground,other.y,22,dt);
    const slip=smooth(.07,1.057,join)*(1-smooth(.01,1,a.pass));
    const aside=1.227*side*slip;
    if(voice===0&&join>.576){MarshAudio.companion('snow',a.x,a.z,1.5);voice=1}
    if(voice===1&&a.pass>.385){MarshAudio.companion('snow',a.x,a.z,1.5,true);voice=2}
    const here=place(plan,metres(a.j),aside);
    a.x=here.x;a.z=here.z;a.y=damp(a.y,here.y,21,dt);
    glove?.tick(dt,w>.28);
    stage.hero.x=a.x*8;stage.hero.y=a.z*8;
    // Crouching behind the stump breaks the near gusts a little.
    // Stepping behind the companion gives the full shelter.
    const lined=1-smooth(.18,1.189,abs(aside));
    const close=smooth(.57,1.271,metres(b.j)-metres(a.j));
    a.soft=damp(a.soft,lined*close,3.63,dt);
    stage.windbreak=max(a.soft,.409*(a.peekAmount||0));
    if(abs(turnBy)+abs(look)>.0009){
       a.manual=a.age+3.45;
       a.follow=false;
       a.yaw+=turnBy;a.pitch=clamp(a.pitch+look,-1.35,.89)
    }
    if(a.manual<a.age){
       if(stop>.787&&join<.64)a.follow=true;
       const lookBack=a.follow||join>.68&&join<5.14;
       const x=lookBack?toward():turn;
       const lower=lookBack?atan2(b.ground-a.y-.152,bank()):-.211;
       const down=(!lookBack&&a.j>0?.32*smooth(8,5,a.j):0)+.378*ease(stop,.74,1.581,1.916,2.679)
          +(lookBack&&a.started?.378*smooth(1.19,.27,stop):0);
       let delta=angle(x-a.yaw);
       if(abs(delta)>PI-.004)delta=-side*PI;
       const rate=join>.26?3.7:2.631;
       a.yaw+=clamp(delta*min(1,dt*(join>.26?8.514:5.171)),-dt*rate,dt*rate);
       a.pitch=damp(a.pitch,lower-down,4.63,dt);
       if(join>4.13&&join-dt<=4.13)a.follow=false
    }
    if(!isFinite(a.give)&&a.started&&a.j<-1&&abs(angle(toward()-a.yaw))<.435&&a.pitch>-.78)a.link+=dt;
    if(a.link>.36)a.turned=true;
    if(!a.keep&&a.age-a.finish>.951){
      a.keep=a.turned?'turned':'walked'
    }
 }
 function frame(dt,refresh){
    const bob=(a.speed*.032)*sin(PI*2*a.j)+.006*sin(1.839*a.age);
    eye.position.set(a.x,a.y+1.61+bob,a.z);
    eye.rotation.set(a.pitch,-a.yaw,.0042*a.speed*cos(PI*a.j),'YXZ');
    eye.fov=61+6.73*ease(a.age-a.give,.82,1.76,2.68,3.98);glove?.frame(eye);heel.frame(eye);eye.updateProjectionMatrix();eye.updateMatrixWorld();
    rig.position.set(b.x/8,b.ground,b.y/8);
    guest.animate(a.age,dt,PI-turn,b);
    rig.updateMatrixWorld(true);
    air.update(a,head);birds?.look(a,eye,dt);birds?.frame(a,eye);
    if(__DEBUG__)a.contact=planted.map(({shoe,to})=>{
       const p=shoe.getWorldPosition(V());return [hypot(p.x-to.x,p.z-to.z),abs(p.y-.114-to.y)]
    });
    const sky=skyState(stage),mode=sky.night>.56?2:sky.amber>.35?1:0;
    if(mode!==v.mode)v.light(mode);
    weather.drift=5+8.17*a.age;weather.fall=3+.83*a.age;weather.cloud=8+.36*a.age;
    straw.frame(a.age);
    v.paint(a.age+5.28,refresh,weather,stage)
 }
 function close(keep=false){
    if(keep&&a.keep){
       m.front=a.keep;
       if(a.sawPair)m.sawTitPair=true;
       if(a.readHeel)m.readHeel=a.heardHeel?'heard':'seen';
       m.lines=[...m.lines];
       m.lines[1]='나도 모르게 걸음을 줄였다. 소나무 사이로 네 산막 지붕이 보인다.';
       if(a.caughtHand){
         m.heldGlove=true;
         m.lines[1]='네가 잡아 준 손을 폈다. 장갑에 묻은 눈이 녹는다. 소나무 너머에 네 산막이 보인다.'
       }
    }
    for(const o of hiding)o.visible=true;
    v.scene.remove(root);
    straw.dispose();birds?.dispose();air.dispose();
    root.traverse(o=>o.geometry?.dispose())
 }
 return {winter:true,a,b,heel,frame,close,plan,stage,tick,pass,cue,goal:toward,distance:bank,traces}
}
