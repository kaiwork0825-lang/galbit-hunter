// Small contacts on the forest floor, waterfowl and the field camera.
// The buffers belong to one AudioContext and are generated only on demand.
function groveSound(right,listener,quietUntil,occupy,spring,swans,catLaps,tiger,drum,mallards,fordClip,denVoice,shoalVoice,pupVoice,challengeVoice,barkVoice){
 const {PI,sin,cos,max,min,abs,hypot,exp,floor}=Math,tau=2*PI,rate=24000;
 // Horizontal reach (m), minimum interval, peak and buffer length.
 const sounds={
   rimeBreath:[19,.81,.126,1.23],fieldSnow:[65,1.38,.086,1.52],fieldHooves:[83,.936,.186,1.49],fieldPads:[79,.923,.166,1.41],fieldGrass:[84,.95,.143,1.57],
   fieldWater:[85,.911,.085,1.52],fieldWings:[86,.911,.169,1.41],
   kitCall:[56,.626,.066,.7],softPrust:[52,.515,.082,.7],noseTouch:[45,.331,.047,.7],
   pineBreak:[59,.69,.094,1.04],pineHuff:[38,.89,.063,1.13],
   bearRoar:[56,.228,.312,2.4],wolfThreat:[63,.244,.166,3],
   wolfSniff:[29,1.36,.044,.81],wolfWhine:[42,3,.084,1.413],
   wolfPup0:[24,.377,.072,.875],wolfPup1:[24,.377,.072,.523],
   wolfPup2:[24,.377,.072,.855],wolfPup3:[24,.377,.072,.92],
   wolfCall:[136,3.1,.078,4.24],wolfReply:[127,2.61,.061,3.56],wolfWarn:[59,1.2,.238,.72],
   tailContact:[18,1.25,.031,.638],
   stoneSlip:[59,.73,.078,.45],plunk:[63,.37,.133,.73],
   drake:[45,.614,.056],henOverWater:[62,1.013,.091],henClose:[49,.761,.059],lowQuack:[44,.659,.046],
   swanUp:[59,.195,.088],lonelySwan:[56,.388,.081],swanFeet:[36,.023,.143],
   snowHoof:[26,.119,.107,.324],caribou:[24,.118,.116,.19],
   springLap:[24,.184,.157,.26],deerSip:[17,.409,.052,.634],chinDrop:[10,.054,.013,.17],lapping:[68,.183,.076],lapEnd:[63,1.146,.057],wetPad:[55,.193,.056,.382],shallows:[57,.221,.061,.52],tailCall:[25,1.66,.047,.776],peelBark:[11,.77,.078,.665],
   rubBark:[21,.285,.109,.49],rubBack:[16,.207,.074,.405],tapBark:[37,.035,.073,.281],probeBark:[19,.106,.048,.241],chip:[31,.89,.044,.55],
   combTap:[28,.87,.157,1.02],huffHoney:[28,.92,.128,1.09],hiveBuzz:[29,2.8,.101,2.94],
   sift:[24,1.25,.089,1.89],leafStep:[4,.116,.071,.48],bee:[7,.374,.021,1.02],
   pad:[53,.17,.164,.47],squelch:[53,.17,.103,.63],bowWater:[53,.71,.068,1.16],flush:[51,1.07,.139,1.32],
   prowl:[49,.23,.152,1.04],rumble:[67,1.22,.116],snarl:[73,1.36,.206],
   bat:[13,1.51,.062,.575],charm:[24,1.3,.091,1.58],bell:[52,4.72,.142,7.71],
   thicketFlight:[26,.39,.049,1.15],
   bough:[22,.52,.083,.94],settle:[15,.51,.047,.86],
   soilScrape:[8,.89,.108,.937],bramble:[10,1.07,.081,.866],looseWing:[9,.85,.071,.825],
   reedBrush:[10,.73,.073,1.41],reedDrop:[7,.22,.041,.39],
   crocHiss:[24,.62,.074,1.351],crocSurge:[29,.41,.126,.931],tailWash:[16,.71,.078,.653],
   float:[11,.26,.034,.41],surfaceBreath:[19,1.12,.085,1.15],fordBreath:[36,2.75,.121,1.33],jawClap:[24,.31,.163,.62],
   swimStroke:[22,.539,.078,.831],paddle:[23,.48,.069,.94],axle:[22,2.1,.095,1.21],
   millGrind:[10,.65,.081,.81],millTick:[8,.522,.045,.491],mapTap:[6,.432,.071,.392],silkWind:[14,1.5,.083,.781],pinFeather:[6,.573,.044,.489],openPacket:[7,.53,.07,.764],glassClink:[6,.707,.034,.635],
   mooring:[18,2.9,.135,1.21],lash:[6,.324,.047,.456],takeFood:[6,.713,.057,.556],drawCord:[9,.75,.031,.627],corkTap:[8,.829,.039,.413],
   nibbleNut:[8,.28,.052,.32],claw:[10,.12,.048,.21],scold:[21,2.1,.048,.61],
   hen:[25,1.5,.071,.57],peep:[17,.45,.018,.52],dabble:[14,.4,.041,.48],
   geese:[160,2.8,.045,1.81],shutter:[0,.23,.035,.34]
 };
 const next=Object.create(null),clips=new Map();
 function render(name,variant){
   const key=name+variant;
   if(clips.has(key))return clips.get(key);
   const clip=ctx.createBuffer(1,Math.ceil(sounds[name][3]*rate),rate),a=clip.getChannelData(0);
   // A damped resonance, driven by a short scrape or a curved pitch pulse.
   function grain(at,len,hz,width,gain,attack=.002,slide=0){
     const k=floor(at*rate),n=floor(len*rate),r=exp(-PI*width/rate);
     const q=2*r*cos(tau*hz/rate),level=Math.sqrt(1-r*r)*sin(tau*hz/rate);
     let y0=0,y1=0,phase=0;
     for(let i=0;i<n;i++){
       const u=i/n;
       let v;
       if(width){
         v=q*y1-r*r*y0+level*random(-1,1);
         y0=y1;y1=v
       }else{
         phase+=tau*hz*(1+slide*u)/rate;v=sin(phase)
       }
       a[k+i]+=v*gain*min(1,i/(rate*attack))*(1-u)**3
     }
   }
   // A duck's rough, short quack, a more distant goose with a second
   // caller in the flock, or a squirrel's staccato alarm. Shape a noisy
   // pulse through two changing resonances as the throat opens and closes.
   function call(at,len,base,gain){
     const far=name==='geese',alarm=name==='scold',small=name==='peep';
     const k=floor(at*rate),n=floor(len*rate),bend=small?.41:far?.24:alarm?.18:.17;
     const f1=alarm?1890:far?955:1160,f2=alarm?3100:far?1510:1940;
     const r=exp(-PI*(alarm?710:far?245:330)/rate),s=exp(-PI*(far?310:520)/rate);
     let y0=0,y1=0,z0=0,z1=0,ph=0,flutter=0,hiss=0;
     for(let i=0;i<n;i++){
       const u=i/n,t=i/rate,rise=u<bend;
       const v=rise?1-(1-u/bend)**2:1-((u-bend)/(1-bend))**(far?1.5:.86);
       const throat=sin(tau*t*(alarm?52:small?31:far?12:24)+.74*sin(37*t));
       flutter+=.055*(random(-1,1)-flutter);hiss+=.53*(random(-1,1)-hiss);
       const sweep=small?.87+.2*v-.07*u:far?.93+.37*v-.14*u:.94+.27*v-.29*u;
       ph+=tau*base*(sweep+flutter*(small?.036:far?.16:alarm?.31:.46)+.018*throat)/rate;
       const shape=sin(PI*u)**(far?.98:.68)*(1+(alarm?.31:.094)*throat);
       if(small){
         a[k+i]+=gain*shape*(sin(ph)+.086*sin(2*ph)+.093*hiss);
         continue
       }
       const pressure=exp((cos(ph)-1)*(alarm?3.1:far?5.43:6.6))-.17;
       const edge=far?.08*sin(2*ph+.5*throat)+.123*sin(3*ph):alarm?0:.085*sin(4*ph+1.7*flutter);
       const breath=(alarm?.54:far?.27:.45)*hiss;
       const pulse=pressure+edge+breath*(1+.37*sin(ph));
       const open=.89+.16*v+.031*throat;
       const y=(1-r)*pulse+2*r*cos(tau*f1*open/rate)*y1-r*r*y0;
       const z=(1-s)*pulse+2*s*cos(tau*f2*open/rate)*z1-s*s*z0;
       y0=y1;y1=y;z0=z1;z1=z;
       a[k+i]+=gain*shape*(.87*y+(far?1.36:1.51)*z+.11*breath)
     }
   }
   if(name==='fieldWater'){
     // Two short strokes, one farther back in the water. The same
     // recordings as the ford, without advancing the boot sequence.
     const stroke=(index,at,start,len,speed,gain)=>{
       const b=fordClip(index).getChannelData(0),n=floor(rate*len),k=floor(rate*at);
       let smooth=0;
       for(let j=0;j<n;j++){
         const pos=20000*(start+j*speed/rate),i=floor(pos),w=pos-i;
         if(i+1>=b.length)break;
         smooth+=.646*(b[i]+(b[i+1]-b[i])*w-smooth);
         a[k+j]+=gain*smooth*min(1,j/(rate*.031),(n-j)/(rate*.092))
       }
     };
     stroke([4,1,6][variant],.016,.026,.463,1.106,1);
     stroke([7,5,3][variant],[.416,.573,.637][variant],.042,.456,1.017,.59);
     if(variant!==1)stroke(0,.949,.22,.28,1.175,.24)
   }else if(name.startsWith('field')){
     const hoof=name==='fieldHooves',wing=name==='fieldWings';
     const leaf=name==='fieldGrass',f=.942+variant*.054;
     // The second print lands a fraction behind the forefoot. Let its
     // trailing stalks scrape the ground as the weight rolls away.
     const steps=wing?[.01,.22,.491,.718,.962]:leaf?[.008,.41,.621]:[.012,.219+.027*variant,.73,.936];
     steps.forEach((at,i)=>{
       const k=([1,.76,.828,.53,.36][i])*random(.874,1.042);
       if(name==='fieldSnow'){
         // At a distance the tread is soft, with no hard wood impact.
         grain(at,.237,441*f,257,.83*k,.026);
         grain(at+.023,.252,981*f,454,.51*k,.031);
         grain(at+.078,.04,1331*f,427,.56*k,.002);
         grain(at+.082,.034,2302*f,891,.48*k,.001);
         for(let j=0;j<10;j++)grain(at+.156*random(0,1),.078,random(1316,2629),1248,.21*k,.007)
       }else if(wing){
         grain(at,.371,197*f,133,1.36*k,.049);
         grain(at+.031,.337,715,541,.829*k,.037);
         grain(at+.022,.34,2741*f,1441,.296*k,.078)
       }else{
         if(!leaf){
           grain(at,.302,(hoof?138:96)*f,76,1.235*k,.013);
           grain(at+.018,.21,(hoof?486:312)*f,186,.892*k,.012);
           if(hoof){
             grain(at+.019,.146,814*f,329,.728*k,.006);
             grain(at+.064,.152,1091*f,298,.417*k,.005)
           }
         }
         grain(at,.45,936*f,661,leaf?.678*k:.325*k,leaf?.126:.054);
         for(let j=0;j<(leaf?57:18);j++){
           const u=random(0,1),d=at+(leaf?.566:.228)*u,hz=random(941,4391);
           grain(d,random(.051,.177),hz,hz*.286,random(.28,.584)*k*(.41+.59*sin(u*PI)),.01)
         }
       }
     })
   }else if(name==='thicketFlight'){
     // Two light, unsynchronised sets of primary feathers. Only a
     // clipped contact call comes through the rush of small wings.
     for(let j=0;j<2;j++){
       let at=.013+.128*j+.021*variant;
       const f=1+j*.167;
       for(let i=0;i<5;i++){
         const level=(1-.159*i)*(1-.162*j);
         grain(at,.135,905*f,536,.636*level,.018);
         grain(at+.012,.113,2635*f,1774,.709*level,.015);
         grain(at+.058,.089,4377/f,2813,.229*level,.023);
         at+=.125+.007*i-.012*j
       }
     }
     const hz=3420-184*variant;
     for(const [t,g]of [[.078,.46],[.236,.284]]){
        if(variant===0&&t>.2)continue;
        grain(t,.101,hz,0,g,.013,-.205);
        grain(t+.003,.102,hz*1.015,73,g*.69,.009);
        grain(t+.027,.072,hz*.851,202,g*.44,.011)
     }
   }else if(name==='pineHuff'){
     // Brief, breathy exhale and the quieter intake that follows.
     for(const [t,u,f,k] of [[.018,.422,542,.89],[.046,.332,1189,.67],[.067,.282,2042,.4],
       [.447,.312,1797,.33],[.438,.403,1061,.28],[.466,.432,2211,.18]]){
       grain(t,u,f+variant*38,f*.61,k,t>.4?.123:.037)
     }
     for(let j=0;j<9;j++)grain(.031+j*.016,.072,343-j*10,146,.14*(1-j/11),.006)
   }else if(name==='wolfSniff'){
     // Air through the nostrils, not the paw striking the ground.
     for(const [at,len,k] of [[.008,.262,.83],[.136+.019*variant,.227,.59],[.336,.458,.22]]){
       grain(at,len,2382,1453,.69*k,.078);
       grain(at+.017,len,3464,1578,.44*k,.077);
       grain(at+.013,len,1457,818,.59*k,.074);
       grain(at+.009,len,817,526,.126*k,.061)
     }
   }else if(name==='wolfWhine'){
     const cut=fieldRecording(denVoice)(variant===1?31200:0,31200,rate);
     a.set(cut.getChannelData(0));
     grain(.044,.328,1449,911,.061,.098);
     grain(.147,.883,477,242,.093,.108);
     grain(.825,.547,968,757,.062,.109);
     for(let i=a.length-1;i>1328;i--)a[i]+=.061*a[i-1329];
   }else if(name==='wolfCall'||name==='wolfReply'){
     // Let the voice crest, settle into an unsteady vowel, then lose
     // its harmonics and breath. The distant answer has a different
     // contour, a higher register and a softer onset than the leader.
     const answer=name==='wolfReply';
     const length=answer?2.435:3.107,delay=.213;
     const f0=(answer?281:237)*(.964+variant*.041);
     // Hermite joins around the catch in the voice; leave substantially
     // more time on the sustained vowel than on the initial scoop.
     const phrase=answer?[[0,.92,0],[.049,1.41,.8],[.081,1.38,.57],[.132,1.16,.086],[.158,1.17,.028],
         [.206,1.32,.83],[.284,1.63,.97],[.378,1.59,1],[.524,1.49,.93],[.63,1.493,.78],
         [.777,1.44,.49],[.867,1.26,.38],[.922,1.28,.216],[1,.99,0]]:
       [[0,.89,0],[.04,1.138,.231],[.088,1.373,.72],[.179,1.51,.96],[.29,1.555,1.0],
         [.436,1.523,.81],[.54,1.512,.86],[.661,1.409,.73],[.729,1.44,.59],[.871,1.291,.473],
         [.943,1.16,.162],[1,.852,0]];
     let k=0,voiceAir=0,mouth=0,lowPitch=0,colour=0,prior2=0;
     const ease=(x,y,t)=>{const f=unit((t-x)/(y-x));return f*f*(3-2*f)};
     let phase=0,air=0,drift=0,grainy=0,prior=0,loud=0;
     const n=floor(rate*length);
     for(let i=0;i<n;i++){
       const t=i/rate,u=i/n;
       const v=ease(.01,answer?.31:.171,u),tail=ease(.686,1,u);
       if(u>phrase[k+1][0])k++;
       const [u0,p0,g0]=phrase[k],[u1,p1,g1]=phrase[k+1];
       const a0=(u-u0)/(u1-u0),soft=.37*a0+.63*a0*a0*(3-2*a0);
       const curve=p0+(p1-p0)*soft,envelope=g0+(g1-g0)*soft;
       const jitter=random(-1,1);
       drift+=.0031*(jitter-drift);air+=.397*(jitter-air);
       grainy+=.137*(jitter-grainy);
       const tremolo=sin(tau*t*(answer?6.3:4.92)+1.13*sin(14.39*t)+variant*2);
       lowPitch+=.00076*(jitter-lowPitch);
       const f=f0*curve*(1+.0071*tremolo+.169*drift+.323*lowPitch+.005*sin(16*t+v));
       phase+=tau*f/rate;
       const edge=(answer?.51:.36)*(1-.69*v+.833*tail+.17*sin(t*4.07));
       const subharmonic=sin(phase*.5+.17*sin(9.47*t));
       const open=.73+.35*envelope+.17*sin(4.8*t+.83*sin(t*5));
       // The open throat and muzzle filter a breathy train of pulses.
       const glottal=exp((cos(phase)-1)*3.81)-.212;
       const exciter=glottal*(.8+.53*edge*subharmonic)+edge*.231*(air-grainy)+.044*air;
       const f1=answer?708:591;
       const c1=2*.961*cos(tau*(f1*open+47*v)/rate);
       const c2=2*.941*cos(tau*(1312+203*open-179*tail)/rate);
       const first=c1*mouth-.961*.961*prior+.025*exciter;
       const second=c2*colour-.941*.941*prior2+.034*exciter;
       prior=mouth;mouth=first;prior2=colour;colour=second;
       const voice=.55*sin(phase+.13)+.96*mouth+.34*colour+(.14+.11*edge)*sin(phase*2+2.44)
         +.139*edge*subharmonic+edge*.29*grainy;
       voiceAir+=.362*(voice-voiceAir);
       loud+=.0014*(jitter-loud);
       a[i+floor(delay*rate)]+=envelope*(.874+.045*tremolo+.094*sin(3.41*t)+loud*1.9)*
          (voiceAir+.092*grainy+.048*air)
     }
     grain(.02,.354,553,374,.12,.071);
     // A few early returns from trees, then a diffuse darker tail.
     for(const [dt,level] of [[.063,.103],[.165,.172],[.284,.109],[.487,.093],[.703,.06],[.961,.041]]){
       const gap=floor((dt+variant*.0021)*rate);
       let low=0;
       for(let i=a.length-1;i>=gap;i--){
         low+=.234*(a[i-gap]-low);
         a[i]+=low*level
       }
     }
   }else if(name==='millGrind'){
     grain(0,.761,231+variant*15,167,1.04,.119);
     grain(.01,.647,472+variant*19,316,.87,.077);
     grain(.021,.597,1482,952,.58,.178);
     // Individual beans catch between the burrs at slightly uneven intervals.
     for(let j=0;j<24;j++){
       const u=.04+j*(.0176+.0017*variant)+random(0,.008),v=.57+random(0,.76);
       grain(u,.08,random(690,1205),214,v*.76,.003);
       grain(u+.006,.147,random(254,360),92,v*.91,.007);
       grain(u+.008,.067,random(2058,3092),951,v*.43,.002)
     }
   }else if(name==='millTick'){
     grain(.022,.287,311+variant*25,57,.79,.004);
     grain(.015,.221,817,277,.61,.007);
     grain(.017,.258,1503,0,.133,.014,-.12);
     grain(.07,.27,587,385,.52,.043);
     grain(.104,.17,429,88,.73,.013);
     grain(.174,.22,277,188,.45,.015)
   }else if(name==='mapTap'){
     const f=variant*18;
     grain(0,.241,275+f,43,1,.002);
     grain(.003,.172,687+f,107,.72,.0021);
     grain(.002,.128,1744+f,782,1.14,.002);
     grain(.023,.232,2420+f,1542,.434,.033);
     grain(.136,.207,1164+f,522,.227,.021)
   }else if(name==='silkWind'){
     // Two soft flaps, then a shorter crack from one corner of damp cloth.
     const span=.146+.026*variant;
     for(let i=0;i<4;i++){
       const at=span*i+(i>1?.037:0),strength=[.7,1,.423,.215][i];
       grain(at,.197,194+i*24,121,1.4*strength,.026);
       grain(at+.018,.141,450,272,strength,.013);
       grain(at+.028,.137,1220,849,.66*strength,.006);
       grain(at+.041,.117,2661,1333,.23*strength,.019)
     }
   }else if(name==='pinFeather'){
     grain(0,.272,2785,958,.56,.104);
     grain(.016,.286,1564,972,.46,.063);
     for(let j=0;j<12;j++){
       const u=.072+j*(.012+.001*variant);
       grain(u,.043,1438+38*j,327,random(.086,.26),.006);
       grain(u+.018,.067,3947,1190,.091,.009)
     }
     grain(.209,.168,673,402,.38,.029)
   }else if(name==='openPacket'){
     const a=.139+.04*variant;
     for(const t of [0,a,a+.072]){
       grain(t,.321,2650,1465,.84,.049);
       grain(t+.018,.278,1330,762,.84,.039);
       grain(t+.034,.229,538,180,.43,.012)
     }
     for(let i=0;i<18;i++){
       const t=random(.02,.49);
       grain(t,.072,random(1412,3700),511,.61,.0045);
       grain(t+.021,.056,random(452,948),123,.383,.002)
     }
   }else if(name==='glassClink'){
     // The short tinkle of the brass rim against a button.
     for(const t of [0,.064+variant*.012]){
       const g=t?.49:1;
       grain(t,.126,1540,625,g,.006);
       grain(t,.228,1163,0,g*.289,.0018);
       grain(t,.493,2616,0,g*.223,.0014,-.0005);
       grain(t,.171,354,194,g*.798,.0021)
     }
   }else if(name==='lash'||name==='takeFood'){
     const cord=name==='lash';
     // Rope sliding on the oar has a short rasp. The glove closing on a
     // bone is a padded contact with a little extra weight below 500 Hz.
     grain(.002,.361,cord?2152:737,cord?1282:536,.653,.075);
     grain(.032,.26,cord?1034:274,cord?677:147,.494,.029);
     grain(.124,.14,cord?1381:367,cord?345:86,1,.006);
     for(let i=0;i<9;i++){
       const t=.093+i*.018+random(-.006,.006);
       grain(t,.087,random(1631,3488),1294,.4*sin(PI*i/9),.009)
     }
     if(!cord){
       grain(.258,.243,338,124,.517,.015);
       grain(.236,.139,1524,815,.327,.043)
     }
   }else if(name==='drawCord'){
     // Several bundles of hemp move at different speeds through wet hands.
     const d=.18+.037*variant;
     grain(.003,.445,1450,646,.41,.123);
     grain(.019,.493,3150+127*variant,1365,.93,.102);
     for(let i=0;i<18;i++){
       const t=.016+(d+.206)*i/18;
       const g=(.7+.35*sin(i*2.6))*sin(PI*i/18);
       grain(t,.077,1211+i*49,457,g*.316,.008);
       grain(t+.009,.064,2781+43*i,892,g*.72,.006)
     }
     grain(.337,.261,831,513,.327,.017)
   }else if(name==='corkTap'){
     for(const t of [0,.079+variant*.023]){
       const f=(t?748:609)+variant*51,k=t?.61:1;
       grain(t,.131,f,112,k,.003);
       grain(t,.096,f*2.22,321,.566*k);
       grain(t,.163,f*.619,0,k*.355,.0017,-.074);
       grain(t+.019,.193,359,254,.454*k,.005)
     }
   }else if(name==='nibbleNut'||name==='claw'){
     const bite=name==='nibbleNut';
     const beats=bite?[0,.074+random(-.01,.02),.17+random(-.02,.02)]:[0,.035];
     for(const dt of beats){
       const p=random(.84,1.17),g=random(.61,1);
       grain(dt,.079,p*(bite?2360:1580),920,g,.0026);
       grain(dt+.009,bite?.054:.123,p*(bite?1100:740),516,.71*g,.013);
       grain(dt+.002,bite?.036:.073,p*(bite?1640:349),0,.24*g,.0017,-.19)
     }
   }else if(name==='dabble'){
     grain(0,.27,675,522,1,.019);grain(.052,.366,1490,1100,.64,.072);
     for(let i=0;i<10;i++){
       const f=random(615,2440);
       grain(.01+random(0,.57)**2,29/f,f,0,random(.11,.41),.0017,.31)
     }
   }else if(name==='soilScrape'){
     // First the soft scuff, then separate small clods coming to rest.
     grain(.007,.644,327,235,.77,.09,-.31);
     grain(.021,.346,1761,1346,.43,.071);
     for(let j=0;j<24;j++){
       const t=.087+.629*random(0,1)**1.729;
       const f=random(314,758),amp=random(.18,.728)*(1-t*.71);
       grain(t,.112,f,157,amp,.005);
       grain(t+.006,.101,3.34*f,667,amp*.611,.007);
       if(j%4===1)grain(t+.068,.07,f*1.27,146,amp*.363,.001)
     }
   }else if(name==='bramble'||name==='looseWing'){
     const feather=name==='looseWing';
     for(const [t,f,g] of [[.011,1660,.515],[.169,2484,.494],[.362,1893,.182]]){
       grain(t,.439,f,1428,g,.058);
       grain(t+.046,.23,f*.37,304,g*.61,.047)
     }
     for(let j=0;j<19;j++){
       const t=.018+.457*random(0,1)**1.212;
       grain(t,random(.023,.117),random(1807,4297),839,random(.079,.36),.003)
     }
     if(!feather){
       grain(.077,.17,399,94,.678,.011);
       grain(.101,.126,935,137,.69,.005);
       grain(.108,.081,2309,943,.76,.001)
     }
   }else if(name==='peelBark'){
     grain(.004,.163,674+33*variant,142,.43,.009);
     grain(.018,.28,2918,1241,.56,.044);
     for(let i=0;i<12;i++){
       const at=.031+.411*random(0,1)**1.8;
       const f=random(1160,3107);
       grain(at,.039,f,387,.48,.002);
       grain(at+.004,.074,f*.357,174,.37,.003)
     }
     grain(.31,.24,1287,805,.25,.034)
   }else if(name.startsWith('wolfPup')){
     const [offset,len]=[[0,19781],[19781,11363],[31144,19302],[50446,20886]][Number(name.at(-1))];
     a.set(fieldRecording(pupVoice)(offset,len,rate).getChannelData(0))
   }else if(name==='rubBark'||name==='rubBack'){
     const down=name==='rubBark',f=.957+.037*variant;
     if(down){
       grain(.013,.156,327*f,125,.234,.018);
       grain(.021,.143,614*f,373,.185,.012)
     }
     const span=down?.342:.204;
     // Irregular grains of bark catching on the tine. The outward
     // stroke is shorter and has less of the trunk's low resonance.
     for(let i=0;i<35;i++){
       const u=i/35,at=.017+span*u+random(0,.006);
       const k=(.16+.87*sin(u*PI))*random(.25,.86);
       const hz=down?671-226*u:742+262*u;
       grain(at,.076,hz*f,261,.48*k,.005);
       grain(at,.073,1450+random(-390,710),1053,.339*k,.003);
       if(i%4===0)grain(at+.003,.106,296+83*sin(u*23),175,.375*k,.014)
     }
     for(let i=0;i<(down?7:3);i++){
       const t=random(.056,span);
       grain(t,.034,random(1044,2489),575,random(.079,.32),.002)
     }
   }else if(name==='chip'){
     let ph=0,hiss=0;
     const len=.114+.014*variant;
     for(let i=0;i<len*rate;i++){
       const t=i/rate,u=t/len;
       ph+=tau*(1740+variant*51+472*sin(3.85*u)-648*u+random(-133,133))/rate;
       hiss+=.44*(random(-1,1)-hiss);
       a[i]+=sin(PI*u)**.65*(sin(ph)+.41*sin(2*ph)+.21*sin(3*ph)+.51*hiss)
     }
     for(let i=a.length-1;i>1911;i--)a[i]+=.19*a[i-1911]
   }else if(name==='sift'||name==='leafStep'||name==='pad'||name==='prowl'){
     const leaves=name==='sift',far=name==='prowl',paw=name==='pad';
     const length=leaves?1.23:far?.67:.16,count=leaves?67:far?37:18;
     // A broad brush with irregular little snaps inside it.
     grain(0,leaves?1.66:far?.97:.39,leaves?871:far?591:341,493,.41,leaves?.26:far?.09:.018);
     for(let i=0;i<count;i++){
       const u=random(0,1),t=length*u,g=(.35+.65*sin(PI*u))*random(.45,.95);
       const hz=random(811,3843);
       grain(t,random(.032,.16),hz,hz*.41,g,random(.003,.018));
       if(i%4===0)grain(t+.012,.118,hz*1.42,1280,.427*g,.012)
     }
     if(paw||name==='leafStep'){
       grain(0,.292,140,112,paw?2.4:1.1,.022);
       grain(.05,.29,298,148,paw?1.54:.73,.03);
       grain(.097,.21,672,326,1.15,.02)
     }
   }else if(name==='swimStroke'){
     // Quiet pressure ahead of the chest and the bubbles pulled behind
     // a paw, pitched a little differently on each successive stroke.
     grain(.011,.611,243+variant*18,147,1.07,.093);
     grain(.024,.721,846,571,.54,.09);
     grain(.128,.419,1843,882,.38,.026);
     for(let j=0;j<23;j++){
       const t=.075+random(.015,.687)**1.84,h=random(239,1911);
       grain(t,19/h,h,0,random(.022,.183),.005,random(.091,.431))
     }
     grain(.254,.474,502,323,.591,.083)
   }else if(name==='bowWater'){
     // A bow wave comes in two overlapping, uneven swells. All bubbles
     // are brief and lightly damped, with no long rising whistle.
     grain(.0,.812,337+variant*35,263,.85,.104);
     grain(.05,.793,967,627,.754,.112);
     grain(.067,.624,2461,1181,.46,.119);
     grain(.279,.852,271,173,.49,.155);
     grain(.335,.782,1377,958,.357,.131);
     for(let j=0;j<52;j++){
       const dt=.064+random(0,.813)**1.619,h=random(343,2571);
       grain(dt,random(.022,.115),h,216+h*.121,.151,.006);
       if(j%3===1)grain(dt+.018,min(.039,18/h),h,0,random(.028,.157),.002,.108)
     }
   }else if(name==='squelch'){
     grain(0,.38,147,96,1.33,.02);
     grain(.024,.49,830,642,.81,.036);
     for(let i=0;i<17;i++){
       const t=random(.048,.35),f=random(410,2250);
       grain(t,min(.046,17/f),f,0,random(.036,.139),.003,random(.06,.185));
       grain(t,.15,f,618,.25,.014)
     }
   }else if(name==='stoneSlip'){
     // Brittle contact high on the rock, then two quieter chips.
     for(const [at,tone,k] of [[0,541,1],[.064,756,.65],[.18,975,.37]]){
       const f=tone*1.037**variant;
       grain(at,.082,2800,2321,k,.001);
       grain(at,.147,f,49,.618*k,.001);
       grain(at+.011,.176,366,212,k*.737,.012);
       grain(at+.018,.043,f*2.18,0,k*.118,.002,-.064)
     }
     grain(.081,.317,1477,721,.427,.028)
   }else if(name==='plunk'){
     // A sharp surface break, air cavity and irregular droplets.
     grain(0,.11,1024,657,.82,.003);
     grain(.005,.27,229,146,.88,.007);
     grain(.03,.121,237+variant*18,0,.537,.009,.77);
     grain(.031,.347,2891,1630,.94,.02);
     grain(.088,.434,627,432,.71,.04);
     for(let i=0;i<19;i++){
       const u=random(0,1),at=.119+.421*u;
       const f=random(540,2331);
       grain(at,.104,f,0,.126*(1.25-u),.006,.43);
       grain(at,.132,f*1.18,736,.412*(1.32-u),.008)
     }
   }else if(name==='rimeBreath'){
     // A breath across cold ground. The lower part loses air first.
     for(let j=0;j<18;j++){
       const u=j/17,t=.024+.827*u,breath=sin(PI*u**.66);
       const center=461-181*u+variant*17+21*sin(j*.67);
       grain(t,.295,center,171,.51*breath,.078);
       grain(t,.27,center*2.72,561,.284*breath,.064);
       grain(t+.049,.24,3163-1146*u,1363,.082*breath,.061)
     }
     grain(.048,.176,97,.0,.084,.028,-.311)
   }else if(name==='caribou'||name==='snowHoof'){
     // Short tendon snap inside the foot. Less pitched and much shorter
     // than the sound of two hooves knocking together.
     const snow=name==='snowHoof',scale=1.08-.09*variant;
     const at=(snow?.088:.064)+.011*variant,level=snow?.486:1;
     if(snow){
       grain(.002,.246,576*scale,320,.661,.014);
       grain(.014,.217,1282*scale,586,.452,.015);
       for(let i=0;i<11;i++){
         const u=i/11;
         grain(.008+u*.181,.049,random(1560,3461),1168,.49*(1-u),.003)
       }
     }
     grain(at,.039,1370*scale,292,level*.88,.0007);
     grain(at+.001,.019,3420*scale,1084,1.06*level,.00064);
     grain(at+.003,.048,645*scale,182,level*.693,.001);
     if(variant!==2)grain(at+.02,.025,2445*scale,977,.46*level,.00085)
   }else if(name==='deerSip'){
     // Ease a little water into the start of each draw. The first
     // contact and the last gulp come from separate parts of the take.
     const [surf,draw]=spring.ripple([2,5,3,10,4,11][variant]);
     const start=[17422,59461,2329,110269,176670,219214][variant];
     const step=20000/rate*(.832+.033*(variant%4)),len=.319+.037*(variant%3);
     const hold=.383+.062*(variant%3);
     let low=0,deep=0;
     for(let j=0;j<rate*len;j++){
       const u=j/(rate*len),at=start+j*step,k=floor(at);
       const v=surf[k]+(surf[k+1]-surf[k])*(at-k);
       low+=.581*(v-low);deep+=.196*(low-deep);
       a[j]=(.341*low+.429*deep)*sin(PI*u)**1.43
     }
     low=0;deep=0;
     for(let j=0;j*step<2860;j++){
       const at=j*step,k=floor(at),v=draw[k]+(draw[k+1]-draw[k])*(at-k);
       low+=.27*(v-low);deep+=.087*(low-deep);
       const gain=sin(PI*at/2860)**2;
       a[floor(rate*len*hold)+j]+=(.164*low+.269*deep)*gain
     }
     grain(len*.745,.213,234-19*(variant%3),101,.045,.042);
     grain(len*.917,.182,175+13*(variant%3),59,.029,.031);
   }else if(name==='chinDrop'){
     const k=1191-163*variant;
     grain(.002,.055,k,0,.42,.0018,.225);
     grain(.003,.046,k*1.67,0,.21,.001,.21);
     grain(.004,.056,1531,881,.48,.003);
     grain(.022,.075,k*.716,0,.083,.004,.085);
   }else if(name==='kitCall'||name==='softPrust'||name==='noseTouch'){
     const slot=name==='kitCall'?variant:name==='noseTouch'?5:3+variant%2;
     a.set(fieldRecording(shoalVoice)(16800*slot,16800,rate).getChannelData(0));
     for(let i=a.length-1;i>1333;i--)a[i]+=.085*a[i-1334]
   }else if(name==='wetPad'){
     grain(0,.22,145,77,.8,.013);
     grain(.025,.18,511,396,.61,.013);
     grain(.057,.211,1570,868,.75,.015);
     for(let i=0;i<6;i++)
       grain(random(.043,.16),.061,random(1800,4400),699,.154,.004)
   }else if(name==='shallows'){
     grain(0,.312,218,151,.8,.041);
     grain(.023,.338,1174,811,.92,.021);
     grain(.042,.282,3437,1839,.66,.032);
     for(let j=0;j<20;j++){
       const t=random(.016,.313),f=random(473,2477);
       grain(t,.124,f,0,.197,.006,random(.125,.79));
       grain(t,.173,f,773,.386,.021)
     }
   }else if(name==='tailContact'){
     // A softer, connected call while settling, with an airy tail.
     const offset=random(-44,54)+36*(variant-1);
     for(const [at,len,f,level,up] of [[.001,.105,3156,.538,-.21],[.128,.208,2587,1,.135]]){
       let phase=0,dust=0,breath=0;
       const n=floor(len*rate);
       for(let i=0;i<n;i++){
         const u=i/n,k=i+floor(at*rate);
         const r=random(-1,1);
         dust+=.602*(r-dust);breath+=.052*(r-breath);
         const bend=.982+up*u+.126*sin(PI*u)-.069*u*u+.019*sin(11*u+.4)+.046*breath;
         phase+=tau*(f+offset)*bend/rate;
         const env=level*sin(PI*u)**1.688*(1-.379*u)*(.93+.07*sin(39*u));
         const note=env*(sin(phase)+.117*sin(2*phase)+.34*(dust-breath));
         a[k]+=note;a[k+1128]+=.111*note;a[k+3131]+=.054*note
       }
     }
   }else if(name==='tailCall'){
     // A double contact note over the broadband noise of falling water.
     for(const [j,at] of [0,.142,.514].entries()){
       const n=floor(rate*[.114,.15,.219][j]);
       const base=[2720,3175,2540][j]*(.965+variant*.029);
       let phase=0,hiss=0;
       for(let i=0;i<n;i++){
         const u=i/n,k=i+floor(at*rate);
         const f=base*(.91+.211*sin(PI*(u+.014))-.17*u+.016*sin(39*u));
         phase+=tau*f/rate;hiss+=.41*(random(-1,1)-hiss);
         const volume=sin(PI*u)**1.56*(j===2?.43:.94);
         a[k]+=volume*(sin(phase)+.193*sin(2*phase)+.185*hiss);
         a[k+1167]+=.158*volume*sin(.997*phase)
       }
     }
   }else if(name==='flush'){
     for(let i=0;i<4;i++)for(let j=0;j<6;j++){
       const t=i*.084+j*(.116+.014*i)+random(0,.062);
       grain(t,.163,random(540,974),640,.86-.09*j,.036);
       grain(t+.034,.123,random(1471,2774),1130,.5-.06*j,.02)
     }
   }else if(name==='combTap'){
     // The paw lands once, then four short scrapes across pine grain.
     grain(.007,.319,137,37,1.04,.009);
     grain(.014,.191,426,44,.57,.004);
     grain(.019,.084,1526,551,.36,.006);
     for(let i=0;i<4;i++){
       const t=.214+i*.047+random(-.006,.006),n=.376-i*.039;
       grain(t,n,329+i*67,52,.302,.026);
       grain(t+.018,n-.07,1138+i*133,782,.162,.033);
       grain(t+.023,.076,2730,1444,.081,.027)
     }
   }else if(name==='huffHoney'){
     for(let i=0;i<2;i++){
       const t=.039+i*.413+random(.0,.034),n=i?.448:.337;
       const h=variant*21+i*14;
       grain(t,n,134+h,104,.775,.088);
       grain(t+.02,n,352-h,155,.47,.066);
       grain(t+.034,n-.06,953+h,441,.253,.082);
       grain(t+.062,n-.091,1281+h,911,.184,.095)
     }
   }else if(name==='hiveBuzz'){
     // Several short flights. Wings do not start or settle together.
     for(let j=0;j<11;j++){
       const at=floor(rate*random(.013,.627)),length=floor(rate*random(1.005,2.233));
       let ph=tau*random(0,1),wander=0;
       const beat=random(178,237),offset=random(0,6);
       for(let i=0;i<length&&at+i<a.length;i++){
         const t=i/rate,u=i/length;
         wander+=.012*(random(-1,1)-wander);
         ph+=tau*(beat+18*sin(8.57*t+offset)+22*sin(4.38*t)+88*wander)/rate;
         const gate=(.67+.27*sin(t*28.46+offset))*sin(PI*u)**1.16;
         a[at+i]+=gate*(sin(ph)+.35*sin(ph*2)+.17*sin(ph*3)+.143*sin(ph*4)+.62*wander)
       }
     }
   }else if(name==='bee'){
     // A fly-by, alternating between lift and a hovering wing beat.
     let ph=0,flutter=0;
     for(let i=0;i<rate;i++){
       const t=i/rate;
       flutter+=.022*(random(-1,1)-flutter);
       const hover=sin(t*17+2*variant+.41*sin(53*t));
       const bend=11*sin(PI*t)+8*hover-29*t+64*flutter;
       ph+=tau*(219+variant*11+bend)/rate;
       a[i]=sin(PI*t)**(1.93+variant*.57)*(.58+.144*hover)*(.64*sin(ph)+.41*sin(2*ph)+.25*sin(3*ph)+.16*sin(5*ph)+1.21*flutter)
     }
   }else if(name==='bat'){
     // A handful of close wing strokes. The soft, papery pass is audible.
     for(let j=0;j<4;j++){
       const t=j*(.106+variant*.0072),g=[.47,.97,.82,.48][j];
       grain(t,.136,617,370,.47*g,.023);
       grain(t+.012,.117,1720,1148,.64*g,.031);
       grain(t+.026,.124,3764,1733,.234*g,.039)
     }
   }else if(name==='charm'){
     // Three lengths of carved wood, in the order of the survey motif.
     for(const [i,hz] of [533,437,361].entries()){
       const t=i===0?0:i===1?.093+variant*.024:.339+.037*variant;
       const level=1-.17*i;
       grain(t,.125,1171,780,.79*level);
       grain(t,.359,hz,0,1.17*level,.003,-.041);
       grain(t,.273,2.11*hz,0,.49*level,.002,-.019);
       grain(t+.062,.421,hz*.61,73,.24*level,.038)
     }
   }else if(name==='bell'){
     // Same five prominent partials as the original rescue bell, with
     // independent decays and short reflected arrivals off the snow.
     for(const [f,g,decay] of [[219.2,.48,1.41],[441,1,1.72],[445,.42,1.49],[655,.14,1.15],
         [1063,.389,1.32],[1716,.217,.76],[2429,.13,.41],[3868,.08,.26]]){
       for(let i=0;i<a.length;i++){
         const v=i/rate;
         const envelope=min(1,v/.011)*exp(-v/decay)*min(1,(7.71-v)/.89);
         a[i]+=g*envelope*sin(tau*f*v+.026*sin(9*v))
       }
     }
     grain(.0,.186,1327,714,.51,.001);
     grain(.0,.216,271,84,.74,.0016);
     for(const [delay,k] of [[.471,.127],[.214,.196],[.132,.148]]){
       const len=floor(delay*rate);
       for(let i=a.length-1;i>len;i--)a[i]+=a[i-len]*k
     }
   }else if(name==='bough'||name==='settle'||name==='pineBreak'){
     const high=name!=='settle',p=(name==='pineBreak'?.71:.92)+variant*.08;
     if(name==='pineBreak'){
       grain(.07,.194,906,321,.94,.017);
       grain(.132,.267,599,286,.46,.033);
       grain(.192,.733,2231,1293,.36,.107)
     }
     if(high){
       grain(0,.17,382*p,64,.56,.014);
       grain(.036,.13,1140*p,532,.88,.002);
       grain(.031,.315,1725,913,.64,.021);
       grain(.054,.86,3217,1863,.64,.163)
     }else{
       // A drift breaks in several places on contact. Let the fine
       // crystals linger above a short, soft compression of the snow.
       for(let j=0;j<5;j++){
         const t=.079*j+.029*sin(variant+j*2.34)+.03;
         const g=.31+.423*sin(PI*j/4);
         grain(t,.325,(876+67*j)*p,837,.38*g,.072);
         grain(t+.026,.436,(1758+132*j)*p,1376,.705*g,.099)
       }
       grain(.108,.526,421*p,293,.217,.11);
       grain(.067,.742,2964*p,2140,.684,.227)
     }
     for(let j=0;j<48;j++){
       const dt=random(.0,.73),f=random(1217,4981);
       const specks=high?1:.157+.246*sin(PI*dt/.73);
       grain(dt,.019+random(0,.073),f,.62*f,specks*(1-dt)*random(.14,.63),high?.0027:.016)
     }
   }else if(name==='crocHiss'){
     // Air squeezed through an opening jaw. The lower, broader breath
     // lasts a little longer than the initial turbulent edge.
     const length=.985+variant*.109,offset=variant-1;
     let throat=0,lip=0,air=0,rough=0,drift=0;
     for(let i=0;i<floor(rate*length);i++){
       const t=i/rate,u=t/length,v=random(-1,1);
       drift=.997*drift+.003*random(-1,1);
       lip+=.55*(v-lip);air+=.146*(lip-air);throat+=.036*(air-throat);
       rough=.9947*rough+.0053*random(-1,1);
       const edge=(lip-air)*(.231+.053*offset-.14*u);
       const flow=(air-throat)*(.53+.42*u)+throat*(.78+.92*u);
       const breath=.79+.109*sin(12*t)+.066*cos(23.9*t)+rough+2.93*drift;
       const pulse=1+.21*sin(t*(107+11*offset)+.41*sin(15*t)+23*drift);
       const arc=min(1,u/.163)**1.19*min(1,(1-u)/.72)**1.49;
       a[i]=(flow+edge)*breath*pulse*arc
     }
     grain(.004,.392,228+variant*16,145,.62,.058);
     grain(.092,.663,467,342,.344,.152);
     grain(.258,.758,893,753,.328,.153);
     grain(.44,.71,274,192,.28,.14)
   }else if(name==='tailWash'||name==='crocSurge'){
     const push=name==='crocSurge';
     const start=push?.04:.071;
     grain(0,push?.664:.611,138+variant*17,135,push?.43:.93,start);
     grain(.021,push?.68:.548,379+variant*57,321,.719,push?.032:.106);
     grain(.063,push?.77:.546,921,813,.947,push?.041:.138);
     grain(.128,push?.791:.46,2067,1693,.594,.113);
     if(push)grain(.073,.499,111,87,.416,.097);
     for(let j=0;j<(push?67:16);j++){
       const offset=random(.043,push?.73:.49),hz=random(641,3901);
       grain(offset,.047+random(.014,.091),hz,hz*.56,(1-offset)*random(.163,.63),random(.001,.006))
     }
     if(push)for(let j=0;j<21;j++){
       const at=random(.063,.618),hz=random(368,1865);
       grain(at,random(17,31)/hz,hz,0,(1-at)*random(.078,.176),.004,.285)
     }
   }else if(name==='jawClap'){
     // A close, hard impact, a second resonance behind the tooth row,
     // then a short return from the opposite bank.
     const k=variant-1;
     grain(.0,.123,113+k*14,92,1,.002);
     grain(.001,.073,436+29*k,242,.89,.0018);
     grain(.003,.091,1231-101*k,896,.97,.001);
     grain(.004,.047,2861,1782,.58,.001);
     grain(.011,.184,191+k*21,151,.62,.004);
     grain(.014,.141,644,516,.75,.003);
     grain(.039,.303,364,237,.37,.026);
     grain(.057,.242,1247,976,.268,.035);
     for(let i=a.length-1;i>=2081;i--)a[i]+=.127*a[i-2081]+(i>3074?.057*a[i-3074]:0)
   }else if(name==='surfaceBreath'||name==='fordBreath'){
     // A low air release with a few bubbles reaching the surface.
     grain(.006,.69,237+variant*24,131,.71,.09);
     grain(.04,.78,738,635,.53,.117);
     grain(.071,.49,1880,1187,.32,.052);
     for(let i=0;i<14;i++){
       const at=.045+random(0,.72)**1.6,hz=random(316,1431);
       grain(at,31/hz,hz,0,.11+random(.02,.18),.003,.36);
     }
   }else if(name==='reedBrush'){
     // Split husks scrape in a wave. The much lighter second pass is the
     // dry tops springing back as the hunter approaches the water.
     grain(0,.76,1130,810,.37,.131);
     grain(.073,.73,2100,1320,.49,.216);
     grain(.461,.78,1780,796,.26,.146);
     for(let i=0;i<23;i++){
       const at=.058+.87*random(0,1)**1.9,hz=random(1610,4380);
       grain(at,.064+random(0,.177),hz,random(402,1221),random(.096,.391),.021);
       if(i%4===0)grain(at,.046,836+variant*78,268,.387,.004)
     }
   }else if(name==='reedDrop'){
     const hz=792+variant*93;
     grain(.004,.071,hz,376,.43,.003);
     grain(.011,.052,hz,0,.16,.003,.45);
     grain(.009,.129,2357,1319,.72,.011);
     grain(.073,.146,1422,733,.22,.011);
     grain(.081,.043,hz*1.43,0,.039,.007,.21)
   }else if(name==='float'){
     const p=583+variant*76;
     grain(0,.083,p,274,.7,.003);
     grain(.011,.069,p,0,.21,.005,.26);
     grain(.018,.238,1643,917,.53,.043);
     for(let j=0;j<6;j++){
       const f=random(850,2456);
       grain(.067+random(0,.25)**1.31,32/f,f,0,random(.13,.37),.002,.37)
     }
   }else if(name==='paddle'){
     // The impact is lower than the sheet of water leaving the blade.
     const p=.92+variant*.074;
     grain(.002,.24,162*p,115,.21,.032);
     grain(.008,.54,557*p,425,.73,.04);
     grain(.023,.68,1186*p,941,.89,.099);
     grain(.11,.65,2113*p,1313,.73,.113);
     for(let j=0;j<39;j++){
       const at=.041+.667*random(0,1)**2,f=random(424,2371);
       grain(at,36/f,f,0,random(.05,.31),.001,.31)
     }
   }else if(name==='axle'){
     for(let j=0;j<29;j++){
       const u=j/29,v=sin(PI*u),hz=167+variant*16+78*v+random(-8,8);
       const a=.64*u-.03*v;
       grain(a,.151,hz,33,v*random(.36,.72),.008);
       grain(a,.104,hz*2.67,57,.37*v,.011);
       grain(a,.09,hz*3.7,201,.46*v,.008)
     }
     grain(.47,.52,510,236,.43,.096)
   }else if(name==='mooring'){
     // Rope tightens against the cleat, then the gunwale taps the pier.
     let phase=0,rasp=0,trem=0;
     const len=.43+variant*.077;
     for(let j=0;j<len*rate;j++){
       const t=j/rate,u=t/len;
       rasp+=.34*(random(-1,1)-rasp);
       trem+=.043*(random(-1,1)-trem);
       const f=154+variant*17+76*sin(u*2.86)+19*sin(38*t)+41*trem;
       phase+=tau*f/rate;
       const rub=.16+.52*abs(sin(51*t+1.4*sin(t*23)))+.18*trem;
       a[j]+=rub*sin(PI*u)**1.67*(.34*sin(phase)+.2*sin(2*phase)+.17*sin(3*phase)+.56*rasp)
     }
     const t=len*.89;
     for(const [f,g] of [[108,1],[221,.77],[371,.31],[671,.17],[981,.09]]){
       grain(t,.31,f,27,g,.003);
       grain(t+.093,.24,f*1.18,26,.36*g,.004)
     }
     grain(t+.03,.54,1090,1180,.21,.071);
     for(let i=0;i<5;i++){
       const hz=random(410,1070);
       grain(t+random(.044,.38),33/hz,hz,0,.12,.003,.27)
     }
   }else if(name==='shutter'){
     // Release, curtain and a quieter spring returning into the body.
     for(const [at,g,f] of [[0,.49,1241],[.018,1,587],[.103,.71,752],[.137,.23,983]]){
       grain(at,.059,2327,1630,.89*g);
       grain(at+.003,.093,f,418,.84*g,.003);
       grain(at,.084,f*1.17,0,.29*g,.002,-.091)
     }
     grain(.032,.154,1463,414,.17,.029)
   }else if(name==='hen')call(0,.181+variant*.024,299-variant*14,1);
   else if(name==='scold'){
     call(0,.121,1230,1);call(.143,.097,1140,.72);
     if(variant===2)call(.277,.114,980,.5)
   }else if(name==='peep'){
     call(0,.137,2340+139*variant,1);
     if(variant!==1)call(.17,.081,2190,.59)
   }else{
     call(0,.271+variant*.035,406-variant*9,1);call(.223+variant*.109,.316,302+variant*31,.54);
     if(variant!==0)call(.916-variant*.131,.313,348,.53)
   }
   // Quiet, delayed returns across the water. Keep the camera close and dry.
   if(name==='geese'||name==='peep'||name==='hen'||name==='scold'){
     const far=name==='geese',g=far?.22:.099,d=far?3107:1265;
     for(let i=a.length-1;i>=d;i--)a[i]+=g*a[i-d]+(i>2*d?.54*g*a[i-2*d-1]:0)
   }
   let peak=.001;
   for(let i=0;i<a.length;i++)peak=max(peak,abs(a[i]));
   for(let i=0;i<a.length;i++)a[i]/=peak;
   clips.set(key,clip);return clip
 }
 // A hidden animal remains at its world bearing as the hunter turns.
 const tracked=new Set(),voices=new WeakMap(),lakeVoices={},calls={};
 const throats=new WeakMap();
 // Pick a recording for the individual. Do not draw from the gameplay
 // random stream or persist an audio object in the animal census.
 function displayVoice(bear,target,bark){
   const size=target?.scale||1;
   const low=bear?1.079:.993,high=bear?1.196:1.116;
   const variant=size>high?1:size<low?(bear?0:2):(bear?2:0);
   const take=bark?(size<low?6:size>high?8:7):2*variant+(bear?0:1);
   const id=target?.id||0;
   const pitch=max(.959,min(1.062,1.012-.309*(size-(bear?1.124:1.04))+.009*sin(3.47*id)));
   const {power,wave}=callClip(take);
   if(target?.pursuit)throats.set(target,{wave,take,started:ctx.currentTime+.007,power,pitch,stage:bark?'guard':'challenge',owner:target.pursuit,at:target.pursuit.t});
   return {wave,pitch}
 }
 let animals,barks;
 function callClip(take){
   const bear=take%2===0,variant=floor(take/2);
   if(!calls[take]){
     const bark=take>=6;
     // Guard calls have their own short clips. Indices 0–5 remain
     // unchanged so previously recorded howls still play in the album.
     const wave=bark?(barks??=fieldRecording(barkVoice))((take-6)*17280,17280,rate):
       (animals??=fieldRecording(challengeVoice))(129600*variant+(bear?0:57600),bear?57600:72000,rate);
     // Store a short envelope derived from this call, sampled in steps
     // of 40 ms. It follows the sound played even at a low render rate.
     const pcm=wave.getChannelData(0),power=new Float32Array(pcm.length/960+1);
     for(let i=0;i<pcm.length;i+=960){
       let energy=0;
       for(let j=i;j<i+960;j++)energy+=pcm[j]*pcm[j];
       power[i/960]=min(1,Math.sqrt(energy/960)*(bark?3.31:bear?9.83:7.39))
     }
     calls[take]={power,wave}
   }
   return calls[take]
 }
 grove.clip=take=>callClip(take).wave;
 grove.heard=a=>{
    const v=throats.get(a);
    if(!active||muted||!v||v.stage!=='challenge'||v.owner!==a.pursuit||a.pursuit.stage!=='challenge'||!a.alive)return;
    const seconds=(ctx.currentTime-v.started)*v.pitch;
    if(seconds<0||seconds>=v.wave.duration||!grove.throat(a))return;
    return {v:1,animal:a.kind,notes:[[0,v.take,v.pitch,1]]}
 };
 function grove(name,x,z,gain=1,target,size=1,origin){
   const s=listener(),camera=name==='shutter',far=name==='geese'||name==='wolfCall'||name==='wolfReply';
   if(!active||!Object.hasOwn(sounds,name)||!(gain>0))return;
   const t=ctx.currentTime,[reach,wait,level]=sounds[name];
   if(t<next[name])return;
   let k=min(1.3,gain),pan=0;
   if(!camera){
     if(!s||menu||s.market||s.awaitDeparture||s.journey.busy||!target&&t<quietUntil())return;
     const dx=x-s.hero.x/8,dz=z-s.hero.y/8,d=hypot(dx,dz);
     if(!(d<reach))return;
     k*=unit((reach-d)/(reach-(far?15:1.25)))**1.36*(1-.38*damp);
     if(s.conversation?.active&&d>5)k*=1-.264*unit((d-5)/6);
     if(k<.03)return;
     pan=(far?.66:.87)*right(dx,dz)/hypot(d,far?18:1.32);
     if(far||name==='hen'||name==='scold')occupy(t+(name==='wolfCall'?3.26:name==='wolfReply'?2.5:far?1.7:.74))
   }
   next[name]=t+wait;
   if(name==='bowWater')next.swimStroke=t+.537;
   const source=ctx.createBufferSource(),amp=ctx.createGain();
   const kitten=name==='kitCall',family=kitten||name==='softPrust'||name==='noseTouch';
   const bark=name==='wolfWarn',display=bark||name==='bearRoar'||name==='wolfThreat';
   const take=display&&displayVoice(name==='bearRoar',target,bark);
   if(display){
     source.buffer=take.wave;
     occupy(t+source.buffer.duration/take.pitch)
   }else if(name==='deerSip'){
     const last=lakeVoices[name];
     const id=last===undefined?floor(random(0,6)):(last+1+floor(random(0,3)))%6;
     lakeVoices[name]=id;
     source.buffer=render(name,id)
   }else if(family){
     const slots=kitten?3:2,last=lakeVoices[name];
     const id=last===undefined?floor(random(0,slots)):(last+1)%slots;
     lakeVoices[name]=id;
     source.buffer=render(name,id)
   }else source.buffer=(name==='drake'||name==='henOverWater'||name==='henClose'||name==='lowQuack')?mallards(name):
     name==='swanUp'||name==='lonelySwan'||name==='swanFeet'?swans(name):
     name==='tapBark'||name==='probeBark'?drum(name==='probeBark'):
     name==='rumble'||name==='snarl'?tiger(name):
     name==='lapping'||name==='lapEnd'?catLaps(name):name==='springLap'?spring.clip():render(name,camera||name==='bell'||name.startsWith('wolfPup')?0:floor(random(0,3)));
   source.playbackRate.value=display?take.pitch:name==='bell'||name.startsWith('wolf')?1:camera?random(.98,1.02):random(.919,1.062);
   if(origin)source.playbackRate.value=random(.973,1.026)*max(.873,min(1.127,1.295-.298*size));
   if(name==='drake'||name==='henOverWater'||name==='henClose'||name==='lowQuack')source.playbackRate.value=random(.981,1.013);
   if(kitten)source.playbackRate.value=random(.862,1.019);
   if(name==='tapBark')source.playbackRate.value=random(.887,.932);
   if(name==='probeBark')source.playbackRate.value=random(.796,.931);
   if(name==='springLap')source.playbackRate.value=random(.839,.963);
   if(name==='deerSip')source.playbackRate.value=random(.982,1.028)*(1.126-.169*size);
   if(name==='snarl'){
     next.rumble=t+1.48;
     source.playbackRate.value=random(.983,1.053)
   }
   if(name==='rumble')source.playbackRate.value=random(.856,.945);
   if(name==='lapping')source.playbackRate.value=random(.717,.853);
   if(name==='lapEnd')source.playbackRate.value=random(.811,.912);
   if(target&&(name==='snarl'||name==='rumble')){
     // The warning distance can be crossed in the middle of a growl.
     // Release this animal's voice before the snarl reaches full level.
     const old=voices.get(target);
     if(old&&old.end>t){
        old.gain.setTargetAtTime(0,t,.023);
        old.source.stop(t+.122)
     }
     voices.set(target,{source,gain:amp.gain,end:t+.007+source.buffer.duration/source.playbackRate.value})
   }
   amp.gain.value=level*k;
   source.connect(amp);
   if(target&&ctx.createStereoPanner){
     const bus=ctx.createStereoPanner(),point={bus,target,origin};
     if(origin&&(name==='crocHiss'||name==='surfaceBreath'))
       point.call={source,gain:amp.gain,owner:target.pursuit,stage:target.pursuit.stage};
     if(display)point.call={source,gain:amp.gain,owner:target.pursuit,stage:bark?'guard':'challenge'};
     bus.pan.value=pan;bus.connect(target.ambient?outdoors:volume);
     amp.connect(bus);tracked.add(point);
     source.onended=()=>tracked.delete(point)
   }else amp.connect(camera?volume:channel(pan,target&&!target.ambient?volume:outdoors));
   if(target?.session){
     const finish=source.onended;
     target.session.add(amp);
     source.onended=()=>{finish?.();target.session.delete(amp)}
   }
   source.start(t+.007);
   if(name==='tapBark'||name==='probeBark')return {at:t,id:drum.last,rate:source.playbackRate.value}
   // The camp can disappear mid-call on a cut or when a replay is skipped.
   if(target?.stage&&(family||name==='snarl'||name==='rumble'))return ()=>{
     const at=ctx.currentTime;
     if(at<t+.009+source.buffer.duration/source.playbackRate.value){
       amp.gain.setTargetAtTime(0,at,.028);
       source.stop(at+.145)
     }
   };
 }
 // A memory in the open journal should never advance a live flock's
 // calls, timers or follow position. Use a dedicated recording.
 grove.page=(id,out)=>{
   if(!active||!ctx||ctx.state==='closed')return;
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=id==='duck'?mallards('lowQuack'):render('fieldWater',1);
   gain.gain.value=id==='duck'?.055:.044;
   src.playbackRate.value=id==='duck'?.998:1.059;
   src.connect(gain);gain.connect(out);
   src.onended=()=>{src.disconnect();gain.disconnect()};
   src.start(ctx.currentTime+.01)
 };
 grove.throat=a=>{
   const voice=throats.get(a);
   if(!voice||a.pursuit!==voice.owner||voice.owner.stage!==voice.stage)return;
   const {pitch,at,power}=voice;
   const n=max(0,(voice.owner.t-at)*25*pitch-(voice.stage==='guard'?.53:0)),i=floor(n);
   if(i>=power.length-1)return 0;
   const m=n-i;
   return power[i]*(1-m)+power[i+1]*m
 };
 grove.follow=(s,yaw)=>{
   for(const point of tracked){
     const {bus,target,call}=point;
     if(call&&(!target.alive||target.pursuit!==call.owner||call.owner?.stage!==call.stage)){
       // Short falloff prevents a detached howl on a shot or disengage.
       call.gain.setTargetAtTime(0,ctx.currentTime,.064);
       call.source.stop(ctx.currentTime+.28);tracked.delete(point);continue
     }
     const dx=(point.origin?.x??target.x/8)-s.hero.x/8;
     const dz=(point.origin?.z??target.y/8)-s.hero.y/8;
     const pan=.87*right(dx,dz,yaw)/hypot(dx,dz,1.32);
     if(point.pan==null||abs(pan-point.pan)>.003){
       bus.pan.setTargetAtTime(pan,ctx.currentTime,.042);point.pan=pan
     }
   }
 };
 return grove
}

module.exports=(s,patch)=>{
 const voice=groveSound.toString().replaceAll('\r\n','\n');
 // A held call must turn and release on the very next frame, even
 // when the terrain sampler is asleep beside a stationary listener.
 s=patch(s,'    if (menu || !window.Terrain || ctx.currentTime < terrainAt',
   '    surroundings.grove.follow(s,heading);\n    if (menu || !window.Terrain || ctx.currentTime < terrainAt');
 s=patch(s,' const habitatSoundAt=',` const grove=(${voice})(right,()=>scene,()=>quietUntil,t=>{occupied=max(occupied,t)},spring,swans,catLaps,tiger,drum,mallards,ford.clip,${require('./field-recordings.cjs').asset('den',24000,62400)},${require('./field-recordings.cjs').asset('shoal',24000,100800)},${require('./field-recordings.cjs').asset('solbaram/whimpers',24000,71332)},${require('./field-recordings.cjs').asset('challenge',24000,388800)},${require('./field-recordings.cjs').asset('wolf-barks',24000,51840)});
 const habitatSoundAt=`);
 s=patch(s,'habitat:habitatSoundAt}', 'grove,habitat:habitatSoundAt}');
 return patch(s,'window.MarshAudio = {','window.MarshAudio = {\n   throat:a=>surroundings?.grove.throat(a),\n   heardChallenge:a=>surroundings?.grove.heard(a),\n   grove:(...args)=>{if(/^(field|rumble|snarl|wolfCall|bearRoar|wolfThreat|snowProwl|bowWater)/.test(args[0]))surroundings?.clearCall(1.838);return surroundings?.grove(...args)},')
};
