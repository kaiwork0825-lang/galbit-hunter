const assert=require('node:assert/strict');

module.exports=async function denCheck({ev,key,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const begin=await ev(()=>{
   const {c,s,game,step,v}=review;
   c.runSeed=386;c.peril.grace=500;c.frontier.permit=2;c.roaming.settle();
   const t=c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(t.q,{guide:true,chapter:2,index:2,
     read:['reed','meal','pages','first','boat','bank','reedbed','burr','mill','pack'],traces:['first','bank','pack']});
   const p=t.mark();
   Object.assign(c.hero,{x:p.x-77,y:p.y+33});game.reset();
   c.phase=c.dayLength*.38;c.sun=Daylight.path(.38);
   Object.assign(c.weather,{rain:0,wind:.28,snow:0});
   Object.assign(s,{stowed:true,crouch:false,down:1,time:19,spent:26,yaw:1.15,pitch:-.057});
   game.camera(0);step(.153);
   const a=review.den=c.marks.find(a=>a.id===8713);
   const play=MarshAudio.grove,heard=review.denSounds=[];
   MarshAudio.grove=function(n,x,z,k,b){
     if(n==='wolfWhine'||n==='wolfSniff')heard.push([n,b===a,x,z,v.denVisit()?.age]);
     return play.apply(this,arguments)
   };
   review.fast=n=>{
     const paint=v.paint;
     v.paint=t=>v.uniforms.clock.value=t;
     try{for(let i=0;i<n-.0001;i+=.05)step(Math.min(n-i,.05))}
     finally{v.paint=paint}
   };
   review.fast(1.64);
   return [a.kind,c.hero.sneak,!!v.denVisit(),c.denWatch(),a.x,a.y]
 });
 assert.deepEqual(begin.slice(0,3),['wolf',false,false]);
 assert(begin[3].includes('C'));
 await key('c');
 // Face away on the first nudge. A sound alone cannot grant the memory.
 const first=await ev(()=>{
   const {den:a,c,s,v,game,fast}=review;
   s.yaw=-1.926;game.camera(0);
   let maxStep=0;
   for(let j=0;j<190;j++){
      const x=a.x,y=a.y;
      fast(.05);maxStep=Math.max(maxStep,Math.hypot(a.x-x,a.y-y));
      if(v.denVisit()?.age>2.48)break
   }
   const d=game.animals.ridgeStag(a);
   return [v.denVisit()?.at,c.hero.sneak,!!c.tale.q.sawReturn,d.a===a,maxStep,review.denSounds.map(o=>o[0])]
 });
 assert.deepEqual(first.slice(0,4),[true,true,false,true]);
 assert(first[4]>.33&&first[4]<.73,JSON.stringify(first));
 assert.deepEqual(first[5],['wolfSniff']);
 const witnessed=await ev(()=>{
   const {c,s,v,game,den:a,fast,denSounds}=review;
   s.yaw=1.15;game.camera(0);
   fast(3.27);
   const d=game.animals.ridgeStag(a),f=d.atDen,w=v.denVisit();
   const dist=Math.hypot(f.nose.x-w.head.x,f.nose.z-w.head.z),lift=f.nose.y-w.head.y;
   const pad=f.legs.map(b=>{
     const p=b.paw.localToWorld(v.eye.position.clone().set(0,-1,0));
     return p.y-c.slopeProbe.height(p.x,p.z)
   });
   const result=[w.age,dist,lift,pad,c.tale.q.sawReturn,denSounds.map(o=>o.slice(0,2)),c.tale.scenario().lines[0]];
   fast(4.7);
   return [...result,!!v.denVisit(),denSounds.length,c.marks.filter(b=>b.id===8713).length]
 });
 const [age,gap,up,pads,remembered,heard,line,stale,count,wolves]=witnessed;
 assert(gap<.224&&up>.116&&up<.266&&Math.max(...pads.map(Math.abs))<.043,JSON.stringify(witnessed));
 assert(remembered&&line.includes('도윤아')&&!stale&&count===3&&wolves===1);
 assert.deepEqual(heard,[['wolfSniff',true],['wolfWhine',true],['wolfSniff',true]]);
 await ev(()=>{
   const {c,s,game,fast}=review,p=c.tale.mark();
   Object.assign(c.hero,{x:p.x,y:p.y+16});game.reset();fast(.166)
 });
 const press=async k=>{await key(k);await ev(()=>review.fast(.157))};
 await press('e');
 assert(await ev(()=>review.c.tale.modal?.lines[0].includes('도윤아')));
 await press('Escape');
 assert(await ev(()=>!review.c.tale.modal&&review.c.tale.q.sawReturn));
 for(let i=0;i<3;i++)await press('e');
 assert(await ev(()=>{
   const {c,v}=review;
   Expedition.save(c);
   const q=Expedition.read().frontier.story;
   return q.sawReturn&&c.tale.current.id==='resin'&&q.read.includes('den')&&c.frontier.permit===2&&
     localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'&&!v.gpu.getContext().getError()
 }));
 console.log('솔바람 숲 · 첫 부름은 등지고 듣기, 두 번째 접촉, 코와 네 발, 같은 늑대, 조사 취소와 기록',age,gap,up,pads)
}
