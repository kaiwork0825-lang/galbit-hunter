import {byCup} from './solbaram/beside-cup.mjs';
import {farewellSlip} from './last-cup/tin-slip.mjs';
import {leaving} from './last-cup/coffee.mjs';
import {lastSupper} from './returned-meal.mjs';
import {lastRoad} from './last-road.mjs';
import {V,group} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,max,mix,smooth,clamp,atan2,floorY,height,blocked,obstacleBetween,rememberCamp} from './land.mjs';
import {skyState} from './ephemeris.mjs';
import {lastBook} from './last-book.mjs';
import {oldCamp} from './old-camp.mjs';

const ground=(x,z)=>max(.018,floorY(x,z),height(x,z));
// The last track can end on either bank. Choose a clear patch next to
// the posed head. Moving only the eye keeps replay and save positions intact.
function approach(a,from,animals){
 const body=animals.center(a),head=animals.head(a),p=body.clone().lerp(head,.55);
 const bearing=atan2(from.x/8-p.x,from.y/8-p.z);
 const toward=atan2(head.x-body.x,head.z-body.z);
 let best=Infinity,chosen;
 for(let i=0;i<24;i++){
   const b=bearing+i*PI/12,dx=sin(b),dz=cos(b);
   const place=(r,h)=>{
     const x=p.x+r*dx,z=p.z+r*dz;
     return V(x,max(p.y+.21,ground(x,z)+h),z)
   };
   const rest=place(1.56,.996),start=place(clamp(Math.hypot(from.x/8-p.x,from.y/8-p.z),1.86,3.27),1.577);
   let score=.74*(1-cos(b-bearing))+1.36*Math.abs(cos(b-toward)-.397);
   for(const spot of [start,rest]){
     if(blocked(spot.x,spot.z,.37))score+=6;
     if(obstacleBetween(spot,head)<Infinity)score+=2;
     if(obstacleBetween(spot,body)<Infinity)score+=1;
     if(obstacleBetween(spot,p)<.87)score+=6
   }
   if(score<best){best=score;chosen={start,rest,body,head,p}}
 }
 return chosen
}
export function homecoming(view,c,game){
 const {eye,uniforms}=view,aim=V();
 let session,stage,root,book,home,ruin,path,road,slip;
 function close(){
   if(!session)return;
   delete session.clearing;
   uniforms.pressed.value.w=0;
   if(ruin)ruin.visible=true;
   view.storyFlame([],0,0);
   book?.release();slip?.release();slip=null;
   view.scene.remove(root);
   root.traverse(o=>{
     o.geometry?.dispose();
     if(o.isInstancedMesh){o.dispose();o.material.dispose()}
   });
   session=stage=root=book=home=ruin=road=path=null
 }
 function prepare(){
   const m=c.tale.modal,showing=m?.film==='ending'&&m.time<35;
   if(session&&(!showing||m!==session))close();
   if(!showing)return false;
   if(!session){
     root=group(view.scene,'마지막 발자국 · 돌아가는 길');
     stage=Object.create(c);
     stage.hero={...c.hero,moving:false,running:false};
     stage.weather={...c.weather};
     session=m;
     m.clearing={x:c.hero.x/8,z:c.hero.y/8,heat:0};
     game.animals.update(0);
     const a=c.tale.q.fallen;
     if(!m.replay&&a)path=approach(a,m.start,game.animals)
   }
   return true
 }
 function clearing(){
   const node=Storyline.chapters[0].steps.find(n=>n.id==='pages');
   const p=c.tale.mark(node,0);
   rememberCamp(p);
   ruin=view.scene.getObjectByName(node.name);
   if(ruin)ruin.visible=false;
   const camp=group(root,'목도리와 두 잔');
   const home=oldCamp(view,camp,p,c.tale.q.leafRace||null,!!c.tale.q.shortStem);
   return {camp,...home,distant:leaving(camp,home.x,home.y,home.z)}
 }
 function kneel(t){
   const m=session;
   book??=lastBook(view,root,c.tale.q);
   const step=smooth(.012,1.419,t),sit=smooth(1.33,2.658,t),read=smooth(3.08,5.09,t);
   if(path){
     const {start,rest,p,body,head}=path;
     eye.position.lerpVectors(start,rest,step);
     eye.position.y=mix(start.y,rest.y+.58,step)-.58*sit+.019*sin(8*t)*(1-step)+.004*sin(2*t);
     aim.copy(body).lerp(head,.37+.399*sit);aim.y+=.09-.69*read;
     uniforms.pressed.value.set(p.x,ground(p.x,p.z),p.z,5.29);
     stage.sun=c.sun
   }else{
     home??=clearing();
     const {x,y,z}=home;
     eye.position.set(x+1.316,y+1.195,z+.984);
     aim.set(x,y+.246,z);
     stage.sun=Daylight.path(1.028);stage.sun.skyDay=0;
     Object.assign(stage.weather,{rain:0,snow:0,wet:0,cover:.1,fog:.055,wind:.149,pulse:0});
     m.clearing.heat=.93
   }
   eye.lookAt(aim);eye.fov=56.25-5.25*sit-7.02*read;
   if(!path)home.frame(t,eye,true,0,1,0);
   book.frame(eye,t);c.bookSide.pose(session,eye,book,view,path)
 }
 function returnToCamp(t){
   home??=clearing();
   const {x,y,z,guest}=home;
   const clock=t+(session.hold||0)+(session.byCup||0);
   const after=smooth(18.487,27.967,t),back=smooth(21.15,27.96,t);
   const leaf=c.tale.q.leafRace;
   const lower=leaf?(home.visit?smooth(15.906,18.164,t):smooth(16.641,18.669,t)):0;
   const approach=leaf?smooth(18.705,21.755,t):smooth(17.375,19.724,t);
   const call=smooth(18.706,19.533,t)*(1-smooth(20.37,21.54,t));
   const dawn=smooth(21.8,28,t),heat=1-smooth(17,26.87,t);
   eye.position.set(x+1.134+.49*after+1.311*back,y+1.023+.287*after+.721*back+.006*sin(clock*1.926),z+.633+.731*after+1.872*back);
   aim.set(guest.x+.17+.291*after,guest.y+.674+.22*after,guest.z+.496+.351*after);
   const bite=c.tale.q.lastBite;
   if(bite==='half'||bite==='whole'){
     home.visit??=lastSupper(view,home,bite);
     home.visit(t,eye,aim)
   }
   const tray=home.visit&&home.camp.getObjectByName('반합 두 개가 놓인 빈자리');
   if(tray){
     // The guest is farther across the tray than the hunter. Follow
     // the leaf into his coffee as the kettle lifts out of shot.
     const dip=lower*(1-approach);
     if(dip>0){
        eye.position.lerp(tray.localToWorld(V(.173,1.321+.004*sin(clock*1.926),1.053)),dip);
        aim.lerp(tray.localToWorld(V(.287,.663,.633)),dip)
     }
   }else{
     eye.position.lerp(V(x+.473-.349*lower,y+1.123+.144*lower+.004*sin(clock*1.926),z-.87-.071*lower),1-approach);
     aim.lerp(V(x-.318+.021*lower,y+.695-.172*lower,z-1.155+.091*lower),1-approach)
   }
   eye.lookAt(aim);eye.fov=44.179+9.38*after-11.064*lower*(1-approach);
   if(session.byCup){
      home.setStone??=byCup(view,home);
      home.setStone(session.byCup,eye,aim)
   }
   home.frame(t,eye,true,call,heat,dawn,clock);
   if(session.byCup)uniforms.firelight.value*=.61+.39*smooth(17.88,20.37,t);home.distant(t);
   if(c.tale.q.tinLine&&t>=18.18&&t<19.31)slip??=farewellSlip(view,root);
   if(slip)slip.frame(session,c.tale.q,eye);
   // Ease the exposure while the lens is close to the white enamel.
   if(home.visit)uniforms.firelight.value*=.47+.53*smooth(19.84,22.55,t);
   session.clearing.heat=heat;
   const hour=mix(1.116,1.227,smooth(21.6,23.73,t))+(1.299-1.227)*smooth(22.87,28.16,t);
   stage.sun=Daylight.path(hour);stage.sun.skyDay=0
 }
 function frame(refresh){
   const m=session,t=m.time,w=stage.weather;
   if(t<14)kneel(t);
   else{
     if(book)book.node.visible=false;
     uniforms.pressed.value.w=0;
     Object.assign(w,{rain:0,wet:0,snow:0,cover:.119,wind:.154,fog:.062,pulse:0});
     if(t<28)returnToCamp(t);
     else{
       if(home)home.camp.visible=false;
       view.storyFlame([],0,0);
       m.clearing.heat=0;
       road??=lastRoad(view,root);
       road(eye,t);
       stage.sun=Daylight.path(1.299+.0029*(t-28));stage.sun.skyDay=0
     }
   }
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   const {night,amber}=skyState(stage);
   const tone=night>.56?2:amber>.35?1:0;
   if(view.mode!==tone)view.light(tone);
   const air=t+(m.hold||0)+(m.lastLook?.delay||0)+(m.byCup||0);w.fall=c.weather.fall+air;w.drift=c.weather.drift+42*w.wind*air;w.cloud=c.weather.cloud+.59*air;
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   m.clearing.x=eye.position.x;m.clearing.z=eye.position.z;
   view.paint(game.s.time+air,refresh,w,stage)
 }
 return {prepare,frame,get listener(){return stage}}
}
