import {reedCall} from '../first-night/reed-call.mjs';
import {emptyReach} from './empty-reach.mjs';
import {sin,cos,atan2,hypot,angle,clamp,smooth,wet,floorY,mix} from '../land.mjs';
import {signalHand} from '../old-camp.mjs';

// One sound in one place. A hunter who slips away after calling leaves
// the tiger with a position, not a live view of where the hunter went.
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
export function signalHunt(c,s,v,animals,{remember,warned=q=>q.sawWagtails}={}){
 let brass,owner,noise,lastPlace,clock=0,until=0,pose,caption,noticeAt=-20;
 function saved(key){
   if(!owner||owner[key]||c.tale.q!==owner)return;
   owner[key]=true;c.saveRequested=true;remember?.(owner)
 }
 function eligible(){
   const t=c.tale;
   return t.guided&&!t.q.closed&&t.current.id==='hunt'&&t.q.beast?.alive&&!c.tutorial&&
     !c.market&&!c.approach&&!c.meals.action&&!c.peril.revive&&!c.work&&!c.returning&&!c.journey.busy&&
     !c.reading&&!s.skin&&!s.wrap&&!s.meal&&!s.specimen
 }
 const reach=emptyReach(c,s,v,eligible,warned),reeds=reedCall(c,s,v,animals);
 function can(){
   return !c.peril.grace&&!pose&&!noise&&clock>=until&&s.crouch&&!c.hero.moving&&s.aim<.031&&
     !c.lens&&!c.threat?.alive&&!s.scatter&&s.reload<=0&&s.bolt<=0&&
     eligible()&&c.tale.cat.listen?.still>=1.761&&!Threats.safe(c)
 }
 function hide(){
   if(brass)brass.node.visible=false;
   if(pose?.pond)reeds.cancel();
   pose=null;s.whistling=false
 }
 function reset(){reach.reset();reeds.reset();hide();owner=noise=caption=lastPlace=null;clock=until=0;noticeAt=-20}
 function raise(pond){
   brass??=signalHand(v.material,v.scene);
   pose={at:clock,pond};s.whistling=true;
   MarshAudio.play('glovePick',.14)
 }
 function press(){
   if(!pose&&!eligible()&&reeds.press()){raise(true);return}
   if(!can()){
     if(!pose&&!noise&&eligible()&&!s.scatter&&!c.threat?.alive&&!c.lens&&clock>=until){
        if(Threats.safe(c))report('야영지에서 좀 더 멀어지자.');
        else if(!s.crouch)report(c.pointer.touch?'은신을 누른 뒤 2초간 멈추자.':'C로 몸을 낮추고 2초간 멈추자.');
        else if(c.hero.moving||!c.peril.grace)report('발을 멈추고 두어 초 숨을 고르자.')
     }
     return
   }
   owner=c.tale.q;raise(false);until=clock+1.837
 }
 function input(key){
   if(key==='KeyO'){press();return true}
   if(pose&&['aim','fire','Space','KeyC','KeyR','KeyE','KeyZ','KeyF','KeyU','KeyK','KeyQ','KeyT','KeyI','KeyJ','KeyM','Tab','KeyV','KeyL','KeyY','KeyX','KeyN','KeyG','KeyB','Enter','AltLeft','AltRight'].includes(key))hide();
   return false
 }
 function tick(dt){
   if(!c.tale)return;
   clock+=dt;reach.update(dt);reeds.tick(dt);
   if(pose?.pond){
      const t=clock-pose.at;
      if(!reeds.active||t>=1.982){hide();return}
      if(t>=.592&&!pose.sent){
         if(!reeds.send()){hide();return}
         pose.sent=true;MarshAudio.play('whistledown',.046)
      }
      return
   }
   if(c.tale.q!==owner||!eligible()){if(owner)reset();return}
   if(!pose)return;
   const t=clock-pose.at;
   if(c.lens||!s.crouch||s.scatter||c.threat?.alive||(!pose.sent&&c.hero.moving)){hide();return}
   if(t>=.592&&!pose.sent){
      // This signal preserves the falling interval from the prologue.
      pose.sent=true;until=clock+12.67;
      const radius=336*(1-.294*c.weather.rain-.053*c.weather.wind);
      lastPlace={x:c.hero.x,y:c.hero.y,at:clock};
      noise={...lastPlace,reach:radius,heard:false,walk:0,still:0};
      if(!owner.sentSignal)report(owner.calledAtFalls===false?'폭포에선 차마 못 불렀어.':owner.askedAgain?
        '그날 한 번 더 불어 달랬지. 이번엔 내가 먼저 불게.':'도윤아. 이번엔 내 뒤에 있어.');
      saved('sentSignal');
      MarshAudio.play('whistledown',.046)
   }
   if(t>=1.982)hide()
 }
 function hand(){
    reach.frame();
    if(!pose)return;
    const {node,response}=brass,eye=v.eye;
    const t=clock-pose.at;
    const up=smooth(.231,.728,t)*smooth(1.951,1.346,t);
    node.visible=up>.001;
    const breath=sin(15.033*(t-.587))*smooth(.572,.693,t)*smooth(1.537,1.233,t);
    const f=Math.tan(eye.fov*Math.PI/360)/.5317;
    node.position.set((.239-.187*up)*f,(-.437+.342*up+.0037*breath)*f,-.524+.276*up);
    node.position.applyQuaternion(eye.quaternion).add(eye.position);
    node.quaternion.copy(eye.quaternion);
    node.rotateX(.13+.291*up-.028*breath);node.rotateY(-.519-.353*up);node.rotateZ(.123*up-.24*(1-up));
    node.scale.setScalar(.814*f);
    response(.041,-.042,-.031,1,-.277,.704)
 }
 function report(line){
   caption=line;noticeAt=clock
 }
 function steer(a,dt,aware,walk,change,sound){
    const n=noise;
    if(!n||owner!==c.tale.q||owner?.beast!==a)return false;
    const t=clock-n.at,d=distance(a,n);
    if(!a.alive||!c.tale.guided||c.peril.grace||c.tale.current.id!=='hunt'||a.injured||c.peril.revive||
      !['patrol','listen'].includes(a.mode)||Threats.safe(c)){
       noise=null;return false
    }
    if(!n.heard){
       if(d>n.reach){noise=null;return false}
       if(t<.103+d/2750)return false;
       n.heard=true;n.start=clock;n.max=5.733+d/13.89;n.water=Number(wet(a.x/8,a.y/8));n.yaw=atan2(n.x-a.x,n.y-a.y);
       a.face=n.x>a.x?1:-1;
       a.vx=a.vy=0;a.state='idle';change('listen',1.97);
       a.alert=Math.max(.361,a.alert)
    }
    const elapsed=clock-n.start;
    n.time=(n.time||0)+dt;
    if(elapsed>=.37&&!n.scuff){n.scuff=true;sound('prowl',a)}
    const near=distance(c.hero,a);
    if(near<35||n.time>1.269&&(a.alert>.727||aware&&near<65)){
       a.alert=.82;change('listen',.525);noise=null;return false
    }
    if(n.time<2.017)return true;
    if(n.arrival===undefined&&d>10.34&&n.time<n.max){
       // Share Moontrail's real prints, terrain, seed and tree detours.
       // Ordinary alert, blood and threat handling can interrupt this.
       const water=wet(a.x/8,a.y/8)&&floorY(a.x/8,a.y/8)<.021;
       n.water+=clamp(Number(water)-n.water,-dt*1.4,dt*1.4);
       const pace=mix(25.973,16.863,n.water);
       const speed=pace*(.54+.46*smooth(2.017,2.912,n.time))*smooth(2,27,d);
       const reached=walk(a,n,speed,dt,'stalk');
       n.walk+=dt;
       if(!reached)return true
    }
    if(n.arrival===undefined){
       n.arrival=n.time;n.reached=distance(a,n)<15.22;
       a.state='idle';a.vx=a.vy=0;
       if(n.reached)sound('prowl',a)
    }
    n.still=n.time-n.arrival;
    if(n.still>2.63){
       noise=null;a.wait=0;change('patrol',0);return false
    }
    return true
 }
 const interested=a=>!!noise?.heard&&a===owner?.beast;
 function toward(a){
   if(interested(a))return atan2(noise.x-a.x,noise.y-a.y)
 }
 function dip(a,d,dt,swim){
    let to=0;
    if(interested(a)&&noise.reached){
       const n=noise;
       const k=smooth(.014,.629,n.still)*smooth(2.546,1.984,n.still);
       to=k*(.94+.028*sin(n.still*13.72)+.019*sin(n.still*17.1))*(1-smooth(.03,.47,swim));
       n.dip=to
    }
    const before=d.scent||0;
    return before+clamp(to-before,-dt*3.116,dt*3.19)
 }
 function face(a,d,dt){
   if(!interested(a))return;
   const n=noise;
   if(n.walk>0)return;
   const turn=angle(n.yaw-d.yaw),rate=dt*2.358*smooth(.272,1.097,n.time);
   d.yaw+=clamp(turn,-rate,rate);
 }
 function animate(a,d,swim){
    if(!interested(a)||!a.alive)return;
    const n=noise,rig=d.rig,t=n.time;
    const head=rig.getObjectByName('Skull');
    if(!head)return;
    const turn=angle(n.yaw-d.yaw);
    const look=smooth(.024,.517,t)*smooth(2.202,1.617,t);
    head.rotation.y+=look*clamp(turn,-.916,.916);
    head.rotation.x-=look*.107;
    if(d.scent){
       head.rotation.y+=d.scent*(clamp(angle(toward(a)-d.yaw),-.134,.134)+.169*sin(n.still*5.57)-head.rotation.y*.733);
       head.rotation.z+=.019*d.scent*sin(n.still*8.12)
    }
    for(const side of [-1,1]){
       const ear=head.getObjectByName('Ear'+side);
       if(!ear)continue;
       const f=t-(side===1?.045:.0);
       const twitch=smooth(.015,.151,f)*smooth(.417,.173,f)+.719*smooth(.36,.497,f)*smooth(.731,.561,f);
       ear.rotation.z+=side*.438*twitch;ear.rotation.y+=.32*look*clamp(turn,-1,1)
    }
 }
 function see(){
    if(!eligible())reeds.see();
    if(!noise?.heard||owner!==c.tale.q||!eligible()||c.hero.moving||c.lens?.photo)return;
    const n=noise;
    const a=owner.beast;
    if(!(n.time>.49)||n.time>1.67&&!n.reached)return;
    if(n.test>clock||n.time<1.67&&owner.sawItTurn||n.reached&&owner.foundWhere)return;
    n.test=clock+.097;
    const p=animals.head(a),d=p.distanceTo(v.eye.position);
    if(!c.lens&&d>21)return;
    p.project(v.eye);
    if(p.z<=0||p.z>=1||p.x*p.x*3.16+p.y*p.y>.619)return;
    const front=animals.front(a);
    if(!Number.isFinite(front))return;
    const size=clamp(.232/(d*Math.tan(v.eye.fov*Math.PI/360)),.012,.254);
    const afloat=wet(a.x/8,a.y/8)&&floorY(a.x/8,a.y/8)<.021;
    const cover=v.covered(.5+.5*p.x,.5+.5*p.y,size/v.eye.aspect,size,front-.069,afloat);
    if(cover>.301)return;
    if(!owner.sawItTurn&&n.time<1.67){
       saved('sawItTurn');
       if(owner.calledAtFalls)report('폭포에서처럼… 귀부터 돌리네.')
    }
    if(!owner.foundWhere&&n.reached&&n.still>.49&&n.dip>.526&&distance(n,c.hero)>27){
       saved('foundWhere');report(owner.pushedAway?'그날 네가 밀지 않았다면…':'내가 방금까지 앉아 있던 자리야.')
    }
 }
 function captionAt(p,ui){
    if(!eligible()){reeds.caption(p,ui);return}
    if(ui.hide||ui.kit||ui.mode!=='play'||c.threat?.alive||c.hintTime>0||s.scatter)return;
    const {text,bevel}=p,touch=ui.touch;
    const thought=reach.line();
    if(thought&&!s.whistling){
       bevel(307,115,346,36,'#211714eb',4);
       text(thought,480,134,16,'#ffdfad','center',false,1)
    }
    if(reach.fade()>.018&&!touch)return;
    if(!thought&&caption&&clock-noticeAt<2.72){
       bevel(307,115,346,36,'#211714eb',4);
       text(caption,480,134,16,'#ffdfad','center',false,1)
    }else if(can()){
       const x=touch?661:22,y=touch?277:367,w=touch?269:268;
       bevel(x,y,w,36,'#241917ed',4);
       if(!touch)p.key('O',x+21,y+19,22);
       text('두 번 불기',x+(touch?56:84),y+19,16,'#ffdc9d','center',false,1);
       text('내 위치가 드러난다',x+w-14,y+19,14,'#ebc1a6','right',false,1);
       if(touch)ui.buttons.push({id:'KeyO',x,y:y-8,w,h:52})
    }
 }
 function activity(a){
   if(!interested(a))return;
   const n=noise;
   return n.reached?n.dip>.184?'냄새를 맡는다':'주변을 살핀다':n.walk>0?(n.water>.56?'헤엄쳐 온다':'소리를 좇아온다'):'귀를 돌렸다'
 }
 function hint(touch){
   if(!c.tale?.guided||c.tale.current?.id!=='hunt'||c.tale.q.closed)return;
   if(c.threat?.alive)return '반달귀  ·  내 위치가 들켰다';
   // Guidance only knows what the hunter did, even if the tiger
   // was too far away to hear or already moving off.
   if(owner===c.tale.q&&lastPlace&&clock-lastPlace.at<13.8){
      return distance(lastPlace,c.hero)>27?'반달귀  ·  빈자리 살피기':'반달귀  ·  조용히 비키기'
   }
   if(s.whistling)return '반달귀  ·  두 번 불기';
   if(c.lens)return '반달귀  ·  왼쪽 귀 확인';
   if(!s.crouch)return touch?'반달귀  ·  은신 누르기':'반달귀  ·  C로 몸 낮추기';
   if(c.hero.moving||!(c.tale.cat.listen?.still>=1.76))return '반달귀  ·  2초 멈추기';
   return '반달귀  ·  물소리 듣기'
 }
 const kit={reeds,hint,shade:reach.fade,input,tick,reset,toward,dip,hand,steer,face,animate,see,activity,caption:captionAt};
 if(__DEBUG__)kit.state=()=>({noise,pose,clock,until,can:can(),seats:reach.state()});
 return kit
}
