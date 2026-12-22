import {packet} from './ferry/pair-slips.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {smooth,sin,PI,mix} from './land.mjs';

// Collect a single physical tuft. Its parent stays fixed at the thorn.
// Until the original story transaction succeeds the player can leave and
// recover the exact same specimen. The field does not own a second save.
export function riverCollection(b,sample,stem,yaw,tuft){
 const ctx=fieldBrush(b.material);
 const compare=packet(ctx,sample,b.material,tuft);
 const board=ctx.brush(sample,'여울강 표본지');
 const q=board.box;
 const sand=0xe0b574,paper=0xffedbc,ochre=0xb98348,ink=0x773d25;
 q(0,-.389,-.028,.274,.45,.014,sand);
 q(0,-.38,-.016,.257,.43,.012,paper);
 q(0,-.384,-.003,.253,.049,.006,0xe9c485);
 for(let j=0;j<8;j++){
   q(-.102+.014*j,-.362,-.001,.009,j%3?.007:.015,.007,ink)
 }
 q(.091,-.368,-.002,.037,.019,.008,ochre);
 q(.094,-.364,.003,.009,.017,.008,ink);
 const sheet=board.finish(),left=glove(ctx,sheet,-1);
 const flap=ctx.brush(sheet,'표본 고정 띠');
 flap.box(.103,-.006,0,.208,.026,.013,0x904c2e);
 flap.box(.114,.002,.008,.126,.012,.006,0xc68739);
 const strap=flap.finish();
 const finger=group(sample,'가시를 피하는 오른손'),right=glove(ctx,finger,1);

 return (c,clock)=>{
   const m=c.tale.modal?.node?.id==='burr'?c.tale.modal:null;
   const collected=c.tale.q.read.includes('burr');
   sample.visible=!collected;
   if(collected)return;
   const t=m?(m.at?3.56+m.time:m.time):0;
   const reach=smooth(.284,.961,t),snag=smooth(.935,1.3,t);
   const pull=smooth(1.149,1.928,t),present=smooth(1.516,2.491,t);
   const letGo=smooth(2.592,3.256,t);
   const sway=(.052+.19*c.weather.wind)*sin(clock*3.13+sin(clock*1.39));
   const align=m?.at?smooth(0,.92,m.time):0;
   const drift=mix(-.125,.28,align);
   sample.rotation.y=yaw+drift*pull;
   const breath=.005*sin(2.31*clock);
   const u=.041*pull-.063*present-.112*align;
   const v=.069*pull+.052*present+breath*pull;
   const z=.311*pull+.022*present+.144*align;
   const lift=.017*snag+.054*sin(PI*pull)+.009*present;
   stem.position.set(u+.014*sin(pull*PI)-.042*present,v+lift,z-.035*present);
   const free=1-snag;
   stem.rotation.set(.076*sin(clock*2.133)*free-.203*sin(PI*pull),.088*sin(clock*2.69)*free,
     sway*free+.226*sin(pull*PI)+.067*present,'YXZ');
   stem.scale.set(1-.213*snag,1+.126*snag-.157*pull,1-.85*present);
   finger.visible=reach>.001&&letGo<1;
   if(finger.visible){
     finger.position.copy(stem.position);
     right(.024,-.027,.003,reach*(1-letGo),-.278+.22*pull,.824)
   }
   sheet.visible=present>.001;
   if(sheet.visible){
     const rack=1-present;
     sheet.position.set(u-.244*rack,v-.46*rack,z-.033-.041*rack);
     sheet.rotation.set(-.363*rack,-.287*rack,.062*rack);
     strap.position.set(-.092,-.039,.041);
     strap.rotation.y=mix(-1.28,0,smooth(2.403,2.798,t));
     left(-.125,-.285,.008,1,-.258,.89)
   }
   compare(m,u,v,z);
   if(!m)return;
   if(!m.pulledFur&&t>=1.123){
     m.pulledFur=true;if(!m.at)MarshAudio.play('thornSlip',.086)
   }
   if(!m.openedSlip&&t>=1.655){m.openedSlip=true;MarshAudio.play('mapFold',-.18)}
   if(!m.fixedFur&&t>=2.647){m.fixedFur=true;if(!m.at)MarshAudio.play('oilWipe',.02)}
 }
}
