import {Body,Observer,Equator,Horizon,Refraction,Illumination,SearchRiseSet,Rotation_HOR_EQJ} from 'astronomy-engine';
import {PI,mix,smooth,angle} from './land.mjs';

// Suncheon Bay, sea level. The expedition starts on the October full moon.
// Day numbers come from the expedition save, independent of the device clock.
const site=new Observer(34.88,127.51,0);
const epoch=Date.parse('2025-10-07T00:00:00+09:00');
const minute=60000,rad=PI/180;
const dates=new Map(),samples=new Map();
// Local north, west, zenith -> J2000. Use the same clock as the Moon,
// so a held camera, a saved night and fast travel all agree.
export function equatorial(ms){
 return Rotation_HOR_EQJ(new Date(ms),site).rot
}
function daylight(day){
 if(!dates.has(day)){
   const start=new Date(epoch+day*1440*minute);
   const edge=direction=>SearchRiseSet(Body.Sun,site,direction,start,1).date.getTime();
   if(dates.size>=6)dates.clear();
   dates.set(day,{rise:edge(1),set:edge(-1)})
 }
 return dates.get(day)
}

// Preserve the four camp choices and the original gameplay clock. Advance
// faster through the long night, matching speeds at both ends of each span.
export function expeditionTime(day,hour){
 const {rise,set}=daylight(day);
 const morning=rise+60*minute,noon=(rise+set)/2;
 const evening=set-57*minute,night=set+81*minute;
 function span(a,b,start,end,va,vb){
   const u=(hour-a)/(b-a);
   return mix(start,end,u*u*(3-2*u))+minute*(b-a)*u*(1-u)*(va*(1-u)-vb*u)
 }
 if(hour<.45)return span(0,.45,morning,noon,600,700);
 if(hour<.82)return span(.45,.82,noon,evening,700,700);
 if(hour<1.015)return span(.82,1.015,evening,night,700,860);
 return span(1.015,Outposts.cycle,night,daylight(day+1).rise+60*minute,860,600)
}

// Interpolate topocentric positions between two-minute samples, including
// the short way across north. Apply atmospheric refraction only once.
function sample(ms){
 if(!samples.has(ms)){
   const t=new Date(ms);
   function position(body){
     const q=Equator(body,t,site,true,true);
     return Horizon(t,site,q.ra,q.dec)
   }
   if(samples.size>=64)samples.clear();
   samples.set(ms,{sun:position(Body.Sun),moon:position(Body.Moon),
     phase:Illumination(Body.Moon,t).phase_fraction})
 }
 return samples.get(ms)
}
export function skyAt(ms){
 const step=2*minute,base=Math.floor(ms/step)*step,f=(ms-base)/step;
 const a=sample(base),b=sample(base+step);
 const yaw=(p,q)=>p.azimuth*rad+f*angle((q.azimuth-p.azimuth)*rad);
 const sunYaw=yaw(a.sun,b.sun),moonYaw=yaw(a.moon,b.moon);
 const sun=mix(a.sun.altitude,b.sun.altitude,f),moon=mix(a.moon.altitude,b.moon.altitude,f);
 const phase=mix(a.phase,b.phase,f);
 const apparent=h=>(h+Refraction('normal',h))*rad;
 // Civil, nautical, then astronomical twilight. The shadow camera
 // switches between bodies only while both direct beams are dark.
 const night=.48*smooth(1,-6,sun)+.37*smooth(-4,-12,sun)+.15*smooth(-10,-18,sun);
 const amber=smooth(sunYaw<PI?12:29,1,sun);
 const lunar=sun<0;
 const beam=lunar?smooth(-3,-12,sun)*smooth(1,12,moon)*phase**1.6:smooth(0,10,sun);
 // Moonlight raises the background even outside the Moon's halo. It
 // cannot wash out stars while the Moon is still below the horizon.
 const moonlight=smooth(-.6,17,moon)*phase**2.35;
 const starlight=smooth(-3,-14,sun);
 const milkyWay=smooth(-10,-18,sun)*(1-smooth(.015,.46,moonlight));
 return {ms,sunYaw,moonYaw,starlight,moonlight,milkyWay,sunAltitude:sun*rad,moonAltitude:moon*rad,
   sunHeight:apparent(sun),moonHeight:apparent(moon),phase,night,amber,lunar,beam}
}

let last;
export function skyState(c){
 const {hour,skyDay}=c.sun;
 const day=skyDay??(c.frontier.days-(c.mode==='next'?1:0));
 if(last?.day!==day||last.hour!==hour)last={day,hour,...skyAt(expeditionTime(day,hour))};
 return last
}
