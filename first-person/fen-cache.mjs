import {glove} from './wool-glove.mjs';
import {bed} from './earth-signs.mjs';
import {sin,cos,max,PI,smooth,mix} from './land.mjs';
import {tint} from './blocks.mjs';

// The trail hunter uncovers a cache by sweeping in opposite directions.
// Move the leaf clusters aside at the speed of the glove, leaving shallow
// furrows and piled-up dirt just beyond the claw tips.
export function foodCache({b,root,x,y,z,r,brush,box,leaf,pad,study,rushes}){
 const rust=[0x81341d,0xb85423,0x916327,0xc88636,0x89702b,0x794023];
 const ground=[0x795133,0x6b4329,0x70462a,0x765238];
 const h=max(y,bed(x+.37,z),bed(x-.34,z),bed(x,z+.34),bed(x,z-.34))+.049;
 for(let j=0;j<21;j++){
   const u=(j-10)*.058,w=(.341+.087*r())*(1-.0031*(j-10)**2);
   b.local(x+u,h,z);
   box(0,-.491,0,.058,.502,w*2,ground[j%4]);
   for(const side of [-1,1]){
     box(0,-.343,w*side,.058,.371,.106,ground[(j+1)%4]);
     box(0,-.308,(w+.102)*side,.058,.289,.127,ground[(j+3)%4])
   }
 }
 b.local(x-.206,h,z-.004,-.333);
 for(let j=-1;j<=1;j++){
   for(let i=0;i<17-j*j*2;i++){
     const px=j*(.079+.00097*i)+.082*sin(i*.18)+r()*.008,v=(i+j*j-j)*.026-.221;
     const w=.014+.016*sin(i*.197)+r()*.01;
     box(px,.012,v,w,.003+.002*r(),.026,i%4?0x3b281d:0x453327);
     box(px-w*.54,.011,v,.009+r()*.012,.011*r(),.026,0xb07c44);
     box(px+w*.65,.012,v,.016+r()*.016,.024*r(),.026,i%3?0x986737:0x875232)
   }
   for(let i=0;i<9;i++){
     box(j*.088-.037+r()*.086,.004,.186+r()*.086,.052,.022+r()*.043,.063,ground[i%4])
   }
 }
 b.local(x+.184,h,z-.041,.618);
 box(0,.019,0,.367,.091,.314,0x593124);
 box(.03,.093,0,.285,.061,.281,0x713820);
 box(.04,.151,.012,.214,.018,.192,0x8d4528);
 box(-.053,.096,.007,.171,.053,.219,0xa04e2c);
 box(.223,.051,-.028,.201,.056,.053,0xc9a66e);
 box(.308,.038,-.036,.066,.091,.089,0xe7c188);
 box(.337,.047,-.042,.028,.057,.041,0x986842);
 for(let j=0;j<8;j++){
   box(.023+.086*cos(j),.161,.075*sin(j),.044,.016,.029,j%2?0xd99552:0xb5713e)
 }
 b.reset();
 pad(-.712,.671,2.116);
 for(let i=0;i<87;i++){
   const a=i*2.399,d=.684+r()*.613;
   leaf(sin(a)*d,cos(a)*d,a,.131+r()*.147,rust[i%6]);
   if(!(i%6))rushes(sin(a)*d*1.31,cos(a)*d*1.44,.756)
 }
 const clusters=[];
 for(const side of [-1,1])for(let k=0;k<6;k++){
   const cx=x+side*(.092+(k%3)*.141),cz=z+(k<3?-.132:.135);
   const thick=k<3?.025:0;
   const cy=h+(side<0?.057:.178)+thick;
   const endX=cx+side*(.382+r()*.129),endZ=cz+.069+r()*.073;
   const py=max(.026,bed(endX,endZ))+.047;
   const bunch=brush.brush(root,'반달귀가 덮은 잎');
   for(let i=0;i<13;i++){
     bunch.b.local(.16*(r()-.47),r()*.073,.317*(r()-.5),r()*6.28);
     const color=rust[Math.floor(r()*6)];
     bunch.box(0,0,0,.124,.018,.088,color);
     bunch.box(0,.008,0,.082,.016,.128,color);
     bunch.box(.009,.021,0,.151,.007,.011,tint(color,1.33));
     bunch.box(-.052,.009,0,.102,.008,.033,tint(color,.816))
   }
   clusters.push({node:bunch.finish(),cx,cy,cz,endX,endZ,py,k,side})
 }
 const hands=[-1,1].map(side=>{
   const rig=brush.brush(root,side===1?'오른쪽 낙엽 걷기':'왼쪽 낙엽 걷기',x,h,z).finish();
   const hold=glove(brush,rig,side);
   return {rig,hold,side}
 });
 const near={x,y:h+.094,z,yaw:.034,h:.935,radius:.951,fov:46.6,press:.926};
 const wide={x:x-.195,y:h+.169,z:z+.074,yaw:-.383,h:1.099,radius:1.578,fov:49.1,press:.459};
 return study([near,wide],(m,time,c)=>{
   const t=m?(m.at?5:m.time):c.tale.q.visits.includes(3)?6:0;
   for(const {side,hold,rig} of hands){
     const dt=t-(side<0?.006:.539);
     const out=smooth(.431,1.146,dt),reach=smooth(.104,.537,dt)*(1-smooth(.97,1.363,dt));
     hold(side*(.008+.523*out),(side<0?.128:.241)+.638*(1-reach),.094+.141*out+.343*(1-reach),reach,-.297-.289*out,1.179);
     if(reach>.01)rig.children[0].rotation.x=-1.176
   }
   for(const {node,cx,cz,cy,endX,endZ,py,k,side} of clusters){
     const dt=t-(side<0?.006:.539)-.058*(k%3);
     const q=smooth(.416,1.237,dt);
     node.position.set(mix(cx,endX,q),mix(cy,py,q)+(.113+.016*k)*sin(q*PI),mix(cz,endZ,q));
     node.rotation.set(.46*sin(q*PI),side*q*.531,-.631*side*sin(q*PI))
   }
   if(!m||m.at!==0)return;
   if(!m.drag&&t>.452){m.drag=true;MarshAudio.play('clearLeaves',-.42)}
   if(!m.sweep&&t>1.004){m.sweep=true;MarshAudio.play('clearLeaves',.279)}
 })
}
