const assert=require('node:assert/strict');

module.exports=async function pitchCheck({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step}=review,o=c.journey.camps[0];
   Object.assign(c.hero,{x:o.x,y:o.y+29});
   Object.assign(s,{yaw:.61,pitch:-.16});step(.12);
   const play=MarshAudio.play;
   window.cues=[];
   MarshAudio.play=(name,...args)=>{
     if(name.startsWith('tent')||name==='fire')cues.push(name);
     play(name,...args)
   }
 });
 async function choose(){
   await key('j');await step(.06);await key('1');await step(.08)
 }
 await choose();
 assert(await ev(()=>{
   const {c,ui,v}=review;
   window.tent=v.scene.getObjectByName('천막 설치');
   return ui.playing&&tent&&c.pitching?.site===c.journey.camps[0]&&!c.pitching.site.built
 }),'new camp starts in the 3D field');
 const stages=await ev(()=>{
   const {c,v,step,draw,e}=review,site=c.pitching.site;
   const pos=tent.geometry.attributes.position;
   let prev=pos.array.slice();
   const stages=[];
   for(const t of [1.31,2.41,3.14,4.61,4.84,5.4]){
     step(t-c.pitching.time);
     if(tent!==v.scene.getObjectByName('천막 설치')||!pos.array.every(Number.isFinite))
       throw Error('broken tent geometry');
     const moved=pos.array.some((a,i)=>Math.abs(prev[i]-a)>.04);
     prev=pos.array.slice();
     const light=v.uniforms.firelight.value;
     stages.push({moved,lit:site.fire>0,light});
     if(t===3.14){
       const before=e.position.clone();
       draw(true);
       if(!before.equals(e.position)||!prev.every((a,i)=>pos.array[i]===a))
         throw Error('tent drift on redraw');
       if(c.lens||!site.built||site.level!==1)throw Error('pitch state')
     }
   }
   return stages
 });
 assert(stages.slice(0,4).every(state=>state.moved&&!state.lit),'floor, poles, roof, lamp');
 assert(stages[4].lit&&stages[4].light<stages[5].light&&stages[5].light>.6,'fire catches after lantern');
 await step(.36);
 assert.deepEqual(await ev(()=>cues),['tentPole','tentPole','tentCloth','tentTie','tentLamp','fire']);
 assert(await ev(()=>{
   const {s,c,e,v}=review;
   return !c.pitching&&!c.journey.busy&&!tent.parent&&!v.scene.getObjectByName('천막 설치')&&
     Math.hypot(e.position.x-s.x,e.position.z-s.z)<.001&&Math.abs(e.rotation.y+s.yaw)<.001&&
     Math.abs(e.fov-57)<.001&&v.gpu.getContext().getError()===0&&
     localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }),'return to first-person view');
 await page.reload();await key('Enter');await step(.1);
 assert(await ev(()=>review.c.journey.camps[0].built&&review.c.journey.camps[0].fire>0),'built camp persisted');
 await choose();await step(1.82);
 assert(await ev(()=>!review.c.pitching&&review.c.journey.rest?.lit&&!review.v.scene.getObjectByName('천막 설치')),'refuel without rebuilding');
 await step(.85);
 assert(await ev(()=>!review.c.journey.busy&&review.c.journey.camps[0].level===1),'original refuel duration');
 console.log('꽃여울 쉼터 · 지주와 천막 · 등불과 점화 · 1인칭 복귀 · 저장 복원과 장작 보충')
}
