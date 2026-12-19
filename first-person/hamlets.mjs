import {WOOD} from './blocks.mjs';
import {height,obstacle,cos,sin} from './land.mjs';

// The left-hand resident works in front of these racks. Leave the path from the
// doorway to both neighbours open, including when the jeep is parked outside.
export function workshop(b,x,z,zone){
 const oak=0x995b33,bark=0x572f21,ash=0xd9a35e,iron=0x443437,red=0xb83b21,
   linen=0xf7d999,green=0x546d38,snow=0xe2e8de,blue=0x407587;
 const u=x-5.66,v=z-1.18,y=height(u,v);
 b.local(u,y,v);
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 const rack=h=>{
   for(const s of [-1,1]){
     box(1.54*s,-.28,0,.16,h+.5,.16,bark);
     box(1.54*s,h+.1,0,.19,.085,.19,ash);
     box(1.54*s,h-.1,0,.18,.083,.22,linen);
   }
   box(0,h,0,3.56,.13,.14,oak)
 };
 const table=()=>{
   for(const s of [-1,1])for(const t of [-1,1])box(s*1.27,-.2,t*.347,.14,1.19,.14,bark);
   for(let j=-1;j<=1;j++)box(0,.92,j*.317,3,.11,.31,j?oak:ash);
   box(0,.83,.391,2.95,.12,.11,ash);
 };
 obstacle.push({x:u,z:v,w:1.54,h:.56,top:y+1.83,floor:y-.2});
 switch(zone){
 case 1: // Silver fish on twisted twine, a mending net and cork floats.
   rack(2.48);
   for(let i=0;i<10;i++)box(-1.44+i*.119,.44,0,.022,2.09,.023,0x92764d);
   for(let i=0;i<14;i++)box(-.91,.52+i*.147,.015,1.19,.024,.03,0xaa9869);
   for(let i=0;i<4;i++)box(-1.39+i*.31,2.23,.057,.13,.19,.12,i%2?red:linen);
   for(let j=0;j<5;j++){
     const a=-.086+j*.34,h=1.29+.28*sin(j*4);
     box(a,h+.59,0,.034,1.92-h,.034,linen);
     for(const s of [-1,1])box(a+.063*s,h+.583,0,.112,.142,.067,blue);
     box(a,h+.09,0,.211,.414,.148,0x8fa996);
     box(a-.081,h+.09,.04,.086,.375,.115,blue);
     box(a+.085,h+.079,.04,.057,.302,.106,linen);
     box(a,h+.396,0,.12,.23,.096,0x82a190);
     box(a,h,0,.126,.127,.113,0xb5bfa7);
     box(a+.03,h+.103,.087,.051,.049,.031,iron);
   }
   for(let i=0;i<5;i++)box(.66,.109*i,0,1.06,.098,.83,i%2?oak:ash);
   for(let i=0;i<9;i++)box(.28+(i%3)*.34,.543,Math.floor(i/3)*.225-.23,.31,.17,.19,blue);
   break;
 case 2: // Saw logs with bark, sapwood and growth rings. Axe in the splitting block.
   for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
     const a=-1.46+.56*(j+i*.5),h=-.11+i*.493,d=1.46+.17*cos(i*3+j);
     box(a,h,0,.554,.532,d,j%2?0x613724:bark);
     box(a,h+.099,0,.594,.325,d,oak);
     for(const s of [-1,1]){
       box(a,h+.047,s*d*.5,.433,.433,.036,ash);
       box(a,h+.123,s*(d*.5+.022),.28,.27,.033,0xaf6e39);
       box(a,h+.2,s*(d*.5+.041),.114,.124,.025,ash)
     }
   }
   box(1.2,-.26,0,.831,1.03,.78,bark);
   box(1.2,.765,0,.76,.038,.72,ash);
   box(1.2,.79,0,.49,.03,.48,oak);
   box(1.1,.81,0,.29,.312,.139,iron);
   box(.917,.803,0,.12,.331,.063,0xa9b8ae);
   for(let i=0;i<8;i++)box(1.15+i*.054,.97+.114*i,0,.134,.146,.091,i>5?red:ash);
   break;
 case 3: // Coiled climbing ropes and a trail sign.
   rack(2.21);
   for(let i=0;i<3;i++){
     const a=(i-1)*.894;
     box(a,1.778,0,.085,.536,.086,ash);
     for(let j=0;j<28;j++){
       const t=j*Math.PI/14;
       box(a+.314*cos(t),1.086+.69*sin(t),0,.113,.168,.249,[red,ash,blue][i])
     }
     box(a,1.57,0,.639,.143,.311,linen)
   }
   for(let j=0;j<2;j++){
     const h=2.786+j*.49,s=j?1:-1;
     box(1.54,2.12,0,.12,1.67,.12,bark);
     box(1.54,h,0,1.31,.394,.083,j?red:green);
     box(1.54,h+.148,.043,1.074,.084,.047,linen);
     for(let i=0;i<4;i++){
       box(1.54+s*(.64+.071*i),h+i*.043,0,.082,.395-i*.086,.084,j?red:green);
       box(1.54+s*(.32+.067*i),h+.032+i*.046,.049,.092,.313-i*.086,.04,linen)
     }
   }
   break;
 case 4: // Spotting scope and notebook station.
   table();
   for(const s of [-1,1])for(let i=0;i<8;i++){
     box(-.478+.042*s*i,1.683-i*.091,0,.085,.115,.137,iron);
   }
   for(let i=0;i<11;i++){
     const r=i<4?.158:i<8?.227:.304;
     box(.166-.16*i,1.67+i*.054,0,.17,r,r,i===0||i===4||i===8||i===10?ash:iron)
   }
   box(-1.529,2.253,0,.033,.223,.238,0x6fabb0);
   for(let j=0;j<4;j++){
     box(.73,1.031+.121*j,0,.677,.093,.483,linen);
     box(.73,1.127+.121*j,0,.747,.026,.51,j%2?blue:red)
   }
   box(1.272,1.02,0,.246,.46,.24,blue);
   box(1.272,1.464,0,.128,.178,.131,0x88afae);
   box(1.272,1.647,0,.113,.056,.113,oak);
   break;
 case 5: // Patrol skis, poles, rope-bound rescue sled.
   rack(1.89);
   box(0,2.01,0,3.61,.131,.25,snow);
   for(let i=0;i<4;i++){
     const a=-1.28+.311*i;
     box(a,-.12,.149,.233,2.638,.116,i<2?red:blue);
     for(let j=0;j<3;j++)box(a,2.51+.091*j,.167+j*.06,.212-.026*j,.095,.129,ash);
     for(const h of [.9,1.133])box(a,h,.237,.216,.088,.178,iron);
     for(const h of [.29,2.183,2.291])box(a,h,.209,.235,.071,.04,snow);
   }
   for(const s of [-1,1]){
     box(.652+s*.258,0,.057,.079,1.72,.078,iron);
     box(.652+s*.258,1.51,.057,.142,.259,.114,red);
     box(.652+s*.258,.297,.057,.242,.041,.222,iron);
     box(.87,.043,s*.308,1.76,.161,.114,oak)
   }
   for(let i=0;i<7;i++)box(.159+i*.226,.195,0,.213,.144,.787,ash);
   box(.949,.345,.224,1.1,.319,.621,red);
   box(.95,.371,.54,.102,.268,.04,snow);
   box(.95,.46,.54,.336,.088,.042,snow);
   break;
 case 6: // Honey stall with striped awning.
   rack(2.49);table();
   for(let j=-7;j<=7;j++){
     const c=j%2?0xd04922:0xe7a53c;
     box(j*.236,2.588,0,.241,.139,1.63,c);
     box(j*.236,2.272,.812,.237,.382,.076,c);
     box(j*.236,2.25,.818,.242,.069,.089,linen)
   }
   for(let i=0;i<6;i++){
     const a=-1.134+.447*i,h=i%2?.36:.49;
     box(a,1.035,0,.369,h,.34,0xbc5a14);
     box(a,1.077,0,.327,h-.11,.35,0xf89a22);
     box(a,1.09,.175,.22,.137,.027,linen);
     box(a,1.03+h,0,.239,.082,.225,oak);
     box(a,1.079+h,0,.361,.086,.326,linen)
   }
   break;
 case 7: // Herb store, flowers and roots hanging upside down over a mortar.
   rack(2.59);table();
   for(let i=0;i<6;i++){
     const a=-1.147+i*.46,h=2.13+.17*cos(i);
     box(a,h,0,.042,2.63-h,.052,ash);
     box(a,h-.027,0,.184,.083,.133,red);
     for(let j=0;j<5;j++){
       const d=(j-2)*.057,t=h-.37-.12*sin(j*i);
       box(a+d,t,0,.061,h-t,.138,j%2?green:0x8b973f);
       box(a+d,t-.132,0,.084,.148,.14,i%2?0xca512c:0xedb043)
     }
   }
   box(.381,1.026,0,.572,.14,.49,0x776457);
   box(.381,1.16,0,.694,.23,.553,0x9f8a71);
   box(.381,1.38,0,.521,.042,.433,green);
   box(.56,1.41,0,.125,.29,.146,ash);
 }
 // Fish, pine, peaks, crescent, rescue cross, honeycomb and medicinal leaf.
 const badge=[null,[0,13,30,13,0],[4,14,4,31,4],[4,10,17,21,31],
   [14,24,24,25,14],[4,4,31,4,4],[14,17,21,17,14],[7,13,26,12,16]][zone];
 // Each eave carries its own cloth colour. Wind is strongest at the fringe.
 b.local(x,height(x,z),z);
 for(const s of [-1,1]){
   const c=[0,blue,green,red,0x354568,red,0xa53a21,0x606136][zone];
   box(s*2.783,2.97,2.091,.744,.073,.087,bark);
   for(let j=0;j<9;j++){
     box(s*2.783,2.837-j*.14,2.091,.511,.147,.044,c,WOOD,.012*j);
     if(j===1||j===7)box(s*2.783,2.842-j*.14,2.091,.517,.055,.058,linen,WOOD,.012*j);
     if(j>=2&&j<=6)for(let i=0;i<5;i++){
       if(badge[j-2]&(1<<i))box(s*2.783+(i-2)*.083,2.801-j*.109,2.091,.087,.11,.066,zone===5?snow:linen,WOOD,.012*j)
     }
   }
 }
}
