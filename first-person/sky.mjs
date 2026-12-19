import {T} from '../art/hunter/voxel.mjs';
import {tau,sin,cos,abs,sqrt,floor,round,rng,noise} from './land.mjs';

// Paint a seamless cylindrical panorama on the same coarse grid as the
// foreground. The sun is in world space, so it also lines up in the river.
export const skies=[
 {sky:['#254863','#4e8395','#94bdba','#f9d691','#fff0ba'],sun:'#fffbd1',rim:'#ffe78c',cloud:'#fff3cb',low:'#edba88',ridge:['#e0b38a','#b09880','#86887c','#5c7470','#405957'],yaw:-.345,elev:.235,haze:0xffdda4},
 {sky:['#25213e','#594563','#c16a5e','#ff9952','#ffde83'],sun:'#fff5bb',rim:'#ffb444',cloud:'#ffc982',low:'#ac4f54',ridge:['#ce8056','#a25349','#84474b','#613d46','#422f3f'],yaw:.15,elev:.117,haze:0xffac6c},
 {sky:['#101025','#1d2951','#49517b','#857395','#d6a494'],sun:'#ffeeca',rim:'#e6ddda',cloud:'#c099a3',low:'#615079',ridge:['#927694','#746586','#544d70','#373d5c','#232d47'],yaw:-.235,elev:.29,haze:0x9898bd}
];
export function panorama(index){
 const c=document.createElement('canvas'),w=c.width=2560,h=c.height=800,H=649,k=w/tau;
 const p=skies[index],g=c.getContext('2d'),r=rng(810255),night=index===2;
 const sx=round(w/2+p.yaw*k),sy=round(H-p.elev*k);
 const line=(x,y,a,b,t)=>{if(t)g.fillStyle=t;g.fillRect(round(x),round(y),round(a),round(b))};
 const disc=(x,y,a,color)=>{for(let j=-a;j<=a;j++){const d=round(sqrt(a*a-j*j));line(x-d,y+j,2*d+1,1,color)}};
 const ramp=g.createLinearGradient(0,H-335,0,H);
 p.sky.forEach((col,i)=>ramp.addColorStop([0,.32,.64,.94,1][i],col));line(0,0,w,h,ramp);
 if(night)for(let i=0;i<1400;i++){const x=r()*w,y=r()*585;line(x,y,r()>.96?2:1,1,r()>.7?'#fffadaab':'#eadac862')}
 function glow(radius,a){
  const sh=g.createRadialGradient(sx,sy,1,sx,sy,radius);
  sh.addColorStop(0,p.rim+a);sh.addColorStop(1,p.rim+'00');line(sx-radius,sy-radius,2*radius,2*radius,sh)
 }
 glow(230,night?'27':'96');glow(94,night?'4d':'b0');
 // Puffy stepped banks, with tiers of thin, wind-combed vapour.
 for(let i=0;i<175;i++){
  const x=r()*w,y=H-30-r()**1.24*275,sz=.35+r()*.9,span=(18+90*r())*sz;
  if(abs(x-sx)<span+33&&abs(y-sy)<33)continue;
  const n=floor(3+8*r()),columns=[];
  for(let j=0;j<n;j++){
    const cx=x+span*(j/n-.52),a=(4+24*r())*sz,b=(1+14*r())*sz;
    columns.push([cx,a,b]);
  }
  g.globalAlpha=(.26+.56*r())*(night?.48:1);
  for(const [cx,a,b] of columns)for(let j=0;j<b;j+=2){
    const d=a*sqrt(1-(j/b)**2);line(cx-d+r()*3,y-j,d*2,2,j<b*.46?p.low:p.cloud)
  }
  line(x-span*.67,y+3,span*1.29,1,p.cloud);line(x-span*.46+19,y+6,span*.53,1,p.low);
 }
 g.globalAlpha=night?.36:.23;
 for(let i=0;i<660;i++)line(r()*w,H-24-r()*148,4+r()**2*76,r()>.84?2:1,p.cloud);
 g.globalAlpha=1;glow(78,'a5');glow(42,night?'5d':'ca');
 const sr=night?15:20;
 disc(sx,sy,sr+5,p.sun+'26');disc(sx,sy,sr+2,p.sun+'59');disc(sx,sy,sr,p.sun);
 if(night){disc(sx-5,sy-4,3,'#c8b9b277');disc(sx+5,sy+7,2,'#d3baae77')}
 for(let i=0;i<7;i++)line(sx-31+r()*9,sy+10+i*3,41+r()*44,1,p.sun+'96');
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
 glow(137,night?'18':'69');
 const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;return t
}
export function sky(uniforms){
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 ndc; void main(){ndc=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`
  uniform sampler2D horizon;uniform mat3 eye;uniform vec2 windowSize;
  uniform vec4 weather;
  uniform vec3 skyColor;
  varying vec2 ndc;
  void main(){
    vec3 dir=normalize(eye*vec3(ndc*windowSize,-1.));
    vec2 pos=vec2(.5+atan(dir.x,-dir.z)/6.2831853,1.-649./800.+asin(dir.y)*.509296);
    vec3 c=texture2D(horizon,pos).rgb;
    c=mix(c,c*vec3(.57,.69,.84)+vec3(.045,.057,.095),weather.x);
    c=mix(c,vec3(.74,.79,.79)*skyColor,min(.92,weather.y*1.07)*(1.-smoothstep(.06,.57,dir.y)));
    c+=vec3(.13,.16,.19)*weather.w;
    gl_FragColor=vec4(c,1.);
  }`});
 const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);m.frustumCulled=false;m.renderOrder=-999;return m
}
