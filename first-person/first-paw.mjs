import {westGrass} from './west-grass.mjs';
import {softEarth} from './soft-earth.mjs';
import {pressedReed} from './dry-reed.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {bed,impression} from './earth-signs.mjs';
import {sin,cos,PI,max,min,smooth,bank,noise,floor,hypot,mix,grid} from './land.mjs';
import {WOOD,GRASS,tint} from './blocks.mjs';

// The inner cover and the comparison slip use exactly the graphic of
// the three-toed right forepaw shown in the original pad question.
export function pawStudy(box,x,y,z,pitch){
 StoryArt.paw({fillRect(u,v,w,h){
   box(x+pitch*(u+w*.5),y-pitch*(v+h),z,pitch*w,pitch*h,.0017,0x714127)
 }},'moon')
}
export function cover(ctx,root){
 const {node,box,finish}=ctx.brush(root,'진흙 위에 맞춰 든 속표지');
 box(0,-.182,-.026,.301,.372,.033,0x632e1c);
 box(-.146,-.181,-.021,.023,.37,.049,0x401e16);
 box(.002,-.173,-.009,.281,.354,.023,0xb58645);
 box(.002,-.167,.002,.278,.344,.008,0xf5d59a);
 box(-.129,-.172,.008,.011,.352,.003,0xd3a96c);
 for(let j=0;j<4;j++){
   box(-.132,-.133+.087*j,.012,.022,.007,.009,0x90512f);
   box(-.132,-.128+.087*j,.014,.023,.003,.007,0xe6ad57)
 }
 pawStudy(box,.021,.03,.007,.01023);
 for(let i=0;i<3;i++)box(.004,-.117-.009*i,.007,.144-i*.029,.003,.002,0xab7942);
 box(.086,-.203,-.011,.021,.044,.005,0xaa331c);
 return {node:finish(),hold:glove(ctx,node,-1)}
}
// Follow the westward line on this seed. The last print can stop at the
// water's edge. It never hangs over the cliff or sits on air above a step.
function line(x,z){
 let best=-1,chosen=[];
 for(const a of [0,.163,-.163,.31,-.31,.504,-.504,.68,-.68]){
   const trail=[],angle=-PI/2+a;
   let score=0;
   for(let i=-1;i<=4;i++){
     const side=i%2?.222:0,k=i*.829;
     const u=x+k*sin(angle)+side*cos(angle),v=z-k*cos(angle)+side*sin(angle);
     const h=bed(u,v);
     if(bank(u,v)<.37||h<=0)continue;
     if(i>0)score+=2-.73*Math.abs(bed(x,z)-h);
     trail.push({x:u,z:v,yaw:angle,i})
   }
   if(score>best){best=score;chosen=trail}
 }
 return chosen
}
function soil(b,path,r){
 b.reset();
 for(const p of path){
   let h=bed(p.x,p.z);
   p.flat=p.i?.217:.273;
   for(let j=0;j<16;j++){
     const a=j*PI/8;
     h=max(h,bed(p.x+sin(a)*p.flat,p.z+cos(a)*p.flat))
   }
   p.y=h+.027
 }
 const step=grid/4;
 const bound=k=>{
   const v=path.map(p=>p[k]);
   return [floor((min(...v)-1.185)/step)*step,max(...v)+1.185]
 };
 const [west,east]=bound('x'),[north,south]=bound('z');
 // Keep a single washed-out rut instead of isolated platforms. Its
 // edges follow the same voxel steps as the meadow, including bridges.
 const cells=new Map();
 for(let u=west;u<east;u+=step)for(let v=north;v<south;v+=step){
   const x=u+step*.5,z=v+step*.5,base=bed(x,z);
   if(base<=0)continue;
   let m,near=Infinity;
   for(const p of path){
     const d=hypot(x-p.x,z-p.z);
     if(d<near){m=p;near=d}
   }
   const dz=cos(m.yaw)*(x-m.x)+sin(m.yaw)*(z-m.z);
   const along=sin(m.yaw)*(x-m.x)-cos(m.yaw)*(z-m.z);
   const edge=min(near,hypot(dz,max(0,Math.abs(along)-.39)));
   const width=.357+.44*noise(x*2.67,z*2.67)+r()*.119;
   if(edge>width)continue;
   const flat=near-m.flat;
   let h=base+.011;
   if(flat<.314){
     const ramp=smooth(.314,.064,flat);
     h=ramp===1?m.y-.003:max(h,mix(h,m.y-.003,ramp))
   }
   const patch=noise(x*5.316,z*5.316);
   const dark=tint(0x77452c,.91+.211*patch+.06*r());
   const mid=tint(0x825333,.87+.172*patch+.09*r());
   const colour=edge>width-.111?tint(0x825a38,.939+.17*r()):flat<.036?dark:mid;
   if(h-base>.014)b.brick(x,base-.117,z,step,h-base+.117,step,colour,WOOD);
   else b.cap(x,h,z,step,step,colour,WOOD);
   cells.set(u*2048+v,h)
 }
 for(const p of path){
   const side=r()<.5?-1:1;
   for(let j=0;j<21;j++){
     const a=j<11?j*2.396:side*PI*.5+.063*j+.086*r();
     const d=p.flat+.063+r()*.232,u=p.x+sin(a)*d,v=p.z+cos(a)*d;
     const top=cells.get(floor(u/step)*step*2048+floor(v/step)*step);
     if(!top)continue;
     b.local(u,top,v,a);
     b.brick(0,-.047,0,.023+r()*.071,.05+r()*.021,.02+r()*.064,j%4?0x57352a:0x9c6137,WOOD);
     if(j%5===2)b.brick(.013,.014,0,.011,.007,.077,j%3?0xd6a443:0xc39a62,WOOD,true)
   }
 }
 b.reset()
}
export function firstPaw(b,x,z,r){
 const ctx=fieldBrush(b.material),root=b.node;
 const path=line(x,z);
 const mid=path.find(a=>!a.i);
 const yaw=-mid.yaw,ux=cos(yaw),uz=-sin(yaw),vx=sin(yaw),vz=cos(yaw);
 soil(b,path,r);
 for(const p of path){
   const main=!p.i,h=p.y;
   impression(b,p.x,p.z,p.yaw,p.i%2?'tiger':'moon',main?.469:.351,main?'red':'wet',h)
 }
 const y=mid.y;
 b.reset();
 for(let i=0;i<67;i++){
   const s=i%2?1:-1,w=s*(.613+.79*r()),d=.64-r()*3.87;
   const u=x+w*ux+d*vx,v=z+w*uz+d*vz;
   const h=bed(u,v);
   if(h<=0)continue;
   const a=PI*2*r();
   b.blade(u,h-.04,v,.062,.166+.337*r(),a,.161*cos(a),.104*sin(a),i%3?0x9d9135:0x888735,.069,GRASS,.383);
   if(i%5===2){
     b.brick(u,h-.039,v,.018,.221,.021,0x677534,GRASS,true,.044);
     b.brick(u,h+.164,v,.078,.028,.051,0xfff4ce,GRASS,true,.044);
     b.brick(u,h+.164,v,.046,.029,.069,0xfffbdf,GRASS,true,.044);
     b.brick(u,h+.189,v,.032,.016,.032,0xe9aa28,GRASS,true,.044)
   }
 }
 const main={x,y,z,yaw,h:.861,radius:.677,fov:48.6,press:.713,bias:.412};
 const study={...main,h:1.03,radius:.984,fov:45.2,bias:.206};
 const next=path.find(p=>p.i===2)||path.find(p=>p.i===1)||mid;
 const last={x:next.x,y:bed(next.x,next.z)+.067,z:next.z,yaw:yaw+.341,h:1.191,radius:2.183,fov:54.84,press:.54,bias:.363};
 root.userData.inspect=[main,study,last];
 const ooze=softEarth(b,mid),fringe=westGrass(b,mid,r);
 if(fringe.available)last.fringe=fringe.site;
 const {node,hold}=cover(ctx,root);
 const grass=pressedReed(ctx,node);
 grass.position.set(-.095,.014,.014);grass.rotation.z=.035;grass.scale.setScalar(.907);
 return (s,clock)=>{
   fringe.frame(s,clock);
   const m=s.tale.modal;
   ooze(m,s.tale.q.read.includes('first'));
   node.visible=m?.node?.id==='first'&&m.solved&&m.at===0;
   if(!node.visible)return;
   grass.visible=!!s.tale.q.grassMark;
   const t=m.time,k=smooth(.057,.814,t);
   const w=-.713+.301*k,d=.224-.119*k;
   node.position.set(x+ux*w+vx*d,y+.083+.139*k+.004*sin(2.03*t),z+uz*w+vz*d);
   node.rotation.set(-.779-.021*sin(3.11*t)-.293*(1-k),yaw-.203,.104+.26*(1-k),'YXZ');
   hold(-.132,-.137,.014,1,-.196,.822);
   if(!m.unfold&&t>.373){m.unfold=true;MarshAudio.play('oilWipe',-.473)}
 }
}
