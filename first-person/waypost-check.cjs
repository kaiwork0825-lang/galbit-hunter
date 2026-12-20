const assert=require('node:assert/strict');
module.exports=async function waypost({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async k=>{await key(k);await step(.042)};
 const locate=()=>ev(()=>review.c.waypost.place()?.label||'');
 await ev(()=>{
   const {c,s}=review;
   c.runSeed=917;c.peril.grace=200;
   c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(c.tale.q,{guide:true,chapter:0,index:2,read:['reed','meal']});
   const o=c.tale.mark();
   c.atlas.data.notes.push({x:o.x,y:o.y+7,text:'도윤의 야영지'});
   Object.assign(c.hero,{x:o.x+8,y:o.y+120});Object.assign(s,{time:23,spent:16,crouch:false});
 });
 await press('m');
 await ev(()=>review.c.atlas.center(review.c.atlas.data.notes[0]));
 await step(.09);
 const tap=async (x,y)=>{await ev(([x,y])=>{const a=review.c.atlas;a.press(x,y,0);a.drop(x,y)},[x,y]);await step(.038)};
 await tap(341,253);
 assert.equal(await ev(()=>review.c.atlas.bookTarget?.text),'도윤의 야영지','select a note close to a main quest');
 await press('f');
 assert.equal(await locate(),'도윤의 야영지');
 const note=await ev(()=>{
   const {c}=review;
   Expedition.save(c);
   const save=Expedition.read().frontier,reload=Frontier.create(save);
   return [reload.waypost.label,reload.story.index,c.tale.guided,save.waypost.away]
 });
 assert.deepEqual(note,['도윤의 야영지',2,true,true]);
 await tap(700,372);
 await page.locator('#mapnote').fill('도윤의 노란 천막');
 await press('Enter');
 assert.equal(await locate(),'도윤의 노란 천막');
 await tap(392,58);assert.equal(await locate(),'');
 await tap(815,430);assert.equal(await locate(),'도윤의 노란 천막');
 await press('Escape');
 assert.equal(await ev(()=>review.ui.mode),'play');
 const arrived=await ev(()=>{
   const {c,s,game,step}=review;
   const site=c.waypost.place(),start=Ecology.dist(c.hero,site);
   for(let j=0;j<340&&c.waypost.place();j++){
     s.yaw=Math.atan2(site.x-c.hero.x,c.hero.y-site.y);
     game.update(1/60,{x:0,z:1},true);c.waypost.tick()
   }
   step(.08);
   return [start,Ecology.dist(c.hero,site),c.tale.guided,c.tale.current.id,!!c.waypost.place(),
     Expedition.read().frontier.waypost,c.atlas.data.notes.length]
 });
 assert(arrived[0]>110&&arrived[1]<30);
 assert.deepEqual(arrived.slice(2),[true,'pages',false,null,1]);
 await press('m');await tap(250,443);
 await press('f');assert.equal(await locate(),'남쪽 본부');
 await press('f');assert.equal(await locate(),'');
 const deleted=await ev(()=>{
   const {c}=review,a=c.atlas,n=a.data.notes[0],w=c.waypost;
   w.choose(n);w.memo(n,true);
   w.choose({x:0,y:-Infinity,text:'불가'});
   return [!!w.place(),c.tale.guided,c.tale.current.id,localStorage.getItem('goldmarsh.expedition.v1')]
 });
 assert.deepEqual(deleted,[false,true,'pages','2D preserved']);
 console.log('Waypost, edit, reload, cancel, approach, home and unchanged story',note,arrived)
};
