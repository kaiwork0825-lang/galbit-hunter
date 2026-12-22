import {coldAir} from './cold.mjs';
import {riverCrow} from './river-crow.mjs';
import {crossings as bridgeWings} from './bridge-wings.mjs';
import {pineBirds} from './pine-nuthatch.mjs';
import {rubbedBark} from './rub-sign.mjs';
import {turnedSoil} from './root-soil.mjs';
import {drinkingWater} from './bank-drink.mjs';
import {softTracks} from './soft-tracks.mjs';
import {passingStems} from './stems.mjs';
import {marshBats} from './marsh-bats.mjs';
import {mapleFall} from './leaf-fall.mjs';
import {powder} from './powder.mjs';
import {droplets as airborneSpray} from './spray.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {marshAir} from './marsh-air.mjs';
import {reedBirds} from './reed-birds.mjs';
import {meadow} from './meadow.mjs';
import {throughfall} from './throughfall.mjs';
import {kingfisher} from './kingfisher.mjs';
import {risingFish} from './rising-fish.mjs';
import {forestFloor} from './forest-floor.mjs';
import {frogs} from './frogs.mjs';
import {duckFamily} from './duck-family.mjs';
import {woodpecker} from './woodpecker.mjs';
import {squirrel} from './squirrel.mjs';
import {flyway} from './flyway.mjs';
import {skyState} from './ephemeris.mjs';
import {cos,sin,PI,tau,max,hypot,rng,smooth,floor,house,height,bank,wet,hash,atan2,deck,track,snowy} from './land.mjs';

export function breeze(view,game){
 marshAir(view,game);
 const flock=reedBirds(view,game),butterflies=meadow(view,game);
 const {s}=game,random=rng(81717),scene=view.scene;
 const ghost=new T.Object3D(),color=new T.Color(),box=new T.BoxGeometry(1,1,1);

 function swarm(n,alpha=1){
   const mesh=new T.InstancedMesh(box,new T.MeshBasicMaterial({transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}),n);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
   mesh.count=0;scene.add(mesh);view.skipReflection.push(mesh);
   return mesh
 }
 function cube(m,x,y,z,w,h,b,c,rx=0,ry=0,rz=0){
   ghost.position.set(x,y,z);ghost.rotation.set(rx,ry,rz);ghost.scale.set(w,h,b);
   ghost.updateMatrix();m.setMatrixAt(m.count,ghost.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 const leaves=swarm(284),dust=swarm(306,.81),cinders=swarm(56,.23),birds=swarm(132),sparks=swarm(33);
 const spray=swarm(320,.66),rain=swarm(880,.43),snow=swarm(760,.89);
 const swarms=[leaves,dust,cinders,birds,sparks,spray,rain,snow];
 const frost=swarm(132,.92),white=swarm(92,.075);
 frost.name='전나무에서 떨어지는 눈';white.name='흰 입김과 눈가루';
 swarms.push(frost,white);
 const maple=mapleFall(view,game);
 const chips=swarm(60,.89);chips.name='발굽 아래 눈가루와 흙, 자갈';swarms.push(chips);
 const traces=softTracks(view,game,cube,chips);
 const ice=powder(view,game,cube,frost,white);
 const droplets=swarm(36,.64);
 swarms.push(droplets);
 const wisps=swarm(16,.91);
 swarms.push(wisps);
 const contact=passingStems(view,game,wisps,cube);
 const drip=throughfall(view,game,droplets,cube);
 const chin=drinkingWater(view,game,swarm,cube);
 const gouge=turnedSoil(view,game,swarm,cube,swarms);
 const bark=rubbedBark(view,game,swarm,cube,swarms);
 // A toe pushing through the surface throws a short, low fan of water.
 // Directions and initial speeds stay fixed throughout a droplet's arc.
 const splashes=Array.from({length:8},()=>({time:-10}));
 const beads=swarm(8*13,.79);
 beads.name='여울 물보라';swarms.push(beads);
 let splashSlot=0;
 function splash(x,z,k,dx=0,dz=0,fan){
   if(hypot(s.x-x,s.z-z)>(fan?20:dx||dz?32:11))return;
   const event=splashes[splashSlot++%splashes.length];
   Object.assign(event,{time:s.time,x,z,k,dx,dz,fan,seed:floor(s.time*79+x*12-z*3)})
 }
 game.animals.onSplash=(x,z,k,kind,fan)=>{
   if(k>.2)splash(x,z,k,0,0,fan);
   MarshAudio.wade(x,z,k,kind)
 };
 const underfoot=(x,z)=>deck(x,z)?'wood':snowy(Land.region(x*8,z*8),x,z)?'snow':track(x,z)<1.36?'earth':'grass';
 game.animals.onHoof=(x,z,speed,size,soil,rear)=>MarshAudio.hoof(x,z,speed,size,soil||underfoot(x,z),rear);
 game.animals.onPaw=(kind,x,z,speed,size,soil,impact)=>MarshAudio.paw(kind,x,z,speed,size,soil||underfoot(x,z),impact);
 game.animals.onWild=(cue,kind,x,z,size,y,yaw,alert,actor)=>{
   MarshAudio.wild(cue,kind,x,z,alert,actor);
   if((cue==='snuffle'||cue==='grunt'||cue==='bark')&&size>.38&&y>.09)
     puff(x,y,z,yaw,size)
 };
 // Share the four wildlife rings, leaving the first four for the hunter.
 function wave(x,z,k){
   const waves=view.uniforms.impulses.value;
   let slot=4;
   for(let i=5;i<waves.length;i++)if(waves[i].z<waves[slot].z)slot=i;
   waves[slot].set(x,z,s.time,k);
 }
 game.animals.onSpray=splash;
 game.animals.onDrive=(x,z,k,dx,dz,size=1)=>{
   wave(x,z,k);splash(x,z,k,dx,dz);
   MarshAudio.grove('swanFeet',x,z,size*(.77+.41*k))
 };
 view.guideWade=(x,z,k)=>{wave(x,z,k);splash(x,z,k)};
 function impact(x,z,k,sound){
   wave(x,z,k);
   if(sound){
     splash(x,z,k);
     MarshAudio.habitat(sound,x,z,k+.37)
   }else game.animals.onSplash(x,z,k)
 }
 const riverFrogs=frogs(view,game,{
   call:(x,z,variant)=>MarshAudio.frog(x,z,variant),land:impact
 });
 const fisher=kingfisher(view,game,{
   call:(x,z)=>MarshAudio.habitat('fisher',x,z),
   wing:(x,z)=>MarshAudio.habitat('rush',x,z),
   dive:(x,z,k)=>impact(x,z,k,k>.5?'plunge':'rise')
 });
 const swallows=bridgeWings(view,game,impact),crow=riverCrow(view,game);
 const duskBats=marshBats(view,game);
 const silver=risingFish(view,game,impact);
 const litter=forestFloor(view,game,{scatter:(x,z,k)=>MarshAudio.habitat('litter',x,z,k)});
 // Cool, damp air briefly catches the breath leaving the muzzle. Keep the
 // cloud at the place the animal exhaled as it turns its head.
 const clouds=[],mouths=new WeakMap(),at=new T.Vector3();
 const vapour=swarm(36,.081);vapour.name='대피소에서 나눈 입김';swarms.push(vapour);
 view.whisper=(mouth,yaw,talking,id)=>{
   const t=s.time;
   let last=mouths.get(mouth);
   if(!last||t<last.time||t-last.time>.711){
     mouths.set(mouth,last={time:t,next:t+.578+(id*.725)%2,stir:false})
   }
   if(talking&&!last.stir)last.next=Math.min(last.next,t+.327);
   last.stir=talking;last.time=t;
   if(t<last.next||clouds.length>=4)return;
   if(talking&&mouth.scale.y<.48&&t-last.next<.434)return;
   mouth.getWorldPosition(at);
   const w=Moontrail.wind(game.c),p=.054+.176*w.strength;
   clouds.push({born:t,x:at.x,y:at.y,z:at.z,yaw,dx:w.x*p,dz:w.y*p,id,voice:talking});
   last.next=t+(talking?2.46:3.617)+.439*sin(t+id)
 };
 function frostVoices(t,night){
   for(let j=clouds.length-1;j>=0;j--){
     const a=clouds[j],time=t-a.born;
     if(time<0||time>1.43){clouds.splice(j,1);continue}
     for(let i=0;i<9;i++){
       const u=(time-.034*i)/1.129;
       if(u<=0||u>=1)continue;
       const drift=.04+.218*(1-(1-u)**3);
       const k=sin(Math.PI*u)**.827;
       const size=(a.voice?.095:.119)*k*(.85+u*.58);
       const angle=a.yaw+.172*sin(4.32*i+a.id);
       cube(vapour,a.x+drift*sin(angle)+a.dx*u,a.y+.147*u*u+.017*sin(2.93*i)-k*.055,
         a.z+drift*cos(angle)+a.dz*u,size,size*.607,size*.78,
         night?0xb5cae5:0xf5f4ea,i*.43,u,i*.91)
     }
   }
 }
 const airways=coldAir(view,game,swarm,cube);
 swarms.push(airways.mesh);
 const breath=swarm(24,.104);
 breath.name='동물 입김';swarms.push(breath);
 const air=Array.from({length:4},()=>({born:-10}));
 let exhale=0;
 game.animals.onForage=(cue,x,y,z,yaw,kind)=>{
   MarshAudio.forage(cue,x,z,kind);
   if(cue==='sniff')puff(x,y,z,yaw,kind==='waterdeer'?.71:1)
 };
 game.animals.onFrost=(x,y,z,yaw,size)=>{
   if(snowy(Land.region(x*8,z*8),x,z))puff(x,y,z,yaw,.78*size,true)
 };
 function puff(x,y,z,yaw,size,regular=false){
   if(!regular&&hypot(x-s.x,z-s.z)>12)return;
   const w=view.uniforms;
   const cold=(snowy(Land.region(x*8,z*8),x,z)?1:smooth(.56,.97,w.dew.value+w.dampness.value.y))*size;
   if(cold>.04){
     const wind=Moontrail.wind(game.c),speed=.11+.326*wind.strength;
     Object.assign(air[exhale++%4],{born:s.time+(regular?0:.15),x,y,z,yaw,cold,dx:wind.x*speed,dz:wind.y*speed})
   }
 }
 function snort(t,night){
   for(const a of air){
     if(t<a.born-.16)a.born=-10;
     const dt=t-a.born;
     if(dt<0||dt>1.27)continue;
     for(let i=0;i<6;i++){
       const u=(dt-.036*i)/.97;
       if(u<=0||u>=1)continue;
       const v=(.086+.19*u)*sin(PI*u)**.75*a.cold;
       const angle=a.yaw+.36*sin(i*3.7),r=.13+.39*u;
       cube(breath,a.x+sin(angle)*r+a.dx*u,a.y+.19*u-.055*sin(u*PI)+.03*cos(i*2),
         a.z+cos(angle)*r+a.dz*u,v,v*.68,v*.85,night?0x9398ae:0xfaf1dc,u*.27,i*.86,.35*u)
     }
   }
 }
 // Trouble at the lake. The edge of the paddle sends two thin curtains
 // across the animal's path before they separate into individual beads.
 const curtains=swarm(8*40,.826);
 curtains.name='넓적한 꼬리 끝에서 갈라지는 물보라';swarms.push(curtains);
 function spread(a,age,dark){
   if(age>.735)return;
   const {dx,dz,size}=a.fan,zoom=smooth(20,6,hypot(s.x-a.x,s.z-a.z));
   if(!zoom)return;
   const yaw=atan2(-dz,dx);
   for(let i=0;i<40;i++){
     const side=i%2?1:-1,seed=a.seed;
     const u=age-.037*hash(seed+5,i);
     if(u<=0)continue;
     const sheet=i<16;
     const span=sheet?(floor(i/2)-3.5)/4:2*hash(seed,i)-1;
     const vy=(sheet?1.74-.46*span*span:1.87+hash(i,seed-6)*1.37)*(.83+.17*size);
     const y=u*(vy-4.905*u);
     if(y<=0)continue;
     const lateral=side*(.082*size+u*(sheet?.69:1.03*hash(i,seed)+.52));
     const forward=span*(size*.104+u*(sheet?.39:.69))+.254*u;
     const x=a.x+dx*lateral+dz*forward,z=a.z+dz*lateral-dx*forward;
     const r=(sheet?.049:.014+.022*hash(seed-3,i))*zoom*smooth(0,.035,y);
     if(r<.005)continue;
     const col=dark>.51?0x96bace:sheet?0x99ced1:i%3?0xc1e5dc:0xfff2d7;
     cube(curtains,x,.009+y,z,r,r*(sheet?1.68:1+.52*Math.abs(vy-9.81*u)),r,col,0,yaw,-side*.46)
   }
 }
 function airborne(t,darkness){
   for(const a of splashes){
     const age=t-a.time;
     if(age<0){a.time=-10;continue}
     if(a.fan){spread(a,age,darkness);continue}
     if(age>.56)continue;
     const drive=a.dx||a.dz;
     const size=(.24+.76*a.k)*smooth(drive?32:11,drive?14:4,hypot(s.x-a.x,s.z-a.z));
     for(let i=0;i<4+9*a.k;i++){
       const u=age-.061*hash(a.seed,i);
       if(u<=0)continue;
       const vy=(1.44+1.18*hash(i,a.seed+4))*(.4+.6*a.k);
       const y=u*(vy-4.905*u);
       if(y<0)continue;
       const theta=i*2.4+a.seed,dist=.025+u*(.54+hash(a.seed+2,i))*(.6+.4*a.k);
       const x=a.x+dist*cos(theta)-a.dx*u*1.27,z=a.z+dist*sin(theta)-a.dz*u*1.27;
       const r=(.016+hash(i,a.seed+5)*.021)*size*smooth(0,.042,y);
       if(r<.005)continue;
       const hue=darkness>.52?0x9ab2c6:i%3?0xc3dcd4:0xfff2cb;
       cube(beads,x,y+.012,z,r,r*(1+.58*Math.abs(vy-9.81*u)),r,hue,.49*sin(theta),0,-.49*cos(theta))
     }
   }
 }
 const flakes=Array.from({length:249},(_,i)=>({
   x:(random()-.5)*57,z:random()*51-32,y:random(),speed:random(),angle:random()*tau,i,
   col:[0xffba27,0xe0751c,0xf6d763,0xd84922,0xffc95d,0xa5842c][floor(random()*6)]
 }));
 const seeds=Array.from({length:288},()=>({x:random()*56-28,z:random()*50-34,y:random()*3.91,seed:random()*61}));
 const drops=Array.from({length:880},()=>({x:random()*22,y:random()*12,z:random()*22,k:random()}));
 const insects=swarm(100),wings=swarm(200,.61);
 insects.name='물잠자리';swarms.push(insects,wings);
 // Dragonflies dart above the reeds. Butterflies follow real flower heads.
 function skimmers(t,weather){
   const calm=1-smooth(.05,.47,weather.rain+weather.snow+.46*weather.wind);
   if(calm<.01||view.mode===2)return;
   const size=4.7,u=floor(s.x/size),v=floor(s.z/size);
   for(let i=u-3;i<=u+3;i++)for(let j=v-3;j<=v+3;j++){
     const seed=hash(i,j+144),ox=(i+.14+.72*seed)*size,oz=(j+.12+.75*hash(j,i+57))*size;
     const b=bank(ox,oz);
     if(b< -3.5||b>=1.8||seed<.11)continue;
     const beat=seed*tau,turn=beat+t*(.57+.42*seed);
     const dart=1.36*sin(turn)-.35*sin(turn*2);
     let x=ox+1.18*sin(dart)+.16*cos(beat+t*2.7),z=oz+.89*cos(dart+beat)+.22*sin(t*2.1);
     const range=hypot(x-s.x,z-s.z);
     if(range>11||range<.55)continue;
     // A nearby splash interrupts the hover. Ease back to the original
     // path as the ring passes instead of spawning a replacement insect.
     let lift=0,dx=0,dz=0;
     for(const p of view.uniforms.impulses.value){
       const age=t-p.z;
       if(age<=0||age>1.55)continue;
       const a=x-p.x,b=z-p.y,d=hypot(a,b),u=age-d*.09;
       const k=smooth(1.94,.27,d)*smooth(0,.21,u)*smooth(1.55,.24,u)*p.w;
       if(k>lift){lift=k;dx=a*k/max(.28,d);dz=b*k/max(.28,d)}
     }
     x+=dx*.63;z+=dz*.63;
     const y=.58*lift+max(0,height(ox,oz))+.64+.27*sin(turn*1.73)+.073*sin(beat+t*4.6);
     const k=smooth(.61,1.48,range)*smooth(11,6.3,range)*calm*(1-s.aim*.65);
     const yaw=atan2(-cos(dart),sin(dart+beat))+1.36*(1-sin(turn+1.6));
     const a=cos(yaw),d=sin(yaw);
     const flap=.14+.29*sin(t*55+beat);
     cube(insects,x,y,z,.017*k,.015*k,.136*k,0x244653,0,yaw);
     cube(insects,x-.027*d*k,y+.005*k,z-.027*a*k,.026*k,.023*k,.051*k,0x3dcac0,0,yaw);
     for(const side of [-1,1]){
       for(let m=0;m<2;m++){
         const bend=flap*(m?.78:1),w=.093*k;
         const r=side*w*.53*cos(bend),h=y+w*.55*sin(bend),tip=(m?.015:-.022)*k;
         cube(wings,x+r*a+tip*d,h,z-r*d+tip*a,w,.007*k,.024*k,0xd9f7f9,0,yaw,bend*side);
       }
     }
   }
 }
 const wakes=view.uniforms.wakes.value;
 const emit=(...args)=>MarshAudio.grove(...args);
 const drummer=woodpecker(view,game,emit),nuthatches=pineBirds(view,game,emit);
 const skein=flyway(game,birds,cube,emit);
 const family=duckFamily(view,game,emit),nuts=squirrel(view,game,emit);
 let last=null,foot=null,hand=null,nextWake=0;
 const brushed=view.uniforms.brushed.value;
 let bx,bz,stroke=0;
 function brushGrass(t){
   view.uniforms.walker.value.set(s.x,s.y,s.z);
   const distance=hypot(s.x-bx,s.z-bz);
   if(bx===undefined||distance>2||t<last){
     bx=s.x;bz=s.z;
     for(const p of brushed)p.z=-10
   }else if(distance>.43){
     brushed[stroke].set(bx,bz,t);stroke=(stroke+1)%brushed.length;
     bx=s.x;bz=s.z
   }
 }
 function touchWater(x,z,time){
   wakes[nextWake].set(x,z,time);nextWake=(nextWake+1)%wakes.length
 }
 view.touchWater=touchWater;
 function surface(t){
   if(s.splash&&s.splash!==foot){
     foot=s.splash;touchWater(foot.x,foot.z,foot.time);
     splash(foot.x,foot.z,(foot.force?.51+.67*foot.force:s.crouch||s.track?.37:s.run>.2?.97:.61)*(.74+.42*foot.deep))
   }
   if(s.fill?.spot){
     const f=s.fill,{x,z}=f.spot;
     const wet=k=>{
       if(f.a.spot)view.uniforms.springRing.value.set(x,z,t);
       else{touchWater(x,z,t);splash(x,z,k)}
     };
     if(!f.dip&&f.a.time>.438){f.dip=true;wet(.276)}
     if(!f.rise&&f.a.time>1.312){f.rise=true;wet(.201)}
   }
   // When drinking from the bank, find the closest actual water in the
   // forward half-circle. A scoop should leave a ring even at rest.
   if(s.meal?.type==='drink'&&hand!==s.meal&&s.meal.time>=(s.meal.spot?.202:.12)){
     hand=s.meal;
     if(hand.spot){view.uniforms.springRing.value.set(hand.spot.x,hand.spot.z,t);return}
     for(const a of [0,.49,-.49,.97,-.97,1.55,-1.55,2.3,-2.3,PI]){
       for(let r=.78;r<2.8;r+=.24){
         const x=s.x+sin(s.yaw+a)*r,z=s.z-cos(s.yaw+a)*r;
         if(wet(x,z)){touchWater(x,z,t);return}
       }
     }
   }
 }
 // Reuse the same drifting particles in adjacent cells, in world space.
 const wrap=(v,eye,size)=>v-size*Math.round((v-eye)/size);
 function precipitation(w,night){
  const t=w.fall,eye=view.eye.position;
  for(const m of [rain,snow]){
   const ice=m===snow,count=floor((ice?w.snow*760:w.rain*880)*(1-.36*s.aim));
   for(let i=0;i<count;i++){
    const p=drops[i],k=p.k,v=t*(1+k*.53);
    const x=wrap(p.x+w.drift*.047+v*.43+(ice?.66*sin(v+i):0),eye.x,22);
    const z=wrap(p.z+(ice?.46*cos(v+i):0),eye.z,22);
    const y=wrap(p.y-v*(ice?1.23:8.4),eye.y,12);
    if((x-eye.x)**2+(z-eye.z)**2<1.2||y<.04)continue;
    const width=(ice?.043:.021)*(.61+k);
    cube(m,x,y,z,width,ice?width:.18+k*.18,width,night?0x9eafd1:ice?0xf9fff6:0xd7e4eb,0,0,ice?v:.06+w.wind*.32)
   }
  }
 }
 function update(weather,stage){
  const t=s.time;
  brushGrass(t);
  last=t;
  const night=view.mode===2;
  for(const m of swarms)m.count=0;
  const darkness=skyState(stage||game.c).night;
  if(weather){
    contact(t,weather,night,stage);traces(t,weather,night,stage);gouge(t,weather,night,stage);bark(t,weather,night,stage);
    duskBats(weather,darkness);maple(t,weather);ice(t,weather,night);precipitation(weather,night);drip(t,weather,night);
    skimmers(t,weather);fisher(weather,darkness);flock(weather,darkness);butterflies(weather,darkness);
    riverFrogs(weather,darkness);silver(weather,darkness);litter(weather,darkness);snort(t,night);frostVoices(t,night);airways.draw(night)
  }
  surface(t);airborne(t,darkness);chin(t,night);
  for(const a of flakes){
   if(weather&&a.speed<weather.snow)continue;
   const x=wrap(a.x+(weather?.drift||0)*.063+t*.23,s.x,57)+sin(t*.68+a.angle)*.68+.92*cos(t*.45+a.angle);
   const z=wrap(a.z,s.z,51)+.89*sin(t*.58+a.angle);
   if((x-s.x)**2+(z-s.z)**2>24**2)continue;
   const ground=max(.031,height(x,z));
   if(ground<.09&&a.speed<.74)continue;
   const u=(t*(.057+a.speed*.053)+a.y)%1;
   const y=ground+(1-u)*6.87+.28*sin(t*2.41+a.angle)*sin(u*PI);
   const eye=view.eye.position;
   const near=smooth(.39,1.64+.45*s.aim,hypot(x-eye.x,y-eye.y,z-eye.z));
   const w=(.044+a.speed*.049)*smooth(.01,.13,u)*smooth(1,.91,u)*near;
   if(w<.003)continue;
   const spin=t*(1.7+a.speed)+a.angle;
   const zone=Districts.index(x*8,z*8);
   if(zone===6)continue;
   if(zone===5&&snowy(Land.region(x*8,z*8),x,z)){
     if(a.i%2||weather.snow>.16)continue;
     cube(leaves,x,y,z,w*.37,w*.29,w*.22,night?0x9bacd1:0xfceede,spin*.74,spin*.85,spin);
     continue
   }
   if(zone===2){
     if(a.i%4===0)continue;
     const tint=night?0x756a53:a.i%3?0x9a843d:0xb5a15d;
     cube(leaves,x,y,z,w*1.46,w*.183,w*.104,tint,spin*.71,spin*.94,.82*sin(spin));
     continue
   }
   const c=night?0x948672:a.col;
   cube(leaves,x,y,z,w,w*.61,w*.135,c,spin*.71,spin*.93,1.1*sin(spin))
  }
  const pollen=(1-smooth(.3,.72,darkness))*(1-smooth(.08,.5,weather.rain+weather.snow));
  if(pollen>.01)for(const a of seeds){
    const x=wrap(a.x,s.x,57)+.77*cos(.75*t+a.seed),z=wrap(a.z,s.z,51)+.56*sin(t*.79+a.seed);
    if((x-s.x)**2+(z-s.z)**2>17**2)continue;
    const y=max(0,height(x,z))+a.y+.221*cos(a.seed*.333+.64*t)+.41;
    const w=.024*pollen*smooth(-.54,.84,sin(t*1.73+a.seed))*smooth(.64,2.02,hypot(x-s.x,z-s.z));
    if(w<.002)continue;
    cube(dust,x,y,z,w,w,w,s.z< -202.5&&s.x>97?0xfff7ec:0xffedac)
  }
  airborneSpray(s,t,night,cube,spray);
  const lodgeRange=hypot(s.x-house.x,s.z-house.z);
  if(lodgeRange<61)for(let j=0;j<10;j++){
   const q=(t*.17+j/10)%1,w=.26+.79*q;
   const x=house.x+1.92+q*(1.92+.46*sin(.78*t+3*q)),z=house.z-2.41+q*.66;
   cube(cinders,x,6.17+q*4.71,z,w,w*.89,w,night?0xb8afad:0xfde5bb,.02,q*1.3,0)
  }
  crow(t,darkness,weather?.rain||0,stage);
  swallows(t,darkness,weather?.rain||0,stage);
  skein(t,stage);
  if(weather){
    family(t,darkness,weather.rain);
    nuts(t,darkness,weather.rain);nuthatches(t,darkness,weather.rain);drummer(t,darkness,weather.rain)
  }
  if(s.flash){
   const {point,hit}=s.flash,q=(t-s.flash.time)/.39;
   if(q>=0&&q<1&&hit)for(let i=0;i<21;i++){
     const a=i*2.399,spin=i*.82,q2=q*(.22+.57*(i%6)/6),w=.038*(1-q);
     cube(sparks,point.x+q2*cos(a),point.y+q2*sin(a)+.26*q-.371*q*q,point.z+sin(i*1.23)*q2,
       w*2,w,w,[0xffdea1,0xcd7836,0xffab44,0x964729][i%4],a,q,spin)
   }
  }
  for(const m of swarms){
   m.visible=m.count>0;
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 return update
}
