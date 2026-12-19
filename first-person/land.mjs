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
export const grid=.4,unit=.09,waterY=0;
export const home={x:-.42,z:1.6},jeep={x:-4.75,z:4.2},house={x:12.5,z:-23.25};
export const meadow={x:-4.95,z:-14.45};
export const bridgeX=z=>-.31-.122*(z+2);
export const deck=(x,z)=>z<=-1.52&&z>=-11.88&&abs(x-bridgeX(z))<1.32;
export const river=x=>-5.91+sin(x*.212-.53)*1.32+.47*sin(.53*x)+1.7*sin(x*.103);
export const width=x=>3.22+sin(.39*x)*.42+3*exp(-((x+17)**2)/73)+2.4*exp(-((x-21)**2)/48);
export const bank=(x,z)=>abs(z-river(x))-width(x);
export const limit={west:-46,east:46,north:-61,south:26};
export const path=z=>z<-12?bridgeX(-12)+.54*(z+12)+1.42*sin((z+12)*.28):z>0?-.6-.32*z:bridgeX(z);
export function track(x,z){
 const fork=x>.55?abs(z+12+x*.59+sin(x*.54)*.8):99;
 const bay=z>-.8?max(0,hypot(x+3,z-4)-3.25):99;
 return min(abs(x-path(z)),fork,bay);
}
export function ground(x,z){
 const b=bank(x,z);
 const f=smooth(-.3,3.5,b);
 const n=noise(.19*x+.61,.19*z-.17)-.5,l=noise(.047*x,.047*z)-.5;
 const edge=max(abs(x)*.87,-z-14,z+11);
 let h=.015+clamp(b*.162,-.49,.37)+f*(.18+n*.36+l*.74);
 h+=smooth(15,49,edge)*(.82+noise(x*.061-1,z*.078)*4.4+1.3*l);
 h+=smooth(34,51,edge)*3;
 h+=2.4*exp(-((x-24)**2+(z+20)**2)/49)+1.65*exp(-((x+21)**2+(z+29)**2)/75);
 h=mix(h,.77,1-smooth(5,9,hypot(x-house.x,z-house.z)));
 if(z>=-13&&z<=-.22)h=mix(h,clamp(h,-.5,.42),1-smooth(1.6,3,abs(x-bridgeX(z))));
 if(z>-.5)h=mix(h,.52,1-smooth(2.9,5.3,hypot(x-jeep.x,z-jeep.z)));
 return h;
}
export const cell=x=>(floor(x/grid)+.5)*grid;
export const height=(x,z)=>round(ground(cell(x),cell(z))/unit)*unit;
export const bridgeY=.49;
export function floorY(x,z){
 if(deck(x,z))return bridgeY;
 if(abs(x-house.x)<3.14&&z>house.z+2.2&&z<house.z+3.76)return .99;
 return max(-.38,ground(x,z))
}
export const wet=(x,z)=>!deck(x,z)&&height(x,z)<=0;
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const crossing=(x,z)=>z<-.7&&z>-12.8&&abs(x-bridgeX(z))<1.93;
export const protectedSite=(x,z)=>crossing(x,z)||hypot(x-house.x,z-house.z)<5.5||hypot(x-jeep.x,z-jeep.z)<3.1||hypot(x-home.x,z-home.z)<2.4||hypot(x-meadow.x,z-meadow.z)<2.45;
export const clues=[
 {x:-.68,z:-.99,kind:'print',name:'넓은 발굽',line:'앞발 자국이 깊어. 다리를 건넜어.'},
 {x:.39,z:-12.55,kind:'print',name:'젖은 발굽',line:'물기가 남아 있네. 왼쪽 풀숲으로 갔어.'},
 {x:-2.36,z:-14.34,kind:'hair',name:'흰 털과 금빛 털',line:'옆구리에 흰 별무늬가 있는 수사슴이야.'}
];
export const obstacle=[];
export function blocked(x,z,r=.29){
 if(z<-1.77&&z>-11.62&&abs(abs(x-bridgeX(z))-1.18)<.066+r)return true;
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
