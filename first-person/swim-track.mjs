import {T} from '../art/hunter/voxel.mjs';
import {min,max} from './land.mjs';

// Eight timed samples, taken only while swimming. The front moves with
// the shoulders. Everything behind it stays in the water where it formed.
export function swimTrack(view){
 const path=Array.from({length:9},()=>new T.Vector4());
 const domain=new T.Vector4(0,0,0,0);
 view.uniforms.swimTrace={value:path};view.uniforms.swimArea={value:domain};
 const step=.421,fade=3.21;
 let now=0,chosen,previous,rank;
 function begin(dt){
   now+=dt;
   rank=Infinity;
   if(dt>.38||chosen&&now-chosen.last>fade)chosen=null;
   previous=chosen;domain.w=0
 }
 function sample(d,range,reset,weight){
   const track=d.runoff??={pts:Array.from({length:9},()=>new T.Vector4()),count:0};
   if(reset){track.count=0;if(track===chosen)chosen=null}
   if(weight<.093)return;
   const a=track.pts;
   if(!track.count||now-track.last>.504){
     track.count=1;
     a[0].set(d.x,d.z,now,weight)
   }
   if(track.count===1||now-a[1].z>=step){
     const spare=a.pop();
     a.unshift(spare);
     track.count=min(path.length,track.count+1)
   }
   a[0].set(d.x,d.z,now,weight);
   track.last=now;
   // Prefer the nearest animal in front of the eye. A small hysteresis
   // keeps a crossing from alternating between members of a herd.
   const e=view.eye,q=e.rotation.y;
   const facing=(e.position.x-d.x)*Math.sin(q)+(e.position.z-d.z)*Math.cos(q);
   const score=range*(facing<0?3.8:1)*(track===previous?.72:1);
   if(score<rank){chosen=track;rank=score}
 }
 function finish(){
   if(!chosen||chosen.count<3)return;
   const p=chosen.pts,n=chosen.count;
   const first=p[0],age=now-first.z;
   if(age>=fade)return;
   let r2=0;
   for(let i=0;i<n;i++){
     const a=p[i];
     path[i].set(a.x,a.y,now-a.z,a.w);
     r2=max(r2,(a.x-first.x)**2+(a.y-first.y)**2)
   }
   if(r2<.034)return;
   const radius=Math.sqrt(r2)+2.58;
   domain.set(first.x,first.y,radius*radius,n-1)
 }
 return {begin,sample,finish}
}

export const longWake=`
 uniform vec4 swimArea,swimTrace[9];
 vec3 trailingWater(vec2 p,vec2 span,float grain,float dist){
   vec2 delta=p-swimArea.xy;
   if(swimArea.w<1.5||dot(delta,delta)>swimArea.z)return vec3(0.);
   // Project on the closest segment of the real, possibly curved path.
   // Broaden the crest only across its normal at grazing view angles.
   vec2 offset=vec2(0.),record=vec2(0.);
   float closest=6.25,endWeight=0.;
   vec4 from=swimTrace[0];
   for(int j=1;j<9;++j){
     if(float(j)>swimArea.w)break;
     vec4 to=swimTrace[j];
     vec2 v=to.xy-from.xy;
     float s=clamp(dot(p-from.xy,v)/max(.00001,dot(v,v)),0.,1.);
     vec4 here=mix(from,to,s);
     vec2 gap=p-here.xy;
     float r=dot(gap,gap);
     if(r<closest){
       closest=r;offset=gap;record=here.zw;
       endWeight=clamp(swimArea.w-float(j)+1.-s,0.,1.);
     }
     from=to;
   }
   if(closest>6.24||record.x>=3.21)return vec3(0.);
   float t=record.x;
   float r=sqrt(closest);
   vec2 normal=offset/max(r,.025);
   float broad=dot(abs(normal),span);
   float k=clamp(.52*broad,.035,.396);
   // The stripes are born on successive strokes and spread sideways.
   // The longer component follows the water instead of the camera grid.
   float beat=sin((clock-t)*8.41+dot(normal,vec2(1.6,-.7))+t*1.74);
   float curl=sin(dot(p,vec2(1.45,.94))-clock*2.057+beat*.28);
   float rim=.335+.503*t+.133*record.y+.037*(grain-.5)+(.042*beat+.071*curl)*smoothstep(.33,1.98,t);
   float width=.093+k+.052*t;
   float strip=(r-rim)/width;
   float crest=1.-smoothstep(.04,1.24,abs(strip));
   float hollow=1.-smoothstep(.01,1.28,abs(strip+1.369));
   float echo=1.-smoothstep(.0,1.491,abs(strip+3.28));
   float scale=smoothstep(.186,.834,t)*(1.-smoothstep(.98,3.21,t))*endWeight;
   scale*=smoothstep(.083,.689,record.y)*(1.-smoothstep(.644,4.17,broad));
   scale*=mix(.47,1.,smoothstep(9.,23.,dist))*(1.-smoothstep(45.,64.,dist));
   float lace=.84+.12*beat+.178*curl;
   float height=(crest-.671*hollow+.358*echo)*lace;
   return vec3(normal*.749*height,height*(.564+.174*grain))*scale;
 }
`;
