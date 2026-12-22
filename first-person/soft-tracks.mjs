import {looseStone} from './hoof-grit.mjs';
import {lengths,printLength} from './print-size.mjs';
import {stepReader} from './read-step.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {PI,abs,sin,cos,min,max,clamp,floor,ground,height,floorY,wet,footing,rng,hypot} from './land.mjs';

// The native 24-unit cuts face north on paper. Keep their toes and pads,
// including the notch on the right forepaw, at the actual scale of a step.
const ids=Object.keys(lengths),capacity=148,span=8,pixels=40;
function stamps(){
 const c=document.createElement('canvas');
 c.width=c.height=span*pixels;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 for(let i=0;i<ids.length;i++){
   const x=(i%span+.5)*pixels,y=(floor(i/span)+.5)*pixels;
   Footprints.draw(g,{x,y,dx:0,dy:-1,kind:ids[i]},24,['#ff0000','#00ff00'])
 }
 const texture=new T.CanvasTexture(c);
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.NearestFilter;
 texture.anisotropy=4;
 return texture
}

// One draw call for every impression. Each patch ends at a terrain
// riser, even when two halves of a print land on different heights.
function groundLayer(v){
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(.5,.5));
 const attr=(name,n=4)=>{
   const a=new T.InstancedBufferAttribute(new Float32Array(capacity*9*n),n);
   a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);
   return a
 };
 const cell=attr('cell'),sole=attr('sole'),type=attr('species');
 const mat=new T.ShaderMaterial({
   uniforms:{cuts:{value:stamps()},wear:{value:new T.Vector2()},skyColor:v.uniforms.skyColor,
     sun:v.uniforms.sun,zoom:v.uniforms.optics},
   transparent:true,depthWrite:false,
   vertexShader:`
   attribute vec4 cell,sole,species;
   uniform vec2 wear;
   uniform vec3 sun;
   uniform float zoom;
   varying vec2 local,offset,light;
   varying float weight,snow;
   void main(){
     vec3 world=cell.xyz+vec3(position.x,.007,-position.y);
     vec2 delta=world.xz-sole.xy;
     vec2 dir=sole.zw;
     vec2 right=vec2(-dir.y,dir.x);
     local=vec2(dot(delta,right),dot(delta,dir))*species.w;
     offset=vec2(mod(species.x,8.),7.-floor(species.x/8.));
     light=vec2(dot(sun.xz,right),dot(sun.xz,dir));
     snow=species.y;
     float age=mix(wear.y,wear.x,snow)-species.z;
     float d=distance(world,cameraPosition)/max(1.,zoom);
     weight=cell.w*(1.-smoothstep(.036,1.,age))*(1.-smoothstep(6.4,14.8,d));
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
   fragmentShader:`
   varying vec2 local,offset,light;
   varying float weight,snow;
   uniform sampler2D cuts;
   uniform vec3 skyColor;
   void main(){
     if(weight<.012||any(greaterThan(abs(local),vec2(.418))))discard;
     vec2 pos=(offset+.5+local)/8.;
     vec2 pad=texture2D(cuts,pos).rg;
     float opacity=pad.r+.38*pad.g;
     if(opacity<.026)discard;
     // A sunward side of a hollow lies in shade, the far lip catches light.
     vec2 d=light/320.;
     float edge=texture2D(cuts,pos+d).r-texture2D(cuts,pos-d).r;
     vec3 earth=mix(vec3(.134,.079,.036),vec3(.566,.409,.239),pad.g);
     vec3 ice=mix(vec3(.297,.399,.548),vec3(.847,.913,.98),pad.g);
     vec3 color=mix(earth,ice,snow)+vec3(.133,.112,.088)*edge;
     gl_FragColor=vec4(color*skyColor,weight*opacity);
   }`
 });
 const mesh=new T.Mesh(g,mat);
 mesh.frustumCulled=false;mesh.visible=false;mesh.name='눈과 진흙을 디딘 자리';
 mesh.renderOrder=1;
 v.scene.add(mesh);v.skipReflection.push(mesh);
 return (marks,wear,dirty)=>{
   mesh.visible=!!marks.length;
   mat.uniforms.wear.value.set(wear[0],wear[1]);
   if(!dirty)return;
   let j=0;
   for(const {x,z,dx,dz,area,kind,snow,depth,born,len} of marks){
     for(const [u,h,w] of area){
       cell.setXYZW(j,u,h,w,depth);
       sole.setXYZW(j,x,z,dx,dz);
       type.setXYZW(j++,ids.indexOf(kind),snow?1:0,born,24/(40*len))
     }
   }
   g.instanceCount=j;cell.needsUpdate=sole.needsUpdate=type.needsUpdate=true
 }
}

export function softTracks(v,game,cube,spray){
 const grit=looseStone();
 const {s,c}=game,wear=[0,0],marks=[],particles=[],r=rng(78921);
 let dirty=false,paint,seed,day,time=-1,px=0,pz=0;
 function scatter(x,y,z,dx,dz,snow,size,speed){
   if(speed<.58||size<.108||hypot(s.x-x,s.z-z)>8.6)return;
   const n=min(8,floor(1.3+speed*1.045+size*8));
   const force=clamp(speed*.258,.34,1);
   for(let i=0;i<n;i++){
     const side=(r()-.5)*(snow?1.36:.86),kick=(.38+.85*r())*force;
     const vx=-kick*dx-side*dz,vz=-kick*dz+side*dx;
     const radius=(.012+.024*r())*(snow?1:.71);
     particles.push({x,y,z,vx,vz,vy:(snow?1.51:1.06)*(.38+.91*r())*force,
       age:0,spin:r()*PI,radius,snow,shade:i%3});
     if(particles.length>48)particles.shift()
   }
 }
 function contact(a,x,z,yaw,right,speed){
   if(!a.alive||a.flight||!lengths[a.kind]||wet(x,z))return;
   const soil=footing(x,z,false,c.weather.wet);
   if(soil==='stone'||soil==='gravel'){
     if((a.kind==='ibex'||a.kind==='mouflon')&&hypot(x-s.x,z-s.z)<10.5)grit.kick(x,z,speed,s.time);
     return soil
   }
   const snow=soil==='snow',mud=soil==='mud';
   if(!snow&&!mud&&(soil!=='earth'||c.weather.wet<.46))return;
   // A mountainside can rise farther across half a voxel than the
   // height of a step. Reject raised walkways, not the slope itself.
   const h=height(x,z),walk=floorY(x,z);
   if(h<=0||abs(h-walk)>.135&&abs(ground(x,z)-walk)>.001)return;
   const kind=a.kind==='tiger'&&a.coat==='halfear'&&right?'moon':a.kind;
   const len=printLength(kind,a.scale),R=.772*len;
   const dx=sin(yaw),dz=cos(yaw),area=[];
   for(let i=floor((x-R)*2);i<=floor((x+R)*2);i++)
   for(let j=floor((z-R)*2);j<=floor((z+R)*2);j++){
     const u=i*.5+.25,w=j*.5+.25,y=height(u,w);
     if(y<=0||abs(y-h)>.1||wet(u,w))continue;
     const surface=footing(u,w,false,c.weather.wet);
     if(surface===soil||!snow&&(surface==='earth'||surface==='mud'))area.push([u,y,w])
   }
   if(!area.length)return;
   // The newest foot disturbs the previous impression, not a stack
   // of increasingly dark transparent decals at exactly the same spot.
   for(let i=marks.length-1;i>=0;i--){
     const old=marks[i];
     if((old.x-x)**2+(old.z-z)**2<(.184*(old.len+len))**2){marks.splice(i,1);break}
   }
   const depth=(snow?.926:mud?.88:.57)*min(1,.52+len*1.71+speed*.048);
   marks.push({x,z,dx,dz,len,area,kind,snow,depth,when:s.time,born:wear[snow?0:1]});
   if(marks.length>capacity)marks.shift();
   scatter(x,h,z,dx,dz,snow,len,speed);
   dirty=true;
   return snow?'snow':'mud'
 }
 game.animals.onPlant=contact;
 game.stepReader=stepReader(v,game,marks,wear);
 if(__DEBUG__)v.trackTest={marks,particles,wear,contact,grit};
 return (t,w,night,stage)=>{
   const dt=t-time;
   if(seed!==c.runSeed||time<0||dt<0||dt>2||day!==c.frontier.days||hypot(s.x-px,s.z-pz)>8||stage){
     grit.clear();marks.length=particles.length=0;wear[0]=wear[1]=0;dirty=true
   }else{
     wear[0]+=dt*(.0028+.082*w.snow+.0041*w.wind);
     wear[1]+=dt*(.006+.087*w.rain+.012*w.snow);
     for(let i=marks.length-1;i>=0;i--){
       const m=marks[i];
       if(wear[m.snow?0:1]-m.born>=1||(m.x-s.x)**2+(m.z-s.z)**2>48**2){
         marks.splice(i,1);dirty=true
       }
     }
   }
   seed=c.runSeed;time=t;day=c.frontier.days;px=s.x;pz=s.z;
   if(!paint&&marks.length)paint=groundLayer(v);
   paint?.(marks,wear,dirty);dirty=false;
   if(grit.chips.length)grit.update(dt,night,cube,spray);
   for(let i=particles.length-1;i>=0;i--){
     const p=particles[i],a=p.age;
     const x=p.x+p.vx*a,z=p.z+p.vz*a,y=p.y+.018+p.vy*a-4.905*a*a;
     if(a>.569||y<=height(x,z)||y<.005){particles.splice(i,1);continue}
     const k=p.radius*clamp(1-a*1.68);
     const color=p.snow?(night?0x7284ac:p.shade?0xe9f2f4:0xc6d8e6):(night?0x40312a:p.shade?0x725139:0x927053);
     cube(spray,x,y,z,k,k*.76,k,color,a*8,p.spin,a*5.2);
     p.age+=max(0,dt)
   }
 }
}
