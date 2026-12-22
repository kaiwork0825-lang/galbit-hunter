// Small, independent stereo beds. Synthesis starts only when the sound is
// in range. Let the gain decay before stopping, so a border never clicks.
module.exports=function reserveSound(layer,right,bubble){
 const {sin,cos,PI,hypot,abs,exp,floor,max,min}=Math;
 const activeBeds=new Map(),rate=16000;
 let seed=714379;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=(a,b)=>a+(b-a)*rand();
 function river(a,t){
   // Irregular little runs over gravel with lower pitched bubbles towards
   // the end of a run. Leave silence between them and under the wildlife.
   const pitch=pick(260,715),span=pick(.27,.78),gain=pick(.009,.026);
   let flow=0,dark=0;
   for(let j=0;j<rate*span;j++){
     const u=j/(rate*span);
     flow+=.29*(pick(-1,1)-flow);dark+=.079*(flow-dark);
     a[floor(t*rate)+j]+=(flow-.72*dark)*gain*sin(PI*u)**2
   }
   for(let j=0;j<7+floor(34*rand());j++){
     const u=rand(),hz=pitch*(1.28-.67*u)*pick(.68,2.47);
     bubble(a,rate,t+u*span,hz,gain*pick(.36,1.66)*sin(PI*u))
   }
   return pick(.17,.72)
 }
 // A slow seep inside the reed bed and an occasional hollow gulp. Leave
 // space for the existing frogs and the wing tips of foraging bats.
 function backwater(a,t){
   const n=floor(rate*pick(.32,.81)),k=floor(t*rate),gain=pick(.009,.025);
   let rush=0,low=0,deep=0;
   const breath=pick(1.3,2.87),drag=pick(.081,.153);
   for(let j=0;j<n;j++){
     const u=j/n;
     rush+=drag*(pick(-1,1)-rush);low+=.042*(rush-low);deep+=.016*(low-deep);
     a[k+j]+=(low-deep+.27*(rush-low))*gain*sin(PI*u)**breath
   }
   if(rand()<.47){
     const count=1+floor(4*rand()),hz=pick(169,469);
     for(let j=0;j<count;j++)bubble(a,rate,t+.24+.124*j+pick(.006,.076),hz*pick(.86,1.78),gain*pick(.54,1.46))
   }
   return pick(.38,1.58)
 }
 function pine(a,t){
   // A gust moving through needles. Alternate a soft, wide crown with
   // closer sprays of short bright rustles, each on its own envelope.
   const n=floor(rate*pick(.38,.87)),k=floor(t*rate),gain=pick(.006,.018);
   const rateA=pick(.21,.41),rateB=pick(.027,.064);
   let light=0,dark=0,slow=0;
   for(let i=0;i<n;i++){
     const u=i/n;
     light+=rateA*(pick(-1,1)-light);dark+=rateB*(light-dark);
     slow+=.008*(dark-slow);
     a[k+i]+=gain*(light+.61*dark-1.61*slow)*sin(PI*u)**1.6
   }
   if(rand()<.28){
     const f=pick(107,167),r=exp(-PI*pick(11,29)/rate);
     let y=0,z=0;
     for(let j=0;j<n;j++){
       const u=j/n;
       const q=2*r*cos(2*PI*f*(1+.269*sin(2.95*u)+.043*sin(21*u))/rate);
       const w=q*y-r*r*z+pick(-1,1)*.008;
       a[k+j]+=.0048*w*sin(PI*u)**2;
       z=y;y=w
     }
   }
   return pick(.31,1.06)
 }
 function gorge(a,t){
   // Overlapping slow eddies with independent bass envelopes.
   const n=floor(rate*pick(.46,.91)),k=floor(t*rate),gain=pick(.034,.064);
   let slow=0,bass=0,body=0,spray=0;
   const f=pick(.026,.059),g=pick(.096,.173);
   for(let i=0;i<n;i++){
     const v=pick(-1,1);
     spray+=g*(v-spray);body+=f*(spray-body);
     bass+=.046*(body-bass);slow+=.021*(bass-slow);
     a[k+i]+=gain*(body-.79*slow+.85*(bass-slow)+.23*(spray-body))*sin(PI*i/n)**1.34
   }
   return pick(.121,.254)
 }
 function splash(a,t){
   const n=floor(rate*pick(.142,.51)),k=floor(t*rate),gain=pick(.006,.019);
   let hiss=0,rush=0;
   for(let i=0;i<n;i++){
     hiss+=.63*(pick(-1,1)-hiss);rush+=.27*(hiss-rush);
     a[k+i]+=gain*(hiss-.69*rush)*sin(PI*i/n)**1.73
   }
   return pick(.091,.32)
 }
 function piles(a,t){
   // A wave running up wood, a hollow sound under the boards as it
   // drains and a few smaller bubbles on the receding ripple.
   const span=pick(.46,.91),n=floor(rate*span),k=floor(t*rate);
   const speed=pick(1.8,3.51),gain=pick(.015,.044);
   let rush=0,band=0,low=0,deep=0;
   for(let i=0;i<n;i++){
     const u=i/n,v=pick(-1,1);
     rush+=.54*(v-rush);band+=.19*(rush-band);
     low+=.082*(band-low);deep+=.038*(low-deep);
     const crest=sin(PI*u)**1.46*(.84+.16*cos(speed*PI*u));
     a[k+i]+=gain*crest*((.97-u*.84)*(rush-band)+.51*(band-deep)+.92*u*(low-deep))
   }
   const roll=t+span*pick(.31,.49),pitch=pick(172,416);
   for(let j=0;j<13;j++){
     const dt=rand()**1.76*.46;
     bubble(a,rate,roll+dt,pitch*pick(1,2.7+dt*8),gain*pick(.08,.43)*(1-dt))
   }
   return pick(.61,1.96)
 }
 function winter(a,t){
   const k=floor(t*rate),n=min(a.length-k,floor(rate*pick(1.23,3.79)));
   // Snow absorbs the sharp rustle of needles. Broad, low air passes
   // through an opening, with a fleeting whistling partial on the crest.
   const tone=pick(239,469),peak=pick(.38,.74),r=exp(-PI*pick(21,59)/rate);
   let air=0,low=0,x=0,y=0;
   for(let i=0;i<n;i++){
     const u=i/n,wind=sin(PI*u)**1.44,sweep=sin(3.76*u);
     const v=pick(-1,1);
     air+=.111*(v-air);low+=.029*(air-low);
     const hz=tone*(.914+.091*sweep+.011*cos(u*19.3));
     const p=2*r*cos(2*PI*hz/rate)*x-r*r*y+.0092*v;
     y=x;x=p;
     const edge=max(0,1-abs(u-peak)*3.17);
     a[k+i]+=wind*(.029*(air-.61*low)+.0052*x*edge*edge)
   }
   return pick(1.16,3.1)
 }
 function start(name,length,emit){
   const group=layer(true),sources=[];
   for(const side of [-1,1]){
     const n=length*(side<0?1:1.31),clip=ctx.createBuffer(1,floor(rate*n),rate),a=clip.getChannelData(0);
     for(let t=.04;t<n-.92;)t+=emit(a,t,side);
     const src=ctx.createBufferSource();
     src.buffer=clip;src.loop=true;src.connect(channel(.58*side,group.bus));
     src.start(0,rand()*n*.92);sources.push(src)
   }
   const entry={group,sources};activeBeds.set(name,entry);return entry
 }
 function mix(name,level,pan,length,emit){
   let entry=activeBeds.get(name);
   if(level>.012){
     if(!entry)entry=start(name,length,emit);
     entry.last=ctx.currentTime;
     fade(entry.group,level,pan)
   }else if(entry){
     fade(entry.group,0,0);
     if(ctx.currentTime-entry.last>2.9){
       for(const src of entry.sources){src.stop();src.disconnect()}
       entry.group.bus.disconnect();entry.group.pan?.disconnect();activeBeds.delete(name)
     }
   }
 }
 return (s,x,z,water,still,bankPan,canopy,gust,rumble,falls,pan)=>{
   const w=s.weather,zone=Districts.index(x*8,z*8);
   const current=zone===1?water*(1-.74*still)*(1-.64*w.rain):0;
   mix('river',current*.94,bankPan,11.56,river);
   const marsh=zone===7?water*(.64+.27*still)*(1-.68*w.rain):0;
   mix('seep',marsh,bankPan,18.54,backwater);
   const limbs=zone===2?canopy*(.19+.63*w.wind)*(.62+gust)*(1-.4*w.rain):0;
   mix('pine',limbs,-.42*right(1,.24),13.17,pine);
   const winterGust=zone===5?(.13+.81*w.wind+.27*w.snow)*(.47+.71*gust)*(1-.67*canopy):0;
   mix('winter',winterGust,-.43*right(1,.24),16.18,winter);
   mix('gorge',rumble*rumble,.72*pan,10.82,gorge);
   mix('spray',.57*falls**3,pan,8.73,splash);
   const pier=Discoveries.list[4],dx=pier.x/8-2.84-x,dz=pier.y/8-z;
   const reach=zone===4?max(0,1-hypot(dx,dz)/17)**1.27:0;
   mix('piles',reach*(.81+.39*w.wind),.69*right(dx,dz)/hypot(dx,dz,2),13.49,piles)
 }
}
