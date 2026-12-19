import {T,V} from '../art/hunter/voxel.mjs';
import {abs,PI,cos,sin,house,height} from './land.mjs';
import {panorama,skies,sky} from './sky.mjs';
import {sunlight,bend,shadowing} from './sunlight.mjs';

const vert=bend+`
 attribute vec4 tint;
 varying vec3 world,paint,nor;
 varying float kind;
 void main(){
   world=displaced();
   nor=normalize(mat3(modelMatrix)*normal);
   paint=tint.rgb;
   kind=tint.w*255.;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`;
const air=`
 varying vec3 world;
 uniform float clock,mirror,night;
 uniform vec4 weather;
 uniform vec2 dampness;
 uniform vec3 sun,mist,skyColor,castColor;
 uniform sampler2D horizon;
 uniform float haze;
 float rand(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 vec3 atmosphere(vec3 light,float range){
   float glow=max(0.,dot(normalize(world-cameraPosition),sun));
   float fog=clamp(1.-exp(-pow(max(range-4.,0.)*haze,1.43)),0.,.995);
   vec3 base=mix(mist*.75,mist,glow*glow);
   vec3 color=mix(light,base,fog);
   color+=vec3(1.,.73,.36)*pow(glow,19.)*(1.-night)*min(.22,range*.0048);
   // Distant static structures and the water plane outlive ground tiles.
   // Fade all three to the same pixel of the mountain panorama.
   if(range>48.){
     vec3 ray=normalize(world-cameraPosition);
     vec2 pos=vec2(.5+atan(ray.x,-ray.z)/6.2831853,1.-649./800.+asin(ray.y)*.509296);
     color=mix(color,texture2D(horizon,pos).rgb,smoothstep(48.,72.,range));
   }
   color=mix(color,color*vec3(.57,.69,.84)+vec3(.045,.057,.095),weather.x);
   float vapor=weather.y*smoothstep(1.,37.,range);
   color=mix(color,vec3(.74,.79,.79)*skyColor,min(.92,vapor*1.07));
   color+=vec3(.13,.16,.19)*weather.w;
   return color;
 }
`;
const frag=air+shadowing+`
 varying vec3 paint,nor;varying float kind;
 uniform sampler2D shade;
 uniform vec3 lodge,bonfire;
 uniform float lantern;
 void main(){
  if(mirror>.5&&world.y<.015)discard;
  vec3 toEye=cameraPosition-world;
  float range=length(toEye);
  float mask=texture2D(shade,(world.xz+vec2(196.,224.))/vec2(512.,320.)).r;
  float a=dot(nor,sun);
  float k=kind;
  bool ground=k<.5;
  bool leaf=k>1.5&&k<2.5;
  bool blade=k>2.5&&k<3.5;
  bool fire=k>3.5&&k<4.5;
  float ambient=leaf?.84:blade?.88:.84;
  float direct=clamp(a*.78+.18,.0,1.);
  float top=max(nor.y,0.);
  if(leaf){mask=1.;direct=clamp(a*.58+.4,0.,1.);}
  else if(!ground&&!blade)mask=mix(mask,1.,smoothstep(.2,3.1,world.y));
  else if(ground)direct=.72;
  else if(blade)direct=.78;
  vec3 base=paint;
  if(ground&&range<48.){
    float s=rand(floor(world.xz*11.));
    float salt=rand(floor(world.xz*5.));
    base*=.95+floor(s*4.)*.026+step(.93,salt)*.065;
    if(s>.981)base+=vec3(.065,.055,.025);
    base*=1.-.21*dampness.x;
    base=mix(base,vec3(.85,.88,.82),dampness.y*(.22+.7*step(.69,salt)));
  }
  if(leaf&&range<38.){
    float s=rand(floor((world.xz+world.y*vec2(.7,1.1))*6.));
    base*=.95+step(.84,s)*.095+step(.977,s)*.07;
  }
  float darkness=shadowAt(world);
  mask=mix(mask,1.,.65*strength*(1.-smoothstep(18.,30.,range)));
  vec3 light=(ambient-.16+.15*top)*skyColor*(1.-vec3(.18,.123,.03)*darkness)
    +direct*castColor*.41*(1.-.96*darkness);
  vec3 env=mix(vec3(.60,.64,.76),vec3(1.),mask);
  if(k>4.5)env=mix(env,vec3(1.),.42);
  vec3 color=base*light*env;
  float pool=max(0.,1.-range/lantern);
  if(mirror<.5)color+=night*base*vec3(.94,.54,.22)*pool*pool;
  // Light the porch and hearth with their emissive blocks. Low lanterns
  // cast a smaller, steadier pool than the open wood fire.
  vec3 q=world-lodge;
  if(abs(q.x)<8.&&abs(q.z)<5.){
    float lamps=min(length(vec3(abs(q.x)-1.65,q.y,q.z)),length(q-vec3(4.49,.37,.65)));
    color+=vec3(1.,.51,.125)*pow(max(0.,1.-lamps*.31),2.)*(.21+.54*night+.034*sin(clock*4.2));
  }
  float flame=max(0.,1.-length(world-bonfire)*.245);
  color+=vec3(1.,.43,.073)*flame*flame*(.29+.59*night+.082*sin(clock*9.8)+.041*sin(clock*21.));
  if(k>6.5) {
    float drop=floor(world.y*2.4+clock*8.);
    float foam=rand(vec2(floor(world.x*8.),drop));
    color=mix(color,paint*skyColor,.54);
    float splash=(1.-smoothstep(.12,.73,world.y))*(.57+.18*sin(11.*clock+world.x*6.));
    color=mix(color,vec3(.99,1.,.93)*skyColor,max(splash,smoothstep(.73,.99,foam)*.57+.11));
  }
  if(fire)color=paint*(.98+.07*sin(clock*4.)+.03*sin(clock*11.));
  gl_FragColor=vec4(atmosphere(color,range),1.);
 }`;
const waterFrag=air+shadowing+`
 uniform sampler2D reflection;uniform vec2 viewport;

 void main(){
   vec3 d=world-cameraPosition;float range=length(d);
   vec3 ray=d/range;vec2 a=world.xz;
   vec2 uv=vec2(gl_FragCoord.x/viewport.x,1.-gl_FragCoord.y/viewport.y);
   vec2 cells=floor(a*vec2(1.8,11.)+vec2(clock*.47,clock*.32));
   float w=rand(cells),w2=rand(floor(a*vec2(3.7,13.)-vec2(clock*.78,-clock*.37)));
   float r=sin(a.y*34.+sin(a.x*3.+clock*.72)+clock*2.)*.38+sin(a.y*18.+a.x*1.6+clock*2.7)*.32+(w-.5)*.58;
   vec2 samplePos=uv+vec2(.002*(w2-.5),.001+.013*r);
   vec3 refl=texture2D(reflection,clamp(samplePos,vec2(.004),vec2(.996))).rgb;
   float fresnel=pow(1.-abs(ray.y),2.3);
   vec3 pond=mix(vec3(.22,.43,.46),vec3(.46,.65,.62),.6+w*.18+r*.13)*skyColor;

   float light=dot(normalize(ray.xz),normalize(sun.xz));
   float openSky=1.-shadowAt(world);
   vec3 color=mix(pond*(.79+.21*openSky),refl,.26+fresnel*.53);
   float path=openSky*pow(max(0.,light),97.)*(.32+.58*fresnel)*(1.-weather.x);
   color+=vec3(1.,.75,.39)*(1.-night*.61)*path*(.31+step(.58,w+r*.26)*.16);
   float shine=openSky*step(.93-path*.4,w+.13*r)*step(.44,w2+.45*r);
   color=mix(color,mix(vec3(.88,.96,.85),vec3(1.,.93,.61),path),shine*(.43+.36*path)*(1.-night*.46));
   gl_FragColor=vec4(atmosphere(color,range),1.);
 }`;
const color=n=>V((n>>16)/255,((n>>8)&255)/255,(n&255)/255);
export function renderer(canvas){
 const gpu=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:false,stencil:false});
 gpu.outputColorSpace=T.SRGBColorSpace;gpu.autoClear=false;gpu.setPixelRatio(1);
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(60,16/9,.045,165);
 const mirror=new T.PerspectiveCamera(60,16/9,.045,165);
 const texture=new T.WebGLRenderTarget(320,180,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true});
 const shade=document.createElement('canvas');shade.width=3072;shade.height=1920;
 const shadowCanvas=shade.getContext('2d',{alpha:false});
 shadowCanvas.fillStyle='#fff';shadowCanvas.fillRect(0,0,shade.width,shade.height);
 shadowCanvas.scale(6,6);shadowCanvas.translate(196,224);
 const maskTex=new T.CanvasTexture(shade);maskTex.flipY=false;maskTex.generateMipmaps=false;maskTex.minFilter=T.LinearFilter;maskTex.magFilter=T.NearestFilter;
 const uniforms={
  clock:{value:0},mirror:{value:0},night:{value:0},haze:{value:.021},
  weather:{value:new T.Vector4(0,0,0,0)},dampness:{value:new T.Vector2()},
  lantern:{value:7.9},lodge:{value:V(house.x,height(house.x,house.z)+1.56,house.z+.75)},bonfire:{value:V()},
  sun:{value:V()},mist:{value:V()},skyColor:{value:V()},castColor:{value:V()},
  eye:{value:new T.Matrix3()},windowSize:{value:new T.Vector2()},
  horizon:{value:null},reflection:{value:texture.texture},shade:{value:maskTex},viewport:{value:new T.Vector2(640,360)}
 };
 const sunPass=sunlight(gpu,scene,eye,uniforms);
 const material=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
 const water=new T.Mesh(new T.PlaneGeometry(720,520),new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 world; void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:waterFrag,side:T.DoubleSide}));
 water.rotation.x=-PI/2;water.position.set(60,0,-68);water.renderOrder=1;
 const dome=sky(uniforms);scene.add(water,dome);
 const hemi=new T.HemisphereLight(0xfff3de,0xf7b699,1.68);
 const lamp=new T.DirectionalLight(0xffecb7,2.12),rim=new T.DirectionalLight(0xffce78,1.93);
 scene.add(hemi,lamp,rim);
 const images=[],swatches=[
  [0xebf0ff,0xffedb0,0xfff6df,0xffe8ae],
  [0xd0a0a5,0xffae63,0xffceb6,0xffb275],
  [0x5d6d9a,0x867d99,0x7184c5,0xffcca9]
 ];
 let mode=0,previous=-1,quality=1;
 function light(n){
   mode=n;const opt=skies[n],sw=swatches[n];
   uniforms.horizon.value=images[n]??=panorama(n);
   uniforms.skyColor.value=color(sw[0]);uniforms.castColor.value=color(sw[1]);
   uniforms.sun.value.set(sin(opt.yaw)*cos(opt.elev),sin(opt.elev),-cos(opt.yaw)*cos(opt.elev));
   uniforms.mist.value=color(opt.haze);uniforms.night.value=n===2?1:0;
   uniforms.haze.value=[.026,.028,.031][n];
   hemi.color.set(sw[2]);hemi.groundColor.set(n===2?0x514677:0xe2b8a0);
   lamp.position.set(-2.3,4.5,2);lamp.color.set(sw[3]);lamp.intensity=n===2?.58:1.54;
   rim.position.copy(uniforms.sun.value);rim.intensity=[2.68,2.2,.85][n];
   scene.fog=new T.FogExp2(opt.haze,[.015,.02,.024][n]);
   previous=-1
 }
 function qualityMode(index){
   quality=index;
   const w=[480,640,960][index],h=w*9/16;
   gpu.setSize(w,h,false);uniforms.viewport.value.set(w,h);
   sunPass.resize(w,h,index);
   texture.setSize(w/2,h/2);previous=-1
 }
 function shadow(x,z,rx,rz,opacity=.5,angle=0){
   const g=shadowCanvas;
   g.fillStyle='rgba(0,0,0,'+opacity+')';
   g.beginPath();g.ellipse(x,z,rx,rz,angle,0,2*PI);g.fill();
 }
 function prepare(camera){
   camera.updateMatrixWorld(true);
   uniforms.eye.value.setFromMatrix4(camera.matrixWorld);
   const v=Math.tan(camera.fov*PI/360);
   uniforms.windowSize.value.set(v*16/9,v)
 }
 const skipReflection=[],beforePaint=[];
 function paint(t,refresh=false){
   uniforms.clock.value=t;
   const field=window.expeditionView?.scene;
   if(field){
     uniforms.lantern.value=7.9+1.8*Gear.rank(field,'lantern');
     const w=field.weather;
     if(w){
       uniforms.weather.value.set(w.cover,w.fog,w.wind,w.pulse);
       uniforms.dampness.value.set(w.wet,w.snow);
       scene.fog.density=[.015,.02,.024][mode]+w.fog*.047;
       lamp.intensity=(mode===2?.58:1.54)*(1-.56*w.cover);
       rim.intensity=[2.68,2.2,.85][mode]*(1-.63*w.cover)
     }
     let active=field.camp;
     for(const p of field.journey.camps)if(p.fire>0&&
       abs(p.x/8-eye.position.x)<17&&abs(p.y/8-eye.position.z)<17)active=p;
     const x=active.x/8+2.25,z=active.y/8-.49;
     uniforms.bonfire.value.set(x,height(x,z)+.58,z)
   }
   for(const step of beforePaint)step(eye.position,t);
   sunPass.project();
   const moved=abs(eye.rotation.x-mirror.rotation.x*-1)+abs(eye.rotation.y-mirror.rotation.y)>.006||
    abs(eye.position.x-mirror.position.x)+abs(eye.position.z-mirror.position.z)>.04||abs(eye.position.y+mirror.position.y)>.04;
   if(refresh||previous<0||moved||abs(eye.fov-mirror.fov)>.1||t-previous>.15){
     previous=t;mirror.fov=eye.fov;mirror.updateProjectionMatrix();
     mirror.position.copy(eye.position);mirror.position.y*=-1;mirror.rotation.set(-eye.rotation.x,eye.rotation.y,0,'YXZ');
     prepare(mirror);water.visible=false;uniforms.mirror.value=1;
     const hide=skipReflection.filter(m=>m.visible);for(const m of hide)m.visible=false;
     gpu.setRenderTarget(texture);gpu.clear();gpu.render(scene,mirror);gpu.setRenderTarget(null);
     for(const m of hide)m.visible=true;water.visible=true;uniforms.mirror.value=0;
   }
   prepare(eye);sunPass.present()
 }
 light(0);qualityMode(1);
 return {gpu,scene,eye,material,shadow,maskTex,skipReflection,beforePaint,uniforms,light,qualityMode,paint,get quality(){return quality},get mode(){return mode}}
}
