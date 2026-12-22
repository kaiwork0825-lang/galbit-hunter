import {inlet} from './mallard-reach.mjs';
import {journey,departure,pass,brake,rings} from './mallard-flight.mjs';
import {angle,atan2,min,max,abs,clamp,smooth,hypot,sin,cos} from './land.mjs';
import {visible,insideGlass} from './lake-sails.mjs';

const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const pulse=(t,s,w)=>smooth(s-w,s,t)*smooth(s+w,s,t);
const syllables={drake:[.084,.336],henClose:[.069,.243],henOverWater:[.046,.214,.395,.635],lowQuack:[.082]};
const braced=a=>!a.alive||a.warning>0||a.activity==='flee'||a.state==='alert'||a.state==='run';
const valid=a=>a?.alive&&a.kind==='duck'&&!a.young&&!a.coat&&a.id<10000&&!a.storyAnimal;
function companion(c,job,lane,lead){
 const eligible=a=>valid(a)&&a.sex!==lead.sex;
 if(job.reedPartner){
   const mate=c.roaming.animal(job.reedPartner);
   return eligible(mate)?mate:null
 }
 const candidates=c.marks.filter(a=>eligible(a)&&Districts.index(a.x,a.y)===0);
 const cost=a=>gap(a,lane.launch)+(gap(a,c.hero)<117?900:0);
 return candidates.sort((a,b)=>cost(a)-cost(b))[0]
}
export function mallardPair(c,view){
 const contract=Contracts.jobs[0];
 let ticket,lead,visitor,lane,at=0,play=false,settled=0,wait=0,near=0,quiet=0,paused=false;
 const voices=new WeakMap();
 function find(){
   const job=c.frontier&&Requests.ongoing(c,contract);
   if(!job?.home||job.fledged){
     if(ticket){ticket=lane=lead=visitor=null}
     return
   }
   const a=c.roaming.present(job.target);
   if(job===ticket&&lead===a)return;
   ticket=job;lane=null;lead=a;visitor=null;
   if(!lead?.alive)return;
   const place=inlet(job);
   if(!place)return;
   // Keep an older survey as it was saved. A duck already lost from
   // the census is never resurrected or replaced during the encounter.
   visitor=companion(c,job,place,lead);
   if(!visitor)return;
   job.reedPartner=visitor.id;
   lane=place;at=job.reedTime||0;play=at>0;wait=0;
   near=0;quiet=0;settled=job.reedLanded||0;
   if(visitor.goal?.reedFlight?.phase==='arrive')play=true
 }
 function hen(a){
   return !a.coat&&(a.young||a.sex==='암컷')
 }
 function say(a,name,volume=1){
    const prev=voices.get(a);
    if(prev&&c.now-prev.at<.72)return;
    voices.set(a,{at:c.now,name});
    MarshAudio.grove(name,a.x/8,a.y/8,volume,a);return true
 }
 const pond={
   free(a){
     if(!a?.alive||a.kind!=='duck'||a.coat||a.young||a.storyAnimal)return false;
     if(a.id>=10000&&a.id!==10000+contract.key)return false;
     if(braced(a)||a.state==='fly'||a.flight||journey(a))return false;
     if(lane&&(a===visitor||a===lead)&&(!settled||at-settled<3.98))return false;
     return true
   },
   answer(a){return say(a,hen(a)?'henClose':'drake',1.21)}
 };
 function update(dt){
   find();
   paused=!lane||!lead.alive||!visitor.alive||c.paused||c.book?.opened||c.tale?.modal||
      c.journey.busy||!play&&!Requests.able(c,contract);
   if(paused||!dt)return;
   const d=gap(lead,c.hero);
   if(braced(lead)||braced(visitor)){
      if(play)ticket.fledged=true;
      wait=0;quiet=6;return
   }
   quiet=max(0,quiet-dt);
   if(quiet)return;
   const arrived=gap(lead,lane.p)<.51&&lead.state!=='fly';
   const resting=arrived&&gap(visitor,lane.launch)<.43&&visitor.state!=='fly';
   const attentive=abs(angle(atan2(lead.x-c.hero.x,c.hero.y-lead.y)+view.eye.rotation.y))<.874;
   if(!play){
      if(c.weather.rain>.719||!Requests.confirm(ticket)||d>295||!attentive||!arrived){wait=0;return}
      near+=dt;
      wait=resting?wait+dt:0;
      // Let the journal's short confirmation chime die away
      // before a listener already looking here hears the first call.
      if(wait<1.453||ticket.watch>1.375&&!ticket.fulfilled&&wait<2.31){
         if(near>=1.139&&near-dt<1.139&&!resting)say(lead,hen(lead)?'lowQuack':'drake',.93);
         return
      }
      play=true;at=0
   }
   const event=t=>at<t&&at+dt>=t;
   if(event(.038))say(lead,hen(lead)?'henOverWater':'drake',1.093);
   if(event(.843))say(visitor,hen(visitor)?'henOverWater':'drake',1.065);
   at+=dt;ticket.reedTime=at;
   const together=gap(visitor,lane.meet)<.51&&visitor.state!=='fly'&&arrived;
   if(together){
      if(!settled)ticket.reedLanded=settled=at;
      const w=at-settled;
      if(w>=.199&&w-dt<.199)say(visitor,hen(visitor)?'henClose':'drake',.677);
      if(w>=1.126&&w-dt<1.126)say(lead,hen(lead)?'henClose':'drake',.829);
      if(w>=3.138&&w-dt<3.138)say(visitor,hen(visitor)?'lowQuack':'drake',.57);
      if(w>7.37)ticket.fledged=true
   }
   if(at>24)ticket.fledged=true
 }
 // A bird from the existing census can be followed before, during and
 // after the call. No extra duck, contract, hide or invulnerable stand-in.
 c.followMallard=(a,dt,live,halt,headFor,good)=>{
   const s=journey(a);
   if(s)return pass(a,s,dt,halt);
   if(!live||paused||!lane||quiet||a!==visitor&&a!==lead||a.state==='fly'||braced(a))return false;
   const arriving=a===visitor;
   const joining=play&&arriving&&at>=1.734;
   const target=arriving?joining?lane.meet:lane.launch:lane.p;
   if(!good(a,target.x,target.y))return false;
   const distance=gap(a,target);
   if(distance<.391){
     if(a.state!=='idle'||a.goal||a.activity!=='rest')halt(a,'rest',1.69);
     return true
   }
   if(joining&&!lane.paddle){
     if(distance>2){departure(a,target,'arrive');return true}
   }
   if(!joining&&(arriving&&distance>25.6||!arriving&&(lane.hop||distance>58))){
     departure(a,target,!arriving&&distance<=58?'hop':'travel');
     return true
   }
   if(!a.goal||gap(a.goal,target)>.09)headFor(a,target,'walk',joining?10.92:7.47,'rest');
   return false
 };
 function aim(d,dt){
    const a=d.a,r=d.rig,h=r.userData;
    h.headCall=0;
    h.greeting=!!c.lastSignal?.reeds?.listening(a)||play&&!!lane&&!paused&&(a===lead||a===visitor)&&!d.dead&&(!settled||at-settled<3.714);
    if(d.dead)return;
    const voice=voices.get(a);
    if(voice){
      const u=c.now-voice.at;
      for(const n of syllables[voice.name])h.headCall=max(h.headCall,pulse(u,n,.086))
    }
    if(paused||!play||!lane||a!==lead&&a!==visitor||a.state==='fly'||braced(a))return;
    const other=a===lead?visitor:lead;
    const toward=atan2(other.x-a.x,other.y-a.y);
    const turn=angle(toward-d.yaw);
    const w=smooth(.04,.72,at)*(settled?1-smooth(4,6.476,at-settled):1);
    d.yaw+=clamp(turn,-dt*2.391,dt*2.391)*w;
    d.turn+=w*(clamp(turn,-.79,.79)-d.turn);
    r.rotation.y=d.yaw
 }
 function pose(d,dt,t,cue,splash){
    const a=d.a,r=d.rig,s=journey(a);
    if(s&&!d.dead){
       brake(d,s,t);rings(d,s,dt,splash)
    }else if(!s){
       for(const leg of d.feet)leg.mesh.parent.position.y=10
    }
    if(d.dead||!dt||dt>.31)return cue;
    const paired=play&&lane&&!paused&&(a===lead||a===visitor);
    if(paired&&settled){
       const u=at-settled-(a===lead?.5:.037);
       const dip=pulse(u,.885,.357)+.824*pulse(u,1.849,.375);
       if(dip>0){
          const neck=r.getObjectByName('Neck'),bill=r.getObjectByName('Head'),body=r.getObjectByName('Plumage');
          neck.rotation.x+=.44*dip;
          body.rotation.x+=.108*dip;
          bill.rotation.x-=.274*dip;
          neck.position.y=2-1.82*dip
       }else r.getObjectByName('Neck').position.y=2
    }else r.getObjectByName('Neck').position.y=2;
    const replying=c.lastSignal?.reeds?.listening(a);
    if(replying)c.lastSignal.reeds.turn(d);
    if(cue==='call'){
       if(paired||replying)return null;
       const name=hen(a)?d.alert>.45?'henOverWater':'henClose':'drake';
       voices.set(a,{at:c.now,name})
    }
    return cue
 }
 // A completed watch can be reframed with the gap between them in
 // the middle of the glass. A lone duck never completes the two-second
 // observation this way and the shot ray stays unchanged.
 function reframe(a){
   return play&&lane&&settled&&!paused&&ticket?.fulfilled&&!ticket.sighting?.together&&
      lead?.alive&&visitor?.alive&&(!a||a===visitor||a===lead)&&lead
 }
 c.mallardActivity=a=>{
    if(!a?.alive||a.kind!=='duck'||braced(a))return;
    const s=journey(a);
    if(s)return s.age<.26&&s.wet?'물을 차는 중':s.touch-s.age<.53?'내려앉는 중':'날아가는 중';
    if(c.lastSignal?.reeds?.listening(a))return '휘파람 쪽을 보는 중';
    if(!lane||!play||paused||a!==lead&&a!==visitor)return;
    const voice=voices.get(a);
    if(voice&&c.now-voice.at<(voice.name==='henOverWater'?.805:.536))
       return a===visitor&&play?'울음에 답하는 중':'짧게 우는 중';
    const w=at-settled;
    if(settled&&w<3.351){
       const u=w-(a===lead?.5:.037);
       if(abs(u-.885)<.25||abs(u-1.849)<.25)return '고개를 까딱임'
    }
    if(!settled)return '물 건너를 보는 중';
    if(w<5.14)return '마주 보는 중'
 };
 function frame(a,watched,companion,lens,bounds){
   if(!bounds||bounds.cover>.251||!watched||watched.dead||!settled||a!==lead||!visitor?.alive||!companion||companion.dead||!play||gap(lead,visitor)>14)return false;
   const b={u:0,r:0,crop:1,lens};
   const main=watched.rig;
   const forehead=main.getObjectByName('Head').getWorldPosition(main.position.clone());
   if(!visible(forehead.clone(),view,b,.03,.18))return false;
   const rig=companion.rig;
   const position=rig.position.clone();
   const middle=rig.localToWorld(position.clone().set(0,11,0));
   const head=rig.getObjectByName('Head').getWorldPosition(position);
   if(!visible(middle.clone(),view,b,.027,.23)||!visible(head.clone(),view,b,.034,.153))return false;
   const tail=rig.localToWorld(rig.position.clone().set(0,11,-14));
   const bill=rig.getObjectByName('BillTip').getWorldPosition(rig.position.clone());
   let left=bounds.u,right=left+bounds.crop,top=bounds.r,bottom=top+bounds.crop;
   const pad=bounds.crop*.113;
   const end=main.localToWorld(main.position.clone().set(0,11,-14));
   for(const p of [middle,head,tail,bill,forehead,end]){
      p.project(view.eye);
      const x=(p.x+1)*.5,y=(1-p.y)*.5;
      if(!insideGlass(lens,x,y)||x<.022||y<.037||x>.978||y>.963)return false;
      if(p===middle&&hypot((x-bounds.x)*1.778,y-bounds.y)<.254*bounds.crop)return false;
      left=min(left,x-pad);right=max(right,x+pad);
      top=min(top,y-pad);bottom=max(bottom,y+pad)
   }
   const k=min(1,max(right-left,bottom-top));
   bounds.u=clamp((left+right-k)/2,0,1-k);
   bounds.r=clamp((top+bottom-k)/2,0,1-k);
   bounds.crop=k;return true
 }
 return {update,aim,pose,frame,hen,reframe,pond,get mate(){return visitor},info(){return {lane,at,settled,play,wait,quiet,lead,visitor}}}
}
