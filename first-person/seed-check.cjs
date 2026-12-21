const assert=require('node:assert/strict');
module.exports=async function seeds({ev,page,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,game,v,step,s}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=950;c.roaming.settle();
   const t=c.tale;
   Object.assign(t.q,{chapter:7,index:1,guide:true,read:['reed','post','echo','marsh'],rifle:true,visits:[],marks:[],pin:null});
   for(const k in t.places)delete t.places[k];
   Object.assign(c.hero,{x:3101,y:230});game.reset();c.peril.grace=731;
   Object.assign(s,{time:20,spent:28,yaw:1.89,pitch:-.072,stowed:false,down:0,crouch:false});
   c.hintTime=0;game.camera(0);game.animals.update(0);
   review.labels=[];
   const hud=document.querySelector('#hud').getContext('2d'),text=hud.fillText;
   hud.fillText=function(name,...args){review.labels.push(name);return text.call(this,name,...args)};
   review.sounds=[];
   const play=MarshAudio.play;
   MarshAudio.play=(name,...a)=>{review.sounds.push(name);return play(name,...a)};
   step(.067);
 });
 assert(!await ev(()=>review.game.wind.ready()));
 await key('c');await step(.366);
 assert(await ev(()=>review.s.near==='부들 씨앗 날리기'));
 await key('e');await step(.751);
 assert(await ev(()=>review.s.scatter&&!review.c.tale.q.windLesson));
 // Raising the rifle before the fingers open cancels the gesture.
 await ev(()=>review.game.act('aim'));await step(.433);
 assert(await ev(()=>review.c.lens&&!review.s.scatter&&!review.c.tale.q.windLesson&&!review.sounds.includes('seedHush')));
 await ev(()=>review.game.lower());await step(.416);
 await key('e');await step(.98);
 const check=await ev(()=>{
   const {c,s,v,game,draw,step}=review,wind=game.wind;
   const row=v.handScene.getObjectByName('도윤이 가르쳐 준 바람 읽기');
   if(!s.scatter||!row?.visible)throw Error('no left palm');
   const bits=row.children.filter(o=>o.name==='부들 씨앗 한 올');
   const paint=v.paint,mark=s.scatter.time;
   const maximum=Math.tan(28*Math.PI/180);
   let error=0;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(let i=0;i<bits.length;i++){
       s.scatter.time=wind.delay(i)-1e-7;
       draw(false,0);
       // The hand has its own 56-degree lens and no camera rotation.
       const a=bits[i].getWorldPosition(v.eye.position.clone());
       const b=wind.release(i).project(v.eye);
       const dx=-a.x/a.z/maximum*270-b.x*480,dy=-a.y/a.z/maximum*270-b.y*270;
       error=Math.max(error,Math.hypot(dx,dy));
     }
     s.scatter.time=mark;
     for(let j=0;j<15;j++)step(.051)
   }finally{v.paint=paint}
   step(.066);
   if(!c.tale.q.windLesson||!review.labels.includes('도윤이 하던 말'))throw Error('forgot first lesson');
   s.yaw+=2.46;
   const a=wind.bits();
   for(let i=0;i<54;i++)game.update(1/60,{x:0,z:0},true);
   const velocity=Moontrail.wind(c);
   let dot=1;
   for(const q of a){
      const d=q.pos.clone().sub(q.start);
      dot=Math.min(dot,(velocity.x*d.x+velocity.y*d.z)/Math.hypot(d.x,d.z))
   }
   Expedition.save(c);
   return [bits.length,error,dot,wind.bits().filter(b=>b.gone).length,s.shots,s.ammo,Expedition.read().frontier.story.windLesson]
 });
 assert(check[0]===21&&check[1]<.01&&check[2]>.86&&check[3]===21&&!check[4]&&check[5]===5&&check[6],JSON.stringify(check));
 const spot=await ev(()=>{
   const {s,v,step,c,ui}=review,paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   for(let n=0;n<42;n++)step(.111);
   v.paint=paint;ui.touch=true;c.pointer.touch=true;review.labels=[];step(.071);
   const hit=ui.buttons.find(b=>b.id==='KeyE'&&b.w>224),rect=document.querySelector('#field').getBoundingClientRect();
   if(!hit)throw Error('missing touch prompt '+s.near);
   return [rect.x+rect.width*(hit.x+hit.w/2)/960,rect.y+rect.height*(hit.y+hit.h/2)/540]
 });
 await page.touchscreen.tap(...spot);await step(1.857);
 assert(await ev(()=>review.s.scatter&&review.sounds.filter(n=>n==='seedHush').length===2&&
   !review.labels.includes('도윤이 하던 말')&&review.labels.some(line=>String(line).startsWith('내 냄새가'))),'repeat in touch mode');
 const gates=await ev(()=>{
   const {c,s,v,game,step}=review;
   game.act('KeyC');step(.12);
   const canceled=!s.scatter;
   game.reset();s.crouch=true;step(.15);
   c.tale.q.read=['marsh'];step(.081);
   const hidden=!game.wind.ready()&&s.near!=='부들 씨앗 날리기';
   c.tale.q.read.push('post');
   const a=c.tale.cat.sites()[0];Object.assign(c.hero,{x:a.x+4,y:a.y+4});
   step(.113);
   return [canceled,hidden,s.near===c.tale.current.name,c.tale.q.visits.length,
      v.gpu.getContext().getError(),localStorage.getItem('goldmarsh.expedition.v1')]
 });
 assert.deepEqual(gates,[true,true,true,0,0,'2D preserved']);
 console.log('씨앗과 두 카메라의 오차, 돌아선 뒤 바람, 첫 기억과 터치, 조사 우선',check,gates)
}
