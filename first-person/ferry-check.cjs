const assert=require('node:assert/strict');
module.exports=async function ferry({ev,key,page,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.081)=>{await key(k);await step(dt)};
 const tap=async i=>{
   const xy=await ev(i=>{
     const field=document.querySelector('#field').getBoundingClientRect(),{c}=review;
     const b=c.tale.modal.buttons.find(b=>b.i===i);
     if(!b||b.y+b.h>=530||b.x+b.w>=958)throw Error('ferry button '+i);
     return [field.x+(b.x+.5*b.w)*field.width/960,field.y+(b.y+.5*b.h)*field.height/540]
   },i);
   await page.touchscreen.tap(...xy);await step(.05)
 };
 await ev(()=>{
   const {c,v,s,step}=review;
   c.runSeed=917;c.peril.grace=300;c.frontier.permit=0;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const resident=Villagers.spot({zone:0,person:2});
   Object.assign(c.hero,{x:resident.x-8,y:resident.y+18});
   Object.assign(s,{yaw:Math.atan2(8,18),pitch:-.098,down:1,stowed:true});
   review.keeper=resident;
   review.find=k=>v.scene.getObjectByName(k);
   review.stage=(raw,roast)=>{
     c.tale.close();c.conversation=Conversation.create(c);
     Object.assign(c.tale.q,{chapter:0,index:1,guide:true,read:['reed'],answers:{},ferryHelp:null,redThread:false});
     Object.assign(c.meals.stock,{raw,roast});
     step(.12)
   };
   review.saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   review.stock=()=>[c.meals.stock.raw,c.meals.stock.roast];
   const voice=MarshAudio.grove;review.cues=[];
   MarshAudio.grove=(k,...args)=>{if(['takeFood','lash','corkTap'].includes(k))review.cues.push(k);return voice(k,...args)};
   review.scrap=()=>{
     const cloth=review.find('노에 걸린 천막 조각'),hand=review.find('천막 조각을 받는 손');
     const project=y=>cloth.localToWorld(cloth.position.clone().set(0,y,.28)).project(review.e);
     const a=project(0),b=project(-3);
     if(!cloth.visible||!hand.visible||!(a.x>-.94&&b.x<.103&&a.y<.951&&b.y>-.9&&a.y>b.y+.178))throw Error('cloth out of frame '+[a.x,a.y,b.x,b.y]);
     if(!c.tale.modal.touchedThread||review.saved().redThread)throw Error('thread before turn-in')
   };
   review.preview=seconds=>{
     const paint=v.paint,counts=[],ranges=[];
     v.paint=t=>v.uniforms.clock.value=t;
     try{
       for(let j=0;j<Math.round(seconds*20);j++){
         step(.05);
         const mesh=review.find('금에 감은 삼끈'),p=review.find('나루의 노');
         if(!mesh||mesh.count>mesh.instanceMatrix.count||!mesh.instanceMatrix.array.every(Number.isFinite))throw Error('lashing');
         if(mesh.parent.parent.visible)counts.push(mesh.count);
         const center=p.getWorldPosition(p.position.clone()).project(review.e);
         ranges.push([center.x,center.y])
       }
     }finally{v.paint=paint}
     if(ranges.some(([x,y])=>!Number.isFinite(x+y)||Math.abs(x)>1||Math.abs(y)>1))throw Error('oar out of frame');
     return counts
   };
   review.stage(0,0)
 });
 await press('e',1.25);await tap(1);
 assert(await ev(()=>!review.c.tale.modal&&review.c.tale.current.id==='meal'&&!review.c.paused),'leave for food');
 await step(1);
 await press('e',1.23);await tap(0);await step(1.9);await tap(-1);await step(1);
 assert(await ev(()=>!review.c.tale.modal&&!review.saved().ferryHelp&&!review.find('노 손질 돕기').visible),'unfinished oar not saved');
 await press('e',1.23);await tap(0);
 const tied=await ev(()=>{
   review.cues.length=0;
   const parts=review.preview(6.1),saved=review.saved();
   return [Math.max(...parts),parts.at(-1),review.cues.filter(k=>k==='lash').length,review.c.tale.modal.at,saved.ferryHelp]
 });
 assert.deepEqual(tied,[68,66,4,0,null]);
 await step(.1);await tap(0);
 await ev(()=>{review.preview(2.53);review.scrap()});
 await press('e',.96);
 assert(await ev(()=>{
   const {c,saved,find}=review;
   return c.tale.current.id==='pages'&&saved().ferryHelp==='oar'&&saved().redThread&&!find('노에 걸린 천막 조각').visible&&!find('천막 조각을 받는 손').visible&&find('노 손질 돕기').visible&&find('금에 감은 삼끈').count===66
 }),'the repair remains on the shaft');
 for(const [raw,roast,source] of [[0,2,'roast'],[2,1,'raw']]){
   await ev(([a,b])=>review.stage(a,b),[raw,roast]);await press('e',1.21);await press('1');await step(1.57);
   assert(await ev(source=>review.c.tale.modal.node.food===source&&review.find('한 점을 건네다').visible,source));
   await press('Escape',.98);
   assert.deepEqual(await ev(()=>review.stock()),[raw,roast]);
   assert(await ev(()=>!review.c.paused&&!review.c.tale.modal&&!review.saved().ferryHelp));
   await press('e',1.28);await tap(0);
   if(raw)await tap(0);
   else await ev(()=>{review.cues.length=0;review.preview(4.6);if(!review.cues.includes('takeFood'))throw Error('grip sound')});
   await step(.1);
   assert(await ev(()=>review.c.tale.modal.at===0&&review.c.tale.modal.answer&&review.c.speakerLine?.line.includes('귀한 걸')),'skip stops on reply');
   assert.deepEqual(await ev(()=>review.stock()),[raw,roast]);
   await tap(0);await tap(0);await step(1);
   assert.deepEqual(await ev(()=>review.stock()),raw?[1,roast]:[0,1]);
   assert(await ev(source=>review.saved().ferryHelp===source&&!review.find('노 손질 돕기').visible&&
     review.c.tale.current.id==='pages'&&!review.find('한 점을 건네다').visible,source))
 }
 await ev(()=>review.stage(1,0));await press('e',1.2);await press('1');
 await ev(()=>review.preview(4.35));await press('e');
 await ev(()=>{review.preview(2.44);review.scrap()});
 await press('Escape',1.02);
 assert(await ev(()=>!review.saved().redThread&&review.find('노에 걸린 천막 조각').visible&&
   !review.find('천막 조각을 받는 손').visible&&review.c.tale.current.id==='meal'&&!review.c.paused),'return cloth');
 assert.deepEqual(await ev(()=>review.stock()),[1,0]);
 await ev(()=>review.stage(1,1));await press('e',1.19);await press('2');await press('e');await press('e');await press('e',1);
 assert.deepEqual(await ev(()=>review.stock()),[1,1]);
 assert(await ev(()=>review.saved().ferryHelp==='oar'&&review.c.tale.current.id==='pages'&&
   review.v.gpu.getContext().getError()===0&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('보리 · 노 손질 네 바퀴와 매듭, 생고기와 구운 고기 전달, 빨간 실 회수와 반환, 취소와 건너뛰기, 다시 찾아간 노, 보유분 검증')
}
