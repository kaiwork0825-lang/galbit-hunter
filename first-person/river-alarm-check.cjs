// Turn away, turn back and break cover through real player updates.
// Observation should change testimony only if two groups were visible.
const assert=require('node:assert/strict');
module.exports=async function riverAlarm({ev,key,step,page}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.127);
 const scores=await ev(()=>{
   const {c,v,game,s,step}=review;
   let ok=0,total=0,clear=0,fewest=4;
   const node=Storyline.chapters[1].steps[3];
   for(let i=0;i<181;i++){
     const p=Tale.locate(i*37+8,1,node);
     for(const side of [-1,1]){
       total++;
       const h={x:p.x+side*13,y:p.y+13},plan=v.riverPlan(p,h);
       if(!plan)continue;
       const visible=plan.runs.filter(r=>c.grovePaths.sight(h,{x:r.x*8,y:r.z*8},.041));
       fewest=Math.min(fewest,visible.length);if(visible.length>=2)clear++;
       const spans=plan.runs.map(r=>Math.hypot(r.x-h.x/8,r.z-h.y/8));
       if(spans[0]>spans[1]&&spans[1]>spans[2]&&plan.runs.every(r=>!Marsh.wet(r.x*8,r.z*8)))ok++
     }
   }
   const paint=v.paint,grove=MarshAudio.grove;
   const birds=v.scene.getObjectByName('갈대숲 멧새');
   v.paint=t=>v.uniforms.clock.value=t;
   MarshAudio.grove=(k,...a)=>{
      if(['bough','thicketFlight','fieldPads','bramble'].includes(k))review.noises.push([k,...a.slice(0,2)]);
      return grove(k,...a)
   };
   c.runSeed=917;c.peril.grace=500;c.frontier.permit=2;c.roaming.settle();
   review.testWave=(how,rate)=>{
      c.frontier.story=null;
      const t=c.tale=Tale.create(c,c.tale.events,false),p=t.mark(node,1);
      Object.assign(t.q,{chapter:2,index:0,guide:true,
        read:Storyline.chapters.slice(0,2).flatMap(ch=>ch.steps.map(k=>k.id)),
        relics:['기름종이 수첩','검은 띠가 있는 털']});
      Object.assign(c.hero,{x:p.x+15,y:p.y+11,moving:false,running:false});game.reset();
      Object.assign(s,{stowed:true,down:1,crouch:false,creep:0,yaw:-1.04,pitch:-.07,spent:19});
      c.phase=.218*c.dayLength;c.sun=Daylight.path(.218);
      Object.assign(c.weather,{rain:0,snow:0,wet:0,wind:.2,cover:.157,fog:.04});
      game.camera(0);
      review.noises=[];
      let tips=0,tip,heading,maxBirds=0,marks=0,wind=0,onScreen=0;
      const initial=[c.hero.x,c.hero.y,c.frontier.vouchers,c.meals.capacity,s.ammo,c.marks.length];
      const dt=1/rate;
      const run=how==='away'?15.77:9.76;
      for(let i=0;i<run*rate;i++){
        const a=v.riverWave(),age=i/rate;
        if(a&&heading===undefined)heading=a.yaw;
        if(how!=='away'&&age>1.47&&heading!==undefined){
          s.yaw=how==='glance'&&age>2.61?heading-2.83:heading;s.pitch=.098
        }
        if(how==='shot'&&age>1.2&&age<=1.2+dt)s.shots++;
        if(how==='cover'&&age>1.26&&!marks){marks=1;review.oldSight=c.grovePaths.sight;c.grovePaths.sight=()=>false}
        step(dt);
        const clue=c.riverAlarm();
        if(clue?.includes('오른쪽'))tips++;
        if(!tip&&clue)tip=clue;
        wind=Math.max(wind,v.uniforms.riverRush.value.w);
        maxBirds=Math.max(maxBirds,birds.userData.riverFlight);
        if(birds.userData.riverFlight>0)onScreen++;
        if(birds.count>birds.instanceMatrix.count)throw Error('capacity')
      }
      if(how==='cover')c.grovePaths.sight=review.oldSight;
      const same=JSON.stringify(initial)===JSON.stringify([c.hero.x,c.hero.y,c.frontier.vouchers,c.meals.capacity,s.ammo,c.marks.length]);
      if(how==='stay'){v.paint=paint;step(.045)}
      return [!!t.q.sawFlight,t.scenario().lines[0],maxBirds,wind,tips,review.noises,
         !!v.riverWave(),v.uniforms.riverRush.value.w,same,tip,onScreen]
   };
   return {ok,total,clear,fewest}
 });
 console.log('강가에서 시선을 놓을 곳',scores);
 assert(scores.ok>=scores.total*.96&&scores.clear>=scores.total*.94);
 for(const [how,rate]of [['away',17],['glance',20],['shot',13],['cover',24],['stay',30]]){
    const data=await ev(([h,r])=>review.testWave(h,r),[how,rate]);
    const [saw,line,count,rush,tips,noise,wave,left,same,tip,frames]=data;
    console.log(how,rate,saw,count,Math.round(rush*100),tips,noise.map(a=>a[0]).join(','),wave,left,same,tip,frames);
    assert.equal(saw,how==='stay');assert.equal(line.includes('강까지 새들'),saw);
    assert(tips>0&&same&&!wave&&!left,JSON.stringify(data));
    if(how==='shot'){assert.equal(count,0);continue}
    assert(count===8&&rush>.91);
    const calls=noise.filter(([k])=>k==='thicketFlight');
    assert.equal(calls.length,3);assert(new Set(calls.map(e=>e[1])).size===3)
 }
 await ev(()=>Expedition.save(review.c));await page.reload();await step(.123);
 assert(await ev(()=>{
   const {c,v}=review,t=c.tale;
   return c.resuming&&t.q.sawFlight&&t.current.id==='mill'&&c.frontier.permit===2&&
      t.q.relics.filter(n=>n==='검은 띠가 있는 털').length===1&&
      localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'&&v.gpu.getContext().getError()===0
 }));
 console.log('두 무리를 본 경우에만 재인의 대사와 수첩이 바뀌고 표본 하나로 복원')
}
