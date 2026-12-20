import {T} from '../art/hunter/voxel.mjs';
import {falls,hash,sin,cos,smooth,hypot} from './land.mjs';

const pools=falls.map(f=>{
 const front=(f.y+f.h)/8,emissions=[];
 for(const [u,r] of f.veils){
   const n=Math.ceil(r/6);
   for(let i=0;i<n;i++){
     const k=hash(f.x+i+u,f.y),dx=(u+((2*i+1)/n-1)*r)/8;
     emissions.push([f.x/8+dx,front+1.04+k,k,f.h*.047]);
     if(r>9)emissions.push([f.x/8+dx+.3,front+2.29+k*.92,1-k,f.h*.077])
   }
 }
 return {f,x:f.x/8,front,emissions}
});

// Vapour drifts across the turbulent water in the light. Use the Sun
// direction, never the viewing angle relative to a fixed world position.
// A spectrum is visible only in real spray close to the antisolar cone.
export function sprayBanks(view,texture){
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
 const centres=new T.InstancedBufferAttribute(new Float32Array(64*4),4);
 g.setAttribute('source',centres);
 const material=new T.ShaderMaterial({
   uniforms:{...view.uniforms,vapour:{value:texture}},transparent:true,depthWrite:false,
   vertexShader:`
    attribute vec4 source;
    uniform float clock,drift,night,beam,mirror,amber;
    uniform vec3 sun,skyColor,mist;
    uniform vec4 weather;
    varying vec3 position3;
    varying vec4 tone,flow;
    varying float light;
    void main(){
      float key=source.z;
      float t=clock*(.65+.39*key)+key*53.;
      vec3 base=vec3(source.x+.63*sin(t*.69)+.75*weather.z,-.15,source.y+.36*cos(t*.45));
      vec3 toMist=base-cameraPosition;
      vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
      float h=source.w*(.92+.18*sin(t));
      position3=base+right*((5.7+key*3.16)*position.x)+vec3(0.,uv.y*h,0.);
      position3.x+=uv.y*weather.z*1.31;
      flow=vec4(uv,vec2(key*17.-.037*drift-.025*t,key*9.1-.112*t));
      float range=length(toMist);
      float fade=(1.-smoothstep(26.,54.,range))*smoothstep(.25,2.,range);
      float shine=pow(max(0.,dot(normalize(toMist),sun)),5.)*beam;
      light=beam*(1.-night)*(1.-.85*weather.x)*(1.-mirror)*smoothstep(.028,.16,sun.y);
      vec3 shade=mix(vec3(.92,.99,1.)*skyColor,mist,.17);
      shade=mix(shade,vec3(1.,.87,.66),shine*(1.-night)*(.36+.34*amber));
      tone=vec4(shade,fade*(.47+shine*.31)*(1.-mirror*.6));
      gl_Position=projectionMatrix*viewMatrix*vec4(position3,1.);
    }`,
   fragmentShader:`
    uniform sampler2D vapour;
    uniform vec3 sun;
    varying vec3 position3;
    varying vec4 tone,flow;
    varying float light;
    void main(){
      vec2 p=flow.xy;
      float a=texture2D(vapour,p*vec2(.74,.51)+flow.zw).r;
      float b=texture2D(vapour,p*vec2(.31,.24)+flow.zw*.49).r;
      float x=p.x-.5+.17*(a-.5);
      float y=p.y+.38*(b-.5);
      float shape=(1.-smoothstep(.14,.498,abs(x)))*(1.-smoothstep(.13,.91,y));
      float density=smoothstep(.26,.78,.57*a+.43*b);
      float alpha=tone.w*shape*density*smoothstep(-.09,.18,p.y);
      vec3 paint=tone.rgb;
      if(light>.05){
        float angle=dot(normalize(cameraPosition-position3),sun);
        // Red along the outer arc, violet towards the centre.
        float k=(angle-.741)/.029;
        vec3 tint=1.-smoothstep(vec3(.04),vec3(.51),abs(vec3(k)-vec3(.17,.49,.82)));
        float band=smoothstep(-.14,.1,k)*(1.-smoothstep(.86,1.14,k));
        paint+=light*band*(.29*tint-.113);
        alpha*=1.+light*.38*band;
      }
      gl_FragColor=vec4(paint,min(.84,alpha));
    }`
 });
 const cloud=new T.Mesh(g,material);
 cloud.name='폭포 물보라';cloud.frustumCulled=false;cloud.renderOrder=3;
 view.scene.add(cloud);
 let last=null;
 return ({x,z})=>{
   const area=pools.find(p=>hypot(p.x-x,p.front-z)<70);
   cloud.visible=!!area;
   if(!area||last===area)return;
   last=area;
   g.instanceCount=area.emissions.length;
   area.emissions.forEach((e,i)=>centres.setXYZW(i,...e));
   centres.needsUpdate=true
 }
}

export function droplets(s,t,night,cube,spray){
 for(const {x,front,f} of pools){
   if(hypot(x-s.x,front-s.z)>47)continue;
   const high=f.h*.175+.21,duration=(Math.sqrt(1.69+19.62*high)-1.3)/9.81;
   for(const [offset,r] of f.veils){
     const left=(f.x+offset-r)/8;
     for(let i=0;i<r*2;i++){
       const k=hash(i,offset),q=(k*4.69+t*(.88+.51*k))%1;
       const w=(.022+.059*k)*(1-q*.59)*smooth(1,.83,q);
       const a=left+i/8+q*.79*cos(i*11),z=front+.98+k*.54+q*(1.96+.87*sin(i*9));
       cube(spray,a,.12+4*q*(1-q)*(.98+.81*cos(i*3.74)),z,w,w*(1.1+.83*k),w,
         night?0x8c9fb9:0xfffee3,q,0,i);
       if(i%3===0){
         const age=(i*.67616+t/duration)%1;
         const v=age*duration,y=high-1.3*v-4.905*v*v;
         const width=(.035+.053*k)*smooth(.02,.18,age)*smooth(1,.89,age);
         cube(spray,left+i/8+.25*v*sin(i),y,front+.09+v*(1.23+.54*k),width,
           width*(1.47+4.12*age),width,night?0x7994ad:0xd2f3f3,-.14,0,.021*sin(i*7))
       }
     }
   }
 }
}
