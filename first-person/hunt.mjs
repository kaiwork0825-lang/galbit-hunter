import {jumping} from './jump.mjs';
import {chill,unsteady} from './cold.mjs';
import {inspectTin} from './last-cup/keepsake.mjs';
import {signalHunt} from './last-signal/whistle.mjs';
import {readWind,testWind} from './seed-wind.mjs';
import {thread,side} from './casebook.mjs';
import {plantTitle} from './herb-shape.mjs';
import {sampling} from './sampling.mjs';
import {villageTalk} from './village-talk.mjs';
import {backStone} from './spring-site.mjs';
import {filling,refillView,cupAtSpring} from './refill.mjs';
import {clamp,sin,cos,mix,atan2,hypot,angle,abs,max,smooth,damp,PI,floor,floorY,bootAt,blocked,closingOnRail} from './land.mjs';
import {wildlife} from './animal.mjs';
import {drift} from './camp-view.mjs';
import {cookingSite} from './grilling.mjs';
import {facility,focusFacility} from './camp-use.mjs';
import {market} from './market.mjs';
import {cameraBook} from './camera.mjs';

export const world=p=>p&&({x:p.x/8,z:p.y/8});
export function hunt(view,core){
 const c=core.scene,eye=view.eye,s={};
 eye.rotation.order='YXZ';
 const sound=name=>MarshAudio.play(name),notice=core.hint;
 const leap=jumping(view,c,s,sound,lower);
 const animals=wildlife(view,c),wind=readWind(c,s,view);
 const notes=c.lastSignal=signalHunt(c,s,view,animals);
 const compose=villageTalk(c);
 const stall=market(c,s,core);
 const photos=cameraBook(view,c,s,animals);
 c.findTrader=()=>{
  if(c.tutorial)return;
  s.findUntil=s.time+28;
  notice('남쪽 본부 텐트 서쪽, 청록색 차양 아래에 태수가 있습니다.',3.4)
 };
 function loadout(){
  s.rifleId=Armory.current(c);
  s.optic=Gear.rank(c,'optic');s.barrel=Gear.rank(c,'rifle');
  // One centimetre at 100 m subtends a slope of 1/10000. Concentrate
  // the grouping when steady, and widen it during a footfall.
  const motion=(1-.63*s.focus)*(1-.18*s.creep)*(1+1.35*s.walk);
  s.cone=c.tutorial||c.lens?.glass?0:Armory.spread(c,s.rifleId)*motion/10000
 }
 function reset(){
  c.outdoors?.fire.cancel();
  photos.reset();wind.leave();notes.reset();
  Object.assign(s,world(c.hero),{yaw:-.48,pitch:-.105,walk:0,stride:0,run:0,crouch:false,creep:0,track:false,
   tracking:0,t:0,time:0,chill:null,aim:0,aiming:false,focus:0,breath:1,exhausted:false,stamina:1,tired:false,
   permit:c.frontier.permit,travel:0,ammo:5,reload:0,bolt:0,cycle:0,dragX:0,dragY:0,down:0,kick:0,pop:0,tag:0,shots:0,
   placing:0,craft:null,spot:null,skin:null,meal:null,specimen:null,wrap:null,fill:null,standUp:null,near:null,range:0,hit:false,spent:0,flash:null,stowed:false,splash:null,findUntil:0,recordBanner:null,
   lens:4,zoom:4,kneel:0,skinPitch:0,skinYaw:0,skinHeight:.98});
  leap.reset();s.y=floorY(s.x,s.z);loadout();camera(0)
 }
 c.collider=(x,z)=>{
   const feet=c.onRail?Infinity:s.air?s.air.y+.012:-Infinity;
   const px=c.hero.x/8,pz=c.hero.y/8;
   if(blocked(x,z,.29,feet)&&(!blocked(px,pz,.29,feet)||closingOnRail(x,z,px,pz,feet)))return true;
   const p=c.springAt?.();
   return !!p&&backStone(p,x,z)&&!backStone(p,c.hero.x/8,c.hero.y/8)
 };
 c.pickFireSite=()=>cookingSite(s,view.coverNear(s.x,s.z));
 function look(x,y){
  if(c.work||c.journey.busy||s.craft)return;
  const scale=1/(1+(s.zoom-.86)*s.aim);
  s.yaw=angle(s.yaw+x*scale);
  s.pitch=clamp(s.pitch-y*scale,-1.49,1.44);
  s.dragX-=x*.11;s.dragY+=y*.083
 }
 function lower(){
  c.lens=c.hover=c.band=null;s.aiming=false;
 }
 function pressAim(glass=false,photo=false){
  if(c.lens){const soft=c.lens.glass&&!c.lens.photo;lower();sound(soft?'glassDown':'rustle');return}
  if(c.approach||s.reload||c.meals.action||c.work)return;
  if(photo){
   if(c.tutorial)return;
   photos.load()
  }
  if(glass&&!Gear.rank(c,'glass')){notice('첫 관찰 의뢰를 마치거나 태수에게 쌍안경을 구입하세요.',3);return}
  if(c.tutorial&&(!c.marks.length||!Tutorial.canView(c,c.marks[0]))){notice('두 단서를 조사하고 사슴이 있는 풀밭으로 가세요.');return}
  if(c.returning)core.clearInput();
  if(c.tracking)core.key('KeyQ');
  c.reading=null;if(!glass&&!photo)s.stowed=false;
  c.lens={glass:glass||photo,photo};s.aiming=true;
  const d=animals.sight()?.distance||22;
  s.lens=s.zoom=photo?1:glass?3+Gear.rank(c,'glass'):d<6?1.54:d<11?2.45:4;
  sound(photo?'rustle':glass?'glassUp':'bolt')
 }
 function reload(){
  if(c.work||s.ammo===5||s.reload||s.bolt>.35)return;
  lower();s.reload=1.68;sound('bolt');s.stowed=false
 }
 function locked(a){
  return a&&(Districts.boundary(c,a.x,a.y)||c.tale.cat?.blocked(a)||Requests.locked(c,a)||
    (Quests.locked(c,a)?'조사하지 않은 의뢰 단서가 남아 있어요.':''))
 }
 function shoot(){
  if(c.lens?.photo)return photos.take();
  if(c.work||s.reload||s.bolt>0||c.hero.cool>0)return;
  if(!c.lens||s.aim<.94){if(!c.lens)notice('먼저 우클릭으로 조준하세요.',1.8);return}
  if(c.lens.glass){notice('쌍안경으로 관찰 중입니다. Z로 내려놓으세요.');return}
  if(!s.ammo){reload();return}
  const center=animals.sight(),reason=locked(center?.a);
  if(reason){notice(reason,3);return}
  const radius=s.cone*Math.random(),angle=2*PI*Math.random();
  const hit=radius?animals.sight(radius*cos(angle),radius*sin(angle)):center;
  const a=hit?.a&&!locked(hit.a)?hit.a:null,band=a&&core.bandFor(a,hit.distance);
  if(c.tutorial&&(!a||!Tutorial.ready(c,a,band))){notice('사슴에 조준하고 Shift로 숨을 고르세요.');return}
  s.shots++;s.ammo--;s.bolt=1.18;s.pop=1;s.kick=1;
  if(a){
   const before=c.bodies.length;
   s.flash={time:s.time,point:hit.point,hit:false,story:!!a.storyAnimal,before};
   core.shoot(a,band,hit.vital,hit.zone,s.flash);
  }else{
   s.flash=null;sound('report');sound('miss');c.roaming.spook(c.hero.x,c.hero.y,245)
  }
 }
 function act(code){
  if(c.market)return stall.key(code);
  if(photos.opened)return photos.action(code);
  if(c.work){if(['KeyE','fire','Space'].includes(code))core.key('KeyE');return}
  if(c.journey.busy||c.peril.revive||c.meals.action)return;
  const fire=c.outdoors?.fire;
  if(fire?.choosing){
    if(['KeyE','fire','Space','Enter'].includes(code))fire.confirm();
    else if(['aim','cancelPitch','KeyI','Escape'].includes(code))fire.cancel();
    return
  }
  if(notes.input(code))return;
  if(s.scatter&&['aim','fire','Space','Tab','Enter','KeyC','KeyK','KeyZ','KeyF','KeyU','KeyQ','KeyT','KeyR',
     'KeyX','KeyY','KeyV','KeyJ','KeyL','KeyM','KeyG','KeyN','KeyB','KeyI','AltLeft','AltRight'].includes(code))wind.cancel();
  if(code==='Space')return c.lens?.photo?shoot():leap.jump();
  if(s.air&&['KeyE','KeyG','KeyT','KeyF','KeyJ','KeyX','aim','KeyZ','KeyK','Enter'].includes(code))return;
  if(code==='KeyE'&&prompt()==='귀 기울이기')return c.trailEar.begin();
  if(code==='KeyE'&&prompt()==='나뭇가지 줍기')return c.outdoors.wood.take();
  if(code==='KeyE'&&prompt()===testWind)return wind.begin();
  if(code==='Tab'&&!c.tutorial&&!c.approach&&!c.returning)return photos.open();
  if(code==='KeyK'&&!c.tutorial){
   if(c.lens&&!c.lens.photo)lower();
   return pressAim(false,true)
  }
  if(code==='KeyE'&&inspectTin(c,s))return c.lastCup.open();
  if(code==='KeyE'&&!c.near&&!c.tale.near()&&stall.nearby())return stall.open();
  if(code==='aim'||code==='KeyZ')return pressAim(code==='KeyZ');
  if(code==='fire'||code==='Enter'&&c.lens)return shoot();
  if(code==='KeyR')return reload();
  if(code==='KeyC'){s.crouch=!s.crouch;sound('rustle');return}
  if(code==='KeyF'&&!c.meals.source||code==='KeyU'){lower();s.stowed=!s.stowed;sound('rustle');return}
  if(code==='closer'||code==='wider'){
   const limit=c.lens?.glass?6+Gear.rank(c,'glass'):Armory.zoom(c);
   const prev=s.lens;
   if(s.aiming)s.lens=clamp(s.lens*(code==='closer'?1.22:1/1.22),c.lens?.photo?1:1.3,limit);
   if(s.lens!==prev&&c.lens?.glass&&!c.lens.photo)sound('glassRing');
   return
  }
  // Unbound keys (including IME key events) must not lower the rifle.
  if(!['KeyE','KeyQ','KeyL','KeyN','KeyJ','KeyB','KeyV','KeyX','KeyY','KeyF','KeyG','KeyT','KeyI',
       'KeyM','AltLeft','AltRight','Enter'].includes(code))return;
  if(c.lens&&code!=='KeyY')lower();
  if(code==='KeyQ')sound(c.tracking?'trailDown':'trailUp');
  if(code==='KeyX'&&!c.tutorial)return core.returnHome();
  if(code==='KeyY'&&!c.tutorial){
   if(!c.tale.q.closed){
    c.tale.guide(!c.tale.guided);
    notice(c.tale.guided?'메인  ·  '+thread(c.tale):side(c))
   }else notice('이야기를 마쳤습니다. L로 수첩을 다시 읽을 수 있습니다.',4);
   return
  }
  if(code==='KeyE'&&c.fieldDone&&!c.near&&!c.tale.near())return core.proceed();
  if(code==='KeyE'&&s.facility){
    core.key('KeyJ');focusFacility(c.journey,s.facility);return
  }
  core.key(code==='KeyV'?'KeyH':code);
 }
 function promptTarget(){
  const h=c.hero,j=c.journey;
  s.facility=null;
  if(c.outdoors?.fire.choosing)return '';
  if(c.work||c.approach||c.lens||c.meals.action||j.busy||c.returning)return '';
  if(c.near)return c.species[c.near.kind].name+' 무두질';
  if(c.tale.near()?.relay)return '관측함 열기';
  if(c.tale.near())return c.tale.current.name;
  if(inspectTin(c,s))return '도윤의 빈 잔 살펴보기';
  if(stall.nearby())return '상인 태수와 거래';
  if(c.fieldDone)return '오늘의 사냥 마치기';
  if(c.tutorial)return Tutorial.evidence(c)?'단서 조사':'';
  if(!c.tracking){
   const p=Discoveries.near(c)||Villagers.near(c);
   if(p)return p.name+(p.village?' 대화':' 조사')
  }
  if(c.trailEar?.prompt())return '귀 기울이기';
  const near=j.near();
  // A trail can cross the upgrade footprint. Only an actual look at a
  // fixture takes precedence. Looking down or tracking keeps the clue.
  if(near&&!c.tracking&&(!c.reading||c.reading.auto)){
    s.facility=facility(near,s);
    if(s.facility)return s.facility.label
  }
  const b=Requests.near(c,h.x,h.y,26)||Quests.near(c,h.x,h.y,26);
  if(b)return '단서 조사';
  if(near&&!c.tracking)return near.trailFire?'모닥불 · 시간 보내기':near.name||'야영지';
  if(c.trace||c.compared)return '흔적 살피기';
  return c.outdoors?.wood.focus()?'나뭇가지 줍기':''
 }
 function prompt(){
  const near=promptTarget();
  if(s.whistling||s.spot)return near;
  return near||(!c.trace&&!c.compared&&wind.ready()?testWind:'')
 }
 function camera(dt){
  const talk=c.conversation.person,w=c.conversation.weight||0;
  const breath=sin(s.t*1.91),zoom=smooth(.22,1,s.aim);
  // Steadiness depends on the equipped barrel and zoom, never on whether
  // a moving target happens to pass under the reticle this frame.
  const steady=c.lens?.glass?1:mix(1,(1-.08*s.optic)*480/c.range,smooth(2,4,s.zoom));
  const sway=steady*Gear.power(c,"scope")*(1-s.focus*.967)*(.0039+.0048*s.walk+.005*(1-s.stamina))*(s.crouch?.7:1);
  const wiggle=s.air?0:s.walk*(1-zoom*.86)*(1-s.creep*.6)*(s.track||s.meal ? .5:1);
  const bob=wiggle*(.026+.027*s.run)*sin(2*s.stride);
  s.kneel=damp(s.kneel,s.skin?1:0,7,dt);
  s.zoom=damp(s.zoom,s.lens,13,dt);
  if(abs(s.zoom-s.lens)<.0001)s.zoom=s.lens;
  const aMeal=s.meal;
  const scoop=aMeal?.type==='drink'?smooth(0,.23,aMeal.time)*smooth(.82,.26,aMeal.time):0;
  eye.position.set(s.x,s.y+s.spring+mix(1.61-.53*s.creep,s.skinHeight,s.kneel)+.006*breath+bob-.22*scoop,s.z);
  const frost=s.chill&&!c.lens?.glass&&!s.wasGlass?unsteady(s.chill,s.focus,s.aim,s.creep):null;
  const a=s.aim*sway*(1+1.09*(frost?.cold||0));
  const pitch=s.pitch+(frost?.pitch||0)+.00096*(1-zoom)*breath+a*(sin(1.92*s.t)+.28*cos(3.1*s.t))+s.kick*.061;
  const turn=s.yaw+(frost?.turn||0)+a*(sin(1.54*s.t+.56)+.37*cos(4.13*s.t));
  let pitchView=mix(pitch,s.skinPitch,s.kneel),yawView=turn+angle(s.skinYaw-turn)*s.kneel;
  const placing=!!s.spot||!!s.craft;
  s.placing=damp(s.placing,placing?1:0,10,dt);
  if(s.placing>.0001)pitchView=mix(pitchView,clamp(pitchView,-.84,-.534),s.placing);
  if(s.craft){
    const {pit,duration,time,y,yaw}=s.craft;
    const lean=smooth(.01,.87,time)*smooth(duration,duration-.84,time);
    const distance=hypot(pit.x-s.x,pit.z-s.z);
    eye.position.y=mix(eye.position.y,s.y+.89+.006*breath,lean);
    pitchView=mix(pitchView,-atan2(s.y+.84-y,distance)+.056,lean);
    yawView+=angle(yaw-yawView)*lean
  }
  const pan=c.meals.cook;
  if(pan)s.stoveSite=pan.site;
  const crouched=pan?(pan.stage==='close'?smooth(.56,0,pan.time):smooth(0,.89,pan.age)):
   s.stoveSite&&aMeal?.from==='fire'?smooth(.6,0,aMeal.time):0;
  if(crouched){
   const site=s.stoveSite;
   eye.position.y=mix(eye.position.y,site.y+.482+.002*breath,crouched);
   pitchView=mix(pitchView,-atan2(.482,site.reach)-.109,crouched);
   yawView+=angle(site.yaw-yawView)*crouched
  }else if(s.fill){
   const startY=eye.position.y,startPitch=pitchView;
   pitchView=refillView(s.fill,eye,yawView,pitchView,s.y);
   s.fill.dy=eye.position.y-startY;s.fill.tilt=pitchView-startPitch
  }else if(s.standUp){
   // A threat can interrupt collection mid-crouch. Release both inputs
   // immediately and ease just the last camera offset out over 180 ms.
   const pose=s.standUp;
   const ease=smooth(.18,0,s.t-pose.start);
   eye.position.y+=pose.dy*ease;
   pitchView+=pose.tilt*ease;
   if(!ease)s.standUp=null
  }else if(aMeal?.type==='eat'){
   const t=aMeal.time,remaining=aMeal.duration-t;
   pitchView-=.015*smooth(.04,.42,t)*smooth(.05,.48,remaining);
  }else if(aMeal){
   const {time:t,duration,pourStart,pourEnd}=aMeal;
   const lift=smooth(.14,pourStart,t)*smooth(duration,pourEnd,t);
   const tilt=smooth(pourStart,pourEnd,t);
   pitchView+=lift*(aMeal.type==='sip'?.071+.056*tilt:-.028+.034*tilt)-.082*scoop;
   if(aMeal.spot&&aMeal.type==='drink')pitchView=cupAtSpring(s,eye,yawView,pitchView);
  }
  const dialogue=compose(talk,w,eye,yawView,pitchView);
  yawView=dialogue.yaw;pitchView=dialogue.pitch;
  eye.rotation.set(pitchView,-yawView,.002*wiggle*sin(s.stride),'YXZ');
  // Ease apparent magnification, so the last few degrees of the
  // shoulder motion don't account for most of the zoom.
  const base=57+2.4*s.run-1.95*s.tracking;
  const tangent=mix(Math.tan(base*PI/360),.543,zoom)/s.zoom**zoom;
  const fov=mix((zoom?360/PI*Math.atan(tangent):base)-9*crouched,talk?.look===5?48.5:45.4,w);
  if(eye.fov!==fov){eye.fov=fov;eye.updateProjectionMatrix()}
  eye.updateMatrixWorld()
 }

 function target(){
  const hit=animals.sight()||(c.lens?.glass&&!c.lens.photo&&animals.fordLook());
  c.hover=hit?.a||null;c.band=c.hover?core.bandFor(c.hover,hit.distance):null;
  s.hit=!!hit;s.range=hit?.distance||0;
  s.label=c.hover?Quests.title(c,c.hover):'';

 }
 function update(dt,input,playing){
  s.t+=dt;
  if(!playing){s.time+=dt;camera(dt);return}
  s.spent+=dt;
  const x=input.x,z=input.z,f=1/max(1,hypot(x,z));
  const hold=input.shift&&c.lens&&!s.exhausted;
  if(hold&&s.focus<.018)sound('focus');
  s.breath=clamp(s.breath+dt*(hold?-.151:.215));s.exhausted=s.breath===0||s.exhausted&&s.breath<.45;
  c.wind=s.exhausted;
  c.lowering=!c.lens&&s.aim-dt*3.26>.3;
  c.axis=[(x*cos(s.yaw)+z*sin(s.yaw))*f,(x*sin(s.yaw)-z*cos(s.yaw))*f];
  for(const [k,on] of [['ShiftLeft',input.shift&&!c.tracking],['KeyC',s.crouch]]){
   if(on)c.keys.add(k);else c.keys.delete(k)
  }
  leap.steer(dt);
  const rest=c.journey.rest,previous=c.weather,strideBefore=c.hero.stride;
  core.update(dt);
  if(rest?.sleep)drift(c,previous,dt,rest);
  if(!c.tutorial&&c.frontier.permit>s.permit&&c.hintTime<=0){
   s.permit=c.frontier.permit;
   notice(Districts.areas[s.permit].name+' 통행 허가를 얻었습니다.',5)
  }
  const h=c.hero,prev=s.x,old=s.z;
  const travelTime=dt*(1-.68*c.focus);
  Object.assign(s,world(h));
  const dist=hypot(prev-s.x,old-s.z);
  c.chapterPath?.walk(prev,old,dist);
  if(dist>6)s.walk=s.run=0;
  else{
   s.travel+=dist;s.stride=h.stride;
   const walk=h.moving?clamp(dist/(travelTime*1.72||1)):0;
   s.walk=damp(s.walk,walk,9,travelTime);
   // Match the original animation's heel contacts even on a quiet stalk.
   if(!s.air&&!c.onRail&&h.moving&&floor(h.stride/PI+.5)!==floor(strideBefore/PI+.5)){
     const foot=bootAt(s.x,s.z,s.yaw,h.stride,c.weather.wet);
     if(foot.kind==='water')s.splash={...foot,time:s.time}
   }
  }
  leap.move(dt,dist>6);
  s.stamina=h.stamina;s.tired=h.exhausted;s.track=c.tracking;
  s.run=damp(s.run,h.running?1:0,7,travelTime);s.creep=damp(s.creep,h.sneak?1:0,8.3,travelTime);
  if(c.returning&&dist>.001)s.yaw+=angle(atan2(s.x-prev,old-s.z)-s.yaw)*clamp(dt*6);
  const b=c.work?.body;
  if(b){
   s.skin=c.work;
   const dx=b.x/8-s.x,dz=b.y/8-s.z,range=hypot(dx,dz);
   const lift=smooth(9.7,10.55,c.work.t);
   // Stand a little taller directly over the body, without moving the feet.
   s.skinHeight=.98+.6*(1-smooth(.04,1.36,range));
   s.skinPitch=-clamp(atan2(s.y+s.skinHeight-.21-floorY(b.x/8,b.y/8),range)+.063,.2,1.53)+.097*lift;
   s.skinYaw=range<.12?s.yaw:atan2(dx,-dz)
  }else s.skin=null;
  c.outdoors?.fire.update();
  const action=c.meals.action;
  if(s.fill&&s.fill.a!==action&&s.fill.a.time<s.fill.a.duration&&s.fill.dy&&dist<2){
   s.standUp={start:s.t,dy:s.fill.dy,tilt:s.fill.tilt}
  }
  s.fill=filling(s,action);
  if(s.fill||dist>2)s.standUp=null;
  if(s.fill)s.fill.night=view.uniforms.night.value;
  s.wrap=action?.type==='bandage'?action:null;
  s.meal=action&&['eat','sip','drink'].includes(action.type)?action:null;
  const before=s.specimen?.ready;
  s.specimen=sampling(c,s.specimen,dt);
  if(s.specimen?.ready&&!before){
    const {site,plant,card}=s.specimen;
    if(c.hintTime>0&&c.alert.startsWith(site.sign)){
      const name=plant?plantTitle(card.kind):'표본 봉투';
      s.recordBanner={source:c.alert,line:name+'  ·  '+card.who+'에게 돌아가세요.'}
    }
  }
  if(c.hintTime<=0||s.recordBanner?.source!==c.alert)s.recordBanner=null;
  s.aiming=!!c.lens;s.focus=c.focus;s.time+=travelTime;
  s.aim=clamp(s.aim+dt*(s.aiming?2.73:-3.26));
  if(c.lens||!s.aim){s.wasPhoto=!!c.lens?.photo;s.wasGlass=!!c.lens?.glass}
  s.tracking=damp(s.tracking,s.track?1:0,6.1,dt);
  const inTown=!c.tutorial&&Villagers.near(c,89);
  wind.tick(dt);notes.tick(dt);
  s.down=damp(s.down,inTown&&!s.aiming||s.stowed||s.spot||s.skin||s.scatter||s.whistling||c.meals.action||c.reading||s.specimen||c.lens?.glass?1:s.track?.45:0,s.meal||s.skin||s.wrap||s.fill?24:10,dt);
  s.dragX=damp(s.dragX,0,9,dt);s.dragY=damp(s.dragY,0,9,dt);
  s.kick=damp(s.kick,0,9,dt);s.tag=max(0,s.tag-dt);s.pop=max(0,s.pop-dt*9);
  if(s.flash&&!s.flash.hit&&(s.flash.story?!!c.tale.q.fallen:s.flash.impact||c.bodies.length>s.flash.before)){s.flash.hit=true;s.tag=.34}
  if(s.flash&&s.time-s.flash.time>1.64)s.flash=null;
  if(s.bolt>0){
   const prev=s.bolt;s.bolt=max(0,s.bolt-dt);
   if(prev>.64&&s.bolt<=.64)sound('bolt');
   if(!s.bolt&&!s.ammo)reload()
  }
  if(s.reload>0){
   s.reload=max(0,s.reload-dt);
   if(!s.reload){s.ammo=5;sound('bolt')}
  }
  s.cycle=s.reload?sin(PI*s.reload/1.68):s.bolt<.88?sin(PI*s.bolt/.88):0;
  chill(s,c,dt,hold,sound);
  loadout();s.near=prompt();camera(dt)
 }
 reset();
 return {s,c,core,camera,animals,wind,act,update,target,look,reset,prompt,sound,notice,lower,stall,photos}
}
