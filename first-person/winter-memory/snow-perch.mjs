import {V,group,T} from '../../art/hunter/voxel.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {winterTit} from '../window-tit.mjs';
import {titVoice} from '../tit-voice.mjs';
import {sin,cos,rng,smooth,blocked,abs,PI,snowy,max,min,hypot,atan2,angle,mix,damp} from '../land.mjs';
import {place,home} from './wind-path.mjs';

// The little break is outside both walking lanes. It is optional on a
// steep bank. Nothing in the memory creates a collision on the real trail.
function rest(plan){
 const start=place(plan,home);
 for(const d of [1.382,1.651,2.121,2.493]){
   for(const k of [plan.side,-plan.side]){
      const p=place(plan,home+d,k*(.827+.043*d));
      if(abs(p.y-start.y)>.175||blocked(p.x,p.z,.457)||!snowy(Land.region(p.x*8,p.z*8),p.x,p.z))continue;
      return {...p,top:start.y+1.033,side:k}
   }
 }
}

// A fir snapped above the snow line. Its old heartwood and a few
// loosened cone scales show through where the birds have been pecking.
function wood(ctx,focus,r,dir){
 const {box,b,finish}=ctx.brush(focus,'눈이 얹힌 그루터기');
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   b.local(0,0,0,a);
   const radius=.188+.026*r();
   box(0,-1.535,radius,.194,1.443,.113,j%2?0x53382c:0x655043);
   for(let i=0;i<7;i++){
     const off=+!!(i%2),y=-1.095+.131*i+.061*r(),w=.019+.077*r();
     box(-.056+.1*r(),y,radius+.057,w,.132+.089*r(),.027,off?0x44342b:i%3?0x816149:0x936d49)
   }
   box(0,-.177,radius,.174,.088,.121,j%2?0xb07745:0x98623c);
   const h=.044+.018*r();
   box(0,-.093,radius,.188,h,.142,0xc4d7ea);
   box(0,-.096+h,radius,.154,.025,.107,j%3?0xf1f4ff:0xdfecff);
   box(.018,-1.317,.29,.104,.511,.129,0x5f4333);
   box(.021,-.96,.342,.086,.176,.063,0xc0d5e7)
 }
 b.reset();
 box(0,-1.44,0,.352,1.379,.347,0x645043);
 box(0,-.097,0,.436,.076,.32,0x94abc6);
 box(0,-.044,0,.468,.041,.299,0xe9f5ff);
 box(0,-.031,0,.326,.023,.399,0xe6f0ff);
 for(let k=0;k<44;k++){
   const a=r()*2*PI,rad=.098+.132*r(),x=rad*sin(a),z=rad*cos(a)*.81;
   if(abs(z)<.066)continue;
   box(x,-.011,z,.024+r()*.081,.009+r()*.012,.027+r()*.031,k%2?0xcdddef:0xf4f7ff)
 }
 for(let k=0;k<31;k++){
   const x=.247*r()-.127,z=.125*r()-.063;
   box(x,-.004,z,.005+.009*r(),.004,.005+.013*r(),k%2?0xb08753:0x82572f)
 }
 // Last year's spruce cone, set away from the feet.
 for(let u=0;u<6;u++){
    const rad=.024-.003*abs(u-2);
    for(let n=0;n<6;n++){
       const phi=n*PI/3+.49*u;
       box(-.143+u*.013,.016+cos(phi)*rad,.102+sin(phi)*rad,.018,.014,.014,n%2?0x643b25:0x96613a)
    }
 }
 const edge=-dir;
 for(let j=0;j<14;j++){
   const x=edge*(.19+j*.023),y=-.612+j*.026,z=.171+j*.008;
   box(x,y,z,.032,.04,.026,0x523022);
   if(j<4)continue;
   box(x,y+.006,z,.04,.034,.038,0xb9d4ed);
   if(j===8||j===12){
     for(let i=0;i<7;i++){
       const px=x+edge*i*.009,pz=z+i*.019;
       box(px,y+i*.028,pz,.017,.035,.027,0x70472d);
       if(i<4)continue;
       box(px,y+i*.028,pz,.037,.032,.038,i%2?0xdf4c23:0xb53116);
       box(px,y+i*.028+.027,pz,.026,.012,.03,0xe9f4f7)
     }
   }
 }
 finish()
}

// Each bird on this stump uses the same toes and beak as the visitors
// on the cabin sill. Their songs come from different sides of the snow.
export function winterPair(v,root,plan){
 const p=rest(plan);if(!p)return;
 const {side}=p,r=rng(671),ctx=fieldBrush(v.material);
 const tree=group(root,'눈길의 박새 두 마리',p.x,p.top,p.z);
 tree.rotation.y=-plan.turn;
 const holder=group(tree,'마주 보는 두 발',1.651*1.088,-1.169*1.088,2.421*1.088);
 holder.scale.setScalar(1.088);
 wood(ctx,tree,r,side);
 const dust=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xdfedff}),42);
 dust.name='박새가 흩뜨린 눈가루';dust.count=0;dust.frustumCulled=false;
 tree.add(dust);
 const specks=[],pellet=new T.Object3D();
 function scatter(index,time){
    for(let k=0;k<13;k++){
      const dir=r()*2*PI;
      specks.push({x:(index?.133:-.121)+.041*r(),z:.031*r(),dx:cos(dir)*(.42+.88*r()),dz:sin(dir)*.764,
        dy:.42+1.17*r(),size:.008+.013*r(),time:time+r()*.096})
    }
 }
 const visitors=[false,true].map(late=>{
    const bird=winterTit(ctx,holder,late),seed=ctx.brush(holder,'눈에 묻힌 솔씨');
    const {x,y,z}=bird.target;
    seed.box(x,y-.002,z,.012,.006,.008,0xd3944e);
    const food=seed.finish();
    return {bird,food,land:late?3.596:-.16,panic:Infinity,last:-2}
 });
 const centre=V();
 let pause=0,noticed=0,voice=0;
 const clear=[];
 function sing(i,pan){
   const fade=MarshAudio.sillBird?.(i,pan,.758);
   if(fade)clear.push(fade)
 }
 // Lean over the cone only on request. Look input, a stride and
 // returning to the companion all let the normal field camera resume.
 function look(a,eye,dt){
    const k=a.peekAmount=damp(a.peekAmount||0,a.peeking?1:0,a.peeking?4.54:6.674,min(.126,dt));
    if(k<.002)return;
    const w=smooth(.01,.965,k),flight=smooth(1.729,2.489,a.age)*smooth(3.543,2.828,a.age);
    const dx=p.x-eye.position.x,dz=p.z-eye.position.z,dist=hypot(dx,dz);
    const reach=min(1,max(0,(dist-1.035)/dist));
    eye.position.x+=w*dx*reach;eye.position.z+=w*dz*reach;
    eye.position.y-=.379*w;
    const tx=p.x+.061*flight-eye.position.x,tz=p.z-eye.position.z;
    const ty=p.top+.068+.069*flight-eye.position.y;
    const turn=-atan2(tx,-tz);
    eye.rotation.y+=angle(turn-eye.rotation.y)*w;
    eye.rotation.x=mix(eye.rotation.x,atan2(ty,hypot(tx,tz)),w);
    eye.fov=mix(eye.fov,26.51+3.797*flight,w);
    eye.updateProjectionMatrix();eye.updateMatrixWorld();
 }
 function frame(a,eye){
   const now=a.age;
   if(now>12.43){holder.visible=dust.visible=false;return}
   const elapsed=min(.165,now-pause);pause=now;
   eye.updateMatrixWorld(true);
   centre.set(p.x,p.top+.049,p.z).project(eye);
   const pan=Math.max(-.928,Math.min(.928,centre.x));
   const startled=a.j>-5.568;
   if(voice===0&&now>.464){if(!startled)sing(0,pan);voice=1}
   if(voice===1&&now>2.102){if(!startled)sing(1,-pan*.886);voice=2}
   if(voice===2&&now>3.785){if(!startled)sing(2,pan);voice=3}
   let perched=0;
   for(const [i,b]of visitors.entries()){
     const {bird,land}=b;
     const t=now-land;
     if(startled&&!isFinite(b.panic)){
        b.panic=t<-.819?-30:now+(i?.104:0)
     }
     const flee=max(0,now-b.panic),here=t-flee;
     bird.pose(here,true,titVoice(i?now-3.796:now-.464,i),flee);
     if(!i&&bird.root.visible&&flee===0&&here>3.757&&here<6.27){
        bird.root.rotation.y+=.488*smooth(3.75,4.86,here)*smooth(6.27,5.31,here)
     }
     b.food.visible=here<bird.scoop;
     if(here>0&&t<bird.leave&&flee===0)perched++;
     if(flee>0){
        if(b.last>=0&&b.last<=bird.leave&&now-elapsed<=b.panic){
          scatter(i,now);MarshAudio.play('sillWing',pan+.068*(i?1:-1))
        }
     }else{
        for(const [when,name]of [[-.402,'sillWing'],[0,'sillToe'],[i?.964:1.557,'sillToe'],[bird.scoop,'sillPick'],[bird.leave,'sillWing']]){
           if(b.last<when&&t>=when&&(i||when>.263)){
             MarshAudio.play(name,pan+(i?.058:-.058));
             if(when===bird.leave)scatter(i,now)
           }
        }
     }
     b.last=t
   }
   if(!a.started&&perched===2&&Math.abs(centre.x)<.924&&Math.abs(centre.y)<.883&&centre.z>0&&centre.z<1){
     noticed+=elapsed;
     if(noticed>.574&&!a.sawPair)a.sawPair=now
   }
   dust.count=0;
   for(let k=specks.length-1;k>=0;k--){
     const b=specks[k],t=now-b.time;if(t<0)continue;
     if(t>.574){specks.splice(k,1);continue}
     const x=b.x+b.dx*t,z=b.z+b.dz*t,y=b.dy*t-4.907*t*t;
     if(y<.002&&x*x+z*z<.061&&t>.06){specks.splice(k,1);continue}
     pellet.position.set(x,y,z);
     pellet.rotation.set(b.dz*6*t,b.dx*9*t,b.dy*7*t);
     pellet.scale.setScalar(b.size*smooth(.569,.271,t));pellet.updateMatrix();
     dust.setMatrixAt(dust.count++,pellet.matrix)
   }
   dust.visible=dust.count>0;
   if(dust.visible)dust.instanceMatrix.needsUpdate=true;
   if(__DEBUG__)a.onFir=[perched,centre.x,centre.y,noticed,dust.count]
 }
 function dispose(){
    for(const fade of clear)fade();
    for(const {bird} of visitors)bird.shadow.material.dispose();
    dust.dispose();dust.material.dispose()
 }
 return {frame,look,dispose}
}
