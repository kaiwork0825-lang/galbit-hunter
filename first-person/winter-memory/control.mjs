import {winterWalk} from './winter-walk.mjs';
import {drawWinter} from './winter-dialogue.mjs';
import {windPath} from './wind-path.mjs';
import {clamp} from '../land.mjs';

const available=m=>m?.node?.id==='drift'&&!m.at&&!m.asking;
export function walkingMemory(c,view){
 let scene,memory,pad,drag,events,dx=0,dy=0,down=new Set();
 const keys=['KeyA','KeyS','KeyD','KeyW','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const acts=['Escape','Enter','Space','KeyE','KeyF','KeyR','KeyQ'];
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
   if(scene.heel.key(code))return;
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
         if(hover||scene.a.age<.22)return;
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
   scene=winterWalk(c,view,m);
   if(!scene){m.coldTrail=true;return true}
   memory=m;memory.buttons=[];memory.hot=-1;
   listen();MarshAudio.play('glovePick',-.143);return true
 }
 function recall(){
   if(scene||!c.collection?.active||c.collection.item!=='황동 열쇠'||!c.tale.q.read.includes('drift'))return;
   const node=Storyline.chapters[5].steps.find(n=>n.id==='drift');
   const page={node,at:0,time:0,buttons:[],fromBook:true};
   enter(page);
   return !!scene
 }
 function key(m,code){
   if(scene&&m===memory){if(acts.includes(code))act(code);return true}
   return code==='KeyF'&&enter(m)
 }
 function press(m,b){
   if(!scene)return b?.i===26&&enter(m);
   if(m!==memory)return false;
   const code={27:'Escape',28:'KeyE',29:'KeyF',30:'KeyR',31:'KeyQ',32:'KeyQ'}[b?.i];
   if(code)act(code);return true
 }
 function prepare(dt){
   if(scene&&memory.fromBook){
     if(!c.collection?.active||c.collection.item!=='황동 열쇠'||c.tale.modal)close();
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
   dx=dy=0;
   scene.tick(dt,k('KeyD')-k('KeyA')+(pad?.u||0),k('KeyW')-k('KeyS')+(pad?.w||0),turn,look);
   if(a.winterHand?a.age-a.take>6.937:a.age-a.finish>4.872)close(true);
   return true
 }
 function draw(g,m,d){
   if(!scene||m!==memory)return false;
   m.buttons=[];
   drawWinter(c,g,d,m,scene,pad);
   return true
 }
 const api={recall,get fromBook(){return !!memory?.fromBook},
   paintBook:(g,d)=>memory?.fromBook&&draw(g,memory,d),
   dismiss:()=>{if(memory?.fromBook)close()},
   owns:code=>!!scene&&(keys.includes(code)||acts.includes(code)),key,tick,press,draw,prepare,frame:(dt,refresh)=>scene?.frame(dt,refresh),get listener(){return scene?.stage}};
 if(__DEBUG__){api.inspect=()=>scene;api.windPath=windPath}
 return api
}
