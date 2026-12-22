import {watershed} from './relief.mjs';
import {stoneLevel} from './stepping-stones.mjs';
import {bars,barLevel} from './sandbars.mjs';
// One metre in the field is one world unit. North is -Z.
export const {sin,cos,PI,abs,min,max,floor,round,ceil,hypot,atan2,sqrt,exp,pow}=Math;
export const tau=2*PI,clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,n)=>{const k=clamp((n-a)/(b-a));return k*k*(3-2*k)};
export const damp=(x,y,k,dt)=>mix(x,y,1-exp(-k*dt));
export const angle=u=>atan2(sin(u),cos(u));
export const rng=n=>()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
export function hash(x,z){
 let n=Math.imul(x|0,73856093)^Math.imul(z|0,19349663);
 n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;
}
export function noise(x,z){
 const u=floor(x),v=floor(z),fx=smooth(0,1,x-u),fz=smooth(0,1,z-v);
 return mix(mix(hash(u,v),hash(u+1,v),fx),mix(hash(u,v+1),hash(u+1,v+1),fx),fz);
}
// Source pixels map directly to the XZ plane. The southern bay has a
// separate, hand-painted watershed and its own five winding trails.
export const scale=8,grid=.5,unit=.09;
const fromMap=({x,y})=>({x:x/scale,z:y/scale});
export const home=fromMap(Arrival.spawn),jeep=fromMap(Arrival.park),house=fromMap(Villagers.houses[0]);
const scene=window.expeditionView.scene;
// West of the tent, with the counter facing the open southern approach.
export const stallSite={x:scene.camp.x/scale-5.75,z:scene.camp.y/scale-3};
export const limit={west:Land.west/scale,east:Land.east/scale,north:Land.north/scale,south:Land.south/scale};
export const size=16,tileId=(x,z)=>floor(x/size)*4096+floor(z/size);
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const bank=(x,z)=>Marsh.shore(x*scale,z*scale)/scale;
export const bridges=Crossings.spans,falls=Terrain.falls;
// Nine abutments on the outlying rivers end in shallows. These short
// causeways start at the original end posts and reach firm ground on the
// corresponding bank. Keep the atlas spans and permission checks intact.
const landings=new Map();
export const approaches=[
 [-2064,78,-2091,34],[-1907,163,-1885,238],[-2220,-772,-2220,-764],
 [-2392,-1559,-2386,-1576],[-1329,-2677,-1263,-2677],[2048,-2406,2080,-2379],
 [3477,-2236,3465,-2237],[3111,157,3051,164],[2837,-46,2862,57]
].map(([x,y,u,v])=>{
 const {r}=bridges.find(b=>b.x===x&&b.y===y||b.u===x&&b.v===y);
 const length=hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
 const span={x,y,u,v,r,length,dx,dy,approach:true};
 indexBox(landings,{x:(x+u)/16,z:(y+v)/16,span},(abs(u-x)/2+r+36)/scale,(abs(v-y)/2+r+36)/scale);
 return span
});
// Footsteps, water and crossing clearance share one continuous deck.
const mooring=Discoveries.list[1];
const landing={x:mooring.x-12.72,y:mooring.y+6,u:mooring.x-12.72,v:mooring.y-12,r:6.36,
 length:18,dx:0,dy:-1,approach:true};
function onLanding(x,y,pad=0){
 return x>landing.x-landing.r-pad&&x<landing.x+landing.r+pad&&y>landing.v-pad&&y<landing.y+pad
}
// Shore props use the same narrow deck test as the bridges. The
// inspection walk is short, so keep its squared ends on the actual boards.
export const millSite={x:4.19,z:-1.325,yaw:-1.018};
function pier(id,a,b,u,v,r){
 const p=Discoveries.list[id],x=p.x+a*scale,y=p.y+b*scale;
 u=p.x+u*scale;v=p.y+v*scale;
 const length=hypot(u-x,v-y);
 const span={x,y,u,v,r:r*scale,length,dx:(u-x)/length,dy:(v-y)/length,approach:true};
 indexBox(landings,{x:(x+u)/16,z:(y+v)/16,span,pier:true},
   (abs(u-x)*.5+span.r+26)/scale,(abs(v-y)*.5+span.r+26)/scale)
}
const {x:mx,z:mz,yaw:ma}=millSite;
pier(3,mx+2.54*sin(ma),mz+2.54*cos(ma),mx+4.93*sin(ma),mz+4.93*cos(ma),.912);
pier(4,-3.92,0,1.83,0,1.253);
const onBridge=Crossings.at;
Crossings.at=(x,y,pad=0)=>{
 if(onLanding(x,y,pad))return landing;
 const b=onBridge(x,y,pad);
 if(b)return b;
 const local=landings.get(tileId(x/scale,y/scale));
 if(local)for(const {span:s,pier} of local){
  const t=(x-s.x)*s.dx+(y-s.y)*s.dy;
  if(t>=-(pier?0:4)-pad&&t<=s.length+pad&&abs((y-s.y)*s.dx-(x-s.x)*s.dy)<s.r+pad)return s
 }
};
// Connect eight isolated bridge ends to the nearest dry bend in the
// forest tracks, preserving water, cliff and district checks.
const spurs=new Map(),trail=Terrain.trail;
for(const path of [
 [[-2226,-913],[-2228,-932],[-2200,-951],[-2148,-966],[-2076,-956]],
 [[-2220,-764],[-2215,-738],[-2165,-722],[-2078,-733],[-2030,-747]],
 [[-2362,-1388],[-2351,-1377],[-2316,-1408]],
 [[794,-2334],[790,-2342],[796,-2369],[822,-2414],[884,-2474],[992,-2562]],
 [[928,-2370],[957,-2381],[976,-2433],[1030,-2508],[1078,-2555]],
 [[1877,-2436],[1856,-2430],[1863,-2396]],
 [[3465,-2237],[3441,-2232],[3439,-2168],[3477,-2093],[3533,-2043]],
 [[3460,-1400],[3472,-1386],[3456,-1364],[3422,-1341]]
])for(let i=1;i<path.length;i++){
 const [x,y]=path[i-1],[u,v]=path[i],dx=u-x,dy=v-y;
 const line={x:(x+u)/16,z:(y+v)/16,X:x,Y:y,dx,dy,inv:1/(dx*dx+dy*dy)};
 indexBox(spurs,line,(abs(dx)/2+32)/scale,(abs(dy)/2+32)/scale)
}
Terrain.trail=(x,y)=>{
 const d=trail(x,y),local=spurs.get(tileId(x/scale,y/scale));
 if(!local)return d;
 let r2=d*d;
 for(const s of local){
   const u=x-s.X,v=y-s.Y,t=clamp((u*s.dx+v*s.dy)*s.inv);
   r2=min(r2,(u-t*s.dx)**2+(v-t*s.dy)**2)
 }
 return sqrt(r2)
};
export const deck=(x,z)=>!!Crossings.at(x*scale,z*scale);
export const bridgeY=.54;
// This boardwalk crosses dry, snowy ground below the lodge. The uphill
// side alternates tied rope with open bays. Use one test for wood and feet.
export function boardwalkExit(span,side,along,clearance=0){
 if(span.x!==2858||span.y!==-2635||side<=0)return false;
 const length=span.length/scale-.6;
 const gap=length/round(length/2.8),at=along-.3,index=floor(at/gap);
 return at>0&&at<length&&index%2===0&&abs(at-(index+.5)*gap)<gap*.5-.114-clearance
}
export const wet=(x,z)=>Marsh.wet(x*scale,z*scale);
// Rock strata take precedence over the forest label in the source map.
// Carry the snow line across the northern cliff and its plunge pool, too.
export const snowy=(region,x,z)=>region==='snow'||region==='falls'&&Districts.index(x*scale,z*scale)===5;
export const steps=Array.from({length:11},(_,i)=>({
 x:(258+round(5*sin(i*.9)))/scale,z:(377+6*i)/scale,r:(3+floor(hash(i,377)*5))/scale
})).filter(p=>wet(p.x,p.z));
export function track(x,z){
 const X=x*scale,Y=z*scale;
 return (Land.isWetland(X,Y)?min(abs(X-217-sin(Y/58-1)*57),
  abs(Y-160-46*sin((X-250)/100))+max(0,248-X),
  abs(Y-90-X*.15)+max(0,X-195),abs(X-705-sin(Y/56)*53),
  abs(Y-372-37*sin(X/80))+max(0,213-X)):Terrain.trail(X,Y))/scale;
}
// Terrain paint and the footsteps share one track edge, including the
// pebbles at the verge. Sample the cell under a boot, not the camera.
export const onTrack=(path,stain,gravel)=>path<1.56+.94*(stain-.5)+.44*(gravel-.5);
export function bootAt(x,z,heading,stride,damp=0){
 const side=floor(stride/PI+.5)%2?1:-1;
 const u=x+.103*side*cos(heading),v=z+.103*side*sin(heading);
 const kind=footing(u,v,wet(u,v),damp);
 const deep=kind==='water'?smooth(.012,.35,-floorY(u,v)):0;
 return {x:u,z:v,side,kind,deep}
}
// Exposed bands in Cloud Falls. Hooves and boots use the same half
// metre cells as the visible rock, including grass between the shelves.
export function rockBand(x,z){
 const u=cell(x),v=cell(z);
 return .71*noise(.191*u+.071*v+7.7,.287*v-.092*u+31.55)+.29*noise(.42*u,.32*v)
}
export function footing(x,z,water,damp=0){
 if(deck(x,z))return 'deck';
 if(onLodgeWood(x,z))return 'lodge';
 if(water)return onLanding(x*scale,z*scale)?'deck':floorY(x,z)>.044?'stone':'water';
 const region=Land.region(x*scale,z*scale);
 if(snowy(region,x,z))return 'snow';
 const u=floor(x/grid),v=floor(z/grid),a=u*grid,b=v*grid;
 const edge=bank(x,z),zone=Districts.index(x*scale,z*scale),gravel=hash(u,v);
 const stain=noise(a*.55,b*.55),road=onTrack(track(a,b),stain,gravel);
 if(edge<.75+.64*(stain-.5)||zone===7&&!road&&edge<1.22+.56*stain||road&&damp>.79)return 'mud';
 if(zone===3&&!road&&edge>1.37&&rockBand(x,z)>.608)return 'stone';
 if(road&&gravel>.8)return 'gravel';
 if(road||protectedSite(x,z))return 'earth';
 if(zone===6)return 'leaves';
 return zone===2&&region==='pine'?'pine':'grass'
}
// Keep height samples local. A tile has at most one or two level pads
// even with all stations, camps and the investigation sites loaded.
function indexBox(map,p,w,h=w,changed){
 for(let i=floor((p.x-w)/size);i<=floor((p.x+w)/size);i++)
  for(let j=floor((p.z-h)/size);j<=floor((p.z+h)/size);j++){
   const k=i*4096+j;
   changed?.add(k);
   if(!map.has(k))map.set(k,[]);
   map.get(k).push(p)
  }
}
const pads=new Map(),clearings=new Map(),clues=new Map();
indexBox(clearings,{...stallSite,w:1.77,h:1.63},2);
for(const a of scene.journey.camps){
 const {x,z}=fromMap(a);
 indexBox(pads,{x,z:z-1.9,w:5,h:5.65,fade:4,shore:2},9,9.65);
 // A fully upgraded lodge reaches north of the original tent clearing.
 indexBox(clearings,{x,z:z-.7,w:5.625,h:7.7},8)
}
for(const [i,a] of Villagers.houses.entries()){
 const {x,z}=fromMap(a);
 const pad=i?{x,z,w:10.25,h:6.75,fade:5,shore:1.2}:
   {x,z:z+1.5,w:6.5,h:6.5,fade:5.5,shore:1.2};
 indexBox(pads,pad,pad.w+pad.fade,pad.h+pad.fade);
 indexBox(clearings,{...pad,w:pad.w+.2,h:pad.h+.2},pad.w+.2,pad.h+.2)
}
const tower=fromMap(Discoveries.list[5]);
indexBox(pads,{...tower,w:2.36,h:.85,fade:2.48,shore:2.26},5,4);
for(const p of Discoveries.list)indexBox(clearings,{...fromMap(p),w:4,h:3.625},4);
let seed,cabin,changed,foundation,oldCamp;
// Fit the lodge into the slope at the exact seeded entrance. Do not
// choose its position until the story has actually revealed the roof.
export function lodgeSeat(p){
 if(foundation?.site===p)return foundation;
 foundation=null;
 const x=p.x/scale,z=p.y/scale;
 let y=max(.18,round((.46*ground(x,z)+.54*ground(x,z-3.67))/unit)*unit);
 // Read the ungraded hillside once, *before* installing the footings.
 // Stop short of either edge of the source footbridge or any open water.
 let length=0;
 for(let j=1;j<=15;j++){
   const d=.314*j;
   if([-1,0,1].some(dx=>bank(x+dx,z+d)<.9||Crossings.at((x+dx)*scale,(z+d)*scale,2)))break;
   length=d
 }
 let landing=max(.18,round(ground(x,z+length)/unit)*unit);
 if(length<.64)landing=y=min(y,landing);
 // Set the front edge into the hill if the available run is short.
 const limit=max(0,.571*length-.09);
 y=round(clamp(y,landing-limit,landing+limit)/unit)*unit;
 const rise=y+.21-landing;
 let flight;
 if(length>1.03&&rise>.48){
   const n=min(15,ceil(rise/.184)),run=min(length,n*.49);
   flight={n,length:run,step:run/n,rise:rise/n}
 }
 // Let the last few snow cells keep the grade of the hillside. A
 // level strip followed by a short fade would double the downhill slope.
 const exitGrade=clamp((ground(x,z+length+1.43)-landing)/1.43,-.55,.55);
 return foundation={x,z,y,site:p,length,landing,flight,exitGrade}
}

export function onLodgeWood(x,z){
 if(!foundation)return false;
 const {x:u,z:v,flight}=foundation,dx=abs(x-u),dz=z-v;
 if(dz<-.124)return dz>-1.63&&dx<3.09;
 return !!flight&&dx<.993&&dz<flight.length
}
// The camera can arrive in the prologue before the very first tile.
export function rememberCamp(p){
 const x=p.x/scale,z=p.y/scale;
 if(oldCamp?.seed===scene.runSeed&&oldCamp.x===x&&oldCamp.z===z)return;
 oldCamp=null;
 oldCamp={x,z,y:max(.18,height(x+1.45,z-.72)),seed:scene.runSeed}
}
const reserved=new Set();
// Request sites and animal dens can appear long after a grove is loaded.
// Only dirty their own tile(s), once per location in this expedition.
export function reserveSite(p,w=2.6,h=w,dz=-.54){
 const k=p.x+','+p.y;
 if(reserved.has(k))return;
 reserved.add(k);
 const {x,z}=fromMap(p);
 indexBox(clues,{x,z:z+dz,w,h},w,h,changed??=new Set())
}
// Keep a single narrow view between this expedition's reed window
// and the sandbar. Leave the rest of both stands of trees intact.
function surveyWindow(p,id){
 const [x,z]=bars[id],u=p.x/scale-x,v=p.y/scale-z;
 const span=hypot(u,v);
 const line={x:x+u/2,z:z+v/2,w:abs(u/2)+1,h:abs(v/2)+1,
   clear:(dx,dz)=>abs(dx*v-dz*u)<.96*span};
 indexBox(clues,line,line.w,line.h,changed)
}
// Use the simulation's seeded locations. Merely visiting a tile must not
// commit a cabin position or reveal anything in the journal.
export function refreshClues(){
 if(scene.tutorial)return false;
 const actual=scene.tale.q.cabin;
 if(scene.runSeed!==seed){
  changed=new Set(clues.keys());
  seed=scene.runSeed;cabin=null;foundation=null;oldCamp=null;clues.clear();reserved.clear();
  for(const [i,ch] of Storyline.chapters.entries())for(const n of ch.steps){
   if(!n.at||n.id==='cabin')continue;
   const p=Tale.locate(seed,i,n);
   if(p&&n.id==='pages'){
     rememberCamp(p);
     reserveSite(p,6.39,5.29,-.51)
   }else if(p){
     reserveSite(p,3,3.35);
     if(n.id==='north'||n.id==='south')surveyWindow(p,n.id==='north'?'lakeA':'lakeB')
   }
  }
  reserveSite({x:-1552,y:-2404},2.67,2.44,0);
  for(const p of scene.tale.cat.sites())reserveSite(p,3.2,3.5)
  // On the first frame the local dens may have been built before the
  // forest remaps its clearings. Preserve those openings on either path.
  for(const a of scene.marks||[])if(a.lair)reserveSite(a.lair,3,3,0);
  for(const p of scene.frontier?.dens||[])reserveSite(p,3,3,0)
 }
 if(actual&&actual!==cabin){
  cabin=actual;lodgeSeat(actual);reserveSite(cabin,5.6,7.832,-1.08)
 }
 // Make a little room for the actual trail, before its patch is streamed.
 // The full list belongs to the simulation. Only its next stamp is visible.
 for(const route of [...Requests.tickets(scene),scene.quest]){
   for(const p of route?.sites||[]){
     if(p.type==='bed')reserveSite(p,3,3,0);
     else if(['print','grass','soil','fur','branch','feather','bark','feed','scat','kill'].includes(p.type))reserveSite(p,1.18,1.18,0)
   }
 }
 const dirty=changed;changed=null;
 return dirty
}
const inside=(sites,x,z)=>sites?.some(p=>abs(x-p.x)<p.w&&abs(z-p.z)<p.h&&
  (!p.clear||p.clear(x-p.x,z-p.z)));
export const clueSite=(x,z)=>!!inside(clues.get(tileId(x,z)),x,z);
// A low, flooded hull off the final ferry path. Its open stern remains
// wadeable and does not change a single source navigation or water cell.
export const wreck={x:3008/8,z:100/8,yaw:-.417};
const hullCos=cos(wreck.yaw),hullSin=sin(wreck.yaw);
export function wreckAt(x,z,pad=0){
 const dx=x-wreck.x,dz=z-wreck.z;
 if(abs(dx)>3.4+pad||abs(dz)>2.41+pad)return false;
 const u=dx*hullCos-dz*hullSin,v=dz*hullCos+dx*hullSin;
 return abs(u)<2.52+pad&&abs(v)<.94-.087*u*u+pad
}
export function protectedSite(x,z,story=true){
 const X=x*scale,Y=z*scale,k=tileId(x,z);
 return wreckAt(x,z,.33)||inside(clearings.get(k),x,z)||story&&inside(clues.get(k),x,z)||
   Terrain.reserve(X,Y)||Crossings.at(X,Y,5)||
   (X-265)**2+(Y-221)**2<36**2||
   (x-jeep.x)**2+(z-jeep.z)**2<10||(x-home.x)**2+(z-home.z)**2<3;
}
// The source collision rectangle stops just beyond the planks. Ground
// must keep blending beyond that rectangle. Use every span that can
// reach this tile so the lowest apron survives a joint or a turn.
const aprons=new Map();
for(const span of new Set([...bridges,landing,...[...landings.values()].flat().map(a=>a.span)])){
 const pad=span.r/scale+8.4;
 const x=(span.x+span.u)/16,z=(span.y+span.v)/16;
 indexBox(aprons,{x,z,span},abs(span.x-span.u)/16+pad,abs(span.y-span.v)/16+pad)
}
function approachGap(x,z){
 const at=aprons.get(tileId(x,z));
 let best=Infinity;
 if(at)for(const {span:b} of at){
   const dx=x-b.x/scale,dz=z-b.y/scale;
   const along=dx*b.dx+dz*b.dy,side=abs(dz*b.dx-dx*b.dy);
   const u=max(0,-along,along-b.length/scale),v=max(0,side-b.r/scale);
   best=min(best,u*u+v*v)
 }
 return sqrt(best)
}
const {upland,margin}=watershed(limit,bank,track,noise,protectedSite,approachGap);
// Keep the shallow margins and every bridge end walkable. Only the relief
// between source landmarks is new. Heights are quantised after blending.
export function ground(x,z,b=bank(x,z)){
 if(b<0)return max(-.48,b*.23);
 const n=noise(.19*x+.61,.19*z-.17)-.5,l=noise(.047*x,.047*z)-.5;
 const ridge=1.5*noise(x*.027,z*.027)+l*.62;
 const edge=max(limit.west-x,x-limit.east,limit.north-z,z-limit.south);
 let h=.055+min(b*.2,.42)+smooth(.25,4,b)*(.09+n*.33+l*.63)
   +smooth(3,12,b)*(.25+ridge)+smooth(3,29,edge)*(2.7+ridge*4);
 const X=x*scale,Y=z*scale;
 if(!Districts.index(X,Y)){
   // The starting marsh keeps its exact ground, right up to the border.
   const span=Crossings.at(X,Y,22);
   if(span){
     const u=X-span.x,v=Y-span.y,t=u*span.dx+v*span.dy;
     const d=max(-t,t-span.length,abs(v*span.dx-u*span.dy)-span.r);
     h=mix(min(h,bridgeY-.12),h,smooth(4,22,d))
   }
 }else{
   // The source bank includes fine, pixel-sized details for the reeds.
   // Sample only the broad part of its slope on the landscape grid.
   const dist=max(-180-x,x-300,-202.5-z);
   const away=smooth(0,3.66,dist);
   h+=away*((margin(x,z)-smooth(3,12,b))*(.25+ridge)+upland(x,z))*smooth(.42,1.46,b);
   const gap=approachGap(x,z);
   if(gap<7.72)h=mix(min(h,bridgeY-.12),h,smooth(.47,7.72,gap))
 }
 const local=pads.get(tileId(x,z));
 if(local)for(const p of local){
   const d=max(abs(x-p.x)-p.w,abs(z-p.z)-p.h);
   if(d<p.fade)h=mix(h,.72,(1-smooth(0,p.fade,d))*smooth(.2,p.shore,b))
 }
 if(oldCamp&&x<6&&x> -42&&z< -20&&z> -72){
   const d=max(abs(x-oldCamp.x-.704)-3.917,abs(z-oldCamp.z+.654)-2.872);
   if(d<1.631)h=mix(h,oldCamp.y,(1-smooth(0,1.628,d))*smooth(.21,1.52,b))
 }
 if(foundation&&x>312&&z< -290){
   const p=foundation,side=abs(x-p.x),dz=z-p.z;
   const d=max(side-3.33,-dz-6.48,dz-.58);
   if(d<1.84)h=mix(h,p.y,(1-smooth(0,1.84,d))*smooth(.15,1.87,b));
   if(side<3.32&&dz>-.61&&dz<p.length+1.446&&p.length>.511){
     const flight=p.flight,run=flight?.length??p.length;
     const along=clamp((dz+.03)/(run+.03));
     const grade=flight?along:smooth(0,1,along);
     let slope=mix(p.y,p.landing,grade)+p.exitGrade*max(0,dz-p.length);
     if(flight)slope-=.182*smooth(-.12,.52,dz)*(1-smooth(run-.365,run+.074,dz));
     // Narrow the cut as it reaches the original track. Outside the
     // apron these exact map cells retain their old trail and water tests.
     const bySide=1-smooth(1.08,3.31,side),byEnd=1-smooth(run,p.length+1.43,dz);
     const shoulder=smooth(-.61,-.118,dz)*smooth(.24,1.37,b);
     h=mix(h,slope,bySide*byEnd*shoulder)
   }
 }
 if(z>12&&z<68&&x>13&&x<62){
   const apron=max(abs(x-stallSite.x)-1.7,abs(z-stallSite.z-.54)-1.71);
   const dist=min(hypot(x-265/scale,z-221/scale),hypot(x-jeep.x,z-jeep.z),4.75+apron);
   h=mix(h,.63,(1-smooth(4.75,7,dist))*smooth(0,1.7,b))
 }
 return h
}
export const cell=x=>(floor(x/grid)+.5)*grid;
export const height=(x,z)=>round(ground(cell(x),cell(z))/unit)*unit;
export function floorY(x,z){
 if(foundation&&x>312&&z< -290){
   const {x:u,z:v,y}=foundation;
   const side=abs(x-u),along=z-v;
   const f=foundation.flight;
   if(f&&side<1.18&&along>=-.217&&along<f.length+.23){
     // The player follows a continuous incline through the tread centres.
     // Keep the view level between footfalls instead of snapping to each board.
     const at=clamp((along+.12)/(f.length+.12));
     const top=y+.21-at*f.rise*f.n;
     return mix(ground(x,z),top,(1-smooth(.91,1.18,side))*(1-smooth(f.length,f.length+.23,along)))
   }
   if(along>=-1.86&&along<.36&&side<3.13){
     const step=1-smooth(-.259,.266,along);
     return mix(ground(x,z),y+.21,side<1.09?step:step*(1-smooth(2.94,3.13,side)))
   }
 }
 const stone=stoneLevel(x,z);
 if(stone!==undefined)return stone;
 const sand=barLevel(x,z);
 if(sand!==undefined)return sand;
 if(onLanding(x*scale,z*scale))return max(.025,height(mooring.x/scale,mooring.y/scale))+.187;
 if(deck(x,z))return bridgeY;
 if(wreckAt(x,z))return -.014;
 if(x>30&&x<35&&z>46&&z<56&&steps.some(p=>(x-p.x)**2+(z-p.z)**2<p.r**2))return .12;
 return max(-.38,ground(x,z))
}
if(__DEBUG__)scene.slopeProbe={bank,ground,height,floorY,lodgeSeat,onLodgeWood};
export const obstacle=[];
// Groves form the fixed prefix of the obstacle list. Props, residents
// and camp upgrades follow it.
const trunks=new Map();
let treeCount=0;
export function registerTree(body){
 obstacle.push(body);treeCount++;
 indexBox(trunks,body,body.r+.5)
}
// Only visit the tree's home tile. The collision index repeats trunks
// near tile edges, but each tree must shelter the listener just once.
export function treesNear(x,z,r,list){
 list.length=0;
 for(let i=floor((x-r)/size);i<=floor((x+r)/size);i++)
 for(let j=floor((z-r)/size);j<=floor((z+r)/size);j++){
   const id=i*4096+j,plot=trunks.get(id);
   if(plot)for(const tree of plot){
     if(tree.hidden||tileId(tree.x,tree.z)!==id)continue;
     if((tree.x-x)**2+(tree.z-z)**2<=r*r)list.push(tree)
   }
 }
}
// A span has the same spacing, sag and open bays as the visible timber.
// Keep the original footprint for grounded walkers. A jumping boot can
// land on a cap or on the length of rope between two supports.
export function railTop(x,z,r=.29){
 const span=Crossings.at(x*scale,z*scale,r*scale);
 if(!span||span.approach)return -Infinity;
 const u=x*scale-span.x,v=z*scale-span.y;
 const along=(u*span.dx+v*span.dy)/scale,side=u*span.dy-v*span.dx;
 const length=span.length/scale;
 if(along<=.25||along>=length-.25||abs(abs(side)-span.r+1)>=.65+r*scale||
    boardwalkExit(span,side,along,r))return -Infinity;
 const posts=max(2,round((length-.6)/2.8)),gap=(length-.6)/posts;
 const q=(along-.3)/gap,post=round(q);
 if(abs(q-post)*gap<.12+r*.47){
   const frost=snowy(Land.region(span.x,span.y),span.x/scale,span.y/scale);
   return bridgeY+(frost?.839:post===0||post===posts?.791:.755)
 }
 return bridgeY+.472-.135*sin(PI*(q-floor(q)))
}
// A descending foot can brush the side of a post without landing on it.
// Permit sliding away from the edge, never walking through it from there.
export function closingOnRail(x,z,px,pz,feet){
 if(railTop(x,z)<=feet)return false;
 const b=Crossings.at(x*scale,z*scale,.29*scale);
 const distance=(u,v)=>abs(abs((u*scale-b.x)*b.dy-(v*scale-b.y)*b.dx)-b.r+1);
 return distance(x,z)+1e-6<distance(px,pz)
}
export function blocked(x,z,r=.29,feet=-Infinity){
 if(Terrain.wall(x*scale,z*scale))return true;
 if(railTop(x,z,r)>feet)return true;
 if(r<=.5){
   const near=trunks.get(tileId(x,z));
   if(near)for(const b of near)if(!b.hidden&&(b.x-x)**2+(b.z-z)**2<(b.r+r)**2)return true;
 }
 for(let i=r<=.5?treeCount:0;i<obstacle.length;i++){
  const b=obstacle[i];
  if(b.hidden)continue;
  if(b.w!==undefined){if(abs(b.x-x)<b.w+r&&abs(b.z-z)<b.h+r)return true}
  else if((b.x-x)**2+(b.z-z)**2<(b.r+r)**2)return true;
 }
 return false
}
export function obstacleBetween(o,t){
 const dx=t.x-o.x,dz=t.z-o.z,length=hypot(dx,dz)||.001;
 let first=Infinity;
 function intersect(b){
   if(b.hidden)return;
   const x=b.x-o.x,z=b.z-o.z;
   let u;
   if(b.w!==undefined){
    const x0=(x-b.w)/(dx||1e-9),x1=(x+b.w)/(dx||1e-9);
    const z0=(z-b.h)/(dz||1e-9),z1=(z+b.h)/(dz||1e-9);
    u=max(0,min(x0,x1),min(z0,z1));
    if(u>min(1,max(x0,x1),max(z0,z1)))return;
   }else{
    u=clamp((x*dx+z*dz)/(length*length));
    if((x-dx*u)**2+(z-dz*u)**2>=b.r*b.r)return;
   }
   const y=mix(o.y,t.y,u);
   if(y>=b.floor&&y<=b.top)first=min(first,u*length);
 }
 // The tree index includes trunk radii across tile boundaries, so the
 // sight line only needs the cells spanned by its two endpoints.
 for(let i=floor(min(o.x,t.x)/size);i<=floor(max(o.x,t.x)/size);i++)
  for(let j=floor(min(o.z,t.z)/size);j<=floor(max(o.z,t.z)/size);j++){
   const near=trunks.get(i*4096+j);
   if(near)for(const b of near)intersect(b)
  }
 for(let i=treeCount;i<obstacle.length;i++)intersect(obstacle[i]);
 for(let l=.3;l<length-.06&&l<first;l+=.22){
   const u=l/length,x=o.x+dx*u,z=o.z+dz*u;
   if(mix(o.y,t.y,u)<(deck(x,z)?bridgeY:height(x,z)))return l
 }
 return first
}
