import {group} from '../art/hunter/voxel.mjs';
import {Blocks,palette,tint,WOOD,LAMP} from './blocks.mjs';
import {height,obstacle,sin,cos,tau,max,abs} from './land.mjs';

// Campsite.draw and Campsite.kit share these four dye colours.
export const dyes=['33473c 53735a 708954 8d9e5e 96a360','612e28 904330 b14a29 bf5a33 d56438',
 '2b3a4b 3d6270 527577 628b89 769791','6c402c 955a2d b67431 ca8a34 d8983d'].map(palette);
const ink=0x302128,log=0x70422d,wood=0x9d6134,light=0xe2a753,gold=0xffde82,iron=0x453337;
const ground=(x,z)=>max(.018,height(x,z));
const at=(b,x,z)=>b.local(x,ground(x,z),z);
const destroy=node=>{
 node.traverse(m=>m.geometry?.dispose());
 node.clear()
};
export function lantern(b,x,y,z){
 b.brick(x,y,z,.21,.39,.21,0xffb343,LAMP);
 for(const side of [-1,1]){
   b.brick(x+side*.124,y,z,.04,.38,.06,iron);
   b.brick(x,y+.16+side*.18,z,.29,.062,.3,iron);
   b.brick(x,y+.095,z+side*.108,.094,.22,.03,0xfff2ac,LAMP)
 }
}
function pennant(b,x,y,z,l,c,trim){
 for(let i=0;i<l;i++){
   const h=(l-i)*.038+.036;
   const u=x+.089*i,v=z+sin(i*.53)*.073;
   b.box(u,y-h,v,.1,h,.04,c,WOOD,true,.013*i);
   b.box(u,y-.025,v-.008,.1,.032,.06,trim,WOOD,true,.013*i)
 }
}
function vane(view){
 const p=Discoveries.list[0],x=p.x/8,z=p.y/8,y=ground(x,z);
 const b=new Blocks(view.scene,view.material,p.name);
 b.local(x,y,z);
 view.shadow(x+.25,z+.6,.87,1.21,.56);
 obstacle.push({x,z,r:.44,top:y+4.8,floor:y-.34});
 for(let i=0;i<8;i++){
   const a=i*tau/8;
   b.brick(.56*cos(a),-.26,.47*sin(a),.6,.55+.14*(i%2),.53,i%2?0x847359:0x6f6052)
 }
 b.brick(0,.16,0,.4,4.7,.4,log);
 b.brick(0,.25,.2,.22,4.6,.061,wood);
 for(const v of [.44,.82,3.4,4.21,4.76])b.brick(0,v,0,.48,.14,.48,v>4?light:iron);
 pennant(b,.18,3.38,0,22,0xce5427,light);
 pennant(b,.2,2.69,0,14,light,gold);
 b.flush();
 const axis=group(view.scene,p.name,x,y+3.99,z);
 const a=new Blocks(axis,view.material,p.name).local(0,0,0);
 a.brick(.12,0,0,3.67,.14,.17,wood);
 a.brick(-1.56,-.2,0,.48,.56,.11,light);
 for(let i=0;i<5;i++)a.brick(1.72+i*.122,-.26+i*.081,0,.134,.68-.16*i,.158,i<2?light:gold);
 a.brick(-.21,.66,0,1.17,.45,.45,0xbd7227);
 a.brick(-.19,.89,0,1.15,.31,.48,light);
 a.brick(-.19,1.2,0,1.04,.083,.27,gold);
 a.brick(.27,1.0,0,.23,1.01,.23,light);
 a.brick(.43,1.78,0,.48,.3,.36,light);
 a.brick(.83,1.79,0,.76,.1,.16,gold);
 for(const sign of [-1,1]){
   a.brick(.5,1.93,.18*sign,.089,.086,.039,ink);
   for(let i=0;i<6;i++){
     a.brick(-.43-i*.116,.94+i*.066,sign*.24,.3,.23,.109,iron);
     a.brick(-.43-i*.116,1.15+i*.066,sign*.24,.31,.066,.122,gold)
   }
 }
 a.flush();
 return t=>{axis.rotation.y=.38*sin(.57*t)+.11*sin(t*1.53)}
}
function marker(b,x,z){
 at(b,x,z);
 b.brick(0,-.32,0,.24,2.98,.24,log);
 b.brick(0,2.61,0,.32,.099,.31,light);
 b.brick(0,1.28,0,2.08,1.17,.2,0x492a20);
 for(const sign of [-1,1]){
   for(let j=0;j<4;j++)b.brick(0,1.35+j*.251,.12*sign,1.94,.238,.09,j%2?wood:0x895230);
   for(let j=0;j<8;j++){
     b.brick(0,2.171-j*.092,.178*sign,.169*(j+1),.093,.052,gold);
     if(j>2)b.brick(0,2.171-j*.092,.208*sign,.138*(j-2),.094,.035,log)
   }
   for(const side of [-1,1])for(const u of [1.47,2.21])b.brick(.85*side,u,.18*sign,.065,.066,.06,iron)
 }
 for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
   const a=(j+.5*i-1)*.34-.26,y=i*.315;
   b.brick(a,y,.56,.33,.33,.82,log);
   b.brick(a,y+.043,.977,.263,.25,.053,i%2?0xcc8b47:light);
   b.brick(a,y+.1,1.008,.114,.116,.024,wood)
 }
}
function stove(b,x,z,level,cold){
 at(b,x,z);
 b.brick(0,-.12,0,1.27,.18,1.18,cold?0x443733:0x663422);
 for(let j=0;j<12;j++){
   const a=j*tau/12;
   b.brick(.699*cos(a),-.22,.688*sin(a),.34,.42+.06*(j%3),.32,[0x635249,0x998365,0xc2aa82][j%3])
 }
 for(const s of [-1,1]){
   b.brick(0,.066,s*.22,.94,.187,.19,cold?iron:log);
   b.brick(s*.31,.23,0,.18,.132,.83,cold?iron:wood);
   if(level<2)continue;
   b.brick(s*.83,-.22,0,.1,1.75,.11,log);
   b.brick(s*.29,1.04,0,.043,.42,.061,iron)
 }
 if(level>=2){
   b.brick(0,1.43,0,1.89,.11,.12,wood);
   b.brick(0,.73,0,.69,.37,.69,iron);
   b.brick(0,.63,0,.51,.1,.51,ink);
   b.brick(0,1.04,0,.82,.09,.82,0x726259);
   b.brick(0,1.12,0,.66,.02,.66,0x79331b)
 }
}
function flames(node,material,x,z){
 const fire=group(node,'불씨',x,ground(x,z)+.109,z);
 const b=new Blocks(fire,material,'불꽃').local(0,0,0);
 for(let j=0;j<9;j++){
   const a=tau*j/9,h=.37+.18*sin(j*17);
   b.box(.31*sin(a)-.132,0,.31*cos(a)-.123,.265,h,.24,0xe5551f,LAMP,true,.056);
   b.box(.32*sin(a)-.085,h*.71,.32*cos(a)-.087,.175,.18,.17,0xff9c26,LAMP,true,.082);
   b.brick(.34*sin(a),.1,.34*cos(a),.241,.16,.21,0xffd44b,LAMP)
 }
 b.brick(0,.1,0,.44,.46,.44,0xffec81,LAMP);
 b.brick(.034,.52,0,.216,.21,.24,0xffad2d,LAMP);
 b.flush();
 return fire
}
function canvas(b,x,z,dye,ruin=false){
 at(b,x,z);
 const colour=dyes[dye];
 const h=ruin?.112:.143;
 for(const sign of [-1,1]){
   b.brick(0,-.31,1.46*sign,.12,17*h+.48,.12,log);
   for(let j=0;j<16;j++){
     const u=(j+.5)*sign*.11,v=(15-j)*h,d=ruin?2.84-1.35*abs(sin(j*7)):3.1;
     const c=colour[4-Math.floor(j*.31)];
     b.brick(u,v,-1.55+d*.5,.135,h+.024,d,c);
     for(const s of [-1,1])b.brick(u,v,s*1.55,.135,h+.05,.085,s===1?0xe8c371:colour[0]);
     b.brick(u,v+.043,-.72,.16,h,.084,tint(c,.76));
     if(j>3&&!ruin)b.brick(u*.84,0,1.473,.25,v+h,.093,colour[1]);
     if(j>3&&ruin&&(j+sign)%5===0)b.brick(u,v-.4,1.49,.145,.53,.071,c);
     b.brick(0,v,-1.5,2*abs(u),h+.027,.051,colour[0])
   }
   b.brick(.91*sign,-.27,0,1.73,.35,3.09,colour[0]);
 }
 b.brick(0,0,0,2.74,.13,2.93,0x733f2b);
 b.brick(.026,.072,1.51,.95,.052,1.32,0x873d27);
 for(let k=0;k<3;k++)b.brick(.026,.121,1.91+.074*k,.942,.016,.031,light);
 b.brick(-.27,.15,.53,.59,.17,1.74,0x9c4222);
 b.brick(-.27,.32,.12,.61,.17,.42,0xd18547);
 if(!ruin){
   pennant(b,0,2.59,1.47,10,0xb5421f,0xff9e27);
   lantern(b,1.19,.57,1.52)
 }
}
function kit(b,x,z,level,decor){
 at(b,x-3.64,z);
 if(!level){
   at(b,x-1,z-.77);
   b.brick(0,-.2,0,1.85,.67,.78,0x74804e);
   b.brick(0,.46,0,1.79,.094,.64,0xadab63);
   for(const s of [-1,1]){
     b.brick(.49*s,0,0,.14,.593,.87,log);
     b.brick(.49*s,.33,.437,.153,.138,.084,light)
   }
   at(b,x-3.64,z)
 }
 if(level<3){
   b.brick(0,-.17,0,1.42,.76,.74,wood);
   b.brick(0,.59,0,1.48,.081,.8,iron);
   b.brick(0,.68,0,1.43,.18,.76,light);
   b.brick(0,.47,.411,.18,.26,.076,gold);
   for(const s of [-1,1]){
     b.brick(.41*s,0,0,.119,.88,.839,iron);
     b.brick(.41*s,.85,0,.13,.064,.841,light)
   }
 }else{
   for(const s of [-1,1])for(const side of [-1,1])b.brick(.923*s,-.27,.378*side,.177,1.23,.17,log);
   for(let j=0;j<5;j++)b.brick(0,.94,(j-2)*.24,2.37,.15,.23,j%2?wood:0xb57841);
   b.brick(0,.87,.58,2.41,.1,.08,light);
   b.brick(-.67,1.09,0,.39,.33,.38,iron);
   b.brick(-.67,1.38,0,.46,.08,.44,0xc4c3a7);
   b.brick(.52,1.05,0,.071,1.07,.082,wood);
   b.brick(.43,1.61,0,.57,.31,.159,iron);
   b.brick(.23,1.59,0,.24,.34,.124,0xacb5a0)
 }
 if(level>=4){
   at(b,x+3.82,z-1.09);
   b.brick(0,-.26,0,.15,4.31,.15,log);
   b.brick(0,4.03,0,.29,.177,.29,light);
   pennant(b,0,3.94,0,18,dyes[decor][2],gold)
 }
}
// Extrude the original trophy silhouette so rare coats retain their exact markings.
function display(b,x,z,key){
 if(!key)return;
 const atlas=document.createElement('canvas');
 atlas.width=atlas.height=32;
 const g=atlas.getContext('2d');
 Campsite.trophy(g,key,16,27);
 const data=g.getImageData(0,0,32,32).data;
 at(b,x,z);
 b.brick(0,-.34,0,1.51,.94,.69,log);
 b.brick(0,.59,0,1.69,.16,.77,light);
 b.brick(0,.32,.36,.411,.189,.061,gold);
 for(let j=0;j<22;j++)for(let i=0;i<32;i++){
   const k=(j*32+i)*4;
   if(data[k+3]<80)continue;
   b.brick((i-15.5)*.066,.75+(21-j)*.066,0,.066,.066,.117,
     data[k]<<16|data[k+1]<<8|data[k+2])
 }
}
function evidence(b,p,old){
 const x=p.x/8,z=p.y/8;
 if(old){
   canvas(b,x-1.39,z-1.82,3,true);
   stove(b,x+2,z-.32,0,true);
   at(b,x+.19,z);
   b.brick(0,-.23,0,.85,.59,.62,wood);
   b.brick(0,.36,0,.51,.15,.39,log);
   b.brick(0,.385,0,.49,.089,.41,0xffdea1);
   b.brick(.089,.5,0,.068,.04,.41,0xf0b44c);
   for(const side of [-1,1]){
     at(b,x+1.89+.32*side,z+.74);
     b.brick(0,-.076,0,.26,.33,.26,0xa8977a);
     b.brick(0,.213,0,.29,.063,.29,0xe1c79a);
     b.brick(0,.265,0,.22,.031,.22,iron);
     b.brick(side*.161,.104,0,.115,.13,.048,0xbfa884)
   }
 }else{
   for(const [dx,dz] of [[0,0],[.92,-.42],[1.72,.13],[-.67,-.51]]){
     at(b,x+dx,z+dz);
     b.brick(0,.024,0,.32,.041,.39,0x7c2719);
     b.brick(.03,.065,0,.27,.015,.31,0xd44824);
     for(let j=-1;j<=1;j++)b.brick(-.26+.061*abs(j),.031,j*.19,.154,.048,.124,0xc43722)
   }
 }
}
export function sites(view,s,lodge){
 const turn=vane(view);
 const groupSite=(p,name)=>({p,node:group(view.scene,name),solids:[]});
 const camps=[s.camp,...s.journey.camps.filter(o=>!Districts.index(o.x,o.y))].map(o=>{
   const x=o.x/8,z=o.y/8;
   view.shadow(x-1.5,z-.76,2.61,1.87,.42);
   view.shadow(x+2.27,z-.38,.98,.87,.6);
   return groupSite(o,o.name||'남쪽 본부')
 });
 function build(c,level,decor,trophy){
   const {node,p,solids}=c,x=p.x/8,z=p.y/8;
   destroy(node);
   for(const body of solids){
     const i=obstacle.indexOf(body);
     if(i>=0)obstacle.splice(i,1)
   }
   solids.length=0;
   const block=body=>{solids.push(body);obstacle.push(body)};
   const b=new Blocks(node,view.material,node.name);
   if(p.field){marker(b,x+4,z);kit(b,x,z,level,decor)}
   if(level===5){
     lodge(b,x-.75,ground(x-.75,z-3.89),z-3.89,decor,block)
   }else if(level){
     canvas(b,x-1.2,z-1.92,decor);
     const y=ground(x-1.2,z-1.92);
     block({x:x-1.2,z:z-1.92,w:1.62,h:1.45,top:y+1.85,floor:y-.3})
   }
   stove(b,x+2.25,z-.49,level,false);
   display(b,x-(p.field?2.88:4.5),z+.9,trophy);
   b.flush();
   c.fire=flames(node,view.material,x+2.25,z-.49);
   Object.assign(c,{level,decor,trophy})
 }
 const props=Storyline.chapters[0].steps.filter(n=>n.at).map(n=>groupSite(n,n.name));
 return ()=>{
   const t=s.now;
   turn(t);
   for(const c of camps){
     // A practice run swaps Journey and its inventory, then restores the original.
     if(c.p.field)c.p=s.journey.camps.find(o=>o.id===c.p.id);
     const o=c.p,home=o===s.camp;
     const level=home?1:o.built?o.level:0,decor=o.decor||0,key=home?s.frontier.trophy:o.trophy;
     if(c.level!==level||c.decor!==decor||c.trophy!==key)build(c,level,decor,key);
     c.fire.visible=home||o.fire>0;
     if(c.fire.visible)c.fire.scale.y=.9+.18*sin(t*15)+.1*sin(t*23)
   }
   for(const c of props){
     const {p,node}=c;
     node.visible=!s.tutorial&&(s.tale.q.read.includes(p.id)||s.tale.guided&&p===s.tale.current);
     if(!node.visible)continue;
     const a=s.tale.mark(p,0);
     if(a===c.pos)continue;
     destroy(node);
     const b=new Blocks(node,view.material,p.name);
     evidence(b,a,p.art==='ruin');
     b.flush();c.pos=a
   }
 }
}
