const assert=require('node:assert/strict');

module.exports=async function upgradeCheck({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step}=review,o=c.journey.camps[0];
   Object.assign(c.hero,{x:o.x,y:o.y+29});
   Object.assign(o,{built:true,level:1,decor:2,pantry:{raw:3,roast:1},fire:180});
   c.frontier.supply.wood=0;
   Object.assign(s,{yaw:.15,pitch:-.17});
   step(.1);
   const play=MarshAudio.play;
   window.cues=[];
   MarshAudio.play=(name,...args)=>{cues.push(name);play(name,...args)}
 });
 async function start(){
   await key('j');await key('3');await key('1');await step(.06)
 }
 await start();
 assert(await ev(()=>{
   const j=review.c.journey;
   return !j.busy&&j.panel===j.camps[0]&&j.panel.level===1&&j.sub==='cabin'&&j.message.includes('목재')
 }),'insufficient wood leaves the menu open');
 await ev(()=>{review.c.journey.close();review.c.frontier.supply.wood=6;review.step(.08)});
 for(const level of [2,3,4,5]){
   if(level===5)await ev(()=>{
     const {hero,journey:j}=review.c,o=j.camps[0];
     // A hunter standing inside the new footprint must end up outside.
     Object.assign(hero,{x:o.x+8,y:o.y-39});review.step(.06)
   });
   else if(level>2)assert(await ev(()=>!review.c.journey.busy));
   await start();
   const remaining=[0,6,5,4,3,0][level];
   const status=await ev(level=>{
     const {c,s,e,step,draw,game,v,ui}=review,j=c.journey,o=j.camps[0],r=c.upgrading;
     if(!r||r.level!==level||r.site!==o||!ui.playing||j.panel||!j.busy||c.pitching)throw Error('construction shot '+level);
     const name=level===5?'오두막 짓기':'쉼터 가꾸기',node=v.scene.getObjectByName(name);
     if(!node)throw Error(name);
     const pos=node.geometry.attributes.position.array,home=[s.yaw,s.pitch,c.hero.x,c.hero.y,s.ammo,c.phase];
     let last=pos.slice();
     const moved=[];
     game.act('KeyJ');game.act('aim');game.look(1,.7);game.act('fire');
     for(const t of [.24,.57,.91]){
       step(t*r.duration-r.time,{x:.5,z:1,shift:false});
       moved.push(pos.some((n,i)=>Math.abs(n-last[i])>.001));
       if(!pos.every(Number.isFinite)||j.panel||!j.busy||c.lens)throw Error('unstable mesh or controls');
       last=pos.slice();
       const eye=e.position.clone(),count=cues.length;
       draw(true);
       if(!eye.equals(e.position)||cues.length!==count||!last.every((n,i)=>n===pos[i]))throw Error('redraw drift')
     }
     if(home.some((n,i)=>n!==[s.yaw,s.pitch,c.hero.x,c.hero.y,s.ammo,c.phase][i]))throw Error('hero or clock moved');
     const cue=['','','kettle','axeBite','waterPour','tentLamp'][level];
     if(!cues.includes(cue))throw Error('missing '+cue);
     cues.length=0;
     const saved=JSON.parse(localStorage.getItem('fp.goldmarsh.expedition.v1')).frontier;
     step(r.duration-r.time+.05);
     if(node.parent||c.upgrading||j.busy||c.pitching||v.scene.getObjectByName(name)||!ui.playing||
       Math.hypot(e.position.x-s.x,e.position.z-s.z)>.001||Math.abs(e.rotation.y+s.yaw)>.001||Math.abs(e.fov-57)>.001)
       throw Error('failed to return from '+level);
     if(level===5&&c.hero.y<=o.y)throw Error('inside cabin');
     return [o.level,c.frontier.supply.wood,saved.camps[o.id].level,saved.supply.wood,moved,
       o.decor,o.pantry.raw,o.pantry.roast,v.gpu.getContext().getError()]
   },level);
   assert.deepEqual(status,[level,remaining,level,remaining,[true,true,true],2,3,1,0])
 }
 await page.reload();await key('Enter');await step(.12);
 assert(await ev(()=>{
   const {c,ui}=review,o=c.journey.camps[0];
   return o.built&&o.level===5&&o.decor===2&&o.pantry.raw===3&&o.fire>0&&c.frontier.supply.wood===0&&
     !c.journey.busy&&ui.playing&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }),'lodge restored');
 assert(await ev(()=>{
   const {c,s,game,step,v}=review,j=c.journey,o=j.camps[0];
   if(v.uniforms.cabin.value.w!==1)return false;
   // A generated trail can cross the stove. Neither the cooking page
   // nor investigation of the track should have to wait for a new map.
   const sign=c.quest.sites[0],evidence=sign.evidence;
   const saved=[sign.x,sign.y,evidence.x,evidence.y];
   const p={x:o.x+18,y:o.y+12.8};
   for(const a of [c.hero,sign,evidence])Object.assign(a,p);
   Object.assign(s,{yaw:0,pitch:-.3});step(.14);
   if(!Quests.near(c,p.x,p.y,26)||!s.facility)throw Error('stove and sign');
   game.act('KeyE');
   if(j.sub!=='food')throw Error('fixture over trail');
   j.close();step(.07);
   s.pitch=-1.24;step(.032);
   if(s.near!=='단서 조사')throw Error('trace on ground '+s.near);
   game.act('KeyE');
   if(c.reading?.b!==evidence)throw Error('read the original clue');
   c.reading=null;if(c.tracking)game.act('KeyQ');
   [sign.x,sign.y,evidence.x,evidence.y]=saved;
   for(const [x,z,pitch,menu,item] of [
     [2.25,1.6,-.3,'food'],[-4.3,2.55,-.28,'chest'],[4.95,2.76,-.4,'food','refill'],
     [4,2.31,.16,'trip'],[-.75,-.05,-.14,'time']
   ]){
     Object.assign(c.hero,{x:o.x+x*8,y:o.y+z*8});Object.assign(s,{yaw:0,pitch});step(.14);
     game.act('KeyE');
     if(j.panel!==o||j.sub!==menu||item&&j.buttons()[j.choiceIndex]?.id!==item)
       throw Error('expected '+menu+' from '+s.near+', got '+j.sub);
     j.close();step(.05)
   }
   return true
 }),'open built facilities with E');
 await key('j');await key('3');
 assert(await ev(()=>review.c.journey.buttons()[0]?.id==='display'),'maximum level unlocks display');
 console.log('2~5단계 조립과 효과음 · 목재 부족과 차감 · 시점 복귀 · 오두막 복원과 전리품 전시')
}
