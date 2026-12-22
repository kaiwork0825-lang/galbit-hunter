// Walk from the actual start. The path finder steers the player, never the
// field coordinates. Back out of a stare or sidestep a committed rush.
const assert=require('node:assert/strict');
module.exports=async function onFoot({ev,step,key},seed=917,prepare=null,resume=null){
 for(const code of ['Enter','Enter','k'])await key(code);
 await ev(seed=>{TrailPlan.newSeed=()=>seed;review.start(true)},seed);
 await key('Enter');if(await ev(()=>!!review.c.tutorial))await key('k');
 assert.equal(await ev(()=>review.c.runSeed),seed);
 if(prepare)await prepare();
 await step(.08);
 const bindWalk=()=>ev(()=>{
   const {game,c,s,v,step,ui}=review,h=c.hero,t=c.tale;
   if(!review.stopForSupplies)c.peril.grace=3400;
   v.paint=t=>v.uniforms.clock.value=t;
   const dist=Ecology.dist;
   function route(to,radius,gap){
     const open=[{x:h.x,y:h.y,cost:0,rank:0}];
     // The first stride uses a smaller collision probe. Never re-enter
     // the start from behind and plan a second, unchecked first stride.
     // A narrow gap by Gaeul on terrain 1911 exercises this case.
     const seen=new Map([[Math.round(h.x)+16384*Math.round(h.y),0]]);
     const valid=(x,y)=>Districts.allowed(c,x,y)&&!Terrain.wall(x,y)&&!c.collider(x/8,y/8);
     for(let i=0;i<46000&&open.length;i++){
       const a=open.pop();
       if(seen.get(Math.round(a.x)+16384*Math.round(a.y))<a.cost)continue;
       if(dist(a,to)<radius){
         const path=[];
         for(let b=a;b.parent;b=b.parent)path.push(b);
         return path.reverse()
       }
       for(const dx of [-gap,0,gap])for(const dy of [-gap,0,gap]){
         if(!dx&&!dy)continue;
         const x=a.x+dx,y=a.y+dy,code=Math.round(x)+16384*Math.round(y);
         const cost=a.cost+Math.hypot(dx,dy)*(Marsh.wet(x,y)?1.51:1);
         if(seen.get(code)<=cost||!valid(x,y)||!valid(x-dx*.5,y-dy*.5))continue;
         if(dx&&dy&&(!valid(x-dx,y)||!valid(x,y-dy)))continue;
         if(!a.parent){
           const fraction=.39/Math.hypot(dx,dy),startX=a.x+dx*fraction;
           if(!valid(startX,a.y)||!valid(startX,a.y+dy*fraction))continue
         }
         const node={x,y,cost,parent:a,rank:cost+1.56*Math.hypot(x-to.x,y-to.y)};
         seen.set(code,cost);
         let l=0,r=open.length;
         while(l<r){const q=(l+r)>>1;if(open[q].rank<node.rank)r=q;else l=q+1}
         open.splice(l,0,node)
       }
     }
     if(gap>2)return route(to,radius,2);
     throw Error((open.length?'search limit ':'no path ')+t.current.id+' '+[h.x,h.y,to.x,to.y])
   }
   let metres=0,ticks=0;
   const dodges=review.dodges=[];
   review.clearTrail=()=>{
     // The hunter cannot examine a track while under attack. Walk out
     // of the line of the jaws and try the same track again on foot.
     const who=c.threat;
     if(!who?.alive||who.storyAnimal)return false;
     const before=c.frontier.health;
     let side=1,blocked=0;
     for(let j=0;j<720&&c.threat?.alive&&!c.peril.revive;j++){
       const a=c.threat,p=a.pursuit,away=p?.stage==='guard',start={x:h.x,y:h.y};
       if(!p)break;
       const direction=p.stage==='warn'||p.stage==='rush'?Math.atan2(-p.dx,p.dy):Math.atan2(a.x-h.x,h.y-a.y);
       s.yaw=direction;
       game.update(1/60,{x:away&&blocked<6?0:side,z:away?-1:0,shift:false},true);
       const d=dist(h,start);
       if(d>.401)throw Error('evade step '+d);
       if(d<.023&&++blocked%16===0)side*=-1;
       metres+=d/8;ticks++
     }
     step(.08,{x:0,z:0});
     dodges.push([t.current.id,who.kind,Math.round(before),Math.round(c.frontier.health)]);
     return !c.peril.revive
   };
   review.hike=(to,stop)=>{
     if(ui.mode!=='play')throw Error('cannot leave '+ui.mode);
     const initial=metres,straight=dist(h,to)/8;
     let budget=0,stuck=0,legs=[],block;
     while(dist(h,to)>stop){
       if(budget++>69||stuck>3)throw Error('blocked '+t.current.id+' '+[h.x,h.y,to.x,to.y,dist(h,to),ui.mode,budget,stuck,block,legs.slice(-5)]);
       const start=metres;
       for(const p of route(to,stop-.25,stuck?2:4)){
         if(dist(h,to)<=stop||metres-start>11)break;
         for(let i=0;i<50;i++){
           if(dist(p,h)<.408)break;
           const before={x:h.x,y:h.y};
           s.yaw=Math.atan2(p.x-h.x,h.y-p.y);
           game.update(1/60,{x:0,z:1,shift:false},true);
           // The rescue sequence owns movement until dawn. Never count
           // its return to camp as part of the path or keep walking into it.
           if(c.peril.revive)return null;
           const d=dist(h,before);
           if(d>.401||c.returning||c.approach)throw Error('non-walking displacement '+d);
           if(d===0){
             block=[p.x-h.x,p.y-h.y,c.frontier.health,c.warmth,c.mode,!!c.peril.revive,
               !!c.reading,c.hintTime,c.alert,c.axis.join('/'),h.moving];
             break
           }
           metres+=d/8;ticks++
         }
       }
       // Refresh streamed terrain and actor meshes after each short leg.
       step(.006,{x:0,z:0});
       if(c.peril.revive)return null;
       review.stopForSupplies?.();
       if(c.peril.revive)return null;
       legs.push([Math.round(h.x),Math.round(h.y),(metres-start).toFixed(2)]);
       stuck=metres-start<.038?stuck+1:0
     }
     s.yaw=Math.atan2(to.x-h.x,h.y-to.y);
     step(.09,{x:0,z:0});
     return [Math.round(straight*10)/10,Math.round((metres-initial)*10)/10,Math.round(ticks/60)]
   };
   return [h.x,h.y,t.guided,t.current.id,c.frontier.permit,c.meals.stock.raw,c.meals.stock.roast]
 });
 const state=await bindWalk();
 assert.deepEqual(state,[230,455,true,'reed',0,0,0]);
 let chapter=0;
 const visit=async id=>{
   const arrival=await ev(id=>{
     const {c,hike,step}=review,t=c.tale,n=t.current;
     if(n.id!==id)throw Error('expected '+id+' got '+n.id);
     const lead=t.lead(),scan=lead.search&&hike(lead,12);
     if(scan){
       // A returning animal or another trail can interrupt the first
       // inspection. Let the hunter finish reading before moving on.
       for(let n=0;n<5&&!t.q.traces.includes(id);n++){
         const threat=c.threat;
         if(threat?.alive&&review.clearTrail()){
           // When backing away has already reached another visible print,
           // wait for the inspection there. Do not walk back into the den.
           const dist=Ecology.dist,prints=t.search.points.filter(p=>dist(p,lead)<=lead.radius);
           if(!c.threat&&prints.some(p=>dist(c.hero,p)<TrailGuide.reach-.5)){
             step(.76,{x:0,z:0});
             if(t.q.traces.includes(id))break
           }
           const safe=prints.filter(p=>dist(p,threat)>dist(lead,threat)+12&&
             !Terrain.wall(p.x,p.y)&&!c.collider(p.x/8,p.y/8));
           safe.sort((p,q)=>dist(c.hero,p)-dist(c.hero,q));
           hike(safe[0]||lead,12)
         }
         step(.87,{x:0,z:0})
       }
       if(!t.q.traces.includes(id))throw Error(id+' missing track '+JSON.stringify([lead,t.search?.progress,c.alert,c.tracking,c.threat?.kind,!!c.reading,!!c.reward,!!c.near,c.hero.x,c.hero.y,c.hero.moving,c.warmth,c.frontier.health]))
     }
     const leg=hike(t.mark(),n.person===undefined?21:23);
     if(!t.near())throw Error('no prompt for '+id+' '+[t.interactive,t.guided,c.tracking,c.lens?.photo,c.hero.x,c.hero.y,t.mark().x,t.mark().y,c.arriving,c.journey.busy]);
     return {scan,leg}
   },id);
   await key('e');await step(.112);
   const rows=await ev(id=>{
     const {core,c,step}=review,t=c.tale;
     if(t.modal?.film){
       const use=()=>core.key('KeyE');
       if(id==='cabin'){
         for(let k=1;k<=5;k++){
           core.key('Digit'+k);step(k===3?4.4:2.1);
           if(!t.modal.detail)throw Error('missing relic '+k);
           if(k===4){use();step(1.71);if(t.modal.heelAt===undefined)throw Error('map reverse')}
           use()
         }
         step(9)
       }else if(['watch','north','south'].includes(id)){
         use();step(4.25);use();step(5);use()
       }else throw Error('unexpected film '+id)
     }else if(t.modal?.node?.id!==id)throw Error('failed to interact at '+id);
     for(let i=0;t.modal?.node&&i<14;i++){
       const m=t.modal;
       if(id==='meal'&&m.node.choices?.[0]!=='노 손질 돕기')throw Error('no free route');
       core.key(m.asking?'Digit'+(m.test[2]+1):'KeyE');step(.126)
     }
     if(t.modal?.summary)core.key('KeyE');
     step(.107);
     if((!t.q.read.includes(id)&&id!=='lair')||t.modal)throw Error('not complete '+id);
     const saved=Expedition.read().frontier;
     if(!saved.story.read.includes(id)&&id!=='lair')throw Error('save missing '+id);
     return [t.current.id,saved.permit,saved.story.chapter]
   },id);
   if(resume&&rows[2]!==chapter){
     assert.equal(rows[2],++chapter);
     await resume(chapter);
     // Reloading destroys the route and supply callbacks along with the
     // old page. Bind both to the new hunter before taking another step.
     await prepare();
     await bindWalk()
   }
   if(!prepare)console.log(id,arrival,'next',rows)
 };
 for(const id of ('reed meal pages first silt overlay crossingWord boat bank reedbed burr netShred netJoin riverWord mill pack den resin scratch name ledge water watch tube timeSlip fallsWord lake north south smallTracks pace compare hut drift cabin oldPost mapTurn snowWord ridge post charcoal echo redLint windBend ridgeWord marsh lair lair lair').split(' '))await visit(id);
 const end=await ev(()=>{const {c}=review;return [c.tale.current.id,c.frontier.permit,c.tale.q.read.length,c.tale.q.visits.length,!!c.frontier.profile.canteen,c.frontier.cleared.length,localStorage.getItem('goldmarsh.expedition.v1')]});
 assert.deepEqual(end,['hunt',7,47,3,true,0,'2D preserved'])
};
