import {GRASS,WOOD,tint} from './blocks.mjs';
import {height,deck,bridgeY,cos,sin,atan2,abs,max,min,tau,snowy,angle} from './land.mjs';

const floor=(x,z)=>deck(x,z)?bridgeY:max(.012,height(x,z));
// The resident, the trail ticket and the atlas can all own the same
// place. Orient it once, and use the same entry after the job closes.
function route(c,p){
 for(const a of Requests.tickets(c)){
   const last=a.sites.at(-1);
   if(last?.type==='bed'&&last.x===p.x&&last.y===p.y)return a.sites
 }
 for(let i=c.frontier.log.length-1;i>=0;i--){
   const steps=c.frontier.log[i].survey?.signs,last=steps?.at(-1);
   if(last?.type==='bed'&&last.x===p.x&&last.y===p.y)return steps
 }
}
export function denAngle(steps,p){
 const last=steps?.at(-1),prev=steps?.at(-2);
 if(!prev||!last)return ((p.x*39+p.y*73)%12)*tau/12;
 const a=atan2(prev.x-p.x,prev.y-p.y);
 // Open towards the previous sign. Where the animal keeps going
 // straight, leave a shoulder to round the outcrop on the exit side.
 const diff=angle(atan2(last.dx,last.dy)-a);
 return a+Math.sign(diff)*min(.721,max(0,abs(diff)-1.806))
}

export function restingPlace(b,p,kind,r,block,c){
 const x=p.x/8,z=p.y/8,y=floor(x,z),turn=denAngle(route(c,p),p);
 const cs=cos(turn),sn=sin(turn),snow=snowy(Land.region(p.x,p.y),x,z);
 const zone=Districts.index(p.x,p.y),autumn=zone===6,fen=zone===7;
 const world=(u,v)=>[x+u*cs+v*sn,z+v*cs-u*sn];
 const base=(u,v)=>floor(...world(u,v))-y;
 const start=(u=0,v=0,twist=0,lift=base(u,v))=>{
   const [a,d]=world(u,v);b.local(a,y+lift,d,turn+twist)
 };
 const box=(a,h,d,w,t,l,col,wind=0)=>b.brick(a,h,d,w,t,l,col,wind?GRASS:WOOD,true,wind);
 const solid=(u,v,r,h)=>{
   const [a,d]=world(u,v);block({x:a,z:d,r,top:y+h,floor:min(y-.45,floor(a,d)-.16)})
 };
 const leaves=snow?[0x727866,0x8f8d6a,0xb3a573,0xd9dcd0]:
   autumn?[0x833a24,0xae5323,0xd57e27,0xe8b73e]:
   fen?[0x3e532d,0x546934,0x6d852f,0xa59939]:
   [0x545c29,0x7a7b2b,0x989b36,0xb2aa42];
 const kit={b,r,x,y,z,kind,zone,snow,autumn,fen,turn,world,base,start,box,solid,leaves};
 b.node.userData.den={x,z,turn,kind};
 if(kind==='croc'||Dens.label(kind)===Dens.label('deer'))hollow(kit);
 else if(kind==='raccoon'||kind==='badger'||kind==='fox')burrow(kit);
 else crag(kit);
 b.reset()
}

// Vary each clump's pitch in two stages, keeping the foot buried even
// on a step. Roots and flowers share the motion of the surrounding grove.
function tuft(k,u,v,h,dy=k.base(u,v),count=7,flower=false){
 const {b,y,world,leaves,r}=k;
 const [a,d]=world(u,v);
 for(let i=0;i<count;i++){
   const ang=i*2.397,rad=h*(.18+r()*.413),w=.024+h*.065*r();
   const dx=cos(ang)*rad,dz=sin(ang)*rad;
   const H=h*(.52+r()*.65),col=leaves[i%4];
   const x=a+dx*.231,z=d+dz*.231,f=y+dy;
   b.blade(x,f-.046,z,w,H*.723+.046,ang+1.33,dx*.292,dz*.292,col,.026,GRASS,.85);
   b.blade(x+dx*.292,f+H*.723,z+dz*.292,w*.85,H*.277,ang+1.33,dx*.708,dz*.708,
     tint(col,1.134),.049,GRASS,.08,.026)
 }
 if(flower){
   k.start(u,v,r()*tau,dy);
   k.box(0,-.028,0,.019,h+.073,.016,leaves[1],.02);
   k.box(0,h,0,.12,.028,.057,0xf4df91,.02);
   k.box(0,h+.002,0,.051,.032,.12,0xffebae,.02);
   k.box(0,h+.031,0,.04,.036,.048,0xe8a623,.02)
 }
}
function apron(k,size){
 const {box,start,leaves,snow,autumn,r}=k;
 for(let j=0;j<51;j++){
   const s=j%2?1:-1,x=s*(.345+r()*.981)*size,z=(.33-.95*r())*size;
   start(x,z,r()*tau);
   const h=(.023+r()**2*.113)*size;
   box(0,-.143,0,.043+h*1.54,h+.143,.039+h,tint(snow?0x9da6a8:0x806247,.7+.51*r()));
   if(snow&&j%2===1)box(.007,h,0,.034+h*1.28,.036,h+.036,0xeff1f0);
   if(!snow&&j%3===2){
     box(.012,h,.006,.072,.014,.139,autumn?leaves[j%4]:j%2?0xb5873f:0x997438);
     box(.037,h+.002,.013,.096,.013,.07,0xa36127)
   }
 }
}
function burrow(k){
 const {kind,start,box,base,solid,leaves,r,autumn}=k;
 const root=kind==='raccoon',fox=kind==='fox',w=root?1.134:fox?.91:1.089;
 const soil=root?0x59402d:fox?0x974d29:0x805435;
 const lip=base(0,-.54);
 start(0,-.54,0,lip);
 // Stagger the depths of the inner cheeks. The opening reads as a
 // tunnel from the near shoulder too, with a dark, sheltered floor.
 box(0,-.594,-.75,w*1.56,1.183,1.19,tint(soil,.82));
 box(0,-.116,-.121,.764,.604,.21,0x1c1718);
 box(0,-.061,.017,.614,.453,.134,0x100f11);
 box(0,.363,.093,.753,.147,.215,0x38231c);
 box(0,-.082,.224,.623,.117,.485,0x39261d);
 box(0,-.071,.148,.413,.12,.242,0x21191a);
 solid(0,-1.012,.565,root?1.94:1.03);
 for(const s of [-1,1]){
   solid(s*.685*w,-.69,.363*w,.724);
   for(let i=0;i<4;i++){
     const u=(.367+i*.164)*s*w;
     const h=(.617+.196*sin(i*1.12)-.094*i)*w+r()*.072;
     const v=-.816+r()*.19;
     start(u,v,(r()-.5)*.27,lip);
     box(0,-.613,0,.295,h+.613,1.135+r()*.211,tint(soil,.69+r()*.19));
     box(s*.003,.096,.313,.239,h*.531,.626,tint(soil,1.11+.19*r()));
     for(let n=0;n<4;n++){
       const uk=.069*sin(i*13+n*3.73);
       box(uk,.107+(.066+n*.067)*w,.639,.069+.058*cos(i+n)**2,.041,.056,
           tint(soil,n%2?1.136:.773))
     }
     box(0,h-.104,-.058,.346,.173,1.014,leaves[i%2]);
     if(i<2)box(s*.008,h-.196,.479,.249,.219,.214,tint(soil,.781));
     tuft(k,u,v+.258,.216+.142*r(),lip+h+.063,6)
   }
   for(let j=0;j<8;j++){
     const u=(.519+.684*r())*w*s,v=-.47+(.53-r())*1.36;
     const h=(.476-.173*abs(u))*(.73+r());
     start(u,v,r()*1.22);
     box(0,-.32,0,.259+r()*.148,h+.32,.359,tint(soil,.83+r()*.339));
     if(j%2===0)tuft(k,u,v,h*.87,base(u,v)+h,7,j===2)
   }
 }
 start(0,-.782,0,lip);
 box(0,.476,-.015,.755,.273,1.175,tint(soil,1.057));
 box(.023,.674,-.013,1.056,.173,1.034,leaves[0]);
 for(let j=0;j<21;j++){
   const u=(r()-.5)*1.25,v=-.875+r()*.858;
   start(u,v,r()*.167,lip);
   const h=.073+r()*.135;
   box(0,.732,0,.237,.068+h,.221,leaves[j%3]);
   if(j%4===0)tuft(k,u,v,.248,lip+.784+h,6)
 }
 if(root)oldWillow(k,lip);
 else{
   // Wide, fan-shaped spoil in front of the badger's bigger excavation.
   for(let i=0;i<50;i++){
     const f=r(),u=(r()-.47)*(.49+f*(fox?.727:1.107)),v=f*(fox?.43:.87)-.102;
     start(u,v,r()*.662);
     const h=.014+.067*r()**2;
     box(0,-.158,0,.091+.114*r(),h+.158,.112+.111*r(),tint(soil,.871+r()*.458))
   }
   for(let i=0;i<17;i++){
     const u=(r()-.5)*1.77,v=-.915-.361*r();
     if(fox&&i%2===0||!fox&&i%4===0)tuft(k,u,v,.344+.281*r(),lip+.778,9,autumn||i%3===2)
   }
   if(!fox){
     start(-.708,-.094,-.27,lip);
     box(0,-.101,0,.321,.219,.159,0x3a271d);
     box(0,.071,-.048,.307,.081,.129,0x35251e)
   }
 }
 apron(k,w);
 for(let j=0;j<13;j++){
   const u=(j%2?1:-1)*(.771+.578*r()),v=.14+r()*.467;
   tuft(k,u,v,.218+.344*r(),base(u,v),8,j%4===0)
 }
}

function oldWillow(k,lip){
 const {box,start,r,leaves,base}=k;
 const dark=0x392623,bark=0x65422a;
 // An old broken pollard. Fresh shoots and shelf fungi grow only on
 // the damp side. Each root drops from the trunk to its own soil step.
 start(.082,-.919,.085,lip);
 box(0,.219,0,.741,1.765,.676,dark);
 box(.066,1.76,0,.561,.49,.556,bark);
 box(.08,2.241,0,.483,.027,.437,0x9a6436);
 box(.08,2.265,0,.313,.025,.323,0x443022);
 for(let i=0;i<13;i++){
   const a=i*tau/13,h=1.653+r()*.678,u=.081+.359*cos(a),v=-.903+.329*sin(a);
   start(u,v,-a,lip);
   box(0,.341,0,.226,h-.34,.249,tint(bark,.701+.391*r()));
   for(let j=0;j<4;j++)box(.112,.54+(h-.686)*r(),(r()-.5)*.111,.039,.217,.052,j%3?0x754e30:0x432923);
   box(-.005,h-.055,0,.154,.072,.172,i%3?0xb1804b:0x8b592d)
 }
 for(const d of [-1,1]){
   for(let a=0;a<4;a++){
     const x0=.321*d+.054,x1=(a===0?.824:1.113+r()*.236)*d,v1=a===0?.468:.338-.53*a;
     const dy=base(x1,v1);
     for(let i=0;i<11;i++){
       const f=i/10,w=(.293-.172*f)*(a===0?1.076:.879);
       const u=x0+(x1-x0)*f+.12*sin(f*3.14)*d,v=-.829+(v1+.829)*f;
       const h=(lip+1.196)*(1-f)**1.38+dy*f-.072;
       start(u,v,-.347*d,h);
       box(0,-.128,0,w,.192+w*.637,w+.098,i%4?bark:0x57331e);
       box(.044*d,.041+w*.564,.03,w*.682,.067,w*.981,i<3?0x7d512b:i%2?leaves[0]:0x886432)
     }
   }
   const lift=d<0?.38:-.365;
   start(d*.342,-.795,d*.413,lip);
   for(let j=0;j<(d<0?9:7);j++){
     box(d*j*.127,1.298+j*.101+lift,0,.263-j*.016,.25,.241-j*.014,j%3?bark:dark);
     if(j>4)box(d*j*.112,1.223+j*.114+lift,-.134,.124,.278,.213,bark)
   }
   for(let j=0;j<(d<0?33:24);j++){
     const u=d*((d<0?.828:.729)+r()*.887),v=-.373-.851*r();
     start(u,v,r()*.323,lip);
     const h=1.903+lift+.36*(abs(u)-.834)+r()*.457;
     box(0,h,0,.352+r()*.161,.237+r()*.201,.352,leaves[j%3],.023);
     if(j%3===1){
       const len=3+j%7;
       for(let i=0;i<len;i++)box(.035*sin(i*.876),h-.088*(i+1),.048,.078,.129,.089,leaves[(i+1)%4],.025+i*.008)
     }
   }
 }
 for(let i=0;i<5;i++){
   start(-.166+.092*(i%2),-.477,.12*i,lip);
   const h=1.125+.114*i;
   box(0,h,0,.239,.054,.215,0xf7d396);
   box(-.017,h+.047,-.013,.215,.047,.195,0xbf632c);
   box(0,h+.083,-.053,.174,.03,.112,0x914323)
 }
}
function hollow(k){
 const {b,kind,start,box,base,world,r,y,leaves,turn}=k;
 const nest=kind==='croc',scale=kind==='moose'?1.282:kind==='ibex'?.862:1;
 const straw=nest?[0x5a3e25,0x71552c,0x967340,0xb99547,0xe4b653]:
   [0x73612f,0x857339,0xb3993c,0xb19948,0xd0aa5b];
 // A bowl of waterlogged stems. Overlapping courses get narrower on
 // the way up. Three eggs are nestled in the bowl, never in open soil.
 for(let i=0;i<(nest?129:85);i++){
   const a=i*2.3991,d=(nest?.529+r()*.61:.71+r()*.509)*scale;
   if(!nest){
     const u=d*cos(a),v=d*.738*sin(a),[u0,v0]=world(u,v);
     const dy=base(u,v),dx=cos(turn+1.12)*.376,dz=-sin(turn+1.12)*.376;
     for(let l=0;l<5;l++){
       const span=.491+r()*.584;
       b.blade(u0+.061*sin(l),y+dy-.023,v0+.073*cos(l),.068,.071+r()*.121,turn+1.59,
         span*dx+.035*cos(l),span*dz+.042*sin(l),straw[(i+l)%5],.021)
     }
     continue
   }
   const h=.056+.271*max(0,1-abs(d-.728)*2.34);
   start(d*cos(a),.775*d*sin(a),-a+r()*.43-.215);
   const w=.112+.123*r();
   box(0,-.173,0,w,h+.164,.378,straw[i%3]);
   box(.043,h-.04,.011,w*.73,.058,.38+r()*.33,straw[2+i%3]);
   box(0,h+.016,.013,.038,.032,.396+r()*.114,straw[(i+1)%5])
 }
 for(let j=0;j<81;j++){
   const u=(r()-.5)*1.29*scale,v=(r()-.5)*.971*scale;
   start(u,v,nest?r()*3.141:.871+.651*r());
   const h=.005+.018*r()+(nest?.111:0);
   box(0,-.114,0,.093,.114+h,.44,straw[j%4]);
   box(.033,h,0,.041,.018,.351,straw[2+j%3])
 }
 if(nest)for(const [u,v,dy] of [[-.176,.062,.018],[.153,.106,.025],[.003,-.154,0]]){
   start(u,v,r()*1.171);
   box(0,.124+dy,0,.186,.121,.157,0xb5945c);
   box(0,.163+dy,0,.204,.115,.196,0xd9c78f);
   box(0,.247+dy,0,.171,.076,.154,0xf1dfa0);
   box(0,.311+dy,0,.117,.052,.114,0xffefc1);
   box(.021,.357+dy,0,.056,.013,.078,0xfff3ca);
   box(-.047,.212+dy,.096,.021,.028,.011,0xae8445)
 }
 for(let i=0;i<31;i++){
   const a=i*2.399,d=(1.045+r()*.48)*scale,u=d*cos(a),v=d*sin(a)*.762;
   const h=(.253+r()*.329)*(v>0?.61:1.16);
   tuft(k,u,v,h,base(u,v),7,i%7===3);
   if(nest&&v<.117&&i%3!==1){
     const H=.699+r()*.462;
     const [px,pz]=world(u,v);
     start(u,v,a);
     box(0,-.112,0,.026,H+.184,.031,leaves[1],.055);
     box(0,H,0,.072,.249,.077,0x713924,.055);
     box(-.005,H+.221,0,.062,.072,.066,0x955027,.055);
     box(0,H+.285,0,.021,.093,.022,0xd3b76a,.055);
     for(let j=0;j<3;j++){
       const t=turn+a+j*2.399,dx=.279*cos(t),dz=.278*sin(t);
       b.blade(px,y+base(u,v),pz,.078,H*.816,t+1.54,dx,dz,leaves[j+1],.088)
     }
   }
 }
}

function crag(k){
 const {kind,fen,zone,start,base,box,leaves,r,snow,solid}=k;
 const ice=snow||zone===5,lynx=kind==='lynx',bear=kind==='bear';
 const m=lynx?.565:kind==='wolf'?.791:bear?1.097:1;
 const dye=ice?[0x394052,0x565967,0x717581,0x9da8ae,0xe3eeef]:
   fen?[0x39342c,0x4a4637,0x686048,0x89795b,0x979441]:
   [0x3e312b,0x5a4336,0x79614f,0x96816d,0xb4a07b];
 const lip=base(0,-.913*m);
 const at=(u,v,a=0)=>start(u*m,v*m,a,lip);
 const rock=(a,h,d,w,t,l,col)=>box(a*m,h*m,d*m,w*m,t*m,l*m,col);
 const cap=(u,h,v,w,d)=>{
   at(u,v);
   rock(0,h-.081,0,w,.143,d,ice?0xc6d3dc:leaves[0]);
   for(let j=0;j<12;j++){
     const a=w*(r()-.5)*.913,f=d*(r()-.5)*.943;
     rock(a,h+.013,f,.149+r()*.246,.064+r()*.138,.186+.197*r(),
       ice?j%2?0xe9f2f5:0xf4f6f6:leaves[j%3]);
     if(j%6===1&&!ice)tuft(k,(u+a)*m,(v+f)*m,.137+r()*.167,lip+m*(h+.122),6)
   }
   if(ice)for(let i=0;i<5;i++){
     const drop=.058+r()*.151;
     rock(w*(r()-.5)*.921,h-drop,.5*d,.092+.102*r(),drop+.047,.083,0xd5e7ee)
   }
 };
 at(0,-1.771);
 rock(0,-.765,0,3.137,2.479,1.58,dye[0]);
 rock(.081,-.61,.771,1.797,2.144,.498,0x221f24);
 rock(0,-.44,.967,1.379,1.514,.196,0x151419);
 rock(0,-.19,1.284,1.266,.221,.775,0x3c3027);
 for(const s of [-1,1]){
   solid(s*.64*m,-1.543*m,.743*m,lip+1.92*m);
   solid(s*1.063*m,-.771*m,.505*m,lip+1.637*m);
   solid(s*1.651*m,-1.162*m,.513*m,lip+1.116*m);
   for(let j=0;j<3;j++){
     const u=(1.031+.427*j)*s,v=-1.196+r()*.23+.19*(j===0);
     const w=1.03-.111*j,d=1.721-.264*j;
     let h=-.571;
     for(let l=0;l<4-j;l++){
       const t=.497+.167*r(),dx=(r()-.5)*.121;
       at(u+dx,v,(r()-.5)*.299);
       rock(0,h,0,w,t,d,tint(dye[1+l%2],.856+r()*.241));
       rock(-.022,h+.049,.462*d,w*.874,t*.67,.249,dye[2+(l===2)]);
       rock(.068,h+t-.127,.554*d,w*.76,.094,.113,dye[3]);
       if(!j)rock(-s*.481,h+.041,-.063,.151,t,.733,dye[0]);
       h+=t-.036
     }
     cap(u,h,v,w,d)
   }
   for(let i=0;i<6;i++){
     const u=(.817+r()*.834)*s,v=.184+r()*.267;
     if(!ice)tuft(k,u*m,v*m,.441+r()*.224,base(u*m,v*m),9,i===4)
   }
 }
 at(-.072,-1.063,-.058);
 rock(0,1.208,0,1.763,.557,1.668,dye[1]);
 rock(.022,1.517,.285,1.948,.434,1.267,dye[2]);
 rock(.111,1.744,.38,1.451,.319,1.289,dye[3]);
 rock(-.334,1.863,-.455,1.877,.536,1.008,dye[2]);
 cap(.11,2.059,-.673,1.47,1.264);
 cap(-.304,2.388,-1.524,1.738,.911);
 if(fen||kind==='tiger')for(let j=0;j<12;j++){
   const u=(j%2?1:-1)*(.514+r()*.942),v=abs(u)<.93?-.005:.097;
   const h=abs(u)<.93?2.116:1.689;
   const l=3+Math.floor(r()*9);
   at(u,v);
   for(let i=0;i<l;i++){
     const a=sin(.736*i+j)*.075;
     box(a*m,m*(h-.102*i),0,.052*m,.158*m,.064*m,leaves[0],.007*i);
     box((a+.069*(i%2?1:-1))*m,m*(h-.102*i),.035*m,.14*m,.103*m,.065*m,leaves[(i+j)%3],.007*i)
   }
 }
 apron(k,1.397*m);
 for(let i=0;i<42;i++){
   const s=i%2?1:-1,u=(.634+r()*.986)*s,v=.146+r()*.184;
   const h=1.11*r()**2;
   at(u,v-.343);
   // Flaked seams and small scree break up the vertical rock face.
   if(i%4===3){
     const w=.199+.264*r();
     at(u,v);
     rock(0,-.46,0,w,.524+.161*r(),w*.926,dye[i%3+1])
   }else{
     const w=.078+.143*r();
     const face=abs(u)<1.312?.141:-.176;
     at(u,face);
     rock(0,h-.074,-.381,w,.14+.146*r(),.698,dye[i%3+1]);
     rock(.013,h+.043,-.068,.879*w,.067,.091,ice?0xc6dce8:i%4===1?leaves[0]:dye[3])
   }
 }
}
