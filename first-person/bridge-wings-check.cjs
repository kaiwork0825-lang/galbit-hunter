const assert=require('node:assert/strict');

// The sighting belongs to the observer. Distinguish walking past, wading
// into the drinking lane, and watching both birds return above the deck.
module.exports=async function bridge({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 await page.waitForFunction(()=>review.game.photos.load().ready);
 const report=await ev(()=>{
   const {s,c,v,e,game,core,step}=review,t=c.tale,q=t.q;
   const site=t.mark(),home={x:286,y:454},seen=[];
   const find=i=>v.scene.getObjectByName('나무다리 제비 '+i);
   const a=find(1),b=find(2),m=a.matrix.clone(),p=e.position.clone();
   const paint=v.paint,habitat=MarshAudio.habitat;
   const check=(v,why)=>{if(!v)throw Error('나무다리 · '+why)};
   const letters=()=>c.letters.pageFor(q,0).join(' ');
   function talk(){
     Object.assign(c.hero,{x:site.x+7,y:site.y+18,moving:false});game.reset();
     step(.48);core.key('KeyE');step(.82);
     check(t.modal?.node?.id==='reed','missing Sujin');return t.modal.lines[0]
   }
   function start(where,yaw){
     Object.assign(c.hero,where);game.reset();c.phase=c.dayLength*.286;c.sun=Daylight.path(.286);
     Object.assign(c.weather,{rain:0,snow:0,wind:.24,cover:.18,wet:.12,fog:.07});
     Object.assign(s,{time:0,spent:22,yaw,pitch:.063,stowed:true,down:1,shots:0});
     c.hintTime=0;seen.length=0;
     step(.016);check(a.visible&&b.visible,'fresh pass')
   }
   c.peril.grace=600;q.keptGlove=true;
   v.paint=t=>v.uniforms.clock.value=t;
   MarshAudio.habitat=(name,x,z,...args)=>{
     if(name.startsWith('bridge')||name==='riffle'&&Math.abs(x-35.295)<.02)seen.push(name);
     return habitat(name,x,z,...args)
   };
   try{
     start(home,2.19);
     let above=99,lowest=99,spacing=99,beats=0,shared=0;
     for(let j=0;j<389;j++){
       step(1/30);
       for(const bird of [a,b]){
         check(bird.visible&&bird.count>28&&bird.count<=bird.instanceMatrix.count,'lost wing');
         const {x,y,z}=bird.position;
         if(Crossings.at(x*8,z*8))above=Math.min(above,y)
       }
       // Six torso blocks, then a seven-block head ending in the bill.
       b.getMatrixAt(12,m);
       p.set(0,-.5,.5).applyMatrix4(m).add(b.position);
       lowest=Math.min(lowest,p.y);
       if(p.y<.005){
         check(Math.hypot(p.x-35.295,p.z-52.102)<.43&&Marsh.wet(p.x*8,p.z*8),'no pool');beats++
       }
       spacing=Math.min(spacing,a.position.distanceTo(b.position));
       shared+=+!!b.userData.together
     }
     check(above>2.58&&spacing>.83,'clearance '+[above,spacing]);
     check(lowest>-.021&&lowest<.002&&beats>0&&beats<=4,'bill '+[lowest,beats]);
     check(!shared&&!q.bridgePair&&!letters().includes('제비'),'off-screen memory');
     check(seen.join()==='bridgeTurn,riffle,bridgeReply','sound '+seen);
     check(talk().includes('새 두 마리'),'ordinary greeting');
     core.key('Escape');step(.41);
     start({x:35.21*8,y:52.08*8},2.99);
     for(let j=0;j<97;j++)step(1/15);
     check(!seen.includes('riffle'),'waded into the pool');
     start(home,-1.093);
     for(let j=0;j<49;j++)step(1/15);
     s.shots++;
     for(let j=0;j<121;j++)step(1/15);
     check(!seen.includes('riffle')&&!q.bridgePair,'scared pair');
     start(home,-1.093);
     game.act('KeyK');s.zoom=s.lens=1.87;
     for(let j=0;j<281;j++)step(1/30);
     check(a.userData.together&&q.bridgePair&&letters().includes('제비'),'return');
     v.paint=paint;game.act('fire');step(.019);
     return {above,lowest,beats,spacing,seen,goal:t.current.id}
   }finally{v.paint=paint;MarshAudio.habitat=habitat;review.bridgeTalk=talk}
 });
 await page.waitForFunction(()=>!review.game.photos.load().saving);
 const photo=await ev(()=>review.game.photos.load().frames[0]?.photo?.note);
 assert.equal(photo,'먼저 간 제비가 돌아와 둘이 나란히');
 await key('k');await step(.11);
 const out=await ev(()=>{
   const {c,step,core,bridgeTalk}=review,t=c.tale,q=t.q;
   const first=bridgeTalk(),k=(code,d)=>{core.key(code);step(d)};
   k('Digit1',.45);
   for(let i=0;i<6&&t.modal?.node?.id==='reed';i++)k('KeyE',.37);
   step(.89);
   if(t.current.id!=='meal')throw Error('handoff '+JSON.stringify([t.current.id,t.modal?.node?.id,t.modal?.at,t.modal?.choice,t.modal?.unfolded,t.modal?.time]))
   Expedition.save(c);
   const saved=Expedition.read().frontier.story;
   return [first,saved.bridgePair,saved.read.join(),saved.answers.reed,
      c.letters.pageFor(q,0).join(' ').includes('작은 제비가 너였다며'),localStorage.getItem('goldmarsh.expedition.v1')]
 });
 assert(out[0].includes('장갑에 수놓은 제비 둘'));
 assert.deepEqual(out.slice(1),[true,'reed',0,true,'2D preserved']);
 console.log('나무다리 제비 · 난간 높이, 부리와 수면, 발소리와 총성, 시선과 사진, 수진과 첫 편지',report)
};
