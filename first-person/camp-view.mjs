import {sin,cos,smooth,mix,floorY} from './land.mjs';
import {ivory,gold} from './paint.mjs';

// A time choice and fast travel share the Journey clock. Only a local
// wait has one continuous view of the campsite.
export const waiting=r=>!!(r?.sleep&&!r.trip.destination);

// Bearings in radians from north, chosen so the moving lens clears the
// actual tree crowns and frames a landmark and the hearth together.
// Each pair describes the ends of a slow arc. The last value is its radius.
const shots={
 home:[-.61,-.16,15], brook:[.52,.31,12.6], mist:[-.13,.19,14],
 lake:[-.74,-.53,13.4], east:[.24,-.21,15], maple:[-.43,-.06,14],
 willow:[-.63,-.18,15], pine:[-.72,-.54,12], birch:[.28,.081,11.4],
 ford:[.37,-.09,15], sky:[-.52,-.12,14]
};

// Journey resets the forecast on waking. Keep the clouds and raindrops
// moving through the handoff without changing elapsed time or the forecast.
export function drift(w,previous,dt,t){
 w.fall=previous.fall+dt;
 w.drift=previous.drift+dt*42*w.wind;
 w.cloud=previous.cloud+dt*(.42+2.46*w.wind+8*smooth(.4,1.7,t)*smooth(5,3.6,t))
}

export function campView(view){
 const {eye,gpu}=view;
 const still=document.createElement('canvas');
 let rest,weather,entered,leaving,wide;
 function prepare(c){
   const r=waiting(c.journey.rest)?c.journey.rest:null;
   if(r!==rest){
     rest=r;entered=leaving=false;weather=c.weather
   }
   wide=false;
   if(!r)return;
   const {o,t}=r;
   if((!entered&&t<.58)||leaving)return;
   wide=true;
   const [start,end,radius]=shots[o.id]||shots.home;
   const sweep=smooth(-.38,5.49,t);
   const rise=smooth(-.1,2.75,t)-.37*smooth(3,5.6,t);
   const angle=mix(start,end,sweep),distance=radius-4.3*(1-rise);
   const x=o.x/8,z=o.y/8;
   eye.position.set(x-sin(angle)*distance,floorY(x,z)+3.6+4.05*rise,z+cos(angle)*distance);
   eye.rotation.set(-.113-.051*rise,-angle,0,'YXZ');
   eye.fov=60+4*rise;
   eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 function sky(w){
   if(!rest||weather===w||rest.t>=4.74)return w;
   const blend=smooth(3.1,4.74,rest.t),v={...w};
   for(const k of ['rain','snow','wet','cover','wind','fog','pulse'])v[k]=mix(weather[k],w[k],blend);
   return v
 }
 // Dissolve only at the cuts. Keep a copy of the outgoing frame so even
 // a phone needs just one 3D render per frame, with no fly-through of trees.
 function overlay(p,ui){
   const {t,o,trip}=rest,{g}=p;
   g.clearRect(0,0,960,540);
   ui.buttons.length=0;
   if((!entered&&!wide)||(wide&&t>=4.83)){
     const canvas=gpu.domElement;
     still.width=canvas.width;still.height=canvas.height;
     still.getContext('2d').drawImage(canvas,0,0);
     leaving=wide;
   }else{
     const fade=leaving?smooth(5.36,4.83,t):smooth(.58,0,t);
     if(fade>0&&entered){
       g.globalAlpha=fade;g.drawImage(still,0,0,960,540);g.globalAlpha=1
     }
   }
   entered=true;
   const a=smooth(.31,1,t)*smooth(4.96,4.26,t);
   if(a===0||ui.hide)return;
   g.globalAlpha=a;
   p.vignette(.27,168,560,'#170f16');
   p.diamond(480,502,3,gold);
   p.text(o.name||'남쪽 본부',467,503,13,ivory,'right',false,1);
   p.text(trip.label+'까지',493,503,13,gold,'left',false,1);
   g.globalAlpha=1
 }
 return {prepare,sky,overlay,get active(){return !!rest},get wide(){return wide}}
}
