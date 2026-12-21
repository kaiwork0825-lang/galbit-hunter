import {Blocks} from './blocks.mjs';
import {impression} from './earth-signs.mjs';
import {group,V} from '../art/hunter/voxel.mjs';
import {mix,smooth,sin,cos,PI,clamp,hypot} from './land.mjs';
import {binocularRim} from './optics.mjs';
import {beast,poseBeast} from './reserve-fauna.mjs';
import {shore} from './watch-bank.mjs';

const length=14.54;
const allowed=m=>!m.moon&&(m.film==='lakeA'||m.film==='lakeB')&&m.step===2&&m.perch===undefined;
const wave=(t,a,b,c,d)=>smooth(a,b,t)*smooth(d,c,t);
const elapsed=m=>m.time-m.kitPlay.at;
function leave(m){
 m.kitPlay=undefined;m.kitTried=true;
 MarshAudio.play('glassDown',-.12)
}
function key(m,k){
 if(!allowed(m))return false;
 if(m.kitPlay){
   if(k==='Escape'||elapsed(m)>.42&&['KeyE','KeyQ','Space','Enter'].includes(k))leave(m);
   return true
 }
 if(k!=='KeyQ')return false;
 m.kitPlay={at:m.time};MarshAudio.play('glassUp',.11);
 return true
}
function press(m,b){
 if(!allowed(m))return false;
 if(m.kitPlay){
   if(b?.i===5||b?.i===54)leave(m);
   return true
 }
 return b?.i===53&&key(m,'KeyQ')
}
function tick(m){
 if(!m.kitPlay)return;
 const t=elapsed(m);
 if(t>=8.27)m.kitSeen=true;
 if(t>=length)leave(m)
}
export const shoalInput={key,press,tick};
export function shoalOffer(g,c,m,d){
 if(!allowed(m)||m.kitPlay)return;
 const text=m.kitSeen?'두 마리 다시 보기':'작은 울음 쪽을 본다';
 StoryFilm.button(g,d,m,91,450,316,50,(c.pointer.touch?'':'Q     ')+text,53);
 if(m.film==='lakeA'){
   d.cut(72,385,354,50,'#1c1b14dc',5);
   d.word(m.kitSeen?'작은 발이 큰 자국에 꼭 들어갔다.':'풀 사이에서 작은 울음이 들린다.',249,410,16,'#fbe5b7','center',1,'journal')
 }
}
export function throughGlass(g,c,m,d){
 if(!m.kitPlay)return false;
 const t=elapsed(m);
 const fade=wave(t,0,.426,length-.436,length);
 g.save();binocularRim(g);
 StoryFilm.button(g,d,m,761,12,174,38,c.pointer.touch?'기록으로 돌아가기':'Esc   탁본으로',5);
 const line=t<2.76?'':t<4.38?'작은 자국 하나.':t<9.21?'':t<12.44?'…넌 아니구나.':'';
 if(line){
   d.cut(327,460,306,51,'#17140ee3',5);
   d.word(line,480,485,19,'#ffe4ad','center',2,'journal')
 }
 if(fade<1)d.rect(0,0,960,540,'rgba(8,12,12,'+(1-fade)+')');
 g.restore();return true
}

// Both animals stand on the real sandbank. There is no damage target,
// quest animal or ammunition cost in this binocular observation.
function family(root,v){
 const node=group(root,'모래톱에 남은 작은 발');
 function actor(young){
   const rig=beast('tiger'),step=poseBeast(rig);
   const get=n=>rig.getObjectByName(n);
   const head=get('Skull'),jaw=get('Jaw'),body=get('Spine');
   const front=get('Hip1/1'),toe=front.getObjectByName('Paw');
   const other=get('Hip-1/1').getObjectByName('Paw');
   node.add(rig);
   if(young){
     rig.name='늦게 따라온 새끼';
     rig.scale.set(.0177,.0152,.0151);
     head.scale.set(1.551,1.579,1.379);
     for(const k of [-1,1]){
       get('Ear'+k).scale.set(1.09,.952,1);
       get('Eye'+k).scale.x=1.124;
       for(const e of [-1,1])get('Hip'+k+'/'+e).getObjectByName('Paw').scale.set(1.18,1,1.104)
     }
     get('Switch0').scale.z=.796;get('Fang').visible=false
   }else{rig.name='물가에서 기다린 어미';rig.scale.setScalar(.036)}
   return {rig,head,jaw,body,step,front,toe,other,get}
 }
 const young=actor(true),mother=actor(false);
 // Show each small impression as its paw takes the weight. Keep the
 // larger stencil intact so the four outside toes remain legible.
 const prints=[[.675,1.269,-.15],[.991,1.008,-.361],[1.341,.802,-.154],
   [1.71,.531,-.39],[2.016,.349,-.177],[2.368,.082,-.406]].map(([time,x,z],i)=>{
     const pad=group(root,'새끼의 모래 자국 '+i);
     const ink=new Blocks(pad,v.material,'작은 앞발',0);
     impression(ink,x,z,-1.397,'tiger',.132,'wet',shore+.0035);ink.flush();
     pad.visible=false;return {pad,time}
   });
 return {node,young,mother,prints}
}

// Walk up to the print, smell it, and stop with one paw on its pad.
// The toe is pinned only during the planted part of the stride.
function small(a,t,root,stamp){
 const {rig,head,jaw,body,step,toe,get}=a;
 const walk=smooth(.054,3.192,t),follow=smooth(9.943,12.487,t),run=smooth(11.923,15.931,t);
 const plant=wave(t,2.543,2.833,4.657,5.326);
 const shift=smooth(4.68,5.68,t);
 const gait=clamp(smooth(0,.143,walk)*smooth(1,.854,walk)+4*follow*(1-follow)+4*run*(1-run)+.4*4*shift*(1-shift));
 const cycle=.29+3.35*walk+.333*shift+1.58*follow+4.31*run;
 const sniff=wave(t,2.078,3.213,3.868,4.678);
 const call=wave(t,.982,1.081,1.311,1.487)+wave(t,4.758,4.911,5.037,5.265);
 const lift=wave(t,4.148,5.121,8.391,9.912);
 const snuggle=wave(t,6.611,7.344,8.112,8.823);
 const curl=wave(t,9.753,10.779,11.86,13.014);
 const z=stamp.position.z-.127+.069*(1-walk)+.047*shift+.62*follow+1.28*run;
 const x=stamp.position.x+.172+1.543*(1-walk)-.11*shift-.52*follow-1.592*run;
 rig.position.set(x,shore-.101*smooth(.16,.55,z),z);
 rig.rotation.y=-1.397-.141*shift+.899*curl+.546*run;
 step(t*1.31,gait,sniff*.894,lift*.618,.26*(1-shift)+.111*sin(4*t),cycle,0,0,0,0,0,0,sniff>.025?'drink':gait?'walk':'idle');
 body.position.y+=.539*sin(4*PI*cycle)*gait;
 head.rotation.x-=.216*call+.202*lift+.114*snuggle;
 head.rotation.z+=.173*snuggle-.087*lift;
 head.rotation.y-=.214*lift;
 head.position.y+=1.41*snuggle;
 jaw.rotation.x+=.354*call;
 for(const i of [-1,1])get('Ear'+i).rotation.y+=i*(.284*call+.327*wave(t,4.106,4.316,4.364,4.495));
 get('Switch0').rotation.x+=.763*lift+.36*sin(3.17*t)*gait;
 if(plant){
   toe.updateWorldMatrix(true,false);
   const p=root.worldToLocal(toe.getWorldPosition(a.pad??=V()));
   rig.position.x+=plant*(stamp.position.x-p.x);
   rig.position.z+=plant*(stamp.position.z-p.z)
 }
 return {gait,cycle}
}
function adult(a,t){
 const {rig,step,head,body,get}=a;
 const arrive=smooth(3.827,6.719,t),turn=smooth(9.274,12.183,t),cross=smooth(11.573,15.508,t);
 const yaw=1.494-2.527*turn,r=.557;
 const x=-1.834-1.541*(1-arrive)+r*(cos(yaw)-cos(1.494))-2.472*cross;
 const z=-.472+.174*(1-arrive)+r*(sin(1.494)-sin(yaw))+.741*cross;
 const gait=clamp(4.286*arrive*(1-arrive)+4.05*turn*(1-turn)+4.28*cross*(1-cross));
 const cycle=.17+1.48*arrive+1.252*turn+2.16*cross;
 const nose=wave(t,5.422,7.141,8.439,9.647);
 const answer=wave(t,3.912,4.044,4.284,4.561);
 const look=wave(t,9.772,11.206,11.637,12.579);
 const water=smooth(-.34,.414,z);
 rig.position.set(x,shore-.169*water,z);
 rig.rotation.y=yaw-.195*(1-arrive)-.215*cross;
 step(t,gait,.392*nose,.246*(1-nose),-.135-.36*look,cycle,0,0,0,0,0,0,nose>.031?'drink':gait?'walk':'idle');
 const touch=wave(t,7.096,7.462,7.72,8.139);
 head.rotation.x+=answer*.069*sin(43*t)+.042*nose-.082*look;
 head.rotation.z-=.126*nose;
 head.rotation.y+=nose*.076;
 head.position.y+=.491*answer*sin(43*t)+.486*touch;
 body.rotation.y+=.044*turn*(1-turn);
 get('Ear-1').rotation.z-=.29*wave(t,4.816,5.037,5.171,5.511);
 return {gait,cycle}
}

export function shoalCamera(v,c,m,{root,stamp}){
 if(m.moon||m.film==='falls')return;
 const eye=v.eye,focus=V(),from=V(),local=V(),world=V();
 const pool=v.uniforms.impulses.value;
 const base=m.replay?c.tale.mark(Storyline.chapters[4].steps[m.film==='lakeA'?1:2],4):c.hero;
 const young={ambient:true,stage:true},mother={ambient:true,stage:true};
 let pair,last=-1,session,count=0;
 const release=()=>{
   for(const animal of [young,mother]){
     animal.stop?.();animal.stop=null;animal.lastFoot=undefined
   }
 };
 function face(animal,p){
   // The field listener stays in the hide. Use the actual bearing of
   // each muzzle in the glass, at a constant audible distance.
   const n=7/Math.max(1,hypot(p.x-eye.position.x,p.z-eye.position.z));
   animal.x=base.x+8*n*(p.x-eye.position.x);
   animal.y=base.y+8*n*(p.z-eye.position.z)
 }
 function voice(a,key,gain){
   a.stop?.();
   a.stop=MarshAudio.grove(key,a.x/8,a.y/8,gain,a)
 }
 function pad(a,sound,pose,now){
   const n=Math.floor((pose.cycle+.499)*2);
   if(n!==sound.lastFoot&&sound.lastFoot!==undefined&&pose.gait>.24){
     const toe=n%2?a.toe:a.other;
     toe.getWorldPosition(world);
     if(world.y<.028){
       pool[4+count++%4].set(world.x,world.z,now,sound===young?.324:.551);
       v.waterMotion(now)
     }
     MarshAudio.grove(world.y<.028?'shallows':'wetPad',sound.x/8,sound.y/8,(sound===young?.233:.448)*(.641+.359*pose.gait),sound)
   }
   sound.lastFoot=n
 }
 function frame(now){
   if(!m.kitPlay){
     if(session){
       session=undefined;pair.node.visible=false;
       for(const {pad} of pair.prints)pad.visible=!!m.kitSeen;
       release()
     }
     if(allowed(m)&&!m.kitTried&&!m.kitHeard&&m.age>(m.film==='lakeA'?.488:1.732)){
       local.set(1.344,.321,-.42).applyMatrix4(root.matrixWorld);
       face(young,local);voice(young,'kitCall',.644);m.kitHeard=true
     }
     return
   }
   pair??=family(root,v);
   if(m.kitPlay!==session){
     session=m.kitPlay;last=-1;release()
   }
   const t=elapsed(m);
   pair.node.visible=true;
   for(const {pad,time} of pair.prints)pad.visible=t>=time;
   const a=small(pair.young,t,root,stamp),b=adult(pair.mother,t);
   pair.node.updateMatrixWorld(true);
   // The cub lifts its muzzle as the mother bends down. Align the tips
   // in the mother's neck coordinates, keeping all eight paws planted.
   const touch=wave(t,6.579,7.193,7.918,8.448);
   if(touch){
     const {young:k,mother:a}=pair;
     world.set(0,-1.084,11).applyMatrix4(k.head.matrixWorld);
     local.set(0,-.923,11).applyMatrix4(a.head.matrixWorld);
     const delta=a.body.worldToLocal(world).sub(a.body.worldToLocal(local));
     a.head.position.addScaledVector(delta.clampLength(0,2.873),touch);
     for(const side of [-1,1]){
       a.get('Eye'+side).scale.y*=1-.865*wave(t,7.099,7.295,7.418,7.649);
       k.get('Eye'+side).scale.y*=1-.955*wave(t,7.277,7.491,7.693,8.056)
     }
     a.head.updateMatrixWorld(true);k.head.updateMatrixWorld(true)
   }
   const move=smooth(.136,3.08,t),arrive=smooth(3.289,5.776,t);
   const near=wave(t,5.633,7.237,8.374,10.51),wide=smooth(9.38,11.64,t);
   const cross=smooth(10.972,15.746,t);
   const drift=.0041*sin(t*1.839)+.002*sin(t*3.893);
   const lean=wave(t,.884,2.678,3.776,5.431);
   const x=1.193*(1-move)-.044-.271*lean-.771*arrive+.216*near-.423*wide-2.24*cross;
   const y=.317+.024*(1-move)-.146*wave(t,1.719,2.931,3.686,4.774)+.283*arrive+.033*near-.031*wide;
   focus.set(x+drift,y+drift,-.29+.433*wide+.81*cross).applyMatrix4(root.matrixWorld);
   from.set(.257+.129*arrive,.964+.543*(1-arrive)+.19*wide+drift,4.18+1.05*wide).applyMatrix4(root.matrixWorld);
   eye.position.copy(from);eye.lookAt(focus);eye.fov=16.632-4.521*wave(t,.61,2.928,3.624,5.227)+12.58*arrive-12.117*near+5.003*wide;
   face(young,pair.young.head.getWorldPosition(world));
   face(mother,pair.mother.head.getWorldPosition(world));
   for(const [beat,who,key,gain] of [[1.047,young,'kitCall',.618],[3.985,mother,'softPrust',.842],[4.82,young,'kitCall',.527],[7.131,mother,'noseTouch',.893],[8.274,mother,'softPrust',.638]]){
     if(t>=beat&&last<beat&&t-beat<.243)voice(who,key,gain)
   }
   pad(pair.young,young,a,now);pad(pair.mother,mother,b,now);
   last=t
 }
 return {frame,release}
}
