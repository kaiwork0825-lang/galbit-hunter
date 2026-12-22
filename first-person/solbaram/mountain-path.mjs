import {greenCuff} from './green-cuff.mjs';
import {westbound} from './westbound.mjs';
import {V,group} from '../../art/hunter/voxel.mjs';
import {skyState} from '../ephemeris.mjs';
import {bootAt,sin,cos,clamp,damp,PI,smooth} from '../land.mjs';
import {groveLane} from './pack-lane.mjs';
import {walkBeside} from './boot-laces.mjs';

const decision=6.35,end=11.28;
const lineAt=(f,t,u)=>{
 if(t>.553&&t<2.53)return ['나','안 아프다니까. 너 먼저 가.'];
 if(t>=2.641&&t<4.872)return ['도윤','잠깐. 나 또 끈 풀렸어.'];
 if(!f.said)return;
 const hurt=f.said==='hurt';
 if(u<1.875)return ['나',hurt?'…사실은 좀 아파.':'하나도 안 풀렸잖아.'];
 if(u>2.019&&u<4.453)return ['도윤',hurt?'그럼 나 좀 천천히 맨다.':'어? 봐. 지금 풀렸네.'];
 if(u>5.041&&u<7.27)return ['도윤',hurt?'오늘은 여기서 해 지는 거 보자.':'끈이 영 말을 안 듣네.'];
 if(u>7.69&&u<10.976)return ['나',hurt?'그렇게 둘이 해 질 때까지 앉아 있었다.':'산을 다 내려올 때까지, 여덟 번이었다.']
};

// Remember the approach to this actual den. Time, ammunition and both
// hunters' positions in the current day stay outside this memory.
export function oldTrail(c,v){
 let f;
 const focus=V(),face=V(),knot=V();
 const available=m=>m?.node?.id==='den'&&(!m.at||m.at===1)&&!m.asking&&!m.film;
 function open(m){
   if(!available(m)||f)return false;
   const sundown=Daylight.path(.88);sundown.skyDay=1;
   const toWest=PI*.5-skyState({sun:sundown}).sunYaw;
   const plan=groveLane(c.tale.mark(m.node,2),toWest,v.coverNear);
   if(!plan){m.lostPath=true;return true}
   const site=v.scene.getObjectByName(m.node.name);
   const hidden=v.scene.children.filter(o=>o.visible&&(o===site||o.userData.presentDay));
   for(const o of hidden)o.visible=false;
   const sew=m.at===1;
   const root=group(v.scene,sew?'여섯 땀 · 산에 오르던 아침':'여덟 번 · 함께 내려온 길');
   const stage=Object.create(c);
   stage.hero={...c.hero,x:plan.X(-4.72,.72)*8,y:plan.Z(-4.72,.72)*8,moving:false,running:false};
   stage.walkingMemory=true;
   stage.sun=Daylight.path(sew?.106:.767);stage.sun.skyDay=1;
   stage.weather={...c.weather,rain:0,snow:0,cover:.123,fog:.086,pulse:0,wind:.211,wet:.063};
   f={root,stage,plan,hidden,m,t:0,choose:Infinity,said:null,sounds:new Set()};
   if(sew)f.sew=greenCuff(f,v);
   else {
     f.walker=walkBeside(stage,v,root,plan);
     f.birds=westbound(root,stage,f.sounds)
   }
   m.buttons=[];m.hot=-1;MarshAudio.play('glovePick',-.13);return true
 }
 function close(keep){
   const {root,m,sounds,hidden}=f;
   if(keep&&f.said)m.laces=f.said;
   if(keep&&f.sew?.done)m.mendedCuff=true;
   m.hot=-1;m.buttons=[];
   for(const gain of sounds)gain.gain.setTargetAtTime(0,gain.context.currentTime,.028);
   for(const o of hidden)o.visible=true;
   v.scene.remove(root);v.uniforms.pressed.value.w=0;
   root.traverse(o=>{
     o.geometry?.dispose();
     if(o.isInstancedMesh){o.dispose();o.material.dispose()}
   });
   f=null
 }
 function key(m,k){
   if(!f)return k==='KeyF'&&open(m);
   if(f.m!==m)return false;
   if(f.sew){
     if(k==='Escape'||k==='Backspace'||f.sew.key(k))close(true);
     return true
   }
   const u=f.t-f.choose;
   if(['Escape','Backspace'].includes(k)){close(u>7.59);return true}
   const left=['KeyQ','ArrowLeft','Digit1'].includes(k);
   const right=['KeyE','Space','Enter','Digit2','ArrowRight'].includes(k);
   if(right&&u>7.59){close(true);return true}
   if(!f.said&&f.t>=decision&&(left||right)){
     f.choose=f.t;f.said=left?'hurt':'knot';m.buttons=[];m.hot=-1
   }
   return true
 }
 function press(m,over){
   if(!f)return over?.i===56&&open(m);
   if(f.m!==m)return false;
   const command={57:'Escape',58:'KeyQ',59:'KeyE'}[over?.i];
   if(command)key(m,command);
   return true
 }
 function tick(m,dt){
   if(!f||m!==f.m)return false;
   const prev=f.t,t=f.t+=dt,u=t-f.choose;
   const {plan:p,stage,choose:k}=f;
   const cross=at=>prev<at&&t>=at&&dt<.32;
   if(f.sew){
     if(f.sew.tick(cross))close(true);
     return true
   }
   function foot(x,z,s){
     const boot=bootAt(p.X(x,z),p.Z(x,z),p.bearing+PI/2,s,stage.weather.wet);
     MarshAudio.companion(boot.kind,boot.x,boot.z,1.735)
   }
   for(const [at,h,z] of [[.317,-4.26,.77],[.862,-3.7,.71],[1.659,-3.14,.83],[2.122,-2.87,.77],
     [3.192,-2.35,.93],[3.798,-1.789,.95],[4.384,-1.27,1.016]])if(cross(at))foot(h,z,at*PI*1.63);
   const sound=(voice,level,x=.312,z=.26)=>{
     const a=p.X(x,z),b=p.Z(x,z);
     MarshAudio.grove(voice,a,b,level,{x:a*8,y:b*8,ambient:true,session:f.sounds})
   };
   if(cross(.856))sound('bramble',.576,-3.7,.714);
   if(cross(2.679))sound('leafStep',.79,.166,-.23);
   if(cross(3.985))sound('sift',.97);
   if(cross(4.77))MarshAudio.play('glovePick',-.116);
   if(cross(k+1.487))sound('drawCord',.816);
   if(cross(k+3.281))MarshAudio.play('pinchStem',.156);
   if(cross(k+3.667))sound('drawCord',.56);
   if(cross(k+4.84)&&f.said==='knot')MarshAudio.play('friendLaugh',-.13);
   if(cross(k+6.146))sound('leafStep',.41);
   if(f.said==='knot')for(const [i,when]of [8.357,9.073,9.963,10.509].entries()){
     if(cross(k+when))foot(-1.153+i*.539,1.058,i*PI)
   }
   if(u>=end)close(true);
   return true
 }
 function frame(refresh){
   const {t,plan:p,choose,walker,stage,said}=f,u=t-choose,{eye}=v;
   const dt=clamp(t-(f.last??0),0,.28);f.last=t;
   if(f.sew){
     f.sew.frame(dt);
     paint(refresh);return
   }
   const follow=said==='knot'?clamp((u-8.086)/3.438):0;
   const sun=said==='hurt'?smooth(6.621,10.525,u):0;
   const stay=said==='hurt';
   const near=smooth(2.39,5.361,t),walk=smooth(0,2.521,t);
   const close=smooth(3.586,5.363,t)*smooth(5.168,3.631,u);
   const crouch=smooth(4.069,5.79,t)*(stay?1:smooth(7.538,5.89,u));
   const short=smooth(.773,1.235,t)*smooth(2.098,1.437,t);
   const breathing=sin(t*2.397);
   const go=smooth(6.21,7.731,u);
   const sx=-4.71+walk*1.83+near*1.497+.195*close+follow*2.091-.294*sun;
   const sz=.716+.572*near-.105*close-.29*follow+.309*sun;
   const level=p.floor(sx,sz);
   f.ground=damp(f.ground??level,level,12.7,dt);
   const bob=.024*sin(10.663*t)*(1-near)+.018*sin(PI*8*follow);
   eye.position.set(p.X(sx,sz),f.ground+1.604-.944*crouch-.064*short+.003*breathing+bob,p.Z(sx,sz));
   const person=walker.move(t,u,said);
   const faceObject=person.h.getObjectByName('Eyes');
   faceObject.getWorldPosition(face);
   person.cord.laces.getWorldPosition(knot);
   const down=.382-.206*smooth(1.391,2.092,t);
   focus.set(p.X(person.x,person.z),person.fy+1.27,p.Z(person.x,person.z));
   focus.lerp(face,.41+.451*near);focus.y-=down+.078*go;
   const look=close;
   focus.lerp(knot,look*.897);
   if(stay){
     stage.sun=Daylight.path(.767+.138*sun);stage.sun.skyDay=1;
     face.set(p.X(2.038,1.94),person.fy+1.472,p.Z(2.038,1.94));
     focus.lerp(face,sun*.449)
   }
   eye.lookAt(focus);
   eye.rotateZ(.0041*sin(t*1.723)-.026*short+.0048*cos(t*5.89)*(1-near));
   eye.fov=52.64+5.819*near-34.424*look+3.774*sun;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   if(stay)f.birds(u);
   paint(refresh)
 }
 function paint(refresh){
   const {stage,plan:p,t}=f;
   const sky=skyState(stage),mode=sky.night>.56?2:sky.amber>.35?1:0;
   if(v.mode!==mode)v.light(mode);
   const w=stage.weather;
   w.fall=3.14+t;w.drift=4.17+7.483*t;w.cloud=3.84+.384*t;
   v.uniforms.pressed.value.set(p.X(.192,.12),p.floor(.192,.12)-.018,p.Z(.192,.12),3.424);
   v.paint(t+31.07,refresh,w,stage)
 }
 function draw(g,m,{cut,word,rect}){
   if(!f||m!==f.m)return false;
   const {t,choose,said}=f,u=t-choose;
   m.buttons=[];
   function button(i,x,y,w,key,text){
     cut(x-2,y-1,w+4,48,'#1f1511ee',5);
     cut(x,y,w,44,m.hot===i?'#664327':'#20180eee',4);
     rect(x+6,y,w-12,1,'#c49052');
     word((c.pointer.touch?'':key+'   ')+text,x+w/2,y+22,16,'#ffe0a4','center',0);
     m.buttons.push({x,y,w,h:44,i})
   }
   g.save();
   const a=smooth(.039,.487,t)*(f.sew?f.sew.fade:smooth(end,end-.51,u));
   if(a<1){g.globalAlpha=1-a;rect(0,0,960,540,'#24180e');g.globalAlpha=a}
   if(t<2.844){
     cut(31,21,265,41,'#201912ec',4);word(f.sew?'그날 아침, 산에 오를 때':'도윤과 산을 내려오던 날',163,42,17,'#ffdc95','center',0,'journal')
   }
   button(57,774,22,152,'Esc','돌아가기');
   if(f.sew)f.sew.prompt(button);
   else if(t>=decision&&!said){
     button(58,142,449,312,'Q','사실은 좀 아파.');
     button(59,505,449,312,'E','하나도 안 풀렸잖아.')
   }
   const pair=f.sew?f.sew.line():lineAt(f,t,u);
   if(pair){
     const [who,line]=pair;
     g.font=MenuArt.font(18,'journal');
     const w=Math.ceil(g.measureText(line).width)+114,x=480-w/2;
     cut(x,444,w,48,'#1b1112e6',4);
     rect(x+3,448,2,40,'#c18948');
     word(who,x+20,468,16,who==='나'?'#b4e0b6':'#ffcd84','left',0);
     word(line,x+72,468,18,'#fff3d4','left',0,'journal')
   }
   if(u>7.59)button(59,776,453,152,'E','조사 계속');
   g.restore();return true
 }
 const api={frame,draw,tick,key,press,available,
   prepare(){if(f&&f.m!==c.tale.modal)close(false);return !!f},
   get listener(){return f?.stage}};
 if(__DEBUG__)api.inspect=()=>f;
 return api
}
