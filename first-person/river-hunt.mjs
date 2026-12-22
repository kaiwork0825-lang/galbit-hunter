import {swimTrack,longWake} from './swim-track.mjs';
import {T,V} from '../art/hunter/voxel.mjs';
import {atan2,sin,cos,clamp,min,hypot,smooth,wet,floorY,damp,hash} from './land.mjs';

// A crocodile's wake begins at its nostrils, well ahead of the centre
// of the body. Use the real articulated skull, even during a turn.
export function riverHunt(view,splash){
 const lanes=[new T.Vector4(),new T.Vector4()],nose=V();
 const widths=new T.Vector2(),keels=[new T.Vector4(),new T.Vector4()],ridge=V();
 view.uniforms.riverLanes={value:lanes};
 view.uniforms.riverWidth={value:widths};
 view.uniforms.riverTail={value:keels};
 const front=new T.Vector4(),wake=new T.Vector4();
 view.uniforms.breastWave={value:front};view.uniforms.strokeWave={value:wake};
 let nearest,next,across,firstTail,nextTail;
 const path=swimTrack(view);
 function begin(dt){
   path.begin(dt);
   firstTail=nextTail=nearest=next=38*38;
   for(const keel of keels)keel.w=0;
   across=64**2;front.w=0;
   for(const lane of lanes)lane.w=0
 }
 // The tail can sweep a full arc while the animal watches without
 // advancing. Only lift water if the raised keel is near the surface.
 function tailWake(d,r,range,dt,reset){
   r.plate??=d.rig.getObjectByName('Switch3');
   const {x,y,z}=ridge.set(0,6,-4).applyMatrix4(r.plate.matrixWorld);
   const dx=x-r.tailX,dz=z-r.tailZ;
   r.tailX=x;r.tailZ=z;
   if(reset){r.swish=0;r.catch=false;r.cooldown=0;return}
   if(dt>0){
     const speed=hypot(dx,dz)/dt;
     const active=smooth(.23,2.69,speed)*smooth(-.096,.026,y)*smooth(.266,.184,y);
     r.swish=damp(r.swish,active,active>r.swish?13:4.18,dt);
     if(speed>.21)r.angle=atan2(dx,dz);
     // A stroke builds pressure gradually. Wait until it has relaxed
     // before the next crest can break, even if the camera keeps drawing.
     r.cooldown-=dt;
     if(r.swish<.163)r.catch=true;
     const state=d.a.pursuit?.stage;
     if(r.catch&&r.swish>.218){
       r.catch=false;
       if((!state||state==='prowl')&&r.cooldown<=0&&range<16**2&&
          y>-.081&&y<.136&&wet(x,z)&&floorY(x,z)<=0){
         r.cooldown=1.52;
         MarshAudio.grove?.('tailWash',x,z,min(.97,.286+1.91*r.swish));
         splash(x,z,.197,'croc',true)
       }
     }
   }
   if(range>=nextTail||r.swish<.016||!wet(x,z)||floorY(x,z)>0)return;
   const first=range<firstTail;
   if(first){keels[1].copy(keels[0]);nextTail=firstTail;firstTail=range}
   else nextTail=range;
   keels[first?0:1].set(x,z,r.angle||0,r.swish)
 }
 // Emit at the posed nostrils, including the final stride onto the bank.
 // A stationary hunter can still turn mid-hiss or dodge past the jaw.
 function encounter(d,range,ds,dt,spray,drop){
   const a=d.a,b=a.pursuit,stage=b?.stage;
   if(!b||range>=24**2){d.attackSound=null;return}
   const p=d.attackSound??={nose:V(),jaw:d.rig.getObjectByName('Jaw')};
   const at=p.nose.set(0,4,23).applyMatrix4(d.mouth.matrixWorld);
   if(!dt){if(p.owner===b)p.frame=d.frame;return}
   const cut=p.owner!==b||dt>.25||ds>2.96||p.frame+1!==d.frame;
   const from=cut?null:p.stage;
   p.owner=b;p.frame=d.frame;p.stage=stage;
   if(cut){
     p.guarded=stage!=='guard'||b.t>.47;
     p.hissed=stage==='warn'&&p.jaw.rotation.x>.265;
     p.drip=0;p.drive=0;
     return
   }
   const {x,z}=at,water=wet(x,z)&&floorY(x,z)<=0;
   const voice=(name,level)=>MarshAudio.grove?.(name,x,z,level,a,d.size,at);
   if(stage==='guard'&&!p.guarded&&b.exhale&&b.t>=.323){
     p.guarded=true;
     if(water)splash(x,z,.187,'croc',true);
     voice(water?'surfaceBreath':'crocHiss',water?.84:.411)
   }
   if(stage==='warn'&&!p.hissed&&p.jaw.rotation.x>.265){
     p.hissed=true;
     if(water){
       splash(x,z,.39,'croc');
       p.drip=.002
     }
     voice('crocHiss',1.12)
   }else if(stage==='rush'&&from==='warn'){
     if(water){
       splash(x,z,.97,'croc');
       voice('crocSurge',1.03)
     }else if(wet(d.x,d.z)&&floorY(d.x,d.z)<=0){
       splash(d.x,d.z,.92,'croc');
       MarshAudio.grove?.('crocSurge',d.x,d.z,.88)
     }
   }else if(stage==='recover'&&from==='rush'){
     if(water)splash(x,z,.78,'croc');
     voice('jawClap',.931)
   }
   // Water falls from the top teeth as the snout lifts up. Use the
   // leading edge of each side of the lip rather than the centre.
   if(stage==='warn'&&drop&&p.drip&&p.drip<.488){
     const first=Math.floor(p.drip/.122);p.drip+=dt;
     for(let j=first;j<min(4,Math.floor(p.drip/.122));j++){
       const edge=(j%2?1:-1)*(3+d.bulk);
       const tip=nose.set(edge,-2.94,22.7-2.5*(j%3)).applyMatrix4(d.mouth.matrixWorld);
       if(tip.y>.051&&wet(tip.x,tip.z)&&floorY(tip.x,tip.z)<=0)
         drop(tip.x,tip.y,tip.z,j%2+1,d.yaw)
     }
   }
   if(stage==='rush'&&spray){
     // The chest is still pushing out two sheets of water after the
     // open mouth clears the bank. Alternate the two shoulders by distance.
     if(from!=='rush'){p.drive=.456;p.side=b.swivel||1}
     p.drive+=ds;
     while(p.drive>=.456){
       p.drive-=.456;p.side=-p.side;
       const along=.38*d.size-p.drive,side=.283*p.side*d.size;
       const x0=d.x+along*b.dx+side*b.dy;
       const z0=d.z+along*b.dy-side*b.dx;
       if(wet(x0,z0)&&floorY(x0,z0)<=0)
         spray(x0,z0,.819+.079*p.side,.41*b.dx-1.22*p.side*b.dy,.41*b.dy+1.22*p.side*b.dx)
     }
   }
 }
 function trace(d,range,ds,dt){
   if(range>=next&&range>=nextTail)return;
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
     // Keep the breathing ripple on the actual census tick.
     if(!phase&&a.state==='submerged'&&a.step>prev.step+1.4){
       // A twitch under the water need not be a full breath. Keep every
       // ripple tied to the animal, but leave one to three quiet ripples
       // before its next exhale. A warning can always interrupt.
       const i=record.ripples=(record.ripples||0)+1;
       const air=hash(a.id||0,i*197);
       if(record.quiet>0){
         record.quiet--;
         splash(x,z,.082+.049*air,'croc',true)
       }else{
         record.quiet=1+Math.floor(2.43*air);
         splash(x,z,.142+.05*air,'croc');
         MarshAudio.grove?.('surfaceBreath',x,z,.33+.174*air)
       }
     }
   }
   Object.assign(record,{frame:d.frame,step:a.step,drive});
   tailWake(d,record,range,dt,reset);
   if(drive<.018||range>=next)return;
   const first=range<nearest;
   if(first){lanes[1].copy(lanes[0]);widths.y=widths.x;next=nearest;nearest=range}
   else next=range;
   widths.setComponent(first?0:1,d.k*(6+d.bulk));
   const yaw=atan2(m.elements[8],m.elements[10]);
   const trail=lanes[first?0:1];
   // At the bank the nose may already be on dry ground. Draw from the
   // wet part of the body instead, without splashing over a bridge.
   trail.set(afloat?x:d.x,afloat?z:d.z,yaw,drive)
 }
 // Keep a separate, broader disturbance for the nearest large land
 // animal swimming across a channel. Two crocodiles can still surface.
 function crossing(d,range,ds,dt,swim){
   const prev=d.crossing;
   const cut=!prev||prev.frame+1<d.frame||dt>.259||ds>1.389;
   const speed=cut?0:dt?clamp(ds/dt/2.261,0,1.097):prev.speed;
   const drive=cut?0:damp(prev.speed,speed,speed>(prev?.speed||0)?8:2.94,dt);
   const dx=sin(d.yaw),dz=cos(d.yaw);
   const line=d.crossing??={};
   Object.assign(line,{speed:drive,frame:d.frame});
   path.sample(d,range,cut,drive*swim);
   if(range>=across||drive<.04)return;
   const x=d.x+dx*d.length*.85,z=d.z+dz*d.length*.85;
   const afloat=wet(x,z)&&floorY(x,z)<=0;
   front.set(afloat?x:d.x,afloat?z:d.z,d.yaw,drive*swim);
   wake.set(d.length,d.cycle%1,d.k*d.r,d.walk);
   across=range
 }
 return {begin,trace,crossing,encounter,finish:path.finish}
}

export const riverWave=longWake+`
 uniform vec4 riverLanes[2],riverTail[2],breastWave,strokeWave;
 uniform vec2 riverWidth;
 vec3 tailWave(vec2 p,vec4 fin,float detail){
   if(fin.w<.015)return vec3(0.);
   vec2 delta=p-fin.xy;
   if(dot(delta,delta)>1.56)return vec3(0.);
   vec2 axis=vec2(sin(fin.z),cos(fin.z));
   vec2 right=vec2(axis.y,-axis.x);
   float u=.181-dot(delta,axis),v=dot(delta,right);
   float length=.496+.619*fin.w;
   if(u<0.||u>length)return vec3(0.);
   float arc=sqrt(.013+.216*u);
   float b=(abs(v)-arc)/(.082+.087*u+.042*(1.-detail));
   float line=1.-smoothstep(.03,1.09,abs(b));
   line-=.62*(1.-smoothstep(.02,1.42,abs(b+1.17)));
   float fade=smoothstep(.0,.169,u)*(1.-smoothstep(.14,1.,u/length));
   return vec3(right*sign(v)+axis*.26,.89)*(.598*fin.w*fade*line);
 }
 // The first lip rolls away from the breast, then two alternating
 // shoulder strokes disturb the softer bands trailing down either side.
 vec3 animalWake(vec2 p,float detail,float grain){
   vec2 d=p-breastWave.xy;
   if(dot(d,d)>27.)return vec3(0.);
   vec2 heading=vec2(sin(breastWave.z),cos(breastWave.z));
   vec2 side=vec2(heading.y,-heading.x);
   float len=clamp(strokeWave.x,.72,1.36);
   float along=.21-dot(d,heading)/len;
   float width=dot(d,side);
   float reach=1.48+2.82*breastWave.w;
   if(along<0.||along>reach||abs(width)>2.11)return vec3(0.);
   float phase=6.28318*strokeWave.y-5.7*along;
   float beat=sin(phase)*sign(width)*strokeWave.w;
   float arc=strokeWave.z*smoothstep(0.,.637,along)+along*.334;
   float band=(abs(width)-arc+.037*beat+.033*(grain-.5))/(.064+.028*along+.062*(1.-detail));
   float cap=1.-smoothstep(.05,1.,abs(band));
   float crest=cap-.67*(1.-smoothstep(.0,1.6,abs(band+1.45)));
   crest+=.55*(1.-smoothstep(.1,1.3,abs(band+3.5)));
   crest+=.36*(1.-smoothstep(.1,1.3,abs(band+6.4)));
   float scale=smoothstep(0.,.49,breastWave.w)*smoothstep(.0,.273,along)*
    (1.-smoothstep(.18,1.,along/reach));
   float fleck=cap*smoothstep(.15,.91,grain+.24*beat);
   float stroke=.5+.5*sin(phase*1.76+1.3*sign(width));
   crest*=.88+.21*stroke;
   vec2 bend=side*sign(width)+heading*.38;
   return vec3(bend*crest,crest*(.52+.23*grain+.11*beat)+.66*fleck)*scale;
 }
 // Slightly curved bow wave and two smaller shoulder crests. Keep
 // neighbouring pixels together and let ripples bend the reflection.
 vec3 riverWake(vec2 p, vec4 lane, float width, float detail){
   if(lane.w<.018)return vec3(0.);
   vec2 d=p-lane.xy;
   if(dot(d,d)>25.)return vec3(0.);
   vec2 forward=vec2(sin(lane.z),cos(lane.z));
   vec2 right=vec2(forward.y,-forward.x);
   float behind=.27-dot(d,forward),across=dot(d,right);
   if(behind<0.||behind>4.5||abs(across)>2.2)return vec3(0.);
   float run=.62+3.6*min(1.,lane.w);
   float fan=.34*behind+(.18+.74*(width-.301))*smoothstep(.0,.48,behind);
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
