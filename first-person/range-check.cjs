const assert=require('node:assert/strict');

module.exports=async function rangeCheck({ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const result=await ev(()=>{
   const {c,s,e,v,game,core,step,draw}=review;
   const check=(ok,reason)=>{if(!ok)throw Error('rifle: '+reason)};
   const deer=c.marks.find(a=>a.kind==='deer'&&a.alive&&!Quests.target(c,a)&&!Requests.owner(c,a));
   check(deer&&c.range===60*8,'standard barrel');
   const gear={frontier:{profile:{rifle:4},story:{}}};
   check(Gear.range(gear)===76*8&&Armory.stats(gear).range===76&&Gear.all.find(item=>item.id==='rifle').effect(4).includes('+16 m'),'gear and book');
   gear.frontier.story.rifle=true;
   check(Gear.range(gear)===76*8+45,'story barrel');

   // Try several lines across the same marsh. The expedition randomises
   // clue clearings and herds, so never assume a tree-free firing lane.
   Object.assign(c.hero,{x:265,y:221});game.reset();
   s.pitch=.82;game.camera(0);draw(true);
   game.act('aim');
   const still={x:0,z:0,shift:true};
   step(1.15,still);
   check(s.aim===1&&s.focus>.95,'steady scope');
   function point(yaw){
     Object.assign(deer,{x:c.hero.x+8*84*Math.sin(yaw),y:c.hero.y-8*84*Math.cos(yaw),
       state:'idle',time:20,vx:0,vy:0,debt:0});
     s.yaw=yaw;game.camera(0);
     // Warm only the normal scene preparation callbacks, then let the
     // actual rig, ray and terrain decide whether the animal is covered.
     for(let i=0;i<60;i++){
       for(const prepare of v.beforePaint)prepare(e.position,s.time);
       if(v.uniforms.optics.value===1)break
     }
     check(v.uniforms.optics.value===1,'scope horizon');
     game.animals.update();
     const p=game.animals.center(deer);
     s.pitch=Math.atan2(p.y-e.position.y,84);game.camera(0);game.target();
     return c.hover
   }
   let blocked,open;
   for(let i=0;i<96&&(blocked==null||open==null);i++){
     const yaw=2*Math.PI*i/96,x=c.hero.x+672*Math.sin(yaw),y=c.hero.y-672*Math.cos(yaw);
     if(y>Land.south-30||!Districts.allowed(c,x,y)||Marsh.wet(x,y)||c.collider(x/8,y/8))continue;
     const hit=point(yaw);
     if(hit===deer)open=yaw;
     if(!hit)blocked=yaw
   }
   check(open!=null&&blocked!=null,'clear and obstructed lines');
   check(!point(blocked),'occluded');game.act('fire');
   step(1.4,still);
   check(s.ammo===4&&deer.alive&&!c.bodies.length&&!s.flash,'cover stops a shot');
   point(open);step(.015,still);
   check(deer.debt===0,'no distant motion batching');
   point(open);draw(true);
   check(c.hover===deer&&s.range>81&&s.range<85&&c.band.far&&c.band.chance===1,'long-range reticle');
   check(!core.bandFor(deer,60).far&&core.bandFor(deer,60.1).far,'effective range boundary');
   const metres=s.range,quest=c.quest.targetId;
   c.quest.targetId=deer.id;game.act('fire');c.quest.targetId=quest;
   check(s.ammo===4&&s.shots===1,'unread clues still protect the quest animal');
   game.act('fire');game.act('fire');
   check(s.ammo===3&&s.shots===2&&s.bolt>0&&deer.alive,'one round and bolt cycle');
   step(.17,still);
   check(deer.alive&&!s.flash?.hit&&!s.flash?.grade,'flight time beyond the nominal range');
   step(.34,still);
   check(!deer.alive&&c.bodies[0]?.uid===deer.uid&&s.flash?.hit,'long-range impact');
   check(s.flash.age<.3&&s.flash.age>.16,'feedback clock begins on arrival');
   game.lower();step(.54);
   check(v.uniforms.optics.value===0&&!v.gpu.getContext().getError(),'restore ordinary field');
   return Math.round(metres)
 });
 assert(result>80);
 console.log('기본 60 m · 총열 76 m · '+result+' m 원거리 명중 · 엄폐와 의뢰 잠금 · 탄약과 노리쇠');
};
