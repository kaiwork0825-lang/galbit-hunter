import {T,V} from '../art/hunter/voxel.mjs';

// The colour and shadow passes share the very same wind deformation.
export const bend=`
 attribute float wind;
 uniform float clock,drift;
 uniform vec3 observer;
 uniform vec4 weather;
 vec3 displaced(){
   vec3 world=(modelMatrix*vec4(position,1.)).xyz;
   if(wind>0.){
     // A broad gust travels down the meadow. Shorter eddies give each
     // clump its own phase. Stem, seed head and shadow use the same field.
     float sweep=world.x*.63+world.z*.21-clock*1.33-drift*.94;
     float front=sin(sweep+.84*sin(world.z*.51-clock*.37));
     float gust=smoothstep(-.34,1.,front)*(.74+.26*sin(.71*clock+world.z*.19));
     float flutter=sin(world.x*2.34+world.z*1.49-clock*3.64);
     vec2 flow=vec2(-.29+.25*front+.88*gust+.16*flutter,.21*cos(sweep*.72)+.14*flutter);
     flow+=weather.z*vec2(.76+1.34*gust,.21+.15*front);
     // Flexible stems part at the hunter's knees. Leave rigid blocks,
     // roots and branches above the observer alone.
     vec2 away=world.xz-observer.xz;
     float radius=dot(away,away);
     if(radius<.72&&world.y<observer.y+.12){
       float part=1.-smoothstep(.015,.72,radius);
       flow+=away*inversesqrt(radius+.02)*part*2.7;
       world.y-=wind*part*.83;
     }
     world.xz+=wind*flow;
     world.y-=wind*.115*dot(flow,flow);
   }
   return world;
 }`;

const depth=`
 uniform sampler2D sunDepth;
 uniform mat4 sunMatrix;
 uniform vec3 observer;
 uniform float strength;
 float shadeAt(vec3 p){
   return step(texture2D(sunDepth,p.xy).x,p.z);
 }`;
export const shadowing=depth+`
 uniform vec2 pixel;
 float shadowAt(vec3 point){
   vec3 delta=point-observer;
   float weight=strength*(1.-smoothstep(21.,30.,length(delta)));
   if(weight<.001)return 0.;
   vec3 p=(sunMatrix*vec4(point,1.)).xyz*.5+.5;
   p.z-=.00048;
   // Two by two comparisons soften a single shadow texel, never a colour pixel.
   vec2 f=fract(p.xy/pixel-.5);
   p.xy-=pixel*f;
   vec3 dx=vec3(pixel.x,0.,0.),dy=vec3(0.,pixel.y,0.);
   return weight*mix(mix(shadeAt(p),shadeAt(p+dx),f.x),
                     mix(shadeAt(p+dy),shadeAt(p+dx+dy),f.x),f.y);
 }`;

const screen=`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const filter=`
 varying vec2 coord;
 uniform sampler2D source;
 uniform vec2 offset;
 uniform float night;
 vec3 hot(vec2 p){
   vec3 c=texture2D(source,p).rgb;
   float energy=dot(c,vec3(.37,.51,.12));
   return c*smoothstep(.78-.29*night,.985-.23*night,energy);
 }
 void main(){
   vec2 a=offset,b=vec2(a.x,-a.y);
   vec3 glow=hot(coord+a)+hot(coord-a)+hot(coord+b)+hot(coord-b);
   gl_FragColor=vec4(glow*.25,1.);
 }`;
const diffuse=`
 varying vec2 coord;
 uniform sampler2D source;
 uniform vec2 offset;
 void main(){
   vec3 color=texture2D(source,coord).rgb*.227;
   color+=(texture2D(source,coord+offset*1.385).rgb+texture2D(source,coord-offset*1.385).rgb)*.316;
   color+=(texture2D(source,coord+offset*3.231).rgb+texture2D(source,coord-offset*3.231).rgb)*.0705;
   gl_FragColor=vec4(color,1.);
 }`;
const combine=depth+`
 varying vec2 coord;
 uniform sampler2D source,blur,terrain;
 uniform vec3 sun;
 uniform mat3 eye;
 uniform vec2 windowSize,planes;
 uniform float night;
 uniform vec4 weather;
 uniform int samples;

 // Integrate sunlight in the air only as far as the first visible surface.
 // The shadow map provides real gaps between moving branches, even when
 // the tree or the sun is just outside the view.
 float scatter(){
   vec3 ray=eye*vec3((coord*2.-1.)*windowSize,-1.);
   float len=length(ray);
   ray/=len;
   float forward=max(0.,dot(ray,sun));
   float power=strength*(1.-smoothstep(.04,.34,night))*smoothstep(.32,.98,forward);
   if(power<.002)return 0.;
   float z=texture2D(terrain,coord).x;
   float range=min(20.,len*planes.x*planes.y/(planes.y-z*(planes.y-planes.x)));
   vec3 origin=(sunMatrix*vec4(observer,1.)).xyz*.5+.5;
   vec3 march=(sunMatrix*vec4(ray,0.)).xyz*.5*range/float(samples);
   // Fixed screen-door sampling keeps the grain still on the pixel grid.
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   vec3 p=origin+march*(.20+.6*jitter);
   float lit=0.;
   for(int i=0;i<samples;i++){
     lit+=1.-shadeAt(p);
     p+=march;
   }
   float amount=lit/float(samples);
   float shafts=0.;
   vec3 local=sun*eye;
   if(local.z<-.35){
     // Occlusion around the low sun casts longer streaks through fine
     // leaf gaps than the local volume can resolve. Avoid edge streaks
     // when turning away, or a veil across the open sky.
     vec2 disc=.5-.5*local.xy/(windowSize*local.z);
     vec2 edge=abs(disc-.5);
     float visible=1.-smoothstep(.43,.50,max(edge.x,edge.y));
     if(visible>0.){
       float clear=0.;
       vec2 delta=(coord-disc)*.72/float(samples);
       vec2 tap=mix(disc,coord,.055)+jitter*delta;
       for(int i=0;i<samples;i++){
         clear+=step(.99945,texture2D(terrain,tap).r);
         tap+=delta;
       }
       float opening=clear/float(samples);
       shafts=visible*opening*opening*(1.-step(.99945,z))*smoothstep(.55,3.8,range);
     }
   }
   return power*pow(forward,5.)*(.67*(1.-exp(-range*.10))*amount*amount+1.22*shafts);
 }
 void main(){
   vec3 c=texture2D(source,coord).rgb;
   vec3 bloom=texture2D(blur,coord).rgb;
   vec3 warmth=vec3(1.,.76,.36);
   float rays=scatter();
   c+=warmth*rays*(.50+.14*weather.y)*(1.-.94*c);
   c+=bloom*mix(.25,.62,night)*(1.-.96*c);
   gl_FragColor=vec4(c,1.);
 }`;

function target(w,h){
 const depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 return new T.WebGLRenderTarget(w,h,{depthTexture,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
}

export function sunlight(gpu,scene,eye,u){
 const light=new T.OrthographicCamera(-32,32,18,-18,.1,128);
 light.layers.set(1);
 const map=target(1024,576),screenColor=target(640,360);
 const glow=new T.WebGLRenderTarget(160,90,{depthBuffer:false}),temp=glow.clone();
 const axisX=V(),axisY=V(),pos=V();
 const common={
   sunDepth:{value:map.depthTexture},sunMatrix:{value:new T.Matrix4()},
   observer:{value:eye.position},strength:{value:1},pixel:{value:new T.Vector2()}
 };
 Object.assign(u,common);
 const caster=new T.ShaderMaterial({
  uniforms:{clock:u.clock,weather:u.weather,observer:common.observer,drift:u.drift},side:T.DoubleSide,colorWrite:false,
  vertexShader:bend+`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(displaced(),1.);}`,
  fragmentShader:'void main(){gl_FragColor=vec4(0.);}'
 });
 caster.defaultAttributeValues.wind=[0];
 const composite={
   ...common,eye:u.eye,windowSize:u.windowSize,sun:u.sun,weather:u.weather,night:u.night,
   planes:{value:new T.Vector2(eye.near,eye.far)},samples:{value:16},
   source:{value:screenColor.texture},blur:{value:glow.texture},terrain:{value:screenColor.depthTexture}
 };
 function pass(fragmentShader,uniforms){
   return new T.ShaderMaterial({uniforms,vertexShader:screen,fragmentShader,depthWrite:false,depthTest:false})
 }
 const extract=pass(filter,{source:composite.source,offset:{value:new T.Vector2()},night:u.night});
 const across=pass(diffuse,{source:composite.blur,offset:{value:new T.Vector2()}});
 const down=pass(diffuse,{source:{value:temp.texture},offset:{value:new T.Vector2()}});
 const finish=pass(combine,composite);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),finish),camera=new T.Camera();
 quad.frustumCulled=false;
 function resize(w,h,index){
   const res=[640,1024,1536][index];
   map.setSize(res,res*9/16);common.pixel.value.set(1/res,1/map.height);
   screenColor.setSize(w,h);
   glow.setSize(w/4,h/4);temp.setSize(w/4,h/4);
   extract.uniforms.offset.value.set(1/w,1/h);
   across.uniforms.offset.value.set(1.6/glow.width,0);
   down.uniforms.offset.value.set(0,1.6/glow.height);
   composite.samples.value=[10,18,24][index]
 }
 const applied=new WeakSet(),inWorld={value:0};
 function register(o){
   if(!o.isMesh&&!o.isSprite)return;
   if(o.castShadow)o.layers.enable(1);
   const mat=o.material;
   if(mat.isShaderMaterial||applied.has(mat))return;
   applied.add(mat);
   // Voxel palettes are stored in display space in both offscreen buffers.
   // The rifle and hands can share this material but have their own lights.
   mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',
       'gl_FragColor=sRGBTransferOETF(gl_FragColor);');
     if(!mat.isMeshStandardMaterial)return;
     Object.assign(shader.uniforms,common,{inWorld});
     shader.vertexShader='varying vec3 sunPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\nsunPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
     shader.fragmentShader='varying vec3 sunPoint; uniform float inWorld;\n'+shadowing+'\n'+shader.fragmentShader
       .replace('#include <fog_fragment>',`if(inWorld>.5)gl_FragColor.rgb*=1.-shadowAt(sunPoint)*vec3(.26,.23,.14);
       #include <fog_fragment>`)
   };
   mat.needsUpdate=true
 }
 function smoothTransition(n){
   return Math.max(0,1-Math.abs(n-.42)*3.25)**2
 }
 function project(){
   const sun=u.sun.value,weather=u.weather.value;
   common.strength.value=(1-.83*weather.x)*(1-.52*weather.y)*(1-.69*u.night.value)*
     (1-.96*smoothTransition(u.night.value));
   // Anchor the orthographic frustum to whole shadow texels while walking.
   axisX.set(sun.z,0,-sun.x).normalize();axisY.crossVectors(sun,axisX);
   const size=64/map.width;
   pos.copy(eye.position);
   for(const axis of [axisX,axisY]){
     const d=eye.position.dot(axis);
     pos.addScaledVector(axis,Math.round(d/size)*size-d)
   }
   light.position.copy(pos).addScaledVector(sun,64);
   light.lookAt(pos);light.updateMatrixWorld();
   common.sunMatrix.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
   scene.traverseVisible(register);
   scene.overrideMaterial=caster;
   gpu.setRenderTarget(map);gpu.clear();gpu.render(scene,light);
   scene.overrideMaterial=null;inWorld.value=1
 }
 function blit(material,to){
   quad.material=material;gpu.setRenderTarget(to);gpu.render(quad,camera)
 }
 function present(){
   gpu.setRenderTarget(screenColor);gpu.clear();gpu.render(scene,eye);inWorld.value=0;
   blit(extract,glow);blit(across,temp);blit(down,glow);blit(finish,null)
 }
 return {resize,project,present}
}
