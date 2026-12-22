const assert=require('node:assert/strict');

// Real dusk watch, first from behind the shrubs and then down the bank.
// Keep the completed watch timer and replace only the photograph.
module.exports=async function atTheNet({key,step,ev}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const trial=await ev(async()=>{
   const {c,game,v,s,e,step,ui}=review;
   const q=Contracts.jobs[10],w=Villagers.spot(q);
   c.runSeed=917;c.frontier.permit=1;c.peril.grace=517;c.roaming.settle();
   c.frontier.profile.glass=1;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.813,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;
   Object.assign(c.hero,{x:w.x+3,y:w.y+19});
   if(!Requests.accept(c,q))throw Error('accept');
   const a=Requests.ongoing(c,q);
   for(const p of a.sites){
    Object.assign(c.hero,{x:p.x-1,y:p.y+5});
    Requests.inspect(c,c.roaming.near(p.x,p.y,3,a.target,true))
   }
   const b=c.roaming.animal(a.target);
   review.startObservation(b);
   b.phase=1.73;

   const point=()=>{
     const at=game.animals.center(b),dx=at.x-e.position.x,dz=at.z-e.position.z;
     s.yaw=Math.atan2(dx,-dz);s.pitch=Math.atan2(at.y-e.position.y,Math.hypot(dx,dz));game.camera(0);game.target()
   };
   const from=(t,r=59)=>{
     Object.assign(c.hero,{x:b.x+r*Math.sin(t),y:b.y+r*Math.cos(t)});
     game.reset();Object.assign(s,{down:1,stowed:true,time:21,spent:25,permit:1,crouch:true,creep:1});
     game.camera(0);game.animals.update(0);point();point()
   };
   const look=(angle,r)=>{
     from(angle,r);
     if(c.hover!==b)throw Error('수달이 시야 밖에 있습니다.');
     game.act('KeyZ');point()
   };
   look(1.044,60);
   c.hintTime=0;
   let first,watch;
   for(let i=0;i<35;i++){
     point();step(.177);
     if(a.fulfilled&&!first){
        first=a.sighting;
        watch=a.watch;
        game.lower();
        look(-.071,57)
     }
     if(first&&a.sighting?.fish)break
   }
   const note=a.sighting;
   if(!note?.fieldPlate||!note.fish)throw Error(JSON.stringify([first?.reply,note?.reply,b.state,Fauna.period(c),a.watch]));
   const pic=new Image();pic.src=note.fieldPlate;await pic.decode();
   review.placed=pic.src;review.reward=c.wallet.gold+q.gold;
   game.lower();
   Object.assign(c.hero,{x:w.x+5,y:w.y+21});game.reset();
   Object.assign(s,{yaw:-.225,pitch:-.108,down:1,stowed:true});
   game.camera(0);c.hintTime=0;step(.094);
   return [first?.obscured,!!first?.fieldPlate,watch===a.watch,watch>=2,
     note.reply.includes('피라미'),pic.naturalWidth,pic.naturalHeight,note.fieldPlate.length<14000]
 });
 assert.deepEqual(trial,[true,false,true,true,true,256,144,true]);
 await key('e');await step(.091);await step(.9);
 assert(await ev(()=>review.c.book.contact?.name==='복만'&&
   review.v.printView?.getObjectByName('관찰 사진을 쥔 손').visible));
 await key('e');await step(.657);
 const report=await ev(()=>{
    const {c}=review;
    Expedition.save(c);
    const f=Frontier.create(Expedition.read().frontier).log[0]?.survey?.sighting;
    return [c.book.receipt?.key,c.wallet.gold===review.reward,f?.fieldPlate===review.placed,
      f?.fish,!!f?.reply?.includes('피라미')]
 });
 assert.deepEqual(report,[10,true,true,true,true]);
 console.log('찢긴 투망 · 관목 뒤 관찰, 물가에서 사진 보완, 복만에게 피라미 이야기와 사진 전달, 보상과 복원')
}
