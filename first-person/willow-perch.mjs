import {T,V,vox,group} from '../art/hunter/voxel.mjs';
import {PI,sin,cos,abs,min,max,mix,round,smooth} from './land.mjs';

// Two articulated birds on one sloping shoot. The model faces local +Z.
// Both toe sets stay on the bark while the breast, bill and mantle move.
const scale=.0056;
const shape=(p,name,x=0,y=0,z=0)=>vox(p,name,x,y,z);
const pulse=(x,mid,w)=>smooth(w,0,abs(mid-x));
const signs=[-1,1];
function bird(pair,hen){
 const body=group(pair,hen?'주홍빛 아랫부리':'검은 부리');
 const waist=group(body,'배',0,6,0);
 const chest=shape(waist,'주황색 가슴깃');
 chest.b(-4,-3,-8,4,5,7,'d56821',2).b(-5,-2,-6,5,5,6,'d97825',2)
   .b(-4,-2,2,4,6,8,'f89632',1).b(-4,-1,-9,4,7,2,'0879a0',1)
   .b(-3,6,-8,3,8,2,'04b9cc',1).b(-2,7,-6,2,8,1,'46d3dd')
   .b(-3,3,4,3,8,8,'fff7da').b(-3,-3,-10,3,1,-6,'b55822').build();
 const tail=shape(waist,'짧은 꽁지',0,1.9,-6)
   .b(-3,-1,-9,3,1,0,'164f81',1).b(-2,0,-9,2,2,0,'1495be').build();
 const legs=shape(body,'가지에 감긴 발');
 for(const side of signs){
   const i=side*2;
   legs.b(i,0,-1,i+1,4,1,'b5411c').b(i,0,-2,i+1,1,3,'e65d20')
    .b(i-1,0,1,i+1,1,2,'ee8235').b(i,-1,2,i+1,0,3,'ca4a19')
 }
 const feet=legs.build();
 const wings=signs.map(side=>{
   const wing=group(waist,'접히는 날개',4.38*side,4.61,1.4);
   const s=shape(wing,'푸른 날개덮깃');
   s.b(-1,-5,-8,1,1,4,'0d537e',1)
    .b(-1,-4,-12,1,0,-4,'164e74',1)
    .b(-1,-3,-14,1,-1,-9,'183d63').b(-1,-2,-8,1,1,2,'0c7d9a',1);
   const j=side<0?-2:1;
   for(let k=0;k<4;k++)s.at(j,-1-(k%2),-k*2,'27bcd1');
   s.at(j,-3,-1,'599ea9').at(j,-3,-5,'309bbb').build();
   return wing
 });
 const head=group(waist,'귀덮깃',0,6,4);
 const cap=shape(head,'비취색 머리와 흰 목');
 cap.b(-5,-4,-5,5,5,5,'0b5071',2)
    .b(-6,-2,-4,6,4,4,'0a5784',1)
    .b(-4,4,-4,4,6,5,'057b87',1)
    .b(-5,3,-4,5,5,5,'0b7786',1)
    .b(-4,-4,1,4,-2,6,'ffefcb')
    .b(-4,-2,3,4,1,6,'193a55',1);
 for(const j of signs){
   const x=j<0?-6:5;
   cap.b(x,-3,-3,x+1,0,3,'d76c29')
    .b(x,-2,-5,x+1,1,-3,'fff1d0').b(x,0,-3,x+1,2,4,'142f43')
    .b(x,2,-3,x+1,3,3,'29c9cd').at(x,1,-4,'078daf');
   for(let i=-3;i<=3;i+=2){
     cap.at(j<0?-4:3,5,i,'41c6be').at(j<0?-5:4,4,i,'199f9c')
   }
 }
 cap.build();
 const eyes=signs.map(j=>{
   const eye=group(head,'눈',6.025*j,.646,2.67);
   shape(eye,'검은 눈',0,0,0).b(-1,-1,-1,1,1,1,'101623').build();
   vox(eye,'눈에 비친 호수',1.04*j,.48,.59,.32).b(-1,-1,-1,1,1,1,'fffad8').build();
   return eye
 });
 const beak=vox(head,'윗부리',0,.12,4,.5)
   .b(-3,0,-1,3,3,12,'191d2c',1).b(-2,0,11,2,2,21,'212336')
   .b(-1,0,21,1,2,26,'292834').b(-1,2,2,1,3,11,'455264').build();
 const bill=hen?'ef6121':'2d2431';
 const lower=vox(head,'아랫부리',0,-.11,4,.5)
   .b(-2,-3,0,2,0,10,bill).b(-2,-2,9,2,0,17,bill)
   .b(-1,-2,17,1,0,22,hen?'c45020':'282431')
   .b(-1,-1,22,1,0,25,'332b32').build();
 const throat=shape(head,'흰 턱',0,-3,4).b(-3,-2,-3,3,0,1,'fce9c3',1).build();
 return {body,waist,tail,feet,wings,head,eyes,lower,beak,throat}
}
// One fish throughout the exchange. Its head faces the receiver.
// The dark tail is the last part to pass the edge of the bill.
function minnow(pair){
 const fish=group(pair,'은빛 피라미');
 const tail=group(fish,'갈라진 꼬리',0,0,-4);
 vox(fish,'비늘',0,0,0,.5)
   .b(-2,-3,-6,2,3,10,'90adb3',1).b(-1,-2,-11,1,2,-4,'8ab5be')
   .b(-2,1,-6,2,3,8,'4b7886',1).b(-1,2,-4,1,4,2,'507b81')
   .b(-2,-2,8,2,2,12,'b4d7ce',1).b(-1,-3,-6,1,-1,10,'ffedd1')
   .b(-3,-1,-4,3,1,9,'d2edf1',1).at(-3,0,8,'111c30').at(2,0,8,'161929')
   .b(-3,0,-3,-2,1,3,'fbffef').b(2,0,-3,3,1,3,'fbffef').build();
 vox(tail,'꼬리지느러미',0,0,0,.5).b(-1,-2,-6,1,2,-1,'70a4ae')
  .b(-1,-3,-8,1,-1,-4,'83bbbd').b(-1,1,-8,1,3,-4,'83bbbd').build();
 return {fish,tail}
}
function twig(node){
 const b=group(node,'물 위로 기운 버드나무');
 const branch=vox(b,'바래고 갈라진 껍질',0,0,0,.012);
 for(let i=-32;i<48;i++){
   const drop=round(max(0,i-17)*.171),u=round(max(0,i-15)*.311);
   const low=-2-(i>-21?1:0)-(i>11?1:0)-drop;
   const top=i<-21?-1:-drop,d=i<-22?1:i>16?3:2;
   branch.b(i,low,u-d,i+1,top,u+d,'644633');
   branch.b(i,top-1,u-d,i+1,top,u+d,i%7===4?'9c8055':'98724d');
   for(let j=1;j<=3;j++)if(top-j>=low){
     const k=sin(.53*i+2.7*j)+.37*cos(i*1.776);
     branch.at(i,top-j,u+d-1,(i>21||i<-20)&&k>.41?'7a8038':j>2||k>.93?'523b29':k<-.68?'986441':'734932')
   }
 }
 for(let i=0;i<108;i++){
   const a=i*.0093,base=46+round(13*a-3.41*sin(a*7)),z=9+round(22*a);
   branch.b(base-3,-8-i,z-4,base+5,-6-i,z+3,'583826',1)
    .b(base-3,-8-i,z-3,base,-6-i,z+2,'775137',1)
 }
 for(let i=0;i<25;i++){
   const x=-20-i,y=-2+round(i*i*.028),z=round(-i*.814);
   branch.b(x,y,z,x+2,y+2,z+2,i>16?'725339':'654535')
 }
 for(let i=0;i<22;i++){
   const x=21+i,y=round(i*1.31),z=1-round(i*.81);
   branch.b(x,y-3,z,x+3,y,z+3,'796040',1)
 }
 branch.build();
 for(const [x,y,z,side]of [[-.502,.201,-.23,1],[.504,.29,-.196,-1],[.47,.24,-.15,1],[-.44,.08,-.17,-1]]){
   const twig=group(b,'늘어진 잎',x,y,z),leaf=vox(twig,'연한 잎눈',0,0,0,.008);
   for(let j=0;j<30;j++){
      const u=round(15*side*sin(j/18)),a=round(3*cos(j/18));
      leaf.at(u,-j,a,'736133');
      if(j%4===0)for(let k=0;k<14;k++){
        const f=round(.44*k*(j%8?1:-1));
        leaf.b(u+f,-j-k,a,u+f+2,-j-k+1,a+1,j%12===0?'ceaa40':j%8?'81943f':'a9ab48')
      }
   }
   leaf.build();twig.rotation.y=.248*side
 }
 return b
}
const held=(a,b,c,d,t)=>smooth(a,b,t)*smooth(d,c,t);
function present(o,hen,t){
 const flight=hen?0:smooth(3.73,3.252,t);
 const bow=hen?held(5.12,6.13,6.733,7.466,t):held(4.15,5.515,6.688,7.243,t);
 const near=held(5.687,6.15,6.711,7.343,t);
 const flap=sin(39*t+.67*sin(5*t));
 const seek=(1-bow)*(1-flight);
 const swallow=hen?held(7.22,7.714,8.127,8.83,t):0;
 const tuck=hen?pulse(t,8.962,.33):pulse(t,3.683,.247);
 const eager=hen?pulse(t,2.811,.29)+pulse(t,4.869,.26):pulse(t,9.423,.16);
 const call=hen?pulse(t,1.186,.226)+pulse(t,11.177,.178):pulse(t,9.621,.241);
 const jaw=hen?held(5.327,5.987,8.035,8.332,t):smooth(6.999,6.81,t);
 const u=hen?1:-1;
 // Decelerate into the branch, pitch up to land, and plant the feet
 // before arresting the last part of the downstroke.
 const entry=hen?0:max(0,3.525-t);
 const f=entry*entry;
 const y=entry>0?entry*30-76*f+1.21*flap*min(1,entry*4):0;
 o.body.position.set(u*25.255-f*149,y,-f*68);
 const turn=hen?-.131-.389*held(.69,1.85,2.157,2.869,t)+.124*sin(t*4.16):
    .075+.105*sin(t*3.18)-.416*flight;
 o.body.rotation.y=-u*PI/2+(1-bow)*turn;
 o.waist.position.y=6.12-.29*bow-.72*tuck+.142*seek*cos(t*5.83+u)+.55*eager;
 o.waist.rotation.x=.062*bow-.19*flight-.28*pulse(t,3.29,.247)*(hen?0:1)+.152*tuck-.089*swallow;
 o.feet.visible=hen||t>=3.321;
 o.feet.position.z=-1.65*flight;
 o.feet.rotation.x=flight*.48;
 o.tail.rotation.x=.279+.119*seek*cos(t*4.68)+.49*tuck+.638*flight-.38*swallow;
 o.tail.rotation.y=.11*seek*cos(t*6.2);
 const glance=(hen?-.393*held(.462,.881,1.46,1.713,t)+.597*held(1.92,2.36,2.727,3.497,t):
            .387*held(3.514,3.866,4.243,4.754,t)-.524*held(8.901,9.35,10.11,10.6,t));
 const tilt=(hen?.201:.141)*seek*sin(2.18*t+u);
 o.head.position.set(0,6.274-.367*bow+.424*swallow,4.281+3.197*bow+.685*flight);
 o.head.rotation.set(-o.waist.rotation.x+tilt-.89*swallow+.173*tuck-.284*call,
   seek*(.092*sin(t*5.142+u)+glance)-.18*flight,.117*seek*sin(3.76*t+u),'YXZ');
 o.lower.rotation.x=.183*jaw+.194*call+.054*swallow;
 o.throat.scale.y=1+(.62*pulse(t,8.278,.233)+.158*pulse(t,8.836,.229))*(hen?1:0);
 for(const [i,j]of signs.entries()){
    const wing=o.wings[i];
    const open=flight*(.868+.087*flap)+eager*.128+(hen?.054:.195)*bow;
    wing.rotation.order='ZYX';
    wing.rotation.set(-.089-.144*bow+.116*seek*sin(t*2.37),-j*open*1.578,
     j*(flight*(.119+flap*.955)+.051*seek*sin(5.516*t)+.211*eager));
    wing.position.y=4.612-(hen?.42:1.25)*bow-.062*seek*sin(4.31*t);
    o.eyes[i].scale.y=1-.92*pulse((t+(hen?.39:.006))%3.927,1.945,.096)
 }
 return {jaw,bow,near}
}
export function fishers(v,c,m,root){
 const node=group(root,'버드나무에 앉은 한 쌍',2.53,0,2.2);
 node.rotation.y=-2.158;
 const wood=group(node,'묵은 가지',0,.98,0);
 const branch=twig(wood),pair=group(wood,'물총새의 선물');
 pair.scale.setScalar(scale);
 const cock=bird(pair,false),hen=bird(pair,true);
 const {fish,tail}=minnow(pair);
 const dew=Array.from({length:7},(_,i)=>{
   const p=vox(node,'깃털에서 떨어지는 물방울',0,0,0,.0037)
     .b(-1,-1,-1,1,2,1,'99ced1').at(0,1,0,'f2ffff').build();
   p.castShadow=false;return p
 });
 let last=-1;
 const turn=new T.Quaternion().setFromAxisAngle(V(0,1,0),PI);
 const inverse=new T.Quaternion(),left=new T.Quaternion(),right=new T.Quaternion();
 const grip=V(),cup=V(),a=V(),b=V();
 const anchor=m.replay?c.tale.mark(Storyline.chapters[4].steps[2],4):c.hero;
 const voices=[[1.079,'riverAnswer',.178,.53],[2.187,'riffle',-.774,.923],
    [2.724,'wingtip',-.609,.348],[2.879,'wingtip',-.486,.501],
    [3.041,'wingtip',-.385,.813],[3.202,'wingtip',-.303,.922],
    [3.364,'wingtip',-.196,.798],[3.524,'wingtip',-.164,.558],
    [3.686,'wingtip',-.128,.299],[4.829,'wingtip',.17,.347],
    [9.511,'fisher',-.26,.433],[10.344,'wingtip',.137,.277],[11.169,'riverAnswer',.33,.465]];
 function pose(t,now){
   if(t<last)last=0;
   for(const [at,key,pan,gain]of voices)if(t>=at&&last<at&&t-at<.261){
     // Keep pan relative to the seated hunter even at a different blind.
     const r=2.25,h=-v.eye.rotation.y;
     const x=anchor.x/8+r*(sin(h)+pan*cos(h)),z=anchor.y/8+r*(pan*sin(h)-cos(h));
     MarshAudio.habitat(key,x,z,gain)
   }
   last=t;
   const land=sin((t-3.5)*18)*smooth(4.23,3.5,t)*smooth(3.415,3.5,t);
   wood.position.y=.98-.005*land;
   wood.rotation.z=.0036*sin(2.276*t)+.009*land;
   for(let j=1;j<branch.children.length;j++){
     const p=branch.children[j];
     p.rotation.z=.132*sin(t*2.781+j)+.075*sin(t*3.79+j+.98)+.077*land
   }
   for(const [i,p]of dew.entries()){
     // Release from the passing wing, with a component of its speed.
     const born=3.019+.0847*i,dt=t-born,e=max(0,3.525-born);
     p.visible=dt>=0&&dt<.489;
     if(!p.visible)continue;
     const side=i%2?1:-1;
     const x=-scale*(25.255+149*e*e)+dt*(.817*e-.151+.039*i);
     const y=.98+scale*(14+30*e-76*e*e)+dt*(.414+.248*cos(i*7.17)-4.903*dt);
     p.position.set(x,y,-scale*68*e*e+side*(.035+.114*dt));
     p.rotation.z=.364-dt*1.98;p.scale.y=1+min(1,dt*7)
   }
   cock.body.visible=t>1.625;
   present(hen,true,t);present(cock,false,t);
   // The point just inside either bill, in the common parent. Blend
   // only in the interval where BOTH tips are pressing on the same fish.
   pair.updateWorldMatrix(true,true);
   inverse.copy(pair.getWorldQuaternion(left)).invert();
   cock.head.getWorldQuaternion(left).premultiply(inverse);
   hen.head.getWorldQuaternion(right).premultiply(inverse).multiply(turn);
   pair.worldToLocal(cock.head.localToWorld(grip.set(0,-1.117,15.22)));
   pair.worldToLocal(hen.head.localToWorld(cup.set(0,-1.117,15.22)));
   const take=smooth(6.257,6.592,t),gulp=smooth(7.625,8.173,t);
   a.set(0,0,2.204).applyQuaternion(left).add(grip);
   b.set(0,0,-2.204+20.49*gulp).applyQuaternion(right).add(cup);
   fish.position.copy(a).lerp(b,take);
   fish.quaternion.copy(left).slerp(right,take);
   tail.rotation.x=.256*sin(t*17.19)*smooth(5.684,3.627,t)+.14*sin(22*t)*pulse(t,7.16,.497);
   tail.rotation.y=.148*sin(13.4*t)+.198*gulp;
   fish.visible=t>1.625&&gulp<.971;
   if(t>=6.725&&t<10.94)m.sharedFish=true;
   node.updateMatrixWorld(true);
   if(__DEBUG__)m.kingfishers={cock,hen,fish,tail,gap:a.distanceTo(b),handoff:take,swallowed:gulp,grip,cup,node,t,now}
 }
 return {node,pose}
}
