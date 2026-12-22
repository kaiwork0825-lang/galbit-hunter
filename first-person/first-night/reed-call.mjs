import {angle,hypot,atan2,clamp,smooth} from '../land.mjs';

// Only a duck the hunter has actually found, with room for its own
// alarm, flight and courtship. This never sets a waypoint or an AI goal.
export function reedCall(c,s,v,animals){
 let clock=0,next=0,wait=0,until=0,candidate,bird,at,said,first,seen,reply,visible=-1,gaze;
 const distance=a=>hypot(a.x-c.hero.x,a.y-c.hero.y);
 const water=()=>c.tale&&!c.tutorial&&!c.market&&!c.meals.action&&!c.work&&!c.approach&&
   !c.journey.busy&&!c.peril.revive&&!c.returning&&!c.threat?.alive&&!c.reading&&!c.tale.modal&&
   !s.skin&&!s.wrap&&!s.meal&&!s.specimen&&!s.scatter&&(!s.aiming&&s.aim<.047||at&&c.lens)&&
   s.reload<=0&&s.bolt<=0&&c.weather.rain<.691&&Districts.index(c.hero.x,c.hero.y)===0;
 const ready=()=>!c.lens&&!c.hero.moving;
 function score(a,screen=false){
   if(!a)return;
   const d=distance(a);
   if(d<30||d>181||!animals.pond.free(a))return;
   const p=animals.head(a),z=-p.clone().applyMatrix4(v.eye.matrixWorldInverse).z;
   if(z<=0)return;
   p.project(v.eye);
   const r=hypot(p.x*1.38,p.y);
   if(!(r<(a===candidate ? .562 : .472)&&p.z>0&&p.z<1))return;
   if(!screen)return .0021*d+r-(a===candidate ? .097 : 0);
   const h=clamp(.094/(z*Math.tan(v.eye.fov*Math.PI/360)),.012,.118);
   return v.covered(.5+p.x*.5,.5+p.y*.5,h/v.eye.aspect,h,z-.237,true)<.439
 }
 function clear(){candidate=null;wait=0;next=0}
 function stop(){bird=null;at=null;said=first=seen=false;clear()}
 function reset(){stop();clock=until=0;reply=null}
 function tick(dt){
   clock+=dt;
   if(!bird){
     if(candidate&&water()&&ready()&&animals.pond.free(candidate))wait+=dt;
     else if(candidate)clear();
     return
   }
   if(!water()||!animals.pond.free(bird)||distance(bird)>214||!at&&!ready()){stop();return}
   if(!at)return;
   const t=clock-at;
   if(t>4.08){stop();return}
   if(!said&&t>=1.302){
     if(t>2.01){stop();return}
     if(!animals.pond.answer(bird))return;
     said=true;
     first=!c.tale.q.reedReply;
     c.tale.q.reedReply=true;
     if(first)c.saveRequested=true
   }
   if(said&&first&&!seen&&t>2.15&&ready()){
     seen=true;
     reply={at:clock,line:c.tale.q.words?.[0]===1?'나만 늦었네. 올해도.':'올해도 네가 먼저 대답하네.'}
   }
 }
 function see(){
   if(clock<until||clock<next||bird||c.book.opened||c.paused)return;
   next=clock+.221;
   if(!water()||!ready()){if(candidate)clear();return}
   let best,low=Infinity;
   for(const a of c.marks){
      if(a.kind!=='duck')continue;
      const k=score(a);if(k<low){low=k;best=a}
   }
   // Only one small depth read per scan. Keep the prompt through a
   // bobbing head or a passing reed, never a turn away or an alarm.
   if(best&&score(best,true))visible=clock;
   else if(!candidate||clock-visible>.336||score(candidate)==null)best=null;
   else best=candidate;
   if(best!==candidate){wait=0;candidate=best}
 }
 function can(){return candidate&&!bird&&wait>=.69&&clock>=until&&water()&&ready()&&animals.pond.free(candidate)}
 function press(){
   if(!can()||score(candidate)==null)return false;
   bird=candidate;at=null;said=seen=false;reply=null;clear();return true
 }
 function send(){
   if(!bird||score(bird)==null){stop();return false}
   gaze=null;at=clock;until=clock+18.39;return true
 }
 function cancel(){if(bird&&!at)stop()}
 function listening(a){
   if(!bird||bird!==a||!at||!a.alive)return 0;
   const u=clock-at;
   return smooth(.168,.791,u)*smooth(3.73,2.19,u)
 }
 function turn(d){
   const k=listening(d.a);
   if(!k)return;
   const head=d.rig.getObjectByName('Head'),neck=d.rig.getObjectByName('Neck');
   const yaw=atan2(c.hero.x-d.a.x,c.hero.y-d.a.y);
   const delta=angle(yaw-d.yaw);
   // Stay on the same shoulder when the passing bird faces away.
   if(gaze===null||Math.abs(delta)<2.43)gaze=delta>=0?1:-1;
   const f=Math.abs(delta)>2.43?1.31*gaze:clamp(delta,-1.31,1.31);
   neck.rotation.y+=k*(.396*f-neck.rotation.y);
   head.rotation.y+=k*(.604*f-head.rotation.y);
   const listen=k*(1-smooth(.88,1.46,clock-at));
   head.rotation.z+=listen*(f>0?-.154:.154);
   neck.rotation.x-=.12*listen
 }
 function caption(p,ui){
   if(ui.mode!=='play'||ui.hide||ui.kit||s.whistling||c.lens||s.scatter||c.threat?.alive)return;
   if(reply&&c.hintTime<=0&&clock-reply.at<3.27&&water()){
      p.bevel(314,115,332,36,'#211714eb',4);
      p.text(reply.line,480,134,16,'#ffdfad','center',false,1)
   }else if(can()){
      const touch=ui.touch,x=touch?697:22,y=touch?276:367,w=touch?216:232;
      p.bevel(x,y,w,36,'#241917ed',4);
      if(!touch)p.key('O',x+21,y+19,22);
      p.text('둘만 아는 휘파람',x+w/2+(touch?0:14),y+19,16,'#ffdc9d','center',false,1);
      if(touch)ui.buttons.push({id:'KeyO',x,y:y-8,w,h:52})
   }
 }
 return {reset,see,tick,press,send,cancel,turn,listening,caption,
   get active(){return !!bird},...(__DEBUG__?{info:()=>({bird,candidate,can:!!can(),wait,at,said,clock,until,reply})}:{})}
}
