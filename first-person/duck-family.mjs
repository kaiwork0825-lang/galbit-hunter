import {T} from '../art/hunter/voxel.mjs';
import {PI,sin,cos,abs,min,max,mix,hypot,atan2,clamp,smooth,damp,angle} from './land.mjs';

// In the lee of the first bridge and in the two outer bays. The tighter
// stretch behind the bridge pier has reeds to its north and a rope to the east.
// Coordinates in the survey are pixels. The steering radii below are metres.
const pools=[[143,408,1.64,1.24],[358,438,3.5,1.94],[861,219,3.6,2.37]]
 .map(([x,y,w,h])=>({x:x/8,z:y/8,w,h}));
const pulse=(t,mid,width)=>smooth(width,0,abs(t-mid));
const sides=[-1,1];

// Five little patches of water, in one draw. This leaves every gameplay
// ripple and both large swimmers' bow waves free, even when all five feed.
function wakes(view){
 const plane=new T.PlaneGeometry(72,104).rotateX(-PI/2).translate(0,0,-15);
 const flow=new T.InstancedBufferAttribute(new Float32Array(5*4),4);
 plane.setAttribute('flow',flow.setUsage(T.DynamicDrawUsage));
 const sheet=new T.InstancedMesh(plane,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{skyColor:view.uniforms.skyColor,light:{value:1}},
  vertexShader:`
    attribute vec4 flow;
    varying vec2 local;
    varying vec2 delta;
    varying vec2 state;
    void main(){
      vec4 point=instanceMatrix*vec4(position,1.);
      local=position.xz;
      delta=point.xz-flow.xy;
      state=flow.zw;
      gl_Position=projectionMatrix*modelViewMatrix*point;
    }`,
  fragmentShader:`
    uniform vec3 skyColor;
    uniform float light;
    varying vec2 local;
    varying vec2 delta;
    varying vec2 state;
    void main(){
      float speed=state.y;
      float back=11.-local.y;
      float run=21.+speed*49.;
      float spread=.29*back+5.7*smoothstep(0.,11.,back);
      float width=1.2+.024*max(0.,back)+min(3.,.62*fwidth(local.x));
      float distanceToRim=abs(local.x)-spread;
      float crest=1.-smoothstep(0.,width,abs(distanceToRim));
      float trough=1.-smoothstep(0.,width,abs(distanceToRim+1.4*width));
      float wake=(crest-.63*trough)*smoothstep(1.,9.,back)*(1.-smoothstep(9.,run,back))*speed;
      float shade=1.-smoothstep(.49,1.36,length(local*vec2(.104,.065)));
      float radius=length(delta);
      float ring=1.-smoothstep(.0,.018+min(.034,fwidth(radius)),abs(radius-.31*state.x));
      ring*=smoothstep(0.,.22,state.x)*(1.-smoothstep(.24,1.,state.x));
      float glint=.41*wake+.32*ring-.48*shade;
      gl_FragColor=vec4(skyColor*(glint>0.?vec3(.93,1.,.98):vec3(.13,.21,.23)),abs(glint)*light);
    }`
 }),5);
 sheet.name='오리 가족의 잔물결';sheet.visible=false;sheet.frustumCulled=false;
 sheet.instanceMatrix.setUsage(T.DynamicDrawUsage);view.scene.add(sheet);view.skipReflection.push(sheet);
 return {sheet,flow}
}

export function duckFamily(view,game,emit){
 const {s,c}=game;
 const {sheet,flow}=wakes(view);
 const family=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({transparent:true}),216);
 family.name='오리 가족';family.visible=false;family.frustumCulled=false;family.count=0;
 family.instanceMatrix.setUsage(T.DynamicDrawUsage);view.scene.add(family);
 const birds=[.0205,.0117,.011,.0115,.0109].map((k,i)=>({k,i}));
 const hen=birds[0],data=family.userData;
 const drops=Array.from({length:3},()=>new T.Vector3());
 data.chicks=birds.slice(1);data.state='hidden';
 const pose=new T.Object3D(),body=new T.Matrix4(),neck=new T.Matrix4(),part=new T.Matrix4(),color=new T.Color();
 const dark=0x422a27,black=0x221925,buff=0xfde4a7,cream=0xfff0cc,rust=0x965332,down=0xffcc59;
 function matrix(x,y,z,pitch=0,yaw=0,roll=0,k=1){
   pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,roll,'YXZ');pose.scale.setScalar(k);
   pose.updateMatrix();return pose.matrix
 }
 function box(x,y,z,w,h,d,col,pitch=0,roll=0){
   pose.position.set(x,y,z);pose.rotation.set(pitch,0,roll);pose.scale.set(w,h,d);pose.updateMatrix();
   family.setMatrixAt(family.count,pose.matrix.premultiply(part));
   family.setColorAt(family.count++,color.setHex(col))
 }
 function plumage(flick){
   box(0,0,0,11,7,20,0xa47049);
   box(0,.4,6,9,7.6,11,0xb17a4d);
   box(0,-.7,9,7,5.6,6,0xc89661);
   box(0,3,-1,9,4,14,0x865337);
   box(0,4,-1,7,3,12,0x744933);
   box(0,1,-10,8,5,5,0x46312c);
   box(0,2.4,-13,7,2.3,6,dark,.21+flick);
   box(0,3.4,-11,5,1.3,6,0x8b5e43,.19+flick);
   for(const a of sides){
     // Cream-edged coverts, dark flight feathers and a flash of green.
     box(a*5.3,1,-2,2.6,5,15,0x593732);
     box(a*4.6,3.1,-1,2.8,2.6,12,0xa67857,0,-a*.19);
     box(a*6.11,1,-6,1.6,2.9,7,0xf8e8be);
     box(a*6.5,1,-6.5,1.16,2,5.8,0x247568);
     box(a*6.1,2.3,1.5,1.39,2.1,7,0x81513a);
     box(a*5.18,1,6,1.42,3.8,5,0xc49160);
     for(let i=0;i<3;i++)box(a*5.94,3.94,i*3.5-4,1.18,.82,1.81,0xc39567,-.29);
     for(let i=0;i<3;i++)box(a*5.94,1.2+.61*(i%2),i*1.36+4.55,.42,1.54,.85,0x74422d,.36)
   }
 }
 function fluff(i){
   const brown=i===3?0x633527:i===2?0x754328:0x835332;
   box(0,.05,0,10,7,13,down);
   box(0,.23,3,8,7.5,10,0xffdd7e);
   box(0,2,-2,9,6,10,brown);
   box(0,4,-1,6,3,9,0x94582e);
   box(0,1.8,-7,6,4,4,brown,.24);
   box(0,2.9,-8,4,2,4,0xffcf5b,.38);
   for(const a of sides){
     box(a*4.5,1,-1,2.4,4.5,8,brown);
     box(a*4.97,2.12,-2.42,1.89,2.8,3.87,0xffdf71);
     box(a*3.65,4.4,-1,1.6,1.5,5,0x643f31)
   }
 }
 function head(young,blink,open){
   const face=young?down:buff,cap=young?0x6c3a21:dark;
   box(0,0,0,8.4,7.8,8.4,face);
   box(0,0,2.3,7,6.9,5,face);
   box(0,3.72,-.5,7.5,2.09,7.2,cap);
   box(0,4.49,-.74,5.7,1.42,5.6,young?0x87522e:0x5a3c31);
   box(0,.5,-3.58,7.75,5.5,3,cap);
   if(!young)box(0,-2,-.1,7,3.2,9.4,cream);
   for(const a of sides){
     box(4.19*a,.35,-.26,.74,1.52,8.6,cap,-.07);
     box(4.21*a,1.78,.4,.83,1.33,7.67,young?0xffe480:cream,-.07);
     if(!young)box(4.21*a,-1.29,-1.6,.79,1.14,5.4,0xaf7952,.17);
     box(4.53*a,.42,2.04,.88,2.2-1.85*blink,2.1,0x1f1420);
     if(blink<.45)box(5*a,.92,2.49,.24,.64,.63,0xfff6cb)
   }
   const length=young?3.18:5.96;
   box(0,-.89,4.14+length*.5,4.64,1.44,length,young?0xd46c29:0x31272c,.08);
   box(0,-1.12,3.94+length,4.21,1.25,1.63,young?0xc65b27:0xffc52c,.07);
   box(0,-1.91-open*.66,4.05+length*.5,4.2,.88,length+.36,young?0x974023:black,.074+open*.18)
 }
 function draw(a,t){
   const {i,k,x,z,yaw,v,dip}=a,young=i>0,power=min(1.18,v*1.86);
   const stroke=a.paddle+i*2.7,breathe=t*3.8+i*1.65;
   const bob=.19*sin(breathe)+.11*power*sin(stroke*2);
   const pitch=.405*dip+.029*sin(breathe)-.036*power;
   const roll=.056*sin(stroke)*power-.088*a.turn;
   body.copy(matrix(x-hen.x,(young?2:2.2)*k+bob*k-family.position.y,z-hen.z,pitch,yaw,roll,k));
   part.copy(body);
   if(young)fluff(i);else plumage(.06*sin(stroke+.6)+.18*pulse(breathe%17,4,.84));
   const lift=pulse(t-a.lift,.23,.23),tilt=(young?.26:.16)+dip*.956+.16*power-.19*lift;
   const look=(1-dip)*(.32*sin(breathe*.67)+.14*cos(breathe*1.01)+a.turn*.42);
   const reach=(young?4.6:8.9)+.25*sin(stroke*2-.6)*power+1.05*a.fear;
   neck.multiplyMatrices(body,matrix(0,1.29,young?4:6,tilt,.54*look));
   part.copy(neck);
   box(0,reach*.43,0,6.13,reach+1.7,6.56,young?0xffda64:0xa57651);
   if(!young){
     box(0,reach*.62,-2.38,4.3,reach,2.42,0x55312b);
     box(0,reach*.72,1.61,5.72,reach*.66,4.18,cream)
   }
   // The head stays level as the collar reaches forward. During feeding
   // the crown remains above water, then the bill lifts to swallow.
   const nod=.07*sin(breathe*.87)+.045*sin(stroke*2)*power-.37*lift;
   part.multiplyMatrices(neck,matrix(0,reach,1,nod+.64*dip-tilt-pitch,.56*look,-.15*look));
   const blink=pulse((t+i*.79)%(3.64+i*.19),2.16,.085);
   head(young,blink,pulse(t-a.voice,.084,.14)+.36*dip*(1+sin(t*25)));
   if(a.strike){
     a.strike=false;
     const point=pose.position.set(0,-1.65,young?7:10).applyMatrix4(part);
     a.mx=point.x+hen.x;a.mz=point.z+hen.z;a.ring=t
   }
   if(!young&&t-a.lift<.44){
     const d=t-a.lift;
     for(let j=0;j<drops.length;j++){
       if(d<=j*.061)drops[j].set(.94*sin(j*2.4),-2.2,9.52).applyMatrix4(part).add(family.position)
     }
     // Once the drops leave the bill they no longer move with the head.
     part.identity();
     for(let j=0;j<drops.length;j++){
       const dt=d-j*.061,p=drops[j],y=p.y-4.905*dt*dt;
       if(dt>0&&y>0)box(p.x-hen.x,y-family.position.y,p.z-hen.z,.013,.023,.013,0xd8f4df)
     }
   }
   const scale=young?k*.76:k;
   sheet.setMatrixAt(i,matrix(x,.006,z,0,a.trail,0,scale));
   flow.setXYZW(i,a.mx,a.mz,min(1,(t-a.ring)*1.48),min(1,v*1.89))
 }

 // Sample by distance rather than time, so stopping for a mouthful of
 // duckweed doesn't compress the whole line into the mother's tail.
 const path=Array.from({length:48},()=>({})),gap=.04;
 let pool,prev=-1,shots,lastX,lastZ,phase,age,lap,alert,escapeX,escapeZ,callAt,turnAt,tip;
 function enter(p){
   pool=p;phase=-.2;age=lap=0;alert=callAt=turnAt=-10;
   const x=p.x+.51,z=p.z-.17;
   tip=0;escapeX=x;escapeZ=z;
   for(let j=0;j<path.length;j++){
     Object.assign(path[j],{x:x-j*gap*sin(.34),z:z-j*gap*cos(.34),yaw:.34})
   }
   for(const a of birds){
     const i=a.i,point=path[i?14+8*(i-1):0];
     Object.assign(a,{x:point.x+.1*sin(i*2.38),z:point.z,
       v:.34,yaw:.34,trail:.34,paddle:0,turn:0,fear:0,dip:0,voice:-10,strike:false,
       lift:-10,mx:x,mz:z,ring:-10})
   }
 }
 function swim(a,tx,tz,speed,dt,heading){
   const x=tx-a.x,z=tz-a.z,d=hypot(x,z);
   const dir=atan2(x,z);
   const want=a.i?heading+clamp(angle(dir-heading),-1.14,1.14)*smooth(.06,.28,d):dir;
   const turn=clamp(angle(want-a.yaw),-1,1)*(a.i?1:smooth(.02,.18,d));
   a.turn=damp(a.turn,turn,8,dt);
   a.yaw=angle(a.yaw+turn*4.55*dt);
   const forward=(x*sin(a.yaw)+z*cos(a.yaw))/max(d,.001);
   const target=min(speed,d*(a.i?6:2.85))*(a.i?1:smooth(-.35,.93,forward));
   a.v=damp(a.v,target,6,dt);a.paddle+=(3+11*a.v)*dt;
   a.trail=angle(a.trail+angle(a.yaw-a.trail)*(1-Math.exp(-dt*5.2)));
   const bearing=a.i?dir:a.yaw,move=a.i?target:a.v;
   a.x+=move*dt*sin(bearing);a.z+=move*dt*cos(bearing)
 }
 function steer(dt,t,feed){
   const {x,z,w,h}=pool;
   // Accelerate into the open side of the pool. Ducklings close up and
   // follow the hen's wake, each steering at its own pace.
   phase+=dt*(.53+.066*sin(.75*t))*(1-feed*.93)*(1-hen.fear);
   const tx=x+min(1.79,w*.346)*cos(phase),tz=z+min(1.2,h*.75)*sin(phase);
   swim(hen,mix(tx,escapeX,hen.fear),mix(tz,escapeZ,hen.fear),.53+.71*hen.fear,dt);
   if(pool===pools[0])hen.x=min(x+1.12,hen.x);
   let last=path[tip],tail=hypot(hen.x-last.x,hen.z-last.z);
   if(tail>=gap){
     tip=(tip+path.length-1)%path.length;
     const point=path[tip];
     point.x=mix(last.x,hen.x,gap/tail);point.z=mix(last.z,hen.z,gap/tail);point.yaw=hen.yaw;
     tail-=gap
   }
   for(const a of data.chicks){
     const i=a.i,k=(tip+14+8*(i-1))%path.length;
     const b=path[k],p=path[(k+path.length-1)%path.length],f=tail/gap;
     const q=b.yaw+angle(p.yaw-b.yaw)*f;
     const side=(i%2?1:-1)*(.15+.085*sin(1.39*t+i))*(1-.74*a.fear);
     const spread=feed*.72*(1-hen.fear),fan=i*.91-2.27+.27*sin(t*1.7+i);
     const gx=mix(mix(b.x,p.x,f)+side*cos(q),hen.x-.75*sin(hen.yaw+fan),spread);
     const gz=mix(mix(b.z,p.z,f)-side*sin(q),hen.z-.75*cos(hen.yaw+fan),spread);
     swim(a,gx,gz,.82+.62*a.fear,dt,q)
   }
   // Share the displacement between neighbours through the inside of a
   // turn. The heavier parent keeps her course.
   for(let pass=0;pass<3;pass++)for(let i=1;i<birds.length;i++){
     const a=birds[i];
     for(let j=0;j<i;j++){
       const b=birds[j],dx=a.x-b.x,dz=a.z-b.z,d=hypot(dx,dz);
       const room=(j?.26:.47)-d;
       if(room<=0)continue;
       const push=room*(j?.5:1)/max(.0001,d);
       a.x+=dx*push;a.z+=dz*push;
       if(j){b.x-=dx*push;b.z-=dz*push}
     }
     if(pool===pools[0]){
       a.x=clamp(a.x,x-w-.48,x+w*.8);
       a.z=clamp(a.z,z-h-.18,z+h+.26)
     }
   }
 }
 return (t,night,rain)=>{
   const delta=t-prev,reset=prev<0||delta<0||delta>.6||hypot(s.x-lastX,s.z-lastZ)>7;
   const shot=!reset&&shots<s.shots;
   prev=t;shots=s.shots;lastX=s.x;lastZ=s.z;
   if(reset||pool&&hypot(s.x-pool.x,s.z-pool.z)>15)pool=null;
   const light=smooth(.65,.19,night)*smooth(.92,.54,rain);
   family.visible=sheet.visible=false;data.state='hidden';family.count=0;
   if(!light||c.tutorial){pool=null;return}
   if(!pool){
     const p=pools.find(b=>hypot(s.x-b.x,s.z-b.z)<14);
     if(!p)return;
     enter(p)
   }
   const dt=reset?0:delta;
   const range=hypot(s.x-pool.x,s.z-pool.z);
   const heard=dt>0&&dt<.26&&!c.awaitDeparture&&!c.journey.busy&&range<9;
   function sound(a,name,gain){
     if(heard){emit(name,a.x,a.z,gain);a.voice=t}
   }
   const safe=s.crouch||s.track?1.22:2.02+s.run*1.96;
   if(shot||birds.some(a=>hypot(a.x-s.x,a.z-s.z)<safe)){
     if(t>alert||t>turnAt&&(shot||hypot(hen.x-s.x,hen.z-s.z)<1.42)){
       const away=atan2(pool.x-s.x,pool.z-s.z)+.42*sin(t+1.9);
       const east=pool===pools[0]?.86:pool.w;
       escapeX=pool.x+min(east,pool.w*sin(away));escapeZ=pool.z+pool.h*cos(away);
       turnAt=t+1.5;
       if(t>callAt){sound(hen,'hen',1.13);callAt=t+8}
     }
     alert=max(alert,t+(shot?7.2:3.8))
   }
   const flee=t<alert;
   const old=age;
   age+=dt;
   if(age>14.98+2.6*sin(lap*.94)){age=0;lap++}
   const hit=at=>old<at&&at<=age;
   const feed=smooth(1.86,2.72,age)*smooth(5.93,4.58,age);
   if(!flee&&t>callAt){
     if(hit(.84))sound(hen,'hen',.88);
     if(hit(1.52)||hit(2.25)||hit(7.03))sound(birds[1+(lap+(age|0))%4],'peep',.85)
   }
   for(const a of birds){
     a.fear=damp(a.fear,flee?1:0,flee?8:1.25,dt);
     const u=age-(a.i?2.46+(a.i*1.63+lap*1.39)%6.52:2.28);
     const dip=smooth(0,.51,u)*smooth(1.68,1.08,u)*(1-a.fear);
     if(dip>.68&&a.dip<=.68){
       a.strike=true;
       if(!a.i||a.i===2)sound(a,'dabble',a.i?.8:.97)
     }
     if(dip<.22&&a.dip>=.22)a.lift=t;
     a.dip=dip
   }
   const steps=Math.ceil(dt*40);
   for(let n=0;n<steps;n++)steer(dt/steps,t,feed);
   data.state=flee?'flee':hen.dip>.2?'feed':'swim';
   family.position.set(hen.x,.046,hen.z);
   for(const a of birds)draw(a,t);
   family.material.opacity=light*smooth(14,10,range);
   sheet.material.uniforms.light.value=family.material.opacity;
   family.visible=sheet.visible=family.material.opacity>.001;
   family.instanceMatrix.needsUpdate=family.instanceColor.needsUpdate=true;
   sheet.instanceMatrix.needsUpdate=flow.needsUpdate=true;
   if(range<6&&family.visible&&(hen.dip>.1||hen.v>.67))view.waterMotion(t)
 }
}
