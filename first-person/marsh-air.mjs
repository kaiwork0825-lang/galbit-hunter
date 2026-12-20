import {sprayBanks} from './spray.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {bank,hash,height,max,noise,round,smooth,snowy,track,protectedSite,hypot} from './land.mjs';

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

function mist(view,texture){
 const u=view.uniforms;
 const mesh=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
 const centres=new T.InstancedBufferAttribute(new Float32Array(17*17*4),4);
 mesh.setAttribute('pool',centres);
 const material=new T.ShaderMaterial({
  uniforms:{...u,vapour:{value:texture}},transparent:true,depthWrite:false,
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
      vec2 delta=smoothstep(vec2(297.,-58.),vec2(316.,-39.),pool.xy);
      float bog=delta.x*delta.y;
      float h=(.91+.69*k+.18*sin(phase))*(1.+bog*(.07+.48*k));
      vec3 world=base+right*(position.x*pool.w)+vec3(0.,uv.y*h,0.);
      p=uv;
      offset=vec2(k*17.-.017*drift-.009*clock,k*5.1-.014*clock);
      float nearEdge=smoothstep(3.6,9.5,range);
      float fade=nearEdge*(1.-smoothstep(27.,36.,range));
      float shine=pow(max(0.,dot(normalize(toMist),sun)),5.)*beam;
      float calm=(1.-.78*weather.z)*(1.-.42*weather.x);
      float cool=clamp(dew+.22*amber+.44*weather.y+bog*(.23+.41*night+.28*amber),0.,1.);
      vec3 shade=mix(vec3(.77,.87,.89)*skyColor,vec3(1.,.86,.61),shine*(1.-night));
      shade+=vec3(.13,.16,.22)*night;
      shade=mix(shade,shade*vec3(.73,.96,.91),bog*(1.-.82*shine));
      pigment=vec4(shade,fade*calm*cool*(1.+.43*bog)*(.64+.37*shine)*(1.-mirror*.44));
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
   veils.visible=x>261&&z> -95||(u.dew.value+.22*u.amber.value+.44*u.weather.value.y)>.025;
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

// Keep disturbances where they happened. The camera can move away
// or turn back while the glow is still returning to a bank.
function fireflies(view,game){
 const u=view.uniforms;
 const patchSize=5;
 const g=new T.BufferGeometry(),sites=new T.BufferAttribute(new Float32Array(13*13*patchSize*3),3);
 const rhythms=new T.BufferAttribute(new Float32Array(sites.count*2),2);
 g.setAttribute('position',sites);g.setAttribute('rhythm',rhythms);
 const activity={value:0},eddies=Array.from({length:12},()=>new T.Vector4(0,0,-100,0));
 const mat=new T.ShaderMaterial({
   uniforms:{...u,activity,eddies:{value:eddies}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     attribute vec2 rhythm;
     uniform float clock,mirror,activity,drift;
     uniform vec4 eddies[12];
     uniform vec2 viewport;
     varying float glow,core,hue;
     void main(){
       float id=rhythm.x,patchPhase=rhythm.y;
       float t=clock*(.78+.38*id)+id*23.;
       float gust=position.x*.63+position.z*.21-clock*1.33-drift*.94;
       vec3 world=position+vec3(.43*sin(.85*t)+.15*sin(2.13*t)+.061*sin(gust),
         .21*cos(1.32*t)+.044*sin(t*3.1),.37*cos(.67*t)+.19*sin(1.54*t));
       float dim=0.;
       vec2 dodge=vec2(0.);
       for(int i=0;i<12;i++){
         vec4 wave=eddies[i];
         float age=clock-wave.z;
         if(age<0.||age>4.6)continue;
         vec2 gap=position.xz-wave.xy;
         float r=length(gap);
         if(r>=wave.w)continue;
         float dt=age-r*(i==0?.086:.16)-.12*id;
         float strength=1.-smoothstep(.28,1.,r/wave.w);
         float flee=strength*smoothstep(0.,.29,dt);
         float settle=(i==0?2.68:1.42)+.61*id;
         dim=max(dim,flee*(1.-smoothstep(.4,settle,dt)));
         dodge+=gap/max(.16,r)*flee*(1.-smoothstep(.31,settle+.27,dt));
       }
       world.xz+=dodge*.76/(1.+length(dodge));
       world.y+=dim*(.17+.26*id);
       float d=length(world-cameraPosition);
       // The bank pulses together loosely. Each insect's own rhythm
       // overtakes it and falls back, with an occasional fainter reply.
       float cycle=clock*(1.71+.49*patchPhase)+patchPhase*25.;
       float beat=cycle+id*4.6+.88*sin(.63*t);
       float pulse=smoothstep(-.58,.95,sin(beat));
       float reply=.19*smoothstep(.37,.99,sin(beat-2.6))*(.5+.5*cos(t));
       float fade=smoothstep(.76,2.05,d)*(1.-smoothstep(10.,17.,d));
       glow=activity*fade*(.013+.94*pulse+reply)*(.84+.16*sin(.83*t))*(1.-.95*dim);
       hue=id;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
       float px=viewport.y*(1.-mirror*.5)*projectionMatrix[1][1]/max(2.,d);
       gl_PointSize=clamp(px*.174,8.,33.);
       core=clamp(px*.014,1.48,3.6)/gl_PointSize;
     }`,
   fragmentShader:`
     varying float glow,core,hue;
     void main(){
       vec2 p=abs(gl_PointCoord-.5);
       float point=1.-smoothstep(.14*core,.84*core,max(p.x,p.y));
       float halo=max(0.,1.-length(p)*2.);
       vec3 tint=mix(vec3(.63,1.,.27),vec3(1.,.88,.22),hue);
       vec3 light=mix(tint,vec3(1.,1.,.73),.46)*point+tint*.43*halo*halo*sqrt(halo);
       gl_FragColor=vec4(light,glow);
     }`
 });
 const swarm=new T.Points(g,mat);
 swarm.name='갈대밭 반딧불이';swarm.frustumCulled=false;swarm.renderOrder=3;
 view.scene.add(swarm);
 let cx,cz,shots=0,last=-1,px,pz,step=0,pass=0,next=0;
 return ({x,z},t)=>{
   const {s}=game;
   const cut=t<last||t-last>.4||shots>s.shots;
   if(cut){
     for(const a of eddies)a.z=-100;
     next=t;px=pz=undefined
   }
   if(!cut&&s.shots>shots)eddies[0].set(s.x,s.z,t,13.5);
   last=t;
   shots=s.shots;
   activity.value=smooth(.28,.91,u.night.value)*(1-.81*s.aim)*
     (1-smooth(.08,.58,u.rainfall.value+u.dampness.value.y+.35*u.weather.value.z));
   swarm.visible=activity.value>.01;
   if(!swarm.visible){px=pz=undefined;return}
   const travel=hypot(s.x-px,s.z-pz);
   if(px===undefined||travel>.94){
     if(px!==undefined&&travel<3.5){
       const radius=s.track||s.crouch?1.51:2.93+1.26*s.run;
       eddies[1+(step++%5)].set(s.x,s.z,t,radius)
     }
     px=s.x;pz=s.z
   }
   if(t>=next){
     next=t+.47;
     for(const a of u.passers.value)if(a.w>.08)
       eddies[6+(pass++%6)].set(a.x,a.y,t,1.32+2.2*a.w)
   }
   const i=round(x/4),j=round(z/4);
   if(i===cx&&j===cz)return;
   cx=i;cz=j;let count=0;
   for(let a=i-6;a<=i+6;a++)for(let b=j-6;b<=j+6;b++){
     const px=a*4+3*hash(a,b+34)-1.5,pz=b*4+3*hash(b,a+51)-1.5;
     const d=bank(px,pz);
     if(d< -1.8||d>4.8||snowy(Land.region(px*8,pz*8),px,pz))continue;
     const n=d<2.15?patchSize:2;
     for(let k=0;k<n;k++){
       const fx=px+hash(a+k*13,b)*2.9-1.45,fz=pz+hash(b+k*33,a)*2.9-1.45;
       const shore=bank(fx,fz);
       if(shore< -2.05||shore>4.6||protectedSite(fx,fz,false))continue;
       if(shore>.35&&(track(fx,fz)<1.12||noise(fx*.31+3,fz*.31)+.74*noise(fx*.82,fz*.82)<.64))continue;
       sites.setXYZ(count,fx,max(0,height(fx,fz))+.50+hash(a+k,b+87)*.83,fz);
       rhythms.setXY(count++,hash(a+73*k,b+117),hash(a+22,b+3))
     }
   }
   g.setDrawRange(0,count);sites.needsUpdate=rhythms.needsUpdate=true
 }
}

export function marshAir(view,game){
 const texture=vapour();
 view.beforePaint.push(mist(view,texture),sprayBanks(view,texture),fireflies(view,game))
}
