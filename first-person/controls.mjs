import {max,hypot} from './land.mjs';
import {sliders} from './pause-book.mjs';
import {musicPercent} from './field-music.mjs';
import {waiting} from './camp-view.mjs';

export function controls(field,v,game){
 const {c,core}=game,panels=document.querySelector('#panels');
 const audio=window.MarshAudio,keys=new Set(),heldWalk=new Set();
 const ui={mode:'ready',playing:false,touch:matchMedia('(pointer:coarse)').matches,mute:false,sliderFocus:null,hide:false,simple:false,guide:0,
  dirty:true,hover:null,buttons:[],shift:false,move:{x:0,z:0},stick:null,look:null,confirm:false};
 const preference='fp.view.v1';
 let saved;
 try{saved=JSON.parse(localStorage.getItem(preference))}catch{}
 // Older releases stored the index of one of five sensitivity presets.
 const oldSens=Number.isInteger(saved?.sens)?[54,76,100,133,170][saved.sens]:undefined;
 const percent=saved?.sensPercent;
 ui.sens=Number.isInteger(percent)&&percent>=sliders.sens.min&&percent<=sliders.sens.max?percent:oldSens??100;
 ui.music=musicPercent(saved);
 if(Number.isInteger(saved?.quality)&&saved.quality>=0&&saved.quality<=2)v.qualityMode(saved.quality);
 ui.simple=saved?.simple===true;
 function keep(){
   try{localStorage.setItem(preference,JSON.stringify({sensPercent:ui.sens,quality:v.quality,simple:ui.simple,musicPercent:ui.music}))}catch{}
 }
 const ranges={};
 for(const [name,{input,x,y,w,h,min,max,label}] of Object.entries(sliders)){
   const control=document.getElementById(input);
   control.min=min;control.max=max;
   Object.assign(control.style,{left:100*x/960+'%',top:100*y/540+'%',width:100*w/960+'%',height:100*h/540+'%'});
   function update(value){
     control.value=value;ui[name]=control.valueAsNumber;
     control.setAttribute('aria-valuetext',label(ui[name])+' '+ui[name]+'%');
     ui.dirty=true
   }
   update(ui[name]);
   control.addEventListener('input',()=>update(control.valueAsNumber));
   control.addEventListener('change',keep);
   control.addEventListener('focus',()=>{ui.sliderFocus=name;ui.dirty=true});
   control.addEventListener('blur',()=>{ui.sliderFocus=null;ui.dirty=true});
   ranges[name]={control,update}
 }
 function blurSlider(){
   if(ui.sliderFocus)ranges[ui.sliderFocus].control.blur()
 }
 function syncSliders(){
   const hidden=ui.mode!=='menu'||ui.confirm;
   if(hidden)blurSlider();
   for(const {control} of Object.values(ranges))control.hidden=hidden
 }
 game.photos.bind(ui);
 ui.onDeparture=()=>start();
 ui.firstNight=()=>{
   if(!c.resuming||!c.tale.films.includes('prologue'))return;
   core.start();audio.unlock();c.tale.preview('prologue');sync()
 };
 const active=()=>ui.mode==='play',locked=()=>document.pointerLockElement===field;
 // Capture on the start gesture, before the opening film can outlast
 // browser activation. All interactive panels need their ordinary cursor.
 const opening=()=>ui.mode==='panel'&&c.tale.modal?.film==='prologue'&&!c.tale.modal.replay;
 const radial=()=>ui.mode==='panel'&&c.meals.wheel;
 const wantsMouse=()=>!ui.touch&&(active()||opening()||radial()?.relative);
 let lastPointer;
 let pending=false,captured=false,leave=-1000,resumingWithEscape=false;
 function setMode(mode){
  ui.mode=mode;ui.playing=active();ui.kit=false;ui.dirty=true;ui.confirm=false;ui.hover=null;
  syncSliders();
  keys.clear();ui.shift=false;ui.move.x=ui.move.z=0;ui.look=ui.stick=null;
  // Keep physical movement keys across the pack and quick wheel. No
  // movement leaks through the panel or survives a change of focus.
  if(mode==='play'&&c.meals.consuming)for(const k of heldWalk)keys.add(k);
  if(mode==='menu'||mode==='ready')heldWalk.clear();
  // Alt is momentary. Keep the ordinary view lock and start a fresh,
  // centred gesture instead of restoring the pre-lock desktop cursor.
  const w=radial();
  if(w&&w.hold&&!ui.touch){
   w.relative=locked();
   if(!w.relative)w.start=lastPointer
  }
  field.style.cursor=active()||w?.relative?'none':'default';
  if(wantsMouse()){
   field.focus({preventScroll:true});
   lock()
  }else releaseMouse()
 }
 function pause(){if(active()){core.pause(true);setMode('menu')}}
 function releaseMouse(){
  captured=false;
  // A new panel can open after the browser grants capture but before it
  // delivers pointerlockchange. Don't leave the next request blocked.
  if(locked()){pending=false;document.exitPointerLock()}
 }
 function lock(){
  if(resumingWithEscape||!wantsMouse()||pending||locked()||!field.requestPointerLock||document.hidden)return;
  pending=true;
  try{
   field.requestPointerLock()?.then(()=>{pending=false},fallback)
  }catch{fallback()}
 }
 function fallback(){pending=false}
 function start(reset=false){
  if(reset){core.restart();game.reset()}
  else if(c.awaitDeparture)core.start();
  else if(c.paused)core.pause(false);
  sync();audio.unlock()
 }
 function modal(){
  return !!(c.tale.modal||c.book.opened||c.atlas.opened||c.journey.panel||
    c.journey.rest&&!c.journey.rest.pitch&&!c.journey.rest.build&&!waiting(c.journey.rest)||
    c.meals.modal||c.shop||c.peril.revive||c.tutorial?.result||!['play','ready'].includes(c.mode))
 }
 function sync(){
  ui.mute=c.muted;
  if(c.awaitDeparture)return;
  const wanted=game.photos.opened?'album':c.market?'market':modal()?'panel':c.paused?'menu':'play';
  if(ui.mode!==wanted){
   panels.hidden=wanted!=='panel';
   if(wanted==='panel'){core.ui.sync();game.lower()}
   setMode(wanted)
  }
 }
 function command(k){
  if(k==='menu'||k==='Escape'||k==='KeyP'){
    if(!c.outdoors?.fire.cancel())pause();
    return
  }
  if(k==='KeyH'){ui.hide=!ui.hide;return}
  if(k==='KeyK'&&c.tutorial){core.leaveLesson();sync();return}
  game.act(k==='map'?'KeyM':k);sync()
 }
 function menuAction(name){
   if(!name)return;
   ui.dirty=true;game.sound('click');
   const confirmed=ui.confirm;ui.confirm=false;
   switch(name){
    case 'resume':start();break;
    case 'practice':
     if(c.tutorial)core.leaveLesson();else{core.startLesson();game.reset()}
     sync();break;
    case 'reset':
     if(confirmed)start(true);else ui.confirm=true;break;
    case 'quality':v.qualityMode((v.quality+1)%3);break;
    case 'sound':core.toggleSound();break;
    case 'musicDown':case 'musicUp':case 'sensDown':case 'sensUp':{
     const id=name.startsWith('sens')?'sens':'music';
     ranges[id].control.focus({preventScroll:true});
     ranges[id].update(ui[id]+(name.endsWith('Up')?5:-5));keep();break
    }
    case 'hide':
     if(ui.hide){ui.hide=false;ui.simple=false}
     else if(ui.simple)ui.hide=true;
     else ui.simple=true;
     break;
    case 'guide0':case 'guide1':case 'guide2':ui.guide=+name.slice(-1);break;
    case 'size':
     if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});
     else document.documentElement.requestFullscreen?.()?.catch(()=>{});break;
    default:
     if(name.startsWith('Key')){core.pause(false);command(name)}
   }
   syncSliders();
   if(name==='quality'||name==='hide')keep()
 }
 document.addEventListener('pointerlockchange',()=>{
   if(locked()){
    pending=false;
    if(!wantsMouse()){releaseMouse();return}
    captured=true;leave=-1000;
   }else if(captured){
    captured=false;
    if(radial()?.relative){
      leave=performance.now();
      // Escape can release a lock before the key event reaches the page.
      resumingWithEscape=true;c.meals.act('close');sync();resumingWithEscape=false;
      return
    }
    if(active()&&!resumingWithEscape){
      leave=performance.now();
      if(c.lens?.photo)game.lower();else if(!c.outdoors?.fire.cancel())pause()
    }
   }
 });
 document.addEventListener('pointerlockerror',fallback);
 document.addEventListener('fullscreenchange',()=>{ui.dirty=true});
 function loseFocus(){
   heldWalk.clear();
   if(radial()){resumingWithEscape=true;c.meals.act('close');sync()}
   resumingWithEscape=false;pause()
 }
 window.addEventListener('blur',loseFocus);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
 window.addEventListener('keydown',ev=>{
   const k=ev.code;
   if(ev.metaKey||ev.ctrlKey||ev.altKey&&!k.startsWith('Alt')&&!(radial()&&k==='Escape'))return;
   if(active()&&k.startsWith('Alt')&&!ev.repeat)c.pointer.touch=ui.touch=false;
   if(ui.kit&&!ev.repeat){
     ui.kit=false;ui.buttons=[];ui.dirty=true;
     if(k==='Escape'||k==='KeyP'){ev.preventDefault();return}
   }
   if((active()||c.meals.modal)&&/^Key[WASD]$/.test(k))heldWalk.add(k);
   // The browser can release a newly acquired lock with the same Escape
   // that dismissed a panel. Wait for that physical key to come back up.
   if(k==='Escape'&&!ev.repeat&&(game.c.outdoors?.fire.choosing||['panel','menu','market','album'].includes(ui.mode)))resumingWithEscape=true;
   if(ui.mode==='menu'){
     if(ui.confirm){
       ev.preventDefault();
       if(!ev.repeat&&(k==='Escape'||k==='Enter'))menuAction('cancel');
       return
     }
     if(ui.sliderFocus&&/^(Arrow\w+|Home|End|PageUp|PageDown)$/.test(k))return;
     if(/^(ArrowLeft|ArrowRight|Digit[1-3])$/.test(k)){
       ev.preventDefault();
       blurSlider();
       if(!ev.repeat)menuAction('guide'+(k.startsWith('Digit')?+k.slice(-1)-1:(ui.guide+(k==='ArrowRight'?1:2))%3));
       return
     }
   }
   if(ui.mode==='album'){
    ev.preventDefault();
    if(!ev.repeat){game.photos.action(k);sync()}
    return
   }
   if(k==='Tab'&&active()&&!c.tutorial){
    ev.preventDefault();if(!ev.repeat)command(k);return
   }
   if(ui.mode==='market'){
    ev.preventDefault();
    if(!ev.repeat){game.stall.key(k);ui.dirty=true;sync()}
    return
   }
   if(ui.mode==='panel'){
    if(c.trailMemory?.owns(k))return;
    const film=c.tale.modal;
    if(film?.camera||film?.film==='prologue'&&film.prompt===1&&k==='KeyK'){
       ev.preventDefault();
       if(!ev.repeat||/^(Arrow|Key[WASD]|Equal|Minus)/.test(k))c.portrait.key(film,k);
       sync();return
    }
    core.onKey(ev);sync();
    return
   }
   if(!/^(Key[A-Z]|Arrow\w+|Escape|Space|Enter|Alt\w+|Shift\w+)$/.test(k))return;
   ev.preventDefault();
   if(ev.repeat)return;
   if(ui.mode==='ready'){
    if(ui.eveningAction?.(k))return;
    if(k==='KeyV'){core.toggleSound();ui.dirty=true}
    if(k==='Enter'||k==='Space'||k==='KeyW')start();
    return
   }
   if((k==='Escape'||k==='KeyP')&&performance.now()-leave<220)return;
   if(k==='Escape'&&active()&&c.lens?.photo){game.lower();return}
   if(!active()){
    if(['Escape','KeyP','Enter'].includes(k))start();
    return
   }
   keys.add(k);
   if(!locked()&&/^(Key[WASD]|Arrow)/.test(k))lock();
   if(!['KeyW','KeyA','KeyS','KeyD'].includes(k)&&!k.startsWith('Arrow')&&!k.startsWith('Shift'))command(k)
 });
 window.addEventListener('keyup',ev=>{
   keys.delete(ev.code);heldWalk.delete(ev.code);sync();
   if(ev.code==='Escape'&&resumingWithEscape){
     resumingWithEscape=false;
     lock()
   }
 });
 function at(ev){
  const r=field.getBoundingClientRect();
  return {x:(ev.clientX-r.left)*960/r.width,y:(ev.clientY-r.top)*540/r.height,id:ev.pointerId}
 }
 function find(point){
   const hit=ui.buttons.find(({x,y,w,h})=>point.x>=x&&point.x<x+w&&point.y>=y&&point.y<y+h);
   return hit?.id
 }
 function touchDown(ev){
   const a=at(ev),id=find(a);
   if(game.s.skin){game.act('KeyE');return}
   if(id==='kit'||ui.kit){
     ui.kit=!ui.kit;ui.buttons=[];ui.look=null;ui.dirty=true;
     game.sound('rustle');
     if(!id||id==='kit')return
   }
   if(id){
     if(id==='shift'){
      ui.shift=!ui.shift;
      if(ui.shift&&!game.s.aiming&&!c.meals.consuming){if(c.tracking)core.key('KeyQ');game.s.crouch=false}
     }
     else {if(id==='aim'||id==='KeyC'||id==='KeyQ'||id==='KeyZ')ui.shift=false;command(id)}
     return
   }
   field.setPointerCapture(ev.pointerId);
   if(a.x<388&&!ui.stick)ui.stick=a;
   else if(!ui.look)ui.look=a
 }
 field.addEventListener('contextmenu',ev=>ev.preventDefault());
 field.addEventListener('pointerleave',()=>{
   if(ui.mode==='ready'&&ui.hover){ui.hover=null;ui.dirty=true}
 });
 // A mouse detent is one step. High-resolution pads also report horizontal
 // passes and a long trail of fractional wheel deltas after a gesture.
 let wheelLens=null,scroll=0,lastWheel=-Infinity,stepped=false;
 field.addEventListener('wheel',ev=>{
   if(!active()||!c.lens)return;
   ev.preventDefault();
   if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
   const mode=ev.deltaMode,dy=ev.deltaY;
   if(!dy||Math.abs(dy)<=Math.abs(ev.deltaX))return;
   const pixels=dy*(mode===1?40:mode===2?540:1);
   if(Math.abs(pixels)<2)return;
   const t=ev.timeStamp;
   if(wheelLens!==c.lens||t-lastWheel>160||scroll*pixels<0){
     wheelLens=c.lens;scroll=0;stepped=false
   }
   lastWheel=t;
   if(Math.abs(pixels)<40){
     if(stepped)return;
     scroll+=pixels;
     if(Math.abs(scroll)<40)return
   }
   stepped=true;scroll=0;
   game.act(pixels<0?'closer':'wider')
 },{passive:false});
 field.addEventListener('pointerdown',ev=>{
   if(panels.contains(ev.target)){
    sync();
    return
   }
   ui.touch=ev.pointerType==='touch'||ev.pointerType==='pen';
   c.pointer.touch=ui.touch;
   if(ev.target.classList.contains('pause-slider'))return;
   ev.preventDefault();
   blurSlider();
   if(radial()?.relative){
    if(ev.button===0||ev.button===2){c.meals.act(ev.button===0?'choose':'close');sync()}
    return
   }
   if(opening()&&locked()){
    if(ev.button===0){core.key('KeyE');sync()}
    return
   }
   if(ui.mode==='ready'){
     // Only light the actual button on hover. A tap on the landscape
     // still starts the game as before.
     const id=find(at(ev));
     if(ui.eveningAction?.(id))return;
     if(id==='titleSound'){core.toggleSound();ui.dirty=true}
     else start();
     return
   }
   if(ui.mode==='album'){
    if(ev.button===0){game.photos.action(find(at(ev)));sync()}
    return
   }
   if(ui.mode==='market'){
    if(ev.button===0){game.stall.click(at(ev));ui.dirty=true;sync()}
    return
   }
   if(!active()){menuAction(find(at(ev)));return}
   if(ui.touch){touchDown(ev);return}
   if(!locked())lock();
   if(ev.button===2){game.act('aim');return}
   if(ev.button!==0)return;
   if(game.s.skin||c.outdoors?.fire.choosing){game.act('KeyE');return}
   if(game.s.aiming)game.act('fire')
 });
 function mouse(x,y){
   const scale=.00213*(ui.sens/100);
   game.look(x*scale,y*scale)
 }
 document.addEventListener('mousemove',ev=>{
   const w=radial();
   if(w?.relative){
     if(!locked()||Math.abs(ev.movementX)>=1600||Math.abs(ev.movementY)>=1200)return;
     const k=960/field.getBoundingClientRect().width;
     c.meals.point(w.x+w.dx+ev.movementX*k,w.y+w.dy+ev.movementY*k);
     return
   }
   if(!locked()&&!ui.touch)lastPointer=at(ev);
   // Relative motion also works without a held button while lock is pending
   // or unavailable in an embedded browser.
   if(active()&&!ui.touch&&Math.abs(ev.movementX)<1600&&Math.abs(ev.movementY)<1200)mouse(ev.movementX,ev.movementY)
 });
 field.addEventListener('pointermove',ev=>{
   // A second mouse button changes the pointer's button mask without a
   // second pointerdown. Only fire on the left button's down transition.
   if(active()&&ev.pointerType==='mouse'&&ev.button===0&&(ev.buttons&3)===3&&game.s.aiming)game.act('fire');
   if(locked()||ui.mode==='panel')return;
   const a=at(ev);
   if(ui.mode==='market'){
    const hot=game.stall.hover(a);
    field.style.cursor=hot?'pointer':'default';ui.dirty=true;return
   }
   if(!active()){
    const hover=find(a);if(hover!==ui.hover){ui.hover=hover;ui.dirty=true}
    field.style.cursor=hover?'pointer':'default';return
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
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,release);
 function input(dt){
   const down=k=>keys.has(k)?1:0;
   if(active()){
     const turn=dt*1.63*(ui.sens/100);
     game.look((down('ArrowRight')-down('ArrowLeft'))*turn,(down('ArrowDown')-down('ArrowUp'))*turn*.73)
   }
   return {x:down('KeyD')-down('KeyA')+ui.move.x,z:down('KeyW')-down('KeyS')+ui.move.z,
    shift:ui.shift||keys.has('ShiftLeft')||keys.has('ShiftRight')}
 }
 return {ui,input,setMode,start,sync}
}
