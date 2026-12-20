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
   const cues=[],words=[];
   g.fillText=function(label,...args){words.push(label);return print.call(this,label,...args)};
   MarshAudio.grove=(name,...args)=>{cues.push(name);emit(name,...args)};
   const quick=t=>{v.uniforms.clock.value=t};
   try{
     c.runSeed=917;c.frontier.permit=1;c.roaming.settle();
     Object.assign(c.hero,{x:-2370,y:-314});
     Object.assign(s,{time:31,yaw:-1.25,pitch:-.16,stowed:true,down:1});
     step(.051);
     const a=c.marks.find(o=>o.id===1810);
     ok(a?.kind==='croc'&&a.alive&&Marsh.wet(a.x,a.y),'seeded river resident');
     const path=v.uniforms.riverLanes.value;
     let seen=new Set(),strength=0,eyes,yaw,warning=0,health=c.frontier.health;
     v.paint=quick;
     for(let j=0;j<146;j++){
       const prior=a.pursuit?.stage;
       ui.move.z=prior||j>46?0:1;
       ui.move.x=avoid&&warning>3&&warning<36?1:0;
       step(.04);
       const stage=a.pursuit?.stage;
       if(!stage)continue;
       const rig=v.scene.children.find(m=>m.name==='croc'&&Math.hypot(m.position.x-a.x/8,m.position.z-a.y/8)<.02);
       ok(rig,'live crocodile');
       if(stage==='prowl'&&a.pursuit.t>.75){
         const lane=path[0];
         strength=Math.max(strength,lane.w);
         const p=rig.getObjectByName('Eye1').getWorldPosition(v.eye.position.clone());
         eyes=p.y;
         ok(Math.abs(eyes)<.25,'brow near waterline');
         if(lane.w>.3){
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
     ok(['prowl','warn','rush','recover'].every(k=>seen.has(k)),'encounter phases '+[...seen]);
     ok(words.includes('물가에서 물러서세요')&&words.includes('옆으로 피하세요'),'first person warnings');
     ok(strength>.6&&eyes>0,'approach visible');
     for(const cue of ['surfaceBreath','jawClap'])ok(cues.filter(k=>k===cue).length===1,'single '+cue);
     ok(avoid?c.frontier.health===health:c.frontier.health<health&&c.frontier.bleed,'source damage and evasion');
     ok(v.gpu.getContext().getError()===0,'WebGL');
     return [Math.round(strength*100),Math.round(c.frontier.health),c.frontier.supply.bandage]
   }finally{v.paint=paint;g.fillText=print;MarshAudio.grove=emit}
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
