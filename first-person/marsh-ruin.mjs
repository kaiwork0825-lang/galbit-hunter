import {foldedReed,unfoldTime} from './dry-reed.mjs';
import {pawStudy} from './first-paw.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,smooth,max,abs,height,bank} from './land.mjs';
import {WOOD,GRASS,tint} from './blocks.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {mug} from './keepsakes.mjs';

const planks=[0x74412a,0x80482f,0x643323,0xa55f38];
const bark=[0x623c28,0x4b2f22,0x835132,0x744831,0x5a3523];
const ground=(x,z)=>max(.019,height(x,z));

// Match the opening's stove ring, torn yellow cloth, log side table
// and two different cups. A rust line runs just under the tin rims.
function cups(ctx,root,x,z,r){
 const u=x+1.657,v=z-1.484,y=ground(u,v);
 const stump=ctx.brush(root,'양철잔이 남은 통나무',u,y,v);
 const {box,b}=stump;
 for(let i=0;i<4;i++){
   b.local(0,0,0,i*PI/8);
   box(0,-.47,0,.462,.889,.282,planks[i]);
   box(0,.405,0,.454,.034,.263,0xa56a39);
   box(0,.439,0,.418,.012,.251,0xba8849);
   box(0,.451,0,.255,.003,.141,0x9c6a3b)
 }
 for(let j=0;j<33;j++){
   const a=j*2.39;
   b.local(sin(a)*.227,.021+r()*.286,cos(a)*.227,a);
   box(0,0,0,.039+r()*.049,.081+r()*.081,.046,j%3?bark[j%5]:0x74713a);
   if(j%5===2)box(.021,.123,.011,.065,.027,.067,0x9c9551)
 }
 stump.finish();
 const left=mug(ctx,root,false),right=mug(ctx,root,true);
 left.position.set(u,y+.456,v-.136);left.rotation.y=1.66;
 right.position.set(u+.099,y+.552,v+.139);
 right.rotation.set(.061,-.057,1.55,'YXZ');
 for(const [j,cup] of [left,right].entries()){
   const patina=ctx.brush(cup,'빛바랜 가장자리');
   for(let i=0;i<18;i++){
     const a=r()*PI*2;
     patina.b.local(0,0,0,a);
     patina.box(0,.096+r()*.053,.096,.009+r()*.023,.004+r()*.019,.005,i%4?0x775238:0x9b7039)
   }
   if(j===0){
     patina.box(-.013,.097,.016,.111,.012,.09,0x514128);
     patina.box(.018,.108,.023,.067,.004,.078,0xe1aa41)
   }
   patina.finish()
 }
 const owner=group(root,'다시 잡은 양철잔');
 const hand=glove(ctx,owner,1);
 const plan={x:u+.053,z:v+.051,y:y+.602,yaw:1.32,h:.581,radius:1.193,fov:36.7,press:1.116,bias:.428};
 function frame(m){
   const t=m?.at===0?m.time:0;
   const reach=smooth(.362,.993,t)*(1-smooth(2.923,3.663,t));
   const lift=smooth(.88,1.721,t)*(1-smooth(2.294,3.04,t));
   const nudge=sin(t*3.3)*.006*lift;
   right.position.set(u+.099+.195*lift,y+.552+.147*lift+nudge,v+.139+.079*lift);
   right.rotation.set(.061+.22*lift,-.057+.31*lift,1.55-1.489*lift,'YXZ');
   owner.position.copy(right.position);
   owner.rotation.y=1.13+.17*lift;
   hand(.044+.068*lift,.009+.066*lift,.086-.022*lift,reach,-.366,.891);
   if(m?.at===0){
     if(t>.936&&!m.cupUp){m.cupUp=true;MarshAudio.play('tinLift',-.186)}
     if(t>2.984&&!m.cupDown){m.cupDown=true;MarshAudio.play('tinSet',-.242)}
   }
 }
 return {frame,plan}
}

// The packet is wedged in a split on the inland face, high enough to
// survive the seasonal flood. Two curled plates shelter the binding.
function hollow(ctx,root,x,y,z,r,post){
 const {b,box,finish}=ctx.brush(root,'벗겨진 껍질 틈',x,y,z);
 post(.68,-.57,.36,.29,1.95);
 for(let k=0;k<3;k++){
   b.local(0,0,0,k*PI/9);
   box(0,-.441,-.071,.627,2.129,.467,bark[k]);
   box(0,1.65,-.083,.61,.143,.444,0xae7645);
   box(0,1.789,-.083,.339,.019,.248,0x774326)
 }
 for(let i=0;i<38;i++){
   const a=.503+i*(PI*2-1.006)/37;
   b.local(.344*sin(a),0,.339*cos(a)-.033,a);
   const w=.064+r()*.043,k=1.713+.136*r()+.193*sin(4*a)+.057*cos(a);
   box(0,-.48,0,w,k+.47,.113,bark[i%5]);
   box(0,k-.015,0,w,.012,.101,0xae7441);
   for(let j=0;j<5;j++){
     const v=k*(j+r()*.74)*.176;
     box(.015,v,.061,w*(.21+.277*r()),.104+r()*.246,.02,tint(bark[i%5],.78+.447*r()))
   }
   if(i%4===1){
     for(let j=0;j<8;j++){
       box(0,-.271,j*.086,.203-.015*j,.693-.048*j,.11,bark[(j+i)%5]);
       if(j%3===0)box(.028,.386-.048*j,j*.086,.079,.057,.082,j%2?0x5b672c:0x848344)
     }
   }
   if(i%3===0){
     for(let j=0;j<3;j++){
       box(.021*j,.172+.034*j,.086,.137,.042,.099,0x74482c);
       box(.027*j,.203+.034*j,.101,.139,.013,.082,0xe4ae66)
     }
   }
 }
 b.reset();
 box(-.002,.538,.212,.353,.519,.093,0x331e1a);
 for(const side of [-1,1]){
   for(let i=0;i<13;i++){
     const slot=i>=5&&i<10;
     const u=side*(slot?.216:.094)+.012*sin(i*3.77);
     const d=.315+.032*cos(i*.523)+.031*sin(i*1.19);
     box(u,-.004+.124*i,d,slot?.099:.21,.139,.067,bark[(i+(side===1?3:0))%5]);
     box(u, .028+.124*i,d+.039,.021,.14,.019,0x986241)
   }
 }
 box(.015,.566,.308,.362,.083,.118,0x96572a);
 box(.014,.642,.316,.328,.012,.11,0xbd8049);
 // Two split tips sit just above the hollow. The feet in reed-birds
 // use these exact top faces, including the raised ground at the tree.
 box(.008,1.784,-.085,.165,.112,.164,0x704124);
 for(const side of [-1,1]){
   box(side*.105,1.852,-.094,.194,.065,.107,0x774529);
   box(side*.143,1.879,-.096,.108,.229,.086,0x935f32);
   box(side*.143,2.102,-.096,.099,.015,.091,0xc7914f)
 }
 finish()
}
function parcel(ctx,root,x,y,z){
 const packet=group(root,'기름종이에 싼 수첩');
 const spine=ctx.brush(packet,'도윤의 수첩 등');
 spine.box(0,-.152,-.027,.246,.305,.026,0x643523);
 spine.box(-.12,-.152,-.008,.021,.306,.061,0x3d2722);
 spine.box(.003,-.146,-.004,.226,.291,.031,0xc09254);
 for(let i=0;i<3;i++)spine.box(.005,-.142,.006*i,.229,.286,.008,i===2?0xf3d89f:0xad8151);
 spine.box(.071,-.178,.002,.017,.042,.006,0x962e22);
 pawStudy(spine.box,.022,.013,.0169,.0078);
 for(let i=0;i<3;i++)spine.box(.008,-.104-.009*i,.017,.137-i*.037,.003,.0015,0xab7942);
 spine.finish();
 const cover=ctx.brush(packet,'첫 장을 펼치다',-.128,0,.028);
 cover.box(.123,-.156,0,.246,.312,.015,0x663220);
 cover.box(.124,-.143,.009,.217,.283,.004,0x8a4d28);
 cover.box(.123,-.142,-.012,.22,.289,.007,0xe5c78a);
 for(let j=0;j<7;j++)cover.box(.126,.043-j*.014,-.018,.099+.071*abs(sin(j*3.84)),.003,.002,0xad7745);
 for(const side of [-1,1]){
   cover.box(.232,side*.136-.009,.01,.022,.021,.009,0xd89c52);
   cover.box(.23,side*.136-.009,.017,.008,.007,.002,0x633827)
 }
 const leaf=cover.finish();
 const flaps=[-1,1].map(side=>{
   const fold=ctx.brush(packet,side===1?'기름종이 바깥 접힘':'기름종이 안쪽 접힘',side*.133,0,.043);
   const box=fold.box,c=side===1?0xbc8849:0xce9650;
   box(-side*.084,-.165,side*.008,.172,.331,.009,c);
   box(-side*.156,-.167,.007+side*.008,.026,.337,.006,tint(c,1.126));
   for(let j=0;j<7;j++){
     box(-side*.011*(1+j),.15-.009*j,.011+side*.008,.024*(j+1),.01,.004,0xe7b565);
     box(-side*.011*(1+j),-.167+.009*j,.01+side*.008,.024*(j+1),.01,.004,0x97602f)
   }
   box(-side*.086,.005,.015+side*.009,.171,.014,.01,0x833324);
   box(-side*.086,.015,.017+side*.009,.17,.004,.011,0xf08536);
   if(side===1){
     box(-.133,-.013,.035,.048,.049,.02,0x912818);
     box(-.132,-.011,.044,.032,.044,.009,0xc1471c);
     box(-.133,.006,.049,.019,.007,.005,0xe7a843)
   }
   return fold.finish()
 });
 const reed=foldedReed(ctx,root,packet,leaf,x,y,z);
 const draw=glove(ctx,packet,1),grasp=glove(ctx,packet,-1);
 const plan={x,y:y+.862,z:z+.479,yaw:.115,h:.171,radius:1.143,fov:36.2,bias:.407,press:.841};
 function frame(m,found){
   packet.visible=!found;
   if(found){reed(m,true);return}
   const t=m?.at===1?unfoldTime(m):0;
   const reach=smooth(.094,.632,t),pull=smooth(.563,1.467,t),lift=smooth(1.085,1.814,t);
   const unseal=smooth(1.695,2.318,t),unwrap=smooth(2.014,2.779,t),open=smooth(2.918,3.83,t);
   const pulse=Math.sin(2.047*t)*.0037*pull;
   packet.position.set(x+.087*pull+.061*open,y+.819+.044*pull+.036*lift+pulse,z+.316+.322*pull);
   packet.rotation.set(-.137*lift,.087*lift+.026*pulse,.021-.138*pull+.127*lift+.014*sin(t*1.91)*lift,'YXZ');
   flaps[1].rotation.y=2.91*unseal;flaps[0].rotation.y=-2.867*unwrap;
   for(const [j,f] of flaps.entries()){
     const amt=j?unseal:unwrap;
     f.position.y=-.192*amt*amt;
     f.position.z=.043-.093*amt*amt;
     f.rotation.z=(j?-1:1)*.361*amt;
     f.scale.y=1-.43*amt
   }
   leaf.rotation.y=-2.943*open;
   draw(.121-.026*reach+.019*lift,-.088-.034*lift,.072-.042*lift,reach,-.24,.791);
   const touch=smooth(2.31,2.947,t),turn=leaf.rotation.y;
   reed(m,false,grasp,lift,touch,turn,open);
   if(m?.at===1){
     if(t>.523&&!m.took){m.took=true;MarshAudio.play('oilWipe',-.243)}
     if(t>1.734&&!m.peeled){m.peeled=true;MarshAudio.play('mapFold',.054)}
     if(t>2.989&&!m.spread){m.spread=true;MarshAudio.play('page',-.423)}
   }
 }
 return {frame,plan}
}

function scattered(ctx,root,x,z,r){
 // Split logs against the tent and a few sprigs in the cold ashes.
 const {b,box,finish}=ctx.brush(root,'젖은 장작과 물가의 새싹');
 for(let j=0;j<5;j++){
   const u=x-2.817+j*.229,v=z+.339+(j===1?.207:-.056);
   b.local(u,ground(u,v)+.034,v,.31*sin(j+.449));
   box(0,-.069,0,.203,.193,.658,bark[j%5]);box(0,-.033,0,.251,.124,.634,planks[j%4]);
   box(0,-.046,.337,.164,.151,.026,0xb5763b);
   box(.002,.006,.353,.073,.058,.016,0x6c3826)
 }
 for(let i=0;i<43;i++){
   const a=2.399*i,d=.842+r()*.426;
   const u=x+2+sin(a)*d,v=z-.32+cos(a)*d;
   if(bank(u,v)<.11||abs(u-x-1.65)<.319&&abs(v-z+1.48)<.264)continue;
   b.local(u,ground(u,v),v,a);
   for(let j=0;j<3;j++){
     const l=.073+r()*.154;
     box(.041*j,-.029,0,.031,l,.037,j%2?0x838544:0x657137,GRASS,.042);
     box(.041*j,l-.046,.018,.055,.025,.091,i%4?0x9fab4f:0xecd46b,GRASS,.045)
   }
 }
 const floor=ground(x-1.39,z-1.82);
 for(const side of [-1,1])for(let j=0;j<12;j++){
   if((side+j+5)%4===1)continue;
   const u=x-1.39+(j+.5)*side*.11;
   const len=.043+.083*r(),panels=2+Math.floor(r()*5);
   const h=floor+(15-j)*.112+.06;
   b.local(u,h,z-.277);
   for(let i=0;i<panels;i++){
     const cloth=j<7?0xce862e:0xa86727;
     box(0,-len*(i+1),.037*i,.118,.029+len,.069,cloth,WOOD,.009+.036*i);
     if(i===1&&side===1&&j<6){
       for(const stitch of [.37,.74])box(0,-len*(i+stitch),.037*i+.036,.084,.019,.008,0x973928,WOOD,.009+.036*i)
     }
   }
 }
 finish()
}
export function abandoned(b,x,z,r,post){
 const ctx=fieldBrush(b.material),root=b.node;
 const ux=x+.68,vz=z-.57,y=ground(ux,vz);
 hollow(ctx,root,ux,y,vz,r,post);scattered(ctx,root,x,z,r);
 const tin=cups(ctx,root,x,z,r),book=parcel(ctx,root,ux,y,vz);
 root.userData.inspect=[tin.plan,book.plan];
 root.userData.perches=[
  {x:x-1.39,y:max(.018,height(x-1.39,z-1.82))+17*.112+.17,z:z-.36},
  {x:ux-.143,y:y+2.117,z:vz-.096},
  {x:ux+.143,y:y+2.117,z:vz-.096}
 ];
 return s=>{
   const t=s.tale,m=t.modal?.node?.id==='pages'?t.modal:null;
   tin.frame(m);book.frame(m,t.q.read.includes('pages'))
 }
}
