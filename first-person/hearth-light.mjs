import {T,V,group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';

// Match the world renderer's eight-bit sRGB blocks. The window is an
// opening onto a second, moving layer of snow. Brass and tin pick up
// different reflections from the fire, window and two small lamps.
export const SNOWLIGHT=14,TIN=11,EMBERS=13;
const vertexShader=`
 attribute vec4 tint;
 varying vec3 p,n,base;
 varying float k;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   p=world.xyz;
   n=normalize(mat3(modelMatrix)*normal);
   base=tint.rgb;k=tint.a*255.;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const fragmentShader=`
 varying vec3 p,n,base;
 varying float k;
 uniform float clock,night,flame;
 uniform vec3 cup;
 float lightAt(vec3 light,float fall){
   vec3 d=light-p;
   return (.33+.67*max(0.,dot(n,normalize(d))))/(1.+fall*dot(d,d));
 }
 float mark(vec2 q,vec2 size){
   float d=length(q/size);
   return 1.-smoothstep(.63,1.1,d);
 }
 float grain(vec2 p){
   return fract(51.052*fract(dot(p,vec2(.06711056,.00583715))));
 }
 void main(){
   if(k>15.5){
     float sun=1.-smoothstep(.6,8.8,abs(p.x+5.31));
     float sky=smoothstep(-2.56,5.21,p.y);
     vec3 frost=mix(vec3(.922,.933,.956),vec3(.433,.644,.837),sky);
     frost+=vec3(.132,.064,-.03)*sun*(1.-sky);
     if(k<16.5){
       float side=max(.0,dot(n,normalize(vec3(-.621,.823,.33))));
       vec3 fir=base*(vec3(.69,.771,.824)+side*vec3(.46,.388,.307));
       float fog=.055+.719*smoothstep(3.3,20.2,-p.z);
       frost=mix(fir,mix(vec3(.682,.814,.895),frost,.43),fog);
     }
     gl_FragColor=vec4(mix(frost,frost*vec3(.242,.341,.56)+vec3(.013,.033,.068),night),1.);return;
   }
   if(k>14.5){
     float rim=max(0.,dot(n,normalize(vec3(-.61,.88,-.26))));
     float warm=max(0.,dot(n,vec3(.41,-.22,.72)));
     vec3 coat=base*(vec3(.69,.76,.854)+rim*vec3(.446,.43,.422)+warm*vec3(.368,.217,.096));
     gl_FragColor=vec4(coat*mix(vec3(1.),vec3(.436,.488,.642),night),1.);return;
   }
   if(k>13.5){
     vec3 ice=base*mix(.93,1.09,max(n.y,.0));
     ice=mix(ice,vec3(.71,.813,.89),smoothstep(2.,19.,-p.z));
     ice=mix(ice,ice*vec3(.34,.451,.633)+vec3(.02,.055,.096),night);
     gl_FragColor=vec4(ice,1.);return;
   }
   if(abs(k-4.)<.5||abs(k-13.)<.5){
     gl_FragColor=vec4(base*(k>12.5?1.+.055*sin(22.*clock+p.y*48.):1.),1.);return;
   }
   vec3 view=normalize(cameraPosition-p);
   float lift=.65+.14*max(n.y,0.)+.12*max(n.z,0.);
   vec3 hearth=vec3(-.09,.445,-1.191),window=vec3(-1.36,1.61,-1.95);
   float fire=lightAt(hearth,.83)*flame;
   float candle=lightAt(vec3(1.733,1.49,-1.305),2.14)+lightAt(vec3(-2.46,1.189,-1.41),2.48);
   float frost=(.96-.49*night)*lightAt(window,.773);
   float bounce=.15*lightAt(vec3(.09,2.83,.19),.19);
   vec3 light=lift*vec3(.633,.583,.599)+bounce*vec3(.98,.86,.69);
   light+=vec3(1.,.508,.153)*(fire*.92+.67*candle);
   light+=vec3(.49,.693,1.04)*frost;
   if(p.z>1.16){
     vec3 blue=vec3(.39,.619,.86)*(.64-.33*night);
     vec3 amber=vec3(1.,.618,.234)*lightAt(vec3(.883,1.54,2.968),2.74);
     light+=(blue*(.45+.46*n.y+.19*n.z)+.84*amber)*smoothstep(1.16,2.53,p.z);
   }
   vec3 c=base*light;
   // Dim the wall-to-floor joints and cast narrow bands of cold light
   // across the floorboards between the wooden window bars.
   if(p.y<.032&&n.y>.67){
     vec2 pane=p.xz-vec2(-1.36+.37*(p.z+2.),-.28);
     float cold=mark(pane,vec2(.86,1.64))*smoothstep(.03,.116,abs(pane.x))
              *smoothstep(.0,.15,abs(pane.y));
     c+=vec3(.136,.149,.166)*cold*(1.-.6*night);
     c*=1.-.43*mark(p.xz-vec2(-2.01,-1.79),vec2(1.113,.667))
          -.32*mark(p.xz-vec2(2.21,-1.12),vec2(1.18,1.46));
     c*=.61+.39*smoothstep(-2.19,-1.076,p.z);
   }
   if(n.z>.77&&p.z< -2.076){
     c*=.76+.24*smoothstep(.04,.79,p.y);
     c*=1.-.57*mark(p.xy-vec2(-2.44,1.71),vec2(.412,.412))
          -.57*mark(p.xy-vec2(1.177,1.677),vec2(.402,.474))
          -.39*mark(p.xy-vec2(-.097,1.634),vec2(1.092,.201));
     c*=1.-.71*smoothstep(2.489,2.966,p.y);
   }
   if(n.y>.84&&p.y>.91&&p.y<.96){
     c*=1.-.336*mark(p.xz-vec2(-1.586,-1.55),vec2(.134,.094));
     c*=1.-.294*mark(p.xz-cup.xz,vec2(.142,.101))*(1.-smoothstep(.94,1.09,cup.y));
   }
   if(abs(k-5.)<.5){
     vec2 uv=vec2(p.x+n.x*p.z,n.y>.74?p.z:p.y);
     float fleck=grain(floor(uv*vec2(9.,86.)));
     float wide=grain(floor(uv*vec2(2.5,25.)));
     c*=.946+.067*wide+.04*fleck;
   }
   if(abs(k-11.)<.5){
     vec3 r=reflect(-view,n);
     float gleam=pow(max(0.,dot(r,normalize(window-p))),7.);
     float warm=pow(max(0.,dot(r,normalize(hearth-p))),4.);
     c+=vec3(.31,.41,.51)*gleam+vec3(.39,.258,.113)*warm*flame;
     c+=vec3(.092,.081,.073)*pow(1.-max(.0,dot(view,n)),2.);
   }
   float d=length(p-cameraPosition);
   c+=min(.045,.007*d)*vec3(.931,.51,.35);
   gl_FragColor=vec4(c,1.);
 }`;

export function hearthLight(){
 const stage=new T.Scene();
 const eye=new T.PerspectiveCamera(52,16/9,.012,47);
 const uniforms={clock:{value:0},night:{value:0},flame:{value:1},cup:{value:V()}};
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms});
 const brush=(parent,name,x=0,y=0,z=0)=>{
   const node=group(parent,name,x,y,z);
   const b=new Blocks(node,material,name,0);
   const box=(x,y,z,w,h,d,c,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k,true);
   return {node,box,b,finish:()=>{b.flush();return node}}
 };
 function paper(parent,sheet,name,x,y,z,w,h){
   const tex=new T.CanvasTexture(sheet);
   tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter;
   const plane=new T.PlaneGeometry(w,h);
   const surface=new T.ShaderMaterial({
     uniforms:{image:{value:tex},clock:uniforms.clock,flame:uniforms.flame},
     vertexShader:`varying vec2 v;void main(){
       v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`varying vec2 v;uniform sampler2D image;uniform float flame;
     void main(){
       vec4 a=texture2D(image,v);
       if(a.a<.47)discard;
       gl_FragColor=vec4(a.rgb*vec3(.999,.977,.932)*(.946+flame*.065),1.);
     }`
   });
   const print=new T.Mesh(plane,surface);
   print.name=name;print.position.set(x,y,z);parent.add(print);
   return print
 }
 function dispose(){
   stage.traverse(o=>{
     if(!o.geometry)return;
     o.geometry.dispose();
     if(o.material===material)return;
     o.material.uniforms?.image?.value?.dispose();
     o.material.dispose()
   });
   material.dispose();stage.clear()
 }
 return {stage,eye,uniforms,material,brush,paper,dispose}
}
