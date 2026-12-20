import {WOOD,GRASS,tint} from './blocks.mjs';
import {bed,earth,impression} from './earth-signs.mjs';
import {fieldBrush} from './field-hands.mjs';
import {sin,cos,max,PI,cell} from './land.mjs';

// Each of Moontrail's five points is a unique place, even when the day
// starts with the territory rotated. No sign depends on the cat's live AI.
export function fenSigns(b,x,z,r,block){
 const y=max(.026,bed(x,z)),root=b.node;
 const brush=fieldBrush(b.material);
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 const at=(u,v,a=0)=>b.local(x+u,y,z+v,a);
 const on=(u,v,a=0)=>b.local(x+u,bed(x+u,z+v),z+v,a);
 function leaf(u,v,a,d,c){
   on(u,v,a);
   box(0,.012,0,d,.016,d*.558,c);
   box(-.084*d,.013,0,.61*d,.017,d*.842,tint(c,.878));
   box(.17*d,.028,0,1.024*d,.009,d*.082,tint(c,1.276));
   b.reset()
 }
 function rushes(u,v,scale=1){
   const cx=x+u,cz=z+v,H=bed(cx,cz);
   for(let j=0;j<11;j++){
     const a=j*2.399+.24*r(),d=scale*(.118+.282*r()),h=scale*(.09+.317*r());
     const ink=[0x617733,0x758736,0x516428,0x83903c][j%4];
     b.blade(cx,H-.047,cz,.087*scale,h,a+.292,sin(a)*d,cos(a)*d,ink,.066,GRASS,.266)
   }
 }
 function needles(u,v,w,d,count){
   b.reset();
   for(let j=0;j<count;j++){
     const a=2.399*j,k=.1+.9*r()**.5;
     const dx=u+sin(a)*w*k,dz=v+cos(a)*d*k;
     const c=j%3?0x87592d:0xaa7734;
     earth(b,x+dx,z+dz,.11+r()*.181,.084+r()*.141,k>.67?0x71472b:0x674323,.005+.00005*j);
     on(dx,dz,r()*PI);
     box(0,.017,0,.061+r()*.146,.013,.022,c);
     box(.03,.025,.031,.053+r()*.102,.011,.014,0xc59052);
     b.reset()
   }
 }
 // Place the pad on one half-metre tread, with its rim touching but
 // never stretching over a break in the voxel terrain.
 function pad(u,v,yaw,kind='moon',soil='mud',w=.411){
   const px=cell(x+u),pz=cell(z+v),py=max(.02,bed(px,pz));
   b.reset();
   for(let j=0;j<46;j++){
     const a=2.399*j,k=.369*r()**.449;
     earth(b,px+sin(a)*k,pz+.938*k*cos(a),.079+r()*.151,.091+r()*.107,
       j%2?(soil==='wet'?0x705232:0x78502c):0x6d4b2b,.009+.0001*j)
   }
   impression(b,px,pz,yaw,kind,w,soil,py+.021);
   return {x:px,z:pz,y:py+.021,yaw:-yaw,h:.729,radius:.647,fov:43,press:.614}
 }
 function study(shots,extra){
   b.reset();root.userData.inspect=shots;
   return (c,time)=>{
     const m=c.tale.modal;
     const active=m?.node?.id==='lair'&&m.site?.x===x*8&&m.site?.y===z*8;
     if(active&&!m.paper){
       m.paper=true;
       MarshAudio.play('inscribe',-.157)
     }
     extra?.(active?m:null,time,c)
   }
 }
 return {b,x,z,y,r,root,brush,box,at,on,leaf,rushes,needles,pad,study,block}
}
