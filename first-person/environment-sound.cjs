// On each side of a shower mix scattered impacts on foliage, with a
// short, damped resonance behind the onset. Leave the hiss to the air.
function rainBed(bus,pan){
 const rate=24000,duration=pan>0?8.61:10.37;
 const clip=ctx.createBuffer(1,Math.ceil(rate*duration),rate),v=clip.getChannelData(0);
 for(let i=0;i<duration*79;i++){
   const time=random(.005,duration-.11),at=Math.floor(time*rate);
   const large=Math.random()<.09,len=rate*(large?random(.046,.094):random(.013,.042));
   const peak=(large?random(.039,.112):random(.008,.059))*(.79+.21*Math.sin(time*4+pan));
   const hz=large?random(360,1250):random(940,3390);
   let low=0,hi=0;
   for(let k=0;k<len;k++){
     const u=k/len;
     low+=.39*(random(-1,1)-low);hi+=.11*(low-hi);
     const impact=Math.sin(2*Math.PI*k*hz/rate*(1-.22*u));
     v[at+k]+=peak*Math.min(1,k/16)*(1-u)**4*(low-hi+.37*impact)
   }
 }
 const source=ctx.createBufferSource();
 source.buffer=clip;source.loop=true;source.connect(channel(pan,bus));source.start()
}

// Runs inside the original audio closure. Use its one AudioContext, master
// mute, breath filter and ambient timer, including across expedition resets.
function fieldSound(layer){
 const {sin,cos,hypot,max,min,PI}=Math;
 const wash=layer(true),fire=layer(true),sky=layer(false);
 const reeds=layer(true),chorus=layer(false),voices=[layer(true),layer(true)],perched=layer(true);
 const pool=plungePool(layer,bubble);
 const zoneAudio=reserveSound(layer,right,bubble),boot=bootSound(),wood=hearthSound(fire);
 const canteen=canteenSound(),swans=swanSound(),catLaps=catSound(),tiger=tigerSound();
 const stems=foliageSound(),ford=fordSound(),spring=springSound(null,layer,right);
 let nextCall=0,nextGust=0,occupied=0,nextSplash=0,nextHoof=0;
 const drum=drummingSound(),mallards=mallardSound();
 const canopyVoices=canopySound(null,layer,right);
 let heading=0,land,scene,listener,canopy=0,quietUntil=0;
 const nearby=[],trees=[];
 // Soft, intermittent stridulation in the distance. Nearer individual
 // callers are positioned separately and can be startled.
 for(const side of [-.68,.73]){
   const rate=12000,seconds=side<0?11.63:14.97;
   const clip=ctx.createBuffer(1,Math.ceil(rate*seconds),rate),v=clip.getChannelData(0);
   for(let t=.08;t<seconds-2.1;t+=random(1.1,3.1)){
     const at=Math.floor(t*rate),n=rate*random(.56,1.97),hz=random(2410,3660),pace=random(24,39)/rate;
     let ph=0;
     for(let k=0;k<n;k++){
       ph+=2*PI*(hz+random(-149,149)+32*sin(k*.008))/rate;
       v[at+k]+=.0022*sin(ph)*sin(PI*k/n)**2*(.5-.5*cos(2*PI*k*pace))**1.5
     }
   }
   const src=ctx.createBufferSource();
   src.buffer=clip;src.loop=true;src.connect(channel(side,chorus.bus));src.start()
 }
 // A bubble rings briefly after the leading edge of a little wave.
 // Smaller bubbles have higher pitch and shorter decay. Keep a soft
 // attack even on very short drops, also used by the wading animals.
 function bubble(data,rate,time,pitch,gain){
   const at=Math.round(time*rate),n=Math.floor(rate*min(.061,26/pitch));
   let ph=0;
   for(let i=0;i<n&&at+i<data.length;i++){
     const u=i/n;
     ph+=2*PI*pitch*(1+.21*u+.03*sin(7*u))/rate;
     data[at+i]+=gain*min(1,i/(rate*.002))*(1-u)**5*(sin(ph)+.24*sin(2*ph))
   }
 }
 // Two unrelated shorelines with long quiet spaces between swells.
 function lapping(side,seconds){
   const rate=16000,clip=ctx.createBuffer(1,Math.floor(rate*seconds),rate);
   const samples=clip.getChannelData(0);
   for(let t=.05;t<seconds-1.29;t+=random(.61,2.15)){
     const amp=random(.011,.032),offset=Math.floor(t*rate),length=random(.42,1.04)*rate;
     let low=0,high=0;
     for(let k=0;k<length;k++){
       const u=k/length,n=random(-1,1);
       high+=.41*(n-high);low+=.12*(high-low);
       samples[offset+k]+=amp*(high-low)*sin(PI*u)**2*(.76+.19*sin(u*20)+.13*cos(u*57))
     }
     const crest=t+.42*length/rate,count=random(-4,8);
     const base=random(475,946);
     for(let j=0;j<count;j++){
       const dt=random(.01,.71)**1.7;
       bubble(samples,rate,crest+dt,base*random(.88,2.91),random(.004,.021)*(1-dt))
     }
   }
   const source=ctx.createBufferSource();
   source.buffer=clip;source.loop=true;source.connect(channel(side,wash.bus));source.start()
 }
 lapping(-.48,16.41);lapping(.51,19.73);
 const splashes=[];
 let lastMeal=-1,lastSnort=-1;
 const whistles=[];
 let lastCry=-10;
 function ridgeCall(out,t,volume,ram){
   if(t-lastCry<2.9)return;
   lastCry=t;
   const variant=Math.floor(random(0,3)),key=variant+(ram?3:0);
   let note=whistles[key];
   if(!note){
     const rate=24000,tau=2*PI,n=Math.round(rate*(ram?.518:.451));
     note=whistles[key]=ctx.createBuffer(1,n,rate);
     const a=note.getChannelData(0);
     let low=0,high=0,reed=0,hiss=0,phase=0,peak=.01;
     const pitch=(ram?1060:1780)*(.897+.073*variant);
     for(let i=0;i<n;i++){
       const u=i/n,at=i/rate,air=random(-1,1);
       high+=.68*(air-high);low+=.144*(high-low);hiss+=.018*(air-hiss);
       const push=1-Math.exp(-u*18);
       const f=pitch*(.757+.388*push-.352*u**1.49+.024*sin(33*at)+.137*hiss);
       phase+=f*tau/rate;
       const grain=(high-low)*(.75+.23*sin(104*at)+.11*sin(337*at));
       reed+=.022*(high-reed);
       const tone=(sin(phase)+.16*sin(phase*2+.39))*(.64+.36*sin(57*at)+reed);
       const edge=push**2*(1-u)**1.69;
       a[i]=edge*((ram?.8:.477)*grain+.768*low+.51*hiss+(ram?.142:.63)*tone*push*Math.exp(-14.7*(u-.376)**2));
       peak=max(peak,Math.abs(a[i]))
     }
     for(let i=0;i<n;i++)a[i]/=peak
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=note;src.playbackRate.value=random(.94,1.06);
   gain.gain.value=volume*(ram?.058:.049);
   src.connect(gain);gain.connect(out);src.start(t+.049)
 }
 function forage(cue,x,z,kind){
   if(!active||menu||!scene||ctx.currentTime<quietUntil)return;
   const dx=x-scene.hero.x/8,dz=z-scene.hero.y/8,d=hypot(dx,dz);
   const sniff=cue==='sniff',t=ctx.currentTime+.012,reach=sniff?15:7.6;
   if(d>=reach||t<(sniff?lastSnort:lastMeal)+.72)return;
   const out=channel(.86*right(dx,dz)/hypot(d,1.3),outdoors);
   const k=unit((reach-d)/(reach-2))*(1-.53*damp)*(kind==='moose'?1.25:kind==='ibex'?.84:1);
   if(sniff){
     lastSnort=t;
     if(kind==='ibex'||kind==='mouflon'){
       ridgeCall(out,t,k,kind==='mouflon');
       return
     }
     for(const offset of [0,.319]){
       const a=t+offset,g=offset?.62*k:k;
       rustle(out,a,.32,430,870,.122*g,.085);
       rustle(out,a+.018,.28,1170,2130,.069*g,.097);
       rustle(out,a+.09,.19,1690,502,.041*g,.052)
     }
   }else{
     lastMeal=t;
     rustle(out,t,.31,1230,2830,.052*k,.084);
     rustle(out,t+.091,.087,3670,710,.076*k,.006);
     for(const delay of [.32,.67,1.04]){
       const f=random(860,1510);
       rustle(out,t+delay,.16,f,f*.56,k*.041,.029);
       rustle(out,t+delay+.018,.087,f*2.3,f,k*.029,.016)
     }
   }
 }
 // One contact per planted forefoot. A soft heel thump and a shorter
 // toe scrape share the same position, including as a herd passes by.
 // A hoof on rock has a hard edge and a much quieter loaded centre.
 // A loose chip only makes a sound when it hits the next step.
 const taps=[];
 let pick=0,nextChip=0;
 function rockTap(out,t,pitch,amp,chip){
   pick=(pick+1+Math.floor(4*random(0,1)))%5;
   const key=(chip?5:0)+pick;
   let sound=taps[key];
   if(!sound){
     const rate=24000,n=chip?2736:4176,tau=2*PI;
     sound=taps[key]=ctx.createBuffer(1,n,rate);
     const a=sound.getChannelData(0);
     const rim=random(1428,2190)*(chip?1.29:1),wall=random(617,893)*(chip?1.92:1);
     const body=random(248,352),split=chip?0:random(.011,.027);
     for(let j=0;j<(chip?1:2);j++){
       const start=Math.round(j*split*rate),scale=j?.59:1;
       let last=0,mid=0,low=0;
       for(let i=start;i<n;i++){
         const u=(i-start)/rate,edge=1-Math.exp(-u*2450);
         const t=u*(1+.115*j),r=random(-1,1);
         last+=.639*(r-last);mid+=.31*(last-mid);low+=.051*(mid-low);
         const fine=(last-mid)*1.36+.226*sin(tau*t*rim)+.134*sin(tau*t*rim*1.676);
         const tap=(mid-low)*.85+.29*sin(tau*t*wall);
         const pad=chip?0:(.29*sin(tau*t*body*(1-.73*u))+1.74*low)*Math.exp(-u*34);
         a[i]+=edge*scale*(fine*Math.exp(-u*(chip?106:179))+tap*Math.exp(-u*(chip?68:93))+pad)
       }
     }
     let peak=.02;
     for(const v of a)peak=max(peak,Math.abs(v));
     for(let j=0;j<n;j++)a[j]*=min(1,(n-j)/215)/peak
   }
   const source=ctx.createBufferSource(),level=ctx.createGain();
   source.buffer=sound;source.playbackRate.value=pitch;
   level.gain.value=amp;
   source.connect(level);level.connect(out);source.start(t)
 }
 function scree(x,z,force){
   if(!active||menu||!scene||scene.awaitDeparture||scene.journey.busy||ctx.currentTime<nextChip)return;
   const dx=x-scene.hero.x/8,dz=z-scene.hero.y/8,d=hypot(dx,dz);
   if(d>10.4)return;
   const amp=unit(1-d/10.4)**1.35*force*(1-.51*damp);
   if(amp<.019)return;
   const out=channel(.95*right(dx,dz)/hypot(d,1),outdoors);
   nextChip=ctx.currentTime+.044;
   rockTap(out,ctx.currentTime+.008,random(.817,1.24),.027*amp,true)
 }
 function hoof(x,z,speed,size,ground,rear){
   if(!active||menu||!scene||ctx.currentTime<nextHoof||speed<.14)return;
   const dx=x-scene.hero.x/8,dz=z-scene.hero.y/8,d=hypot(dx,dz);
   const stone=ground==='stone',gravel=ground==='gravel';
   const pace=unit(speed/4),reach=(rear?6.7:stone?12:9)+5*pace;
   if(d>=reach)return;
   const wood=ground==='wood',grass=ground==='grass',snow=ground==='snow';
   const t=ctx.currentTime+.009,weight=min(1.45,max(.57,size));
   const amp=(rear?.409:1)*(.69+.68*pace)*weight*(stone?random(.568,1.087):random(.8,1.11))*unit((reach-d)/(reach-1))**1.42;
   const out=channel(.92*right(dx,dz)/hypot(d,1.17),outdoors);
   nextHoof=t+(rear?.039:.08);
   const f=random(.91,1.12)/Math.sqrt(weight);
   if(stone||gravel){
     rockTap(out,t,f,amp*(gravel?.041:.049)*(1-.29*damp),false);
     rustle(out,t+.004,.113,473*f,124*f,.068*amp,.012);
     if(gravel)rustle(out,t+.026,.174,2161,552,.085*amp,.017);
     return
   }
   if(ground==='mud'){
     rustle(out,t,.139,363*f,89*f,.094*amp,.006);
     tone(out,t,.084,127*f,64*f,.016*amp,'sine',.004);
     boot.imprint(out,t+.012,amp,weight,pace);
     return
   }
   rustle(out,t,.13,404*f,97*f,(snow?.068:.127)*amp,.005);
   tone(out,t,.092,(wood?234:139)*f,72*f,(wood?.037:snow?.009:.021)*amp,'sine',.004);
   rustle(out,t+.013,wood?.073:.116,(wood?1460:742)*f,328,.069*amp,.003);
   if(grass||snow){
     rustle(out,t+.019,.235,snow?1140:2380,736,amp*(snow?.091:.076)*(1-.44*damp),.029);
     rustle(out,t+.066,.163,909,grass?2370:390,amp*.041,.038)
   }else if(!wood)rustle(out,t+.033,.089,1878,606,.058*amp,.007)
 }
 // A single, broad pressure front, followed by the two edges of the
 // paddle and the later patter as the spray lands. Strokes under water
 // are softer, less regular and carry none of that initial crack.
 const blades=[];
 let lastHit=0,lastPull=0,nextBeaver=0;
 function beaverWater(dx,dz,d,slap){
   const now=ctx.currentTime;
   if(d>=(slap?21:10.6)||!slap&&now<nextBeaver)return;
   nextBeaver=now+(slap?.717:random(.299,.612));
   const k=slap?lastHit=(lastHit+Math.floor(random(1,3)))%3:
     3+(lastPull=(lastPull+Math.floor(random(1,4)))%4);
   const rate=24000;
   let buf=blades[k];
   if(!buf){
     const len=slap?20208:8112;
     buf=blades[k]=ctx.createBuffer(1,len,rate);
     const a=buf.getChannelData(0);
     let seed=(23179+5387*k)>>>0;
     const pick=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
     const weight=104+pick()*48;
     let hi=0,mid=0,lo=0,deep=0,ph=0;
     for(let i=0;i<len;i++){
       const u=i/rate;
       hi+=.793*(2*pick()-1-hi);mid+=.32*(hi-mid);lo+=.104*(mid-lo);deep+=.036*(lo-deep);
       if(slap){
         ph+=2*PI*(weight*.71+(143+weight)*Math.exp(-u*83))/rate;
         const edge=(1-Math.exp(-u*1217))*Math.exp(-u*117);
         const front=(1-Math.exp(-u*520))*Math.exp(-u*32);
         a[i]=edge*(.34*(hi-mid)+.37*(mid-lo))+
           front*(.149*sin(ph)+.046*sin(ph*1.712)+1.36*(lo-deep)+.431*mid);
         a[i]+=(1-Math.exp(-u*46))*Math.exp(-u*9.2)*(.17*hi+.51*mid+1.09*lo);
         const fall=min(1,max(0,u-.181)*4.63);
         a[i]+=fall*Math.exp(-max(0,u-.391)*8.5)*(.055*(hi-mid)+.11*lo)
       }else{
         a[i]=min(1,u*27)*Math.exp(-u*12)*(.41*(mid-lo)+.69*lo+.191*deep)
       }
     }
     for(let j=0;j<(slap?116:11);j++){
       const back=j<36&&slap;
       const delay=back?.291+.44*pick():.021+(slap?.333:.207)*pick()**1.62;
       const hz=(back?860:316)+pick()*(back?1790:1176);
       bubble(a,rate,delay,hz,(back?.091:.178)*(.26+.74*pick()))
     }
     let peak=.01;
     for(const v of a)peak=max(peak,Math.abs(v));
     for(let i=0;i<len;i++)a[i]*=min(1,(len-i)/640)/peak
   }
   const pan=.923*right(dx,dz)/hypot(d,1.44);
   const out=channel(pan,outdoors),level=ctx.createGain(),src=ctx.createBufferSource();
   src.buffer=buf;src.playbackRate.value=random(.943,1.054);
   const head=slap?.083:.011;
   level.gain.value=head*(1-d/(slap?21:10.6))**1.56*(1-.16*damp);
   src.connect(level);level.connect(out);src.start(now+.006+d/343)
 }
 function wade(x,z,strength,kind){
   // The crocodile's exposed snout and tail carry their own water sounds.
   if(kind==='croc')return;
   const paddle=strength<=.2;
   if(!active||menu||!scene||!land||!strength)return;
   const dx=x-scene.hero.x/8,dz=z-scene.hero.y/8,d=hypot(dx,dz);
   if(kind==='beaver'){beaverWater(dx,dz,d,strength>.9);return}
   if(d>13||ctx.currentTime<nextSplash)return;
   nextSplash=ctx.currentTime+random(.19,.34);
   const t=ctx.currentTime+.01,amp=(paddle?.265:.41+.79*strength)*(1-d/14)**1.5;
   const out=channel(.84*right(dx,dz)/hypot(d,1.4),outdoors);
   const k=Math.floor(random(0,4)),rate=16000;
   if(!splashes[k]){
     const clip=splashes[k]=ctx.createBuffer(1,Math.ceil(.36*rate),rate);
     for(let j=0;j<13;j++)bubble(clip.getChannelData(0),rate,random(0,.47)**2,
       random(317,1780),random(.009,.032))
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=splashes[k];src.playbackRate.value=random(.91,1.25)-.17*strength;
   gain.gain.value=amp;src.connect(gain);gain.connect(out);src.start(t);
   rustle(out,t,.29,1260,370,.076*amp,.024);
   rustle(out,t+.05,.25,2781,1605,.021*amp,.057)
 }
 function drip(x,z,liquid){
   if(!active||!scene||menu)return;
   const dx=x-scene.hero.x/8,dz=z-scene.hero.y/8,d=hypot(dx,dz);
   if(d>8)return;
   const out=channel(.89*right(dx,dz)/hypot(d,1.3),outdoors);
   const t=ctx.currentTime+.012,amp=(1-d/9)**1.4;
   const f=random(720,1910);
   tone(out,t,.074,f,f*(liquid?1.34:.74),amp*(liquid?.03:.021),'sine',.002);
   rustle(out,t,.129,2950,870,.075*amp,.003)
 }
 let lastPop=-1;
 function crackle(k){
   if(!active||nearFire<.03||ctx.currentTime-lastPop<.36)return;
   const t=ctx.currentTime+.012;
   lastPop=t;
   k*=.38;
   rustle(fire.bus,t,.12,1570,482,.15*k,.002);
   rustle(fire.bus,t,.27,447,120,.131*k,.008);
   for(let j=0;j<5;j++){
     rustle(fire.bus,t+random(.023,.21),random(.038,.092),random(1730,4090),917,random(.013,.056)*k,.001)
   }
 }

 // The world uses +Z south. Project horizontal offsets onto camera right.
 function right(x,z,yaw=heading){return x*cos(yaw)+z*sin(yaw)}
 function campfire(s,yaw){
   const heat=nearestFire(s,yaw),m=s.tale?.modal;
   wood(heat,m?.film==='cabin'&&!m.memory);
   return heat
 }
 function nearestFire(s,yaw){
   const shelter=s.collection?.supper||s.tale?.modal;
   if(shelter?.clearing){
     if(fire.pan)ease(fire.pan.pan,-.242,.184);
     return shelter.clearing.heat*.796
   }
   if(shelter?.film==='cabin'&&!shelter.memory){
     const pan=shelter.detail?[.51,.294,-.086,-.352,-.519][shelter.index]:-.047;
     if(fire.pan)ease(fire.pan.pan,pan,.161);
     const open=shelter.unlocking?unit((shelter.time-2.993)/1.231):1;
     const inside=open*open*(3-2*open);
     // At the lock the door screens almost all of the fire.
     return .032+.831*inside
   }
   // sites.mjs places each fire 2.25 m east and .49 m north of its tent.
   // The base fire is permanent. Upgraded shelters can be warm but unlit.
   const x=s.hero.x-18,y=s.hero.y+3.92;
   let dx=s.camp.x-x,dz=s.camp.y-y,d2=dx*dx+dz*dz;
   for(const site of s.journey.camps){
     if(!(site.fire>0))continue;
     const u=site.x-x,v=site.y-y,r2=u*u+v*v;
     if(r2<d2){dx=u;dz=v;d2=r2}
   }
   const extra=s.fires?.near(s.hero.x,s.hero.y,12);
   if(extra){
     const u=8*extra.pit.x-s.hero.x,v=8*extra.pit.z-s.hero.y,r2=u*u+v*v;
     if(r2<d2){dx=u;dz=v;d2=r2}
   }
   if(d2>=96*96)return 0;
   // Soften the left/right transition underfoot. Keep the occasional
   // crisp pop distinct up close, folding it back into the wind by 12 m.
   if(fire.pan)ease(fire.pan.pan,Math.round(86*right(dx,dz,yaw)/Math.sqrt(d2+100))/100,.095);
   return (1-d2/(96*96))**2/Math.sqrt(1+d2/(30*30))
 }
 // A short throat trill or a group of stridulations. Synthesize each
 // once, then give individual callers their own pitch and stereo position.
 function chirr(frog,variant){
   const rate=16000,clip=ctx.createBuffer(1,rate,rate),data=clip.getChannelData(0);
   let at=.005;
   const count=frog?[2,1,3][variant]:[3,5,4][variant];
   const f0=frog?[373,271,416][variant]:[3030,3760,2720][variant];
   for(let j=0;j<count;j++){
     const start=Math.floor(rate*at),len=Math.floor(rate*(frog?[.245,.37,.173][variant]:random(.039,.071)));
     at+=len/rate+(frog?.117:random(.026,.052));
     let phase=0;
     for(let i=0;i<len&&i+start<data.length;i++){
       const u=i/len;
       if(frog){
         const pulse=.07+.93*(.5-.5*cos(2*PI*(len/rate*(24+variant*4)*u+1.12*u*u)))**2.1;
         phase+=2*PI*(f0+49*sin(PI*u)-66*u-13*j+17*pulse+random(-8,8))/rate;
         const throat=.58*sin(phase)+sin(2*phase)+.59*sin(3*phase)+.2*sin(5*phase)+random(-.13,.13);
         data[start+i]=.026*throat*pulse*sin(PI*u)**.81
       }else{
         phase+=2*PI*(f0+115*u+42*sin(j*2)+random(-83,83))/rate;
         data[start+i]=.0064*(.73+.27*cos(j))*(sin(phase)+.13*sin(2*phase))*sin(PI*u)**2
       }
     }
   }
   return clip
 }
 const trills=[];
 function frog(x,z,variant){
   if(!active||menu||!scene||ctx.currentTime<quietUntil)return;
   const now=ctx.currentTime,source=ctx.createBufferSource();
   source.buffer=trills[variant+3]??=chirr(true,variant);
   perched.site={x,z};perched.until=now+1.025;
   position(perched,scene.hero.x/8,scene.hero.y/8,.94);
   source.connect(perched.bus);source.start(now+.008);
   occupied=max(occupied,now+1.48);
   nextCall=max(nextCall,now+2.2)
 }
 // Use fixed patches in world metres. Look for a shoreline or seeded
 // grass only when a sound is due, never on every rendering frame.
 function patchNear(x,z,wet,other){
   const cx=Math.floor(x/4),cz=Math.floor(z/4);
   let chosen=null,best=0;
   for(let i=cx-3;i<=cx+3;i++)for(let j=cz-3;j<=cz+3;j++){
     const u=4*(i+.2+.6*land.hash(i,j)),v=4*(j+.2+.6*land.hash(j+59,i));
     const dx=u-x,dz=v-z,d=hypot(dx,dz);
     if(d>13||d<(wet?1.6:2.4)||other&&hypot(u-other.x,v-other.z)<6)continue;
     const bank=land.bank(u,v);
     if(wet?bank< -1.92||bank>.31:bank<.4||land.track(u,v)<1.6||
       land.noise(u*.31+3,v*.31)+.74*land.noise(u*.82,v*.82)<.64)continue;
     if(land.protectedSite(u,v))continue;
     const score=random(.55,1)/(2+d);
     if(score>best){best=score;chosen={x:u,z:v,frog:wet}}
   }
   return chosen
 }
 function position(bus,x,z,level){
   const dx=bus.site.x-x,dz=bus.site.z-z,d=hypot(dx,dz);
   const gain=level*unit((16-d)/12);
   if(bus.pan)ease(bus.pan.pan,Math.round(87*right(dx,dz)/hypot(d,1.5))/100,bus===perched?.032:.11);
   ease(bus.bus.gain,Math.round(gain*100)/100,bus===perched?.018:level?.17:.056)
 }
 function banks(s,x,z,w){
   const now=ctx.currentTime,h=s.hero;
   const winter=land.snowy(habitat,x,z)||w.snow>.08;
   if(now>=nextGust&&water>.1&&!winter&&w.wind>.1){
     nextGust=now+random(2.7,6.1)*(1-.48*w.wind);
     const spot=patchNear(x,z,true);
     if(spot){
       reeds.site=spot;reeds.until=now+1.25;
       const amp=random(.018,.043)*(.28+.72*w.wind);
       rustle(reeds.bus,now+.02,1.14,1450,2680,amp,.29);
       rustle(reeds.bus,now+.33,.71,3760,1890,amp*.59,.15)
     }
   }
   if(now<reeds.until)position(reeds,x,z,winter?0:1-.57*damp);
   if(now<perched.until)position(perched,x,z,.94);
   const dusk=unit((night-.22)/.62);
   const activity=winter||s.threat||s.work||s.meals.cook||s.focus>.25?0:
     dusk*unit(1-.79*w.wind-.92*damp);
   fade(chorus,now<quietUntil?0:activity*(.55+.45*water));
   const soft=h.sneak||s.tracking;
   if(h.moving)nextCall=max(nextCall,now+(h.running?3.8:soft?.7:1.9));
   if(now>=max(nextCall,quietUntil,occupied)&&activity>.14){
     nextCall=now+random(2.85,6.7);
     const first=water>.08&&Math.random()<.71?patchNear(x,z,true):null;
     const lead=first||patchNear(x,z,false);
     if(lead){
       for(let i=0;i<voices.length;i++){
         const site=i?patchNear(x,z,false,lead):lead;
         if(!site||i&&Math.random()>.72)break;
         const bus=voices[i],source=ctx.createBufferSource();
         const variant=Math.floor(land.hash(Math.floor(site.z),Math.floor(site.x))*3);
         const k=variant+3*site.frog;
         source.buffer=trills[k]??=chirr(site.frog,variant);
         source.playbackRate.value=.87+.25*land.hash(Math.floor(site.x),Math.floor(site.z));
         const at=now+(i?random(.89,1.42):.13);
         source.connect(bus.bus);source.start(at);
         bus.site=site;bus.until=at+1.16;
         occupied=bus.until+.72
       }
     }
   }
   for(const bus of voices)if(now<bus.until){
     const flee=h.running?10:soft?2.2:5.3;
     if(!activity||h.moving&&hypot(bus.site.x-x,bus.site.z-z)<flee)bus.until=0;
     position(bus,x,z,bus.until?activity:0)
   }
 }
 // Distance and habitat change slowly, but the listener can turn in
 // one frame. Cache the weighted position, never the pan of the wave.
 let atX=Infinity,atY=Infinity,cliff=null,flow=0,wallX=0,wallZ=0;
 function turn(s,yaw){
   if(Math.abs(s.hero.x-atX)+Math.abs(s.hero.y-atY)>32)return false;
   if(cliff&&flow>0&&Math.abs(yaw-heading)>.001){
     heading=yaw;stream(yaw)
   }
   return true
 }
 function stream(yaw){
   if(spray.pan&&flow>0)ease(spray.pan.pan,Math.round(.89*right(wallX,wallZ,yaw)*128)/128,.111);
   pool(cliff,atX,atY,yaw,flow)
 }
 function update(s,yaw,ground,time){
   if(!ground)return;
   if(listener!==s.hero){
     listener=s.hero;quietUntil=0;
     canopyVoices.reset();
     for(const bus of [...voices,reeds,perched]){bus.until=0;fade(bus,0)}
     occupied=nextGust=nextCall=ctx.currentTime+1.5
   }
   scene=s;land=ground;heading=yaw;
   const {x,y}=s.hero,u=x/8,v=y/8,w=s.weather;
   habitat=Land.region(x,y);
   // A broad roar from the whole gorge, and clear spray at the lip.
   let falls=0,pan=0,rumble=0,curtain=null;
   for(const f of Terrain.falls){
     if(hypot(f.x-x,f.y-y)>798)continue;
     let near=1e5,weight=0,sideX=0,sideZ=0;
     const dy=f.y+f.h+11-y;
     for(const [offset,r] of f.veils){
       const u=f.x+offset-x;
       const dx=u-min(r,max(-r,u)),d=hypot(dx,dy);
       near=min(near,d);
       const amount=(r+6)/(1800+d*d);
       const strength=amount/hypot(u,dy,46);
       sideX+=strength*u;sideZ+=strength*dy;
       weight+=amount
     }
     const reach=unit((561-near)/502);
     if(reach<=rumble)continue;
     curtain=f;rumble=reach;falls=unit((336-near)/303);
     const size=.86/max(.0001,weight);
     wallX=sideX*size;wallZ=sideZ*size;
     pan=right(wallX,wallZ)
   }
   // High spray falls away faster than the low rumble of the gorge.
   // Keep close sounds local while the hunter listens through the glass.
   const attentive=s.lens?.glass&&!s.lens.photo&&!s.hero.running?.692:1;
   const reach=attentive*(.29+.71*falls*falls);
   const watch=s.tale?.modal;
   const age=watch?.canyonAt===undefined?-1:watch.time-watch.canyonAt;
   // The listener's attention shifts to the reflection. Hold the bed
   // under the reply, then let the waterfall fill the quiet again.
   const space=1-.298*unit((age-.14)/.585)*unit((3.76-age)/1.47);
   // Beyond the spray the whole cliff is one distant sound. At the foot
   // of it leave space for the water hitting each separate shelf.
   const sheet=(.74-.298*falls**3)*reach*falls*falls*(3-2*falls)*space;
   ease(spray.bus.gain,Math.round(sheet*100)/100,.31);
   cliff=curtain;atX=x;atY=y;flow=1.86*falls*attentive*space;
   stream(yaw);
   // Sample the hand-painted southern bay as well as the generated lakes.
   const d=Marsh.shore(x,y);
   const dx=Marsh.shore(x-21,y)-Marsh.shore(x+21,y);
   const dy=Marsh.shore(x,y-21)-Marsh.shore(x,y+21);
   bankPan=.76*Math.tanh(right(dx,dy)/34);
   water=unit(1-max(0,d)/88)**1.4*(1-.77*falls);
   let still=habitat==='lake'||habitat==='marsh'?1:0;
   if(water&&!still)for(const [cx,cy,a,b] of Terrain.basins){
     if(Math.abs(x-cx)>a+96||Math.abs(y-cy)>b+96)continue;
     const bank=(hypot((x-cx)/a,(y-cy)/b)-1)*min(a,b);
     still=max(still,unit((88-bank)/60))
   }
   const zone=Districts.index(x,y),delta=zone===1,pines=zone===2,moon=zone===4,fen=zone===7;
   fade(lake,still*water*(delta?.33+.09*w.wind:pines?.24+.13*w.wind:fen?.23+.089*w.wind:habitat==='marsh'?.46:moon?.23+.18*w.wind:.51+.26*w.wind),bankPan);
   const brook=zone===5?attentive*(1-still)*water*(1-.62*damp):0;
   spring.rill(brook,bankPan);
   fade(current,attentive*(1-still)*water*(delta?.36:pines?.371:fen?.31:zone===5?.154:.84),bankPan);
   fade(wash,attentive*water**1.61*(pines?.247+.138*w.wind:(fen?.36:zone===6?.59:zone===5?.38:.75)+.19*w.wind)*(1-.54*damp),bankPan);

   // Trunks from the terrain generator are stable even when WebGL chunks
   // are unloaded. Weight the nearest canopy more heavily on the windward side.
   nearby.length=0;
   let density=0,side=0;
   land.treesNear(u,v,26,trees);
   for(const tree of trees){
     const ax=tree.x-u,az=tree.z-v,r2=ax*ax+az*az;
     if(r2>5*5)nearby.push(tree);
     if(r2>=15*15)continue;
     const weight=(1-r2/225)**3;
     density+=weight;side+=weight*right(ax,az)/hypot(ax,az,2)
   }
   canopy=1-Math.exp(-density*.31);
   // The same advected wind front bends the blades in sunlight.mjs.
   const phase=u*.63+v*.21-.94*w.cloud-time*1.33;
   const gust=.5+.5*sin(phase+.84*sin(v*.51-time*.37));
   spring.update(s.springAt?.(),u,v);
   zoneAudio(s,u,v,water,still,bankPan,canopy,gust,rumble*(.771+.229*attentive)*Math.sqrt(space),falls*attentive*Math.cbrt(space),pan);
   fade(sky,(1-.51*(s.windbreak||0))*(.19+.13*w.wind+.084*gust)*(1-.39*night)*(1-.25*canopy));
   fade(forest,(1-.72*(s.windbreak||0))*canopy*(.29+w.wind)*(.46+.65*gust),.67*side/max(1,density));
   fade(gale,attentive*(1-.84*(s.windbreak||0))*(w.wind*w.wind+.25*w.snow)*(.49+.43*gust)*(1-.47*canopy),-.42*cos(yaw));
   canopyVoices.update(s,u,v);banks(s,u,v,w)
 }
 const snowSteps=[],crunch=snowSound();
 function pawSnow(out,t,amp){
   const i=Math.floor(random(0,5));
   const rate=24000;
   if(!snowSteps[i]){
     const clip=ctx.createBuffer(1,rate*.46,rate),a=clip.getChannelData(0);
     const grit=random(.34,.49);
     let mid=0,bass=0,air=0;
     for(let k=0;k<rate*.36;k++){
       const dt=k/rate;
       air+=grit*(random(-1,1)-air);mid+=.14*(air-mid);bass+=.044*(mid-bass);
       // The heel presses down first, then the toe pushes off.
       const heel=dt<.21?sin(PI*(dt/.21)**.63)**2:0;
       const toe=dt>.067&&dt<.272?sin(PI*(dt-.067)/.205)**2:0;
       a[k]=.72*heel*(mid*.68+bass)+.162*toe*(air-.72*mid)
     }
     for(let k=0;k<114;k++){
       const start=random(.016,.26),len=random(.003,.036),idx=Math.floor(start*rate);
       const gain=random(.037,.167)*sin(PI*start/.29);
       let low=0;
       for(let j=0;j<len*rate;j++){
         low+=random(.21,.75)*(random(-1,1)-low);
         a[idx+j]+=gain*low*(1-j/(rate*len))**2
       }
     }
     snowSteps[i]=clip
   }
   const src=ctx.createBufferSource(),g=ctx.createGain();
   src.buffer=snowSteps[i];src.playbackRate.value=random(.87,1.14);
   g.gain.value=amp;src.connect(g);g.connect(out);src.start(t)
 }
 // Use the very same boot recordings as the hunter. Each sound follows
 // the planted foot, even if the listener is standing still or facing away.
 function companion(material,x,z,speed,packed=false){
   if(!active||menu||(!scene?.tutorial?.buddy&&!scene?.walkingMemory)||!land)return;
   const u=x-scene.hero.x/8,w=z-scene.hero.y/8,d=hypot(u,w);
   if(d>13)return;
   const pan=.89*right(u,w)/hypot(u,w,1.3);
   if(material==='call'){play('whistleup',pan);return}
   const kind=material==='leaves'?'pine':material==='lodge'?'deck':material;
   const gain=.71*unit((13-d)/11)**1.74;
   if(!gain)return;
   const out=channel(pan,outdoors);
   if(kind==='snow')crunch(out,ctx.currentTime,(scene.walkingMemory?.182:.119)*gain,packed);
   else boot(kind,ctx.currentTime,0,speed<1.56,speed>3.78,damp,gain,out)
 }
 function brush(t,soft,landing=false){
   if(menu||!scene||!land||!scene.hero.moving&&!landing)return;
   const x=scene.hero.x/8,z=scene.hero.y/8;
   const {kind,side,deep,x:heelX=x,z:heelZ=z}=land.bootAt(x,z,heading,scene.hero.stride,scene.weather.wet);
   const at=landing&&scene.touchMaterial||scene.onRail&&'deck'||kind;
   const contact=(type,level=1)=>{boot(type,t,side,soft,scene.hero.running,damp,level);return true};
   if(at==='deck')return contact(at,1.08);
   if(at==='water'){
     contact('water',.884-.679*deep);
     ford(t,side,soft,scene.hero.running,deep);
     return true
   }
   if(at==='lodge'){
     if(Math.abs(x-(scene.tale?.q.cabin?.x??0)/8)>.67)crunch(channel(side*.181,outdoors),t,.037,true);
     return contact('deck',.89)
   }
   if(at==='snow'){
     const out=channel(side*.197,outdoors);
     const amp=soft?.077:scene.hero.running?.203:.143;
     const packed=land.track(heelX,heelZ)<1.48||scene.pressedSnow?.(heelX,heelZ);
     crunch(out,t,amp,packed,scene.hero.running,soft);
     tone(out,t,.13,random(86,107),48,amp*(packed?.041:.065),'sine',.019);
     return true
   }
   if(at==='leaves'){
     grove('leafStep',x+.31*side*cos(heading),z+.31*side*sin(heading),
       (.58+.4*canopy)*(soft?.433:scene.hero.running?1.12:.76)*(1-.55*scene.weather.wet));
     return contact('earth',.71)
   }
   if(at!=='grass')return contact(at,at==='pine'?.89:at==='gravel'?.91:1);
   // A separate contact follows the actual plants on either side of the
   // hunter. On a cleared trail a boot alone makes no foliage sound.
   return contact('grass',.943)
 }
 // Calls share the outdoor mixer and its pause/resume clock. Animal
 // warnings and the hunter's whistle get an unobstructed interval.
 function call(){
   if(!scene||ctx.currentTime<max(quietUntil,occupied)||scene.threat||scene.meals.cook||scene.work||scene.focus>.25)return 2300;
   const cue=canopyVoices.call(scene,nearby,water,canopy,night);
   if(!cue)return random(2200,4300);
   occupied=cue.end+.72;return cue.wait
 }
 function clearCall(delay=2.39){
   canopyVoices.silence(delay);occupied=max(occupied,ctx.currentTime+delay)
 }
 function quiet(){
   quietUntil=ctx.currentTime+random(6,11);
   for(const bus of [...voices,perched]){bus.until=0;ease(bus.bus.gain,0,.056)}
   canopyVoices.silence(2.19)
 }
 const habitatSoundAt=habitatSound(right,()=>scene,()=>quietUntil,t=>{occupied=max(occupied,t)});
 const {wild:animal,paw}=animalSound(right,()=>scene,()=>quietUntil,boot.imprint,pawSnow);
 function wild(cue,kind,x,z,alert,actor){
   if(kind!=='duck'||cue!=='call')return animal(cue,kind,x,z,alert);
   const hen=actor&&!actor.coat&&(actor.young||actor.sex==='암컷');
   return grove(hen?alert?'henOverWater':'henClose':'drake',x,z,alert?1.045:.827,actor)
 }
 // Close voices at the open window. The answering bird is farther up the
 // tree. Switching back to the cups closes only these short performances.
 function sillBird(take,pan,gain=1){
    if(!active||muted||ctx.state!=='running'||![0,1,2].includes(take))return;
    const voice=ctx.createBufferSource(),level=ctx.createGain(),filter=ctx.createBiquadFilter();
    voice.buffer=canopyVoices.clip(take);voice.playbackRate.value=[1,.993,1.018][take];
    const t=ctx.currentTime,d=voice.buffer.duration/voice.playbackRate.value;
    clearCall(d+.083);
    filter.type='lowpass';filter.frequency.value=take===1?4430:7610;filter.Q.value=-2;
    level.gain.value=gain*[.042,.031,.049][take];
    const out=channel(pan);
    voice.connect(filter);filter.connect(level);level.connect(out);
    let over=false;
    voice.onended=()=>{over=true;voice.disconnect();filter.disconnect();level.disconnect();if(out!==volume)out.disconnect()};
    voice.start(t+.009);
    return ()=>{
       if(over)return;
       over=true;const now=ctx.currentTime;
       level.gain.setTargetAtTime(.00001,now,.011);
       voice.stop(now+.072)
    }
 }
 function bankBird(perch){
   if(!active||menu||!scene||ctx.currentTime<max(quietUntil,occupied))return false;
   const end=canopyVoices.river(scene,perch);
   if(!end)return false;
   occupied=end+.68;return true
 }
 return {bankBird,sillBird,albumVoice:albumSound(canopyVoices,drum,clearCall,habitatSoundAt,grove),canteen,stems,leaf:boot.leaf,board:(t,out)=>boot('deck',t,0,false,false,0,.66,out),companion,update,turn,brush,crunch:pawSnow,call,clearCall,quiet,right,campfire,fire,sky,wade,drip,crackle,forage,frog,hoof,scree,wild,paw,habitat:habitatSoundAt}
}

module.exports=function environmentSound(s,patch,edit){
 s=edit(s,'  function rainBed(','  function landscape() {',rainBed.toString().replaceAll('\r\n','\n'));
 const recording=require('./field-recordings.cjs').asset;
 const sounds=[require('./field-recordings.cjs'),require('./canopy-sound.cjs'),require('./drumming-sound.cjs'),require('./album-sound.cjs'),require('./foliage-sound.cjs'),require('./ford-sound.cjs'),require('./spring-sound.cjs'),require('./canteen-sound.cjs'),require('./swan-sound.cjs'),require('./mallard-sound.cjs'),require('./lapping-sound.cjs'),require('./tiger-sound.cjs'),
    require('./animal-sound.cjs'),require('./habitat-sound.cjs'),require('./reserve-sound.cjs'),require('./veil-sound.cjs'),
    require('./boot-sound.cjs'),require('./snow-sound.cjs'),require('./hearth-sound.cjs')].map(fn=>fn.toString().replaceAll('\r\n','\n'));
 let field=fieldSound.toString().replaceAll('\r\n','\n');
 field=patch(field,'boot=bootSound()','boot=bootSound('+recording('footsteps',24000,46*10080)+')');
 field=patch(field,'crunch=snowSound()','crunch=snowSound('+recording('snowboots',20000,176000)+')');
 field=patch(field,'wood=hearthSound(fire)','wood=hearthSound('+recording('hearth',20000,445800)+',fire)');
 field=patch(field,'stems=foliageSound()','stems=foliageSound('+recording('foliage',24000,12*14400)+')');
 field=patch(field,'ford=fordSound()','ford=fordSound('+recording('ford',20000,9*12000)+')');
 field=patch(field,'springSound(null,','springSound('+recording('spring',20000,302400)+',');
 field=patch(field,'tiger=tigerSound()','tiger=tigerSound('+recording('tiger',20000,151440)+')');
 field=patch(field,'catLaps=catSound()','catLaps=catSound('+recording('lapping',20000,94920)+')');
 field=patch(field,'swans=swanSound()','swans=swanSound('+recording('swans',20000,51600)+')');
 field=patch(field,'canteen=canteenSound()','canteen=canteenSound('+recording('drinking',20000,318000)+')');
 field=patch(field,'mallards=mallardSound()','mallards=mallardSound('+recording('mallards',20000,42400)+')');
 field=patch(field,'drum=drummingSound()','drum=drummingSound('+recording('drumming',16000,25920)+')');
 field=patch(field,'canopySound(null,','canopySound('+recording('canopy',16000,633872)+',');
 sounds.push(field);
 s=patch(s,"case 'whistleup':case 'whistledown':{",`case 'canyonCall':{
        surroundings?.clearCall(2.744);
        // Two falling pitches, heard again from the opposite wall.
        // All reflections use the player's two notes. No returning high call.
        for(const [dt,pan,level] of [[0,.076,1],[.127,.54,.172],[.248,-.31,.073],[.799,-.625,.327],[.824,-.374,.091],[1.084,.411,.068],[1.397,.631,.049]]){
          const send=dt?channel(pan):out;
          for(let i=0;i<2;i++){
            const at=t+dt+i*.37,f=i?815:1094;
            tone(send,at,(i?.52:.31)+dt*.311,.951*f,f,.079*level,'sine',.064+dt*.024);
            if(!dt){
              tone(send,at,i?.4:.27,f*1.911,f*2,.008,'sine',.04);
              rustle(send,at,.21,2080,1260,.021,.05)
            }
          }
        }
        break
      }
      case 'whistleup':case 'whistledown':{`);
 s=patch(s,"case 'whistleup':case 'whistledown':{","case 'whistleup':case 'whistledown':{\n        surroundings?.clearCall(3.148);");
 s=patch(s,'  function landscape() {','  let surroundings;\n'+sounds.join('\n')+'\n  function landscape() {');
 // The moving hull now plays its own rope and timber contact sounds.
 s=patch(s,'if(!p||!Districts.open(s,p.id))return;','if(!p||p.id===1||p.id>=3&&p.id<=7||!Districts.open(s,p.id))return;');
 s=patch(s,'    forest = layer(false);','    surroundings=fieldSound(layer);\n    forest = layer(true);');
 s=patch(s,'gale=layer(false);','gale=layer(true);');
 s=edit(s,'        breeze(-0.55, 275,','        birds = ctx.createGain();',`
        breeze(-.55,255,.073,.067,surroundings.sky.bus);
        breeze(.65,713,.037,.091,surroundings.sky.bus);
        breeze(-.16,2350,.009,.137,surroundings.sky.bus);`);
 s=patch(s,'breeze(0.05, 126, 0.108, 0.059, evening);','breeze(.05,126,.021,.053,evening);');
 s=patch(s,'fade(showers,weather.rain);','fade(showers,weather.rain*.43);');
 s=patch(s,'breeze(.43,4900,.051,.191,showers.bus,.23);','breeze(.43,3890,.027,.131,showers.bus,.18);');
 s=patch(s,'breeze(-.48, 430, .054, .205, lake.bus, .94);','breeze(-.48,370,.028,.151,lake.bus,.68);');
 s=patch(s,'breeze(.52, 1190, .018, .217, lake.bus, .93);','breeze(.52,1040,.009,.197,lake.bus,.72);');
 s=patch(s,'    const out = channel(pan);','    const out = channel(pan, sheet || volume);');
 // Stop sounds as the page closes, including the ends of earlier cues.
 s=patch(s,'window.MarshAudio = { unlock,',`function pictureSounds(){
   if(!ctx||!active||muted||ctx.state==='closed')return;
   const bus=ctx.createGain();bus.connect(volume);
   let live=true;
   return {
     play(name,pan){
       if(!live||!active||muted||ctx.state==='closed')return;
       if(name==='otter'||name==='duck')surroundings?.grove.page(name,channel(pan,bus));
       else play(name,pan,false,bus)
     },
     stop(){
       if(!live)return;
       live=false;bus.gain.setTargetAtTime(0,ctx.currentTime,.021);
       // Use audio time so suspending a tab cannot truncate the release.
       if(ctx.state==='closed'){bus.disconnect();return}
       const tail=ctx.createBufferSource();
       tail.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
       tail.onended=()=>bus.disconnect();
       tail.start(ctx.currentTime+.147)
     }
   }
 }
 window.MarshAudio = {
   musicBus:()=>volume,
    pictureSounds,
   bankBird:p=>surroundings?.bankBird(p),
   sillBird:(...args)=>surroundings?.sillBird(...args),
   albumVoice:(...args)=>surroundings?.albumVoice(...args),
   companion:(...args)=>surroundings?.companion(...args),
   forage:(cue,x,z,kind)=>surroundings?.forage(cue,x,z,kind),frog:(x,z,k)=>surroundings?.frog(x,z,k),
   habitat:(...args)=>surroundings?.habitat(...args),stems:(...args)=>surroundings?.stems(...args),
   wild:(...args)=>surroundings?.wild(...args),paw:(...args)=>surroundings?.paw(...args),
   hoof:(x,z,speed,size,ground,rear)=>surroundings?.hoof(x,z,speed,size,ground,rear),
   scree:(x,z,force)=>surroundings?.scree(x,z,force),
   wade:(x,z,k,kind)=>surroundings?.wade(x,z,k,kind),drip:(x,z,w)=>surroundings?.drip(x,z,w),
   crackle:k=>surroundings?.crackle(k),unlock,`);
 s=patch(s,'function setNight(darkness, warmth = 0) {',`function setNight(darkness,scene,yaw=0) {
    const warmth=active && scene?.hero ? surroundings.campfire(scene,yaw) : 0;`);
 s=patch(s,'hearth = ctx.createGain();','hearth = surroundings.fire.bus;');
 s=patch(s,'[birds, evening, hearth]','[birds, evening]');
 // Local insects replace the two always-on loops, leaving the low night air.
 s=edit(s,'        ambienceLoop(evening, -0.7,','        breeze(0.16, 510,');
 s=patch(s,'breeze(0.16, 510, 0.041, 0.75, hearth);','');
 s=patch(s,'ambienceLoop(hearth, 0.18, 8.7, true);','');
 s=patch(s,'function setEnvironment(s) {','function setEnvironment(s,heading=0,ground,time=s.phase||0) {');
 // A field observation is played on the story layer. Keep the outdoor
 // listener alive while the sighting is on screen, including in a replay.
 s=patch(s,'    menu = s.tale?.modal || s.paused',`    const watching=s.collection?.active||s.conversation?.active||s.tale?.modal?.observation||s.tale?.modal?.closeView||s.tale?.modal?.clearing;
    menu = (s.tale?.modal&&!watching) || s.paused`);
 s=patch(s,'s.book?.opened || s.journey.panel','(s.book?.opened&&!s.book.contact&&!s.collection?.active) || s.journey.panel');
 s=patch(s,'ease(outdoors.gain, menu ? .32 :',`const hut=s.tale?.modal;
    const crossing=hut?.film==='cabin'&&!hut.memory?(hut.unlocking?unit((hut.time-3.143)/1.636):1):null;
    const outsideAir=hut?.roomView?.window?.air||0;
    const shelter=crossing==null?0:Math.round(32*crossing*crossing*(3-2*crossing))/32*(1-.39*outsideAir);
    ease(outdoors.gain, crossing!=null?.81-.59*shelter-.123*outsideAir:menu ? .32 : watching ? .73 :`);
 s=patch(s,'    ease(air.frequency, Math.min(ctx.sampleRate * .48, 15500 * .072 ** focus), .095);',
   "    ease(air.frequency,crossing!=null?Math.min(ctx.sampleRate*.48,14700*.081**shelter):Math.min(ctx.sampleRate*.48,15500*.072**focus),.193);");
 s=patch(s,'    if (menu || ctx.currentTime < terrainAt || !window.Terrain) return;',
   '    if (menu || !window.Terrain || ctx.currentTime < terrainAt && surroundings.turn(s,heading)) return;');
 s=patch(s,'    landmark(s);','');
 s=patch(s,'    fade(gale,weather.wind+.25*weather.snow);','');
 s=patch(s,'channel(.75*dx/Math.hypot(d,31),outdoors)','channel(.75*surroundings.right(dx,p.y-h.y)/Math.hypot(d,31),outdoors)');
 s=edit(s,'    const {x, y} = s.hero;', '  function setNight(', '    surroundings.update(s,heading,ground,time);\n    landmark(s);\n  }');
 s=edit(s,'  function afterDark()', '  function sync() {',`  function marsh(){
    if(active)marshTimer=setTimeout(marsh,menu?2500:surroundings.call())
  }`);
 // Canvas, wood under tension and the lamp clasp use the same master
 // volume as the rest of the campsite. The journey supplies contact times.
 // Paper is within arm's reach; keep it below a warning in the brush.
 s=patch(s,'rustle(out,t,.21,1420,3500,.13,.035);',`rustle(out,t,.269,993,2631,.039,.063);
        rustle(out,t+.046,.178,1862,757,.017,.035);`);
 s=patch(s,'rustle(out,t+.10,.14,2250,755,.088,.023);','rustle(out,t+.122,.187,2032,624,.027,.049);');
 s=patch(s,'rustle(out,t,.42,1150,2700,.11,.073);','rustle(out,t,.562,1078,2508,.052,.123);');
 s=patch(s,'rustle(out,t+.27,.39,2600,920,.074,.057);','rustle(out,t+.293,.528,2360,828,.037,.097);');
 s=patch(s,"      case 'step':",`      // A sleeve brushes against the stock. An interface change should
      // never imitate an animal's footfall, especially on the back trail.
      case 'leap':
        rustle(out,t,.16,780,312,.046,.041);
        rustle(out,t+.054,.224,2480,1320,.033,.053);
        break;
      case 'bootsDown':
        surroundings.brush(t,false,true);
        tone(out,t+.013,.174,98,49,.042,'sine',.018);
        rustle(out,t+.046,.131,618,276,.052,.026);
        rustle(out,t+.105,.193,1620,709,.017,.039);
        break;
      case 'seedHush':
        rustle(out,t,.382,1617,814,.019,.077);
        rustle(out,t+.117,.289,2672,1767,.011,.074);
        for(const d of [.122,.178,.238,.314,.361])rustle(out,t+d,.101,2366,1432,.008,.038);
        break;
      case 'trailUp':
        rustle(out,t,.346,538,788,.022,.096);
        rustle(out,t+.074,.283,1248,601,.013,.136);
        break;
      case 'trailDown':
        rustle(out,t,.277,877,478,.022,.067);
        rustle(out,t+.081,.189,1816,781,.01,.076);
        break;
      case 'storyPaw':{
        surroundings?.clearCall(2.414);
        surroundings.leaf(t,out);
        rustle(out,t+.039,.218,446,162,.045,.041);
        rustle(out,t+.112,.374,1816,811,.029,.078);
        tone(out,t+.059,.21,92,63,.018,'sine',.046);
        for(const d of [.153,.201,.258,.351])rustle(out,t+d,.086,2640,1559,.013,.023);
        break
      }
      case 'sashLift':case 'sashSet':{
        const raise=name==='sashLift';
        const length=raise?.744:.399;
        rustle(out,t,length,417,183,.052,.067);
        rustle(out,t+.07,length*.853,1670,794,.024,.091);
        for(let i=0;i<3;i++){
           const a=t+i*.049;
           tone(out,a,length*.81,raise?154+24*i:187-17*i,raise?249+24*i:137-13*i,i?.0026:.0037,'sine',.088)
        }
        const end=t+length-.021;
        rustle(out,end,.047,728,357,.081,.001);
        tone(out,end,.098,132,83,.023,'sine',.003);
        break
      }
      case 'sillGrains':{
        for(const [j,d]of [0,.057,.081,.194,.21,.266,.323,.404,.505].entries()){
          rustle(out,t+d,.027,2310+j*136,1845,.027-j*.00109,.002);
          tone(out,t+d,.029,1448-47*j,667+j*67,.0056,'sine',.001)
        }
        break
      }
      case 'sillWing':{
        const wing=soft?[0,.049,.11,.175,.254]:[0,.071,.129,.19,.245];
        rustle(out,t,.351,2142,894,.008,.134);
        for(let j=0;j<wing.length;j++){
           const f=(soft?[1,.78,.805,.508,.241]:[.266,.427,.754,.71,1])[j],at=t+wing[j];
           rustle(out,at,.109,1080+37*j,688,.022*f,.031);
           rustle(out,at+.015,.068,3182,1877,.014*f,.015)
        }
        break
      }
      case 'sillToe':case 'sillPick':{
        const claw=name==='sillToe';
        for(const d of claw?[0,.027]:[0]){
           rustle(out,t+d,.026,claw?1814:2651,1034,.028,.002);
           tone(out,t+d,.045,claw?639:974,419,.008,'sine',.002)
        }
        break
      }
      case 'pinchStem':{
        rustle(out,t,.129,1250,462,.016,.031);
        rustle(out,t+.013,.078,2460,1708,.012,.009);
        break
      }
      case 'glovePick':{
        rustle(out,t,.24,1260,590,.036,.042);
        rustle(out,t+.09,.34,2640,1420,.024,.091);
        tone(out,t+.11,.084,386,358,.012,'sine',.016);
        break
      }
      case 'brushCrash':{
        // Weight on a brittle stem, then leaves dragging across the coat.
        // Use a short low contact and an irregular, much quieter tail.
        rustle(out,t,.079,841,338,.074,.007);
        rustle(out,t+.019,.063,1961,756,.086,.004);
        rustle(out,t+.046,.107,486,153,.123,.014);
        tone(out,t+.028,.145,108,62,.038,'sine',.008);
        rustle(out,t+.033,.35,3042,1283,.051,.051);
        rustle(out,t+.104,.514,1576,487,.046,.068);
        rustle(out,t+.269,.359,645,327,.025,.087);
        for(const [at,f,d] of [[.06,5519,.014],[.114,3228,.024],[.148,2166,.033],[.224,4210,.017],[.424,2781,.008]]){
          rustle(out,t+at,.082,f,f*.48,d,.005)
        }
        break
      }
      case 'storyBoot':{
        rustle(out,t,.112,430,271,.118,.019);
        rustle(out,t+.023,.213,1777,630,.065,.032);break
      }
      case 'boardStep':{
        surroundings.board(t,out);
        const hz=random(121,157);
        rustle(out,t+.027,.206,510,119,.021,.018);
        tone(out,t+.036,.18,hz,hz*.76,.008,'sine',.011);
        rustle(out,t+.097,.146,716,297,.011,.037);
        break
      }
      case 'bitSlide':
      case 'bitOut':{
        const place=name==='bitSlide';
        rustle(out,t,.217,place?2159:1475,place?782:2483,.043,.018);
        for(const [i,at] of (place?[.026,.133,.186,.256]:[.01,.064,.173]).entries()){
          rustle(out,t+at,.049,2953,935,.058,.003);
          tone(out,t+at,.076,1120+i*61,1090+i*57,.008,'sine',.002)
        }
        if(place)tone(out,t+.243,.097,388,341,.021,'triangle',.004);
        break
      }
      case 'barrelCatch':{
        rustle(out,t,.119,862,432,.068,.011);
        rustle(out,t+.079,.086,2447,622,.088,.002);
        tone(out,t+.083,.161,256,167,.036,'triangle',.004);
        for(const k of [1,1.69,2.734])tone(out,t+.084,.138,775*k,751*k,.013/k,'sine',.002);
        break
      }
      case 'hingeWood':{
        rustle(out,t,.093,1359,541,.065,.013);
        tone(out,t,.174,164,112,.029,'triangle',.006);
        rustle(out,t+.094,.686,411,239,.076,.136);
        tone(out,t+.115,.47,308,393,.012,'triangle',.134);
        for(let i=0;i<15;i++){
          const off=.13+i*.017+.0021*i*i,vol=.018*Math.sin(i*.213);
          tone(out,t+off,.085,428-i*2,454-i*4,vol,'triangle',.022);
          rustle(out,t+off,.056,865,418,vol*2,.013)
        }
        break
      }
      case 'ringGrip':{
        rustle(out,t,.271,626,221,.049,.028);
        rustle(out,t+.081,.14,2128,711,.043,.007);
        for(const k of [1,1.536,2.884])tone(out,t+.096,.149,1156*k,1152*k,.006/k,'sine',.003);
        break
      }
      case 'lodgeKey':{
        rustle(out,t,.205,636,354,.039,.038);
        for(const [at,f,a] of [[.042,1164,1],[.151,1276,.57],[.216,1152,.321]]){
          rustle(out,t+at,.05,2377,1104,.053*a,.003);
          for(const [k,v,d] of [[1,.014,.286],[1.536,.012,.234],[2.884,.008,.137]]){
            tone(out,t+at,d,f*k*1.006,f*k,v*a,'sine',.002)
          }
        }
        break
      }
      case 'turnTin':{
        rustle(out,t,.29,514,1314,.027,.042);
        for(const [k,v,d] of [[1,.009,.69],[1.677,.006,.64],[2.43,.005,.488],[3.9,.002,.251]])
          tone(out,t+.053,d,877*k,876*k,v,'sine',.004);
        break
      }
      case 'riceTouch':case 'chopsticks':{
        const hard=name==='chopsticks';
        rustle(out,t,.084,hard?1243:632,hard?1800:1136,hard?.024:.022,.009);
        if(hard)for(const [a,f,g] of [[0,772,1],[.051,665,.64]]){
          tone(out,t+a,.081,f,f*.91,.014*g,'sine',.0015);
          tone(out,t+a,.057,f*2.11,f*1.98,.006*g,'sine',.001)
        }else{
          rustle(out,t+.04,.171,422,772,.017,.026);
          tone(out,t,.078,289,151,.013,'sine',.006)
        }
        break
      }
      case 'tinToast':{
        // Two enamel rims. The shorter, lower second voice is the
        // almost-full cup, damped by the palm around its handle.
        rustle(out,t,.047,3262,1248,.039,.0015);
        rustle(out,t+.012,.087,1431,593,.032,.005);
        for(const [at,f,g] of [[0,883,1],[.005,746,.81]]){
           for(const [r,k,len] of [[1,.019,.35],[1.43,.013,.31],[2.317,.012,.247],[4.06,.006,.126]]){
             tone(out,t+at,len*g,f*r*1.004,f*r,k*g,'sine',.0011)
           }
        }
        rustle(out,t+.071,.273,583,2240,.017,.054);
        break
      }
      case 'tinLift':case 'tinSet':{
        const place=name==='tinSet',f=place?536:878;
        rustle(out,t,.113,place?823:3468,place?217:832,place?.084:.056,.005);
        if(place)tone(out,t,.232,187,94,.041,'sine',.005);
        else rustle(out,t+.026,.223,951,2533,.032,.061);
        for(const [k,v,d] of [[1,.013,.394],[1.677,.011,.388],[2.43,.009,.201],[3.9,.008,.154]]){
          tone(out,t+.013,d,f*k*1.002,f*k,v,'sine',.0015);
          if(place)tone(out,t+.084,d*.69,f*k*1.03,f*k*1.017,v*.38,'sine',.002)
        }
        break
      }
      case 'oldWillow':{
        rustle(out,t,.742,433,286,.039,.209);
        for(let i=0;i<8;i++){
          const at=t+.054*i+.0024*i*i;
          const f=138+27*Math.sin(i*.709);
          tone(out,at,.074,f,f-17,.011,'triangle',.012);
          rustle(out,at,.09,726,329,.016,.014)
        }
        for(let j=0;j<10;j++){
          const at=t+random(.433,.747),f=random(716,951);
          rustle(out,at,.057,2689,974,.026,.004);
          tone(out,at,.039,f,f*.766,.008,'sine',.003)
        }
        break
      }
      case 'clearLeaves':{
        rustle(out,t,.386,1173,514,.036,.078);
        for(let j=0;j<18;j++)rustle(out,t+random(.027,.431),random(.04,.148),random(1436,3789),731,random(.006,.019),.007);
        break
      }
      case 'dryBone':{
        rustle(out,t,.301,1114,277,.046,.079);
        for(const dt of [.027,.116]){
          const a=random(416,533);
          rustle(out,t+dt,.074,1606,912,.037,.006);
          tone(out,t+dt,.102,a,a*.851,.018,'triangle',.002);
          tone(out,t+dt,.076,a*2.72,a*2.437,.009,'sine',.001)
        }
        break
      }
      case 'flockRise':{
        for(let j=0;j<6;j++){
          const rate=random(.115,.168),start=t+j*.081;
          for(let beat=0;beat<7;beat++){
            const at=start+beat*rate+random(0,.019);
            const gain=(.017+.014*Math.sin(beat*.542))*(1-beat*.113);
            rustle(out,at,.074,random(1113,2337),random(340,710),gain,.012);
            rustle(out,at+.037,.091,random(2348,4117),1036,gain*.46,.011)
          }
        }
        for(let j=0;j<3;j++){
          const a=t+.168+j*.249,f=random(2637,3423);
          tone(out,a,.076,f,f*1.18,.0066,'sine',.016);
          tone(out,a+.067,.111,f*1.18,f*.933,.0051,'sine',.008)
        }
        break
      }
      case 'marginWhistle':{
        // Doyun's reply, hummed back very quietly over a page turn.
        for(const [dt,hz,dur] of [[0,1094,.296],[.368,815,.482]]){
          tone(out,t+dt,dur,hz*.955,hz,.019,'sine',.069);
          tone(out,t+dt+.113,dur*.93,hz*.986,hz*.999,.0038,'sine',.135);
          rustle(out,t+dt,.152,2110,1291,.006,.063)
        }
        break
      }
      case 'sketchLine':{
        // Friction rises in the middle of a pencil sweep and falls to
        // silence as the wrist slows. A few grains catch on the paper.
        const lead=ctx.createBufferSource(),grain=ctx.createBiquadFilter(),weight=ctx.createGain();
        lead.buffer=noise;grain.type='bandpass';grain.Q.value=1.24;
        const pitch=random(1726,2706),pressure=random(.017,.026);
        for(let i=0;i<=32;i++){
          const u=i/32,v=Math.sin(Math.PI*u),at=t+u*.748;
          grain.frequency.linearRampToValueAtTime(pitch*(.85+.71*v)*random(.94,1.093),at);
          weight.gain.linearRampToValueAtTime(pressure*v*random(.33,1.16),at)
        }
        lead.connect(grain);grain.connect(weight);weight.connect(out);
        lead.start(t,random(0,noise.duration-.75),.75);
        for(let j=0;j<5;j++){
          const a=t+random(.124,.62);
          rustle(out,a,random(.029,.081),random(2417,4546),1327,random(.003,.012),.011)
        }
        break
      }
      case 'reedGust':{
        rustle(out,t,1.813,718,1338,.021,.571);
        rustle(out,t+.341,1.47,1534,712,.022,.439);
        for(let j=0;j<9;j++){
          const u=random(.102,1.071);
          rustle(out,t+u,random(.128,.337),random(1796,4520),992,random(.0034,.009),random(.017,.105))
        }
        break
      }
      case 'hearthHiss':
        rustle(out,t,random(.94,1.58),random(420,840),334,random(.005,.012),.36);
        for(let i=0;i<4;i++){
          const start=t+random(.012,.422),amp=random(.002,.008);
          rustle(out,start,random(.04,.157),random(1012,3880),561,amp,.002)
        }
        break;
      case 'roofTimber':{
        const f=random(222,295);
        rustle(out,t,1.21,396,174,.042,.42);
        tone(out,t+.183,.58,f*.85,f,.009,'triangle',.175);
        for(let i=0;i<7;i++)rustle(out,t+.152+i*.049+random(.002,.031),.106,776,347,.019,.023);
        break
      }
      case 'thornSlip':{
        rustle(out,t,.243,1023,532,.029,.103);
        rustle(out,t+.083,.173,3522,1073,.035,.017);
        tone(out,t+.151,.088,636,211,.016,'triangle',.008);
        rustle(out,t+.177,.271,1851,906,.025,.041);
        break
      }
      case 'oilWipe':
        rustle(out,t,.406,1154,481,.039,.134);
        rustle(out,t+.053,.329,1902,1811,.022,.056);
        break;
      case 'mapFold':
        rustle(out,t,.347,1429,3101,.049,.074);
        rustle(out,t+.138,.35,2891,635,.043,.084);
        break;
      case 'snowProwl':
        surroundings.crunch(out,t,soft?.054:.082);
        rustle(out,t+.066,.34,960,276,soft?.034:.057,.068);
        tone(out,t,.224,79,42,soft?.009:.013,'sine',.024);
        break;
      case 'tentPole':
        tone(out,t,.15,soft?224:176,soft?102:84,.095,'sine',.003);
        rustle(out,t,.104,1860,438,.136,.004);
        rustle(out,t+.061,.166,780,302,.064,.014);
        break;
      case 'tentCloth':
        rustle(out,t,.79,350,989,.068,.22);
        rustle(out,t+.34,.83,1628,443,.089,.23);
        rustle(out,t+.79,.29,893,332,.085,.039);
        break;
      case 'tentTie':
        rustle(out,t,.215,2443,745,.093,.015);
        tone(out,t+.07,.117,308,121,.045,'triangle',.012);
        break;
      case 'tentLamp':
        rustle(out,t,.075,3700,1340,.069,.003);
        tone(out,t+.018,.34,1352,1350,.022,'sine',.003);
        tone(out,t+.065,.25,2032,2024,.011,'sine',.005);
        break;
      case 'woodSlide':
        rustle(out,t,.54,425,187,.112,.108);
        for(let i=0;i<4;i++)rustle(out,t+.085*i,.17,1266,754,.048,.031);
        break;
      case 'timber':case 'plank':case 'axeBite':{
        const light=name==='plank',split=name==='axeBite';
        const f=(light?242:119)*random(.92,1.08),k=soft?.75:1;
        // Short impact, then the two resonances of the wood under load.
        rustle(out,t,.079,split?3805:2277,526,.143*k,.002);
        rustle(out,t+.008,.176,638,197,.16*k,.005);
        tone(out,t,.155,f*1.36,f,.104*k,'sine',.002);
        tone(out,t+.009,.203,2.62*f,2.24*f,.035*k);
        if(split){
          rustle(out,t+.012,.159,3511,1823,.12,.006);
          tone(out,t+.018,.43,1172,1113,.023,'sine',.009)
        }else if(!light)rustle(out,t+.091,.18,960,310,.065,.027);
        break;
      }
      case 'kettle':{
        const f=soft?371:278;
        rustle(out,t,.115,2730,519,.124,.003);
        for(const [ratio,peak,tail] of [[1,.049,.55],[2.45,.024,.41],[4.36,.018,.27],[6.1,.009,.22]])
          tone(out,t,tail,f*ratio*1.015,f*ratio,peak,'sine',.003);
        if(!soft){
          rustle(out,t+.133,.08,3141,1334,.072,.004);
          tone(out,t+.137,.43,891,883,.017)
        }
        break;
      }
      case 'waterPour':
        rustle(out,t,.76,942,1720,.135,.105);
        rustle(out,t+.18,.51,2432,862,.108,.126);
        for(let i=0;i<11;i++){
          const f=random(282,545)+i*21;
          tone(out,t+.056*i,.084,f,f*1.58,.021,'sine',.008)
        }
        break;
      case 'masonry':
        rustle(out,t,.22,1745,438,.21,.003);
        tone(out,t,.137,193,88,.1);
        rustle(out,t+.087,.28,3688,903,.096,.008);
        break;
      case 'step':`);
 s=patch(s,"      case 'step':","      case 'step':\n        if(surroundings.brush(t,soft))break;");
 s=patch(s,"      case 'splash':","      case 'splash':\n        if(surroundings.brush(t,soft))break;");
 s=patch(s,"      case 'report':","      case 'report':\n        surroundings.quiet();");
 return s
};
