import {group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {wagtail,flightFeather,billNote} from './wagtail.mjs';
import {grip} from './craft-tools.mjs';
import {WOOD,WET} from './blocks.mjs';
import {sin,cos,mix,smooth,atan2,min,max,hypot,clamp,PI,damp,abs,floor} from './land.mjs';

// A little white wagtail, stitched onto the mountain guides' split pennant.
// Flex the shared column boundaries, leaving the knot fixed and both faces
// visible as the guide turns. The wind is the scent vector of Moontrail.
const wings=[
 '##.............##',
 '####.........####',
 '..###.......###..',
 '...###..##.###...',
 '....#########....',
 '.......###.......',
 '.......##........'
];
function pennant(parent,material,mini=false){
 const {brush}=fieldBrush(material),holder=group(parent,mini?'은경의 길잡이 깃발':'구름재의 낡은 깃발');
 const {node,box,finish}=brush(holder,'바람을 읽는 붉은 천');
 const cols=26,unit=.043,h=unit*11;
 for(let j=0;j<cols;j++){
   const x=(j+.5)*unit;
   const gap=max(0,j-19)*unit*.68;
   const orange=j%7===2?0xb2422a:j%5===0?0xbd4725:0xcd4d29;
   for(const s of [-1,1]){
     const y=s===1?gap:-h*.5;
     box(x,y,0,unit+.0004,h*.5-gap,.017,orange);
     box(x,s*h*.5-(s>0?.024:0),0,unit+.0004,.024,.023,j%6?0xf7ae54:0xe68934)
   }
   if(j>=2&&j<19)for(let i=0;i<wings.length;i++){
     if(wings[i][j-2]!=='#')continue;
     box(x,(2.5-i)*unit,0,unit+.0004,unit+.0004,.025,i>4?0xffcd74:0xffe9b7)
   }
 }
 for(const s of [-1,1]){
   box(-.082,s*.182-.027,0,.217,.054,.063,0x723f24);
   box(.017,s*.182-.043,0,.063,.084,.081,0xeca64e)
 }
 finish();
 const geo=node.children[0].geometry,out=geo.getAttribute('position'),orig=out.array.slice();
 geo.computeBoundingSphere();geo.boundingSphere.radius=2.4;
 const ix=new Uint8Array(out.count),dx=new Float32Array(out.count);
 for(let i=0;i<out.count;i++){
   const j=max(0,min(cols,Math.round(orig[i*3]/unit)));
   ix[i]=j;dx[i]=orig[i*3]-j*unit
 }
 const u=new Float32Array(cols+1),v=u.slice(),z=u.slice(),bends=u.slice();
 const g=mini?.268:1;
 holder.scale.setScalar(mini?g/.032:1);
 return function update(c,t,rotation=0){
   const w=Moontrail.wind(c),gust=.54+.3*sin(t*1.78)+.16*cos(t*3.23);
   const force=min(1,w.strength*(.86+.34*gust));
   holder.rotation.y=atan2(-w.y,w.x)-rotation+.044*sin(2.5*t);
   const first=mini?.104:.091;
   for(let j=0;j<=cols;j++){
     const q=j/cols,spread=smooth(0,.98,q);
     const a=t*(4.25+force*3.66)-q*8.91;
     const sag=(1-force)*(.09+.87*spread);
     const pitch=sag+.177*q*sin(a*.763)+.115*q*sin(a*1.19);
     const fold=(.072+.231*q+.073*force)*sin(a)+.064*q*sin(a*2.12);
     bends[j]=pitch;
     u[j]=j?u[j-1]+unit*cos(fold)*cos(pitch):first;
     v[j]=j?v[j-1]-unit*sin(pitch):0;
     z[j]=j?z[j-1]+unit*sin(fold):0
   }
   for(let i=0,k=0;i<out.count;i++,k+=3){
     const j=ix[i],b=orig[k+1],twist=bends[j];
     out.setXYZ(i,u[j]+dx[i]+b*twist*.58,v[j]+b*(1-.197*twist*twist),z[j]+orig[k+2]+b*twist*.098)
   }
   out.needsUpdate=true;
   holder.userData.force=force;
   return holder
 }
}

// A separate sighting post for chapter four. The handkerchief on the
// boundary marker in chapter seven must still start folded away.
export function watchPost(b,x,y,z,post){
 const root=b.node,top=y+2.783;
 const beam=(u,v,w,a,h,d,c,k=WOOD)=>b.brick(u,v,w,a,h,d,c,k,true);
 post(0,0,.146,.146,2.785);
 beam(0,-.44,0,.153,3.049,.153,0x743e27);
 for(let j=0;j<4;j++){
   b.local(x,y,z,j*PI*.5);
   beam(0,.112,.076,.146,2.396,.016,0x8a5538);
   for(let i=0;i<6;i++)beam((i-2.52)*.023,.078+(i*1.746)%1.38,.084,
     .015,.221+.106*i,.011,i%2?0x653b22:0x986742);
   for(const h of [.28,1.87,2.036,2.115,2.402,2.512]){
     beam(0,h,.081,.196,.042,.046,h===2.115||h===2.512?0xd9954b:0x684536)
   }
   beam(.054,1.242,.089,.021,.613,.023,0x585736);
   beam(0,1.139,.084,.142,.369,.017,0x983523);
   for(let i=-3;i<=3;i++)beam(.021*i,1.29+.023*abs(i),.099,.024,.035,.016,0xf5c373)
 }
 b.local(x,y,z);
 beam(0,2.554,0,.247,.087,.245,0x794830);
 beam(0,2.636,0,.346,.089,.291,0x73432e);
 beam(0,2.721,0,.306,.062,.262,0xbb8a4e);
 for(let j=0;j<11;j++){
   const a=j*2.399,d=.18+.094*sin(j*8.11);
   b.local(x+d*sin(a),y,z+d*cos(a),a);
   const h=.097+.024*sin(j*.94);
   beam(0,-.416,0,.22,.416+h,.232,j%2?0x696251:0x64614c,WET);
   beam(0,h,0,.207,.039,.214,0x4c5935)
 }
 b.reset();
 const pole=group(root,'구름재의 망보는 자리',x,y+2.286,z);
 const fly=pennant(pole,b.material);
 const bird=wagtail(b,{x,y:top,z},.621,1.234);
 let start,away,previous=-1,from;
 const state=root.userData.watch={arrived:false,fled:false};
 const voice={x:x*8,y:z*8,ambient:true};
 return (c,t)=>{
   const m=c.tale.modal;
   const observing=m?.node?.id==='water'&&m.at===1;
   const d=hypot(x-c.hero.x/8,z-c.hero.y/8);
   if(d>59&&!observing)return;
   const wind=fly(c,t);
   if(start===undefined&&(observing||c.tale.q.read.includes('water'))){
     start=t-(observing?0:4);
     from=observing?1:0
   }
   if(start===undefined){
     bird(t,x,top,z,0,-1,1,0,0);return
   }
   const age=t-start;
   if(away===undefined&&d<5.37&&!observing)away=t;
   const u=clamp(age/1.197),launch=away===undefined?-1:t-away-.275;
   const rise=clamp(launch/3.26);
   const left=from*(1-u);
   const arrive=smooth(.21,0,left),lift=sin(u*PI)*left;
   const dx=18.32*rise,dz=7.1*rise+3.17*sin(rise*3.8);
   const px=x+dx-3.06*left-4.49*left*left;
   const py=top+1.31*left+1.32*lift+4.1*(1-(1-rise)**4)+2.34*rise;
   const pz=z-.957*left-dz;
   const active=from&&age<1.442?1.174-age:launch;
   const wing=from&&age<1.442?mix(1.441,1.266,arrive):1.98+.162*sin(4.071*rise);
   const size=smooth(1,.663,rise)*(1+.086*arrive);
   bird(t,px,py,pz,size,active,wing,-.438*left+.254*sin(5.4*rise),smooth(-.31,-.05,launch),{sing:from*billNote(age-1.44)});
   voice.x=px*8;voice.y=pz*8;
   if(from&&previous<.638&&age>=.638&&age-previous<.46)MarshAudio.habitat('flutter',px,pz,1.04);
   if(from&&previous<1.44&&age>=1.44&&age-previous<.46)MarshAudio.grove('tailCall',x,z,1,voice);
   if(launch>=0&&!state.fled)MarshAudio.habitat('flutter',x,z,1.19);
   if(floor(t*1.079)!==floor((t-age+previous)*1.079)&&age-previous<.28&&
       wind.userData.force>.338&&sin(2.34*t)>.274){
     MarshAudio.grove('silkWind',x,z,.47+.53*wind.userData.force)
   }
   previous=age;state.arrived=left<=.037;state.fled=launch>=0
 }
}

export function cliffGuide(a,waist,head,c,material){
 const rig=waist.parent,staff=rig.getObjectByName('Walking staff');
 const {move,hands}=grip(waist);
 const loop=group(staff.parent,'은경의 지팡이',8,31.933*staff.scale.y,12);
 const fly=pennant(loop,material,true);
 const gripPoint=group(hands[0],'은경이 집은 깃털',1.09,.63,3.84);
 const plume=flightFeather({node:gripPoint,material},{x:0,y:0,z:.143},0,1);
 let reach=0,at=0,age=0,last=-1;
 function pose(t,dt,d,talking){
   const m=c.tale.modal;
   const reading=talking&&m?.person===a&&m.node?.id==='ledge';
   if(!reading){age=0;last=-1}else age+=dt;
   reach=damp(reach,reading?1:0,6.09,dt);
   at=damp(at,reading&&m.at?1:0,5.386,dt);
   const b=smooth(.012,.984,reach);
   gripPoint.visible=b>.009;
   if(!gripPoint.visible)return;
   const spread=smooth(.314,1.125,age)*smooth(3.2,1.68,age);
   const lift=reach*(.64+.36*spread);
   const wave=.5*sin(2.16*t)+.5*cos(3.49*t);
   const look=spread*(1-at);
   move(0,-10.59-1.32*reach+.38*wave,-1.17+10.29*lift-2.714*at+.28*wave,6.46+5.1*reach+.39*wave,
      -.086-.154*spread,.13*wave,.192*wave);
   head.rotation.x+=.243*look+.08*at;
   head.rotation.y+=at*.331-.472*look;
   gripPoint.rotation.set(-1.48+.117*wave,-.34+.414*spread,.361-.39*spread+.084*wave,'ZXY');
   gripPoint.scale.setScalar(29*(.276+.724*b));
   plume.rotation.z=.24+.076*sin(t*5.42)+sin(t*10.49)*c.weather.wind*.088;
   if(reading&&last>=0&&last<.456&&age>=.456)MarshAudio.grove('pinFeather',a.x/8,a.y/8,1.045);
   last=age
 }
 return {pose,rig(t,dt,d){loop.visible=d<207;if(loop.visible)fly(c,t,rig.rotation.y)}}
}
