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

function run(){
 const field=document.querySelector('#field'),canvas=document.querySelector('#world'),audio=window.MarshAudio;
 const v=renderer(canvas);
 marsh(v);outpost(v);
 const weapon=rifle(v),game=hunt(v),{s,d,update,act,look}=game,e=v.eye;
 const p=pen(document.querySelector('#hud')),trail=marks(v,game),air=breeze(v,game);
 const {ui,input,setMode,start}=controls(field,v,game);
 const environment={hero:{},mode:'play',journey:{car:{speed:0}},focus:0,paused:false};
 if(ui.touch)v.qualityMode(0);
 let last=0;
 function draw(refresh=false){
  air();trail();v.paint(s.time,refresh);weapon(s);
  overlay(p,v,game,ui);panels(p,v,game,ui);
  ui.dirty=false
 }
 function step(dt,keys=input(dt)){
  if(ui.playing||ui.mode==='ready'){
   const steps=Math.max(1,Math.ceil(dt*60));
   for(let i=0;i<steps;i++)update(dt/steps,keys,ui.playing);
   if(s.done)setMode('result')
  }
  environment.paused=!ui.playing;environment.focus=s.focus;
  audio.setNight([0,.32,1][v.mode],ui.mode==='menu'?.23:0);
  audio.setEnvironment(environment);
  draw()
 }
 function frame(now){
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));
  if(document.hidden)last=now;
  else if(ui.dirty||ui.playing||ui.mode==='ready'&&dt>=.032){
   last=now;step(dt)
  }else if(ui.mode!=='ready')last=now;
  requestAnimationFrame(frame)
 }
 draw(true);document.querySelector('#boot').hidden=true;
 document.fonts.ready.then(()=>{ui.dirty=true});
 canvas.addEventListener('webglcontextrestored',()=>{ui.dirty=true;draw(true)});
 if(__DEBUG__)globalThis.review={v,e,game,act,look,s,d,draw,step,ui,input,start,setMode};
 if(!__DEBUG__||!globalThis.manualFrames)requestAnimationFrame(frame)
}
try{run()}catch(error){
 console.error(error);
 document.querySelector('#loading').textContent='3D 화면을 시작할 수 없어요. 브라우저의 그래픽 가속과 WebGL 2를 확인해 주세요.';
}
