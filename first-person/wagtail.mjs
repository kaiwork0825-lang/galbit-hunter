import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';
import {sin,cos,angle,smooth,PI} from './land.mjs';

const bib=0x20202a,smoke=0x526174,snow=0xfff7dc;

// Use the note boundaries from tailContact and tailCall in grove-sound.
export function billNote(t,alarm=true){
 if(t<=0||t>=(alarm?.733:.336))return 0;
 const pulse=(at,dur)=>t<=at||t>=at+dur?0:sin((t-at)*PI/dur);
 return alarm?pulse(0,.114)+pulse(.142,.15)+.53*pulse(.514,.219)
   :pulse(.001,.105)+pulse(.128,.208)
}

function joint(parent,material,name,x,y,z,build){
 const node=group(parent,name,x,y,z);
 const part=new Blocks(node,material,name+' · 깃',0);
 build((u,v,w,a,b,c,t)=>part.brick(u,v-b*.5,w,a,b,c,t,WOOD,true));
 part.flush();return node
}

// Streamside wagtails look up before pushing off. The long steering
// feathers snap down independently while both feet stay on the rock.
export function wagtail(b,p,phase,yaw){
 const build=(...args)=>joint(args[0],b.material,...args.slice(1));
 const feet=build(b.node,'물가 할미새',p.x,p.y,p.z,box=>{
   for(const j of [-1,1]){
     box(.026*j,.041,0,.012,.077,.012,0x443332);
     box(.026*j,.006,.007,.013,.012,.053,0x5c4940)
   }
 });
 const legs=feet.children[0];
 const body=build(feet,'가슴',0,.117,0,box=>{
   box(0,.003,-.021,.108,.098,.19,smoke);
   box(0,.023,-.017,.084,.074,.209,0x839098);
   box(0,-.028,.012,.098,.058,.155,snow);
   box(0,.002,.064,.103,.086,.067,snow);
   box(0,.019,.091,.094,.068,.059,bib);
   box(0,-.008,.102,.062,.046,.033,bib)
 });
 const tail=build(body,'꼬리깃',0,.008,-.094,box=>{
   box(0,0,-.119,.066,.021,.256,snow);
   box(0,.004,-.124,.044,.024,.289,bib);
   box(0,.009,-.035,.079,.024,.087,smoke)
 });
 const head=build(body,'고개',0,.054,.094,box=>{
   box(0,.019,.006,.096,.092,.099,snow);
   box(0,.047,-.018,.099,.058,.074,bib);
   box(0,.031,.026,.099,.028,.078,snow);
   box(0,-.019,.033,.08,.029,.054,bib);
   for(const j of [-1,1]){
     box(j*.049,.016,-.011,.012,.024,.067,bib);
     box(j*.054,.021,.021,.013,.023,.022,0x10121b);
     box(j*.061,.028,.026,.004,.008,.009,0xffffff)
   }
   box(0,.011,.077,.034,.017,.059,0x3b3431);
   box(0,.015,.115,.018,.012,.028,bib)
 });
 let bill;
 const wings=[-1,1].map(j=>{
   const shoulder=build(body,'어깨',j*.053,.019,.029,box=>{
     box(j*.058,0,0,.121,.027,.115,smoke);
     box(j*.084,.005,-.018,.063,.027,.066,bib);
     box(j*.076,.011,-.056,.091,.017,.026,snow);
     box(j*.066,.012,.024,.085,.018,.019,0xe3e6db)
   });
   const tips=build(shoulder,'날개 끝',j*.111,0,0,box=>{
     for(let i=0;i<4;i++){
       const d=.11-i*.008;
       box(j*d*.52,-.001*i,.029-.027*i,d,.018,.033,i===3?snow:bib);
       box(j*d*.17,.004,.029-.027*i,.035,.017,.034,i===1?snow:smoke)
     }
   });
   return {j,shoulder,tips}
 });
 return function pose(t,x,y,z,size,launch,turn,bank,alarm,action){
   feet.visible=size>.014;
   if(!feet.visible)return;
   const fly=smooth(-.042,.146,launch),still=1-fly;
   const beat=t*(36+1.56*sin(phase))+phase;
   const breath=.5+.5*sin(4.19*t+phase),u=(t*.78+phase)%1;
   const attentive=action?.hush||0,peck=action?.peck||0;
   const bob=smooth(0,.074,u)*smooth(.36,.074,u)*still*(1-attentive)*(1-peck);
   const gather=smooth(-.174,-.051,launch)*smooth(.056,-.051,launch);
   feet.position.set(x,y,z);feet.scale.setScalar(size);
   const facing=action?.facing??yaw;
   feet.rotation.y=facing+angle(turn-facing)*fly;
   body.rotation.set(-.137-.37*fly+.22*bob+.26*gather+.07*fly*sin(beat),0,fly*bank,'YXZ');
   body.position.y=.117+.005*breath-.039*gather+.021*fly*sin(beat);
   // Fold the legs up into the belly during flight.
   legs.scale.x=action?.perch ? .687:1;
   legs.scale.y=1-.25*gather;
   legs.visible=fly<.58;
   head.rotation.y=still*(smooth(-.29,.29,sin(2.21*t+phase))-.5)*(1.19-.84*alarm);
   head.rotation.x=-.27*alarm+.31*fly+.138*breath;
   const note=action?.sing||0;
   if(note>.018){
     bill??=build(head,'아랫부리',0,.004,.057,box=>{
       box(0,0,.021,.026,.007,.057,0x332c26);
       box(0,.004,.017,.022,.004,.041,0xbf803c)
     });
     bill.rotation.x=.59*note;
     head.rotation.x-=.183*note
   }
   if(bill)bill.visible=note>.018;
   tail.rotation.x=-.128-.458*bob+.17*breath-.214*fly;
   tail.rotation.y=.132*sin(3.71*t+phase)*fly;
   if(action?.look!=null){
     const {look,swallow=0,hop=0}=action;
     // The rump lifts while the beak drops. Unfold the legs again
     // after landing, then leave the tail still on the first alarm.
     body.position.y+=.009*attentive-.022*peck-.018*hop;
     body.rotation.x+=.713*peck-.121*attentive-.105*swallow;
     head.rotation.y=still*(head.rotation.y*(1-attentive)*(1-peck)*.49+look);
     head.rotation.x+=.267*peck-.236*swallow;
     head.rotation.z=still*(.182*attentive+.053*swallow);
     tail.rotation.x+=.235*hop-.089*peck-.168*attentive;
     legs.scale.y-=.287*peck+.184*hop
   }else head.rotation.z=0;
   for(const {j,shoulder,tips} of wings){
     shoulder.rotation.set(-.329*still,j*1.554*still,j*(-1.16*still+fly*(.16+1.08*sin(beat))),'YXZ');
     tips.rotation.z=j*fly*(.53*cos(beat)-.23)
   }
 }
}

export function flightFeather(b,p,yaw,scale=1){
 const feather=joint(b.node,b.material,'흰 날개깃',p.x,p.y+.011,p.z,box=>{
   box(0,0,-.003,.012,.013,.319,0xad9472);
   box(0,.006,.012,.008,.009,.28,0xffebbd);
   for(let i=0;i<11;i++){
     const z=-.111+i*.025,w=.011+.032*Math.pow(sin(PI*(i+.32)/11),.69);
     const c=i<8?i%3===1?0xe1dccb:snow:i===8?smoke:bib;
     const dy=.018*(i/10)**3;
     for(const j of [-1,1]){
       const d=w*(j>0?.77:1)*(i===6&&j<0?.42:1);
       box(d*.5*j,dy,z,d,.009,.0256,c);
       if(i!==10)box(d*j,dy+.003,z+.008,.009,.009,.017,c)
     }
   }
 });
 feather.scale.setScalar(scale);
 feather.rotation.y=yaw;
 return feather
}
