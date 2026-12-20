import {peaksLight} from './alpine.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {tau,sin,cos,abs,sqrt,floor,round,rng,noise} from './land.mjs';

// Paint a seamless cylindrical panorama on the same coarse grid as the
// foreground. The sun is in world space, so it also lines up in the river.
export const skies=[
 {sky:['#254863','#4e8395','#94bdba','#f9d691','#fff0ba'],ridge:['#e0b38a','#b09880','#86887c','#5c7470','#405957'],cloud:'#fff3cb',low:'#edba88',haze:0xffdda4},
 {sky:['#25213e','#594563','#c16a5e','#ff9952','#ffde83'],ridge:['#ce8056','#a25349','#84474b','#613d46','#422f3f'],cloud:'#ffc982',low:'#ac4f54',haze:0xffac6c},
 {sky:['#101025','#1d2951','#49517b','#857395','#d6a494'],ridge:['#927694','#746586','#544d70','#373d5c','#232d47'],cloud:'#c099a3',low:'#615079',haze:0x9898bd}
];

function texture(canvas){
 const t=new T.CanvasTexture(canvas);
 t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;
 return t
}
export function panorama(index){
 const c=document.createElement('canvas'),w=c.width=2560,h=c.height=800,H=649,k=w/tau;
 const p=skies[index],g=c.getContext('2d'),r=rng(810255),night=index===2;
 const line=(x,y,a,b,t)=>{if(t)g.fillStyle=t;g.fillRect(round(x),round(y),round(a),round(b))};
 // Alpha encodes the skyline. Opaque pines and ridges hide the travelling
 // sun, moon and clouds without needing to repaint the panorama each frame.
 const ramp=g.createLinearGradient(0,H-335,0,H);
 p.sky.forEach((col,i)=>ramp.addColorStop([0,.32,.64,.94,1][i],col));
 g.globalAlpha=.65;line(0,0,w,h,ramp);g.globalAlpha=1;
 const pine=(x,y,hue,s)=>{
   line(x,y-s,1,s+1,hue);
   for(let j=0;j<6;j++){
    const rad=(j+1)*s*.025,top=y-s+j*s*.122;
    for(let a=-floor(rad);a<=rad;a++)line(x+a,top+abs(a)+r()*2,1,2+s*.11,hue);
   }
 };
 for(let l=0;l<5;l++){
  const ink=p.ridge[l],verts=[],seed=5.7*l+13;
  for(let x=0;x<w;x++){
   const phi=x/k,oct=f=>noise(25+cos(phi)*f+seed,34+sin(phi)*f-seed);
   const ridges=.58*oct(10+l*3)+.26*oct(25)+.13*oct(53)+.055*oct(120);
   const ht=(1-l*.13)*(34+70*ridges)+sin(phi*5+l)*7-8-l*5;
   const y=round(H-ht);verts.push(y);line(x,y,1,h-y,ink)
  }
  for(let x=0;x<w;x++){
   const y=verts[x],d=verts[(x+1)%w]-y;
   if(l<3&&d>0&&r()>.36)line(x,y,1,r()*7+1,p.cloud+'45');
   if(l>1&&r()<.3+l*.04)pine(x,y+2,ink,3+r()**2*(l*4))
  }
 }
 // Warm river mist is thickest at the foot of the last tree line.
 const haze=g.createLinearGradient(0,H-59,0,H+11);
 haze.addColorStop(0,p.low+'00');
 haze.addColorStop(1,p.low+(night?'57':'82'));
 line(0,H-59,w,h-H+59,haze);
 return texture(c)
}

// The channels store the soft base and warm stepped tops of each cloud.
// Wrap strokes at the seam so the banks can drift across north and south.
export function clouds(){
 const c=document.createElement('canvas'),g=c.getContext('2d');
 const w=c.width=2560,h=c.height=384,r=rng(3682);
 function draw(x,y,len,size,top){
   g.fillStyle=top?'#fff':'#000';
   for(const off of [-w,0,w])g.fillRect(floor(x)+off,floor(y),round(len),size)
 }
 for(let i=0;i<145;i++){
   const x=r()*w,y=h-23-r()**1.19*312,sz=.43+r()*.92,span=(22+92*r())*sz;
   const n=floor(4+9*r());
   g.globalAlpha=.22+.43*r();
   for(let j=0;j<n;j++){
     const cx=x+span*(j/n-.5),a=(9+22*r())*sz,b=(2+15*r())*sz;
     for(let v=0;v<b;v+=2){
       const d=a*sqrt(1-(v/b)**2);
       draw(cx-d+r()*3,y-v,d*2,2,v>b*.44)
     }
   }
   draw(x-span*.65,y+3,span*1.21,1,true);draw(x-span*.46+19,y+6,span*.52,1,false)
 }
 g.globalAlpha=.23;
 for(let i=0;i<530;i++)draw(r()*w,h-20-r()*151,3+r()**2*74,r()>.84?2:1,true);
 return texture(c)
}
export const skyView=`
 uniform sampler2D horizon,horizonB,cloudLayer,peaks;
 uniform float alpine;
 uniform float transition,drift,amber;
 uniform vec3 solarDir,lunarDir,moonRight,moonUp;
 uniform float phase;
 uniform sampler2D stars;
 uniform mat3 toGalaxy;
 uniform vec3 visibility;
 vec3 starfield(vec3 dir,float moon,float cloud){
   vec3 v=toGalaxy*dir;
   vec2 st=vec2(atan(v.y,v.x)*.15915494,asin(clamp(v.z,-1.,1.))*.31830989)+.5;
   vec4 light=texture2D(stars,st);
   float dusk=visibility.x,moonlight=visibility.y;
   float clear=(1.-smoothstep(.06,.83,weather.x))*(1.-smoothstep(.02,.78,weather.y));
   float sky=clear*(1.-smoothstep(.03,.85,cloud))*smoothstep(.066,.38,dir.y);
   // Even the unlit portion of the Moon occults background stars.
   sky*=1.-smoothstep(.99925,.99941,moon);
   float scattered=smoothstep(.25,.999,moon);
   float contrast=1.-moonlight*(.40+.58*scattered);
   float warm=light.b/max(.001,light.r+light.g);
   vec3 tint=mix(vec3(.77,.87,1.),vec3(1.,.80,.52),warm);
   float points=dusk*contrast*(light.r*1.32+light.g*dusk*dusk*(1.-.96*moonlight));
   float haze=light.a*visibility.z;
   vec3 arm=mix(vec3(.13,.19,.39),vec3(.53,.42,.53),smoothstep(.20,.89,haze));
   return sky*(tint*points+arm*haze);
 }
 vec3 skyline(vec3 dir){
   vec2 p=vec2(atan(dir.x,-dir.z),asin(clamp(dir.y,-1.,1.)));
   vec2 uv=vec2(.5+p.x*.15915494,1.-649./800.+p.y*.509296);
   vec4 hills=texture2D(horizon,uv);
   if(transition>.001)hills=mix(hills,texture2D(horizonB,uv),transition);
   vec3 c=hills.rgb;
   // The sky and the reflection use the same two world directions.
   // Keep the discs legible on a low-resolution canvas. Hide the lower
   // edge behind the ridge and let individual pixels emerge as it rises.
   float s=dot(dir,solarDir),m=dot(dir,lunarDir);
   float clearAir=1.-.85*weather.x;
   float solar=clearAir*smoothstep(-.075,.122,solarDir.y);
   float lunar=clearAir*smoothstep(-.016,.12,lunarDir.y);
   float glow=phase*lunar*(.05+.95*night);
   vec3 gold=mix(vec3(1.,.86,.45),vec3(1.,.58,.22),amber);
   vec3 silver=mix(vec3(1.,.76,.49),vec3(.81,.84,1.),smoothstep(.12,.30,lunarDir.y));
   float dusk=amber*(1.-night);
   // The opposite horizon cools before the last strip of sunset fades.
   float east=(1.-smoothstep(-.63,.65,s))*dusk;
   c=mix(c,c*vec3(.69,.86,1.)+vec3(.015,.058,.18),east);
   c=mix(c,gold,solar*.54*smoothstep(.85,.989,s));
   c=mix(c,silver,glow*.12*smoothstep(.87,.997,m));
   if(hills.a<.97){
     float skyY=p.y*1.061;
     vec2 flow=vec2(uv.x-drift*.00165,skyY);
     vec4 cloud=texture2D(cloudLayer,flow);
     vec3 cap=mix(mix(vec3(1.,.95,.79),vec3(1.,.78,.52),amber),vec3(.61,.58,.75),night);
     vec3 low=mix(mix(vec3(.89,.69,.49),vec3(.69,.30,.33),amber),vec3(.36,.31,.52),night);
     vec3 vapour=mix(low,cap,cloud.r);
     vapour=mix(vapour,vapour*vec3(.79,.9,1.)+vec3(0.,.04,.17),east);
     float veil=cloud.a*(.95-.57*night)*smoothstep(.04,.16,skyY);
     if(visibility.x>0.){
       // A moonless sky has a deeper blue background. Keep the light
       // on paths and camp objects readable while the eye adapts.
       c*=1.-vec3(.33,.33,.19)*visibility.z*smoothstep(.10,.56,dir.y);
       c+=starfield(dir,m,cloud.a);
     }
     c=mix(c,gold,.81*solar*smoothstep(.966,.999,s));
     c=mix(c,silver,.32*glow*smoothstep(.971,.999,m));
     if(s>.998){
       vec3 delta=floor((dir-solarDir)*407.4366+.5);
       float d=length(delta);
       float disc=max(1.-step(15.,d),.19*(1.-step(20.,d)));
       c=mix(c,vec3(1.,.99,.82),disc*solar);
     }
     if(m>.998){
       vec2 delta=floor(vec2(dot(dir,moonRight),dot(dir,moonUp))*407.4366+.5);
       vec2 q=delta/14.;
       float r=dot(q,q);
       if(r<1.){
         // The lit limb always faces the Sun, including in daylight.
         vec3 normal=moonRight*q.x+moonUp*q.y-lunarDir*sqrt(1.-r);
         float lit=smoothstep(-.026,.026,dot(normal,solarDir));
         vec3 disc=mix(vec3(1.,.79,.55),vec3(1.,.97,.89),smoothstep(.11,.32,lunarDir.y));
         if(length(delta+vec2(5.,-4.))<3.||length(delta-vec2(5.,-7.))<2.)disc*=.89;
         c=mix(c,vec3(.18,.22,.33),night*lunar*(1.-lit)*.57);
         c=mix(c,disc,lit*lunar*mix(.32,1.,night)*smoothstep(.001,.018,phase));
       }
     }
     c=mix(c,vapour,veil);
   }
   ${peaksLight}
   c=mix(c,gold,solar*.29*smoothstep(.946,.999,s));
   c=mix(c,silver,glow*.08*smoothstep(.961,.999,m));
   return c;
 }`;
export function sky(uniforms){
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 ndc; void main(){ndc=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`
  uniform float night;uniform mat3 eye;uniform vec2 windowSize;
  uniform vec4 weather;
  uniform vec3 skyColor;
  varying vec2 ndc;
  ${skyView}
  void main(){
    vec3 dir=normalize(eye*vec3(ndc*windowSize,-1.));
    vec3 c=skyline(dir);
    c=mix(c,c*vec3(.57,.69,.84)+vec3(.045,.057,.095),weather.x);
    c=mix(c,vec3(.74,.79,.79)*skyColor,min(.92,weather.y*1.07)*(1.-smoothstep(.06,.57,dir.y)));
    c+=vec3(.13,.16,.19)*weather.w;
    gl_FragColor=vec4(c,1.);
  }`});
 const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);m.frustumCulled=false;m.renderOrder=-999;return m
}
