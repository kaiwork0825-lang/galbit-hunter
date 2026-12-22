import {passenger} from './first-night/passenger.mjs';
import {warmMemory} from './last-cup/memory.mjs';
import {oldShoulder} from './last-night/old-shoulder.mjs';
import {dinner} from './supper-cast.mjs';
import {V,group} from '../art/hunter/voxel.mjs';
import {sin,mix,smooth,rememberCamp} from './land.mjs';
import {skyState} from './ephemeris.mjs';
import {seated,crossing} from './fireside-cast.mjs';
import {oldCamp} from './old-camp.mjs';

export function fireside(view,c){
 const {eye}=view,target=V();
 let sharing,fade,friendView;
 function hush(){if(fade){fade();fade=null}}
 let glove;
 let session,stage,root,home,friend,cat,ruin;
 function close(){
   if(!session)return;
   hush();view.fireBirds?.();
   delete session.clearing;glove?.close();glove=null;
   sharing=null;friendView=null;
   if(ruin)ruin.visible=true;
   view.scene.remove(root);
   root.traverse(o=>{
     o.geometry?.dispose();
     if(o.isInstancedMesh){o.dispose();o.material.dispose()}
   });
   stage=session=root=home=friend=cat=ruin=null
 }
 function prepare(){
   const t=c.tale,m=c.hisView?.page||c.collection?.supper||t.modal;
   const showing=m?.film==='prologue'||m?.film==='cabin'&&m.memory||!!m?.supper||!!m?.behind;
   if(session&&(!showing||m!==session||!!friendView!==!!m.behind))close();
   if(!showing)return false;
   if(!session){
     const node=Storyline.chapters[0].steps.find(n=>n.id==='pages');
     const p=t.mark(node,0);
     rememberCamp(p);
     ruin=view.scene.getObjectByName(node.name);
     if(ruin)ruin.visible=false;
     root=group(view.scene,'황금 습지 · 두 사람의 저녁');
     home=oldCamp(view,root,p);
     const {x,z,guest}=home;
     if(m.tin)sharing=warmMemory(view,root,home,m);
     if(m.supper)sharing=dinner(view,root,home,m);
     if(m.behind){
       cat=crossing(view,root,x,z);
       friendView=oldShoulder(root,home)
     }else{
       friend=seated(root,guest.x,guest.y,guest.z,sharing?.pose);
       if(m.film==='prologue'&&!m.tin)cat=crossing(view,root,x,z)
     }
     const weather={...c.weather,rain:0,wet:0,snow:0,cover:.106,wind:.16,fog:.063,pulse:0};
     stage=Object.create(c);
     stage.hero={...c.hero,x:p.x,y:p.y,moving:false,running:false};
     stage.weather=weather;
     session=m;
     m.clearing={x,z,heat:1};
     if(m.film==='prologue'&&cat){
       const {voice:source,flush}=root.userData.burst;
       const roost={x:source.x,y:source.y,ambient:true};
       m.clearing.flush=flush;
       m.clearing.voice=name=>{
         if(name==='rustle'||name==='wings'){
           const flying=name==='wings';
           MarshAudio.grove(flying?'thicketFlight':'reedBrush',roost.x/8,roost.y/8,flying?1.08:.854,roost);
           return
         }
         const rush=name==='snarl';
         hush();
         fade=MarshAudio.grove(rush?'snarl':'rumble',source.x/8,source.y/8,rush?.9:1.03,source)
       }
     }
   }
   return true
 }
 // Hold the animal at the edge of the reeds until the player looks.
 // Keep the fire, vapour and breeze alive while both people are still.
 function nightFrame(refresh){
   const a=session.behind,step=a.stepped>=0?a.age-a.stepped:-1;
   const t=a.ownAt!=null?18.442+1.877*smooth(1.87,3.149,a.other)+.136*smooth(3.151,6.824,a.other)
       :16.22+1.96*smooth(.021,1.695,a.age)+1.995*smooth(.13,1.54,step);
   const clock=17+a.age,w=stage.weather;
   friendView(a,eye,a.age);cat(t,eye,clock);
   stage.sun=Daylight.path(1.029);stage.sun.skyDay=0;
   if(view.mode!==2)view.light(2);
   w.fall=2+clock;w.drift=1.947+6.121*clock;w.cloud=.61+.59*clock;
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   home.frame(clock,eye,false,0,undefined,0,clock);
   view.paint(24.64+a.age,refresh,w,stage)
 }
 function frame(refresh){
   if(friendView){nightFrame(refresh);return}
   view.fireBirds?.(session);
   if(sharing){sharing.frame(stage,friend,refresh);return}
   const m=session,{x,y,z,guest}=home;
   const memory=m.film==='cabin',age=memory?m.age:m.time;
   const t=memory?6.572+.775*age:age,empty=t>20.29;
   const clock=memory?t:m.air;
   if(!memory&&t>32.97){
      glove??=passenger(view,root,c);
      m.clearing.heat=0;
      glove.frame(t,clock,stage,refresh);return
   }
   const answer2=smooth(24.137,24.54,t)*(1-smooth(25.43,26.61,t));
   const start=smooth(.019,5.53,t),listen=smooth(13.35,16.157,t);
   const stand=smooth(12.4,13.85,t),call=answer2+smooth(8.602,9.038,t)*(1-smooth(9.89,10.52,t));
   const right=smooth(16.11,18.247,t);
   const leap=smooth(19.784,20.291,t),after=smooth(22.031,28.316,t);
   const nudge=sin(clock*1.826)*.008;
   let fov;
   if(memory){
     const lean=smooth(.06,8.3,age);
     eye.position.set(x+1.666-lean*.433,y+1.235+nudge,z+.318-.229*lean);
     target.set(guest.x+.073,guest.y+1.079+.095*lean,guest.z+.254);
     fov=38.3-3.059*lean
   }else if(empty){
     eye.position.set(x+1.28-.789*after,y+.934+nudge,z+.998-.276*after);
     target.set(guest.x+.074,guest.y+.615,guest.z+.168);
     fov=46.3-8.3*after
   }else{
     eye.position.set(x+1.821-.217*start+.163*listen+.232*leap,y+1.196+nudge+.405*stand,
       z+.877-.169*listen+.346*leap);
     target.set(guest.x-.049+.17*right+.746*leap,
        guest.y+.817+.166*start+.013*listen+.449*stand+.181*leap,
        guest.z+.683-.199*start-.667*listen-1.723*right);
     fov=57.49-6.62*start-4.34*listen+5.41*right+7.83*leap
   }
   target.y+=nudge;
   eye.lookAt(target);if(!empty)eye.rotateZ(-.061*leap);
   if(m.camera||m.lowerLens)fov=c.portrait.frame(m,eye,target,guest,fov);
   eye.fov=fov;eye.updateProjectionMatrix();eye.updateMatrixWorld();
   friend(t,empty,clock,m.camera?0:m.waited,m.wavedAt,m.camera?-1:clock-m.printRequest);cat?.(t,eye);
   if(empty)hush();
   const skyHour=memory?.884+.003*age:mix(.826,1.108,smooth(1.5,17.61,t));
   stage.fireOnly=empty;stage.sun=Daylight.path(skyHour);stage.sun.skyDay=0;
   const {night,amber}=skyState(stage);
   const tone=night>.56?2:amber>.35?1:0;
   if(view.mode!==tone)view.light(tone);
   const w=stage.weather;
   w.fall=2+clock;w.drift=1.947+6.121*clock;w.cloud=.61+.59*clock;
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   home.frame(t,eye,empty,call,undefined,0,clock);
   m.clearing.heat=empty?.064:1;
   view.paint(7.47+clock,refresh,w,stage);
   if(m.camera)c.portrait.shutter(m)
 }
 return {prepare,frame,get listener(){return stage}}
}
