import {fromWallet} from './first-night/cabin-photo.mjs';
import {leafTurn,bindReverse,reverse} from './sujin/heel.mjs';
import {glove} from './wool-glove.mjs';
import {V,group} from '../art/hunter/voxel.mjs';
import {PI,sin,mix,smooth} from './land.mjs';
import {TIN} from './hearth-light.mjs';
import {sill} from './hearth-room.mjs';
import {huntingPiece,oldNotebook} from './hearth-tools.mjs';

const brass=0xdba552,paper=0xecd299,walnut=0x543229;
const edge=0x995938;
function leaf(w,h){
 const a=document.createElement('canvas');
 a.width=w;a.height=h;
 const g=a.getContext('2d');
 g.imageSmoothingEnabled=false;
 return g
}
// Crop the same printed photographs and trail map that the 2D shelter
// carries. Only these small, opaque paper faces are texture mapped.
function print(i,x,y,w,h){
 const a=leaf(480,270),b=leaf(w,h);
 SnowCabin.illustration(a,{index:i,age:1});
 b.drawImage(a.canvas,x,y,w,h,0,0,w,h);
 return b
}
export function photograph(ctx){
 const {brush,paper:photo,stage}=ctx;
 const {node,box,finish}=brush(stage,'눈 덮인 사진');
 box(0,-.277,-.031,.586,.565,.051,walnut);
 box(0,-.27,0,.558,.549,.034,brass,TIN);
 box(0,-.241,.016,.511,.493,.027,paper);
 box(0,-.168,.035,.478,.398,.016,walnut);
 for(const s of [-1,1])for(const t of [-1,1]){
   box(s*.274,.252*t-.014,.026,.026,.027,.016,0xf7db94,TIN)
 }
 const hand=glove(ctx,node,-1);
 const picture=print(0,88,67,133,115);
 photo(node,picture.canvas,'눈을 올려다보는 두 사람',0,.03,.044,.465,.388);
 // Two enamel dots in the border, with a worn strip of paper tape.
 box(0,.202,.046,.151,.031,.007,0xd9ac69);
 for(let j=-1;j<=1;j+=2){
   box(.15*j,-.21,.033,.039,.017,.011,edge);
   box(.15*j,-.217,.036,.019,.034,.014,brass,TIN)
 }
 const date=leaf(96,14);
 date.fillStyle='#653f2c';date.font='12px Galmuri, monospace';date.textAlign='center';
 date.fillText('첫눈 오던 날',48,11);
 photo(node,date.canvas,'사진의 여백',0,-.198,.047,.246,.041);
 finish();
 const wallet=fromWallet(ctx,node,glove);
 return (k,u,t,p,m)=>{
   const up=wallet(k,u,t,m);
   hand(-.268,-.194,.029,smooth(.042,.55,k),-.21,1.126);
   node.position.set(-2.444+.117*k-.073*up,1.714+.044*k+.051*up,-2.016+.707*k);
   node.rotation.set(-.082*k,.073*k*sin(t*1.02),-.042+.027*k*sin(.68*t),'YXZ');
   p.copy(node.position);p.x+=.066*up;p.y-=.084*up
 }
}

export function mug(ctx,root,dent){
 const {box,b,finish}=ctx.brush(root,dent?'찌그러진 양철잔':'도윤의 양철잔');
 const r=.098,c=dent?0xb6b7ab:0xa5b4ba;
 const darker=dent?0x656967:0x516068;
 box(0,0,0,.14,.029,.14,darker,TIN);
 box(0,.009,0,.156,.021,.086,walnut);
 box(0,.009,0,.086,.021,.156,walnut);
 box(0,.018,0,.144,.012,.144,0x464443);
 // Narrow flats make a hollow tin rim. The inner edge catches the
 // cold light separately from the oxidised outer wall.
 for(let i=0;i<16;i++){
   const a=PI*i/8,d=.042;
   b.local(0,0,0,a);
   box(0,.01,r-.016,d,.068,.016,darker,TIN);
   box(0,.017,r-.026,d,.072,.009,0x444241,TIN);
   box(0,.064,r-.011,d,.108,.012,i%4===0?0xb2a78d:c,TIN);
   box(0,.061,r-.018,d,.111,.009,darker,TIN);
   box(0,.151,r-.009,d,.013,.012,0x446377,TIN);
   box(0,.17,r-.009,d,.009,.017,0xebddba,TIN);
   box(0,.01,r-.016,d,.013,.019,0xc8c4b2,TIN)
 }
 b.reset();
 const side=dent?-1:1;
 for(const h of [.049,.136])box(side*.115,h,0,.074,.016,.029,c,TIN);
 if(dent){
   box(-.155,.093,0,.017,.053,.031,c,TIN);
   box(-.14,.078,0,.038,.025,.032,0x8c9697,TIN);
   box(-.133,.047,0,.017,.039,.031,c,TIN);
   box(-.049,.104,.069,.018,.027,.014,0x9c5d40);
   // A pair of chevrons left by the hunter's boot.
   for(const sign of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<5;j++){
     box(sign*(.005+.009*j),-.003,(i-1)*.038+.005*j-.011,.012,.006,.013,j===4?0x964e28:0xb66f36)
   }
 }else box(.151,.049,0,.021,.102,.031,c,TIN);
 return finish()
}
function pair(ctx){
 const root=group(ctx.stage,'두 개의 양철잔');
 const left=mug(ctx,root,true),right=mug(ctx,root,false),z=-1.55;
 const hold=glove(ctx,left,-1);
 right.position.set(-1.586,sill,z);right.rotation.y=.238;
 return (k,u,t,p,m)=>{
   const apart=m.visited.includes(1),rise=apart?1:smooth(.112,.46,u),slide=apart?1:smooth(.474,1.236,u);
   const lower=apart?1:smooth(1.29,1.787,u);
   left.position.set(-1.586-.266*slide,sill+.087*(1-lower)+.139*(rise-lower),
       z+.04*slide+.063*sin(slide*PI));
   left.rotation.set(.074*(rise-lower),.467-.284*slide,.04*(rise-lower));
   const reach=apart?0:smooth(.194,.653,k)*(1-smooth(1.823,2.228,u));
   hold(-.139,.074,.009,reach,-.52,.883);
   ctx.uniforms.cup.value.copy(left.position);
   p.set(-1.586-.126*mix(slide,1,k),sill+.183-.076*lower,z+.01)
 }
}

export function trailPaper(){
 const g=print(3,95,59,118,137);
 const dot=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let i=0;i<14;i++){
   const r=91+(i*19)%22,q=36+(i*29)%88;
   for(let j=0;j<4;j++)dot(r-j,q+j*2,1+j*2,2,'#516847');
   dot(r,q+8,1,3,'#6c492d')
 }
 // A charcoal kiln, two facing trail arrows and two old creases.
 dot(19,15,14,11,'#663224');dot(22,12,9,4,'#673426');dot(28,8,4,6,'#422524');
 dot(23,19,6,7,'#351a1c');
 for(const [x,y,s] of [[31,49,1],[64,91,-1]])for(let j=0;j<5;j++){
   dot(x-j,y+j*s,2,2,'#943424');dot(x+j,y+j*s,2,2,'#943424')
 }
 dot(58,0,2,137,'#9f754a79');dot(0,66,118,2,'#a76a3b64');
 return g.canvas
}

export function trailMap(ctx){
 const {brush,stage,paper:paste}=ctx;
 const node=group(stage,'접힌 지도');
 const {box,finish}=brush(stage,'지도 뒤판',1.181,1.679,-2.062);
 box(0,-.312,-.013,.513,.623,.013,0x915d39);
 finish();
 const drawing=trailPaper(),back=reverse();
 const hinge=group(node,'지도를 뒤집다');
 const sides=[];
 for(const j of [-1,1]){
   const o=brush(hinge,'지도의 '+(j<0?'서쪽':'동쪽'));
   const a=leaf(59,137);
   a.drawImage(drawing,j===1?59:0,0,59,137,0,0,59,137);
   o.box(.124*j,-.301,0,.25,.602,.009,paper);
   paste(o.node,a.canvas,'도윤이 남긴 방향',.124*j,0,.0051,.25,.602);
   for(const s of [-1,1])o.box(.228*j,.27*s,.004,.018,.021,.009,brass,TIN);
   bindReverse(o.node,paste,back,j);
   sides.push(o.finish())
 }
 const hands=sides.map(()=>group(node,'종이의 모서리'));
 const grip=hands.map((o,i)=>glove(ctx,o,i?1:-1));
 return (k,u,t,p,m)=>{
   node.position.set(1.181-.064*k,1.679-.019*k,-1.961+.604*k);
   node.rotation.set(-.134*k+.013*k*sin(t),-.075*k,-.029+.024*k);
   leafTurn(m,sides,hands,grip,hinge,k,u);
   p.copy(node.position)
 }
}

export function keepsakes(ctx){
 const points=Array.from({length:5},()=>V());
 const articles=[photograph(ctx),pair(ctx),huntingPiece(ctx),trailMap(ctx),oldNotebook(ctx)];
 function update(m,selected,t,blend){
   for(let i=0;i<5;i++){
     const f=selected===i?blend:0;
     articles[i](smooth(.32,1,f),m.detail&&i===selected?m.age:0,t,points[i],m)
   }
 }
 return {points,update}
}
