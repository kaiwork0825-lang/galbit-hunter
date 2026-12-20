import {sin,cos,smooth,hash,hypot} from './land.mjs';
import {skyState} from './ephemeris.mjs';

// A passage takes place in the world, independent of the direction of the
// lens. Once in flight the formation never follows the observer.
export function flyway(game,mesh,cube,emit){
 const {s,c}=game;
 mesh.name='기러기 떼';
 // Haze between elevated birds and the lens is thinner than
 // the low mist of the river and the far shore.
 mesh.material.fog=false;
 const info=mesh.userData;
 let route,previous=-1,call=-1;
 function flight(t,stage){
   const scene=stage||c,observer=stage?{x:stage.hero.x/8,z:stage.hero.y/8}:s;
   if(stage)t+=3.51;
   const index=Math.floor((t+5)/93),age=t+5-index*93;
   const {hour,night,day}=skyState(scene);
   if(!route||route.index!==index||t<previous||t-previous>32||day!==route.day||!!stage!==route.title){
     const morning=hour<.5,side=morning?1:-1;
     const seed=hash(index+5,day+21);
     route={index,day,title:!!stage,x:observer.x+side*(30+seed*5),z:observer.z,dx:side*.116,dz:side,
       y:10.8+seed*2.7,n:7+Math.floor(seed*5),seed};
     call=-1
   }
   previous=t;
   const a=route;
   const strength=smooth(.58,.24,night)*smooth(.8,.36,scene.weather.rain+scene.weather.snow);
   info.state='away';
   if(age>27||strength<.006)return;
   // Outstretched neck and feet, tapered outer primaries. Flex the
   // wrist behind the elbow on the upstroke and alternate with glides.
   const along=(age-11)*7.85;
   const callTime=age<8.68?0:age<10.09?1:age<13.4?2:age<15.23?3:4;
   const wing=0x433939,quill=0x302830,buff=0x92816e,neck=0x483735;
   for(let i=0;i<a.n;i++){
     const row=(i+1)>>1,side=(i%2?1:-1);
     const tail=along-row*2.52+.37*sin(i+t*.74);
     const across=side*row*2.36+.33*sin(1.43*i+.67*t);
     const x=a.x+across+a.dx*tail+1.6*cos(tail*.041),z=a.z+a.dz*tail;
     const distance=hypot(x-observer.x,z-observer.z);
     const k=strength*smooth(82,49,distance)*(.92+.2*hash(i,77));
     if(k<.02)continue;
     const beat=t*(12.2+hash(i,9)*1.85)+i*5.5;
     const glide=smooth(.14,.81,cos(t*.93+i*.57+3.2));
     const flap=(1-glide)*.78*sin(beat)+.13;
     const y=a.y+.3*row+.46*sin(t*.81+i*3.78)-.064*flap+.035*tail;
     const roll=sin(.52*t+i*.39)*.124;
     if(i===0){
       info.x=x;info.y=y;info.z=z;info.state=glide>.78?'glide':'fly'
     }
     if(i===[0,2,3,0,5][callTime]&&callTime&&call!==callTime){
       if(distance<60&&age<17)emit('geese',x,z,(callTime%2?1.08:.76)*strength);
       call=callTime
     }
     const build=(u,v,d,w,h,l,color,bend=0,pitch=0)=>{
       cube(mesh,x+k*(u+d*a.dx*a.dz),y+k*v,z+k*d*a.dz,w*k,h*k,l*k,color,pitch*a.dz,0,bend)
     };
     build(0,0,0,.27,.221,.61,wing);
     build(0,-.079,.04,.22,.124,.47,buff);
     build(0,.017,-.36,.242,.084,.224,quill,0,.135);
     build(0,.089,.42,.112,.109,.42,neck,0,-.168);
     build(0,.132,.63,.146,.15,.186,quill);
     build(0,.123,.756,.093,.068,.108,0xb78045);
     for(const j of [-1,1]){
       const elbow=flap+roll*j;
       const wrist=elbow-.19-(1-glide)*.38*cos(beat);
       const u=.096+.48*cos(elbow),v=.08+.48*sin(elbow);
       build(j*(.096+.24*cos(elbow)),.08+.24*sin(elbow),.026,.51,.081,.33,wing,elbow*j);
       build(j*(u+.192*cos(wrist)),v+.192*sin(wrist),-.051,.425,.058,.275,quill,wrist*j);
       build(j*(u+.453*cos(wrist)),v+.453*sin(wrist),-.123,.19,.042,.193,quill,(wrist+.092)*j)
     }
   }
 }
 return flight
}
