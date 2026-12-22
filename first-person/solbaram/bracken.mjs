import {group} from '../../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint,choose,palette} from '../blocks.mjs';
import {sin,cos,atan2,PI,min,max,smooth,rng} from '../land.mjs';
import {impression} from '../earth-signs.mjs';

const green=palette('365137 546e35 6d8535 8f9e46 bdbc5a');
const needles=palette('674128 955d2c ba7936 614434 5f6727 88702f');
export function bracken(root,plan,material){
 const floor=plan.floor,r=rng(630321);
 const layer=group(root,'고사리 아래'),b=new Blocks(layer,material,'바람에 걸린 잣송이',0);
 // The game clears a circle of long, upright grass here. Only the low
 // shade growth, burst cones and last year's needles are still standing.
 for(let i=0;i<383;i++){
    const u=r()*6.084-3.272,z=r()*2.86-1.305,y=floor(u,z);
    if(Math.abs(u+1.09)<.104&&Math.abs(z-.39)<.115)continue;
    b.local(u,y+.003,z,PI*r());
    const k=r()*.077+.048;
    b.cap(0,0,0,.008+r()*.012,k,choose(needles,r()),WOOD);
    if(i%3===0)b.cap(.023,.001,0,.014,k*.87,choose(needles,r()),WOOD)
 }
 b.reset();
 function cone(u,v,w,index){
    const y=floor(u,v);
    b.local(u,y,v,index*1.436);
    for(let i=-3;i<=3;i++){
      const width=(1-Math.abs(i)*.176)*w;
      b.brick(0,.001,i*w*.252,width,width*.77,w*.251,i%2?0x653616:0x965428,WOOD,true);
      for(const side of [-1,1])b.brick(width*side*.23,width*.674,i*w*.265+side*.014,
        width*.355,w*.181,w*.159,(i+side)%3?0xc58945:0x885129,WOOD,true);
    }
    b.reset()
 }
 for(const [i,p]of [[-1.493,.583,.076],[-1.414,.625,.052],[-1.723,.366,.089],
    [-.736,.239,.086],[-.641,.168,.068],[.626,.17,.084],[2.567,.262,.084]].entries())cone(...p,i);
 function fern(x,z,k,seed){
   const y=floor(x,z);
   for(let j=0;j<6;j++){
     const a=seed+1.01*j,s=sin(a),c=cos(a),l=k*(.74+r()*.287);
     for(let n=0;n<6;n++){
       const t=n/6,h=l*(.136+1.21*t-.749*t*t);
       const dx=l*t*s,dz=l*t*c,width=l*.071;
       const u=x+dx,v=z+dz,color=choose(green,t*.47+.29*r());
       b.local(u,y+h,v,a);
       b.brick(0,-width*.47,0,width*.435,width*.537,l*.189,color,WOOD,true);
       if(!n)b.brick(0,-h-.021,0,.024,h+.061,.022,0x8c8a36,WOOD,true);
       b.reset();
       for(const side of [-1,1]){
          const wing=a+side*.925,span=l*(.246-t*t*.16);
          b.blade(u,y+h,v,width*1.05,.029+.076*t,wing,sin(wing)*span,cos(wing)*span,
            tint(color,1.09+.17*r()),.011,WOOD,.373,.006)
       }
     }
   }
 }
 for(const [x,z,k]of [[-1.69,.485,.337],[-1.456,.183,.208],[-1.691,.883,.149],
    [-.77,.73,.114],[.484,1.569,.317],[-2.026,.354,.432],[.615,-1.03,.411],[1.74,-1.328,.516],
    [2.937,1.506,.371],[3.117,1.416,.23],[2.859,-1.332,.623],[-2.686,-1.323,.413]])fern(x,z,k,r()*6);
 b.flush();
 const wake=group(root,'발목을 스친 고사리',-1.324,floor(-1.324,.396),.396);
 const frond=new Blocks(wake,material,'반동',0);
 for(let i=0;i<7;i++){
   const w=.061-.003*i;
   frond.brick(-i*.018,i*.035,0,.022,.046,.018,0x7d762a,WOOD,true);
   for(const side of [-1,1]){
     frond.blade(-i*.018,i*.035,0,.035,.057,.742+.64*side,w*side,w,
       choose(green,.141+i*.124),.016,WOOD,.466,.008)
   }
 }
 frond.flush();
 const track=group(root,'돌아온 길'),print=new Blocks(track,material,track.name,0);
 impression(print,0,0,0,'wolf',.212,'moss',.007);
 print.flush();track.visible=false;
 const paths=Array.from({length:23},()=>{
   const m=track.clone();root.add(m);return m
 });
 let number=0;
 function step(x,z,yaw){
   const m=paths[number++%paths.length];m.visible=true;
   m.position.set(x,floor(x,z),z);
   m.rotation.y=yaw+PI
 }
 function frame(t,u){
   const pull=smooth(3,3.493,u)*smooth(4.78,4.168,u),dt=max(0,u-4.174);
   wake.rotation.z=.117+.071*sin(3.34*t)+.677*pull-.37*sin(dt*14.37)*Math.exp(-2.51*dt);
   wake.rotation.x=.214+.39*pull+.033*sin(2.26*t)
 }
 return {step,frame}
}
