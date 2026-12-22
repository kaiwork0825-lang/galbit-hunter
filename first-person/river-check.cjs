// A real resident of the lower river on two separate expeditions.
// The only difference during the encounter is the sideways movement key.
const assert=require('node:assert/strict');
module.exports=async function riverCheck({page,ev,key,step},mode){
 for(const k of ['Enter','Enter','k'])await key(k);
 const test=await ev(avoid=>{
   const {c,s,v,game,step,draw,ui}=review;
   const ok=(value,why)=>{if(!value)throw Error(why)};
   const g=document.querySelector('#hud').getContext('2d');
   const paint=v.paint,emit=MarshAudio.grove,print=g.fillText;
   const cues=[],words=[],marks=new Map();
   const spray=game.animals.onSpray,drop=game.animals.onDrop,fx=MarshAudio.play;
   const sprays=[],stages=[],drips=[],legacy=[];
   MarshAudio.play=(name,...args)=>{
     if(name==='wake'||name==='snap')legacy.push(name);
     return fx(name,...args)
   };
   g.fillText=function(label,...args){words.push(label);return print.call(this,label,...args)};
   MarshAudio.grove=(name,...args)=>{
     cues.push(name);
     const [x,z,,animal,,origin]=args;
     if(animal?.id===1810&&origin){
       const d=game.animals.ridgeStag(animal);
       const tip=v.eye.position.clone().set(0,4,23).applyMatrix4(d.mouth.matrixWorld);
       ok(tip.distanceTo(origin)<.002&&Math.hypot(x-tip.x,z-tip.z)<.002,'voice away from the snout');
       stages.push([name,animal.pursuit.stage]);
       if(name==='crocHiss')ok(d.rig.getObjectByName('Jaw').rotation.x>.26,'closed mouth hiss')
     }
     return emit(name,...args)
   };
   const quick=t=>{v.uniforms.clock.value=t};
   try{
     c.runSeed=917;c.frontier.permit=1;c.roaming.settle();
     Object.assign(c.hero,{x:-2370,y:-314});
     Object.assign(s,{time:31,yaw:-1.25,pitch:-.16,stowed:true,down:1});
     step(.051);
     const a=c.marks.find(o=>o.id===1810);
     ok(a?.kind==='croc'&&a.alive&&Marsh.wet(a.x,a.y),'seeded river resident');
     game.animals.onSpray=(x,z,k,dx,dz)=>{
       ok(Marsh.wet(8*x,8*z)&&a.pursuit?.stage==='rush','spray over the bank');
       sprays.push(Math.sign(dx*a.pursuit.dy-dz*a.pursuit.dx));
       spray(x,z,k,dx,dz)
     };
     game.animals.onDrop=(x,y,z,...args)=>{
       if(a.pursuit?.stage==='warn'&&Math.hypot(x-a.x/8,z-a.y/8)<3)drips.push(y);
       drop(x,y,z,...args)
     };
     const path=v.uniforms.riverLanes.value;
     let seen=new Set(),strength=0,eyes,yaw,warning=0,health=c.frontier.health;
     v.paint=quick;
     let still=0,drift=0,speed=0,first;
     for(let j=0;j<394;j++){
       const prior=a.pursuit?.stage;
       ui.move.z=prior||j>46?0:1;
       ui.move.x=avoid&&warning>3&&warning<36?1:0;
       const x=a.x,y=a.y;
       step(.04);
       const stage=a.pursuit?.stage;
       const icon=ui.dangerMarks.find(o=>o.id===a.id);
       if(!stage||stage==='recover')ok(!icon,'no stale icon');
       if(!stage)continue;
       if(icon){
         ok(icon.face===(stage==='guard'?'#ffdc31':'#ff3926')&&icon.y<icon.headY-6,'colour and position '+JSON.stringify(icon));
         marks.set(stage,icon.face)
       }
       const rig=v.scene.children.find(m=>m.name==='croc'&&Math.hypot(m.position.x-a.x/8,m.position.z-a.y/8)<.02);
       ok(rig,'live crocodile');
       const vx=Math.hypot(a.x-x,a.y-y)/.32;
       if(stage==='guard'){
         still+=.04;first??=[a.x,a.y];
         ok(a.x===first[0]&&a.y===first[1]&&!a.vx&&!a.vy,'hold rather than stalk');
         if(still>2)ok(Math.cos(Math.atan2(c.hero.x-a.x,c.hero.y-a.y)-rig.rotation.y)>.999,'guard gaze')
       }
       if(stage==='rush')speed=Math.max(speed,vx);
       if(stage==='prowl'&&a.pursuit.t>.75){
         drift=Math.max(drift,vx);
         const lane=path[0];
         strength=Math.max(strength,lane.w);
         const p=rig.getObjectByName('Eye1').getWorldPosition(v.eye.position.clone());
         eyes=p.y;
         ok(Math.abs(eyes)<.25,'brow near waterline');
         if(lane.w>.16){
           const nose=p.set(0,4,23).applyMatrix4(rig.getObjectByName('Skull').matrixWorld);
           ok(Math.hypot(nose.x-lane.x,nose.z-lane.y)<.05,'wake starts at muzzle')
         }
       }
       if(stage==='warn'){
         warning++;
         yaw??=Math.atan2(a.pursuit.dx,a.pursuit.dy);
         ok(Math.cos(yaw-rig.rotation.y)>.991,'bearing fixed after warning');
         if(warning===13){
           const jaw=rig.getObjectByName('Jaw');
           ok(jaw.rotation.x>.53,'jaw opens before charge');
           const count=cues.length;
           v.paint=paint;draw(true);draw(true);v.paint=quick;
           ok(count===cues.length,'paused frame repeated a call')
         }
       }
       seen.add(stage);
       if(stage==='recover'&&j>116)break
     }
     ui.move.x=ui.move.z=0;
     ok(['guard','prowl','warn','rush','recover'].every(k=>seen.has(k)),'encounter phases '+[...seen]);
     ok(['guard','prowl','warn'].every(stage=>marks.has(stage)),'visible crocodile icons '+JSON.stringify([...marks]));
     ok(!words.some(t=>/경계 중|노려봅|피하세요|물러서세요|돌아섭니다|돌진을 피했/.test(t)),'no narrator in an encounter');
     ok(still>=3.25&&still<3.55&&drift>.6&&drift<.92&&speed>10&&speed<12,'timing '+[still,drift,speed]);
     ok(strength>.18&&strength<.38&&eyes>0,'approach visible '+[strength,eyes]);
     const series='surfaceBreath,guard,crocHiss,warn,crocSurge,rush,jawClap,recover';
     ok(stages.join()===series&&!legacy.length,'jaw and shore timing '+[stages,legacy]);
     ok(cues.includes('tailWash')&&sprays.includes(-1)&&sprays.includes(1),'wake and spray '+sprays);
     ok(drips.length===4&&drips.every(y=>y>.05),'water on upper lip '+drips);
     ok(avoid?c.frontier.health===health:c.frontier.health<health&&c.frontier.bleed,'source damage and evasion');
     ok(v.gpu.getContext().getError()===0,'WebGL');
     return [Math.round(strength*100),Math.round(c.frontier.health),c.frontier.supply.bandage]
   }finally{
     v.paint=paint;g.fillText=print;MarshAudio.grove=emit;MarshAudio.play=fx;
     game.animals.onSpray=spray;game.animals.onDrop=drop
   }
 },mode==='avoid');
 if(mode==='aid'){
   await key('v');await step(.58);
   assert(await ev(()=>review.s.wrap?.type==='bandage'),'wrist wrapping');
   await step(.9);
   assert(await ev(([k,hp,n])=>{
     const {c,s}=review;
     const f=c.frontier;
     return !s.wrap&&!f.injury&&!f.bleed&&f.supply.bandage===n-1&&f.health>hp+26
   },test),'one completed bandage');
 }
 console.log(mode==='aid'?'악어의 돌진 · 부상과 붕대':'악어의 물결 · 돌진 회피',test)
}
