import {T,V} from '../art/hunter/voxel.mjs';
import {atan2,min,wet,floorY,damp} from './land.mjs';

// A crocodile's wake begins at its nostrils, well ahead of the centre
// of the body. Use the real articulated skull, even during a turn.
export function riverHunt(view,splash){
 const lanes=[new T.Vector4(),new T.Vector4()],nose=V();
 view.uniforms.riverLanes={value:lanes};
 let nearest,next;
 function begin(){
   nearest=next=17*17;
   for(const lane of lanes)lane.w=0
 }
 function trace(d,range,ds,dt){
   if(range>=next)return;
   const a=d.a,phase=a.pursuit?.stage,m=d.mouth.matrixWorld;
   nose.set(0,4,23).applyMatrix4(m);
   const {x,z}=nose;
   const prev=d.river;
   const reset=!prev||prev.frame+1<d.frame||dt>.27||ds>1.3;
   const move=reset?0:dt>0?min(1.37,ds/(dt*2.64)):prev.drive;
   const drive=reset?0:damp(prev.drive,move,move>prev.drive?7:2.3,dt);
   const afloat=wet(x,z)&&floorY(x,z)<=0;
   const record=d.river??={};
   if(!reset&&afloat&&dt>0){
     // The 2D encounter resets step on a breathing ripple. Follow that
     // exact cue and the real warning/charge transitions, with no timer
     // of our own that could hint at a hidden creature.
     if(phase==='warn'&&prev.phase!=='warn'){
       splash(x,z,.53,'croc');
       MarshAudio.grove?.('surfaceBreath',x,z,.94)
     }else if(phase==='rush'&&prev.phase!=='rush'){
       splash(x,z,.97,'croc')
     }else if(phase==='recover'&&prev.phase==='rush'){
       splash(x,z,.87,'croc')
     }else if(!phase&&a.state==='submerged'&&a.step>prev.step+1.4){
       splash(x,z,.19,'croc');
       MarshAudio.grove?.('surfaceBreath',x,z,.62)
     }
   }
   Object.assign(record,{frame:d.frame,phase,step:a.step,drive});
   if(drive<.018)return;
   const first=range<nearest;
   if(first){lanes[1].copy(lanes[0]);next=nearest;nearest=range}
   else next=range;
   const yaw=atan2(m.elements[8],m.elements[10]);
   const trail=lanes[first?0:1];
   // At the bank the nose may already be on dry ground. Draw from the
   // wet part of the body instead, without splashing over a bridge.
   trail.set(afloat?x:d.x,afloat?z:d.z,yaw,drive)
 }
 return {begin,trace}
}

export const riverWave=`
 uniform vec4 riverLanes[2];
 // Slightly curved bow wave and two smaller shoulder crests. Keep
 // neighbouring pixels together and let ripples bend the reflection.
 vec3 riverWake(vec2 p, vec4 lane, float detail){
   if(lane.w<.018)return vec3(0.);
   vec2 d=p-lane.xy;
   if(dot(d,d)>25.)return vec3(0.);
   vec2 forward=vec2(sin(lane.z),cos(lane.z));
   vec2 right=vec2(forward.y,-forward.x);
   float behind=.27-dot(d,forward),across=dot(d,right);
   if(behind<0.||behind>4.5||abs(across)>2.2)return vec3(0.);
   float run=.62+3.6*min(1.,lane.w);
   float fan=.34*behind+.18*smoothstep(.0,.48,behind);
   fan+=.036*sin(behind*5.1-clock*3.3+sign(across));
   float band=(abs(across)-fan)/(.059+.023*behind+.027*(1.-detail));
   float crest=1.-smoothstep(.05,1.,abs(band));
   crest-=.64*(1.-smoothstep(.0,1.4,abs(band+1.34)));
   crest+=.65*(1.-smoothstep(.1,1.05,abs(band+3.43)));
   crest+=.38*(1.-smoothstep(0.,1.4,abs(band+6.75)));
   float shoulder=.83+.17*sin(clock*4.-behind*8.-across*3.);
   float strength=smoothstep(.0,.31,lane.w)*smoothstep(.0,.22,behind);
   crest*=shoulder*strength*(1.-smoothstep(.24,1.,behind/run));
   return vec3((right*sign(across)+forward*.34)*.91,1.23)*crest;
 }
`;
