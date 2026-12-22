import {T,V} from '../art/hunter/voxel.mjs';

// The colour and shadow passes share the very same wind deformation.
export const bend=`
 attribute float wind;
 uniform float clock,drift;
 uniform vec3 walker,solarDir;
 uniform vec3 brushed[5];
 uniform vec4 pressed,riverRush,ashRing;
 uniform vec4 weather;
 uniform vec4 impulses[8],passers[2];
 vec3 displaced(){
   vec3 world=(modelMatrix*vec4(position,1.)).xyz;
   // Negative weights mark floating plants. Pads, petals and centres
   // ride the same disturbance that makes the rings in the water pass.
   if(wind< -1.5){
     // Pressure waves lift the foam across the basin. Short diagonal
     // oscillations break up the expanding crests, even in the shadow.
     float phase=4.11*world.z-clock*4.+1.7*sin(world.x*2.45+clock);
     world.y+=.076*sin(phase)+.046*cos(phase*1.13+3.6*world.x-clock*1.8);
     world.z+=.084*cos(phase-.85);
   }else if(wind<0.){
     if(wind< -1.07){
       float arc=(-wind-1.1)*17.45329252;
       float close=1.-smoothstep(.06,.49,solarDir.y)*(.97-.52*weather.x);
       world.xz-=vec2(cos(arc),sin(arc))*.104*close;
       world.y+=.071*close;
     }
     float phase=world.x*.63+world.z*.21-clock*1.33-drift*.94;
     float lift=.009*sin(phase*1.4)+.004*cos(world.z*2.3+clock*2.2);
     world.xz+=vec2(.026*cos(phase),.011*sin(phase));
     for(int i=0;i<8;i++){
       vec4 wave=impulses[i];
       float reach=.48+.52*wave.w;
       float age=(clock-wave.z)/(1.72*reach);
       if(age<0.||age>=1.)continue;
       vec2 d=world.xz-wave.xy;
       float radius=length(d);
       float delta=age*1.61*reach-radius;
       float push=smoothstep(-.12,.03,delta)*(1.-smoothstep(.03,.68,delta))*(1.-age)*wave.w;
       world.xz+=d/max(.1,radius)*push*.083;
       lift+=.048*cos(delta*11.)*push;
     }
     world.y+=max(-.014,lift);
   }else if(wind>0.){
     // A broad gust travels down the meadow. Shorter eddies give each
     // clump its own phase. Stem, seed head and shadow use the same field.
     float sweep=world.x*.63+world.z*.21-clock*1.33-drift*.94;
     float front=sin(sweep+.84*sin(world.z*.51-clock*.37));
     float gust=smoothstep(-.34,1.,front)*(.74+.26*sin(.71*clock+world.z*.19));
     float flutter=sin(world.x*2.34+world.z*1.49-clock*3.64);
     vec2 flow=vec2(-.29+.25*front+.88*gust+.16*flutter,.21*cos(sweep*.72)+.14*flutter);
     flow+=weather.z*vec2(.76+1.34*gust,.21+.15*front);
     // Bend at the hunter's knees even when the camera leaves the hunter.
     // A few strokes stay depressed for a moment and then rebound.
     vec2 away=world.xz-walker.xz;
     float radius=dot(away,away);
     // The traveller brushes the grass clear before setting the tinder.
     // Match its visible shape and the cast shadow, even before ignition.
     if(ashRing.w>0. && world.y<ashRing.y+1.38){
       vec2 stem=world.xz-ashRing.xz;
       float settled=(1.-smoothstep(.52,.79,dot(stem,stem)))*ashRing.w;
       world.y=mix(world.y,min(world.y,ashRing.y-.121),settled);
     }
     // Nearby moving animals part the lower stems. The same offset is
     // applied in the depth pass, keeping shadows attached to the leaves.
     if(riverRush.w>0. && world.y<riverRush.y+1.37){
       vec2 q=world.xz-riverRush.xz;
       float r2=dot(q,q);
       float flex=(1.-smoothstep(.016,1.378,r2))*riverRush.w;
       flow+=q*inversesqrt(r2+.034)*flex*2.86;
       world.y-=wind*1.37*flex;
     }
     if(radius<324.)for(int i=0;i<2;i++){
       vec4 a=passers[i];
       vec2 gap=world.xz-a.xy;
       float r2=dot(gap,gap);
       if(r2<a.w*a.w&&world.y<a.z){
         float push=(1.-smoothstep(0.,a.w*a.w,r2))*smoothstep(0.,.23,a.z-world.y);
         flow+=gap*inversesqrt(r2+.01)*push*2.43;
         world.y-=wind*.86*push;
       }
     }
     if(radius<12.25&&world.y<walker.y+1.69){
       float part=1.-smoothstep(.015,.72,radius);
       flow+=away*inversesqrt(radius+.02)*part*2.7;
       float bent=0.;
       vec2 push=vec2(0.);
       for(int i=0;i<5;i++){
         float age=clock-brushed[i].z;
         if(age>=0.&&age<1.36){
           vec2 gap=world.xz-brushed[i].xy;
           float contact=(1.-smoothstep(.02,.48,dot(gap,gap)))*(1.-smoothstep(.06,1.36,age));
           if(contact>bent){bent=contact;push=gap;}
         }
       }
       flow+=push*inversesqrt(.03+dot(push,push))*1.43*bent*(1.-part);
       world.y-=wind*(part*.83+bent*1.57*(1.-part));
     }
     // Flatten only the palm-sized patch where the overprint is read.
     if(pressed.w>0.&&world.y<pressed.y+1.33){
       vec2 q=world.xz-pressed.xz;
       float d2=dot(q,q)/pressed.w;
       if(d2<1.){
         float squash=1.-smoothstep(.51,1.,d2);
         world.y=mix(world.y,min(world.y,pressed.y-.022),squash)
          -wind*.04*squash;
         flow+=q*2.34*squash;
       }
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
 uniform vec2 texel;
 uniform vec3 sun;
 uniform mat3 eye;
 uniform vec2 windowSize,planes;
 uniform float night;
 uniform vec4 weather;
 uniform int samples;
 uniform bool interior;
 uniform vec3 glass;
 uniform vec4 glassAxes;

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
   float depth=len*planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
   float range=min(20.,depth);
   vec3 origin=(sunMatrix*vec4(observer,1.)).xyz*.5+.5;
   vec3 march=(sunMatrix*vec4(ray,0.)).xyz*.5*range/float(samples);
   // Fixed screen-door sampling keeps the grain still on the pixel grid.
   float jitter=.27+.46*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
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
       // Above the canopy the bright gaps are open sky, not leaf shadows.
       float canopy=1.-smoothstep(6.5,10.,observer.y+ray.y*depth);
       shafts=visible*opening*opening*(1.-step(.99945,z))*smoothstep(.55,3.8,range)*canopy;
     }
   }
   return power*pow(forward,5.)*(.67*(1.-exp(-range*.10))*amount*amount+1.22*shafts);
 }
 // Only temper isolated high-contrast pixels. Continuous edges, stars,
 // pixel art and text keep their outlines. No previous-frame blending.
 float luma(vec3 c){return dot(c,vec3(.26,.62,.12));}
 vec3 settle(vec3 c){
   if(texture2D(terrain,coord).r>=.99998)return c;
   vec3 a=texture2D(source,coord+vec2(texel.x,0.)).rgb;
   vec3 b=texture2D(source,coord-vec2(texel.x,0.)).rgb;
   vec3 d=texture2D(source,coord+vec2(0.,texel.y)).rgb;
   vec3 e=texture2D(source,coord-vec2(0.,texel.y)).rgb;
   vec3 average=(a+b+d+e)*.25;
   float edge=abs(luma(a-b))+abs(luma(d-e));
   float outlier=abs(luma(c-average))-.33*edge;
   // A reed may be only one pixel wide but continue along the other axis.
   float across=abs(luma(c-a))+abs(luma(c-b));
   float along=abs(luma(c-d))+abs(luma(c-e));
   return mix(c,average,.32*smoothstep(.054,.25,outlier)*smoothstep(.028,.15,min(across,along)));
 }
 void main(){
   vec3 c=settle(texture2D(source,coord).rgb);
   // Magnify what is already behind the veterinarian's lens. Coordinates
   // follow both foreshortened axes so the brass rim never distorts.
   if(glass.z>0.){
     vec2 p=coord-glass.xy;
     vec2 uv=vec2(dot(p,glassAxes.xy),dot(p,glassAxes.zw));
     float d=dot(uv,uv);
     if(d<1.){
       float gain=glass.z*(1.-smoothstep(.73,1.,d));
       vec2 spot=glass.xy+p*(.618+.056*d);
       c=mix(c,texture2D(source,spot).rgb,gain);
     }
   }
   vec3 bloom=texture2D(blur,coord).rgb;
   vec3 warmth=vec3(1.,.76,.36);
   float rays=interior?0.:scatter();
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
 // Resolve subpixel coverage before extracting bloom. The colour grid
 // stays at the chosen dot size while thin twigs can cover part of a dot.
 const coverage=Math.min(4,gpu.capabilities.maxSamples);
 const glow=new T.WebGLRenderTarget(160,90,{depthBuffer:false}),temp=glow.clone();
 const axisX=V(),axisY=V(),pos=V();
 const common={
   sunDepth:{value:map.depthTexture},sunMatrix:{value:new T.Matrix4()},
   ashRing:{value:new T.Vector4(0,0,0,0)},riverRush:{value:new T.Vector4(0,0,0,0)},pressed:{value:new T.Vector4(0,0,0,0)},walker:{value:V()},brushed:{value:Array.from({length:5},()=>V(0,0,-10))},
   passers:{value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]},
   observer:{value:eye.position},strength:{value:1},pixel:{value:new T.Vector2()}
 };
 Object.assign(u,common);
 const caster=new T.ShaderMaterial({
  uniforms:{clock:u.clock,weather:u.weather,walker:u.walker,pressed:u.pressed,riverRush:u.riverRush,ashRing:u.ashRing,brushed:u.brushed,passers:u.passers,
    drift:u.drift,impulses:u.impulses,solarDir:u.solarDir},side:T.DoubleSide,colorWrite:false,
  vertexShader:bend+`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(displaced(),1.);}`,
  fragmentShader:'void main(){gl_FragColor=vec4(0.);}'
 });
 caster.defaultAttributeValues.wind=[0];
 const composite={
   glass:{value:V()},glassAxes:{value:new T.Vector4()},
   ...common,interior:{value:false},eye:u.eye,windowSize:u.windowSize,sun:u.sun,weather:u.weather,night:u.night,
   planes:{value:new T.Vector2(eye.near,eye.far)},samples:{value:16},texel:{value:new T.Vector2()},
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
   screenColor.samples=index===0?0:coverage;
   screenColor.setSize(w,h);
   composite.texel.value.set(1/w,1/h);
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
     // Submerged feet must not project into the skyward half of
     // a swimmer's reflection. Share the terrain mirror pass flag.
     Object.assign(shader.uniforms,common,{inWorld,lakeMirror:u.mirror});
     shader.vertexShader='varying vec3 sunPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\nsunPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
     shader.fragmentShader='varying vec3 sunPoint; uniform float inWorld,lakeMirror;\n'+shadowing+'\n'+shader.fragmentShader
       .replace('#include <clipping_planes_fragment>',
         '#include <clipping_planes_fragment>\nif(lakeMirror>.5&&sunPoint.y<.001)discard;')
       .replace('#include <fog_fragment>',`if(inWorld>.5)gl_FragColor.rgb*=1.-shadowAt(sunPoint)*vec3(.26,.23,.14);
       #include <fog_fragment>`)
   };
   mat.needsUpdate=true
 }
 function project(){
   const sun=u.sun.value,weather=u.weather.value;
   common.strength.value=(1-.83*weather.x)*(1-.52*weather.y)*(1-.69*u.night.value)*
     u.beam.value;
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
 const center=V(),uSide=V(),vSide=V();
 function magnify(optic,lens){
   const {glass,power}=optic;
   // Measure in texture coordinates, not pixels. The affine inverse maps
   // an on-screen ellipse onto the unit disk at every quality setting.
   if(!glass?.parent||power<.01)return;
   center.setFromMatrixPosition(glass.matrixWorld).project(lens);
   if(center.z>1||center.z< -1)return;
   uSide.set(2.169,0,0).applyMatrix4(glass.matrixWorld).project(lens).sub(center).multiplyScalar(.5);
   vSide.set(0,2.169,0).applyMatrix4(glass.matrixWorld).project(lens).sub(center).multiplyScalar(.5);
   const det=uSide.x*vSide.y-uSide.y*vSide.x;
   if(Math.abs(det)<.000032)return;
   composite.glassAxes.value.set(vSide.y,-vSide.x,-uSide.y,uSide.x).multiplyScalar(1/det);
   composite.glass.value.set(.5+.5*center.x,.5+.5*center.y,power)
 }
 function present(stage=scene,lens=eye,optic){
   // Interiors use the same pixel coverage and glow pass. They supply
   // their own local lights, with no outdoor shadow map behind the walls.
   composite.interior.value=stage!==scene;
   gpu.setRenderTarget(screenColor);gpu.clear();gpu.render(stage,lens);inWorld.value=0;
   composite.glass.value.z=0;
   if(optic)magnify(optic,lens);
   blit(extract,glow);blit(across,temp);blit(down,glow);blit(finish,null)
 }
 // The eye ray can pass between two stems even if both sides of the
 // animal are hidden. Reuse the rendered depth (including wind) to test
 // a small patch around its chest, only while taking a contract print.
 let meter,visibility;
 const mask=new Uint8Array(12*8*4);
 function covered(x,y,w,h,front,afloat){
   if(!meter){
     meter=new T.WebGLRenderTarget(12,8,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
     visibility=pass(`
       varying vec2 coord;
       uniform vec4 patchUV;
       uniform sampler2D terrain;
       uniform vec2 planes;
       uniform float limitZ;
       uniform vec4 level;
       uniform bool skipWater;
       void main(){
         vec2 uv=patchUV.xy+(coord-.5)*patchUV.zw;
         float z=texture2D(terrain,uv).r;
         float d=planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
         // Only the eyes and upper back of a swimming animal may
         // break the surface. The reflecting plane itself is at y=0.
         float y=level.w+d*dot(level.xyz,vec3(uv*2.-1.,1.));
         bool water=skipWater&&abs(y)<.003+d*.0001;
         gl_FragColor=vec4(!water&&d<limitZ?1.:0.,0.,0.,1.);
       }`,{terrain:composite.terrain,planes:composite.planes,patchUV:{value:new T.Vector4()},limitZ:{value:0},
          level:{value:new T.Vector4()},skipWater:{value:false}})
   }
   visibility.uniforms.patchUV.value.set(x,y,w,h);
   visibility.uniforms.limitZ.value=front;
   visibility.uniforms.skipWater.value=afloat;
   const m=eye.matrixWorld.elements,p=eye.projectionMatrix.elements;
   visibility.uniforms.level.value.set(m[1]/p[0],m[5]/p[5],-m[9],m[13]);
   const target=gpu.getRenderTarget(),previous=quad.material;
   try{
     blit(visibility,meter);
     gpu.readRenderTargetPixels(meter,0,0,12,8,mask)
   }finally{
     quad.material=previous;
     gpu.setRenderTarget(target)
   }
   let count=0;
   for(let i=0;i<mask.length;i+=4)if(mask[i])count++;
   return count/96
 }
 return {resize,project,present,covered}
}
