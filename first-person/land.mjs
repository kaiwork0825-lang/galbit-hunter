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
const area=Districts.areas[0];
const locals=Villagers.folks.filter(p=>p.zone===0);
const camps=(window.expeditionView?.scene.journey||Journey.create({},{})).camps.filter(p=>!Districts.index(p.x,p.y)).map(fromMap);
export const limit={west:area.l/scale,east:(area.r-.01)/scale,north:area.t/scale,south:(area.b-20)/scale};
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const bank=(x,z)=>Marsh.shore(x*scale,z*scale)/scale;
export const bridges=Crossings.spans.filter(b=>!Districts.index(b.x,b.y));
export const falls=Terrain.falls.filter(f=>!Districts.index(f.x,f.y));
export const deck=(x,z)=>!!Crossings.at(x*scale,z*scale);
export const bridgeY=.54;
export const wet=(x,z)=>Marsh.wet(x*scale,z*scale);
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
export function protectedSite(x,z){
 const X=x*scale,Y=z*scale;
 return Journey.clearing(X,Y)||Terrain.reserve(X,Y)||Crossings.at(X,Y,5)||
   (X-265)**2+(Y-221)**2<36**2||yard(x,z)<6.6||
   locals.some(v=>(v.x-X)**2+(v.y-Y)**2<9**2)||
   (X-Discoveries.list[0].x)**2+(Y-Discoveries.list[0].y)**2<14**2||
   (x-jeep.x)**2+(z-jeep.z)**2<10||(x-home.x)**2+(z-home.z)**2<3;
}
// The station and the three residents share one level courtyard.
export const yard=(x,z)=>max(abs(x-house.x),abs(z-house.z-1.5));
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
 if(Crossings.at(X,Y,4))h=min(h,bridgeY-.12);
 // Flatten the tent pads and blend back into the hills beyond the lodge.
 for(const p of camps){
   const d=max(abs(x-p.x),abs(z-p.z+1.25));
   if(d<9)h=mix(h,.72,(1-smooth(5,9,d))*smooth(.2,2,b))
 }
 if(z>12&&z<68&&x>13&&x<62){
   const dist=min(hypot(x-265/scale,z-221/scale),hypot(x-jeep.x,z-jeep.z));
   h=mix(h,.63,(1-smooth(4.75,7,dist))*smooth(0,1.7,b))
   h=mix(h,.72,(1-smooth(6.5,12,yard(x,z)))*smooth(0,1.2,b))
 }
 return h
}
export const cell=x=>(floor(x/grid)+.5)*grid;
export const height=(x,z)=>round(ground(cell(x),cell(z))/unit)*unit;
export function floorY(x,z){
 if(deck(x,z))return bridgeY;
 if(x>30&&x<35&&z>46&&z<56&&steps.some(p=>(x-p.x)**2+(z-p.z)**2<p.r**2))return .12;
 return max(-.38,ground(x,z))
}
export const obstacle=[];
export function blocked(x,z,r=.29){
 if(Terrain.wall(x*scale,z*scale))return true;
 const span=Crossings.at(x*scale,z*scale,r*scale);
 if(span){
  const u=x*scale-span.x,v=z*scale-span.y;
  const along=u*span.dx+v*span.dy,side=abs(v*span.dx-u*span.dy);
  if(along>2&&along<span.length-2&&abs(side-span.r+1)<.65+r*scale)return true;
 }
 for(const b of obstacle){
  if(b.w!==undefined){if(abs(b.x-x)<b.w+r&&abs(b.z-z)<b.h+r)return true}
  else if((b.x-x)**2+(b.z-z)**2<(b.r+r)**2)return true;
 }
 return false
}
export function obstacleBetween(o,t){
 const dx=t.x-o.x,dz=t.z-o.z,length=hypot(dx,dz)||.001;
 let first=Infinity;
 for(const b of obstacle){
   const x=b.x-o.x,z=b.z-o.z;
   let u;
   if(b.w!==undefined){
    const x0=(x-b.w)/(dx||1e-9),x1=(x+b.w)/(dx||1e-9);
    const z0=(z-b.h)/(dz||1e-9),z1=(z+b.h)/(dz||1e-9);
    u=max(0,min(x0,x1),min(z0,z1));
    if(u>min(1,max(x0,x1),max(z0,z1)))continue;
   }else{
    u=clamp((x*dx+z*dz)/(length*length));
    if((x-dx*u)**2+(z-dz*u)**2>=b.r*b.r)continue;
   }
   const y=mix(o.y,t.y,u);
   if(y>=b.floor&&y<=b.top)first=min(first,u*length);
 }
 for(let l=.3;l<length-.06&&l<first;l+=.22){
   const u=l/length,x=o.x+dx*u,z=o.z+dz*u;
   if(mix(o.y,t.y,u)<(deck(x,z)?bridgeY:height(x,z)))return l
 }
 return first
}
