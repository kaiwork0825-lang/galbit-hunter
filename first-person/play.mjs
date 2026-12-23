import {outdoors} from './trail-kit/kit.mjs';
import {station} from './silver-lake/timekeeper.mjs';
import {localTime} from './field-hud.mjs';
import {readyWeapon} from './silver-lake/still-water.mjs';
import {backtrack} from './solbaram/turn-back.mjs';
import {parting} from './last-cup/last-line.mjs';
import {bookSide} from './last-cup/empty-side.mjs';
import {letterBook} from './first-night/letters.mjs';
import {portrait} from './first-night/portrait.mjs';
import {paperMemory} from './sujin/notebook.mjs';
import {record} from './sujin/report.mjs';
import {lastCup} from './last-cup/return.mjs';
import {hisView} from './last-night/his-view.mjs';
import {walkingMemory} from './winter-memory/control.mjs';
import {extraStep} from './forest-step.mjs';
import {mentor} from './mentor.mjs';
import {chapterPath} from './chapter-path.mjs';
import {grovePaths} from './grove-paths.mjs';
import {fieldEye} from './field-eye.mjs';
import {recap} from './casebook.mjs';
import {waypost} from './waypost.mjs';
import {hearing} from './listen.mjs';
import {reports} from './reports.mjs';
import {collection} from './collection.mjs';
import {homecoming} from './afterword.mjs';
import {fireside} from './fireside.mjs';
import {snowLodge} from './snow-lodge.mjs';
import {drawStudy,keepStudy,studyStrip} from './watercolours.mjs';
import {observation} from './observation.mjs';
import {danger} from './safety.mjs';
import {investigation} from './field-notes.mjs';
import {survey} from './bearings.mjs';
import {frontPage} from './title-screen.mjs';
import {renderer} from './render.mjs';
import {marsh} from './marsh.mjs';
import {rifle} from './rifle.mjs';
import {outpost} from './outpost.mjs';
import {hunt} from './hunt.mjs';
import {pen} from './paint.mjs';
import {overlay} from './overlay.mjs';
import {marks} from './trail.mjs';
import {panels} from './book.mjs';
import {controls} from './controls.mjs';
import {breeze} from './breeze.mjs';
import {fieldMusic} from './field-music.mjs';
import {campView} from './camp-view.mjs';
import {skyAt,skyState} from './ephemeris.mjs';
import {grilling} from './grilling.mjs';
import * as ground from './land.mjs';

function run(){
 const core=window.expeditionView,c=core.scene;
 c.trader={name:'태수',x:ground.stallSite.x*8,y:ground.stallSite.z*8};
 const field=document.querySelector('#field'),canvas=document.querySelector('#world');
 const v=renderer(canvas),vista=campView(v);
 marsh(v);
 c.grovePaths=grovePaths();c.roaming?.placeResidents?.();
 const village=outpost(v,c),weapon=rifle(v),game=hunt(v,core),{s,update,act,look}=game,e=v.eye;
 Atlas.survey=survey(e);
 c.trailEar=hearing(c,s,game.animals,v);c.waypost=waypost(c);
 c.fieldEye=fieldEye(v,game);
 c.outdoors=outdoors(c,game,v);
 c.extraStep=extraStep(c,s);
 c.reports=reports(c);c.portrait=portrait(c,canvas);c.letters=letterBook(c);c.parting=parting(c);c.bookSide=bookSide(c);c.recap=recap;
 c.chapterPath=chapterPath(c);
 c.mentor=mentor(c,game);
 c.sujinTracing=record(c);c.sujinBook=paperMemory(c);c.sighting=()=>(c.frontier.days+1)+'일차   '+localTime(c);c.station=station(c);c.keepStudy=keepStudy;c.studyStrip=studyStrip;
 const examine=investigation(v,c),watch=observation(v,c),lodge=snowLodge(v,c,game.photos),memory=fireside(v,c);
 const farewell=homecoming(v,c,game);
 const archive=collection(v,c);
 const cliff=Object.create(c);
 cliff.hero={...c.hero,moving:false,running:false};
 function listen(){
  const m=c.tale.modal;
  if(!m?.closeView||!(m.tide||m.node?.id==='first'||m.node?.id==='water'&&m.at))return c;
  // On the cut across the gorge the listener moves with the eye. The
  // hunter, scent and save position remain at the first stone.
  cliff.hero.x=e.position.x*8;cliff.hero.y=e.position.z*8;
  return cliff
 }
 const p=pen(document.querySelector('#hud')),trail=marks(v,game),air=breeze(v,game);
 const {ui,input,setMode,start,sync}=controls(field,v,game);
 const music=fieldMusic(c,s,ui);
 const title=frontPage(p,v,game,ui,air,village);
 c.hisView=hisView(c);c.lastCup=lastCup(game,ui);
 const early=c.trailMemory=walkingMemory(c,v);
 const pack=c.backtrack=backtrack(c,v);
 let stove;
 let last=0,pausedQuality;
 function draw(refresh=false,dt=0){
  sync();
  // Sliders can change every frame. Keep the paused landscape on its own
  // canvas and repaint only the HUD until the resolution or mode changes.
  if(!refresh&&ui.mode==='menu'&&pausedQuality===v.quality)return drawHud();
  pausedQuality=ui.mode==='menu'?v.quality:undefined;
  if(ui.mode==='ready'){
   title.draw(refresh,dt);ui.dirty=false;return
  }
  c.lastCup.prepare(dt);
  c.hisView.prepare(dt);
  const cub=pack.prepare(),together=early.prepare(dt),recalled=memory.prepare(),ending=farewell.prepare();
  const {night,amber}=skyState(c);
  const sky=night>.56?2:amber>.35?1:0;
  if(!cub&&!together&&!recalled&&!ending&&v.mode!==sky)v.light(sky);
  s.cook=c.meals.cook;
  const watching=watch.prepare(),sheltered=lodge.prepare();
  if(watching)s.time+=dt;
  archive.update(dt);
  const keeping=archive.active;
  const speaking=ui.mode==='panel'&&(c.conversation.active||keeping);
  // Field clocks pause while reading. Continue only the positions of
  // drops, snow and clouds so the sky doesn't rewind on dismissal.
  if(speaking||c.tale.modal?.closeView){
    const w=c.weather;
    w.fall+=dt;w.drift+=42*w.wind*dt;w.cloud+=(.42+2.46*w.wind)*dt
  }
  if(s.cook||c.tale.modal?.closeView||speaking){s.t+=dt;s.time+=dt}
  if(ui.mode==='panel'||vista.wide)game.camera(0);
  if(s.cook)stove??=grilling(v);
  stove?.(s.cook,s.meal);
  vista.prepare(c);
  if(cub){
   trail(true);pack.frame(refresh)
  }else if(together){
   trail(true);early.frame(dt,refresh)
  }else if(ending){
   trail(true);farewell.frame(refresh)
  }else if(recalled){
   trail(true);memory.frame(refresh)
  }else if(sheltered){
   lodge.frame(dt);trail(true)
  }else if(watching){
   watch.frame(s.time);
   trail(true);v.paint(s.time,refresh,c.weather);
   readyWeapon(c.tale.modal,s,weapon);
   drawStudy(c.tale.modal,canvas);watch.overlay()
  }else if(ui.mode!=='panel'||refresh||!c.tale.modal?.film){
   village(dt);c.outdoors.wood.draw();game.animals.update(dt);
   const inspecting=examine(dt);
   if(!vista.wide&&!inspecting)game.target();
   c.lastSignal.hand();
   const weather=vista.sky(c.weather);
   air(weather);trail(inspecting&&!c.tale.modal.showTracks||c.lens?.photo||vista.wide||!!s.cook||s.meal?.from==='fire'&&s.meal.time<.56);
   v.paint(s.time,refresh,weather);
   c.fieldEye.frame(dt);c.lastSignal.see();c.eddy.see(dt);
   if(keeping)archive.paint();
   else if(c.lens?.photo)game.photos.expose();
   else if(inspecting&&v.inspectTool)weapon(s,v.inspectTool);
   else if(!inspecting&&!vista.wide&&!c.conversation.active&&c.conversation.weight<.44)weapon(s);
  }
  drawHud()
 }
 function drawHud(){
  if(ui.mode==='album'){
   game.photos.album(p)
  }else if(ui.mode==='market'){
   game.stall.draw(p,ui)
  }else if(ui.mode==='panel'){
   p.g.clearRect(0,0,960,540);
   core.render()
  }else if(vista.wide&&ui.playing){
   vista.overlay(p,ui)
  }else{
   const pause=ui.touch?0:c.lastSignal.shade();
   if(pause>.001){p.g.save();p.g.globalAlpha*=1-pause}
   overlay(p,v,game,ui);
   if(pause>.001)p.g.restore();
   game.wind.caption(p,ui);c.extraStep.street(p,ui);danger(p,c,s,ui,v,game.animals);panels(p,v,game,ui);c.lastSignal.caption(p,ui);c.eddy.caption(p,ui)
  }
  ui.dirty=false
 }
 function step(dt,keys=input(dt)){
  sync();
  const steps=Math.max(1,Math.ceil(dt*60));
  for(let i=0;i<steps;i++){
   if(ui.playing||ui.mode==='ready')update(dt/steps,keys,ui.playing);
   else if(ui.mode==='panel')core.update(dt/steps);
   sync()
  }
  c.extraStep.update(dt,ui);
  if(ui.playing)c.waypost.tick();
  c.mentor.update(dt,ui);c.parting.tick();
  if(c.saveRequested&&!c.awaitDeparture)Expedition.save(c);
  draw(false,dt);
  const ready=ui.mode==='ready',listener=ready?title.stage:pack.listener||early.listener||farewell.listener||memory.listener||watch.listener||listen();
  const heading=ready||pack.listener||early.listener||vista.wide||c.conversation.weight>.01||c.tale.modal?.clearing||c.tale.modal?.observation||c.tale.modal?.closeView?-e.rotation.y:s.yaw;
  MarshAudio.setNight(v.uniforms.night.value,listener,heading);
  MarshAudio.setEnvironment(listener,heading,ground,s.time);
  music(v.uniforms.night.value)
 }
 function frame(now){
  const dt=Math.min(.12,Math.max(0,(now-last)/1000));
  if(document.hidden)last=now;
  else if(ui.dirty||ui.playing||ui.mode==='panel'||ui.mode==='ready'&&dt>=.032){
   last=now;step(dt)
  }else if(ui.mode!=='ready')last=now;
  requestAnimationFrame(frame)
 }
 draw(true);document.querySelector('#boot').hidden=true;
 document.fonts.ready.then(()=>{ui.dirty=true});
 canvas.addEventListener('webglcontextrestored',()=>{ui.dirty=true;draw(true)});
 if(__DEBUG__)globalThis.review={ground,isBlocked:ground.blocked,v,e,game,core,c,act,look,s,draw,step,ui,input,start,setMode,skyAt,skyState,music};
 if(!__DEBUG__||!globalThis.manualFrames)requestAnimationFrame(frame)
}
try{run()}catch(error){
 console.error(error);
 document.querySelector('#loading').textContent='3D 화면을 시작할 수 없어요. 브라우저의 그래픽 가속과 WebGL 2를 확인해 주세요.';
}
