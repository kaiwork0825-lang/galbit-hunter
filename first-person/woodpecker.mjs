import {visitor} from './visitors.mjs';
import {treesNear,sin,cos,abs,min,max,angle,atan2,hypot,hash,PI,tau,smooth,mix,clamp} from './land.mjs';

const sides=[-1,1],onyx=0x191721,slate=0x33313c,cream=0xffefd3,white=0xfff9e9;
const red=0xce2b1d,ember=0xf04a25,feet=0x5b5144;
const unit=.0112;
const pulse=(u,c,r)=>smooth(r,0,abs(u-c));
const roll=[0,.079,.143,.219,.287,.349,.406,.472,.528,.585,.642];
const probe=[0,.478],pull=[0,.692,.999];

function bird(view){
 const {mesh,begin,joint,part:b,end}=visitor(view,'오색딱따구리',82,unit);
 function draw(x,y,z,yaw,t,hit,search,hop,roll,air,stroke,chirp){
   const flip=sin(stroke),angle=.22+.19*hit+.064*hop+.016*sin(t*4.28);
   const pitch=mix(angle,1.477+.081*flip,air);
   begin(x,y,z,yaw,pitch,roll);
   b(0,0,0,7.6,14,7.3,onyx);
   b(0,.9,2.2,6.8,12.4,4.7,cream);
   b(0,2.1,4.1,5.2,8.2,2.3,white);
   b(0,-5.72,2.26,5.93,5.9,4.1,red);
   b(0,-6.03,3.68,4.72,3.95,2.31,ember);
   b(0,-6.5,-.81,6,4.5,5.6,slate);
   // Use the tail as a brace against the bark. Fold it flat in flight.
   joint(0,-4.93,-1.05,-(1.22+.29*hit)*(1-air)-.034*flip);
   b(0,-6.14,0,4.6,14.42,2.81,onyx);
   for(const side of sides)b(2.41*side,-6.23,.34,1.23,11.63,1.84,cream);
   joint(0,4.58,-3.05+1.43*hit+4.39*air,-pitch-.323+.397*hit+.29*air+air*(.11*flip-.118),search,roll*.4);
   const blink=pulse((t+.16*sin(t*.85))%4.75,1.56,.096);
   b(0,3,1,7.18,7,7.7,onyx);
   b(0,3,3.64,6.43,5.64,5.2,cream);
   b(0,6.12,1.5,6.09,2.51,7.65,slate);
   b(0,6.64,4.94,5.39,1.18,2.03,white);
   b(0,4.62,-2.23,6.78,2.63,2.58,red);
   b(0,4.43,-3.38,4.93,1.47,1.01,ember);
   b(0,.166,5.15,4.88,4.06,2.39,white);
   for(const side of sides){
     b(3.55*side,2.56,2.15,.79,4.63,6.08,cream);
     b(3.65*side,4.12,1.74,1.09,1.49,7.31,onyx);
     b(3.84*side,1.36,2.29,1.09,1.16,5.49,onyx,0,0,.04*side);
     b(3.55*side,1.78,.73,1.14,4.24,1.59,onyx,-.41);
     b(3.99*side,3.8,4.12,.76,1.93-1.62*blink,1.82,0x100e12);
     if(blink<.41)b(4.41*side,4.23,4.56,.205,.55,.57,white)
   }
   b(0,2.82,7.27,2.43,1.74,3.51,0x494754);
   b(0,2.69,9.39,1.46,.98,1.64,onyx);
   b(0,1.86-.71*chirp,7.26,1.96,.83,3.45,0x71685c,.19*chirp-.044);
   for(const side of sides){
     // The black primaries open in a fan. White shoulder patch and paired
     // tips stay fixed to their own wing during the downstroke.
     const beat=air*(1.48+.93*flip);
     joint(side*3.3,3.81,-.16,.18*(1-air),side*.11*air,side*beat);
     b(side*.6,-4.88,-.36,2.13,10.61,5.26,slate);
     b(side*1.17,-2.95,.25,1.73,6.28,4.65,onyx);
     b(side*1.6,-1.97,.39,1.26,4.73,3.76,white);
     b(side*1.65,-4.35,-.48,1.26,2.06,2.33,cream);
     for(let j=0;j<4;j++){
       const l=7.34-j*.71+air*(4.33-j*.61),dz=j*1.16-2.54;
       b(side*1.26,-5.91-l/2,dz,1.28,l,1.46,onyx,.035*j,0,.056*side);
       b(side*1.72,-6.72-.59*(j%2),dz,.61,1.24,1.12,cream);
       if(j<3)b(side*1.82,-8.91-.63*(j%2),dz,.61,1.12,1.04,white)
     }
     joint(side*2.15,-2.53+hop*side,3.23,.69*air);
     const foot=8.14+.93*hit;
     b(.33*side,-.86,1.44,1.6,1.68,4.71,slate,.47);
     b(.38*side,-1.16,foot-2.37,1.34,1.28,5.25,feet,-.3);
     b(.34*side,-.63,foot,1.21,4.08,1.22,feet);
     b(1.13*side,.09,foot+.15,.81,2.48,1.16,onyx)
   }
   end(air>.08?'fly':hit>.04?'drum':hop>.13?'climb':'listen')
 }
 return {draw,mesh}
}

// Use a face of the lowest trunk section so both feet and the chisel
// remain in contact even on a stepped hillside. Never reserve a new tree.
export function woodpecker(view,game,emit){
 const {s,c}=game,{draw,mesh}=bird(view),data=mesh.userData;
 const trees=[];
 let site,other,from,last=-1,px,pz,shots,scan=0,beat=0,next=0,hops=0,hopTime=-1;
 let spacing=roll,series=0,firstTap=0,heard=-10;
 let flying=false,started=0,duration=0,hush=0,call=-100,quiet=0;
 function choose(escape){
   const center=escape?site:s;
   treesNear(center.x,center.z,escape?13:19,trees);
   let best=Infinity,perch;
   for(const a of trees){
     if(a.wood!==2||a.h<10.6||a.hidden||Districts.index(a.x*8,a.z*8)!==2||a===site?.tree)continue;
     const u=s.x-a.x,v=s.z-a.z,r=hypot(u,v),flight=hypot(center.x-a.x,center.z-a.z);
     if(r<3.9||escape&&(r<6.1||flight<4||r<.87*hypot(site.x-s.x,site.z-s.z)))continue;
     const seed=hash(a.x*8+415,a.z*8-122);
     const score=(escape?flight:r)+seed*2.24;
     if(score>=best)continue;
     // Prefer the profile of a bird on the near corner of the trunk.
     const side=min(abs(u),abs(v))>.29*r;
     const east=(abs(u)>abs(v))!==side,dx=east?Math.sign(u):0,dz=east?0:Math.sign(v);
     const gap=a.rad*1.08+.112;
     perch={tree:a,x:a.x+gap*dx+(east?0:Math.sign(u)*a.rad*.51),z:a.z+gap*dz+(east?Math.sign(v)*a.rad*.51:0),y:a.y+min(1.78+seed*.72,.1875*a.h-.61),yaw:atan2(-dx,-dz),seed};
     best=score
   }
   return perch
 }
 function land(at,t,first){
   site=at;flying=false;data.tree=site.tree;data.echo=null;
   spacing=roll;series=0;
   beat=0;next=t+(first?1.56+site.seed*.69:3.6+site.seed*2);hops=0;hopTime=t-2;
   started=t;hush=t+.71
 }
 return (t,night,rain)=>{
   const here=Districts.index(s.x*8,s.z*8)===2;
   const reset=last<0||t<last||hypot(s.x-px,s.z-pz)>7;
   const shot=!reset&&s.shots>shots;
   last=t;px=s.x;pz=s.z;shots=s.shots;
   mesh.visible=false;
   const dark=night>.46||rain>.59;
   if(reset||c.tutorial||site&&(site.tree.hidden||hypot(s.x-site.x,s.z-site.z)>28)){
     site=null;scan=t;quiet=0;flying=false
   }
   if(!site&&here&&Districts.open(c,2)&&!dark&&!c.tutorial&&t>=max(scan,quiet)){
     const perch=choose(false);if(perch)land(perch,t,true);
     scan=t+.6
   }
   if(!site){data.state='hidden';return}
   const d=hypot(site.x-s.x,site.z-s.z);
   const alarm=shot||dark||d<3.1+s.run*4.6+s.walk*1.8-(s.crouch||s.track?1.14:0);
   const y=site.y+hops*.134;
   if(!flying&&(t>hush||shot)&&(alarm||t-started>26+site.seed*14)){
     from={...site,y};other=choose(true);
     if(!other||dark){
       const a=atan2(site.x-s.x,site.z-s.z);
       other={x:site.x+sin(a)*16,z:site.z+cos(a)*16,y:y+7}
     }
     flying=true;started=t;
     duration=.64+hypot(other.x-site.x,other.z-site.z)*.112;
     if(!dark){emit('chip',site.x,site.z);call=t}
     if(shot)quiet=t+11
   }
   if(flying||t-heard>.92)data.echo=null;
   if(flying){
     const age=t-started,f=clamp(age/duration);
     if(f>=1){
       if(!other.tree){site=null;quiet=max(quiet,t+6.12);return}
       land(other,t,false)
     }else{
       const u=.62*smooth(0,1,f)+.38*f;
       const yaw=atan2(other.x-from.x,other.z-from.z);
       const outward=smooth(0,.18,f),landing=smooth(.84,1,f);
       const facing=from.yaw+outward*angle(yaw-from.yaw)+landing*angle((other.yaw??yaw)-yaw);
       const a=sin(PI*f),arc=1.21*a-.32*sin(tau*f)+.087*sin(5*PI*f)*a;
       const air=outward*(1-landing);
       draw(mix(from.x,other.x,u),mix(from.y,other.y,u)+arc,mix(from.z,other.z,u),
         facing,t,0,0,0,.27*air*sin(tau*f),air,age*39+.43*sin(22*age),pulse(t-call,.06,.06));
       return
     }
   }
   let hit=0;
   if(t>=next){
     const age=t-next;
     if(beat<spacing.length&&age>=spacing[beat]){
       while(beat<spacing.length&&age>=spacing[beat])beat++;
       const gain=(1.247-.047*beat)*(.915+.085*sin(beat*7));
       const tap=emit(spacing===roll?'tapBark':'probeBark',site.x,site.z,gain);
       // Keep only contacts already heard. A flight or a missed frame
       // must not add a hypothetical ending to the pictured roll.
       if(tap?.at!=null){
          if(!data.echo||!data.echo.notes.length||tap.at-firstTap>1.45){
             data.echo={v:1,bird:'drum',notes:[]};firstTap=tap.at
          }
          data.echo.notes.push([Math.round((tap.at-firstTap)*1000),tap.id,tap.rate,gain]);
          heard=t
       }
       data.lastPeck=spacing===roll?'roll':'probe';
       data.taps=(data.taps||0)+1
     }
     if(beat)hit=pulse(age,spacing[beat-1]+.014,.037);
     if(age>1.42){
       next=t+(spacing===roll?4.24:2.56)+2.817*(.5+.5*sin(7.36*t));beat=0;
       spacing=[roll,probe,pull,roll,probe][++series%5];
       if(hops<3){hops++;hopTime=t}
     }
   }
   const leap=t-hopTime,hop=pulse(leap,.109,.109);
   const lift=site.y+.134*(hops-1+smooth(0,.212,leap))+.06*hop;
   const glance=sin(.89*t+site.seed*23)*.56+.32*cos(t*2.33);
   const yaw=site.yaw,back=.012*hop;
   draw(site.x-sin(yaw)*back,lift,site.z-cos(yaw)*back,yaw,t,hit,beat?0:glance,
     hop,.033*sin(t*1.61),0,0,0)
 }
}
