import {T} from '../art/hunter/voxel.mjs';
import {tint} from './blocks.mjs';
import {abs,clamp,cos,floor,hash,height,hypot,max,min,rng,sin,smooth,tau} from './land.mjs';

// A close look into a firepit should still show the cut ends, cracked bark
// and ash below the flame. This part survives when the last embers die.
export function hearth(b,x,z,y,cold){
 const rand=rng(3753),ring=[0x817367,0x655c58,0x584e4e,0x908074,0x6e625b];
 b.local(x,y,z);
 b.brick(0,-.13,0,1.16,.169,1.14,0x382a28);
 b.brick(0,.038,0,.93,.015,.92,0x251d22);
 for(let i=0;i<14;i++){
   const a=i*tau/14,r=.686+.046*rand(),w=.27+rand()*.063,h=.145+.121*rand();
   const c=ring[i%ring.length],d=.232+rand()*.087;
   b.local(x+sin(a)*r,y,z+cos(a)*r,a+.27*(rand()-.5));
   b.brick(0,-.18,0,w,.18+h*.74,d,tint(c,.8));
   b.brick(.012,h*.7,-.007,w*.86,h*.29,d*.87,c);
   b.brick(-.011,h*.981,0,w*.55,.027,d*.53,tint(c,1.13));
   if(i%2===0)b.brick(-w*.43,-.04,d*.44,.132,.123,.117,tint(c,.7))
 }
 b.local(x,y,z);
 for(let i=0;i<52;i++){
   const a=rand()*tau,d=.09+rand()*.465,w=.045+.113*rand();
   b.brick(sin(a)*d,.012,cos(a)*d,w,.04+rand()*.082,w*.83,
     [0x383036,0x534343,0x252027,0x78655b,0x543c35][i%5])
 }
 for(let j=0;j<4;j++){
   const yaw=j<2?.32:1.91,off=(j%2?1:-1)*(j<2?.243:.267),base=j<2?.074:.221;
   const len=1.09-.075*rand();
   b.local(x+off*sin(yaw),y+base,z+off*cos(yaw),yaw);
   b.brick(0,0,0,len,.161,.106,0x43292a);
   b.brick(0,.028,0,len-.018,.103,.17,cold?0x33262a:0x542921);
   for(const sign of [-1,1]){
     const end=sign*len/2;
     b.brick(end,.018,0,.015,.128,.091,0x8d5131);
     b.brick(end,.037,0,.017,.089,.125,0x8d5131);
     b.brick(end,.045,0,.022,.073,.068,0x562e23);
     b.brick(end,.071,.025,.024,.014,.065,0x331e22);
     for(let i=0;i<8;i++){
       const u=(i+.5)/8-.5;
       b.brick(u*len,.137,.036*sign,len/8-.009,.026+rand()*.018,.068,
        i>1&&i<6?0x281f24:i%3===0?0x573127:0x402123);
       b.brick(u*len,.041,.084*sign,len/8-.012,.042+rand()*.04,.014,i%2?0x422721:0x281f24)
     }
   }
 }
 b.local(x,y,z)
}

// One shared instance buffer for all camps. Each plume is sampled from
// the fuel upward. Higher slices respond to earlier gusts at the base.
export function campfires(view){
 const lastBurst=new WeakMap();
 const box=new T.BoxGeometry(),dummy=new T.Object3D(),colour=new T.Color();
 function batch(name,limit,opacity=1){
   const mat=new T.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1});
   const m=new T.InstancedMesh(box,mat,limit);
   m.name=name;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;
   m.frustumCulled=false;view.scene.add(m);return m
 }
 const flames=batch('불길과 숯불',2600),flecks=batch('불티',600),haze=batch('피어오르는 연기',200,.085);
 const lamp=new T.PointLight(0xff923e,0,4.7,2);
 view.scene.add(lamp);
 const batches=[flames,flecks,haze];
 view.skipReflection.push(haze);
 const palette=[0xbe2b12,0xf1470b,0xff6910,0xff8a11,0xffad18,0xffd232,0xffe85b,0xfff594,0xffffcb];
 let x,y,z,phase,wind,ageOfFire,heat=1,scale=1;
 function block(m,u,v,w,width,h,d,c,rx=0,ry=0,rz=0){
   if(m.count>=m.instanceMatrix.count)return;
   dummy.position.set(x+u*scale,y+v*scale,z+w*scale);dummy.rotation.set(rx,ry,rz);
   dummy.scale.set(width*scale,h*scale,d*scale);dummy.updateMatrix();
   m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,colour.setHex(c))
 }
 function plume(i,angle,reach,radius,length,temperature){
   const seed=7.13*i,ox=sin(angle)*reach,oz=cos(angle)*reach;
   const pulse=phase*(5.1+1.8*hash(i,44))+seed;
   const spread=smooth(.04+reach*.8,.45+reach*.8,ageOfFire);
   if(!spread)return;
   const tall=length*heat*spread*(.87+.17*sin(pulse)+.106*sin(pulse*1.74+seed)+.065*sin(phase*3.43));
   const step=.046,levels=Math.ceil(tall/step);
   for(let j=0;j<levels;j++){
     const f=j*step/tall,q=f*f,k=phase*6.3-6.7*f+seed;
     const roll=sin(k+.73*sin(k*.7)),turn=cos(k*.84);
     const lift=smooth(.08,.88,f);
     const dx=ox*(1-.21*lift)+lift*(.111*roll+.061*sin(phase*4.5-3.*f)+wind*.25);
     const dz=oz*(1-.21*lift)+lift*(.091*turn+.041*cos(phase*5.34-2.*f)+wind*.07);
     const r=radius*(1.-.47*q-.54*f)*(.92+.135*roll+.08*cos(k*1.83))+.013;
     const w=max(.026,Math.round(2*r/.028)*.028);
     const h=min(step+.001,tall-step*j+.001);
     const col=palette[clamp(floor(temperature+.76*roll-6.44*f-.3*turn),0,8)];
     // Clip the corners of wider sections. Keep the silhouette stepped,
     // including on the far side of the logs.
     const base=.19+j*step;
     block(flames,dx,base+h*.5,dz,w,h,w*.64,col);
     if(w>.063)block(flames,dx,base+h*.5,dz,w*.65,h*1.015,w*.98,col)
   }
 }
 function sparks(pot,site,dist){
   // Single light embers spiral on convection. Occasional pops throw
   // faster, heavier fragments that arc back toward the stones.
   for(let i=0;i<26;i++){
     const a=i*2.4,r=hash(i,81),life=1.1+1.65*r;
     const cycle=phase/life+hash(i,28)*7,u=cycle%1;
     if(u*life>ageOfFire||hash(i,39)>heat)continue;
     const f=a+floor(cycle)*.7,hot=1-u;
     const w=(.014+.018*r)*smooth(0,.21,hot);
     const radius=.095+.22*hash(i,21)+.16*u;
     const dx=radius*sin(f+u*2.8)+u*(.18*sin(phase*3+i)+.11+wind*1.4);
     const dz=radius*cos(f+u*2.8)+u*(.12*cos(phase*2+i)+.33*wind);
     const v=.35+u*(.77+1.38*hash(i,39))-.13*u*u;
     if(pot&&v>.67&&v<1.35&&abs(dx)<.34&&abs(dz)<.34)continue;
     const c=palette[clamp(floor(1.3+6.2*hot+.9*sin(i+phase*8)),0,7)];
     block(flecks,dx,v,dz,w,w*(1.14+.65*sin(i+phase*6)),w,c,f,phase+i,.6*sin(phase*3+f))
   }
   const no=floor(phase/1.72),age=phase-1.72*no-.53*hash(no,31);
   if(age<0||age>1.14||age>ageOfFire||hash(no,81)>heat*heat)return;
   if(dist<12&&age<.15&&lastBurst.get(site)!==no){
     lastBurst.set(site,no);
     MarshAudio.crackle(.4+.71*hash(no,84))
   }
   for(let i=0;i<9;i++){
     const t=age-hash(no,i)*.215;
     if(t<=0||t>.91)continue;
     const a=i*2.41+no,v=2.67+hash(i,no+2)*2.34;
     const rise=.285+(v-4.64*t)*t;
     if(rise<.08)continue;
     const d=.112+(.71+hash(5+i,no))*t;
     const w=(.016+.014*hash(i+4,no))*(1-.74*t);
     const c=palette[clamp(floor(8-t*8),0,7)];
     block(flecks,d*sin(a)+wind*t*.61,rise,d*cos(a),w,w*2.68,w,c,.47*sin(a),0,-Math.atan2(sin(a),v-9.28*t))
   }
 }
 // Reuse the translucent ember batch. Time each puff from its birth so
 // neither the kettle nor the flue starts with a column already in the air.
 function vapour(c,t,w,flue){
   const start=flue?5.45:2.95;
   const key=flue?'chimneyAt':'steamAt';
   if(c.upgrade?.level===(flue?5:2))c[key]=t-c.upgrade.time+start;
   const age=c[key]==null?Infinity:t-c[key];
   if(age<0)return;
   if(flue){
     x=c.p.x/8+1.17;z=c.p.y/8-5.92;
     y=max(.018,height(x-1.92,z+.8))+5.37
   }
   const count=flue?17:12,life=flue?4.8:1.76;
   const clock=t+hash(floor(x),floor(z))*9;
   for(let i=0;i<count;i++){
     const u=(clock/life+i/count)%1;
     if(u*life>age)continue;
     const s=sin(clock*1.86-4.3*u),q=u*u;
     const fade=smooth(0,.12,u)*smooth(1,.53,u);
     if(flue){
       const size=(.27+.67*u+.14*s)*fade;
       block(haze,q*(.71+3.4*w)+.27*u*s,3.9*u,.14*s+.69*u,
         size,size*.79,size,0xe2d5c5,.05*s,1.2*u)
     }else{
       const size=(.085+.16*u)*fade;
       block(haze,.137*sin(2.4*i)+u*(.105*s+w*.29),1.138+.91*u,.126+.116*cos(i*2.4)+.071*u,
         size,size*1.55,size,0xffefd7,.16*s,.48*u)
     }
   }
 }
 function burn(c,t,w,dist){
   x=c.pit?.x??c.p.x/8+2.25;z=c.pit?.z??c.p.y/8-.49;y=c.base??max(.018,height(x,z));
   phase=t+hash(floor(x),floor(z))*13;wind=w;heat=c.heat??1;
   const pot=c.level<2?0:c.upgrade?.level===2?smooth(2.31,2.78,c.upgrade.time):1;
   if(dist>25){
     for(let i=0;i<4;i++)block(flames,.13*sin(i*2.4),.36+i*.1,.13*cos(i*2.4),
       .52-i*.1,.31+.14*sin(phase*7+i),.51-i*.105,palette[6-i]);
     return
   }
   for(let i=0;i<46*heat;i++){
     const a=i*2.4,r=.192+.304*hash(7,i);
     const glow=.75+.55*sin(phase*3.17+i)+.37*sin(phase*6.-i);
     const c=glow<.27?0x741b0c:glow<.65?0xb31d04:glow<1.32?0xf54408:0xff9515;
     block(flames,sin(a)*r,.113+.022*sin(i),cos(a)*r,.043+.053*hash(i,8),.03,.059,c)
   }
   const h=1-.49*pot;
   plume(0,0,0,.157,1.1*h,8.26);
   for(let i=1;i<=5;i++)plume(i,i*2.4,.198,.099,h*(.65+.29*hash(i,7)),7.19);
   for(let i=6;i<=15;i++)plume(i,i*2.4,.306+.06*hash(i,2),.069,
     (.34+.31*hash(i,37))*(1-.23*pot),i%2?5.45:8.87);
   sparks(pot,c.p,dist);
   if(pot===1)vapour(c,t,w,false);
   for(let i=0;i<13;i++){
     const u=(i/13+phase*.297)%1;
     if(u/.297>ageOfFire)continue;
     const size=(.14+.44*u)*smooth(0,.23,u)*smooth(1,.62,u);
     const drift=u*(.33+2.3*w)+.21*sin(phase*1.22-u*4);
     block(haze,drift,.87+u*2.95,.17*cos(phase*1.24-4*u)+u*w*.65,
       size,size*.7,size*.91,0x918483,u*.47,phase*.24+i,0)
   }
 }
 return (camps,t,w,pitch)=>{

   for(const m of batches)m.count=0;
   const cabin=view.uniforms.cabin.value;
   cabin.w=0;
   let nearest=Infinity,porch=Infinity;
   for(const c of camps){
     if(!c.node.visible||!c.lit&&c.level!==5)continue;
     const dx=(c.pit?.x??c.p.x/8+2.25)-view.eye.position.x;
     const dz=(c.pit?.z??c.p.y/8-.49)-view.eye.position.z;
     const d=hypot(dx,dz);
     if(d>62)continue;
     scale=c.scale||1;
     if(c.level===5){
       vapour(c,t,w,true);
       if(d<porch){
         porch=d;
         const u=c.p.x/8-.75,v=c.p.y/8-5.12;
         cabin.set(u,max(.018,height(u,v))+1.6,v+2.49,c.upgrade?smooth(5.47,5.94,c.upgrade.time):1)
       }
     }
     if(!c.lit)continue;
     // Only embers born after ignition can already be aloft.
     if(pitch?.site===c.p)c.struckAt=t-(pitch.time-pitch.ignite);
     ageOfFire=c.struckAt<=t?t-c.struckAt:Infinity;
     burn(c,t,w,d);
     if(d<nearest){
       nearest=d;
       view.uniforms.bonfire.value.set(x,y+.49,z);
       view.uniforms.firelight.value=heat*smooth(0,.48,ageOfFire)*
         (.94+.063*sin(phase*6.6)+.04*sin(phase*11.3)+.049*sin(phase*3.43))
     }
   }
   if(nearest===Infinity)view.uniforms.firelight.value=0;
   lamp.position.copy(view.uniforms.bonfire.value);
   lamp.intensity=view.uniforms.firelight.value*(1.4+4.6*view.uniforms.night.value);
   for(const m of batches){
     m.visible=m.count>0;
     if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
   }
 }
}
