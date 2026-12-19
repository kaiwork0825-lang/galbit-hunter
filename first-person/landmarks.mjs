import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';
import {height,obstacle,max,abs,sin,cos,tau} from './land.mjs';

const ink=0x392821,bark=0x6a3924,oak=0x9c5731,ash=0xd19b58,brass=0xdf8d31,
      sun=0xffdd76,ivory=0xf5ebc3,red=0xce421f,snow=0xeff2dd;
const bricks=b=>(x,y,z,w,h,d,c,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k,true);

// Exactly one field sketch in each reserve. These are the physical targets of
// Discoveries.near(), independent of whether their journal entries are complete.
export function landmarks(view,s,lantern,pennant){
 const places=Discoveries.list.slice(1).map(p=>{
   const x=p.x/8,z=p.y/8,y=max(.025,height(x,z));
   view.shadow(x+.11,z+.38,2.55,1.08,.48);
   const node=group(view.scene,p.name,x,y,z);
   return {p,node}
 });
 return t=>{
   for(const o of places){
     const {p,node}=o;
     node.visible=Districts.open(s,p.id)&&
       (s.hero.x-p.x)**2+(s.hero.y-p.y)**2<(114*8)**2;
     if(!node.visible)continue;
     if(!o.tick)o.tick=build(view,node,p,lantern,pennant);
     o.tick(t)
   }
 }
}
function build(view,node,p,lantern,pennant){
 const {x,y,z}=node.position,blocks=name=>new Blocks(name,view.material,p.name,0);
 const b=blocks(node),box=bricks(b),sides=[-1,1],motion=[];
 const solid=(dx,dz,w,h,top)=>obstacle.push({x:x+dx,z:z+dz,w,h,top:y+top,floor:y-.7});
 const post=(u,v,h,r=.24)=>{
   box(u,-.72,v,r,h+.72,r,bark);
   box(u,.07,v+r/2,r*.48,h-.12,.023,oak);
   box(u,h-.06,v,r+.05,.092,r+.05,ash)
 };
 const moving=(name,u,h,v,paint,animate)=>{
   const pivot=group(node,name,u,h,v),batch=blocks(pivot);
   paint(bricks(batch),batch);batch.flush();
   motion.push(t=>animate(pivot,t))
 };
 switch(p.id){
 case 1: {
   // A broad stave in the middle, narrower bow and stern, with two seats.
   for(let j=-10;j<=10;j++){
     const t=abs(j)/10,w=1.52-1.15*t*t,v=.24*j,h=.25*t*t;
     box(v,h-.29,0,.245,.37,w,ink);
     box(v,h+.076,0,.237,.066,w-.05,bark);
     for(const s of sides){
       for(let k=0;k<3;k++)box(v,h+.116*k,w*.491*s,.242,.114,.124,k===1?oak:bark);
       box(v,h+.345,w*.491*s,.242,.071,.154,ash);
       if(j%4===0)box(v,h+.247,(w*.49+.071)*s,.057,.041,.036,ink)
     }
   }
   for(const i of [-.91,.75])box(i,.297,0,.433,.09,1.343,oak);
   b.local(.12,.47,.052,.44);
   box(0,0,0,3.53,.085,.085,ash);
   box(1.582,-.027,0,.673,.102,.289,oak);
   box(1.56,.041,0,.741,.05,.072,ash);
   b.reset();
   post(-2.32,1,1.79);
   box(-2,1.59,1,.824,.107,.115,oak);
   lantern(b,-1.747,1.148,1);
   for(let j=0;j<13;j++)box(-2.32+.053*j,.972-.046*j,1-.057*j,.086,.081,.085,ivory);
   for(let j=0;j<3;j++)box(-2.32,.771+j*.09,1,.319,.065,.32,ash);
   solid(0,0,2.24,.66,.5);solid(-2.32,1,.145,.145,1.8);
   break
 }
 case 2: {
   for(const s of sides)for(const d of sides){
     post(s*1.521,d*1.137,5.62,.284);
     solid(s*1.521,d*1.137,.156,.156,5.62);
     for(let i=0;i<17;i++){
       box(s*(1.48-i*.185),.326+i*.148,d*(1.173+s*.089),.254,.217,.18,s===1?oak:bark)
     }
   }
   for(let j=-6;j<=6;j++)box(0,2.887,j*.309,4.88,.253,.301,j%2?oak:bark);
   for(const s of sides){
     box(0,5.267,1.13*s,3.5,.241,.241,oak);
     for(let j=-3;j<=3;j++)box(j*.649,3.07,s*1.79,.117,1.097,.126,bark);
     box(0,4.061,s*1.79,4.726,.162,.183,ash);
     box(2.222*s,4.061,0,.175,.165,3.73,oak);
     box(2.222*s,3.09,0,.126,1.031,.122,bark);
     box(-1.542+s*.492,-.4,2.026,.125,3.942,.134,bark);
   }
   for(let i=0;i<10;i++)box(-1.542,.16+i*.333,2.081,1.016,.095,.116,ash);
   solid(-1.542,2.026,.53,.07,3.47);
   for(let j=0;j<13;j++){
     const w=5.64-j*.348,h=5.38+j*.119;
     box(0,h,0,w,.143,w*.72,j%3?0x486045:0x6a8055)
   }
   post(.75,0,7.697,.123);
   pennant(b,.82,7.659,0,16,red,sun);
   lantern(b,.946,4.859,1.128);
   break
 }
 case 3: {
   for(const s of sides)post(1.21*s,-.78,2.83,.429);
   box(0,2.202,-.677,3.546,.346,.473,oak);
   box(0,2.256,0,.346,.355,2.2,bark);
   solid(0,-.17,2.14,.874,4.84);
   moving('물레바퀴',0,2.441,0,tile=>{
     for(let j=0;j<12;j++){
       const a=tau*j/12,x=2.16*cos(a),y=2.16*sin(a);
       for(let k=1;k<10;k++)tile(x*k/10,y*k/10-.089,0,.228,.227,.158,oak);
       for(let i=0;i<6;i++){
         const t=a+tau*i/72;
         for(const s of sides)tile(2.116*cos(t),2.116*sin(t)-.107,.406*s,.242,.243,.198,i%3?oak:bark)
       }
       tile(x,y-.162,0,.348,.336,1.183,bark);
       for(const s of sides)tile(x,y-.118,s*.607,.279,.247,.083,ash)
     }
     tile(0,-.457,0,.914,.914,1.168,bark);
     for(const s of sides){
       tile(0,-.313,.633*s,.626,.626,.259,brass);
       tile(0,-.121,.769*s,.242,.242,.093,ink)
     }
   },(m,t)=>m.rotation.z=-t*.63);
   break
 }
 case 4: {
   for(const s of sides)for(const d of sides)post(2.16*s,.96*d,.689,.259);
   for(let j=-3;j<=3;j++)box(.06*(j%2),.242,j*.362,5.114,.236,.346,j%2?oak:0xbd8247);
   // A low deck on the bank and a fishing pole pointed down toward the float.
   post(-1.642,-.73,4.041,.312);
   solid(-1.642,-.73,.159,.159,3.99);
   box(-.753,3.688,-.73,2.314,.171,.146,oak);
   box(.087,3.238,-.73,.048,.526,.045,ink);
   lantern(b,.087,2.812,-.73);
   for(let i=0;i<23;i++)box(.799+i*.091,.486+2.241*sin(1.32*i/22),-.039,.107,.151,.083,i>4?ash:bark);
   for(let i=0;i<31;i++)box(2.811+.021*i,2.747-i*.082,-.039,.033,.09,.028,ivory);
   moving('낚시찌',3.442,.19,-.039,tile=>{
     tile(0,-.084,0,.184,.209,.183,red);tile(0,.119,0,.178,.072,.177,ivory)
   },(m,t)=>m.position.y=.2+.073*sin(t*3));
   break
 }
 case 5: {
   for(const s of sides){
     post(1.49*s,0,3.97,.334);
     box(1.49*s,3.417,0,.419,.228,.424,brass)
   }
   box(0,3.811,0,4.31,.306,.63,bark);
   box(0,4.111,0,4.482,.221,.783,snow);
   pennant(b,1.676,3.667,0,13,red,sun);
   for(let j=-1;j<=1;j++)for(let i=0;i<(j?2:3);i++){
     const w=(j?1.1:1.64)-i*.23,h=.31*i;
     box(j*1.453,h-.46,0,w,.711,w*.712,i%2?0x655d53:0x928a79);
     box(j*1.453,h+.247,0,w-.032,.117,w*.694,snow)
   }
   solid(0,0,1.934,.534,3.87);
   moving('바람종',0,3.819,0,tile=>{
     tile(0,-.363,0,.129,.438,.144,ink);
     for(let j=0;j<6;j++){
       const w=.732+.183*(j===5?5:j*.63);
       tile(0,-.495-j*.197,0,w,.206,w,j===4?ink:j===5?brass:0x9c672f)
     }
     tile(0,-1.58,0,.249,.441,.249,brass);
     tile(0,-1.694,0,.311,.194,.311,sun)
   },(m,t)=>m.rotation.z=.151*sin(2.6*t));
   break
 }
 case 6: {
   for(let i=-1;i<=1;i++){
     const a=i*1.77,d=i?-.24:.434;
     for(const j of sides)for(const k of sides)post(a+j*.491,d+.431*k,.52,.169);
     for(let j=0;j<4;j++){
       box(a,.429+.333*j,d,1.419,.324,1.17,j%2?ash:0xbe7b3d);
       box(a,.43+.333*j,d,1.443,.053,1.192,oak)
     }
     box(a,.561,d+.592,.728,.17,.154,ink);
     box(a,.527,d+.636,.893,.089,.372,oak);
     box(a,1.75,d,1.61,.184,1.314,bark);
     box(a,1.93,d,1.578,.074,1.289,ash);
     for(let k=-1;k<=1;k++)box(a+.157*k,1.997,d,.056,.026,.692-.117*abs(k),bark);
     solid(a,d,.736,.599,2)
   }
   // Each small swarm follows an independent loop, in three draw calls.
   for(let i=0;i<3;i++)moving('꿀벌',0,0,0,tile=>{
     for(let j=0;j<5;j++){
       const a=j*2.399+i,x=2.443*cos(a),z=1.462*sin(a),y=.766*sin(3*a);
       tile(x,y,z,.134,.081,.071,ink);
       tile(x,y-.004,z,.043,.09,.078,sun);
       tile(x-.029,y+.081,z,.081,.047,.133,ivory)
     }
   },(m,t)=>{
     m.rotation.y=t*(.48+i*.139);
     m.position.y=2.536+.417*sin(t*1.87+i*4)+.097*sin(t*9.34+i)
   });
   break
 }
 case 7: {
   post(0,0,4.092,.761);
   solid(0,0,.417,.417,4.41);
   box(0,2.19,0,1.409,1.793,.913,bark);
   box(0,2.346,0,1.495,1.572,.96,ivory);
   for(const s of sides){
     box(.564*s,3.894,0,.34,.458,.493,ink);
     box(.564*s,3.899,0,.172,.299,.516,red);
     for(const d of sides){
       const v=.508*d;
       for(let i=0;i<3;i++)box(.642*s,2.627+.348*i,v,.369-.059*i,.127,.131,ink);
       box(.341*s,2.988,v,.351,.191,.126,ink);
       box(.341*s,3.057,v+.069*d,.153,.124,.063,sun);
       box(.451*s,3.195,v,.227,.097,.134,ink);
       box(.197*s,2.541,v,.416,.313,.259,snow)
     }
   }
   for(const d of sides){
     box(0,2.762,.647*d,.311,.179,.147,ink);
     box(0,3.367,.488*d,.137,.54,.103,ink);
     for(let i=0;i<3;i++)box(0,3.439+.157*i,.507*d,.272+.14*i,.071,.101,ink)
   }
   box(0,1.816,0,.979,.369,.961,red);
   box(0,2.097,0,1,.077,.98,brass);
   pennant(b,.443,2.013,0,18,red,sun);
   for(let i=0;i<19;i++){
     const a=tau*i/19,u=cos(a)*1.04,v=sin(a)*.779,h=.35+.184*sin(4*a);
     box(u,-.25,v,.045,h+.241,.044,0x638343);
     box(u,h,v,.167,.082,.162,i%2?ivory:0xe89d22);
     box(u,h+.08,v,.091,.057,.09,brass)
   }
   break
 }
 }
 b.flush();
 return t=>{for(const animate of motion)animate(t)}
}
