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
 t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;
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
 if(night){
   const stars=rng(528731);
   for(let i=0;i<1900;i++)line(stars()*w,stars()*591,stars()>.96?2:1,1,stars()>.75?'#fffadaab':'#eadac862')
 }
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
 uniform sampler2D horizon,horizonB,cloudLayer;
 uniform float transition,drift,amber;
 uniform vec2 orbit;
 vec3 skyline(vec3 dir){
   vec2 p=vec2(atan(dir.x,-dir.z),asin(clamp(dir.y,-1.,1.)));
   vec2 uv=vec2(.5+p.x*.15915494,1.-649./800.+p.y*.509296);
   vec4 hills=texture2D(horizon,uv);
   if(transition>.001)hills=mix(hills,texture2D(horizonB,uv),transition);
   vec3 c=hills.rgb;
   vec2 delta=floor((p-orbit)*407.4366+.5);
   float d=length(delta);
   vec3 halo=mix(mix(vec3(1.,.86,.45),vec3(1.,.58,.22),amber),vec3(.92,.87,.95),night);
   float body=1.-smoothstep(.10,.43,night)+smoothstep(.45,.9,night);
   float power=(1.-.85*weather.x)*body;
   float edge=1.-smoothstep(60.,228.,d);
   c=mix(c,halo,power*edge*mix(.54,.125,night));
   if(hills.a<.97){
     float skyY=p.y*1.061;
     vec2 flow=vec2(uv.x-drift*.00165,skyY);
     vec4 cloud=texture2D(cloudLayer,flow);
     vec3 cap=mix(mix(vec3(1.,.95,.79),vec3(1.,.78,.52),amber),vec3(.61,.58,.75),night);
     vec3 low=mix(mix(vec3(.89,.69,.49),vec3(.69,.30,.33),amber),vec3(.36,.31,.52),night);
     vec3 vapour=mix(low,cap,cloud.r);
     float veil=cloud.a*(.95-.57*night)*smoothstep(.04,.16,skyY);
     c=mix(c,vapour,veil);
     c=mix(c,halo,(1.-smoothstep(18.,106.,d))*power*(.81-.5*night));
     float r=mix(20.,15.,night);
     vec3 disc=mix(vec3(1.,.99,.82),vec3(1.,.95,.83),night);
     if(night>.75&&(length(delta+vec2(5.,-4.))<3.||length(delta-vec2(5.,-7.))<2.))disc*=.88;
     float core=1.-step(r,d);
     float ring=.19*(1.-step(r+5.,d));
     c=mix(c,disc,max(core,ring)*power*(1.-.24*veil));
   }
   c=mix(c,halo,power*(1.-smoothstep(0.,127.,d))*(.38-.28*night));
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
