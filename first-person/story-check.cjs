// Start in a fresh, offline manual-frame page. Skip travel between chapters
// and stage the final tiger broadside, leaving the investigation clocks,
// weapons, projectiles, dialogue, rewards and saves to the bundled game.
module.exports=async function(page,testSnow=false){
 const result=await page.evaluate(testSnow=>{
  const {core,c,s,game,v,e}=review;
  const key=code=>core.key(code),use=()=>key('KeyE');
  const tick=n=>{for(let i=0;i<n;i++)core.update(1/60)};
  const field=(n,shift=false)=>{
    for(let i=0;i<n;i++)game.update(1/60,{x:0,z:0,shift},true);
    game.animals.update(n/60)
  };
  const assert=(ok,msg)=>{if(!ok)throw Error('이야기 '+c.runSeed+' · '+c.tale.current.id+' · '+msg)};
  if(testSnow){TrailPlan.newSeed=()=>917;review.start(true)}else core.start();
  assert(c.tale.modal?.film==='prologue','opening');
  key('Enter');if(c.tutorial)core.leaveLesson();tick(2);
  const t=c.tale,q=t.q,f=c.frontier,h=c.hero;
  const place=(p,dx=0,dy=0)=>Object.assign(h,{x:p.x+dx,y:p.y+dy});
  const save=()=>{Expedition.save(c);return Expedition.read().frontier.story};
  // Keep unrelated hostile encounters out of the staged route.
  c.peril.grace=300;
  const start={wood:f.supply.wood,bandage:f.supply.bandage},permits=[];
  function summary(){
    assert(t.modal?.summary&&f.permit===q.chapter,'chapter summary');
    permits.push(f.permit);use();
    assert(save().chapter===q.chapter,'chapter save');
  }
  function visit(id,walked=false){
    assert(!t.modal&&t.current.id===id,'expected '+id);
    if(!walked)place(t.mark(),9,8);
    assert(t.near(),'unreachable interaction');
    use();
    if(t.modal?.film)return;
    assert(t.modal?.node?.id===id,'missing dialogue');
    for(let i=0;i<14&&t.modal?.node;i++){
      const m=t.modal;
      if(m.asking){
        const correct=m.test[2];
        if(m.node.work||id==='compare'||id==='echo'){
          key('Digit'+(1+(correct+1)%m.test[1].length));
          assert(m.wrong&&!q.read.includes(id),'incorrect answer advanced');
        }
        key('Digit'+(correct+1));assert(m.solved,'question');
      }else use();
    }
    assert(!t.modal?.node&&(q.read.includes(id)||id==='lair'&&q.visits.length<3),'dialogue unfinished');
    if(t.modal?.summary)summary()
  }
  const sequence=list=>list.split(' ').forEach(id=>visit(id));
  sequence('reed meal pages');
  place(t.lead());tick(65);assert(q.traces.includes('first'),'first search');
  sequence('first silt overlay crossingWord boat bank reedbed burr netShred netJoin riverWord mill pack den resin scratch name ledge water');
  assert(f.profile.canteen&&f.profile.glass,'canteen and glass');
  for(const [id,film] of [['watch','falls'],['north','lakeA'],['south','lakeB']]){
    if(id==='north')sequence('tube timeSlip fallsWord lake');
    visit(id);
    assert(t.modal?.film===film,'observation start');
    const phase=c.phase;
    use();tick(255);assert(t.modal.step===1,'first observation');
    use();tick(300);assert(t.modal.step===2&&c.phase===phase,'second observation');
    if(id!=='watch')assert(t.modal.moon===(q.lake===(id==='north'?0:1)),'wrong tiger');
    use();if(t.modal?.summary)summary();
  }
  sequence('smallTracks pace compare hut');
  if(testSnow){
    // Seed 917 naturally places a bear beside the third print. Neither
    // the identity nor the position of that animal is staged.
    const lead=t.lead(),bear=c.marks.find(a=>a.id===5031);
    assert(lead.search&&t.current.id==='drift'&&bear?.kind==='bear','snow trail');
    place(lead);game.reset();field(79);
    assert(c.threat===bear&&bear.pursuit?.stage==='guard'&&t.search.progress===0,'reading during guard');
    const yaw=Math.atan2(h.x-bear.x,bear.y-h.y),before=f.health;
    for(let i=0;i<86;i++){
      s.yaw=yaw;
      game.update(1/60,{x:0,z:1,shift:false},true)
    }
    const metres=Ecology.dist(h,lead)/8;
    assert(!bear.pursuit&&!c.threat&&metres>3.75&&metres<4.5,'disengage from snow bear');
    field(56);
    assert(q.traces.includes('drift')&&!t.lead().search&&f.health===before,'resume on next print');
    assert(save().traces.includes('drift'),'saved snow trail');
    return {step:'drift',bear:bear.id,metres,hp:f.health}
  }
  sequence('drift cabin');
  assert(f.profile.scope&&f.profile.coat&&t.modal?.film==='cabin','snow cabin');
  key('Digit5');assert(t.modal.lock>0,'cabin journal should be locked');
  const range=c.range;
  for(let i=1;i<=5;i++){
    key('Digit'+i);tick(i===3?264:126);
    assert(t.modal.detail&&t.modal.index===i-1,'missing cabin object '+i);
    use();
    if(i===4){
      assert(t.modal.heelAt!==undefined&&!q.room.includes(3),'turn the map before putting it down');
      tick(104);use()
    }
    if(i===2){
      key('Escape');
      assert(save().room.join(',')==='0,1','cabin save');
      visit('cabin');
    }
  }
  assert(t.modal.memory,'cabin memory');
  tick(540);sequence('oldPost mapTurn snowWord');
  assert(t.special&&c.range===range+45,'rifle range');
  sequence('ridge post');

  // Use a clear approach to the kiln, chosen from the generated terrain.
  // The boots, pursuing shadow and overlapping print come from real steps.
  const kiln=t.mark();
  const sound=MarshAudio.grove,calls=[];
  MarshAudio.grove=(name,x,z,k,p)=>{
    if(p)calls.push({name,anchor:x===p.x/8&&z===p.y/8});
    sound?.(name,x,z,k,p)
  };
  let approach;
  // Probe a little wider than the avatar at intervals below one walking
  // frame. A ray grazing a trunk can miss its edge between coarse samples
  // (seed 727037822), and c.collider deliberately lets a trapped person out.
  for(let i=0;i<144&&!approach;i++){
    const angle=i*Math.PI/72,dx=Math.sin(angle),dy=Math.cos(angle);
    let clear=true;
    for(let j=227;j>=17;j-=.25){
      const x=kiln.x+dx*j,y=kiln.y+dy*j;
      if(Districts.index(x,y)!==6||review.isBlocked(x/8,y/8,.366)){clear=false;break}
    }
    if(clear)approach={x:kiln.x+dx*227,y:kiln.y+dy*227};
  }
  assert(approach,'no clear kiln approach');
  place(approach);key('KeyQ');tick(2);
  function walk(p){
    for(let i=0;i<2200&&!t.near();i++){
      const dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy);
      c.axis=[dx/d,dy/d];tick(1)
    }
    c.axis=[0,0];tick(8);
    assert(t.near(),'walk blocked '+[h.x,h.y,p.x,p.y])
  }
  walk(kiln);visit('charcoal',true);
  const overlap=q.overlap;
  assert(overlap&&q.boots.some(b=>b.over&&b.x===overlap.x&&b.y===overlap.y),'missing physical overprint');
  assert(save().overlap?.x===overlap.x,'overprint save');
  walk(overlap);
  assert(q.heard,'missed growl');
  assert(calls.some(p=>p.name==='pad'||p.name==='squelch')&&calls.some(p=>p.name==='rumble')&&
    calls.some(p=>p.name==='flush')&&calls.every(p=>p.anchor)&&t.cat.scatter,'directional pursuit');
  MarshAudio.grove=sound;
  visit('echo',true);sequence('redLint windBend ridgeWord marsh');
  assert(t.cat.map().length===5&&t.cat.blocked(t.cat.actor),'early shot');
  const feeding=t.cat.map().find(p=>p.name==='먹이터');
  t.cat.pin(feeding);
  assert(t.mark().id===feeding.id&&save().pin===feeding.id,'habitat pin');
  visit('lair');
  assert(q.pin==null&&t.cat.blocked(t.cat.actor),'protected after one site');
  visit('lair');assert(t.cat.blocked(t.cat.actor),'protected after two sites');
  visit('lair');
  const tiger=t.cat.actor;
  assert(t.current.id==='hunt'&&!t.cat.blocked(tiger)&&t.cat.map().filter(p=>p.seen).length===3,'hunt unlock');
  assert(c.marks.filter(a=>a.storyAnimal).length===1,'duplicate tiger');
  place({x:3418,y:352});game.reset();game.act('KeyC');field(139);
  assert(t.cat.detail().includes('잠복'),'listening');

  // Transform an anatomical point to the actual first-person camera.
  // Fire through game.act, including aim time, breathing and bolt recovery.
  function shoot(z,y,zone,part){
    Object.assign(tiger,{x:3538,y:333,spot:4,state:'idle',wait:46,mode:'patrol',face:-1,alert:0,vx:0,vy:0});
    place(tiger,0,81);field(4);game.act('aim');field(80,true);
    const rig=v.scene.children.find(o=>o.isGroup&&o.name==='tiger'&&
      Math.hypot(o.position.x-tiger.x/8,o.position.z-tiger.y/8)<.02);
    assert(rig&&s.aim>.97&&c.focus>.93,'aim');
    const target=rig.localToWorld(e.position.clone().set(0,y,z));
    let hit;
    // The tiger can finish its escape facing either bank. Approach along
    // the local X axis so a side shot stays a side shot after it turns.
    for(const offset of [0,Math.PI,.15,-.15,Math.PI+.15,Math.PI-.15,.33,-.33,Math.PI+.33,Math.PI-.33]){
      const angle=rig.rotation.y+Math.PI/2+offset;
      place({x:target.x*8,y:target.z*8},81*Math.sin(angle),81*Math.cos(angle));field(3,true);
      const dx=target.x-e.position.x,dz=target.z-e.position.z;
      s.yaw=Math.atan2(dx,-dz);s.pitch=Math.atan2(target.y-e.position.y,Math.hypot(dx,dz));
      game.camera(0);game.target();
      hit=game.animals.sight();
      if(hit?.a===tiger&&zone(hit.vital))break;
    }
    assert(hit?.a===tiger&&zone(hit.vital)&&core.bandFor(tiger).chance===1,'ray '+[z,y]);
    const ammo=s.ammo;
    game.act('fire');assert(s.ammo===ammo-1,'trigger lock');
    field(46);
    assert(part?s.flash?.hit&&s.flash.zone===part:!s.flash?.hit,'confirmed shot '+part);
    if(part==='body')assert(!s.flash.down&&s.flash.grade==='normal','graze');
    if(part==='heart')assert(s.flash.down&&['critical','weak'].includes(s.flash.grade),'heart');
    game.lower();field(173);
    return [hit.vital.u,hit.vital.v].map(n=>Math.round(10*n)/10)
  }
  const low=shoot(11,6,p=>p.v<7);
  assert(tiger.alive&&!tiger.injured,'low shot');
  const graze=shoot(-9,21,p=>p.u<0&&p.u>-14&&p.v>9,'body');
  assert(tiger.injured&&tiger.alive&&save().marks.some(m=>m.blood),'blood trail');
  const heart=shoot(11,21,p=>Math.hypot((p.u-7)/5.8,(p.v-13)/4.8)<1,'heart');
  assert(t.current.id==='farewell'&&q.fallen?.fall===1&&!c.marks.some(a=>a.storyAnimal),'final hit');
  assert(v.scene.children.some(o=>o.name==='tiger'&&Math.abs(o.rotation.z)>1.45),'missing fallen tiger');
  assert(save().fallen?.coat==='halfear','farewell save');
  visit('farewell');assert(t.modal?.film==='ending','ending');
  // At the empty seat the player chooses what to do with the book,
  // then chooses whether to whistle when the second cup has been poured.
  let offered=false,opened=false;
  for(let i=0;i<4200&&t.modal?.film==='ending';i++){
    const m=t.modal;
    if(m.lastLook&&!m.lastLook.choice){opened=true;use()}
    else if(m.offered){offered=true;key('KeyO')}
    tick(1)
  }
  assert(opened&&q.bookGoodbye==='show'&&offered,'farewell choices');
  tick(15);
  const stored=save();
  assert(q.closed&&stored.closed&&!q.fallen&&!t.guided&&c.home&&Frontier.canTrade(c),'free exploration');
  assert(q.read.length===Storyline.chapters.flatMap(a=>a.steps).length&&q.memories.length===6&&q.relics.length===13,'journal');
  assert(permits.join(',')==='1,2,3,4,5,6,7'&&c.total===1&&f.supply.wood===start.wood+16&&
    f.supply.bandage===start.bandage+8,'chapter rewards');
  return {permits,steps:q.read.length,memories:q.memories.length,relics:q.relics.length,low,graze,heart};
 },testSnow);
 console.log(testSnow?'흰 숨과 불곰':'이야기 1~8장',result);
 return result;
};
