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
 ford:[.37,-.09,15], sky:[-.52,-.12,14],
 delta:[-.42,-.09,14], sawmill:[.48,.19,12], cloud:[-.28,.14,12],
 moon:[4.22,3.84,13.6], summit:[.24,-.13,13], ridge:[-.57,-.21,13], tiger:[-.25,.21,14]
};
// Look west for sunset and east when waiting for night. These gaps in
// the trees leave the horizon visible even on dates without a moonrise.
const east={
 home:[1.33,1.55,14],maple:[2.04,1.82,12],pine:[1.69,1.91,12],birch:[2.31,2.09,12],
 sawmill:[1.24,1.46,14],moon:[2.31,2.09,12],summit:[.79,1.01,12],ridge:[1.06,1.28,14],tiger:[2.04,1.82,12]
};
const west={
 home:[-1.91,-1.69,14],brook:[-.93,-1.15,12],pine:[-1.55,-1.33,12],birch:[-1.64,-1.42,12],
 sawmill:[-1.37,-1.15,12],moon:[-2.27,-2.05,12],ridge:[-.93,-1.15,12],tiger:[-2,-1.78,12]
};
const arrival=5.36;
const nightView=r=>waiting(r)&&r.trip.to>.96&&r.trip.to<1.09;
function progress(r){
 const u=smooth(0,arrival,r.t);
 if(!nightView(r))return u;
 // During a full day skip, leave more screen time for the moon to
 // clear the ridge. A short wait from dusk already has time to spare.
 const span=r.trip.to+(r.trip.newDay?Outposts.cycle:0)-r.started;
 return u+u*(1-u)*smooth(.23,.87,span)
}

// Journey resets the forecast on waking. Keep the clouds and raindrops
// moving through the handoff without changing elapsed time or the forecast.
export function drift(c,previous,dt,rest){
 const {t,started,trip}=rest,w=c.weather;
 // Use the same easing for the arc, the horizon and the moving shadows.
 // Once the sky reaches its target only wind, wildlife and the fire move.
 const hour=mix(started,trip.to+(trip.newDay?Outposts.cycle:0),progress(rest));
 const tomorrow=trip.newDay&&hour>=Outposts.cycle;
 c.sun=Daylight.path(tomorrow?hour-Outposts.cycle:hour);
 // Journey commits the new day at 3.1s. The sky crosses it on its own
 // timeline, whether before or after that transaction.
 c.sun.skyDay=c.frontier.days-(trip.newDay&&rest.switched?1:0)+(tomorrow?1:0);
 w.fall=previous.fall+dt;
 w.drift=previous.drift+dt*42*w.wind;
 w.cloud=previous.cloud+dt*(.42+2.46*w.wind+8*smooth(0,1.7,t)*smooth(arrival,3.6,t))
}

export function campView(view){
 const {eye}=view;
 let rest,weather;
 function prepare(c){
   const r=waiting(c.journey.rest)?c.journey.rest:null;
   if(r!==rest){
     rest=r;weather=c.weather
   }
   if(!r)return;
   const {o}=r;
   const views=nightView(r)?east:Math.abs(r.trip.to-.82)<.001?west:shots;
   const [start,end,radius]=views[o.id]||views.home;
   const rise=progress(r);
   const angle=mix(start,end,rise),distance=mix(3.9,radius,rise);
   const x=o.x/8,z=o.y/8;
   eye.position.set(x-sin(angle)*distance,floorY(x,z)+mix(1.65,7.65,rise),z+cos(angle)*distance);
   eye.rotation.set(mix(-.214,nightView(r)?-.09:-.164,rise),-angle,0,'YXZ');
   eye.fov=57+7*rise;
   eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 function sky(w){
   if(!rest||weather===w||rest.t>=4.74)return w;
   const blend=smooth(3.1,4.74,rest.t),v={...w};
   for(const k of ['rain','snow','wet','cover','wind','fog','pulse'])v[k]=mix(weather[k],w[k],blend);
   return v
 }
 // The last three seconds are a clean live landscape, then a hard cut.
 function overlay(p,ui){
   const {t,o,trip}=rest,{g}=p;
   g.clearRect(0,0,960,540);
   ui.buttons.length=0;
   const a=smooth(.1,.66,t)*smooth(arrival,4.48,t);
   if(a===0||ui.hide)return;
   g.globalAlpha=a;
   p.vignette(.27,168,560,'#170f16');
   p.diamond(480,502,3,gold);
   p.text(o.name||'남쪽 본부',467,503,13,ivory,'right',false,1);
   p.text(trip.label+'까지',493,503,13,gold,'left',false,1);
   g.globalAlpha=1
 }
 return {prepare,sky,overlay,get wide(){return !!rest}}
}
