import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint} from './blocks.mjs';
import {bed,earth,impression} from './earth-signs.mjs';
import {min,max,abs,mix,PI,sin,cos,smooth} from './land.mjs';

// Find a patch long enough for the quill and fan. A loose feather may
// overhang a low ledge, but its shaft always starts on a solid stair.
function seat(p,side,along,yaw,len){
 for(let i=0;i<12;i++){
   const a=i*2.399,h=i*.026;
   const [x,z]=p.at(side+cos(a)*h,along+sin(a)*h);
   const y=bed(x,z);
   if(y<0)continue;
   const u=sin(yaw)*len,v=-cos(yaw)*len;
   if([.25,.62,.94].every(f=>bed(x+u*f,z+v*f)<=y))return {x,y,z}
 }
 return null
}
function feather(p){
 const {b,kind,at,ticket,x,z,r,yaw,soil,mud}=p;
 const q=ticket&&Contracts.find(ticket.id);
 const bird=Fauna.species[kind]?.bird?kind:'pheasant';
 const dark=q?.coat?.startsWith('onyx'),pale=q?.coat?.startsWith('pale');
 const swan=bird==='swan',hen=bird==='pheasant',duck=bird==='duck';
 const large=swan||bird==='crane',lining=dark?0x847e89:pale||swan?0xffffea:0xffedae;
 const barbs=(t,k,side)=>{
   if(dark)return t>.775?0x141626:t>.568?0x383651:side>0?0x494859:0x262638;
   if(pale||swan)return t>.81?0xe7eee1:side>0?0xfffae9:0xc8d5d5;
   if(hen)return k%5===3||k%5===4?0x583523:k%5===0?0xddaa58:0xb2703b;
   if(duck){
     if(t>.867)return 0x29232f;
     if(t>.718)return 0xfff6d8;
     if(t>.392)return side<0?0x344674:0x476fac;
     if(t>.256)return 0x626357;
     return 0xb2a892
   }
   return t>.66?0x2f2c3c:t>.283?0xe3e1ce:0xc9b8a1
 };
 const list=[];
 for(let i=0;i<9;i++){
   const a=i*2.39964,radius=i?.27+.075*i:.198;
   const direction=yaw+(i===0?.15:(r()-.5)*2.247);
   const span=(large?.543:.474)*(i===0?1.08:i<3?.814:.32+.39*r());
   const start=seat(p,radius*cos(a)-.171,radius*sin(a)-.23,direction,span);
   if(!start)continue;
   const node=group(b.node,'흔들리는 깃끝');
   const f=new Blocks(node,b.material,'깃대와 깃판',0);
   const N=i<3?18:12,step=span/N;
   const curl=(r()-.44)*.267;
   for(let k=0;k<N;k++){
     const t=k/N,width=span*(large?.162:.147)*sin(PI*t)**.748;
     const x=span*curl*t*t,h=.021*4*t*(1-t)+.011*t;
     f.brick(x,h,-t*span,.014,.016,step*1.47,lining,WOOD,true);
     if(k<2)continue;
     for(const side of [-1,1]){
       if(k%9===4&&side===-1&&i%2)continue;
       const w=width*(side>0?1.13:.714),base=barbs(t,k,side);
       const hue=tint(base,k%3?.927:1.045);
       for(let j=0;j<3;j++){
         const len=w*(j+.5)/3;
         f.brick(x+side*len,h-.004+.075*len,-t*span+.468*len,
             w*.41+.004,.011,step*1.126,j===2&&k%3===2?tint(hue,1.19):hue,WOOD,true)
       }
     }
   }
   f.flush();node.position.set(start.x,start.y+.013,start.z);
   list.push({node,direction,phase:i*2.387,lag:i*.056});

 }
 for(let j=0;j<3;j++){
   const [u,v]=at(j%2?.236:-.217,(j-1)*.408+.094);
   impression(b,u,v,yaw+(j%2?.102:-.136),bird,large?.258:.181,soil)
 }
 for(let j=0;j<24;j++){
   const a=r()*2*PI,rad=.126+r()*.645;
   const [u,v]=at(cos(a)*rad,sin(a)*rad);
   if(bed(u,v)<0)continue;
   b.local(u,bed(u,v),v,-yaw+sin(j*4.3)*.572);
   b.brick(0,-.012,0,.022+r()*.038,.025,.045+r()*.086,tint(mud,.946+.368*r()),WOOD,true);
   if(j%4===1)b.brick(.012,.026,-.031,.015,.018,.045,lining,WOOD,true);
   b.reset()
 }
 let start=-4;
 return (art,c,s,reading,d)=>{
   const t=s.time;
   if(reading&&t-start>2.7){
     start=t;MarshAudio.grove('looseWing',x,z,.947)
   }
   for(const {node,direction,phase,lag} of list){
     const age=max(0,t-start-lag);
     const breeze=(.054+.116*c.weather.wind)*(.61+.393*sin(phase+t*2.743));
     const bend=sin(min(1,age/.624)*PI)**1.81*(.278+.19*sin(phase));
     const flutter=.082*sin(19*age)*smooth(0,.156,age)*smooth(.824,.247,age);
     node.rotation.set(.038+breeze+bend,-direction+.584*bend+.173*breeze,.047*sin(phase+t*4.61)+flutter,'YXZ')
   }
 }
}

// A stripped sapling is readable from either side of the animal's path.
// The fresh bites are offset from the cracks in the older bark.
function rubbed(p){
 const {b,x,z,r,at,ground,box,anchor,yaw,kind,snow,mud}=p;
 const ibex=kind==='ibex',moose=kind==='moose',boar=kind==='boar';
 const h=boar?.923:ibex?1.21:moose?1.64:1.377;
 const radius=moose?.213:boar?.181:.149;
 const pale=ibex||snow;
 const skin=pale?0xae9981:moose?0x533b2b:0x5c3925;
 const pulp=ibex?0xf3ce90:boar?0xc06b34:0xffab4c;
 const [u,v]=ground(-.226,.094)<0?[x,z]:at(-.226,.094);
 const y=bed(u,v);
 const axis=f=>.099*f+.033*sin(f*3.427);
 b.local(u,y,v,-yaw);
 for(let j=0;j<22;j++){
   const t=j/21,w=radius*(1.236-.381*t);
   const tone=tint(skin,.841+.257*r());
   box(axis(t),h*t-(j===0?.201:0),0,w*1.718,h/21+.011+(j===0?.208:0),2*w,tone);
   box(axis(t),h*t,0,w*2,h/21+.019,1.616*w,tint(tone,.899));
   for(let i=0;i<4;i++){
     const a=i*PI/2,side=cos(a),along=sin(a);
     const slope=sin(3.712*t+i*2.3),offset=.44*radius*slope;
     const channel=.54+.24*sin(i*2.2+.312);
     const scar=1-abs(channel-t)*2.658;
     const width=radius*max(.117,scar)*(.896+.384*r());
     const offsetX=axis(t)+side*(w+.007)+along*offset,offsetZ=along*(w+.007)-side*offset;
     const cut=scar>.042;
     const patch=cut?tint(pulp,.863+.231*scar+.097*r()):tint(skin,.783);
     box(offsetX,h*t,offsetZ,.032+abs(along)*width*1.31,h/21+.011,.032+abs(side)*width*1.31,patch);
     if(cut){
       const dx=.018*side+along*.026,dz=.018*along-side*.026;
       box(offsetX+dx,h*t,offsetZ+dz,.017,h/21+.011,.017,j%7?0xffd484:0x8e4c29);
       if(j%4>1&&scar>.3)box(offsetX+dx*2,h*t-.017,offsetZ+dz*2,.024,h/21+.043,.024,0x894627)
     }
   }
 }
 const top=axis(1);
 box(top,h+.064,0,radius*1.432,.034,radius*1.512,0xc2874e);
 for(let k=0;k<17;k++){
   const a=k*2.41,l=r()*.694;
   const w=.042+r()*.061,height=r()*.228;
   const x=top+radius*l*cos(a),z=radius*l*sin(a);
   box(x,h+.083,z,w,height,w,k%4?0x8c5430:0xc9813e);
   box(x,h+.079+height,z,w,.02,w,tint(pulp,.947+.189*r()))
 }
 // The stem leans towards the old crown. A short broken fork remains
 // on the opposite side, well above the scar, with newer buds below.
 for(const [dx,dz,at,count,buds] of [[-.56,-.23,.71,10,0],[.46,-.262,.76,12,1],[.216,.341,.46,7,1]]){
   for(let j=0;j<=count;j++){
     const t=j/count;
     const X=axis(at)+dx*t,Y=h*at+.368*t+.141*t*t,Z=dz*t;
     const w=.081*(1-t)+.043;
     box(X,Y,Z,w+.017,.107,w,j===count?0xe8b572:tint(skin,.795+.221*r()));
     if(buds&&j>count-5){
       const side=j%2?1:-1;
       box(X+.074*side,Y+.038,Z,.135,.023,.051,0x664121);
       box(X+.131*side,Y+.046,Z,.144,.043,.096,ibex?0x54663a:0x6d742b);
       box(X+.164*side,Y+.081,Z-.023,.096,.04,.083,snow?0xdbe2e7:ibex?0x79864b:0xadb444);
       if(j===count)box(X,Y+.076,Z,.039,.1,.047,0xd09143)
     }
   }
 }
 for(let k=0;k<5;k++){
   const a=k*2.399,bend=.174+r()*.219;
   for(let j=0;j<=7;j++){
     const f=j/7,w=.132-.086*f;
     box(bend*f*sin(a),-.062+.261*(1-f)**2,bend*f*cos(a),w,.129,w,tint(skin,.733+.224*r()))
   }
 }
 b.reset();
 for(let i=0;i<26;i++){
   const a=PI*i*.413,t=.214+.639*r()**1.691;
   const [X,Z]=[u+t*sin(a),v+t*cos(a)];
   const Y=bed(X,Z);if(Y<0)continue;
   b.local(X,Y,Z,r()*1.058-yaw);
   const w=.017+.039*r(),len=.044+.097*r();
   box(0,-.003,0,w,.026,len,tint(knot(i)?pulp:skin,.798+.388*r()));
   box(.007,.021,0,w*.426,.011,len*.81,tint(pulp,.781+.27*r()));
   b.reset();
   if(i%3===2)earth(b,X,Z,.127,.195,tint(mud,.96+.21*r()),.007+.00008*i)
 }
 function knot(i){return i%3===0||i%7===5}
 const chips=[];
 for(let k=0;k<9;k++){
   const a=k*PI*.5-yaw+.034;
   const f=.347+r()*.387,w=radius*(1.236-.381*f);
   const X=u+cos(a)*(w+.013)+cos(yaw)*axis(f),Z=v-sin(a)*(w+.013)+sin(yaw)*axis(f);
   const Y=y+h*f;
   const U=X+cos(a)*(.205+.26*r()),V=Z-sin(a)*(.205+.22*r());
   const floor=bed(U,V);
   if(floor<0||floor>=Y-.121)continue;
   const obj=group(b.node,'말려 떨어지는 껍질');
   const layer=new Blocks(obj,b.material,'얇은 껍질',0);
   for(let j=0;j<5;j++){
     layer.brick(.018*sin(j*.829),(j-2)*.026,0,.014,.032,.038,j>2?pulp:skin,WOOD,true)
   }
   layer.flush();obj.position.set(X,Y,Z);obj.rotation.y=a;
   chips.push({obj,X,Y,Z,U,V,floor,off:.073+r()*.509,a,duration:Math.sqrt((Y-floor)/4.308)})
 }
 let start=null,last=-1;
 return (part,c,s,reading,d)=>{
   if(start===null){
     if(!reading)return;
     start=s.time;MarshAudio.grove('peelBark',u,v,.827)
   }
   if(last>1.61)return;
   const age=s.time-start;
   for(const {obj,X,Y,Z,U,V,floor,off,a,duration} of chips){
     const f=min(1,max(0,(age-off)/duration));
     const e=1-(1-f)**2;
     const X1=mix(X,U,e),Z1=mix(Z,V,e),height=max(bed(X1,Z1)+.016,mix(Y,floor+.018,f*f));
     obj.position.set(X1,height,Z1);
     obj.rotation.set(0,a+.467*sin(PI*f),-PI*1.5*f,'YXZ')
   }
   last=age
 }
}

export const windArtists={feather,bark:rubbed};
