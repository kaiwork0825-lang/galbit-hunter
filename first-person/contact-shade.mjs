// Sunlight casts the moving silhouette. The softer contact darkening
// must lie on each visible stair, including the one under a lifted toe.
import {T,V} from '../art/hunter/voxel.mjs';
import {sin,cos,abs,hypot,smooth,grid,floor,deck,bridgeY} from './land.mjs';

const budget=2560;
export function contactShade(view){
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(grid,grid));
 function attr(name,n=4){
   const a=new T.InstancedBufferAttribute(new Float32Array(n*budget),n);
   a.setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,a);return a
 }
 const cell=attr('tile'),anchor=attr('pivot',3),inverse=attr('basis');
 const material=new T.ShaderMaterial({
   uniforms:{skyColor:view.uniforms.skyColor,haze:view.uniforms.haze},
   vertexShader:`
   attribute vec4 tile,basis;
   attribute vec3 pivot;
   varying vec2 radius;
   varying float dark,tight;
   uniform float haze;
   void main(){
     vec3 p=tile.xyz+vec3(position.x,.0045,-position.y);
     vec2 to=p.xz-pivot.xy;
     radius=vec2(dot(to,basis.xy),dot(to,basis.zw));
     float fog=distance(p,cameraPosition)*haze;
     dark=tile.w*exp(-fog*fog);tight=pivot.z;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`
   varying vec2 radius;
   varying float dark,tight;
   uniform vec3 skyColor;
   void main(){
     float r=dot(radius,radius);
     float core=mix(.26,.094,tight);
     float alpha=dark*(1.-smoothstep(core,1.,r));
     if(alpha<.009)discard;
     gl_FragColor=vec4(vec3(.105,.078,.11)*skyColor,alpha);
   }`,
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.28,polygonOffsetUnits:-1
 });
 const layer=new T.Mesh(geometry,material);
 layer.name='발밑에 드리운 그늘';
 layer.frustumCulled=false;layer.userData.presentDay=true;
 layer.visible=false;view.scene.add(layer);view.skipReflection.push(layer);
 // Body and paws share one draw call, including on the stepped faces
 // of a steep bank. Upload just the cells touched this frame.
 const fields=[cell,anchor,inverse],tip=V();
 let count=0,dx=0,dz=1,bridge;
 function patch(x,z,w,l,alpha,foot,y){
   if(alpha<.015||count>=budget)return;
   const rx=hypot(w*dz,l*dx),rz=hypot(w*dx,l*dz);
   const first=floor((x-rx)/grid),last=floor((x+rx)/grid);
   const top=floor((z-rz)/grid),base=floor((z+rz)/grid);
   for(let i=first;i<=last;i++)
   for(let j=top;j<=base;j++){
     const u=(i+.5)*grid,v=(j+.5)*grid;
     const h=bridge&&deck(u,v)?bridgeY:view.cellTop(u,v);
     if(h<=0)continue;
     const lift=y-h;
     const amount=foot?alpha*smooth(.18,.025,lift)*smooth(-.069,-.015,lift):
       alpha*smooth(.38+w*1.32,.061,abs(lift));
     if(amount<.012)continue;
     cell.setXYZW(count,u,h,v,amount);
     anchor.setXYZ(count,x,z,foot);
     inverse.setXYZW(count,dz/w,-dx/w,dx/l,dz/l);
     if(++count===budget)return
   }
 }
 function draw(d,range,drop,altitude,inWater){
   if(altitude>=7||!d.rig.visible||range>94**2)return;
   const {x,z,yaw,k,length,rig}=d;
   const zoom=1+.68*view.uniforms.optics.value;
   const dist=range/(zoom*zoom);
   const weight=smooth(57**2,31**2,dist);
   if(weight<.016)return;
   bridge=deck(x,z);
   if(inWater&&!bridge)return;
   dx=sin(yaw);dz=cos(yaw);
   const rise=rig.userData.reared||0;
   const back=.41*length*rise;
   const u=x-back*dx,v=z-back*dz;
   const base=bridge?bridgeY:view.cellTop(u,v);
   const wide=k*(1.53*d.r+.36*d.h*drop);
   const long=length*(1.12-.47*rise);
   const body=weight*(.337-.071*rise)*smooth(7,0,altitude);
   patch(u,v,wide,long,body,0,base);
   if(d.dead||altitude>.1||dist>33**2)return;
   const amount=weight*.414*smooth(33**2,21**2,dist);
   for(const {mesh,pad,rad,span} of d.soles){
     tip.copy(pad).applyMatrix4(mesh.matrixWorld);
     patch(tip.x,tip.z,rad,span,amount,1,tip.y)
   }
 }
 function end(){
   layer.visible=count>0;geometry.instanceCount=count;
   if(count)for(const a of fields){
     a.clearUpdateRanges();a.addUpdateRange(0,a.itemSize*count);a.needsUpdate=true
   }
   count=0
 }
 return {draw,end}
}
