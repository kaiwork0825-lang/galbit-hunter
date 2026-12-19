import {V} from '../art/hunter/voxel.mjs';
import {clamp,sin,cos,mix,atan2,hypot,angle,abs,max,smooth,damp,PI,limit,home,house,jeep,clues,floorY,wet,blocked,distance} from './land.mjs';
import {quarry} from './animal.mjs';
export const range=52,focusRange=32;
const full=5;
export function hunt(view){
 const s={},eye=view.eye,audio=window.MarshAudio;
 eye.rotation.order='YXZ';
 function sound(name,where,soft=false){
  const pan=where?sin(atan2(where.x-s.x,s.z-where.z)-s.yaw)*.81:0;
  audio.play(name,pan,soft)
 }
 function notice(text,seconds=2.5){s.note={text,life:seconds}}
 const animal=quarry(view,s,sound,notice),d=animal.d;
 function reset(){
  Object.assign(s,home,{y:floorY(home.x,home.z),yaw:.083,pitch:-.067,walk:0,stride:0,run:0,crouch:false,creep:0,track:false,
   tracking:0,t:0,time:0,aim:0,aiming:false,focus:0,breath:1,exhausted:false,stamina:1,tired:false,
   steps:0,travel:0,ammo:full,reload:0,bolt:0,cycle:0,dragX:0,dragY:0,down:0,kick:0,pop:0,tag:0,
   shots:0,skin:null,quality:'',done:false,clues:[],near:null,note:null,gather:0,observe:0,
   range:0,hit:false,hitDistance:0,entered:false,spent:0,edge:false,flash:null,stowed:false,
   splash:null,aimed:false,
   lens:4,zoom:4,kneel:0,skinPitch:0,skinYaw:0});
  animal.reset();camera(0)
 }
 function look(x,y){
  if(s.skin||s.done)return;
  const scale=1/(1+(s.zoom-.86)*s.aim);
  s.yaw=angle(s.yaw+x*scale);
  s.pitch=clamp(s.pitch-y*scale,-1.49,1.44);
  s.dragX-=x*.11;s.dragY+=y*.083
 }
 function pressAim(){
  if(s.skin||s.done||s.reload)return;
  s.gather=0;s.stowed=false;
  s.aiming=!s.aiming;if(s.aiming){
   s.lens=s.zoom=distance(s,d)<8?1.52:distance(s,d)<12?2.45:4;
   s.track=false;s.aimed=true;sound('bolt')
  }
  else sound('rustle')
 }
 function reload(){
  if(s.skin||s.done||s.ammo>=full||s.reload||s.bolt>.35)return;
  s.aiming=false;s.reload=1.68;sound('bolt');s.stowed=false
 }
 function shoot(){
  if(s.skin||s.done||s.reload||s.bolt>0)return;
  if(!s.aiming||s.aim<.94){if(!s.aiming)notice('먼저 우클릭으로 조준해 봐.',1.8);return}
  if(!s.ammo){reload();return}
  const hit=animal.sight();
  s.shots++;s.ammo--;s.bolt=1.18;s.pop=1;s.kick=1;s.note=null;
  sound('report');
  s.flash={time:s.time,point:hit?.point||eye.getWorldDirection(V()).multiplyScalar(9).add(eye.position),hit:false};
  if(hit&&hit.distance<=range){
   animal.drop(hit.point);s.flash.hit=true;s.tag=.34;sound('impact',d);s.hitDistance=hit.distance;
  }else if(!d.dead){
   sound('miss');if(distance(s,d)<56)animal.alarm();
   if(hit)notice('사정거리 밖이야.  52 m 안으로 접근하자.')
  }
 }
 function beginSkin(){
  s.aiming=s.track=false;
  const dx=d.x-s.x-.73*d.side*cos(d.yaw),dz=d.z-s.z+.73*d.side*sin(d.yaw);
  s.skinPitch=-clamp(atan2(s.y+.67-d.y,hypot(dx,dz)),.28,1.23);
  s.skinYaw=atan2(dx,-dz);
  const n=2+Math.floor(Math.random()*3),checks=[];
  for(let i=0;i<n;i++){
   checks.push({start:.65+i*(8.3/n)+Math.random()*.34,goal:.44+Math.random()*.33,result:null})
  }
  s.skin={elapsed:0,checks,msg:'',tip:0,quality:0,next:0};
  s.note=null;sound('scrape')
 }
 function judge(k,c,ok){
  const error=abs((k.elapsed-c.start)/1.31-c.goal);
  const score=ok&&error<.031?2:ok&&error<.103?1:0;
  c.result=score;k.quality+=score;k.tip=.82;
  k.msg=['가죽이 조금 상했어','좋아','완벽해'][score];
  sound(['damage','good','perfect'][score])
 }
 function skinning(dt){
  const k=s.skin;k.elapsed+=dt;k.tip=max(0,k.tip-dt);
  if(k.elapsed>=k.next){k.next=k.elapsed+1.52;sound('scrape')}
  for(const c of k.checks){
   if(c.result!==null)continue;
   if(k.elapsed>=c.start+1.31)judge(k,c,false);
   else if(k.elapsed>=c.start&&!c.ready){sound('check');c.ready=true}
  }
  if(k.elapsed>=10){
   const f=k.quality/(k.checks.length*2);
   s.quality=f>=.986?'특급':f>=.5?'상급':f>=.25?'보통':'손상';
   s.skin=null;animal.collect();s.gather=1.1;sound('bag');
   notice('별등이 가죽 한 장을 배낭에 넣었어.  ·  '+s.quality,3.6)
  }
 }
 function nearby(){
  if(s.skin)return null;
  if(d.packed&&distance(s,jeep)<3.87)return {kind:'return',text:'지프를 타고 복귀',p:jeep};
  if(d.dead&&!d.packed&&d.fall>.91&&distance(s,d)<2.91)return {kind:'skin',text:'별등이 무두질',p:d};
  if(!d.dead&&!d.escaped){
   const p=clues.find(c=>!s.clues.includes(c)&&distance(s,c)<2.86);
   if(p)return {kind:'clue',text:p.kind==='hair'?'흰 털 살피기':'발자국 살피기',p}
  }
  if(distance(s,house)<4.87&&s.z>house.z+2)return {kind:'lodge',text:'산장에서 쉬기',p:house};
  if(!d.packed&&distance(s,jeep)<3.78)return {kind:'car',text:'탄약 채우기',p:jeep};
  return null
 }
 function interact(){
  if(s.skin){
   const k=s.skin,c=k.checks.find(c=>c.result===null&&k.elapsed>=c.start);
   if(c)judge(k,c,true);
   return
  }
  if(s.done||s.aiming||s.gather)return;
  const n=nearby();
  if(!n){notice(s.track?'붉은 발자국을 따라가 보자.':'Q로 주변 흔적을 살펴보자.',1.9);return}
  if(n.kind==='clue'){
   s.clues.push(n.p);s.observe=0;s.gather=.46;notice(n.p.line,3.25);sound('identify');
  }
  if(n.kind==='skin')beginSkin();
  if(n.kind==='return'){s.done=true;sound('win')}
  if(n.kind==='lodge'){
   view.light((view.mode+1)%3);s.stamina=s.breath=1;s.gather=.7;sound('page');
   notice(['아침 햇살이 비친다.','노을이 내려앉았다.','달이 떴다.'][view.mode]);
  }
  if(n.kind==='car'){s.ammo=full;notice('탄창을 가득 채웠어.');sound('bolt')}
 }
 function act(code){
  if(code==='KeyE'){interact();return}
  if(s.skin||s.done)return;
  if(code==='aim')pressAim();
  if(code==='fire')shoot();
  if(code==='KeyR')reload();
  if(s.aiming&&(code==='closer'||code==='wider'))s.lens=clamp(s.lens*(code==='closer'?1.22:1/1.22),1.3,6);
  if(code==='KeyC'){s.crouch=!s.crouch;sound('rustle')}
  if(code==='KeyQ'){
   s.track=!s.track;s.aiming=false;sound(s.track?'trailStep':'rustle');
   if(s.track)s.entered=true
  }
  if(code==='KeyF'){s.aiming=false;s.stowed=!s.stowed;sound('rustle')}
 }
 function move(dt,input){
  let {x,z}=input;
  if(s.skin||s.gather>0||s.done){x=z=0}
  const moving=hypot(x,z),factor=1/max(1,moving);
  const careful=s.track||s.crouch,aiming=s.aiming||s.aim>.3;
  const running=!aiming&&moving>.08&&!careful&&!s.tired&&input.shift;
  const water=wet(s.x,s.z);
  s.stamina=clamp(s.stamina+dt*(running?-.106:.108));
  s.tired=s.stamina===0||s.tired&&s.stamina<.31;
  s.run=damp(s.run,running?1:0,7,dt);
  const pace=(aiming?1.15:careful?1.46:running?5.43:2.92)*(water?.67:1)*factor;
  const dx=(x*cos(s.yaw)+z*sin(s.yaw))*dt*pace,dz=(x*sin(s.yaw)-z*cos(s.yaw))*dt*pace;
  const px=s.x,pz=s.z,tx=clamp(px+dx,limit.west,limit.east),tz=clamp(pz+dz,limit.north,limit.south);
  if(!blocked(tx,pz))s.x=tx;
  if(!blocked(s.x,tz))s.z=tz;
  const edge=abs(px+dx-tx)+abs(pz+dz-tz)>.0001;
  if(edge&&!s.edge)notice('습지의 끝이야.  M으로 지도를 보자.',2.5);
  s.edge=edge;
  const dist=hypot(s.x-px,s.z-pz);
  s.walk=damp(s.walk,clamp(dist/(dt*1.72||1)),9,dt);
  s.travel+=dist;s.stride+=dist*PI/(running?1.18:careful?.72:.89);
  s.steps+=dist;
  if(dist>0&&s.steps>(running?1.18:careful?.72:.89)){
   s.steps=0;sound(water?'splash':'step',null,careful||aiming);
   if(water)s.splash={x:s.x,z:s.z,time:s.time}
  }
  s.creep=damp(s.creep,s.crouch?1:0,8.3,dt);
  s.y=damp(s.y,floorY(s.x,s.z),14,dt)
 }
 function camera(dt){
  const breath=sin(s.t*1.91),zoom=smooth(.51,1,s.aim);
  const sway=(1-s.focus*.967)*(.0039+.0048*s.walk+.005*(1-s.stamina))*(s.crouch?.7:1);
  const wiggle=s.walk*(1-zoom*.86)*(1-s.creep*.6)*(s.track?.5:1);
  const bob=wiggle*(.026+.027*s.run)*sin(2*s.stride);
  s.kneel=damp(s.kneel,s.skin?1:0,6,dt);
  s.zoom=damp(s.zoom,s.lens,11,dt);
  eye.position.set(s.x,s.y+mix(1.61-.53*s.creep,.934,s.kneel)+.006*breath+bob,s.z);
  const a=s.aim*sway;
  const pitch=s.pitch+.00096*(1-zoom)*breath+a*(sin(1.92*s.t)+.28*cos(3.1*s.t))+s.kick*.061;
  const turn=s.yaw+a*(sin(1.54*s.t+.56)+.37*cos(4.13*s.t));
  eye.rotation.set(mix(pitch,s.skinPitch,s.kneel),-turn-angle(s.skinYaw-turn)*s.kneel,.002*wiggle*sin(s.stride),'YXZ');
  const fov=mix(57+2.4*s.run-1.95*s.tracking,360/PI*Math.atan(.543/s.zoom),zoom);
  if(eye.fov!==fov){eye.fov=fov;eye.updateProjectionMatrix()}
  eye.updateMatrixWorld()
 }
 function update(dt,input,playing=true){
   s.t+=dt;
   if(playing)s.spent+=dt;
   const hold=input.shift&&s.aiming&&!s.exhausted;
   if(hold&&s.focus<.018)sound('focus');
   s.breath=clamp(s.breath+dt*(hold?-.151:.215));s.exhausted=s.breath===0||s.exhausted&&s.breath<.45;
   s.focus=damp(s.focus,hold?1:0,hold?4.5:6,dt);
   const delta=dt*(1-.68*s.focus);s.time+=delta;
   if(s.note&&(s.note.life-=dt)<=0)s.note=null;
   s.aim=clamp(s.aim+dt*(s.aiming?2.73:-3.26));
   s.tracking=damp(s.tracking,s.track?1:0,6.1,dt);
   s.down=damp(s.down,s.stowed||s.skin||s.gather>0?1:s.track?.45:0,10,dt);
   s.dragX=damp(s.dragX,0,9,dt);s.dragY=damp(s.dragY,0,9,dt);
   s.kick=damp(s.kick,0,9,dt);s.tag=max(0,s.tag-dt);s.pop=max(0,s.pop-dt*9);
   s.gather=max(0,s.gather-dt);
   if(s.bolt>0){
    const prev=s.bolt;s.bolt=max(0,s.bolt-dt);
    if(prev>.64&&s.bolt<=.64)sound('bolt');
    if(!s.bolt&&!s.ammo&&!d.dead)reload()
   }
   if(s.reload>0){
    s.reload=max(0,s.reload-dt);
    if(!s.reload){s.ammo=full;sound('bolt')}
   }
   s.cycle=s.reload?sin(PI*s.reload/1.68):s.bolt<.88?sin(PI*s.bolt/.88):0;
   if(d.dead&&d.fall===1&&s.time-d.hitAt>1.65&&s.time-d.hitAt<1.95&&s.aimed&&!s.skin){
    s.aiming=false;s.aimed=false;sound('rustle');
    notice('별등이가 쓰러졌어.  가까이 가서 가죽을 챙기자.',3.3)
   }
   if(s.skin)skinning(dt);
   move(delta,input);camera(dt);
   animal.update(delta,playing);
   s.range=distance(d,s);
   s.hit=s.aim>.77&&!!animal.sight();
   s.near=nearby();
   const n=s.near;
   if(n?.kind==='clue'&&s.track&&s.walk<.2&&s.pitch<-.24&&
     abs(angle(atan2(n.p.x-s.x,s.z-n.p.z)-s.yaw))<.71){
    s.observe+=dt;
    if(s.observe>.82)interact()
   }else s.observe=0
 }
 reset();
 return {s,d,animal,act,update,look,reset,sound,notice}
}
