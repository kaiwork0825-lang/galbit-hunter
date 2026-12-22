const assert=require('node:assert/strict');
// A real trip including survival, the moving tiger and return home. The test
// reads the world to steer and aim. It neither moves the actor nor changes
// health, weather, ammunition, hit chance, time, supplies or invulnerability.
module.exports=async function expedition({page,ev,step,key},seed){
 // node first-person/check.cjs --expedition 917 --resume
 // Only the browser's ordinary save travels between sessions.
 const reload=process.argv.includes('--resume');
 let meals=0,restored=0;
 const bookmark=()=>ev(()=>{
   const c=review.c,t=c.tale,q=t.q;
   return {seed:c.runSeed,chapter:q.chapter,index:q.index,id:t.current.id,hint:t.current.hint,
     lead:t.lead()?.name,read:q.read,answers:q.answers,relics:q.relics,memories:q.memories,
     visits:q.visits,traces:q.traces,walks:q.walks,seenAt:q.seenAt,permit:c.frontier.permit,
     supplies:c.frontier.supply,guide:q.guide}
 });
 const resume=async chapter=>{
   // Compare the same representation the game persists. JSON encodes
   // -0 on the walking map as 0 and omits unset optional properties.
   const before=JSON.parse(JSON.stringify(await bookmark()));
   assert.equal(before.chapter,chapter);assert.equal(before.index,0);
   assert(before.guide&&before.hint.includes(before.lead));
   meals+=await ev(()=>review.care.length);
   await page.reload();
   assert(await ev(()=>review.c.resuming&&review.ui.mode==='ready'));
   assert.deepEqual(JSON.parse(JSON.stringify(await bookmark())),before,'restored chapter '+(chapter+1));
   await step(.12);await key('l');await step(.47);
   assert(await ev(()=>!!review.ui.lastEvening));
   await key('e');await step(.16);
   assert(await ev(()=>review.ui.mode==='play'&&review.c.tale.guided&&!review.c.paused));
   assert.equal((await bookmark()).id,before.id);
   restored++;
   console.log('저장 후 이어가기',chapter+1,before.hint,before.read.length)
 };
 await require('./footpath-check.cjs')({page,ev,step,key},seed,async()=>{
   await ev(()=>{
     const {c,game,s,step,ui}=review, t=c.tale;
      const {meals:m,frontier:f}=c;
      const events=[];review.care=events;
      review.stopForSupplies=()=>{
        if(c.threat||m.action||m.modal||!m.available||ui.mode!=='play'||s.aiming)return;
        const bag=(k)=>{
          game.act('KeyI');
          if(!m.pack)return;
          for(let i=0;i<6&&m.pack.key!==k;i++)m.keyDown('ArrowRight');
          m.keyDown(m.pack?.key===k?'Enter':'Escape')
        };
        const fresh=Supplies.source(c.hero);
        if((f.bleed||f.health<69)&&f.supply.bandage)game.act('KeyV');
        else if(fresh&&m.stock.water<720&&m.stock.water<m.capacity)game.act('KeyT');
        else if(fresh&&m.hydration<65)game.act('KeyF');
        else if(m.hydration<47&&m.stock.water>0)bag('water');
        else if(m.fullness<46&&m.stock.rice>0)bag('rice');
        else if((m.fullness<42||m.hydration<30)&&m.stock.berry>0)bag('berry');
        if(m.action){
           const kind=m.action.key||m.action.type,from=m.action.type,health=f.health;
           step(m.action.duration+.276,{x:0,z:0});
           events.push([t.current.id,kind,from,Math.round(health),Math.round(f.health),Math.round(m.fullness),Math.round(m.hydration),m.stock.water])
        }
      }
   })
 },reload?resume:null);
 if(reload)assert.equal(restored,7);
 const ending=await ev(()=>{
 const {c,s,game,step,hike,v,e,core,ui}=review,t=c.tale,q=t.q,cat=t.cat,animal=cat.actor;
 const rows=[],dist=Ecology.dist;
 const state=()=>[Math.round(c.hero.x),Math.round(c.hero.y),Math.round(c.frontier.health),
   Math.round(animal.x),Math.round(animal.y),Math.round(dist(animal,c.hero)/8),animal.mode];
 function face(x,y){
   s.yaw=Math.atan2(x-c.hero.x,c.hero.y-y);s.pitch=-.01
 }
 function aim(){
   const rig=v.scene.children.find(o=>o.isGroup&&o.name==='tiger'&&
      Math.hypot(o.position.x-animal.x/8,o.position.z-animal.y/8)<.74);
   if(!rig)return null;
   const goal=rig.localToWorld(e.position.clone().set(0,21,11));
   const dx=goal.x-e.position.x,dz=goal.z-e.position.z;
   s.yaw=Math.atan2(dx,-dz);s.pitch=Math.atan2(goal.y-e.position.y,Math.hypot(dx,dz));
   game.camera(0);game.target();
   const aim=game.animals.sight();
   if(aim?.a===animal)return aim.vital
 }
 const places=q.visits.slice();
 for(let i=0;i<224&&t.current.id==='hunt';i++){
    if(c.peril.revive){
       rows.push(['rescue',...state()]);
       const count=c.frontier.rescues-(c.peril.revive.returned?1:0);
       const walked=q.walks[7].metres;
       step(4.32,{x:0,z:0});
       const saved=Expedition.read().frontier;
       if(c.peril.revive||!c.home||!c.frontier.health||c.frontier.rescues!==count+1||
          Math.abs(q.walks[7].metres-walked)>.01||
          saved.story.visits.join()!==places.join()||t.current.id!=='hunt'||c.frontier.rescues>3){
         throw Error('rescue failed '+JSON.stringify(rows))
       }
       rows.push(['morning',...state()]);
       continue
    }
    if(ui.mode!=='play')throw Error('encounter interrupted '+JSON.stringify(rows));
    const range=dist(animal,c.hero);
    // The quarry is moving. Recheck from cover after each short leg,
    // instead of crossing the entire marsh to its now empty position.
    if(range>207){
       const stop=Math.max(range-96,133+4*(i%5));
       hike({x:animal.x,y:animal.y},stop);
    }else if(i&&rows.at(-1)?.[0]==='cover'){
       const n=i%2?1:-1;
       const side={x:animal.x+56*n,y:animal.y+56};
       hike(side,Math.max(22,dist(side,c.hero)-48));
    }
    if(c.peril.revive)continue;
    face(animal.x,animal.y);step(.16);
    if(c.peril.revive)continue;
    if(dist(animal,c.hero)>323){rows.push(['moving',...state()]);continue}
    game.act('aim');step(1.24,{x:0,z:0,shift:true});
    if(c.peril.revive)continue;
    let sight;
    for(let j=0;j<23;j++){
       if(c.peril.revive)break;
       sight=aim();
       if(sight&&c.focus>.765&&(Math.hypot((sight.u-7)/5.8,(sight.v-13)/4.8)<.93||
          sight.u>13&&sight.v>15&&sight.v<21||animal.injured&&sight.v>9))break;
       step(.073,{x:0,z:0,shift:true});
       sight=null
    }
    if(c.peril.revive)continue;
    if(sight){
       const before=s.ammo;
       game.act('fire');
       rows.push(['shot',...state(),sight.u.toFixed(1),sight.v.toFixed(1),before,s.ammo]);
       step(1.01);game.lower();step(2.71)
    }else{
       game.lower();step(.137);rows.push(['cover',...state()])
    }
 }
 if(t.current.id!=='farewell')return {rows,error:t.current.id};
 const walkTo=hike(t.mark(),17);
 game.act('KeyE');step(.187);
 if(t.modal?.film!=='ending')return {rows,error:t.modal?.film||'no ending'};
 for(let j=0;j<320&&t.modal?.film==='ending';j++){
   step(.214);const m=t.modal;
   if((m?.lastLook&&!m.lastLook.choice)||m?.offered)core.key('KeyE')
 }
 step(.236);
 const stored=Expedition.read().frontier;
 const summary=rows.filter((r,i)=>r[0]!=='moving'||i%12===0);
 return {rows:summary,rescues:c.frontier.rescues,walkTo,id:t.current.id,closed:q.closed,saved:stored.story.closed,places:q.visits.length,meals:review.care.length,chapters:q.read.length,home:c.home,cleared:c.frontier.cleared.length,shots:s.shots,ammo:s.ammo}
});
 if(ending.meals!=null)ending.meals+=meals;
 console.log('마지막 추적과 귀환',JSON.stringify(ending));
 assert(ending.closed&&ending.saved&&ending.chapters===49&&ending.home&&ending.cleared===0);
 assert(ending.meals>0&&ending.shots>0&&ending.places===3);
 const traces=await ev(()=>{
    const q=Expedition.read().frontier.story;
    return q.walks.map(row=>[Math.floor(row.metres),row.points.length,row.points.filter(p=>p?.length>2).map(p=>p.slice(2))])
 });
 console.log('걸어온 길과 방문 기록',JSON.stringify(traces));
 assert.deepEqual(traces.map(([,n,stops])=>stops.map(p=>p[0])),[
    [0,1,2,3,4,5,6],[0,1,2,3,4,5,6],[0,1,2,3,4,5],[0,1,2,3,4,5],
    [0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5,6],[0,1,1,1,2,3]
 ]);
 for(const [m,n] of traces)assert(m>10&&n>5&&n<=240);
 assert.equal(new Set(traces[7][2].slice(1,4).map(p=>p[1])).size,3);
 const check=await ev(()=>[Expedition.read().frontier.story.read.length,localStorage.getItem('goldmarsh.expedition.v1')]);
 assert.deepEqual(check,[49,'2D preserved'])
}
