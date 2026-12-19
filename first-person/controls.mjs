import {max,hypot} from './land.mjs';
import {speed} from './book.mjs';

export function controls(field,v,game){
 const {c,core}=game,panels=document.querySelector('#panels');
 const audio=window.MarshAudio,keys=new Set();
 const ui={mode:'ready',playing:false,touch:matchMedia('(pointer:coarse)').matches,mute:false,sens:2,hide:false,
  dirty:true,hover:null,buttons:[],shift:false,move:{x:0,z:0},stick:null,look:null,confirm:false};
 const active=()=>ui.mode==='play',locked=()=>document.pointerLockElement===field;
 let requested=false,drag=null,leave=-1000;
 function setMode(mode){
  ui.mode=mode;ui.playing=active();ui.dirty=true;ui.confirm=false;ui.hover=null;
  keys.clear();ui.shift=false;ui.move.x=ui.move.z=0;ui.look=ui.stick=drag=null;
  if(!active()&&locked())document.exitPointerLock();
  if(!active())requested=false;
  field.style.cursor=!active()?'default':locked()?'none':'grab'
 }
 function pause(){if(active()){core.pause(true);setMode('menu')}}
 function lock(){
  if(ui.touch||locked())return;
  requested=true;
  try{
   if(!field.requestPointerLock)return fallback();
   field.requestPointerLock()?.catch(fallback)
  }catch{fallback()}
 }
 function fallback(){
  requested=false;ui.unavailable=true;
  if(active()&&!ui.touch)game.notice('마우스를 끌거나 방향키로 시점을 돌리세요.',3.6)
 }
 function start(reset=false){
  if(reset){game.reset();core.restart()}
  else if(c.awaitDeparture)core.start();
  else if(c.paused)core.pause(false);
  sync();
  field.focus({preventScroll:true});audio.unlock();
  if(!modal()){setMode('play');lock()}
 }
 function modal(){
  return !!(c.tale.modal||c.book.opened||c.atlas.opened||c.journey.panel||c.journey.rest||c.meals.modal||c.shop||c.peril.revive||c.tutorial?.result||!['play','ready'].includes(c.mode))
 }
 function sync(){
  ui.mute=c.muted;
  if(c.awaitDeparture)return;
  const wanted=modal()?'panel':c.paused?'menu':'play';
  if(ui.mode!==wanted){
   panels.hidden=wanted!=='panel';
   if(wanted==='panel'){core.ui.sync();game.lower()}
   setMode(wanted)
  }
 }
 function command(k){
  if(k==='menu'||k==='Escape'||k==='KeyP'){pause();return}
  if(k==='KeyH'){ui.hide=!ui.hide;return}
  if(k==='KeyK'&&c.tutorial){core.leaveLesson();game.reset();sync();return}
  game.act(k==='map'?'KeyM':k);sync()
 }
 function menuAction(name){
   if(!name)return;
   ui.dirty=true;game.sound('click');
   const confirmed=ui.confirm;ui.confirm=false;
   switch(name){
    case 'resume':start();break;
    case 'practice':
     if(c.tutorial)core.leaveLesson();else core.startLesson();
     game.reset();sync();lock();break;
    case 'reset':
     if(confirmed)start(true);else ui.confirm=true;break;
    case 'quality':v.qualityMode((v.quality+1)%3);break;
    case 'sens':ui.sens=(ui.sens+1)%speed.length;break;
    case 'sound':core.toggleSound();break;
    case 'hide':ui.hide=!ui.hide;break;
    case 'size':
     if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});
     else document.documentElement.requestFullscreen?.()?.catch(()=>{});break;
    default:
     if(name.startsWith('Key')){core.pause(false);command(name)}
   }
 }
 document.addEventListener('pointerlockchange',()=>{
   if(locked()){
    ui.unavailable=false;
    if(!requested||!active()){document.exitPointerLock();return}
    field.style.cursor='none';drag=null;
   }else if(requested&&active()){
    leave=performance.now();pause()
   }
 });
 document.addEventListener('pointerlockerror',fallback);
 document.addEventListener('fullscreenchange',()=>{ui.dirty=true});
 window.addEventListener('blur',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('keydown',ev=>{
   const k=ev.code;
   if(ev.metaKey||ev.ctrlKey||ev.altKey&&!k.startsWith('Alt'))return;
   if(ui.mode==='panel'){
    core.onKey(ev);sync();
    if(active())lock();
    return
   }
   if(!/^(Key[A-Z]|Arrow\w+|Escape|Space|Enter|Alt\w+|Shift\w+)$/.test(k))return;
   ev.preventDefault();
   if(ev.repeat)return;
   if(ui.mode==='ready'){
    if(k==='Enter'||k==='Space'||k==='KeyW')start();
    return
   }
   if((k==='Escape'||k==='KeyP')&&performance.now()-leave<220)return;
   if(!active()){
    if(['Escape','KeyP','Enter'].includes(k))start();
    return
   }
   keys.add(k);
   if(!['KeyW','KeyA','KeyS','KeyD'].includes(k)&&!k.startsWith('Arrow')&&!k.startsWith('Shift'))command(k)
 });
 window.addEventListener('keyup',ev=>{keys.delete(ev.code);sync()});
 function at(ev){
  const r=field.getBoundingClientRect();
  return {x:(ev.clientX-r.left)*960/r.width,y:(ev.clientY-r.top)*540/r.height,id:ev.pointerId}
 }
 function find(point){
   if(ui.mode==='ready')return 'start';
   return ui.buttons.find(({x,y,w,h})=>point.x>=x&&point.x<x+w&&point.y>=y&&point.y<y+h)?.id
 }
 function touchDown(ev){
   const a=at(ev),id=find(a);
   if(game.s.skin){game.act('KeyE');return}
   if(id){
     if(id==='shift'){
      ui.shift=!ui.shift;
      if(ui.shift&&!game.s.aiming){if(c.tracking)core.key('KeyQ');game.s.crouch=false}
     }
     else {if(id==='aim'||id==='KeyC'||id==='KeyQ')ui.shift=false;command(id)}
     return
   }
   field.setPointerCapture(ev.pointerId);
   if(a.x<388&&!ui.stick)ui.stick=a;
   else if(!ui.look)ui.look=a
 }
 field.addEventListener('contextmenu',ev=>ev.preventDefault());
 field.addEventListener('wheel',ev=>{
  if(!active()||!game.s.aiming)return;
  ev.preventDefault();game.act(ev.deltaY<0?'closer':'wider')
 },{passive:false});
 field.addEventListener('pointerdown',ev=>{
   if(panels.contains(ev.target)){
    sync();
    if(active())lock();
    return
   }
   ev.preventDefault();
   ui.touch=ev.pointerType==='touch'||ev.pointerType==='pen';
   c.pointer.touch=ui.touch;
   if(ui.mode==='ready'){start();return}
   if(!active()){menuAction(find(at(ev)));return}
   if(ui.touch){touchDown(ev);return}
   if(!locked()&&!requested&&field.requestPointerLock&&!ui.unavailable)lock()
   if(ev.button===2){game.act('aim');return}
   if(ev.button!==0)return;
   if(game.s.skin){game.act('KeyE');return}
   if(locked())game.act('fire');
   else{
     field.setPointerCapture(ev.pointerId);
     drag={...at(ev),length:0};field.style.cursor='grabbing'
   }
 });
 function mouse(x,y){game.look(x*.00213*speed[ui.sens],y*.00213*speed[ui.sens])}
 document.addEventListener('mousemove',ev=>{
   if(active()&&locked()&&!ui.touch&&Math.abs(ev.movementX)<1600&&Math.abs(ev.movementY)<1200)mouse(ev.movementX,ev.movementY)
 });
 field.addEventListener('pointermove',ev=>{
   if(locked()||ui.mode==='panel')return;
   const a=at(ev);
   if(!active()){
    const hover=find(a);if(hover!==ui.hover){ui.hover=hover;ui.dirty=true}
    field.style.cursor=hover?'pointer':'default';return
   }
   if(drag?.id===a.id){
    const dx=a.x-drag.x,dy=a.y-drag.y;
    mouse(dx*1.7,dy*1.7);drag={...a,length:drag.length+hypot(dx,dy)}
   }
   if(ui.look?.id===a.id){
    mouse((a.x-ui.look.x)*1.92,(a.y-ui.look.y)*1.92);ui.look=a
   }
   if(ui.stick?.id===a.id){
    const dx=a.x-ui.stick.x,dz=ui.stick.y-a.y,dist=max(46,hypot(dx,dz));
    ui.move.x=dx/dist;ui.move.z=dz/dist
   }
 });
 const release=ev=>{
  if(ui.stick?.id===ev.pointerId){ui.stick=null;ui.move.x=ui.move.z=0}
  if(ui.look?.id===ev.pointerId)ui.look=null;
  if(drag?.id===ev.pointerId){
    if(drag.length<4&&ev.type==='pointerup')game.act('fire');
    drag=null;field.style.cursor='grab'
  }
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,release);
 function input(dt){
   const down=k=>keys.has(k)?1:0;
   if(active()){
     const turn=dt*1.63*speed[ui.sens];
     game.look((down('ArrowRight')-down('ArrowLeft'))*turn,(down('ArrowDown')-down('ArrowUp'))*turn*.73)
   }
   return {x:down('KeyD')-down('KeyA')+ui.move.x,z:down('KeyW')-down('KeyS')+ui.move.z,
    shift:ui.shift||keys.has('ShiftLeft')||keys.has('ShiftRight')}
 }
 return {ui,input,setMode,start,sync}
}
