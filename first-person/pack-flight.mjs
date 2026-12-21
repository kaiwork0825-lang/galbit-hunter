import {V} from '../art/hunter/voxel.mjs';
import {angle,abs,height,hypot,min,clamp,damp,sin,cos,smooth,mix} from './land.mjs';
import {crossingRoute} from './pack-route.mjs';
import {inSight} from './field-sight.mjs';

const running=new WeakMap();
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
function idle(a){return !a.goal&&a.state==='idle'&&a.activity==='rest'}
function free(a){
 return a.alive&&!a.pursuit&&!a.retreat?.length&&!a.direct&&!(a.warning>0)&&!a.storyAnimal&&
   !a.young&&!a.detour
}
export function leavingPack(a){
 const w=running.get(a);
 if(!w||!free(a))return;
 if(w.at&&idle(a))return '달아나다 뒤를 돌아보는 중';
 if(a.goal===w.to||a.goal===w.out)return '무리에서 벗어나 달리는 중'
}

export function packFlight(c,v){
 const ndc=V(),head=V();
 let actor,journal,w,day,last,spent=false,still=0,next=0,quiet=0;
 const forget=()=>{
   if(actor)running.delete(actor);
   w=undefined;still=0
 };
 function current(a){
   return !!a&&a===actor&&c.tale?.q===journal&&c.day===day&&c.tale.current?.id==='pack'&&
     c.tale.guided&&!journal.howl&&!c.tutorial&&!c.journey.mounted&&!c.threat&&!Fauna.night(c)&&free(a)
 }
 c.packWatch=()=>{
   if(!w||!current(actor)||!leavingPack(actor)&&w.go||journal.sawFleeingWolf||w.away)return;
   if(w.at)return c.hero.moving?'걸음을 멈추고 늑대의 시선 따라가기':'늑대가 돌아보는 쪽 살피기';
   return w.go?'달아나는 늑대 지켜보기':'가지 꺾인 곳을 가만히 살피기'
 };
 c.followFlight=(a,dt,run,halt,good)=>{
   if(a!==actor||c.tale?.q!==journal||day!==c.day||c.now<last){
     forget();actor=a;journal=c.tale?.q;day=c.day;spent=false;next=quiet=0;last=c.now
   }
   const missed=c.now-last;last=c.now;
   if(dt>.216||missed>.42||!current(a)||c.tale.modal){
     forget();return false
   }
   if(!w){
     if(spent||journal.sawFleeingWolf||c.now<next||!idle(a)||a.suspicion>0||c.hero.running)return false;
     const p=c.tale.mark(),range=gap(c.hero,p);
     if(range<157||range>279||gap(c.hero,a)<120||gap(p,a)>94){still=0;return false}
     still+=dt;if(still<.229)return false;
     const path=crossingRoute(c,a,p,good);
     if(!path){next=c.now+1.03;return false}
     w={...path,start:c.now,go:false,at:false,away:false,age:0,run:0,watch:0,scan:0};
     running.set(a,w);spent=true;
     MarshAudio.grove('pineBreak',a.x/8,a.y/8,.935)
   }
   if(!w.go){
     if(!idle(a)){forget();return false}
     if(c.now-w.start<.837)return true;
     run(a,w.to,'run',39,'rest');
     w.go=true
   }
   if(w.away){
     if(a.goal!==w.out){quiet=c.now+.51;forget()}
     return false
   }
   if(!w.at){
     w.run+=dt;
     if(a.goal===w.to){
       const left=gap(a,w.to);
       a.velocity=35+26*smooth(0,.44,w.run)-35*smooth(27,0,left);
       return false
     }
     if(!idle(a)||gap(a,w.to)>2.36){forget();return false}
     halt(a,'rest',2.8);w.at=true
   }
   if(!idle(a)){forget();return false}
   w.age+=dt;
   if(w.age<2.74)return true;
   run(a,w.out,'run',58,'rest');w.away=true;
   return false
 };
 function aim(d,dt){
   const a=d.a;
   const active=w&&current(a)&&!w.away&&(w.at?idle(a):w.go?a.goal===w.to:idle(a));
   if(!active&&!d.shoulder)return;
   const f=d.shoulder??=joints(d);
   const k=active&&w.at?smooth(0,.191,w.age)*smooth(2.687,2.192,w.age):0;
   f.active=!!(k>0);
   f.press=d.dead?0:damp(f.press,k,k?27:13,dt);
   if(!f.press||f.press<.005)for(const b of f.legs)b.paw.rotation.z=0;
   if(!active||!w.at)return;
   const sign=Math.sign(w.look),u=w.age;
   f.u=u;f.sign=sign;
   const head=smooth(.119,.614,u)*smooth(2.44,1.981,u);
   const tilt=smooth(.311,.868,u)*smooth(2.53,2.021,u);
   const turn=sign*min(.81,abs(w.look)*.345)*tilt;
   const out=w.turn*smooth(2.295,2.967,u);
   d.yaw+=clamp(angle(w.yaw+turn+out-d.yaw),-dt*3.56,dt*3.56);
   f.glance=head;
   f.swivel=clamp(angle(w.yaw+w.look-d.yaw),-1.48,1.48);
   d.rest*=1-k;d.turn*=1-k;d.graze*=1-k;
   if(!w.sound&&u>.447){
     w.sound=true;
     MarshAudio.grove('pineHuff',a.x/8,a.y/8,.863,a)
   }
 }
 function look(d){
   const f=d.shoulder;
   if(!f?.press||f.press<.005||d.dead)return;
   const {press:k,u,sign,spine,ears,tail,jaw,glance}=f,mouth=d.mouth;
   const wind=sin(15.848*u),twitch=smooth(.907,1.13,u)*smooth(1.539,1.21,u);
   const lower=smooth(.47,0,u),shy=smooth(1.62,1.84,u)*smooth(2.262,1.983,u);
   spine.position.y=mix(spine.position.y,20.34-1.19*lower+.17*wind-.65*shy,k);
   spine.rotation.x=mix(spine.rotation.x,.092*lower-.043*glance+.061*shy+.014*wind,k);
   mouth.rotation.y=mix(mouth.rotation.y,f.swivel*glance+sign*(.169*twitch-.14*shy),k);
   mouth.rotation.x=mix(mouth.rotation.x,.21*lower-.182*glance+.061*shy+.017*wind,k);
   mouth.rotation.z=mix(mouth.rotation.z,sign*(.168*glance-.229*twitch-.121*shy),k);
   mouth.position.y+=k*(.794*glance-.64*shy);
   jaw.rotation.x=mix(jaw.rotation.x,.213-.149*glance+.047*wind+.1*shy,k);
   for(const [i,ear] of ears.entries()){
     const side=i?1:-1,perk=side===sign?twitch:shy;
     ear.rotation.y+=k*(side*(.44+.518*glance-.41*perk)-sign*.45*twitch);
     ear.rotation.x-=k*(.58+.17*glance-.53*perk-.166*shy)
   }
   for(const [i,b] of tail.entries())if(b){
     b.rotation.x-=k*(i===0?.694:i===1?.27:-.114);
     b.rotation.y=mix(b.rotation.y,sign*(.136+.052*cos(4.42*u-i*.489)),k)
   }
   brace(d,f);
   if(!f.active||!w||!current(d.a)||journal.sawFleeingWolf||c.tale.modal||v.eye==null)return;
   if(u<w.scan)return;
   w.scan=u+.083;
   if(!c.hero.moving&&glance>.87){
     mouth.getWorldPosition(head);
     if(inSight(c,v,head,ndc,.803,32)){
       if(w.last!=null&&u-w.last<.24)w.watch+=u-w.last;
       else w.watch=0;
       w.last=u;
       if(w.watch>.298){
         journal.sawFleeingWolf=true;c.saveRequested=true;
         c.tale.events.hint('날 본 게 아니야. 자꾸 서쪽을 돌아봐.',3.83)
       }
       return
     }
   }
   w.last=null
 }
 if(__DEBUG__){v.packRun=()=>w;v.packRoute=crossingRoute}
 // The guard's ordinary stop-bark would mask its breath at both stops.
 function breathing(a){
   return current(a)&&(w?.go||c.now<quiet)
 }
 return {aim,look,breathing}
}
function joints(d){
 const get=n=>d.rig.getObjectByName(n);
 const legs=[];
 for(const sx of [-1,1])for(const end of [-1,1]){
   const hip=get('Hip'+sx+'/'+end),foot=hip.getObjectByName('Foot');
   legs.push({sx,end,hip,foot,paw:foot.getObjectByName('Paw')})
 }
 return {legs,press:0,active:false,spine:get('Spine'),jaw:get('Jaw'),ears:[get('Ear-1'),get('Ear1')],
   tail:Array.from({length:4},(_,i)=>get('Switch'+i))}
}

// A front foot steps across the needles as each pair takes the turn.
// Put the others back on the sampled ground, including at a voxel edge.
function brace(d,f){
 const {u,press:k,sign}=f;
 const front=smooth(.11,.54,u)*smooth(.99,.597,u);
 const lean=smooth(1.912,2.33,u)*smooth(2.636,2.35,u);
 const dx=sin(d.yaw),dz=cos(d.yaw),rig=d.rig;
 for(const {sx,end,hip,foot,paw} of f.legs){
   const rear=end<0,same=(sx===sign)!==rear;
   const step=front*(same?1:.21)+lean*(same?.25:1);
   const upper=mix(hip.rotation.x,(rear?-.159:.136)-.4*step,k);
   const lower=mix(foot.rotation.x,(rear?.261:-.347)+.34*step,k);
   hip.rotation.x=upper;foot.rotation.x=lower;
   hip.rotation.z=mix(hip.rotation.z,sx*(.061+.137*step),k);
   paw.rotation.x=mix(paw.rotation.x,-upper-lower-.17*step,k);
   paw.rotation.z=-hip.rotation.z*k;
   const reach=12*cos(upper)+8*cos(upper+lower);
   const x=hip.position.x+sin(hip.rotation.z)*reach,z=hip.position.z-12*sin(upper)-8*sin(upper+lower);
   const level=height(rig.position.x+(x*dz+z*dx)*d.k,rig.position.z+(z*dz-x*dx)*d.k);
   const heightAtPaw=1+clamp((level+.002-rig.position.y)/d.k,-3.37,3.37);
   hip.position.y=mix(hip.position.y,reach*cos(hip.rotation.z)+heightAtPaw+step*2.83,k)
 }
}
