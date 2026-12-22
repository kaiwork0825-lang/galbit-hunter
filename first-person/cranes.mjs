import {vox,group,sin,cos,TAU,mix,min,max} from '../art/hunter/voxel.mjs';

// Bodies and flight feathers share the same axis as the ground mammals.
// The live census now supplies the pair on the southern reed beds.
function crane(body,[black,ink,ash,ice,white]){
 const wing=vox(body,'Mantle');
 wing.b(-5,-3,-10,5,6,9,ash,3).b(-6,0,-9,6,6,8,ice,3)
 .b(-4,4,-9,4,8,8,white,2).b(-4,1,-14,4,4,-6,ink,2)
 .b(-3,0,-17,3,2,-9,black,1).b(-4,-1,6,4,7,11,ice,2);
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const a=s>0?4:-7,t=5-j*4;
  wing.b(a,-1,t-5,a+3,6-Math.floor(j*.5),t, j>2?ink:ice,1)
   .b(a,1,t-5,a+3,6-Math.floor(j*.5),t,j>3?black:j>2?ash:white,1)
 }
 wing.build();
 const neck=group(body,'Neck',0,5,7);
 vox(neck,'Throat').b(-2,0,0,2,13,4,white,1).b(-1,8,-1,2,12,2,white)
 .b(-1,1,3,2,13,5,ink).build();
 const nape=group(neck,'Nape',0,11,0);
 vox(nape,'Collar').b(-1,0,-1,2,11,2,white).b(-1,1,1,2,11,3,black).b(-1,2,-1,0,11,1,ash).build();
 const head=group(nape,'Head',0,10,1);
 const bill=vox(head,'Red cap');
 bill.b(-2,0,-2,3,5,4,white,1).b(-2,4,-2,3,6,2,'cc3322',1)
  .b(-1,0,1,2,3,6,black).b(-1,2,5,2,3,13,'ba9959')
  .b(0,2,12,1,3,16,'e8b851').b(-2,1,1,3,4,4,ink)
  .at(2,3,2,'ffe27b').at(-2,3,2,'ffe27b').build();
 vox(head,'Mandible',0,2,5).b(-1,-1,0,2,0,8,'ba9959').b(0,-1,8,1,0,10,'98672f').build();
 group(head,'BillTip',.5,2,16);
}

function mallard(body,[black,ink,ash,ice,white],rare,hen){
 const bottle=hen?'995f39':rare?ink:'145444',green=hen?'e4b572':rare?ash:'29775a';
 const bronze=hen?'965b31':rare?ink:'713426',rust=hen?'c28746':rare?ash:'9e5536',gold=hen?'b56536':'f8c34a';
 const v=vox(body,'Folded wings');
 v.b(-6,-4,-10,6,4,8,ash,3).b(-5,-5,-8,5,1,8,white,3)
  .b(-5,-4,4,5,5,10,bronze,2).b(-4,-2,6,4,4,11,rust,2)
  .b(-4,1,-11,4,5,5,ink,2).b(-3,3,-10,3,6,5,ash,2)
  .b(-4,0,-15,4,3,-9,black,1).b(-2,2,-15,2,4,-12,white)
  .b(-1,3,-15,1,6,-13,black);
 for(const s of [-1,1]){
   const x=s===1?4:-6;
   v.b(x,-2,-10,x+2,3,4,ice,1).b(x,0,-10,x+2,4,-2,ash)
    .b(x,-1,-9,x+2,2,-3,white).b(x,0,-8,x+2,2,-4,rare?ink:'344c9d')
    .b(x,2,-6,x+2,3,-2,ice).b(x,1,-3,x+2,4,3,ash,1);
   for(let j=0;j<4;j++)v.at(x+(s>0?1:0),3-j%2,-2+j,ice);
 }
 if(hen){
   // Buff scallops, an iridescent speculum between white bars and a
   // streaked breast. Keep the wings the full width of the male rig.
   for(const side of [-1,1]){
     const x=side>0?5:-6;
     for(let j=-9;j<=4;j++){
        v.at(x,3,j,j%3?'965e38':'edc682');
        v.at(x,2,j,j%3===0?'9c633e':'714429');
        if(j>-3)v.at(x,-1,j,j%2?'deac68':'774629')
     }
     for(let j=0;j<5;j++)v.at(x,0,-8+j,'354e98');
     v.b(x,1,-9,x,1,-4,'eddfb8').b(x,-1,-9,x,-1,-4,'e7cfad')
   }
   for(let z=-8;z<=5;z++)for(let x=-3;x<=3;x++)if((x+z*5)%4===0)v.at(x,6,z,(z%2?'714229':'dfaf68'));
   for(let i=-3;i<=3;i++)v.at(i,i%2?2:0,11,'76442c')
 }
 v.build();
 const neck=group(body,'Neck',0,2,6);
 vox(neck,'Collar').b(-3,0,-3,3,5,4,bronze,1).b(-3,4,-2,3,6,4,hen?'c38b50':white,1)
  .b(-3,6,-3,3,10,4,bottle,1).build();
 const head=group(neck,'Head',0,8,1);
 const bill=vox(head,'Emerald hood');
 bill.b(-4,-1,-4,4,6,4,bottle,2).b(-3,3,-3,3,7,4,green,1)
  .b(-3,0,2,3,5,5,green,1).b(-3,0,4,3,2,11,gold,1)
  .b(-2,0,10,2,1,11,black)
  .b(-2,5,-3,2,7,4,rare?ice:'378b69',1).b(-2,2,4,2,3,7,'ffda65')
  .at(1,2,5,'733c24').at(-2,2,5,'733c24');
 for(const x of [-4,2]){
   bill.b(x,2,2,x+2,4,4,'211725').at(x<0?x:x+1,3,3,white)
     .b(x,4,-2,x+2,5,3,green);
 }
 if(hen){
   bill.b(-2,5,-3,2,7,4,'754128',1).b(-2,2,5,2,2,9,'613826');
   for(const x of [-4,3]){
     bill.b(x,3,-3,x,3,2,'4c2d24').b(x,4,-3,x,4,3,'efcb8d').b(x,1,-2,x,1,4,'c98849');
     bill.at(x,3,3,'fff6ce')
   }
 }
 bill.build();
 vox(head,'Mandible',0,0,5).b(-2,-1,0,2,0,5,'cc7b23').build();
 group(head,'BillTip',0,0,11);
}

function swan(body,[black,ink,ash,ice,white]){
 const feathers=vox(body,'Plumes');
 feathers.b(-7,-5,-12,7,5,10,ice,3).b(-6,-4,-9,6,6,12,white,3)
 .b(-5,0,-16,5,4,-5,ice,2).b(-3,2,-18,3,5,-11,white,1);
 for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=s>0?5:-8,z=4-i*3;
   feathers.b(x,-2,z-4,x+3,5+i,z+4,i%2?ice:white,1)
    .b(x,2,z-5,x+3,6+i,z,white,1);
 }
 feathers.build();
 const neck=group(body,'Neck',0,2,9);
 const nape=group(neck,'Nape',0,11,0);
 const throat=vox(neck,'Throat'),upper=vox(nape,'Collar',0,-11,0);
 for(let i=0;i<23;i++){
   const z=Math.round(2+3*sin(i*.3)),r=i<6?3:2;
   (i<11?throat:upper).b(-r,i,z-r,r,i+1,z+r,white).b(-1,i,z-r,1,i+1,z-r+1,ice);
 }
 throat.build();upper.b(-1,10,0,1,11,3,white).build();
 const head=group(nape,'Head',0,11,3);
 vox(head,'Mask').b(-3,-2,-3,3,5,5,white,2).b(-3,-1,3,3,3,6,black,1)
   .b(-2,0,4,2,3,7,'251d21').b(-2,-1,5,2,1,12,'e56822',1)
   .b(-1,1,6,1,2,9,'ff9337')
   .at(-3,1,4,'f1d48a').at(2,1,4,'f1d48a').build();
 vox(head,'Mandible',0,-1,5).b(-2,-1,0,2,0,7,'cb531d',1).b(-1,-2,5,1,0,7,black).build();
 group(head,'BillTip',0,-1,12);
}

function pheasant(body,[black,ink,ash,ice,white],rare){
 const wing=vox(body,'Copper wings');
 wing.b(-6,-5,-9,6,6,8,ash,3).b(-5,-3,4,5,6,10,ink,2)
   .b(-5,1,-11,5,6,4,ice,2);
 for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=s>0?4:-7,z=4-i*3;
   wing.b(x,-1,z-5,x+3,4,z+2,i%2?ink:ash,1)
    .b(x,2,z-4,x+3,5,z+1,i%2?ash:ice,1)
    .at(x+(s>0?2:0),1,z,white);
 }
 wing.build();
 const tail=vox(body,'Tail');
 for(let i=0;i<29;i++){
   const z=-9-i,y=2+Math.floor(i*.27),w=i<8?4:i<20?3:i<25?2:1;
   tail.b(-w,y,z,w,y+2,z+1,i%4===2?black:i%4===1?ink:ice);
 }
 tail.build();
 const neck=group(body,'Neck',0,3,6),green=rare?ash:'155247';
 vox(neck,'Collar').b(-3,-1,-3,3,7,4,ash,1).b(-3,5,-2,3,7,4,white,1)
   .b(-3,7,-3,3,12,4,green,1).build();
 const head=group(neck,'Head',0,11,1),hood=vox(head,'Hood');
 hood.b(-3,-2,-4,3,5,5,green,2).b(-1,1,4,1,2,9,white)
   .b(-2,1,4,2,3,7,ice,1);
 for(const x of [-4,2])hood.b(x,-1,0,x+2,4,4,rare?ink:'bb3322',1)
   .b(x,2,2,x+2,3,4,black).at(x<0?x:x+1,2,3,'ffd349')
   .b(x,3,-6,x+2,5,-2,green).b(x,4,-8,x+2,6,-5,black);
 hood.build();
 vox(head,'Mandible',0,1,4).b(-1,-1,0,1,0,5,ice).build();
 group(head,'BillTip',0,1,9);
}
export function bird(kind,coat,hen=false){
 const long=kind==='crane';
 const ramp=hen?['412826','724129','a16b44','d39e65','eec890']:coat==='silk'?['20161e','5c4d3c','bc9555','e8c883','fff3c7']:
   coat||kind==='swan'||kind==='pheasant'?Fauna.ramp(kind,coat):long?['191929','292631','a6b5af','dce3d3','fff8db']:
     ['201f25','675850','aaa694','d4cfb8','fff6dc'];
 const [black,ink,ash,ice,white]=ramp;
 const rig=group(null,kind),h=long?25:10,body=group(rig,'Plumage',0,h,0);
 ({crane,duck:mallard,swan,pheasant})[kind](body,ramp,coat,hen);
 for(const s of [-1,1]){
   const foot=group(rig,'Foot'+s,s*(long?3:2),h,s*2);
   const hock=long?group(foot,'Hock'+s,0,-11,0):foot,leg=vox(hock,'Webbing');
   if(long){
     vox(foot,'Shank').b(0,-11,0,1,0,1,black)
       .b(-1,-7,-1,2,3,2,ash).b(-1,-4,-1,2,4,2,ink).build();
     leg.b(0,-14,0,1,0,1,black).b(-1,-1,0,1,1,2,ink).b(-1,-14,0,1,-13,4,black)
   }
   else leg.b(-1,-h,-1,1,0,1,'e28923').b(-2,-h,0,2,-h+1,5,'ffa931',1);
   leg.build();
   const arm=group(body,'Wing'+s,5*s,3,0),v=vox(arm,'Flight');
   const count=long||kind==='swan'?9:5,joint=count===9?5:3;
   const primaries=group(arm,'Wrist'+s,s*joint*5,0,0),fan=vox(primaries,'Flight primaries');
   for(let j=0;j<count;j++){
    const outer=j>=joint,k=outer?j-joint:j,u=s>0?k*5:-k*5-5;
    const edge=outer?1+k:0,tip=outer&&j===count-1;
    const trailing=kind==='swan'?ice:j>=count*.45?black:ice;
    (outer?fan:v).b(u,0,-8+edge,u+5,2,8-edge-(tip?3:0),long?j>6?ash:white:ice)
      .b(u+(s<0?1:0),-1,-12-(j>>1)+edge,u+4+(s<0?1:0),1,-5+edge,trailing)
   }
   v.build();fan.build();arm.visible=false
 }
 return rig
}
const smooth=u=>{u=min(1,max(0,u));return u*u*(3-2*u)};
const pulse=(t,start,end,rise,fall)=>smooth((t-start)/rise)*smooth((end-t)/fall);
// Wing beats per second, call length, feeding period, time to first contact.
const rhythms={crane:[1.55,.67,2.83,.91],swan:[2.38,.52,3.38,1.06],
 duck:[4.45,.19,1.64,.63],pheasant:[4.95,.31,1.17,.44]};
// Bend back over the shoulder until the bill rests on the folded coverts.
const grooming={crane:[-.56,.44,.1,-.22,1.11],swan:[-.69,.46,.14,-.43,.77],
 duck:[-.17,.53,.44,0,.5],pheasant:[-.52,.48,.3,0,.71]};
export function poseBird(rig){
 const get=n=>rig.getObjectByName(n);
 const body=get('Plumage'),neck=get('Neck'),nape=get('Nape'),head=get('Head');
 const jaw=get('Mandible'),tail=get('Tail'),feet=[get('Foot-1'),get('Foot1')];
 const wings=[get('Wing-1'),get('Wing1')],wrists=[get('Wrist-1'),get('Wrist1')];
 const crane=rig.name==='crane',duck=rig.name==='duck',swan=rig.name==='swan';
 const hocks=crane&&[get('Hock-1'),get('Hock1')];
 const [hz,duration,period,reach]=rhythms[rig.name];
 const [tuck,twist,roll,curl,pitch]=grooming[rig.name];
 const paddler=duck||swan;
 let fanAt,unfold=0,strokeIndex=0;
 let last,feedAt,preenAt,callAt,voiceAt,flightAt,called,contact,down,side=1,dip=0,tidy=0;
 let listenAt=-100,alarmAt=-100,settled=0,watching=false,guardCall=false;
 return (t,w,g,alert,look,cycle,lift,fold,flight=0,snarl,afloat=0,rest,state)=>{
   const run=swan&&rig.userData.shoreRun;
   const neckCall=swan||duck?rig.userData.headCall||0:0;
   const left=run?run.duration-run.age:0;
   const fanOut=run?smooth(run.age/(run.out?.336:.285))*smooth(left/.44):0;
   if(run)flight=fanOut;
   const dt=t-last,cut=!(dt>=0&&dt<=.3)||state==='dead'||fold>0;
   last=t;
   // In the original lake watch the researcher asks about both wings.
   // A calm swan first gathers its feet, raises its breast and opens the
   // wrists, then settles without going into the flight state.
   const available=swan&&rig.userData.morning&&afloat&&alert<.27&&!flight&&
     (state==='idle'||state==='rest'||state==='walk'||state==='graze'||state==='drink');
   if(cut){fanAt=null;unfold=0;strokeIndex=0}
   if(!available)fanAt=null;
   if(available&&fanAt==null){fanAt=t+1.26+.47*sin(7.14*t)+rig.userData.delay;strokeIndex=0}
   const show=fanAt==null?-1:t-fanAt;
   if(show>=3.79){fanAt=t+16.91+5.8*sin(t);strokeIndex=0}
   const displaying=show>=-.41&&show<3.23;
   const eating=!displaying&&(state==='graze'||state==='drink')&&alert<.28&&w<.28;
   const quiet=!rig.userData.greeting&&!displaying&&(state==='idle'||state==='rest')&&alert<.2&&!flight;
   let cue;
   if(cut){
     feedAt=preenAt=null;callAt=t+16+6*sin(t);voiceAt=t-10;flightAt=t;
     dip=tidy=0;called=alert>.4;contact=down=false;
     listenAt=alarmAt=t-22;settled=0;watching=called;guardCall=false
   }
   if(!eating)feedAt=null;
   else if(feedAt===null){feedAt=t;contact=false}
   if(!quiet)preenAt=null;
   else if(preenAt===null&&tidy<.01)preenAt=t+1.6+.71*sin(1.9*t);
   const age=feedAt===null?-1:(t-feedAt)%period;
   const groom=preenAt===null?-1:t-preenAt;
   const tap=age<0?0:pulse(age,0,reach*2.18,reach,reach*.97);
   const comb=pulse(groom,0,1.63,.48,.41);
   // Let an interrupted probe unwind instead of teleporting the bill up.
   if(dt>0&&!cut){
     dip=eating?tap:dip*Math.exp(-dt*6.3);
     tidy=preenAt!==null?comb:tidy*Math.exp(-dt*7);
     if(groom>=0)side=sin(preenAt*4)>0?1:-1;
   }
   if(dt>0&&!cut){
     unfold=available?pulse(show,0,3.07,.76,.92):unfold*Math.exp(-dt*6.4)
   }
   if(!flight)flightAt=t;
   const phase=run?(run.age-.173)*TAU*(run.out?2.56:2.28):(t-flightAt)*TAU*hz;
   const beat=cos(phase),sweep=sin(phase);
   const stroke=flight>.13&&sweep>0;
   // A nearby, intermittent walker still draws a look. Hold the call
   // until the crane has had a stretch of quiet to start feeding again.
   if(crane){
     if(alert<.19){
       if(!cut)settled+=dt;
       watching=false;
       if(settled>=3.55&&t-alarmAt>=12.8)called=false
     }else if(!watching&&alert>=.43){
       watching=true;listenAt=t;settled=0
     }else if(alert>.32)settled=0
   }else if(alert<.19)called=false;
   if(age<reach*.8)contact=false;
   if(!cut&&dt>0){
     if(displaying&&strokeIndex<2&&show>=(strokeIndex?1.765:.96)){
       cue='bathe';strokeIndex++
     }else if(!called&&alert>=.48||quiet&&t>=callAt&&!tidy&&(!crane||settled>3.55)){
       guardCall=alert>=.48;
       if(guardCall)alarmAt=t;
       called=!crane||guardCall;voiceAt=t;callAt=t+23+4.6*sin(t);
       cue='call'
     }else if(stroke&&!down)cue='wing';
     else if(!contact&&age>=reach*.95&&age<reach*1.27){
       contact=true;cue=afloat?'dip':'peck'
     }else if(groom>=.38&&groom-dt<.38)cue='preen';
     if(groom>1.7)preenAt=t+9+3*sin(t*.42)
   }
   down=stroke;
   const live=1-fold,ground=(1-flight)*live;
   const fan=unfold*ground;
   const swing=(show-.586)*7.83;
   const shake=pulse(show,.507,2.34,.34,.36);
   const pump=shake*cos(swing),trail=shake*sin(swing);
   if(swan){
     body.position.y=10+fan*(3.1+.96*pump);
     rig.userData.display=fan
   }
   const after=t-voiceAt;
   const liftHead=crane?pulse(t-listenAt,0,2.06,.167,.871)*ground:0;
   const call=crane?guardCall?pulse(after,0,.52,.049,.189):pulse(after,0,.606,.114,.203)*(.23+.073*sin(after*174)):pulse(after,0,duration,.065,duration*.38);
   const voice=max(neckCall,call*ground);
   const breath=sin(t*(duck?3.91:2.54)),stride=sin(cycle*TAU),water=paddler*afloat;
   const scan=sin(t*.84+.5*sin(t*1.72));
   const combing=tidy*ground,touch=dip*ground;
   const walk=w*ground*(1-water),resting=state==='rest'?.57:1;
   const bounce=walk*(.5-.5*cos(cycle*TAU*2));
   const rock=water*sin(t*2.86)*.033*(1-touch);
   const home=.038+.018*breath+.04*bounce+rock-.045*alert;
   const lean=mix(mix(home,.20,touch),-.11,flight)+.22*fold-fan*(.47+.046*pump)-.079*neckCall;
   body.rotation.set(lean,.024*stride*walk,rock+.035*stride*walk+.064*combing*side,'YXZ');
   // Absolute angles compensate the pitch of the body. The two halves
   // of a long neck bend in sequence while the bill tracks the water.
   const dive=crane?afloat?1.886:2.13:swan?afloat?.77:1.15:duck?afloat?1.06:1.57:1.82;
   const angle=crane?1.52:swan?1.22:duck&&afloat?.87:1.49;
   const tilt=crane?.21:swan?.50:0;
   const idle=.15+.063*scan+.04*breath+(duck?.19:.105)*bounce+.23*g*(1-touch)-.21*alert;
   let arch=mix(idle,dive,touch);
   arch=mix(arch,tuck+lean,combing);
   arch=mix(arch,-.091+.108*trail,fan);
   arch=mix(arch,1.51,flight)+.31*fold+.275*neckCall-.071*liftHead;
   const crook=(swan?.23+.13*scan:crane?-.065+.05*breath:0);
   const curve=mix(mix(crook,tilt,touch),curl,combing)*ground;
   const focus=1-max(touch,flight,combing);
   const nose=mix(mix(.12+.04*sin(2*t)-.18*alert,angle,touch),.014,flight);
   const rake=side*combing;
   neck.rotation.set(arch-lean,focus*.17*scan+twist*rake,focus*.025*scan+roll*rake,'YXZ');
   if(nape)nape.rotation.set(curve,0,0);
   const turn=(.46*scan*resting+.17*sin(2.04*t)+.27*look)*(1-alert)+.84*look*alert+
      liftHead*(.19*look+.079*sin((t-listenAt)*5.74));
   const pick=sin(18*groom)*combing;
   head.rotation.set(mix(nose-arch-curve,pitch+.08*pick,combing)-voice*.32,
     focus*turn+2.89*rake,.051*scan*focus+.086*liftHead*sin((t-listenAt)*4.87),'YXZ');
   jaw.rotation.x=voice*(crane?.16:.27)+touch*(.048+.048*sin(t*23))+.069*(combing+pick);
   if(tail)tail.rotation.set(.028*breath-.1*touch-.13*flight,.064*stride*walk+.077*scan,0);
   for(let i=0;i<2;i++){
     const s=i?1:-1,arm=wings[i];
     // The wrist trails the elbow on the downstroke. Sweep the tips
     // back and tuck the feet under the tail near takeoff and landing.
     arm.visible=flight>.015;
     arm.scale.x=.15+.85*flight;
     arm.rotation.set(-.14*sweep,s*(.86*(1-flight)+.11-.083*sweep),
       s*(.21+.82*beat+.43*(1-flight)),'YZX');
     wrists[i].rotation.set(.13*sweep,s*(.19+.31*(1-flight)),s*(.26*sweep-.18*beat));
     if(swan&&fan>.004){
       arm.visible=true;
       arm.scale.x=max(arm.scale.x,.13+.87*smooth(fan/.92));
       arm.rotation.set(-.16*trail-.11*fan,s*(1.26-.97*fan+.09*trail),
         s*(1.19-.36*fan+.718*pump*fan),'YZX');
       wrists[i].rotation.set(.14*trail,s*(1.35-1.19*fan),s*(.39*trail-.22*pump-.36*(1-fan)))
     }
     const paddle=water*(.67+.29*sin(t*3+s));
     feet[i].rotation.x=flight*1.48+fold*1.21+ground*(paddle+.38*w*s*stride);
     if(crane){
       // One last push, then let the toes trail behind the body. On
       // approach the leading foot reaches forward before its partner.
       const out=t-flightAt-i*.087,inward=(rig.userData.landIn??2)-(1-i)*.062;
       const reach=smooth(out/.515)*smooth(inward/.512);
       const push=pulse(out,0,.417,.109,.293)*smooth(inward/.126);
       const brake=pulse(inward,0,.39,.106,.241)*smooth(out/.18);
       const step=.38*w*s*stride;
       feet[i].rotation.x=fold*1.21+live*(mix(step*(1-flight),1.48,reach)+.916*push+.312*brake);
       hocks[i].rotation.x=-live*(.807*push+.74*brake)
     }
     if(run){
       // Keep the primary tips above the lake on the first downstroke.
       const low=1-smooth((run.age-(run.out?1.11:.014))/.79)*smooth((left-.112)/.79);
       arm.rotation.z+=s*low*fanOut*(.35-.281*beat);
       wrists[i].rotation.z+=s*.064*low;
       const step=(run.age-.294)*TAU/.384+i*Math.PI;
       // At contact 10 - 10 cos(a) - 2 sin(a) = 0 for the middle of
       // the web. Raise the opposite foot and pull this one backwards.
       const footAngle=.394791+.933*sin(step)+.54*(1-cos(step));
       const push=run.out?mix(1.48,footAngle,smooth((1.63-run.age)/.362)):1.48;
       const heel=mix(push,-.342,smooth((.728-left)/.548));
       feet[i].rotation.x=mix(paddle,heel,run.out?smooth(run.age/.271)*smooth(left/.44):fanOut)
     }
   }
   return cue
 }
}
