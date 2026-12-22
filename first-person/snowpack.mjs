import {T} from '../art/hunter/voxel.mjs';
import {floor,min,max,sin,cos,PI,hypot,abs,track,snowy,height,wet,deck} from './land.mjs';

const capacity=54;
// A boot print can straddle four heights. Draw it in the local frame
// of each half-metre cell and trim it to that cell in the fragment pass.
export function snowpack(view,game){
 const {s,c}=game,u=view.uniforms;
 let lastLeap;
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(.5,.5));
 const cell=new T.InstancedBufferAttribute(new Float32Array(capacity*16),4);
 const foot=new T.InstancedBufferAttribute(new Float32Array(capacity*16),4);
 g.setAttribute('cell',cell);g.setAttribute('sole',foot);
 const material=new T.ShaderMaterial({
   uniforms:{clock:u.clock,skyColor:u.skyColor,sun:u.sun,burial:{value:0}},
   transparent:true,depthWrite:false,
   vertexShader:`
     attribute vec4 cell,sole;
     uniform float burial;
     varying vec2 local;
     varying float weight,lead;
     uniform vec3 sun;
     void main(){
       vec3 world=cell.xyz+vec3(position.x,.006,-position.y);
       vec2 d=world.xz-sole.xy;
       vec2 dir=vec2(sin(sole.z),-cos(sole.z));
       local=vec2(dot(d,vec2(-dir.y,dir.x)),dot(d,dir));
       float fade=1.-smoothstep(10.,19.,distance(world,cameraPosition));
       weight=cell.w*fade*(1.-smoothstep(.04,1.,burial-sole.w));
       lead=dot(sun.xz,dir);
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
   fragmentShader:`
     varying vec2 local;
     varying float weight,lead;
     uniform vec3 skyColor;
     void main(){
       vec2 q=floor(local*vec2(59.,60.)+.5);
       float y=q.y,x=abs(q.x);
       float width=y< -8.?3.:y< -4.?4.:y< -1.?3.:y>9.?2.:y>7.?4.:5.;
       if(y< -10.||y>10.||x>width||weight<.008)discard;
       float heel=1.-step(-4.,y);
       float tread=step(.51,mod(y+13.+floor(x*.58),3.));
       float rim=step(width-.1,x);
       float side=step(9.91,abs(y));
       vec3 hue=mix(vec3(.36,.431,.576),vec3(.594,.687,.81),.66*tread+.22*heel);
       hue=mix(hue,vec3(.931,.984,1.),rim*.72+side*max(.0,lead*sign(y))*.26);
       gl_FragColor=vec4(hue*skyColor,.76*weight);
     }`
 });
 const trail=new T.Mesh(g,material);
 trail.frustumCulled=false;trail.visible=false;trail.name='눈 위의 발자국';
 view.scene.add(trail);view.skipReflection.push(trail);
 const prints=[];
 let mass=0,last=-1,px=0,pz=0,step=0,seed;
 const here=(x,z)=>x>97&&z< -202&&snowy(Land.region(x*8,z*8),x,z);
 // Query the visible trail before adding this foot. Fresh snow gradually
 // fills a depression, so it stops sounding compact long before it vanishes.
 c.pressedSnow=(x,z)=>{
   if(seed!==c.runSeed)return false;
   for(let i=prints.length-1;i>=0;i--){
     const p=prints[i],dx=x-p.x,dz=z-p.z;
     if(mass-p.fresh>.58)break;
     if(abs(dx)>.26||abs(dz)>.26)continue;
     const a=cos(p.yaw),b=sin(p.yaw);
     if(((dx*a+dz*b)/.177)**2+((dx*b-dz*a)/.245)**2<=1)return true
   }
   return false
 };
 function stamp(x,z,yaw,side){
   x+=cos(yaw)*side*.117;z+=sin(yaw)*side*.117;
   if(!here(x,z)||wet(x,z)||deck(x,z))return;
   const cells=[],weight=track(x,z)<1.48?.45:c.pressedSnow(x,z)?.69:1;
   for(let i=floor((x-.207)*2);i<=floor((x+.207)*2);i++)
   for(let j=floor((z-.207)*2);j<=floor((z+.207)*2);j++){
     const u=i*.5+.25,v=j*.5+.25,h=height(u,v);
     if(h<=0||deck(u,v))continue;
     cells.push([u,h,v,weight])
   }
   if(!cells.length)return;
   prints.push({x,z,yaw:yaw+.043*side,fresh:mass,cells});
   if(prints.length>capacity)prints.shift()
 }
 return (t,weather)=>{
   const landing=floor((c.hero.stride||0)/PI+.5),x=s.x,z=s.z;
   const dt=t-last,moved=hypot(x-px,z-pz);
   const cut=last<0||dt<0||dt>2||moved>6||seed!==c.runSeed;
   if(cut){prints.length=0;mass=0;seed=c.runSeed}
   // The same quarter-stride crossings trigger the sound and the print.
   if(!cut&&landing>step&&landing-step<=4&&moved>.0001&&here(x,z)){
     const yaw=Math.atan2(x-px,pz-z);
     for(let i=step+1;i<=landing;i++){
       const f=(i-step)/(landing-step);
       stamp(px+(x-px)*f,pz+(z-pz)*f,yaw,i%2?1:-1)
     }
   }
   const landingPrint=s.land&&lastLeap!==s.land&&s.land.kind==='snow'&&here(x,z);
   if(landingPrint){
     const a=lastLeap=s.land;
     for(const side of [-1,1])stamp(a.x,a.z,a.yaw,side)
   }
   const old=prints.length;
   if(dt>0&&!cut)mass+=dt*(.0028+.082*weather.snow+.0041*weather.wind);
   while(prints.length&&mass-prints[0].fresh>=1)prints.shift();
   trail.visible=prints.length>0;
   if(trail.visible&&(landingPrint||cut||step!==landing||prints.length!==old||!g.instanceCount)){
     let n=0;
     for(const p of prints)for(const patch of p.cells){
       cell.setXYZW(n,...patch);foot.setXYZW(n++,p.x,p.z,p.yaw,p.fresh)
     }
     g.instanceCount=n;cell.needsUpdate=foot.needsUpdate=true
   }
   material.uniforms.burial.value=mass;
   px=x;pz=z;last=t;step=landing;
   trail.userData.prints=prints.length
 }
}
