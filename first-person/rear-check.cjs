const assert=require('node:assert/strict');
module.exports=async function rear({ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,v,s,game,step}=review;
   const tale=c.tale,book=tale.q;
   c.runSeed=917;c.frontier.permit=5;c.roaming.settle();c.peril.grace=378;
   Object.assign(book,{chapter:5,index:1,read:['reed','meal','pages','first','name','watch','lake','north','south','compare','hut'],guide:true,lake:1,relics:['황동 열쇠']});
   for(const k in tale.places)delete tale.places[k];
   const m=tale.mark();
   Object.assign(c.hero,{x:m.x+3,y:m.y+56});
   game.reset();Object.assign(s,{yaw:-.04,pitch:-.076,stowed:true,down:1,time:15,spent:28});game.camera(0);
   c.phase=.134*c.dayLength;c.hintTime=0;
   Gear.apply(c,Gear.all.find(a=>a.id==='glass'));
   const calls=review.calls=[];
   for(const name of ['play','grove']){
     const orig=MarshAudio[name];
     MarshAudio[name]=(id,...a)=>{
       if(['snowProwl','rimeBreath','bough','sketchLine'].includes(id))calls.push([id,s.time,...a]);
       return orig(id,...a)
     }
   }
   step(.079);
   const paint=v.paint;
   review.resume=()=>{v.paint=paint;review.draw(true)};
   v.paint=t=>v.uniforms.clock.value=t;
   review.flow=n=>{for(let i=0;i<n;i++)step(.052)};
 });
 const terrain=await ev(()=>{
   const {c,v,isBlocked}=review,{height}=c.slopeProbe;
    const n=Storyline.chapters[5].steps.find(x=>x.id==='drift');
    let count=0,visits=0,trees=0,short=0,off=0,left=0;
    for(let i=0;i<267;i++){
       const p=Tale.locate(i,5,n),field={x:p.x/8,z:p.y/8};
       for(let k=0;k<4;k++){
         const yaw=.1883*i+Math.PI*k*.5;
         const x=field.x-9.7*Math.sin(yaw),z=field.z+9.7*Math.cos(yaw);
         if(isBlocked(x,z)||height(x,z)<.09)continue;
         const eye={x,z,y:height(x,z)+1.612};
         count++;
         const a=v.rearTest(eye,yaw,field);
         if(!a)continue;
         const d=Math.hypot(eye.x-a.x,eye.z-a.z),r=Math.atan2(a.x-eye.x,eye.z-a.z)-yaw;
         if(a.steps.length!==3||a.steps.some(b=>isBlocked(b.x,b.z,.24)||height(b.x,b.z)<.09)||Math.cos(r)>-.16||d>9.22||d<3)throw Error('invalid trace '+i+'/'+k+' r'+Math.cos(r)+' d'+d);
         visits++;if(a.tree)trees++;
         if(Math.sin(r)>0)left++;
         if(d<=3.36)short++;
         if(a.steps.some(b=>!['snow','falls'].includes(Land.region(b.x*8,b.z*8))))off++;
       }
    }
    return {count,visits,trees,short,off,left}
 });
 assert(terrain.count>810&&terrain.visits===terrain.count&&terrain.trees>560&&terrain.off===0&&terrain.left>238&&terrain.left<620,JSON.stringify(terrain));
 console.log('설원 267개 지도, 네 방향에서 돌아보기',terrain);
 const check=()=>ev(()=>{
   const {c,calls,v}=review,b=c.backSnow;
   return [b?.beat,!!b?.awake,!!c.tale.q.sawWhiteBreath,!!c.lens,!!c.paused,
     calls.filter(a=>a[0]==='snowProwl').length,!!v.scene.getObjectByName('새로 눌린 눈 3')]
 });
 await ev(()=>review.flow(43));
 assert.deepEqual(await check(),[3,false,false,false,false,3,true]);
 await key('Escape');await step(.117);
 assert((await check())[4]);
 await key('Escape');await step(.13);
 await ev(()=>{
   const {e,s,c,flow,calls}=review,b=c.backSnow,old=[b.x,b.z];
   if(!b||b.distance<3.37||Math.abs(b.turnTo)<1.95)throw Error('a rear approach');
   const pan=calls.filter(a=>a[0]==='snowProwl');
   if(Math.sign(pan.at(-1)[2])!==Math.sign(b.turnTo))throw Error('wrong side');
   s.yaw+=b.turnTo;flow(16);s.pitch+=b.lower;flow(11);
   if(!b.awake||!b.fall||b.x!==old[0]||b.z!==old[1])throw Error('moved with camera');
   s.yaw+=.23;flow(6)
 });
 assert.deepEqual(await check(),[3,true,false,false,false,3,true]);
 await key('z');await ev(()=>review.flow(23));
 assert.deepEqual(await check(),[3,true,false,true,false,3,true]);
 await ev(()=>{
   const {s,c,flow}=review,b=c.backSnow;
   s.yaw+=b.turnTo;s.pitch+=b.lower;flow(5);
   if(b.held<=0||b.found)throw Error('must hold');
   flow(9)
 });
 assert.deepEqual(await check(),[3,true,true,true,false,3,true]);
 await key('z');await ev(()=>review.flow(11));
 assert(await ev(()=>{
   const {c,calls}=review;
   Expedition.save(c);
   const save=Expedition.read().frontier.story;
   return save.sawWhiteBreath&&save.index===1&&save.chapter===5&&!save.cabin&&
     calls.filter(a=>a[0]==='rimeBreath').length===1&&calls.some(a=>a[0]==='sketchLine')
 }));
 // Walk to a fresh encounter without optics. The original eight prints
 // and the roof still lead to the cabin after examining the other trail.
 await ev(()=>{
   const {c,game,flow,s,e,step}=review;
   const point=c.tale.mark();
   Object.assign(c.hero,{x:point.x+160,y:point.y});flow(4);
   if(c.backSnow)throw Error('stale trace');
   delete c.tale.q.sawWhiteBreath;
   Object.assign(c.hero,{x:point.x+3,y:point.y+56});
   game.reset();Object.assign(s,{yaw:-.04,pitch:-.076,stowed:true,down:1});
   game.camera(0);flow(47);
   const a=c.backSnow;
   if(!a||a.found||a.awake)throw Error('second approach');
   s.yaw+=a.turnTo;flow(12);
   for(let j=0;j<72&&!a.found;j++){
     s.yaw+=a.turnTo;s.pitch+=a.lower;
     step(.053,{x:0,z:a.distance>1.44?.6:0})
   }
   if(!a.found||!c.tale.q.sawWhiteBreath||a.distance>=3.36)throw Error('ground view '+JSON.stringify([a.turnTo,a.lower,a.distance]));
   Object.assign(c.hero,{x:point.x+6,y:point.y+13});flow(4);review.resume()
 });
 for(const k of ['e','e','e']){await key(k);await step(.73)}
 assert(await ev(()=>{
   const {c,v}=review;
   Expedition.save(c);
   const state=Expedition.read().frontier.story;
   return !c.backSnow&&c.tale.current.id==='cabin'&&state.cabin&&state.sawWhiteBreath&&
     v.gpu.getContext().getError()===0&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('흰 숨 · 실제 시선과 거리 · 소리 방향 · 쌍안경과 맨눈 · 발자국 세 개 · 산막과 수첩 저장')
}
