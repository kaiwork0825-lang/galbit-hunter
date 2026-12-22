import {highPass} from './alpine.mjs';
import {waterfallLight} from './cataract.mjs';
import {T,V} from '../art/hunter/voxel.mjs';
import {abs,PI,cos,sin,house,height,smooth,limit} from './land.mjs';
import {panorama,skies,sky,clouds,skyView} from './sky.mjs';
import {skyState} from './ephemeris.mjs';
import {starMap,orientSky} from './stars.mjs';
import {ripples,waterSurface} from './ripples.mjs';
import {sunlight,bend,shadowing} from './sunlight.mjs';

// Cover the full watershed with the same static shade texture budget.
// The near-field dynamic shadow pass keeps its independent resolution.
const centerX=(limit.west+limit.east)/2,centerZ=(limit.north+limit.south)/2;
const width=limit.east-limit.west+64,depth=limit.south-limit.north+100;
const maskX=width/2-centerX,maskZ=depth/2-centerZ;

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
 uniform float clock,mirror,night,beam;
 uniform vec4 weather;
 uniform vec2 dampness;
 uniform vec4 jetty;
 uniform vec3 sun,mist,skyColor,castColor;
 ${skyView}
 uniform float haze,dew,optics;
 float rand(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 vec3 atmosphere(vec3 light,float range){
   float glow=beam*max(0.,dot(normalize(world-cameraPosition),sun));
   float fog=clamp(1.-exp(-pow(max(range-4.,0.)*haze,1.43)),0.,.995);
   vec3 base=mix(mist*.75,mist,glow*glow);
   vec3 color=mix(light,base,fog);
   // Long, thin ribbons of mist pick up the first light. They sit low
   // between reeds and break up as the day warms, leaving the sights clear.
   if(world.y<2.3&&range>5.&&range<58.){
     vec2 p=world.xz-vec2(.39,.12)*drift;
     float layer=.57+.23*sin(p.y*1.01+sin(p.x*.45-clock*.27))+.19*sin(p.x*.46+p.y*.53);
     float low=(1.-smoothstep(.07,layer*1.58+.25,max(world.y,0.)));
     float ribbon=low*layer*smoothstep(5.,17.,range)*(1.-smoothstep(39.,58.,range));
     color=mix(color,mix(vec3(.80,.87,.84)*skyColor,mist,.41+.38*glow),
       ribbon*(.095+.32*dew+.32*weather.y));
   }
   color+=vec3(1.,.73,.36)*pow(glow,19.)*(1.-night)*min(.22,range*.0048);
   // Distant static structures and the water plane outlive ground tiles.
   // Fade all three to the same pixel of the mountain panorama.
   if(range>48.){
     vec3 ray=normalize(world-cameraPosition);
     color=mix(color,skyline(ray),smoothstep(48.+27.*optics,72.+28.*optics,range));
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
 uniform vec4 stove,cabin,spring;
 uniform vec3 springRing;
 uniform float lantern,firelight,nearTable;
 void main(){
  if(mirror>.5&&world.y<.015)discard;
  vec3 toEye=cameraPosition-world;
  float range=length(toEye);
  float mask=texture2D(shade,(world.xz+vec2(${maskX},${maskZ}))/vec2(${width},${depth})).r;
  float a=dot(nor,sun);
  float k=kind;
  bool ground=k<.5;
  bool leaf=k>1.5&&k<2.5;
  bool blade=k>2.5&&k<3.5;
  bool fire=k>3.5&&k<4.5;
  float ambient=leaf?.84:blade?.88:.84;
  float direct=mix(.45,clamp(a*.78+.18,.0,1.),beam);
  float top=max(nor.y,0.);
  if(leaf){mask=1.;direct=mix(.52,clamp(a*.58+.4,0.,1.),beam);}
  else if(!ground&&!blade)mask=mix(mask,1.,smoothstep(.2,3.1,world.y));
  else if(ground)direct=.72;
  else if(blade)direct=.78;
  vec3 base=paint;
  vec3 footprint=fwidth(world);
  float span=max(max(footprint.x,footprint.z),footprint.y);
  float grain=1.-smoothstep(.048,.22,span);
  if(ground&&range<48.){
    float s=rand(floor(world.xz*11.));
    float salt=rand(floor(world.xz*5.));
    base*=mix(1.,.962+floor(s*4.)*.021+step(.93,salt)*.05,grain);
    if(s>.981)base+=vec3(.053,.045,.021)*grain;
    base*=1.-.21*dampness.x;
    base=mix(base,vec3(.85,.88,.82),dampness.y*(.22+.7*step(.69,salt)));
  }
  if(k>7.5&&k<8.5&&range<26.){
    // Broad red-grey scales and recessed seams in a pine trunk. Quantise
    // both scales to the bark and fade the small cells before they alias.
    vec2 p=vec2(dot(world.xz,abs(nor.zx)),world.y);
    vec2 p0=floor(p*vec2(35.,22.));
    float flank=rand(floor(p*vec2(9.,1.8)));
    vec2 cell=p0*vec2(.23,.087);
    cell+=vec2(.09*floor(2.6*rand(p0)),rand(vec2(floor(cell.x),6.3)));
    float plate=rand(floor(cell));
    float notch=step(.85,fract(cell.x))*step(.37,plate);
    vec3 bark=base*(.82+flank*.15+.37*plate-.21*notch);
    float grey=step(.76,plate)*step(.21,flank)*.28;
    bark=mix(bark,vec3(.42,.414,.311),grey);
    base=mix(base,bark,(1.-smoothstep(.022,.083,span))*(1.-smoothstep(13.,26.,range)));
  }
  if(leaf&&range<38.){
    float s=rand(floor((world.xz+world.y*vec2(.7,1.1))*6.));
    base*=mix(.97,.95+step(.84,s)*.086+step(.977,s)*.05,grain);
  }
  float darkness=shadowAt(world);
  mask=mix(mask,1.,.65*strength*(1.-smoothstep(18.,30.,range)));
  vec3 light=(ambient-.16+.15*top)*skyColor*(1.-vec3(.18,.123,.03)*darkness)
    +direct*castColor*.41*(1.-.96*darkness);
  // Soft bands of cloud shade travel across the rigid terrain as well
  // as the moving grass. Leave lamp and hearth emission independent.
  float cloud=sin(.15*world.x+.043*world.z-.31*drift)+.61*cos(.16*world.z-.13*drift);
  light*=1.-smoothstep(.45,1.54,cloud)*(.081+.12*weather.x)*(1.-night)*(.6+.4*mask);
  vec3 env=mix(vec3(.60,.64,.76),vec3(1.),mask);
  if(k>4.5)env=mix(env,vec3(1.),.42);
  vec3 color=base*light*env;
  // Low, backlit seed heads transmit the colour of the sun. Small
  // highlights catch on dew as each blade turns in and out of the light.
  if((blade||leaf)&&range<22.&&night<.5){
    float sunward=max(0.,-dot(normalize(toEye),sun));
    float rim=sunward*sunward*sunward*beam*(1.-darkness)*(1.-weather.x);
    float warm=blade?.31:.14;
    color+=vec3(1.,.73,.29)*rim*warm*mask*(.25+base.r)*(1.-.81*color);
    if(blade&&range<8.5&&dew+dampness.x>.08){
      float bead=rand(floor((world.xz+world.y*vec2(.23,.47))*16.));
      float fleck=smoothstep(.994,.9999,bead)*(1.-smoothstep(.022,.069,span));
      color+=vec3(.31,.38,.43)*fleck*rim*min(1.,dew+dampness.x);
    }
  }
  if(blade&&distance(world.xz,spring.xy)<.693)discard;
  if(k>12.5&&k<14.5){
    // The spout and the tongue leave separate expanding fronts. Centre
    // the second one on the true point of contact, even on a hillside.
    vec2 p=world.xz-spring.xy;
    float flash=.5+.5*sin(43.*world.y+clock*17.+13.*dot(p,spring.zw));
    if(k>13.5){
      color=mix(color,skyColor,.38+flash*.37);
    }else{
      float d=length(p-.14*spring.zw);
      float age=max(0.,clock-springRing.z);
      float ring=length(world.xz-springRing.xy);
      float surge=(1.-smoothstep(.001,.48,d))*pow(.5+.5*cos(d*57.-clock*9.),6.);
      float life=1.-smoothstep(.17,.94,age);
      float arc=1.-smoothstep(.004,.031,abs(ring-.444*age));
      float wake=1.-smoothstep(.004,.025,abs(ring-.444*(age+.296)));
      float gloss=1.-smoothstep(.07,.89,dot(nor,normalize(toEye)));
      float shade=rand(floor(world.xz*24.));
      color*=.84+.24*shade;
      color=mix(color,skyColor,clamp(.12+gloss*.334+surge*.48+life*(arc*.68+wake*.36),0.,.92));
    }
  }
  if(stove.w>0.&&range<2.5){
    vec2 delta=world.xz-stove.xy;
    float r=length(delta);
    if(blade&&r<.53)discard;
    vec2 axis=vec2(cos(stove.z),sin(stove.z));
    vec2 q=abs(vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x))));
    float shade=1.-smoothstep(.0,.095,length(max(q-vec2(.166,.061),0.)));
    float feet=1.-smoothstep(.02,.059,length(q-vec2(.192,.078)));
    color*=1.-stove.w*min(.81,.53*shade+.46*feet);
    color+=vec3(.127,.040,.008)*stove.w*(1.-shade)*(1.-smoothstep(.15,.46,r))*(1.+.09*sin(clock*19.));
  }
  float pool=max(0.,1.-range/lantern);
  if(mirror<.5)color+=night*base*vec3(.94,.54,.22)*pool*pool;
  // Light the porch and hearth with their emissive blocks. Low lanterns
  // cast a smaller, steadier pool than the open wood fire.
  vec3 q=world-lodge;
  if(abs(q.x)<8.&&abs(q.z)<5.){
    float lamps=min(length(vec3(abs(q.x)-1.65,q.y,q.z)),length(q-vec3(4.49,.37,.65)));
    color+=vec3(1.,.51,.125)*pow(max(0.,1.-lamps*.31),2.)*(.21+.54*night+.034*sin(clock*4.2));
  }
  // Each window starts casting its own amber pool as the glass warms.
  if(cabin.w>0.){
    vec3 pane=world-cabin.xyz;
    if(abs(pane.x)<5.&&abs(pane.z)<3.6){
      float side=smoothstep(0.,.51,cabin.w-.49*step(0.,pane.x));
      float d=length(vec3(abs(pane.x)-1.75,pane.y,pane.z));
      float pool=pow(max(0.,1.-d*.305),2.)*side;
      color+=vec3(1.,.51,.14)*pool*(.19+.61*night+.018*sin(clock*3.5));
    }
  }
  vec3 toFire=bonfire-world;
  float fireDist=length(toFire);
  if(fireDist<4.7&&firelight>0.){
    float face=max(0.,dot(nor,toFire/max(.01,fireDist)));
    float glow=1.-fireDist/4.7;
    float light=firelight*(.17+.68*night+.19*amber)*glow*glow;
    // Let split logs stay dark on the outside. Warm light rakes the
    // inward faces of the stones and catches the edge of the tent.
    color+=vec3(1.,.44,.095)*light*(.20+.87*face)*(.53+base);
  }
  ${waterfallLight}
  if(k>10.5&&k<11.5)color=mix(color,paint*skyColor,.32+.36*night);
  if(k>9.5&&k<10.5)color=mix(color,paint*(.96+.49*jetty.w),smoothstep(.025,.46,jetty.w));
  else if(jetty.w>.002){
    vec3 diff=world-jetty.xyz;
    float glow=max(0.,1.-length(diff)*.176);
    float lambert=max(.0,-dot(nor,normalize(diff)));
    color+=vec3(1.,.52,.111)*jetty.w*glow*glow*(.76+.65*lambert)*(.49+.61*base);
  }
  if(nearTable>0.&&range<2.4){
     float hot=max(color.r,max(color.g,color.b));
     float roll=max(0.,hot-.582);
     color*=1.-nearTable*(1.-smoothstep(1.33,2.4,range))*roll*(1.-1./(1.+2.43*roll))/max(.01,hot);
  }
  if(fire)color=paint*(.98+.07*sin(clock*4.)+.03*sin(clock*11.));
  gl_FragColor=vec4(atmosphere(color,range),1.);
 }`;
const waterFrag=air+shadowing+waterSurface;
const color=n=>V((n>>16)/255,((n>>8)&255)/255,(n&255)/255);
export function renderer(canvas){
 const handsAA=!matchMedia('(pointer:coarse)').matches;
 const gpu=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:handsAA,stencil:false});
 gpu.outputColorSpace=T.SRGBColorSpace;gpu.autoClear=false;gpu.setPixelRatio(1);
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(60,16/9,.045,165);
 const mirror=new T.PerspectiveCamera(60,16/9,.045,165);
 const texture=new T.WebGLRenderTarget(320,180,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
 const shade=document.createElement('canvas');shade.width=3072;shade.height=1920;
 const shadowCanvas=shade.getContext('2d',{alpha:false});
 shadowCanvas.fillStyle='#fff';shadowCanvas.fillRect(0,0,shade.width,shade.height);
 shadowCanvas.scale(shade.width/width,shade.height/depth);shadowCanvas.translate(maskX,maskZ);
 const maskTex=new T.CanvasTexture(shade);maskTex.flipY=false;maskTex.generateMipmaps=false;maskTex.minFilter=T.LinearFilter;maskTex.magFilter=T.NearestFilter;
 const uniforms={
   spring:{value:new T.Vector4(880,880,0,0)},springRing:{value:new T.Vector3(0,0,-10)},
  clock:{value:0},mirror:{value:0},night:{value:0},haze:{value:.021},optics:{value:0},
  weather:{value:new T.Vector4(0,0,0,0)},dampness:{value:new T.Vector2()},
  jetty:{value:new T.Vector4(0,0,0,0)},stove:{value:new T.Vector4(0,0,0,0)},cabin:{value:new T.Vector4()},
  nearTable:{value:0},lantern:{value:7.9},lodge:{value:V(house.x,height(house.x,house.z)+1.56,house.z+.75)},bonfire:{value:V()},firelight:{value:0},
  sun:{value:V()},mist:{value:V()},skyColor:{value:V()},castColor:{value:V()},
  eye:{value:new T.Matrix3()},windowSize:{value:new T.Vector2()},
  horizon:{value:null},horizonB:{value:null},cloudLayer:{value:clouds()},
  transition:{value:0},dew:{value:0},drift:{value:0},amber:{value:0},
  solarDir:{value:V()},lunarDir:{value:V()},moonRight:{value:V()},moonUp:{value:V()},
  phase:{value:0},beam:{value:0},
  stars:{value:starMap()},toGalaxy:{value:new T.Matrix3()},visibility:{value:V()},
  reflection:{value:texture.texture},toMirror:{value:new T.Matrix4()},
  shade:{value:maskTex},viewport:{value:new T.Vector2(640,360)}
 };
 const skipReflection=[],beforePaint=[ripples(uniforms),highPass(uniforms)];
 const sunPass=sunlight(gpu,scene,eye,uniforms);
 const material=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
 const water=new T.Mesh(new T.PlaneGeometry(width+160,depth+160),new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 world; void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:waterFrag,side:T.DoubleSide}));
 water.rotation.x=-PI/2;water.position.set(centerX,0,centerZ);water.renderOrder=1;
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
 const tones=swatches.map((sw,i)=>({
   sky:color(sw[0]),cast:color(sw[1]),mist:color(skies[i].haze),fog:new T.Color(skies[i].haze),
   hemi:new T.Color(sw[2]),ground:new T.Color(i===2?0x514677:0xe2b8a0),lamp:new T.Color(sw[3])
 }));
 scene.fog=new T.FogExp2(skies[0].haze,.015);
 lamp.position.set(-2.3,4.5,2);
 function daylight(field,w){
   const {ms,hour,night,amber:dusk,sunYaw,sunHeight,moonYaw,moonHeight,phase,lunar,beam,
     starlight,moonlight,milkyWay}=skyState(field);
   if(starlight>0)orientSky(uniforms.toGalaxy.value,ms);
   uniforms.visibility.value.set(starlight,moonlight,milkyWay);
   const i=night>.001?1:0,j=i+1,f=i?night:dusk;
   const a=tones[i],b=tones[j];
   uniforms.horizon.value=images[i]??=panorama(i);
   uniforms.horizonB.value=f>.001?(images[j]??=panorama(j)):images[i];
   uniforms.transition.value=f;
   uniforms.night.value=night;uniforms.amber.value=dusk;
   uniforms.drift.value=w.cloud;
   uniforms.skyColor.value.lerpVectors(a.sky,b.sky,f);
   uniforms.castColor.value.lerpVectors(a.cast,b.cast,f);
   uniforms.mist.value.lerpVectors(a.mist,b.mist,f);
   uniforms.haze.value=.026+.002*dusk+.003*night;
   uniforms.dew.value=1-smooth(.025,.26,hour)+.36*night+smooth(1.265,Outposts.cycle,hour);
   const solar=uniforms.solarDir.value,luna=uniforms.lunarDir.value;
   solar.set(sin(sunYaw)*cos(sunHeight),sin(sunHeight),-cos(sunYaw)*cos(sunHeight));
   luna.set(sin(moonYaw)*cos(moonHeight),sin(moonHeight),-cos(moonYaw)*cos(moonHeight));
   uniforms.moonRight.value.set(cos(moonYaw),0,sin(moonYaw));
   uniforms.moonUp.value.crossVectors(uniforms.moonRight.value,luna);
   uniforms.phase.value=phase;
   uniforms.beam.value=beam;
   uniforms.sun.value.copy(lunar?luna:solar);
   hemi.color.lerpColors(a.hemi,b.hemi,f);hemi.groundColor.lerpColors(a.ground,b.ground,f);
   lamp.color.lerpColors(a.lamp,b.lamp,f);lamp.intensity=(1.54-.96*night)*(1-.56*w.cover);
   rim.position.copy(uniforms.sun.value);
   rim.intensity=beam*(2.68-.48*dusk-1.35*night)*(1-.63*w.cover);
   scene.fog.color.lerpColors(a.fog,b.fog,f);
   scene.fog.density=.015+.005*dusk+.004*night+w.fog*.047
 }
 function light(n){mode=n;previous=-1}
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
 // Briefly follow a nearby dive at a higher cadence. A stationary
 // observer still reuses the water reflection between disturbances.
 let movement=-10;
 function waterMotion(t){movement=t}
 function paint(t,refresh=false,weather,skySource){
   uniforms.clock.value=t;
   const field=window.expeditionView?.scene;
   if(field){
     const meeting=field.tale?.modal;
     uniforms.nearTable.value=meeting?.byCup&&meeting.time<21?Math.min(1,(21-meeting.time)/2.23):0;
     uniforms.lantern.value=skySource?.fireOnly ? .697 : 7.9+1.8*Gear.rank(field,'lantern');
     const w=weather||field.weather;
     if(w){
       uniforms.weather.value.set(w.cover,w.fog,w.wind,w.pulse);
       uniforms.rainfall.value=w.rain;
       uniforms.dampness.value.set(w.wet,w.snow);
       daylight(skySource||field,w)
     }
   }
   for(const step of beforePaint)step(eye.position,t);
   // Keep rain and weather fog; only the clear-air haze recedes in the lens.
   const optics=uniforms.optics.value;
   if(optics){
     const clarity=Math.min(optics,1)+.41*Math.max(0,optics-1);
     uniforms.haze.value*=1-.33*clarity;
     scene.fog.density-=(.015+.005*uniforms.amber.value+.004*uniforms.night.value)*.28*clarity
   }
   sunPass.project();
   const moved=abs(eye.rotation.x-mirror.rotation.x*-1)+abs(eye.rotation.y-mirror.rotation.y)>.006||
    abs(eye.position.x-mirror.position.x)+abs(eye.position.z-mirror.position.z)>.04||abs(eye.position.y+mirror.position.y)>.04;
   if(refresh||previous<0||moved||abs(eye.fov-mirror.fov)>.1||t-previous>(t>=movement&&t-movement<.66?.04:.15)){
     previous=t;mirror.fov=eye.fov;mirror.updateProjectionMatrix();
     mirror.position.copy(eye.position);mirror.position.y*=-1;mirror.rotation.set(-eye.rotation.x,eye.rotation.y,0,'YXZ');
     prepare(mirror);water.visible=false;uniforms.mirror.value=1;
     uniforms.toMirror.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
     const hide=skipReflection.filter(m=>m.visible);for(const m of hide)m.visible=false;
     gpu.setRenderTarget(texture);gpu.clear();gpu.render(scene,mirror);gpu.setRenderTarget(null);
     for(const m of hide)m.visible=true;water.visible=true;uniforms.mirror.value=0;
   }
   prepare(eye);sunPass.present(scene,eye,field?.tale?.modal?.readingLens)
 }
 light(0);qualityMode(1);
 return {gpu,scene,eye,material,shadow,maskTex,skipReflection,beforePaint,uniforms,light,qualityMode,waterMotion,paint,covered:sunPass.covered,interior:sunPass.present,get quality(){return quality},get mode(){return mode}}
}
