// Embedded in the audio closure so all animal sounds follow the in-game
// volume, outdoor mix, focus filter and mute controls, including offline.
module.exports=function animalSound(right,scene,quietUntil,imprint,powder){
 const {sin,cos,PI,max,min,hypot,sqrt}=Math;
 const next=Object.create(null);
 let player;
 function space(group,x,z,reach,gap){
   if(!active||menu)return;
   const s=scene();
   if(!s||s.awaitDeparture||s.journey.busy)return;
   const now=ctx.currentTime;
   if(s.hero!==player){player=s.hero;for(const k in next)delete next[k]}
   if(now<next[group])return;
   const dx=x-player.x/8,dz=z-player.y/8,d=hypot(dx,dz);
   if(d>=reach)return;
   const level=unit((reach-d)/(reach-1))**1.27*(1-.39*damp);
   if(level<.018)return;
   next[group]=now+gap;
   const out=channel(.91*right(dx,dz)/hypot(d,1.04),outdoors);
   return {out,d,t:now+.009,amp:level*random(.89,1.07)}
 }
 // The forepaws of a leaping rabbit meet the ground together, followed
 // by a softer scuff from the hind feet. Pads and claws have less ring
 // than split hooves. Keep the tiny animals quiet beyond a few metres.
 function paw(kind,x,z,speed,size,ground,impact=false){
   if(speed<.12)return;
   const hop=kind==='rabbit'||kind==='snowhare'||kind==='squirrel';
   const claw=kind==='boar'||kind==='badger'||kind==='bear';
   const soft=kind==='lynx'||kind==='tiger'||kind==='leopard';
   const pace=unit(speed/4),mass=min(kind==='bear'?1.42:1.18,max(.28,size));
   const drive=impact==='push';
   const q=space(impact&&!drive?'landing':'foot',x,z,(impact?9.7:3.9)+7.6*mass+2.7*pace,drive?.122:.069);
   if(!q)return;
   const {out,t,amp}=q,wood=ground==='wood',earth=ground==='earth',snow=ground==='snow';
   const k=amp*(.44+.62*mass+.45*pace)*(soft?.63:1);
   const pitch=(impact?random(.953,1.034):random(.92,1.12))/sqrt(mass);
   if(drive){
     // One quick scrape at the braced hind paw. Leave room for the
     // moving forefeet and for any pack member still calling.
     rustle(out,t,.173,426*pitch,152*pitch,.087*k,.022);
     if(snow)powder(out,t+.008,.061*k);
     else if(ground==='mud')imprint(out,t+.012,.84*k,mass,pace);
     else rustle(out,t+.027,.194,wood?1370:1889,631,k*.063,.021);
     return
   }
   if(impact){
     // Two slightly offset forelegs compress the ground, then the
     // surface scatters. Keep the ordinary walking mix untouched.
     const low=k*mass;
     for(const lag of [0,.044]){
       const force=lag?.54:1;
       tone(out,t+lag,.159,131*pitch,57*pitch,.044*low*force,'sine',.007);
       rustle(out,t+lag,.187,318*pitch,87*pitch,.146*low*force,.026)
     }
     if(snow)powder(out,t+.029,.091*k);
     else if(ground==='mud')imprint(out,t+.011,k*1.21,mass,pace);
     else rustle(out,t+.049,.218,earth?1157:1889,384,k*.082,.016);
     return
   }
   if(snow&&(kind==='wolf'||kind==='bear')){
     // A short compression of loose crystals rather than the ringing
     // low impact of claws on a board. No second impact at toe-off.
     rustle(out,t,.148,341*pitch,132*pitch,.033*k,.021);
     powder(out,t+.004,k*(.061+.024*pace));
     return
   }
   rustle(out,t,.13,365*pitch,116*pitch,k*(wood?.102:.079),.012);
   if(wood||claw)tone(out,t,.076,(wood?185:108)*pitch,74*pitch,k*(wood?.019:.011),'sine',.004);
   if(ground==='mud')imprint(out,t+.01,.86*k,mass,pace);
   else if(wood||earth)rustle(out,t+.009,.081,claw?1610:920,384,.068*k,.004);
   else rustle(out,t+.008,.183,snow?1078:2490,821,k*(snow?.07:.056),.018);
   if(hop||claw)rustle(out,t+(hop?.064:.029),.105,hop?1840:1004,516,k*.058,.013)
 }
 function wild(cue,kind,x,z,alert=false){
   if(cue==='stir'||cue==='flee'){
     const p=scene()?.hero;
     if(!p||hypot(x-p.x/8,z-p.y/8)<(cue==='stir'?7:11))return;
     const q=space('distant',x,z,38,.32);
     if(!q)return;
     const {out,t,amp}=q;
     rustle(out,t,.34,1370,537,.131*amp,.048);
     rustle(out,t+.1,.3,542,1631,.092*amp,.041);
     if(cue==='flee')rustle(out,t+.21,.57,1837,429,.153*amp,.061);
     return
   }
   const flight=cue==='wing',voice=cue==='call'||cue==='grunt'||cue==='bark';
   if(!flight&&ctx.currentTime<quietUntil())return;
   const tiny=kind==='rabbit'||kind==='snowhare'||kind==='squirrel',small=kind==='duck'||kind==='pheasant';
   if(kind==='crane'&&cue==='call'){
     const q=space('voice',x,z,alert?30:14.5,alert?.54:.38);
     if(q)craneCall(q.out,q.t,q.amp,q.d,alert);
     return
   }
   const q=space(flight?'wing':voice?'voice':'brush',x,z,
     flight?35:voice?32:tiny?5.6:9.5,flight?.084:voice?.54:.24);
   if(!q)return;
   const {out,t,amp}=q;
   const k=amp*(tiny?.79:1);
   if(kind==='otter'&&cue==='nibble'){
     // Short wet exhalation, two small jaw closures and a swallow.
     // Keep the familiar dry four-beat gnaw for the rodents.
     rustle(out,t,.219,1463,3374,.052*k,.034);
     rustle(out,t+.016,.155,673,281,.064*k,.079);
     for(const beat of [.065,.337]){
       const f=random(821,1240);
       rustle(out,t+beat,.069,2164,716,.06*k,.004);
       rustle(out,t+beat+.009,.121,443,1251,.052*k,.011);
       tone(out,t+beat+.027,.043,f,f*1.316,.013*k,'sine',.003)
     }
     rustle(out,t+.551,.127,323,152,.069*k,.035);
     tone(out,t+.576,.086,181,295,.018*k,'sine',.016)
   }else if(cue==='nibble'){
     const f=tiny?1.32:kind==='beaver'?.78:1;
     for(const beat of [0,.136,.287,.56]){
       const g=k*random(.69,1.12),p=f*random(.84,1.14);
       rustle(out,t+beat,.092,2170*p,690*p,.086*g,.007);
       rustle(out,t+beat+.012,.112,589*p,1400*p,.047*g,.018)
     }
     rustle(out,t+.02,.38,1380,2210,.031*k,.114)
   }else if(cue==='snuffle'&&(kind==='tiger'||kind==='leopard'||kind==='lynx'||kind==='wolf')){
     // A low sustained inhalation at scent, two shorter draws on alert.
     const f=kind==='tiger'?.71:kind==='lynx'?1.12:.94;
     for(const d of alert?[0,.302]:[0]){
       const g=k*(d?.61:1);
       rustle(out,t+d,alert?.297:.61,313*f,726*f,.155*g,alert?.078:.18);
       rustle(out,t+d+.048,alert?.246:.425,1291*f,573*f,.074*g,alert?.054:.11);
       rustle(out,t+d+.098,.25,293*f,152*f,.091*g,.073)
     }
   }else if(cue==='snuffle'||cue==='root'){
     const low=cue==='root',f=tiny?1.57:low?.68:1;
     for(const beat of [0,tiny?.164:low?.31:.227]){
       const g=k*(beat?.74:1);
       rustle(out,t+beat,tiny?.167:.3,489*f,1244*f,.129*g,.067);
       rustle(out,t+beat+.045,tiny?.15:.24,2017*f,691*f,.074*g,.044)
     }
     if(low){
       rustle(out,t+.05,.54,720,276,.122*k,.112);
       rustle(out,t+.13,.29,2321,827,.078*k,.052);
       rustle(out,t+.41,.23,1522,397,.06*k,.02)
     }
   }else if(flight){
     const span=small?.164:.338,g=k*(small?.66:.92)/(1+.13*q.d);
     rustle(out,t,span,small?871:513,173,.149*g,span*.22);
     rustle(out,t+span*.114,span*.82,1829,402,.091*g,span*.17);
     rustle(out,t+span*.55,span*.49,1021,2764,.039*g,.031)
   }else if(cue==='preen'){
     for(const d of [0,.194,.486])rustle(out,t+d,.24,1344,2763,.045*k,.056)
   }else if(cue==='peck'){
     rustle(out,t,.079,1741,623,.098*k,.004);
     rustle(out,t+.014,.199,2476,977,.044*k,.026)
   }else if(voice)voiceNote(out,t,k,kind,cue)
 }
 // A single, short alarm over the reeds. At rest the breath breaks
 // into pulses that only carry to a nearby listener.
 const craneVoices=[];
 function craneCall(out,t,k,distance,alert){
   const pick=Math.floor(random(0,3)),index=pick+(alert?0:3);
   if(!craneVoices[index]){
     const hz=24000,clip=ctx.createBuffer(1,Math.ceil(hz*.859),hz);
     craneWave(clip.getChannelData(0),hz,alert,pick);
     craneVoices[index]=clip
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   const filter=ctx.createBiquadFilter();
   filter.frequency.value=1450+3600*unit(1-distance/(alert?28:15));
   filter.type='lowpass';filter.Q.value=.32;
   src.buffer=craneVoices[index];src.playbackRate.value=random(.962,1.032);
   gain.gain.value=k*(alert?.041:.026);
   src.connect(filter);filter.connect(gain);gain.connect(out);src.start(t);
   rustle(out,t+.04,alert?.43:.39,1450,640,k*(alert?.031:.022),.049)
 }
 const craneWave=(audio,hz,alert,variant)=>{
 const {sin,cos,exp,PI,max,abs}=Math;
 const seedStart=6181+variant*127+(alert?613:0),tau=2*PI;
 let seed=seedStart,ph=0,rough=0,lip=0,osc=0,trace=0;
 const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1);
 const unit=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=unit(x);return x*x*(3-2*x)};
 const duration=alert?.445+.046*variant:.477+.067*variant;
 const gap=variant-1,rate=alert?823+gap*38:446+gap*18;
 const count=Math.floor(hz*duration);
 let amp=.001;
 for(let i=0;i<count;i++){
    const u=i/count,t=i/hz;
    const q=noise();rough=.94*rough+.06*q;lip=.996*lip+.004*noise();
    const flutter=tau*t*(29.73+3.3*gap+1.07*sin(8.56*t+1.1))+.24*sin(t*48)+.28*gap;
    const rattle=sin(t*258.9+sin(t*47.6)*1.974+lip*8+rough*.25);
    const pulse=.5+.5*sin(flutter),breath=sin(t*22.4);
    const pitch=alert?
      .654+.397*ease((u+.01)/(.15+.029*gap))-.084*u-.241*ease((u-.61+gap*.047)/.422)+.013*breath+.013*sin(flutter+8.794*t):
      1+.045*breath-.119*u+.031*sin(flutter)-.034*cos(8.52*t);
    ph+=tau*rate*(pitch+.177*lip+.06*rough)/hz;
    const a=sin(ph+.055*rattle+.087*sin(2*ph)+.04*rough);
    const b=sin(2*ph+.086*sin(ph)+.075*sin(2*flutter));
    const h=sin(3*ph+.29*cos(2*ph)+.159*sin(flutter));
    const v=alert?(.66+.21*u)*a+(.693-.283*u)*b+.34*h+.16*sin(4*ph+.8*lip)+.099*sin(5*ph):.79*a+.277*b+.28*h+.12*sin(4*ph);
    const gate=alert?.609+.153*pulse+.121*sin(t*34.87)+(.14+.16*u)*rattle:.038+.622*pulse**2.61+.098*rattle+.024*sin(ph*.5);
    const wind=(alert?.062:.061)*q+(alert?.36:.193)*rough;
    const swell=alert?ease(u/.107)*ease((1-u)/.466)*(.969-.236*ease((u-.192)/.207)):ease(u/.272)*ease((1-u)/.413);
    osc=.64*osc+.36*(v*(gate+.4*lip)+wind*(.86+.38*gate));
    trace=.88*trace+.12*osc;
    audio[i]=swell*(osc-.7*trace);
    amp=max(amp,abs(audio[i]))
 }
 const delay=Math.floor(hz*(.075+.007*variant)),echo=Math.floor(hz*.143);
 for(let i=audio.length-1;i>=delay;i--)audio[i]+=.187*audio[i-delay]+(i>=echo?.051*audio[i-echo]:0);
 for(let j=0;j<audio.length;j++)audio[j]/=amp
};
 // A short breath excites two resonances. Vary the pressure within
 // a pitch cycle for rough throats, and let a little of the air pass
 // unvoiced. Generate only the animals actually heard on this outing.
 const calls=new Map();
 // Vary the attack and the raspy fall of successive fox alarms.
 const yaps=[[.213,407,842,276,1459,2778,.62,.073],
   [.249,353,698,224,1312,2542,.57,.072],[.192,463,921,419,1424,2981,.68,.069]];
 let yap=0;
 function voiceNote(out,t,k,kind,cue){
   const fox=kind==='fox';
   if(fox)yap=(yap+1+Math.floor(random(0,2)))%yaps.length;
   const key=fox?kind+yap:kind;
   const rate=24000;
   // Length, initial/peak/final pitch, two resonances, breath and level.
   const settings={
     swan:[.52,274,426,326,635,1230,.13,.062],
     duck:[.205,275,362,192,1070,1740,.23,.081],
     pheasant:[.31,725,1220,760,1450,2790,.32,.06],
     fox:yaps[yap],
     wolf:[.31,208,377,114,576,1220,.59,.071],
     boar:[.34,101,149,68,415,979,.61,.097],
     buffalo:[.513,65,92,54,232,478,.53,.103],
     bear:[.43,81,105,61,392,774,.76,.109]
   };
   const spec=settings[kind];
   if(!spec)return;
   const [len,start,top,end,f1,f2,airiness,level]=spec;
   const rough=cue!=='call',bird=kind==='duck'||kind==='pheasant';
   let buf=calls.get(key);
   if(!buf){
     buf=ctx.createBuffer(1,Math.ceil(rate*(len+.214)),rate);calls.set(key,buf);
     const a=buf.getChannelData(0),n=Math.floor(rate*len);
     const bark=cue==='bark',grunt=cue==='grunt';
     const tau=2*PI,attack=fox?.179:bark?.087:rough?.18:bird?.15:.32;
     const breath=kind==='boar'?38:kind==='bear'?21:kind==='buffalo'?16:29;
     let ph=0,jitter=0,fuzz=0,y0=0,y1=0,z0=0,z1=0,peak=.01;
     const r1=Math.exp(-PI*f1/(rate*(rough?2.1:4.5))),r2=Math.exp(-PI*f2/(rate*4));
     for(let i=0;i<n;i++){
       const u=i/n,at=i/rate,v=u<attack?1-(1-u/attack)**2:1-((u-attack)/(1-attack))**.78;
       const swell=u<attack?start+(top-start)*v:end+(top-end)*v;
       jitter+=.047*(random(-1,1)-jitter);fuzz+=.46*(random(-1,1)-fuzz);
       const tremor=sin(tau*(at*(rough?breath:13)+.16*sin(at*31)));
       const hz=swell*(1+.013*tremor+jitter*(rough?.55:bird?.36:.088));
       ph+=hz/rate;
       if(ph>=1)ph--;
       const valve=bird?.16:bark?.26:grunt?.21:.38;
       const wave=ph<valve?sin(ph*PI/valve):-.25*sin((ph-valve)*PI/(1-valve));
       const throat=kind==='swan'?.28:0;
       const breathNoise=airiness*(grunt?(.64+.74*wave):bark?(.84+.71*u):1);
       const pulse=wave*(1-airiness)+fuzz*breathNoise+
         throat*(.58*sin(2*tau*ph)+.21*sin(3*tau*ph))*(1+.46*sin(183*at+4*sin(13*at)));
       const open=.92+.11*v+(grunt?.09*tremor:0);
       const y=(1-r1)*pulse+2*r1*cos(tau*f1*open/rate)*y1-r1*r1*y0;
       const z=(1-r2)*pulse+2*r2*cos(tau*f2*open/rate)*z1-r2*r2*z0;
       y0=y1;y1=y;z0=z1;z1=z;
       const shape=fox?min(1,at/.027)*(1-u)**1.13*(.88+.12*sin(at*263)):bark?min(1,at/.019)*(1-u)**1.63:sin(PI*u)**(rough?.67:.62);
       const env=min(1,at/.022)*shape*(1+(grunt?.49:rough?.23:.08)*tremor);
       a[i]=env*(.54*y+.77*z+(bird?.021:.009)*fuzz);
       peak=max(peak,Math.abs(a[i]))
     }
     // A short, diffuse reflection over the bank, below the direct call.
     for(let i=a.length-1;i>=1453;i--)a[i]+=.102*a[i-1453]+(i>=3641?.048*a[i-3641]:0);
     for(let i=0;i<a.length;i++)a[i]/=peak
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buf;src.playbackRate.value=random(.954,1.054);
   gain.gain.value=k*level;src.connect(gain);gain.connect(out);src.start(t);
   rustle(out,t,len,rough?645:1230,rough?219:780,.043*k,.042);
   if(rough)rustle(out,t+len*.42,len*.82,kind==='fox'?1860:815,397,.072*k,.032)
 }
 return {paw,wild}
}
