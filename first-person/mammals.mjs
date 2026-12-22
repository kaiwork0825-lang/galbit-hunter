import {vox,group,PI,TAU,sin,cos,abs,max,min,mix} from '../art/hunter/voxel.mjs';

const shades={
 ash:'191922 2a2431 39323b 8f8791 e6e3cb',
 moon:'1d1b27 474256 686780 c6c9c7 fffede',
 soot:'1d1821 423742 655b59 8a786a d6bb99'
};
const sides=[-1,1],ebony='1c1723',white='fff9df';
// Height above ground, hip offset, hind legs, forelegs and muzzle pivot.
const anatomy={
 boar:[18,5,-11,10,13],fox:[17,3,-9,9,11],
 rabbit:[10,3,-6,7,8],badger:[11,4,-10,9,12]
};
// Sections from rump to neck. Vary the profile through the shoulders,
// then sculpt matching fur on both sides of the flanks.
const outlines={
 boar:[[-18,15,22,3],[-15,12,26,7],[-10,9,27,8],[0,8,28,9],[8,8,31,10],[14,10,29,8],[18,15,23,4]],
 fox:[[-14,16,20,3],[-10,12,23,5],[0,12,22,5],[9,10,24,6],[13,13,23,5],[16,18,22,3]],
 rabbit:[[-12,7,14,3],[-9,4,18,6],[-4,4,19,7],[3,4,16,6],[9,6,15,5],[12,10,14,3]],
 badger:[[-16,8,14,4],[-12,4,18,7],[-6,4,19,8],[4,4,18,7],[12,5,17,6],[16,8,14,4]]
};
function torso(body,kind,coat,c,h){
 const fur=vox(body,'Haunches'),curve=outlines[kind];
 for(let i=1;i<curve.length;i++){
  const a=curve[i-1],b=curve[i];
  for(let z=a[0];z<b[0];z++){
   const t=(z+.5-a[0])/(b[0]-a[0]);
   const bottom=mix(a[1],b[1],t),top=mix(a[2],b[2],t),r=mix(a[3],b[3],t);
   for(let y=Math.round(bottom);y<Math.round(top);y++){
    const v=(y+.5-bottom)/(top-bottom);
    const w=Math.round(r*max(0,1-abs(v*2-1)**2.55)**.44);
    const n=sin(z*71+Math.floor(y*.5)*39),p=v+.044*n;
    let shade=p<.16?0:p<.38?1:p<.78?2:3;
    if(kind==='fox'&&z>7&&p<.69-z*.018||kind==='rabbit'&&p<.18)shade=4;
    if(kind==='badger'&&p>.6)shade=n>.75?4:n<-.4?2:3;
    if(kind==='boar'&&p>.82)shade=coat==='ash'?3:n>.65?2:1;
    fur.b(-w,y-h,z,w,y-h+1,z+1,c[shade]);
   }
   if(kind==='boar'&&z>-10&&z<15){
    const silver=coat==='ash',spine=Math.round(top)-h;
    const rise=1+Math.round((silver?3:2)*(.5+.5*cos(z*73)));
    fur.b(-3,spine-2,z,3,spine+rise,z+1,c[silver?3:1])
      .b(-2,spine+rise-1,z,2,spine+rise+1,z+1,c[silver?4:2]);
   }
  }
 }
 fur.build();
}

function face(body,kind,c,z,snow){
 const boar=kind==='boar',fox=kind==='fox',rabbit=kind==='rabbit',badger=kind==='badger';
 const head=group(body,'Head',0,boar?1:fox?4:rabbit?3:0,z),v=vox(head,'Muzzle');
 const [dark,shade,coat,light,cream]=c;
 // Give the nose its own pivot so the nostrils can lift and flare while
 // the eyes keep following a sound. The jaw hinges behind the cheeks.
 const nose=vox(head,'Nose',0,boar?-3:rabbit?-1:-1.5,boar?15:rabbit?10:13);
 const jaw=vox(head,'Jaw',0,-3,boar?6:5);
 v.b(-5,-4,-4,5,6,8,coat,2).b(-6,-2,-2,6,5,7,coat,2)
  .b(-4,4,-2,4,7,6,light,2).b(-5,-5,1,5,-2,8,cream,2);
 if(boar){
  v.b(-7,-5,-4,7,6,6,shade,3).b(-6,2,0,6,7,7,coat,2)
   .b(-5,-5,4,5,4,11,shade,2).b(-4,-5,9,4,2,14,coat,1);
  nose.b(-4,-3,-4,4,3,1,'844941',1).b(-3,-2,-1,3,3,2,'c37c62',1);
  jaw.b(-3,-3,0,3,-1,8,shade,1);
  for(const s of sides){
   const x=s*4;
   v.b(x-1,-6,10,x+1,-1,13,cream,1).b(x-1,-3,12,x+1,0,14,'ffe4a4')
     .b(x+(s<0?-1:0),0,13,x+(s<0?0:1),2,14,white);
   nose.b(s===1?1:-2,0,1,s===1?2:-1,2,2,ebony);
  }
 }else if(rabbit){
  v.b(-5,-3,4,5,4,9,light,2).b(-4,-3,5,4,-1,11,cream,1)
   .b(-3,-3,4,3,1,10,light,1);
  nose.b(-2,-1,-1,2,1,1,'d67d73').b(-1,-2,0,1,-1,1,shade);
  jaw.b(-3,-1,0,3,1,6,cream,1);
 }else{
  v.b(-4,-4,4,4,3,10,coat,1).b(-3,-4,8,3,1,13,light,1);
  nose.b(-2,-1,-1,2,2,2,ebony,1).b(-1,1,-1,1,2,1,'705659');
  jaw.b(-3,-2,1,3,0,8,cream,1).b(-2,-1,3,2,0,8,dark,1);
  if(badger)v.b(-3,1,-3,3,6,8,cream,1).b(-2,-2,7,2,4,10,cream,1)
   .b(-2,-2,9,2,1,13,cream);
 }
 for(const s of sides){
  function band(x,y,z,X,Y,Z,col){v.b(s<0?-X:x,y,z,s<0?-x:X,Y,Z,col)}
  if(fox){
   band(4,-3,-1,7,2,6,cream);band(6,-2,-3,8,1,3,cream);
   band(4,0,1,6,4,6,coat);band(4,3,2,6,4,7,light);
   band(3,-2,6,5,0,8,cream);
  }
  if(badger){
   band(4,-4,-1,6,6,6,cream);band(3,-2,4,5,4,8,dark);
   band(4,0,-2,6,5,6,dark);band(2,-2,7,4,2,10,dark);
   band(5,-3,1,7,0,5,cream);
  }
  const eye=group(head,'Eye'+s,s*(boar?5.25:5),rabbit?2:1.5,boar?6.9:6);
  eye.rotation.y=s*(rabbit?.98:.71);
  vox(eye,'Iris',0,0,0,.5).b(-3,-3,-2,3,3,2,dark,1).b(-2,-2,1,2,3,3,ebony)
   .b(-2,-2,2,2,-1,3,'af6c32').at(-1,1,3,white).at(0,1,3,white).build();
  const ear=group(head,'Ear'+s,3.6*s,4.5,0);
  const e=vox(ear,'Pinna');
  if(rabbit){
   e.b(-2,0,-2,2,13,2,coat,1).b(-2,11,-2,2,15,1,shade,1)
    .b(-2,3,0,2,13,2,cream).b(-1,3,1,1,13,2,'dd8574').b(-1,5,1,1,10,2,'f3ad95');
   if(snow)e.b(-2,12,-2,2,16,1,dark,1).b(-1,12,0,1,14,2,light);
  }else if(badger){
   e.b(-2,-1,-2,2,4,2,cream,1).b(-1,1,1,1,3,2,dark);
  }else{
   for(let i=0;i<4;i++){
    const u=4-i;
    e.b(-u,i*2-1,-2,u,i*2+1,1,fox?dark:shade)
     .b(1-u,i*2-1,0,u-1,i*2+1,2,i===0?coat:i===1?'aa5440':'e68661');
   }
  }
  e.build();
 }
 v.build();nose.build();jaw.build();
}

export function mammal(species,coatID){
 const snow=species==='snowhare',kind=snow?'rabbit':species;
 const c=shades[coatID]?.split(' ')||Fauna.ramp(species,coatID);
 const [h,x,rear,fore,z]=anatomy[kind];
 const rig=group(null,species),body=group(rig,'Chest',0,h,0);
 torso(body,kind,coatID,c,h);face(body,kind,c,z,snow);
 const fox=kind==='fox',rabbit=kind==='rabbit',boar=kind==='boar';
 const tail=group(body,'Tail',0,3,outlines[kind][0][0]+2),tuft=vox(tail,'Brush');
 if(fox){
  tuft.b(-2,-2,-10,2,2,1,c[1],1).b(-4,-4,-19,4,4,-5,c[2],2)
    .b(-3,1,-18,3,5,-7,c[3],2).b(-4,-3,-22,4,3,-16,c[4],2)
    .b(-2,-2,-26,2,2,-20,white,1);
 }else if(rabbit){
  tuft.b(-3,-4,-6,3,2,1,c[4],2).b(-2,-2,-6,2,3,-2,white,1);
 }else if(boar){
  tuft.b(-1,-12,-3,1,1,0,c[1]).b(-2,-14,-4,2,-10,-1,c[0],1);
 }else tuft.b(-3,-3,-9,3,3,1,c[2],1).b(-2,0,-9,2,3,-4,c[3],1);
 tuft.build();
 for(const s of sides)for(const end of [-1,1]){
  const back=end===-1;
  const leg=group(rig,'Leg'+s+'/'+end,x*s,h,back?rear:fore);
  const fur=vox(leg,'Thigh'),r=rabbit&&back?4:boar?3:2;
  const len=Math.ceil(h*.58);
  fur.b(-r,-len,-r-1,r,2,r+1,c[2],1).b(-r,-len,-r,r,-len+3,r,c[1],1);
  if(rabbit&&back)fur.b(-r,-len,-r,r,4,r+2,c[2],2);
  fur.build();
  const foot=group(leg,'Foot',0,1-len,0),bottom=len-h-1;
  if(rabbit)vox(foot,'Paw').b(-2,bottom,-2,2,1,2,c[1],1)
   .b(-2,bottom,-2,2,bottom+3,back?(snow?9:7):4,c[4],1).build();
  else{
    // Keep the same resting outline but let the toes stay level
    // while the ankle follows a bank or steps up a block.
    vox(foot,'Shank').b(-2,bottom+3,-2,2,1,2,c[fox?0:1],1).build();
    vox(foot,'Paw',0,bottom+2,0).b(-2,-2,-2,2,1,4,c[0],1).build()
  }
 }
 return rig
}

function pulse(t,peak,width){
 if(abs(t-peak)>=width)return 0;
 return .5+.5*cos(PI*(t-peak)/width)
}

export function poseMammal(rig){
 const get=n=>rig.getObjectByName(n);
 const [h]=anatomy[rig.name==='snowhare'?'rabbit':rig.name],head=get('Head'),body=get('Chest'),tail=get('Tail');
 const nose=get('Nose'),jaw=get('Jaw'),ny=nose.position.y,nz=nose.position.z;
 const limbs=sides.flatMap(s=>sides.map(end=>{
  const leg=get('Leg'+s+'/'+end);
  return {s,end,leg,z:leg.position.z,foot:leg.getObjectByName('Foot'),pad:leg.getObjectByName('Paw')}
 }));
 const ears=sides.map(s=>get('Ear'+s)),eyes=sides.map(s=>get('Eye'+s));
 const rabbit=rig.name==='rabbit'||rig.name==='snowhare',boar=rig.name==='boar',fox=rig.name==='fox';
 const tuck=boar?.66:fox?1.91:rabbit?.65:.46;
 const bow=boar?.144:fox?.324:rabbit?.135:.094;
 const dip=boar?.674:fox?.825:rabbit?.914:.225;
 const legHeight=boar?.034:fox?.024:rabbit?rig.name==='snowhare'?.018:.016:.021;
 let last=-Infinity,crop=-Infinity,heard=-Infinity,voice=-Infinity,feeding=false,listening=false,relax=0;
 return (t,w,g,alert,look,cycle,lift,fold,flight,snarl,swim=0,rest=0,state)=>{
  let cue;
  const dt=t-last,live=1-fold;
  last=t;
  const resting=state==='rest'?1:0;
  relax=dt<0||dt>.3?resting:mix(relax,resting,1-Math.exp(-dt*(resting?2:7)));
  rest=live*max(rest,relax)*(1-alert);
  // The simulation crosses each threshold once per head dip. On a cut,
  // resume at that pose without replaying an earlier sound or movement.
  if(dt<0||dt>.3||fold||state==='dead'){
   feeding=g>=.78;listening=alert>=.5;crop=heard=voice=-Infinity
  }else if(dt>0){
   if(g<.58||state!=='graze')feeding=false;
   if(alert<.19)listening=false;
   if(!listening&&state==='alert'&&alert>=.5){
    heard=t;listening=true;
    if(rabbit||t-voice>(fox?9.23:6.78)){
      voice=t;
      cue=boar?'grunt':fox?'bark':'snuffle'
    }
   }else if(!feeding&&state==='graze'&&g>=.78&&alert<.19&&w<.25){
    crop=t;feeding=true;
    cue=rabbit?'nibble':fox?'snuffle':'root'
   }
  }
  const since=t-crop,warning=t-heard;
  const still=live*(1-w),calm=still*(1-alert),attention=alert*still;
  const step=TAU*cycle,sway=sin(step),air=abs(sin(.5*step)),stride=cos(2*step);
  const slow=sin(t*(boar?1.75:fox?2.79:rabbit?4.58:2.32)+.33*sin(t*1.05));
  const breath=live*(.5+.5*slow);
  const listen=attention*(pulse(warning,.157,.146)+.46*pulse(warning,.43,.13));
  const probe=calm*(pulse(since,.184,.181)+.59*pulse(since,.55,.163));
  const rake=!fox&&!rabbit?probe:0;
  const pull=rabbit?probe:0;
  const scan=calm*(.62*sin(t*1.37)+.38*sin(t*2.15));
  const search=(boar?.21:fox?.162:rabbit?.055:.28)*g*calm*sin(t*3.36+.34*slow);
  const liftHead=rabbit?.19:fox?.15:boar?.126:.086;
  const reach=live*g;
  const lean=bow*reach+(rabbit?-.13:fox?-.049:-.027)*attention;
  const bound=rabbit?w*sway*(1-swim):0;
  const chestBob=rabbit?-.62*w*stride:.21*w*stride;
  body.rotation.set(lean-.18*bound+.027*w*stride-.023*listen+.017*rest,
    (boar?.058:.037)*w*sway+.24*search,w*(fox?.027:.051)*sway+.008*slow*calm);
  body.position.y=h+.13*slow*live+chestBob-tuck*reach+.42*attention-.78*rest-.31*rake;
  body.position.x=(boar?.66:.34)*w*sway;
  body.position.z=.63*rake-.24*pull;
  body.scale.set(1+.018*breath,1+.012*breath,1);
  const lower=mix(.046,dip,reach)-.224*swim;
  const warningLift=fox?.128:boar?.065:.048;
  head.rotation.set(lower-liftHead*attention-warningLift*listen-.112*rake-.075*pull
    +.024*slow*live+.051*w*stride+.063*bound+.085*rest,
    (.64+.31*attention)*look+.119*scan+search,
    (fox?.163:.056)*scan+.092*look*attention+.069*rake,'YXZ');
  // A brush trails a trot, while a boar flicks its short tail in a
  // narrow arc to one side. Rabbits flash the underside at takeoff.
  const flick=calm*(pulse(t%6.53,2.45,.27)-.53*pulse(t%6.53,2.88,.192));
  tail.rotation.set((boar?.08:fox?-.44:rabbit?-.135:-.24)
    +(rabbit?.64:.26)*alert+.13*w*sin(step-.65)+.047*slow*live+.26*flick+.41*bound,
    (fox?.39:.18)*scan+.21*w*sin(step-.95)+.36*flick-.27*look*attention,
    boar?.56*flick:.05*scan);
  const blink=t%(rabbit?6.68:fox?4.56:5.21);
  for(let i=0;i<2;i++){
   const side=sides[i],phase=t%(i?5.71:4.27);
   const flickEar=calm*(pulse(phase,1.31,.158)+.46*pulse(phase,1.58,.114));
   const swivel=attention*pulse(warning,.085+.1*i,.121);
   ears[i].rotation.set(-.185-.33*flickEar+swivel*.166-.27*w-(rabbit?.63:.37)*reach
      +.106*alert-.38*rest-.51*fold-.24*bound,
     side*(.32+.29*scan+.49*flickEar)+.4*look*attention,
     -side*((boar?.61:fox?.256:.397)-.21*alert+.058*scan+.261*flickEar+.09*w*stride));
   const close=max(pulse(blink,2.18,.103),.73*pulse(blink,2.435,.086))*(1-.79*alert);
   eyes[i].scale.y=(1-.966*close)*(1-.95*fold)*(1-.58*rest);
  }
  const quiver=rabbit?(.58+.42*sin(5.17*t))*(.5+.5*sin(t*26+.6*slow)):0;
  const flare=still*(.29*breath+quiver)+.63*probe+listen;
  nose.position.set(.17*rake,ny+(rabbit?.41:.2)*flare,nz+.058+.22*flare);
  nose.scale.set(1+.059*flare,1-.077*flare,1);
  const chew=(.5-.5*cos((rabbit?21.2:9.47)*t+.62*slow))*calm;
  const bite=state==='drink'?.034:g*(rabbit?.161:boar?.081:.062);
  const yap=fox?live*pulse(t-voice,.092,.119):0;
  jaw.rotation.x=.019+bite*chew+.087*probe+.329*yap+(fox?.039:boar?.121:.041)*listen;
  jaw.position.x=(rabbit?.35:.16)*chew*g;
  // Forefoot contact at cycle 0 (right) and .5 (left). Unload only
  // during the return stroke, countering the root's vertical bounce.
  const bob=abs(sin(step))*.049/legHeight;
  for(const {s,end,leg,z,foot,pad} of limbs){
   leg.rotation.z=0;
   leg.position.z=z;
   pad.rotation.set(0,0,0);
   const front=end===1;
   const phase=step+(s*end>0?PI:0)+(front?0:fox?.21:.7);
   const swing=rabbit?air*(front?-.25+.65*sway:.1+.99*sway):-.53*cos(phase);
   const knee=rabbit?air*.47:max(0,-sin(phase))*.52;
   const tuckLeg=front?reach*(fox?1.24:.65)+rest*.68:rest*.46;
   const bend=end*(.11+.53*fold)+w*swing;
   const curl=rabbit?-end*(.16+.83*fold+w*knee):mix(-end*(.16+.83*fold),-bend+.38*knee,w);
   leg.rotation.x=mix(bend,.17+.61*sin(phase),swim);
   foot.rotation.x=mix(curl,-.37*end+.39*cos(phase),swim);
   leg.position.y=h-tuckLeg;
   const high=rabbit?0:w*(bob-knee*h*.26);
   const upper=-foot.position.y;
   const span=upper*cos(bend)+(h-upper)*cos(bend+curl);
   leg.scale.y=rabbit?1-tuckLeg/h:mix(1,(h+high-tuckLeg)/max(h*.68,span),live);
  }
  return cue
 }
}
