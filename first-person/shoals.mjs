import {T} from '../art/hunter/voxel.mjs';
import {abs,atan2,angle,bank,cos,deck,exp,floor,hash,hypot,max,min,sin,smooth,tau} from './land.mjs';

const groups=3,count=5,cell=6;

// A small pool is tied to the stream bank, not to the camera. Favour the
// first metre or two of open water, and follow the local shore tangent.
function pool(i,j){
 const phase=tau*hash(i,j+80);
 let best=1.04,home;
 for(let k=0;k<5;k++){
   const x=(i+.18+.64*hash(i+37*k,j))*cell,z=(j+.18+.64*hash(i,j+23*k))*cell;
   const score=abs(bank(x,z)+1.53);
   if(score<best&&!deck(x,z)){home={x,z};best=score}
 }
 if(!home)return;
 const {x,z}=home;
 const dx=bank(x+.6,z)-bank(x-.6,z),dz=bank(x,z+.6)-bank(x,z-.6);
 const a=atan2(dx,-dz),u=cos(a),v=sin(a);
 const fish=Array.from({length:count},(_,n)=>{
   const along=(n-2)*.265,side=(n%2-.5)*.38;
   const ox=x+along*u-side*v,oz=z+along*v+side*u;
   return {ox,oz,x:ox,z:oz,yaw:a,seed:phase+n*2.4,length:.145+.064*hash(i+12*n,j+58)}
 });
 return {i,j,x,z,u,v,phase,fish}
}

export function shoals(uniforms){
 const data=n=>Array.from({length:n},()=>new T.Vector4(0,0,0,0));
 const bounds=data(groups),pose=data(groups*count);
 uniforms.shoals={value:bounds};uniforms.fry={value:pose};
 let local=[],cx=1e4,cz=1e4,previous=-1;
 function find(x,z){
   const around=[],ix=floor(x/cell),iz=floor(z/cell);
   for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
     const p=local.find(a=>a.i===i&&a.j===j)||pool(i,j);
     if(!p)continue;
     p.distance=hypot(x-p.x,z-p.z);
     if(p.distance<6.4)around.push(p)
   }
   local=around.sort((a,b)=>a.distance-b.distance).slice(0,groups);
   cx=x;cz=z
 }
 return ({x,y,z},t)=>{
   const dt=min(.12,max(0,t-previous));
   if(t<previous){local=[];cx=1e4}
   previous=t;
   if(abs(x-cx)+abs(z-cz)>.76)find(x,z);
   for(const b of bounds)b.w=0;
   for(let i=0;i<local.length;i++){
     const {fish,x:homeX,z:homeZ,u,v,phase}=local[i];
     const fade=smooth(6.1,4.4,hypot(homeX-x,homeZ-z));
     if(!fade)continue;
     const course=t*.76+phase+.32*sin(t*.91+phase);
     let mx=0,mz=0;
     for(let n=0;n<count;n++){
       const f=fish[n],a=course-n*.14;
       const along=.52*sin(a)+.085*sin(2.3*t+f.seed);
       const side=.22*sin(2*a)+.071*cos(1.67*t+f.seed);
       let tx=f.ox+along*u-side*v,tz=f.oz+along*v+side*u;
       // A boot or a hand sends the school out in a brief fan. The
       // reaction follows the expanding ring, then relaxes more slowly.
       let alarm=0,dx=0,dz=0;
       if(y<2.5){
         dx=f.x-x;dz=f.z-z;
         alarm=.68*smooth(1.55,.45,hypot(dx,dz))
       }
       for(const wake of uniforms.impulses.value){
         const age=t-wake.z;
         if(age<0||age>1.7)continue;
         const rx=f.x-wake.x,rz=f.z-wake.y,d=hypot(rx,rz);
         const fear=smooth(-.16,.09,age-d*.18)*smooth(1.7,.67,age)*smooth(2.32,.57,d)*wake.w;
         if(fear>alarm){alarm=fear;dx=rx;dz=rz}
       }
       if(alarm>0){
         const away=atan2(dz,dx)+.46*sin(f.seed);
         tx+=1.84*alarm*cos(away);tz+=1.84*alarm*sin(away)
       }
       const k=1-exp(-dt*(1.24+3.2*alarm));
       let sx=(tx-f.x)*k,sz=(tz-f.z)*k;
       // Turn parallel to shore rather than running the shoal aground.
       if(bank(f.x+sx,f.z+sz)>-.23){
         const tangent=sx*u+sz*v;
         sx=tangent*u+(homeX-f.x)*k;sz=tangent*v+(homeZ-f.z)*k
       }
       if(abs(sx)+abs(sz)>.0001)f.yaw+=angle(atan2(sz,sx)-f.yaw)*(1-exp(-dt*(8+8*alarm)));
       f.x+=sx;f.z+=sz;mx+=f.x;mz+=f.z;
       pose[i*count+n].set(f.x,f.z,cos(f.yaw)/f.length,sin(f.yaw)/f.length)
     }
     mx/=count;mz/=count;
     let radius=0;
     for(const f of fish)radius=max(radius,hypot(f.x-mx,f.z-mz));
     bounds[i].set(mx,mz,(radius+.21)**2,fade)
   }
 }
}

export const streamBed=`
 uniform vec4 shoals[${groups}],fry[${groups*count}];
 // Test a whole school before evaluating the tiny moving silhouettes.
 vec3 minnows(vec3 water,vec2 p,float sunlit,float clearWater){
   for(int i=0;i<${groups};i++){
     vec4 bounds=shoals[i];
     vec2 delta=p-bounds.xy;
     if(bounds.w<=0.||dot(delta,delta)>bounds.z)continue;
     for(int j=0;j<${count};j++){
       vec4 f=fry[i*${count}+j];
       vec2 d=p-f.xy;
       if(dot(d,d)>.029)continue;
       vec2 q=vec2(dot(d,f.zw),dot(d,vec2(-f.w,f.z)));
       float opacity=clearWater*bounds.w;
       float phase=float(j)*2.4+length(f.zw)*.61;
       float tail=sin(clock*16.+phase+q.x*4.)*smoothstep(.04,.55,-q.x);
       q.y-=tail*.115;
       vec2 b=floor(q*28.+.5)/28.;
       float w=abs(b.y);
       float body=b.x*b.x*6.+b.y*b.y*105.;
       bool fin=b.x<-.31&&b.x>-.57+w*.32&&w<.026+(-b.x-.32)*.37;
       if(body<1.||fin){
         vec3 scales=mix(vec3(.074,.18,.19),vec3(.32,.47,.39),step(.024,b.y));
         float flash=smoothstep(.87,.996,sin(clock*2.63+phase+.64*sin(clock*1.7+phase)));
         if(b.y>.02&&b.x>-.27&&b.x<.28)scales+=vec3(.61,.55,.37)*flash*sunlit;
         if(b.x>.17&&abs(b.y-.036)<.02)scales*=.46;
         water=mix(water,scales*skyColor,opacity*(fin?.61:.95));
       }else{
         vec2 shade=d+.067*sun.xz;
         float shadow=dot(shade,f.zw);
         float side=dot(shade,vec2(-f.w,f.z));
         water*=1.-.28*opacity*sunlit*(1.-smoothstep(.3,1.5,shadow*shadow*6.+side*side*68.));
       }
     }
   }
   return water;
 }
 // Intersect three moving ripples on a coarse grid. Only the crests
 // concentrate sunlight into broken threads across the pebbles.
 float caustics(vec2 p,float flow){
   vec2 a=floor(p*38.)/38.;
   vec2 warp=sin(a.yx*5.1+flow*vec2(1.3,-1.7));
   vec2 b=a*vec2(12.,15.)+warp*1.49+flow*vec2(.93,-1.48);
   float ridge=abs(sin(b.x)+sin(b.y)+.7*sin(b.x*.61-b.y*.87+flow));
   return 1.-smoothstep(.04,.34,ridge);
 }
`;
