import {visitor} from './visitors.mjs';
import {skyState} from './ephemeris.mjs';
import {CROWN,WOOD,tint} from './blocks.mjs';
import {abs,angle,atan2,cos,damp,height,hypot,max,min,mix,rng,sin,smooth,tau} from './land.mjs';

const iron=0x423738,ink=0x301f19,bark=0x693b25,oak=0x91512e,
   ash=0xd39753,wax=0xffbd3a,honey=0xdd7613,flax=0xf2d297;
const colors=[0x976332,0xa5652b,0xae7537,0xc08440,0xd59748];
const sides=[-1,1];
export function apiary(view,node,s,b,post,solid){
 const {x:X,y:Y,z:Z}=node.position,r=rng(6717),flowers=[],doors=[];
 const box=(x,y,z,w,h,d,c)=>b.brick(x,y,z,w,h,d,c,WOOD,true);
 // Three removable supers sit on separate four-legged stands. The
 // shortest hive exposes the split lid to a standing hunter.
 for(let i=-1;i<=1;i++){
   const x=i*1.77,z=i?-.24:.434,depth=z+.59,tiers=i<0?4:i===0?2:3;
   const lip=.393+tiers*.313;
   for(const j of sides)for(const k of sides)post(x+j*.495,z+.434*k,.381,.161);
   box(x,.324,z,1.478,.071,1.253,bark);
   for(let j=0;j<tiers;j++){
     const y=.393+j*.313,wood=colors[2+j+(i===-1?-1:0)];
     box(x,y,z,1.394,.302,1.161,wood);
     box(x,y,z,1.421,.048,1.181,tint(wood,.61));
     for(const side of sides){
       for(let k=0;k<3;k++){
         const c=k%2===0?oak:wood;
         box(x+side*.63,y+.056+k*.081,depth-.012,.141,.078,.037,c)
       }
       box(x+side*.699,y+.121,z,.05,.074,.345,bark);
       box(x+side*.705,y+.193,z,.064,.051,.369,ash)
     }
     if(j>0){
       box(x,y+.155,depth-.004,.366,.058,.045,bark);
       box(x,y+.194,depth+.024,.349,.054,.064,flax)
     }
   }
   box(x,.489,depth,.684,.127,.045,ink);
   box(x,.465,depth+.111,.923,.061,.338,oak);
   box(x,.456,depth+.274,.917,.068,.027,ash);
   doors.push({x,y:.589,z:depth+.066});
   box(x,lip-.015,z,1.542,.142,1.332,iron);
   box(x,lip+.078,z,1.581,.067,1.369,bark);
   for(let j=-3;j<=3;j++)box(x+j*.219,lip+.143,z,.213,.051,1.292,
      i===0?j%2?0xc78a50:0xc1874c:i<0?j%2?0x496860:0x4b716a:j%2?0x9d4d33:0xa8502d);
   // Small enamel plates, fixed with brass nails.
   for(const side of sides)box(x+.667*side,lip+.033,z+.666,.061,.057,.015,ash);
   box(x-.439,lip-.286,depth+.008,.26,.237,.032,i<0?0x396152:i>0?0x98412b:0x4e5961);
   for(let j=0;j<=i+1;j++)box(x-.439+.061*(j-(i+1)*.5),lip-.236,depth+.026,.027,.137,.018,flax);
   if(!i){
     // Claw grooves continue over the rim, exposing lighter raw wood.
     for(let j=-1;j<=1;j++){
       for(let k=0;k<10-2*abs(j);k++){
         const u=x+j*.153+.046*k-.103,v=z+.604-.103*k;
         const w=k>6?.038:.061;
         box(u,lip+.193,v,w+.042,.013,.129,flax);
         box(u-.009,lip+.202,v+.012,w,.012,.122,ink)
       }
       for(let k=0;k<3-abs(j);k++){
         const u=x+j*.149-.14-.034*k;
         box(u,lip+.102-.064*k,z+.686,.081,.067,.024,ash);
         box(u-.009,lip+.097-.064*k,z+.703,.044,.062,.013,ink)
       }
     }
   }else{
     box(x+.225,lip+.188,z-.121,.484,.147,.307,0x655952);
     box(x+.271,lip+.295,z-.142,.321,.093,.276,0x8b8370)
   }
   if(i===1){
     // A squirrel has opened a seam. Sealed cells and fresh honey.
     box(x+.337,1.004,depth,.282,.124,.047,ink);
     for(let j=0;j<3;j++)for(let k=0;k<4-j;k++){
       const u=x+.213+k*.072+j*.03,y=1.022-j*.064;
       box(u,y,depth+.043,.074,.072,.063,wax);
       box(u,y+.011,depth+.077,.048,.044,.012,honey)
     }
     for(const [u,h] of [[.284,.174],[.4,.093]]){
       box(x+u,.941-h,depth+.073,.034,h,.038,honey);
       box(x+u,.907-h,depth+.073,.057,.057,.053,wax)
     }
   }
   solid(x,z,.746,.621,lip+.202)
 }
 // A late patch of wild asters. Nectar stops share the exact centre of
 // each flower. Bees never target the player or pass through the boxes.
 for(const [u,v] of [[-2.55,1.12],[-1.14,1.57],[.998,1.854],[1.832,1.12],[-1.98,2.469]]){
   for(let j=0;j<7;j++){
     const x=u+(r()-.5)*.766,z=v+(r()-.5)*.627,base=height(X+x,Z+z)-Y;
     if(base+Y<.158)continue;
     const y=base+.38+r()*.449;
     b.brick(x,base-.037,z,.026,y-base+.061,.026,0x466035,CROWN,true);
     for(const sign of sides)b.blade(x,y-.251+.087*sign,z,.077,.12,.77,.192*sign,.023,0x7d8e32,.041,CROWN);
     const tone=r()<.33?0xedce9f:r()<.5?0xd7ace9:0xe4d7c7;
     b.brick(x,y,z,.154,.035,.071,tone,CROWN,true);
     b.brick(x,y+.004,z,.081,.036,.153,tone,CROWN,true);
     b.brick(x,y+.036,z,.062,.039,.064,wax,CROWN,true);
     flowers.push({x,y:y+.113,z})
   }
 }
 return workers(view,node,s,doors,flowers,r)
}

function workers(view,node,s,doors,flowers,r){
 const {x:X,y:Y,z:Z}=node.position;
 const swarm=visitor({scene:node},'마지막 꿀을 모으는 벌',12*13,1);
 const {begin,joint,part,end}=swarm;
 const pop=Array.from({length:12},(_,i)=>({
   id:i,door:doors[i%3],phase:r()*tau,span:6.31+3.15*r(),lag:r(),lift:.468+r()*.695,
   heading:0,active:true,returning:0,shelter:false,restart:0,wait:0,target:{x:0,y:0,ambient:true}
 }));
 const bezier=(a,b,c,f)=>mix(mix(a,b,f),mix(b,c,f),f);
 let last=-1,next=0;
 function waypoint(h,idx){
   const i=idx*7+h.id*17;
   const dst=flowers[(i%flowers.length+flowers.length)%flowers.length];
   return dst||flowers[0]
 }
 return t=>{
   const step=t-last,reset=last<0||step>.6||step<0,dt=reset?0:step;
   const distance=hypot(s.hero.x/8-X,s.hero.y/8-Z);
   if(distance>19){swarm.mesh.visible=false;last=-1;return}
   last=t;if(reset)next=t+.39;
   const weather=s.weather;
   const forage=skyState(s).sunHeight>.039&&weather.rain<.19&&weather.snow<.2&&weather.wind<.87;
   begin(0,0,0);
   let nearest=7,closest,feeding=0,away=0;
   for(const h of pop){
     const door=h.door;
     if(reset){h.returning=forage?0:1;h.idx=null;h.active=forage;h.shelter=!forage;h.wait=t}
     if(!forage){h.shelter=true;if(h.returning>=1)continue}
     if(!h.active&&forage){
       if(h.shelter){h.shelter=false;h.restart=t+.024+.531*h.phase}
       if(t<h.restart)continue;
       h.lag=.0015-t/h.span;
       h.returning=0;h.active=true;h.idx=null
     }
     const cycle=t/h.span+h.lag,idx=Math.floor(cycle);
     if(h.idx!==idx){
       h.dst=waypoint(h,idx);h.idx=idx
     }
     // Leave the entrance end-on before crossing the face of another hive.
     const u=cycle-idx,f=smooth(.035,.387,u)-smooth(.614,.964,u);
     const bloom=h.dst,wing=h.phase+t*11.42;
     const aloft=sin(f*Math.PI);
     const side=.219*sin(h.phase+t*4.81),arc=h.lift+.071*sin(wing);
     let x=bezier(door.x,door.x+side,bloom.x,f)+.087*sin(wing*.71)*aloft;
     let z=bezier(door.z,max(door.z+.827,bloom.z+.441),bloom.z,f)+.153*cos(.47*wing)*aloft;
     let y=mix(door.y,bloom.y,f)+arc*aloft;
     const carrying=u>.488;
     let visiting=u>.386&&u<.616;
     if(!forage||h.returning>0){
       if(!h.returning){h.homeX=x;h.homeY=y;h.homeZ=z}
       h.returning=min(1,h.returning+dt*(.41+.051*sin(h.phase)));
       if(h.returning>=1){h.active=false;h.shelter=true;continue}
       const k=smooth(0,1,h.returning);
       x=bezier(h.homeX,door.x,door.x,k);
       y=mix(h.homeY,door.y,k)+.496*sin(k*Math.PI);
       z=bezier(h.homeZ,max(door.z+.757,h.homeZ+.114),door.z,k);
       visiting=false
     }
     const dx=x-h.x,dz=z-h.z,direction=atan2(dx,dz);
     if(reset||h.x==null)h.heading=atan2(bloom.x-door.x,bloom.z-door.z);
     else if(dt>0&&hypot(dx,dz)>.00014)h.heading+=damp(0,angle(direction-h.heading),13,dt);
     h.x=x;h.y=y;h.z=z;h.target.x=(x+X)*8;h.target.y=(z+Z)*8;
     const d=hypot(view.eye.position.x-X-x,view.eye.position.y-Y-y,view.eye.position.z-Z-z);
     const approach=dt>0&&h.dist!=null?(h.dist-d)/dt:0;
     h.dist=d;
     const flutter=visiting?.05+.133*sin(wing*.69):.7+.379*sin(t*79.24+h.phase);
     if(visiting)feeding++;
     if(aloft>.27||h.returning){
       away++;
       // Give voice to a passing bee, not the whole hive on a timer.
       if(d<nearest&&t>h.wait&&approach>.32&&aloft>.49){nearest=d;closest=h}
     }
     if((u<.018||u>.976)&&!h.returning||d<.24||d>16)continue;
     const k=.012*smooth(.24,.69,d)*smooth(16,10,d)*(h.returning?smooth(1,.93,h.returning):smooth(.018,.032,u)*smooth(.976,.962,u));
     const pitch=visiting?.59:.21*sin(wing*.39);
     joint(x,y,z,pitch,h.heading,.16*sin(wing*.45)*aloft);
     const piece=(u,v,w,a,b,c,col,roll=0)=>part(k*u,k*v,k*w,k*a,k*b,k*c,col,0,0,roll);
     piece(0,0,0,3.68,3.26,6.67,0x36211a);
     piece(0,.23,3.45,3.17,2.74,2.04,ink);
     piece(0,.19,-3.61,2.38,2.53,1.31,honey);
     piece(0,0,-2.02,3.82,3.47,1.34,wax);
     piece(0,.174,.621,3.86,3.17,1.21,0xe69226);
     for(const side of sides){
       if(carrying)piece(side*1.754,-1.147,-.703,1.38,1.513,1.721,0xfa9c21);
       piece(side*1.466,.246,4.078,.68,1.31,1.12,0x251c1c);
       piece(side*(1+1.93*cos(flutter)),1.213+1.84*sin(flutter),-.096,3.923,.435,2.364,0xe9efdf,side*flutter)
     }
   }
   if(t>=next&&closest&&nearest<4.91){
     const h=closest;
     MarshAudio.grove('bee',h.x+X,h.z+Z,(.33+.73*smooth(4.91,1.18,nearest))*(forage?1:.56),h.target);
     h.wait=t+4.22;next=t+.897+r()*1.14
   }
   end({feeding,away,forage})
 }
}
