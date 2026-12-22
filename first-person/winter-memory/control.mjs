import {cupPath,path as cupTrail} from '../first-night/cup-path.mjs';
import {drawCup} from '../first-night/cup-ink.mjs';
import {winterWalk} from './winter-walk.mjs';
import {drawWinter} from './winter-dialogue.mjs';
import {windPath} from './wind-path.mjs';
import {clamp,angle,abs,min} from '../land.mjs';

const available=m=>!m?.supper&&['pages','drift'].includes(m?.node?.id)&&!m.at&&!m.asking;
export function walkingMemory(c,view){
 let scene,memory,pad,drag,events,dx=0,dy=0,down=new Set();
 const keys=['KeyA','KeyS','KeyD','KeyW','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const acts=['KeyO','Escape','Enter','Space','KeyE','KeyF','KeyR','KeyQ'];
 const point=ev=>{
   const r=document.querySelector('#game').getBoundingClientRect();
   return {x:(ev.clientX-r.x)*960/r.width,y:(ev.clientY-r.y)*540/r.height}
 };
 function clear(){down.clear();drag=pad=null;dx=dy=0}
 function close(keep=false){
   if(!scene)return;
   memory.buttons=[];memory.hot=-1;
   clear();events.abort();events=null;
   scene.close(keep&&!memory.fromBook);
   if(memory.fromBook)c.pointer.inside=false;
   scene=memory=null
 }
 function act(code){
   const {a}=scene;
   if(!scene.winter)return cupInput(code);
   if(code==='KeyO'||scene.heel.key(code))return;
   if(code==='KeyQ'){
     if(a.perch&&!a.started&&a.age<10.621){
       a.peeking=!a.peeking;a.follow=false;a.manual=-1;
       MarshAudio.play('glovePick',-.136)
     }
     return
   }
   if(code==='KeyR'||code==='KeyF')a.peeking=false;
   if(code==='Escape')close(!!a.keep);
   else if(code==='KeyF'){a.follow=true;a.manual=-1}
   else if(code==='KeyR'){a.follow=false;a.manual=-1}
   else if(scene.cue())close(true)
 }
 function cupInput(code){
   const {a}=scene;
   if(code==='KeyO'&&a.meet!==Infinity)return;
   if(code==='KeyQ')return;
   if(code==='Escape'){
     close(isFinite(a.toast)&&a.age-a.toast>=.857);return
   }
   if(isFinite(a.toast)){
     if(a.age-a.toast>=1.47)close(true);
     return
   }
   if(code==='KeyR'&&a.meet===Infinity){
     a.x=scene.plan.x;a.z=scene.plan.z;a.face=.78;a.speed=0;clear();return
   }
   if(code==='KeyF'){
     if(a.meet===Infinity)a.face=.79;
     return
   }
   if(a.meet===Infinity)scene.call();
   else if(a.age-a.meet>5.23){a.toast=a.age;MarshAudio.play('glovePick',.14)}
 }
 function listen(){
   const ctl=events=new AbortController();
   const on=(k,fn)=>window.addEventListener(k,fn,{signal:ctl.signal,capture:true,passive:false});
   const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
   on('keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||e.code==='F2')return;
     if(keys.includes(e.code)){
       stop(e);down.add(e.code);return
     }
     if(acts.includes(e.code)){stop(e);if(!e.repeat)act(e.code)}
   });
   on('keyup',e=>{if(keys.includes(e.code)){stop(e);down.delete(e.code)}});
   on('blur',clear);
   on('pointerdown',e=>{
     const {x,y}=point(e);
     if(x<0||x>960||y<0||y>540)return;
     stop(e);
     if(e.button===2){act('Escape');return}
     const b=memory.buttons.find(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h);
     if(b){press(memory,b);return}
     if(e.pointerType==='touch'||e.pointerType==='pen'){
       if(x<427&&y>=119){
          pad={id:e.pointerId,x,y,u:0,w:0}
       }else drag={id:e.pointerId,x,y}
     }
   });
   on('pointermove',e=>{
      const {x,y}=point(e);
      if(pad?.id===e.pointerId){pad.u=clamp((x-pad.x)/46,-1,1);pad.w=clamp((pad.y-y)/46,-1,1);return}
      if(drag?.id===e.pointerId){
         dx+=(x-drag.x)*.0052;dy-=(y-drag.y)*.0049;
         drag.x=x;drag.y=y
      }else if(e.pointerType==='mouse'){
         const hover=memory.buttons.find(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h);
         memory.hot=hover?.i??-1;
         if(hover||!scene.winter&&scene.a.meet!==Infinity||scene.a.age<.22)return;
         const {movementX:u,movementY:w}=e;
         if(Math.abs(u)<275&&Math.abs(w)<210){dx+=u*.0037;dy-=w*.00281}
      }
   });
   for(const k of ['pointerup','pointercancel'])on(k,e=>{
     if(pad?.id===e.pointerId)pad=null;
     if(drag?.id===e.pointerId)drag=null
   });
   on('contextmenu',stop)
 }
 function enter(m){
   if(scene||!available(m))return false;
   const snow=m.node.id==='drift';
   scene=snow?winterWalk(c,view,m):cupPath(c,view,m);
   if(!scene){if(snow)m.coldTrail=true;else m.noCupTrail=true;return true}
   memory=m;memory.buttons=[];memory.hot=-1;
   listen();MarshAudio.play(snow?'glovePick':'tinLift',-.143);return true
 }
 function recall(){
   if(scene||!c.collection?.active)return;
   const item=c.collection.item;
   const id=item==='황동 열쇠'?'drift':item==='기름종이 수첩'||item==='찌그러진 양철잔'?'pages':null;
   if(!id||!c.tale.q.read.includes(id))return;
   const node=Storyline.chapters[id==='pages'?0:5].steps.find(n=>n.id===id);
   const page={node,at:0,time:0,buttons:[],fromBook:true,item};
   enter(page);
   return !!scene
 }
 function key(m,code){
   if(scene&&m===memory){if(acts.includes(code))act(code);return true}
   return code===(m.node?.id==='pages'?'KeyQ':'KeyF')&&enter(m)
 }
 function press(m,b){
   if(!scene)return b?.i===26&&enter(m);
   if(m!==memory)return false;
   const code={27:'Escape',28:'KeyE',29:'KeyF',30:'KeyR',31:'KeyQ',32:'KeyQ'}[b?.i];
   if(code)act(code);return true
 }
 function prepare(dt){
   if(scene&&memory.fromBook){
     if(!c.collection?.active||c.collection.item!==memory.item||c.tale.modal)close();
     else if(dt>0){
       const n=Math.max(1,Math.ceil(dt*60));
       for(let i=0;i<n&&scene;i++)tick(memory,dt/n)
     }
   }else if(scene&&c.tale.modal!==memory)close();
   return !!scene
 }
 function tick(m,dt){
   if(!scene||memory!==m)return false;
   const {a}=scene;
   const k=name=>down.has(name)?1:0;
   const tx=k('ArrowRight')-k('ArrowLeft'),ty=k('ArrowUp')-k('ArrowDown');
   let turn=dx+tx*dt*2.15,look=dy+ty*dt*1.37;
   if(!scene.winter){
     if(tx||ty||abs(dx)+abs(dy)>.018)a.face=0;
     if(a.face>0){
       a.face-=dt;
       turn=angle(scene.goal()-a.yaw)*min(1,dt*7.32);
       look=(-.117-a.pitch)*min(1,dt*7.32)
     }
   }
   dx=dy=0;
   scene.tick(dt,k('KeyD')-k('KeyA')+(pad?.u||0),k('KeyW')-k('KeyS')+(pad?.w||0),turn,look);
   if(!scene.winter?a.age-a.toast>5.49:a.winterHand?a.age-a.take>6.937:a.age-a.finish>4.872)close(true);
   return true
 }
 function draw(g,m,d){
   if(!scene||m!==memory)return false;
   m.buttons=[];
   if(scene.winter)drawWinter(c,g,d,m,scene,pad);
   else drawCup(c,g,d,m,scene,pad);
   return true
 }
 const api={recall,
   get coffee(){
     const first=c.tale.q.firstSignal;
     return first==='me'?'그날 내가 먼저 불었지. 밀린 커피값이야.':
       first==='him'?'그땐 네가 먼저 불었지. 오늘은 내가 살게.':null
   },
   get fromBook(){return !!memory?.fromBook},
   paintBook:(g,d)=>memory?.fromBook&&draw(g,memory,d),
   dismiss:()=>{if(memory?.fromBook)close()},
   owns:code=>!!scene&&(keys.includes(code)||acts.includes(code)),key,tick,press,draw,prepare,frame:(dt,refresh)=>scene?.frame(dt,refresh),get listener(){return scene?.stage}};
 if(__DEBUG__){api.inspect=()=>scene;api.windPath=windPath;api.cupTrail=cupTrail}
 return api
}
