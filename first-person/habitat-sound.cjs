// Installed in the same audio closure as the wind, so muting and
// breath focus affect nearby wildlife and distant ambience together.
module.exports=function habitatSound(right,scene,quietUntil,occupy){
 const {min,max,hypot,sin,PI}=Math;
 const next=Object.create(null),calls=new Map();
 const limits={
   crowWing:[17,.145],mudTap:[9,.17],bridgeTurn:[23,.71],bridgeReply:[22,.85],
   bunting:[13,1.16],buntingReply:[13,1.16],fisher:[19,.67],riverAnswer:[15,.497],wingtip:[11,.079],riffle:[14,.122],flutter:[12,.084],rush:[15,.14],
   litter:[6.8,.148],rise:[12,.12],plunge:[14,.12]
 };
 // Store the kinds of call as short, band-limited slurs. A bunting
 // articulates three syllables, a kingfisher makes one clear falling sweep.
 function voice(kind){
   if(calls.has(kind))return calls.get(kind);
   const fisher=kind==='fisher'||kind==='riverAnswer',rate=24000;
   let seed=fisher?20471:kind==='buntingReply'?55447:39857;
   const air=(low,high)=>low+(high-low)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const b=ctx.createBuffer(1,Math.floor(rate*.71),rate),a=b.getChannelData(0);
   const mate=kind==='riverAnswer';
   const phrase=kind==='bridgeTurn'?[[0,.087,2250,3710,2590,.85],[.132,.061,2320,3840,3160,.77],
     [.211,.083,3240,4110,2110,.58],[.317,.052,2630,3340,2200,.43]]:
     kind==='bridgeReply'?[[0,.093,2190,3670,2440,.77],[.154,.115,2740,3920,1810,.7]]:
     mate?[[0,.153,3180,3810,2770,.87],[.19,.078,2910,3030,2770,.36]]:fisher?[[0,.307,3010,4060,2520,1]]:kind==='buntingReply'?
      [[0,.161,2900,3260,2430,.77],[.227,.224,2360,2950,3220,.94]]:
      [[0,.119,3220,4150,2860,1],[.142,.194,2710,3470,2490,.76],[.386,.084,2860,3810,3260,.53]];
   for(const [at,span,start,top,end,level] of phrase){
     let phase=0;
     const offset=Math.round(rate*at),n=Math.round(span*rate);
     for(let i=0;i<n;i++){
       const u=i/n,t=i/rate;
       const tr=sin(2*PI*(t*(fisher?27:38)+.24*u*u));
       const f=start*(1-u)**2+2*u*(1-u)*top+u*u*end+tr*(fisher?28:96);
       phase+=2*PI*(f+air(-13,13))/rate;
       const amp=level*(.84+.16*tr)*sin(PI*u)**.87;
       a[offset+i]=amp*(sin(phase)+.119*sin(2*phase)+air(-.062,.062))
     }
   }
   for(let i=a.length-1;i>=1598;i--)a[i]+=.117*a[i-1598]+(i>=3419?.061*a[i-3419]:0);
   calls.set(kind,b);return b
 }
 function play(kind,x,z,strength=1){
   const s=scene();
   if(!s||!active||menu||s.awaitDeparture||s.journey.busy||!limits[kind])return;
   const now=ctx.currentTime,[reach,pause]=limits[kind];
   const dx=x-s.hero.x/8,dz=z-s.hero.y/8,d=hypot(dx,dz);
   const call=kind==='bridgeTurn'||kind==='bridgeReply'||kind==='bunting'||kind==='buntingReply'||kind==='fisher'||kind==='riverAnswer';
   if(now<next[kind]||call&&now<quietUntil()||d>=reach||strength<=0)return;
   const t=now+.008,k=unit((reach-d)/(reach-1))**1.36*min(1.25,strength)*(1-.4*damp);
   if(k<.025)return;
   next[kind]=now+pause;
   const out=channel(.88*right(dx,dz)/hypot(d,1.09),outdoors);
   if(call){
     next.bridgeTurn=next.bridgeReply=next.riverAnswer=next.fisher=next.bunting=next.buntingReply=t+1.43;
     occupy(t+1.43);
     const src=ctx.createBufferSource(),gain=ctx.createGain();
     src.buffer=voice(kind);src.playbackRate.value=random(.923,1.054);
     gain.gain.value=k*(kind==='fisher'?.024:.018);
     src.connect(gain);gain.connect(out);src.start(t);
     if(kind!=='fisher'&&kind!=='riverAnswer')return {rate:src.playbackRate.value}
   }else if(kind==='crowWing'){
     rustle(out,t,.223,527,184,.151*k,.023);
     rustle(out,t+.026,.147,1780,602,.095*k,.026);
     rustle(out,t+.117,.104,839,2911,.037*k,.023)
   }else if(kind==='mudTap'){
     rustle(out,t,.081,772,216,.076*k,.006);
     rustle(out,t+.029,.12,2342,1240,.041*k,.02)
   }else if(kind==='wingtip'){
     // A small bird beats quickly. Carry a little high, papery air
     // through the return stroke, with no footfall in the low band.
     rustle(out,t,.166,2430,1460,.0146*k,.041);
     rustle(out,t+.029,.083,4600,2320,.0132*k,.017);
     rustle(out,t+.083,.106,2760,1310,.0079*k,.035);
   }else if(kind==='riffle'){
     rustle(out,t,.327,2330,1110,.036*k,.037);
     rustle(out,t+.037,.431,1011,1980,.029*k,.069);
     for(let j=0;j<7;j++){
       const start=t+.025+j*j*.0067;
       const f=random(770,1630);
       tone(out,start,random(.027,.086),f,f*random(1.08,1.29),random(.0017,.0049)*k,'sine',.004)
     }
   }else if(kind==='flutter'||kind==='rush'){
     const n=kind==='rush'?4:1;
     for(let i=0;i<n;i++){
       const at=t+.079*i,g=k*random(.79,1.12)*(1-.17*i);
       rustle(out,at,.144,903,340,.097*g,.024);
       rustle(out,at+.014,.118,2950,1060,.061*g,.014);
       rustle(out,at+.051,.113,962,2205,.025*g,.046)
     }
   }else if(kind==='litter'){
     const dry=1-.73*unit(s.weather.wet);
     rustle(out,t,.306,911,413,.063*k,.042);
     for(let i=0;i<6;i++){
       const at=t+random(.01,.47)**2;
       rustle(out,at,random(.033,.121),random(1470,3890),random(850,1433),.053*k*dry,random(.003,.017))
     }
   }else{
     const land=kind==='plunge';
     rustle(out,t,land?.225:.14,1741,468,k*(land?.13:.081),.011);
     rustle(out,t+.036,.337,723,1864,k*(land?.073:.045),.05);
     for(let i=0;i<(land?9:4);i++){
       const f=random(359,1825),at=t+random(.06,.51)**2;
       tone(out,at,random(.037,.109),f,f*1.27,random(.004,.017)*k,'sine',.003)
     }
   }
 }
 play.clip=id=>voice(id?'buntingReply':'bunting');
 return play
}
