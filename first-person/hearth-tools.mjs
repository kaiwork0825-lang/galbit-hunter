import {glove} from './wool-glove.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {PI,cos,sin,smooth} from './land.mjs';
import {TIN} from './hearth-light.mjs';

const gold=0xe1b264,shadow=0x251c21,stock=0x864324,bright=0xb16531;
const silver=0xb5bebc,steel=0x444653,dark=0x282432,clay=0x5f3021;
function bird(box,x,y,z,step,c){
 for(const side of [-1,1])for(let i=0;i<4;i++){
   const rise=[0,1,2,2][i];
   box(x+side*i*step,y+rise*step,z,step*1.09,step*1.19,step*.38,c)
 }
 box(x,y-step*.52,z,step*1.66,step,step*.51,c)
}

// Two pale birds cut into the black walnut are the same motif carried by
// the hunter in the story. The contact path follows the receiver, not a
// floating screen overlay, so the wiping hand moves with the weapon.
export function huntingPiece(ctx){
 const {brush,stage}=ctx;
 const mount=brush(stage,'엽총 받침목',-.112,1.694,-1.987);
 mount.box(0,-.092,0,1.467,.171,.122,clay);
 mount.box(0,.036,0,1.455,.037,.126,bright);
 for(const s of [-1,1]){
   mount.box(.374*s,-.107,.11,.065,.058,.266,bright);
   mount.box(.374*s,-.126,.221,.047,.111,.04,stock);
   mount.box(.374*s,-.068,.241,.024,.024,.021,gold,TIN)
 }
 mount.finish();
 const {node,box,finish}=brush(stage,'도윤의 엽총');
 box(.154,.008,0,.951,.039,.048,dark,TIN);
 box(.338,.031,.016,.571,.011,.028,silver,TIN);
 box(.604,.047,0,.021,.038,.028,shadow,TIN);
 box(.621,.003,0,.029,.053,.054,steel,TIN);
 box(-.534,-.122,0,.188,.147,.073,stock);
 box(-.636,-.139,0,.039,.186,.081,dark);
 box(-.576,-.083,.002,.121,.094,.077,clay);
 box(-.43,-.067,0,.316,.108,.077,stock);
 box(-.351,-.038,.001,.298,.069,.071,bright);
 box(-.416,.014,0,.334,.033,.084,bright);
 box(-.293,-.092,.003,.053,.074,.051,stock);
 for(const [x,y] of [[-.518,-.051],[-.405,-.021]])bird(box,x,y,.0393,.014,0xffde99);
 box(-.089,-.038,0,.273,.104,.091,0x645d52,TIN);
 box(-.09,.041,.043,.262,.023,.028,0x979a91,TIN);
 box(-.143,-.009,.048,.031,.034,.014,gold,TIN);
 box(-.099,-.043,.007,.249,.011,.104,gold,TIN);
 for(const u of [-.221,-.104])box(u,-.103,0,.016,.066,.03,dark);
 box(-.159,-.114,0,.138,.016,.031,dark);
 box(-.161,-.091,0,.019,.051,.018,steel,TIN);
 box(-.176,-.093,0,.034,.016,.018,steel,TIN);
 box(.19,-.041,0,.295,.056,.063,stock);
 box(.184,-.018,.011,.281,.021,.074,bright);
 for(const x of [.055,.306]){
   box(x,-.043,.019,.024,.052,.057,clay);
   box(x,-.043,.048,.025,.024,.013,gold,TIN)
 }
 box(-.001,.112,0,.401,.058,.079,steel,TIN);
 box(-.066,.151,.024,.241,.014,.038,silver,TIN);
 for(const s of [-1,1]){
   box(.125*s,.066,0,.035,.103,.077,shadow,TIN);
   box(.209*s,.085,0,.092,.104,.106,dark,TIN);
   box(.192*s,.084,0,.017,.107,.108,gold,TIN);
   box(.252*s,.097,0,.018,.077,.112,steel,TIN)
 }
 finish();
 const steady=glove(ctx,node,-1);
 const oil=brush(node,'손질 전의 녹');
 const rust=[[-.061,.026],[-.095,.008],[-.125,.017],[.14,.023],[.163,.022],[.31,.034]];
 for(const [x,y] of rust)oil.box(x,y,x<0?.061:.032,.032,.014,.008,0x945033);
 const specks=oil.finish();
 const cloth=brush(node,'기름 묻힌 천과 장갑');
 cloth.box(0,-.086,.079,.214,.146,.069,0x996b4f);
 cloth.box(-.014,-.074,.113,.228,.103,.04,0xbbb8a6);
 cloth.box(-.029,-.026,.127,.212,.047,.039,0xf2e5bf);
 cloth.box(-.057,-.067,.14,.029,.108,.03,0x83948b);
 cloth.box(.037,-.077,.125,.027,.109,.039,0x73908c);
 cloth.box(.106,-.061,.147,.149,.133,.082,0x653d29);
 for(let j=0;j<4;j++){
   const x=.011+j*.034;
   cloth.box(x,-.025+j*.008,.103,.032,.082-j*.003,.089,0x905538);
   cloth.box(x,.024+j*.003,.098,.032,.033,.071,0xb17546);
   cloth.box(x,-.018+j*.005,.183,.032,.036,.024,0x794028)
 }
 cloth.box(-.003,-.063,.185,.103,.044,.052,0xb47244);
 cloth.box(-.044,-.06,.166,.039,.044,.044,0xdb9352);
 cloth.box(.185,-.091,.149,.092,.149,.124,0x502f26);
 cloth.box(.213,-.1,.149,.038,.169,.145,0x89664b);
 for(let i=0;i<23;i++){
   const x=.23+i*.051,z=.156+.041*i,y=-.122-.021*i;
   cloth.box(x,y,z,.091,.161+.005*i,.156,i<2?0xe9942d:i%3?0xbc5a1f:0xcb6623);
   cloth.box(x-.032,y+.097,z+.034,.031,.047,.087,0xd77825)
 }
 const hand=cloth.finish();
 const twinkle=brush(node,'기름빛');
 twinkle.box(0,-.031,.075,.009,.081,.009,0xffffd9,4);
 twinkle.box(0,.002,.076,.081,.009,.009,0xffffee,4);
 const glint=twinkle.finish();
 return (k,u,t,p,m)=>{
   node.position.set(-.113-.127*k,1.708-.057*k,-1.808+.932*k);
   node.rotation.set(-.158*k,.014*k*sin(t*2),.023*k*sin(2.34*t));
   const room=m.roomView;
   const elapsed=m.time-room?.carveAt;
   const feel=room?.carveAt===undefined?0:
      smooth(.14,.922,elapsed)*smooth(.426,0,m.time-room.lowerAt);
   let x=-.52,y=-.149;
   if(feel){
     // Pass the thumb over the second cut as Doyun asks for it.
     const rub=smooth(2.933,4.518,elapsed)*smooth(6.2,4.884,elapsed);
     const press=smooth(3.455,4.379,elapsed)*smooth(5.72,4.833,elapsed);
     x+=feel*(-.027+.113*rub);
     y+=feel*(-.009+.057*press)
   }
   steady(x,y,.034-.005*feel,smooth(.21,.79,k),-.22,1.16);
   const wiping=!!m.detail&&m.index===2&&u<2.53;
   const j=.5-.5*cos(u*PI*1.6);
   hand.visible=wiping;
   const approach=smooth(0,.255,u)*(1-smooth(2.31,2.531,u));
   hand.position.set(-.273+.584*j+.683*(1-approach),.018+.017*j,.025+.265*(1-approach));
   hand.rotation.z=-.296-.066*sin(u*5.);
   specks.visible=!m.visited.includes(2)&&u<1.978;
   glint.visible=u>2.511&&u<3.998&&feel<.11;
   glint.position.x=-.518+.972*smooth(2.483,4.023,u);
   glint.scale.setScalar(smooth(2.501,2.666,u)*(1-smooth(3.67,3.98,u)));
   p.copy(node.position)
 }
}

function letters(text,number){
 const a=document.createElement('canvas');
 a.width=147;a.height=201;
 const g=a.getContext('2d');
 g.imageSmoothingEnabled=false;
 g.fillStyle=number? '#efd8a6':'#e6c891';g.fillRect(0,0,147,201);
 g.strokeStyle='#ae7844';g.strokeRect(5.5,5.5,136,190);
 g.fillStyle='#a5663c';
 for(let i=0;i<8;i++)g.fillRect(14,39+18*i,119,1);
 const font='13px Galmuri,monospace';g.font=font;
 g.fillStyle='#82462a';g.fillText(number?'돌아오는 길':'숯가마에서',15,29);
 let line='',y=54;
 g.fillStyle='#563225';
 for(const word of text.split(' ')){
   if(g.measureText((line+' '+word).trim()).width>117){
     g.fillText(line,14,y);line='';y+=18
   }
   line+=(line?' ':'')+word
 }
 g.fillText(line,14,y);
 g.fillStyle='#9e4424';g.fillText(number?'도윤':'···',104,184);
 return a
}
export function oldNotebook({stage,brush,paper}){
 const root=group(stage,'도윤이 남긴 일지',2.172,.715,-.609);
 const size=.256,h=.353;
 const base=brush(root,'일지의 가죽 등');
 base.box(.13,-.189,0,.274,.378,.013,clay);
 base.box(0,-.19,0,.039,.379,.054,0x492825);
 base.box(.132,-.181,.012,.26,.363,.031,0xc0985f);
 for(const s of [-1,1])base.box(0,.146*s,.047,.033,.017,.014,gold,TIN);
 base.finish();
 paper(root,letters(SnowCabin.pages[4][1],1),'한 호흡 더',.133,0,.044,size,h);
 const cover=brush(root,'일지의 겉장',0,0,.048);
 cover.box(.131,-.19,0,.272,.38,.019,clay);
 cover.box(.132,-.172,.018,.229,.344,.006,0x9a5430);
 cover.box(.13,-.15,.023,.187,.301,.004,0x783a27);
 for(let i=0;i<3;i++)cover.box(.134,.062-.018*i,.028,.077+.027*i,.007,.006,gold,TIN);
 bird(cover.box,.134,-.064,.026,.015,gold);
 const page=paper(cover.node,letters(SnowCabin.pages[4][0],0),'멈춘 발자국',.132,0,-.012,size,h);
 page.rotation.y=PI;
 const leaf=cover.finish();
 return (k,u,t,p)=>{
   const turn=smooth(.166,1.423,u);
   root.position.set(2.131-.247*k,.706+.287*k,-.606+.192*k);
   root.rotation.set(-PI/2+.246*k,.063*(1-k),-.161*(1-k)+.016*sin(t*1.161)*k,'YXZ');
   leaf.rotation.y=-3.105*turn;
   p.copy(root.position);p.y+=.043;p.x+=.12*(1-turn)
 }
}
