import {T} from '../art/hunter/voxel.mjs';
import {bank,hash,height,max,noise,round,smooth,snowy} from './land.mjs';

// Local billows are rooted in real water cells. The small noise tile
// advects through each bank of mist, independent of the camera rotation.
function vapour(){
 const n=128,bytes=new Uint8Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n;
   const sample=f=>{
    const a=u*f,b=v*f;
    const row=z=>noise(a,z)*(1-u)+noise(a-f,z)*u;
    return row(b)*(1-v)+row(b-f)*v
   };
   bytes[x+n*y]=round(255*(sample(6)*.51+sample(13)*.28+sample(26)*.14+sample(49)*.07))
 }
 const tex=new T.DataTexture(bytes,n,n,T.RedFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex
}

function mist(view){
 const u=view.uniforms;
 const mesh=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
 const centres=new T.InstancedBufferAttribute(new Float32Array(17*17*4),4);
 mesh.setAttribute('pool',centres);
 const material=new T.ShaderMaterial({
  uniforms:{...u,vapour:{value:vapour()}},transparent:true,depthWrite:false,
  vertexShader:`
    attribute vec4 pool;
    uniform float clock,drift,dew,night,amber,beam,mirror;
    uniform vec3 sun,skyColor;
    uniform vec4 weather;
    varying vec2 p,offset;
    varying vec4 pigment;
    void main(){
      float k=pool.z,phase=k*51.+clock*.32;
      vec3 base=vec3(pool.x+.85*sin(phase*.43),.018,pool.y+.34*cos(phase*.6));
      vec3 toMist=base-cameraPosition;
      float range=length(toMist);
      vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
      float h=.91+.69*k+.18*sin(phase);
      vec3 world=base+right*(position.x*pool.w)+vec3(0.,uv.y*h,0.);
      p=uv;
      offset=vec2(k*17.-.017*drift-.009*clock,k*5.1-.014*clock);
      float nearEdge=smoothstep(3.6,9.5,range);
      float fade=nearEdge*(1.-smoothstep(27.,36.,range));
      float shine=pow(max(0.,dot(normalize(toMist),sun)),5.)*beam;
      float calm=(1.-.78*weather.z)*(1.-.42*weather.x);
      float cool=clamp(dew+.22*amber+.44*weather.y,0.,1.);
      vec3 shade=mix(vec3(.77,.87,.89)*skyColor,vec3(1.,.86,.61),shine*(1.-night));
      shade+=vec3(.13,.16,.22)*night;
      pigment=vec4(shade,fade*calm*cool*(.64+.37*shine)*(1.-mirror*.44));
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader:`
    uniform sampler2D vapour;
    varying vec2 p,offset;
    varying vec4 pigment;
    void main(){
      float a=texture2D(vapour,p*vec2(.93,.26)+offset).r;
      float b=texture2D(vapour,p*vec2(.49,.32)+offset*1.43).r;
      float edge=1.-smoothstep(.16,.50,abs(p.x-.5));
      float y=p.y+.24*(b-.5);
      float body=smoothstep(-.04,.18,y)*(1.-smoothstep(.16,.94,y));
      float density=smoothstep(.32,.83,.61*a+.39*b);
      gl_FragColor=vec4(pigment.rgb,pigment.a*edge*body*density);
    }`
 });
 const veils=new T.Mesh(mesh,material);
 veils.name='물안개';veils.frustumCulled=false;veils.renderOrder=2;
 view.scene.add(veils);
 let cx,cz;
 return ({x,z})=>{
   veils.visible=(u.dew.value+.22*u.amber.value+.44*u.weather.value.y)>.025;
   if(!veils.visible)return;
   const i=round(x/6),j=round(z/6);
   if(i===cx&&j===cz)return;
   cx=i;cz=j;let count=0;
   for(let a=i-8;a<=i+8;a++)for(let b=j-8;b<=j+8;b++){
     const k=hash(a,b+13),px=a*6+4.5*(k-.5),pz=b*6+4.5*(hash(b,a+39)-.5);
     if(bank(px,pz)>-.19||snowy(Land.region(px*8,pz*8),px,pz))continue;
     centres.setXYZW(count++,px,pz,k,9+hash(b,a)*7)
   }
   mesh.instanceCount=count;centres.needsUpdate=true
 }
}

// A colony belongs to one stretch of bank. A disturbed colony goes
// quiet near the hunter's feet. Individual pulses resume out of sync.
function fireflies(view,game){
 const u=view.uniforms;
 const g=new T.BufferGeometry(),sites=new T.BufferAttribute(new Float32Array(13*13*4*3),3);
 g.setAttribute('position',sites);
 const activity={value:0},alarm={value:0};
 const mat=new T.ShaderMaterial({
   uniforms:{...u,activity,alarm},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     uniform float clock,mirror,activity,alarm;
     uniform vec2 viewport;
     varying float glow,core;
     void main(){
       float id=position.y*79.+position.x*3.23+position.z*.74;
       float t=clock*(.82+.24*sin(id*3.))+id;
       vec3 world=position+vec3(.55*sin(.85*t)+.18*sin(2.13*t),
         .24*cos(1.32*t)+.046*sin(t*3.1),.43*cos(.67*t)+.23*sin(1.54*t));
       float d=length(world-cameraPosition);
       float pulse=smoothstep(.12,.93,sin(t*2.5+.77*sin(1.2*t)));
       float fade=smoothstep(.67,1.91+alarm,d)*(1.-smoothstep(11.,18.,d));
       glow=activity*fade*(.046+.94*pulse)*(.8+.2*sin(.83*t));
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
       float px=viewport.y*(1.-mirror*.5)*projectionMatrix[1][1]/max(2.,d);
       gl_PointSize=clamp(px*.19,7.,35.);
       core=clamp(px*.014,1.24,4.)/gl_PointSize;
     }`,
   fragmentShader:`
     varying float glow,core;
     void main(){
       vec2 p=abs(gl_PointCoord-.5);
       float point=1.-smoothstep(.3*core,.72*core,max(p.x,p.y));
       float halo=max(0.,1.-length(p)*2.);
       vec3 light=vec3(1.,1.,.58)*point+vec3(.47,.59,.08)*halo*halo*halo;
       gl_FragColor=vec4(light,glow);
     }`
 });
 const swarm=new T.Points(g,mat);
 swarm.name='갈대밭 반딧불이';swarm.frustumCulled=false;swarm.renderOrder=3;
 view.scene.add(swarm);
 let cx,cz,shots=0,startled=-10;
 return ({x,z},t)=>{
   const {s}=game;
   if(s.shots>shots)startled=t;
   if(s.shots<shots||t<startled)startled=-10;
   shots=s.shots;
   const fright=smooth(3,.07,t-startled);
   alarm.value=s.walk+2*s.run+5*fright;
   activity.value=smooth(.28,.91,u.night.value)*(1-.81*s.aim)*
     (1-smooth(.08,.58,u.rainfall.value+u.dampness.value.y+.35*u.weather.value.z));
   swarm.visible=activity.value>.01;
   if(!swarm.visible)return;
   const i=round(x/4),j=round(z/4);
   if(i===cx&&j===cz)return;
   cx=i;cz=j;let count=0;
   for(let a=i-6;a<=i+6;a++)for(let b=j-6;b<=j+6;b++){
     const px=a*4+3*hash(a,b+34)-1.5,pz=b*4+3*hash(b,a+51)-1.5;
     const d=bank(px,pz);
     if(d< -1.8||d>4.8||snowy(Land.region(px*8,pz*8),px,pz))continue;
     const n=d<1.75?4:1;
     for(let k=0;k<n;k++){
       const fx=px+hash(a+k*13,b)*2.9-1.45,fz=pz+hash(b+k*33,a)*2.9-1.45;
       sites.setXYZ(count++,fx,max(0,height(fx,fz))+.50+hash(a+k,b+87)*.83,fz)
     }
   }
   g.setDrawRange(0,count);sites.needsUpdate=true
 }
}

export function marshAir(view,game){
 view.beforePaint.push(mist(view),fireflies(view,game))
}
