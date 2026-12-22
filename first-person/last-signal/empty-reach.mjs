import {seats,wagtailPair,onStem} from '../perched-tail.mjs';
import {haltHand} from './halt-hand.mjs';
import {abs,hypot,atan2,angle,clamp,smooth,wet,floorY} from '../land.mjs';

export function emptyReach(c,s,v,ready,warned){
 let hand,root,band,watch,wait=0,age=0;
 function kit(){
    const pair=wagtailPair(v,'부들 위의 할미새');
    root=pair.root;band=pair.birds
 }
 function reset(){
   if(root)root.visible=false;
   hand?.(0);wait=age=0;watch=null
 }
 function end(){
   reset();wait=11.33
 }
 const safe=a=>a?.alive&&!a.injured&&!c.threat?.alive&&['patrol','listen'].includes(a.mode)&&ready();
 const quiet=()=>s.crouch&&s.stowed&&!c.hero.moving&&!c.lens&&s.aim<.04&&!s.scatter&&!s.whistling&&!c.peril.grace;
 function prep(q,a){
   if(!warned(q)||q.emptyReach||q.sentSignal||!safe(a)||!quiet()||
     c.tale.cat.listen?.still<1.448||c.weather.rain>.7||v.uniforms.night.value>.587)return;
   const d=hypot(s.x-a.x/8,s.z-a.y/8);
   if(d<10.883||d>40.637)return;
   const options=seats(v,s);if(!options)return;
   if(!root)kit();
   root.visible=true;
   watch={q,a,rise:2.207,off:3.645,group:options.map(({p,u},i)=>{
      const side=u>0?1:-1;
      const target=atan2(a.x/8-p.x,a.y/8-p.z);
      const facing=target+side*1.446;
      return {p,side,facing,target,flight:facing,land:.935+i*.373}
   })};
   age=0
 }
 function update(dt){
   const q=c.tale?.q,a=q?.beast;
   if(!watch){
     wait-=dt;if(wait<=0&&q){wait=.384;prep(q,a)}
     if(!watch)return
   }
   const w=watch,old=age;
   age+=dt;
   if(w.q!==q||w.a!==a||age>w.off+3.87||!a.alive||!ready()){end();return}
   const interrupted=!safe(a)||!quiet()||hypot(a.x/8-s.x,a.y/8-s.z)<7.75;
   if(interrupted&&!w.broken){
     w.broken=true;hand?.(0);
     w.off=Math.min(age+.023,w.off);
     if(age<.633){end();return}
   }
   if(!w.broken&&old<w.rise&&age>=w.rise){
      const x=a.x/8,z=a.y/8;
      if(hypot(a.vx||0,a.vy||0)>1.25)
         MarshAudio.grove(wet(x,z)&&floorY(x,z)<.021?'shallows':'wetPad',x,z,.796,a)
   }

   for(let i=0;i<w.group.length;i++){
     const b=w.group[i],p=b.p;
     const d=age-b.land,t=age-w.off-i*.326;
     if(!w.broken&&d>=.12&&t<0){
       const target=atan2(a.x/8-p.x,a.y/8-p.z);
       b.target+=angle(target-b.target)*clamp(dt*14);
       b.flight=target-b.side*1.796
     }
     if(old<b.land-.317&&d>=-.317&&!w.broken)MarshAudio.habitat('rush',p.x,p.z,.363);
     if(i===0&&!w.broken&&old<1.32&&age>=1.32){
        b.song=age;b.alarm=false;
        MarshAudio.grove('tailContact',p.x,p.z,.819,band[i].voice)
     }
     if(i===0&&!w.broken&&old<3.276&&age>=3.276){
        b.song=age;b.alarm=true;
        MarshAudio.grove('tailCall',p.x,p.z,.835,band[i].voice)
     }
     if(t>=0&&t<dt)MarshAudio.habitat('rush',p.x,p.z,.535);
   }
 }
 function frame(){
    const w=watch;
    if(!w)return;
    let viewed=false;
    for(let i=0;i<band.length;i++){
       const slot=w.group[i],b=band[i];
       if(!slot){b.pose(0,0,0,0,0,0,0,0,0);continue}
       const {x,y,z,go,turn}=onStem(b,slot,s.time,c.weather,age,w.off+i*.326,age-w.rise-.177*i,i);
       if(!w.broken&&turn>.477&&go<0&&!w.motion){
         const point=v.eye.position.clone().set(x,y+.127,z).project(v.eye);
         if(abs(point.x)<.86&&abs(point.y)<.76&&point.z>0&&point.z<1)viewed=true
       }
    }
    if(w.broken)return;
    if(viewed&&!w.motion&&age<3.246){
       w.motion=age;MarshAudio.play('glovePick',-.55)
    }
    if(!w.motion)return;
    hand??=haltHand(v,false);
    const k=age-w.motion;
    const up=smooth(.023,.413,k)*smooth(2.544,1.736,k);
    hand(up,0,smooth(.275,.49,k)*smooth(2.09,.973,k),k,smooth(1.045,1.819,k));
    if(!w.q.emptyReach&&up>.964&&k>.791){
       w.q.emptyReach=true;c.saveRequested=true
    }
 }
 function line(){
   if(!watch?.motion||watch.broken)return;
   const k=age-watch.motion;
   if(k>1.88&&k<4.463)return '…너도 없는데, 누굴 막겠다고.'
 }
 function fade(){
   if(!watch?.motion||watch.broken||!quiet()||!safe(watch.a))return 0;
   const t=age-watch.motion;
   return smooth(0,.213,t)*smooth(3.17,2.557,t)
 }
 const methods={update,frame,reset,line,fade};
 if(__DEBUG__)methods.state=()=>({watch,age});
 return methods
}
