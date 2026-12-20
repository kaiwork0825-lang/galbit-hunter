import {BARK,CROWN,GRASS} from './blocks.mjs';
import {glove} from './wool-glove.mjs';
import {sin,cos,abs,smooth,PI} from './land.mjs';

// A river willow, still alive along one fork. The lower trunk has a flat
// face for the strips of freshly exposed sapwood above shoulder height.
export function boundaryTree({b,root,brush,x,y,z,box,at,r,pad,block,study,leaf,rushes}){
 const bark=[0x513527,0x624530,0x543c28,0x71442b,0x684832,0x583222];
 const moss=[0x52692d,0x717b36,0x6b7233,0x425628];
 const green=[0x526b31,0x697e33,0x627833,0x596f2f,0x79933f,0x889e44];
 block(0,-.405,.445,.412,3.456);
 at(0,0);
 box(0,-.534,-.428,.813,3.263,.781,0x382519,BARK);
 box(-.037,2.446,-.466,.698,.571,.631,0x503221,BARK);
 for(const side of [-1,1]){
   box(.409*side,-.338,-.422,.176,2.958,.624,0x503526,BARK);
   for(let j=0;j<10;j++){
     const h=.671+.589*r();
     box(.487*side,h*r(),-.726+j*.061,.066,h+.934,.08,bark[j%6],BARK)
   }
 }
 for(let j=0;j<17;j++)for(const side of [-1,1]){
   const u=(j-8)*.047;
   let h=-.346;
   while(h<2.6){
     const d=.286+r()*.493;
     const v=side>0?-.031:-.811;
     box(u,h,v,.044,.003+d,.062+r()*.019,bark[(j+Math.floor(5*r()))%6],BARK);
     box(u-.01,h+.042,v+.035*side,.013,.679*d,.016,r()<.4?0x4b2a1e:0x885636,BARK);
     h+=d
   }
 }
 for(let j=0;j<13;j++){
   const a=j*2.399;
   for(let k=0;k<8;k++){
     const u=.361+k*.099,w=.322-.023*k,h=.882*(1-.111*k)**3+.05;
     const dx=u*cos(a),dz=-.468+u*sin(a);
     box(dx,-.594,dz,w,h+.594,w*.901,bark[(j+2)%6],BARK);
     if((j+k)%6)box(dx,h-.025,dz,w*.924,.049,w*.894,moss[(j+k)%4],CROWN)
   }
 }
 for(let j=0;j<41;j++){
   const sign=j%2?1:-1,h=.851+r()*1.831;
   box(sign*(.334+r()*.115),h,-.056,.067+r()*.062,.033+r()*.131,.141,moss[j%4],CROWN)
 }
 // Two short shelves of bracket fungi on the shaded face.
 for(let j=0;j<9;j++){
   const u=j%2?.452:-.438,h=(j%2?.989:2.158)+j*.061,v=-.203+r()*.187;
   box(u,h,v,.196,.041,.21,0xf0c780);
   box(u,h+.032,v,.178,.028,.192,0xab662e);
   box(u,h+.06,v,.114,.026,.109,0x76371e)
 }
 for(let k=-1;k<=1;k++){
   const n=24-2*abs(k)-k;
   for(let j=0;j<n;j++){
     const f=j/n;
     const u=.119*k-.198+(.215+.024*k)*f+.114*sin(f*1.471)+.024*sin(f*4.1+k*.8);
     const v=1.547+j*.031+.065*k*k+.012*k;
     const w=.013+.031*sin(f*PI)**.591;
     box(u,v,.023,w+.032,.031,.02,0x3b2017);
     box(u-.003,v,.039,w,.031,.016,j%4?0xeab86d:0xe6a95c);
     box(u+.008,v,.048,.009,.031,.011,j%4?0x975023:0xa66433);
     if(r()<.229){
       box(u-.012-w/2,v+.007,.054,.012+r()*.014,.054,.018,0xad692d);
       box(u-.016-w/2,v+.049,.061,.016,.021,.031,0xd89b54)
     }
   }
 }
 for(const side of [-1,1]){
   for(let j=0;j<14;j++){
     const u=side*(.087+j*.099+.131*sin(j*.44));
     const h=2.518+j*(side<0?.14:.183),v=-.47+side*.032*j;
     const w=.496-.022*j;
     box(u,h,v,w,.393,w,0x543826,BARK);
     box(u+.056*side,h+.1,v+.112,w*.696,.246,w*.581,bark[j%6],BARK);
     if(j>6)box(u+.417*side,h+.113,v,.851,.104,.183,bark[j%6],BARK)
   }
 }
 for(let j=0;j<23;j++){
   const a=j*2.399,d=.471+r()*1.871;
   const u=d*cos(a),v=-.379+d*sin(a);
   const h=4.984-.299*d+.229*u+.699*r();
   const w=1.015+r()*.851;
   box(u,h,v,w,.742,.816*w,green[j%4],CROWN,.125);
   box(u-.156,h+.587,v,.821*w,.4,.751*w,green[(j%3)+3],CROWN,.17);
   if(d<1.171)continue;
   for(let k=0;k<4;k++){
     const dx=u+(r()-.5)*w,dz=v+r()-.5;
     if(abs(dx)<.82&&dz>0)continue;
     const n=4+Math.floor(10*r());
     for(let l=0;l<n;l++){
       const bend=.036*sin(l*.748+j);
       box(dx+bend,h-.143*l,dz,.054,.182,.061,green[(j+l)%5],GRASS,.117+.014*l);
       if(l%3!==1)box(dx+bend+(l%2?.058:-.061),h-.143*l+.022,dz,.115,.092,.134,green[(j+l)%6],GRASS,.129+.014*l)
     }
   }
 }
 b.reset();
 for(let j=0;j<57;j++){
   const a=j*2.399,d=.967+r()*.984;
   leaf(d*cos(a),d*sin(a)-.379,a,.171+r()*.158,[0xb77c32,0x8b4e21,0x6b7123][j%3]);
   if(!(j%5))rushes(d*cos(a),d*sin(a)-.379,.916)
 }
 pad(.762,.758,2.531);
 const hand=brush.brush(root,'긁힌 높이 재기',x,y,z).finish();
 const hold=glove(brush,hand,1);
 const chips=[];
 for(let i=0;i<15;i++){
   const skin=brush.brush(root,'떨어진 속껍질');
   skin.box(0,0,0,.013+.022*r(),.037+.019*r(),.013,i%3?0xc88338:0xffdb8d);
   chips.push({node:skin.finish(),u:-.149+r()*.208,v:1.581+r()*.128,
     dt:1.156+r()*.318,vx:.449*r()-.282,vz:.021+r()*.341})
 }
 const close={x:x-.029,y:y+1.877,z:z+.031,yaw:-.142,h:-.197,radius:1.273,fov:41.9};
 const limbs={x:x-.126,y:y+2.316,z:z-.37,yaw:.28,h:-.931,radius:4.814,fov:53};
 return study([close,limbs],m=>{
   const t=m&&!m.at?m.time:0;
   const k=smooth(.209,.793,t)*(1-smooth(1.772,2.209,t)),high=smooth(.772,1.179,t)*(1-smooth(1.31,1.824,t));
   hold(.152-.169*high,1.41+.203*high-.311*(1-k),.227-.062*high,k,-.221+.089*high,1.017);
   if(t>.745&&!m.groan){m.groan=true;MarshAudio.play('oldWillow',-.147)}
   for(const {node,u,v,dt,vx,vz} of chips){
     const a=t-dt;
     node.visible=a>=0&&a<.591;
     if(!node.visible)continue;
     node.position.set(x+u+vx*a,y+v+.163*a-4.905*a*a,z+.104+vz*a);
     node.rotation.set(5*a,2*u+12*a,7*a)
   }
 })
}
