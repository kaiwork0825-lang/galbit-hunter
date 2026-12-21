// The animal, stalks, wind, poses, camera and event timing all come from
// a normal run. The fixtures move the observer, never the animal.
const assert=require('node:assert/strict');
module.exports=async function perch({ev,page,key,step},open){
 const setup=async(mode,again=false)=>{
   if(again){
     await page.close();
     ({ev,page,key,step}=await open())
   }
   await ev(()=>TrailPlan.newSeed=()=>917);
   for(const k of ['Enter','Enter','k'])await key(k);
   await step(.12);
   await ev(mode=>{
     const {v,c,game,s,step,ui}=review;
     c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=517;
     const cat=mode==='lynx';
     Object.assign(c.hero,cat?{x:-186.94*8,y:-292.168*8}:{x:-354.846*8,y:-249.498*8});
     game.reset();
     Object.assign(s,{yaw:cat?2.78:-1.363,pitch:cat?-.027:-.046,stowed:true,time:31,spent:81,down:1});
     if(!s.crouch&&mode!=='stand')game.act('KeyC');
     c.hintTime=0;ui.hide=true;game.camera(0);step(.16);
     const r=v.lookout,grove=MarshAudio.grove;
     const test=review.perch={calls:[],phases:[],gap:0,turn:0,stems:0,contactFrames:0,bills:0};
     MarshAudio.grove=function(name,...args){
       if(name==='tailContact'||name==='tailCall')test.calls.push(name);
       return grove.call(this,name,...args)
     };
     const stalks=new Set();
     v.visitStems(s.x,s.z,6,p=>{if(p.head)stalks.add(p.head)});
     const paint=v.paint;
     review.advancePerch=frames=>{
       v.paint=t=>v.uniforms.clock.value=t;
       try{
         for(let i=0;i<frames;i++){
           step(.05);
           const phase=r.active?r.phase==='perched'&&r.settled?'settled':r.phase:'off';
           if(test.phases.at(-1)!==phase)test.phases.push(phase);
           if(!r.active)continue;
           if(!test.kind){
             test.kind=r.kind;test.count=r.flock.length;
             test.stems=r.flock.filter(o=>stalks.has(o.p)).length
           }
           if(r.flock[0].song!=null){
             const beak=v.scene.getObjectByName('아랫부리');
             if(beak?.visible&&beak.rotation.x>.1)test.bills++
           }
           for(const {p,contact:o,land} of r.flock){
             if(r.at<land||o.go>=0)continue;
             const d=Math.hypot(o.x-p.x,o.z-p.z);
             if(!Number.isFinite(d+o.y+o.turn))throw Error('invalid perch');
             if(o.turn<=0)test.gap=Math.max(test.gap,Math.abs(p.y-o.y));
             test.turn=Math.max(test.turn,o.turn);test.contactFrames++;
           }
         }
       }finally{v.paint=paint}
       return {...test,at:r.at,active:!!r.active,visits:r.visits}
     }
   },mode)
 };
 const run=n=>ev(n=>review.advancePerch(n),n);
 for(const kind of ['deer','lynx']){
   await setup(kind,kind==='lynx');
   const result=await run(390);
   assert.equal(result.kind,kind);assert.equal(result.visits,1);
   assert.equal(result.count,2);assert.equal(result.stems,2);
   assert.ok(result.bills>1&&result.turn>.94&&result.contactFrames>70&&result.gap<.035,JSON.stringify(result));
   assert.deepEqual(result.phases,['off','landing','perched','watch',...kind==='deer'?['settled']:[],'flight','off']);
   assert.deepEqual(result.calls,['tailContact',kind==='deer'?'tailContact':'tailCall']);
   console.log(kind,'·',result.phases.join(' → '),result.calls,result.gap)
 }
 await setup('stand',true);
 assert.equal((await run(85)).visits,0,'no encounter while standing');
 await key('c');
 assert.equal((await run(63)).phases.at(-1),'perched');
 await page.keyboard.down('w');
 const walk=await run(16);
 await page.keyboard.up('w');
 assert.equal(walk.phases.at(-1),'flight');
 assert(!walk.calls.includes('tailCall'),'a footstep is not a predator alarm');
 assert.equal((await run(150)).active,false);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('부들 · 걷는 소리에 이륙, 경고음 없음')
}
