// Run in an isolated manual-frame page. Only travel, time of day, aim and
// the food drop are staged. The bundled expedition awards every objective.
module.exports=async function(page){
 const report=await page.evaluate(()=>{
  const core=window.expeditionView,s=core.scene;
  const key=code=>core.key(code),use=()=>key('KeyE');
  const tick=frames=>{for(let i=0;i<frames;i++)core.update(1/60)};
  const place=(o,dx=0,dy=0)=>Object.assign(s.hero,{x:o.x+dx,y:o.y+dy});
  const assert=(v,message)=>{if(!v)throw Error('사냥꾼 이야기 '+s.runSeed+' · '+message)};
  core.start();
  assert(s.tale.modal?.film==='prologue','missing prologue');
  key('Enter');if(s.tutorial)core.leaveLesson();tick(2);
  assert(s.tale.guided&&s.mode==='play'&&!s.frontier.permit,'new expedition');
  const story=s.tale,first=s.frontier;
  const {wood,bandage}=first.supply;
  for(const id of ['reed','meal','pages','first','silt','overlay','crossingWord']){
   assert(story.current.id===id,'story order '+id);
   if(id==='first'){
    const zone=story.lead();
    assert(zone.search,'search area');
    place(zone);tick(12);
    assert(story.search.progress>0&&!story.q.traces.includes(id),'search time');
    tick(54);
    assert(story.q.traces.includes(id)&&!story.lead().search,'follow paw prints');
   }
   place(story.mark(),8,7);use();
   assert(story.modal?.node?.id===id,'story interaction '+id);
   if(id==='first'){
    key('Digit1');
    assert(story.modal.wrong&&!first.permit,'wrong paw comparison');
    key('Digit2');
    assert(story.modal.solved,'retry paw comparison');
   }
   if(id==='overlay'){
    use();key('Digit3');assert(story.modal.wrong&&!first.permit,'wrong comparison of dated tracks');
    key('Digit2');assert(story.modal.solved&&!first.permit,'compare dated tracks')
   }
   if(id==='crossingWord')assert(!first.permit,'left before speaking to Sujin');
   for(let i=0;i<8&&story.modal?.node;i++)use();
   assert(story.q.read.includes(id),'unfinished dialogue '+id);
  }
  assert(story.q.relics.includes('기름종이 수첩')&&story.modal?.summary,'journal');
  assert(first.permit===1&&story.current.id==='boat'&&first.vouchers===1&&
   first.supply.wood===wood+2&&first.supply.bandage===bandage+1,'chapter handoff and rewards');
  use();Expedition.save(s);
  assert(Expedition.read()?.frontier.story.chapter===1,'chapter save');

  // Independent unlock path. A previously earned story permit would mask
  // a broken legend reward, so start a second run through the game's reset.
  core.restart();key('Enter');tick(2);
  const c=s.frontier,jobs=Contracts.jobs;
  const base=s.wallet.gold;
  assert(!c.permit&&jobs.length===80&&!Requests.available(s,jobs[9]),'legend starts locked');
  let clues=0,regionalClues,localGold,withdrawals=0,dressings=0;
  function investigate(b,zone=0){
   assert(b&&Districts.index(b.x,b.y)===zone,'missing evidence in district '+zone);
   place(b);
   assert(Trails.select(s,b),'cannot examine '+b.id);
   Trails.step(s,.5);
   assert(s.reading?.b===b,'inspection time '+b.id);
   Trails.step(s,.11);
   assert(!s.reading&&s.track===b,'trail ownership '+b.id);
   clues++;
  }
  let calls=0;
  function listen(a){
   assert(a.awaitCall&&!s.marks.includes(a),'quarry already visible '+a.id);
   const active=Requests.ongoing(s);
   // The trip to this area outlasts the previous reward toast.
   s.reward=null;
   const origin=active?.home||s.quest.habitat;
   s.tale.guide(false);place(origin);s.hero.moving=false;
   TrailGuide.step(s,.02);
   assert(s.trailEar.prompt(),'no prompt '+[a.id,s.mode,s.threat?.kind,s.near?.uid,
      s.trailGuide?.id,s.trailGuide?.index,!!s.reading,!!s.reward,!!s.tale.guided,s.fieldDone,s.frontier.settled]);
   s.trailEar.begin();
   TrailGuide.step(s,.59);
   assert(!s.marks.includes(a),'early cue '+a.id);
   TrailGuide.step(s,.68);
   for(let i=0;i<12&&s.trailGuide.ear?.turn;i++){
     review.s.yaw+=.54*s.trailGuide.ear.turn;TrailGuide.step(s,.12)
   }
   assert(!a.awaitCall&&s.marks.includes(a)&&s.trailGuide.ear?.heard,'not heard '+a.id);
   assert((a.x-s.hero.x)*Math.sin(review.s.yaw)-(a.y-s.hero.y)*Math.cos(review.s.yaw)<0,'appeared in front '+a.id);
   calls++
  }
  function hunt(a){
   place(a,a.x<0?68:-68);
   assert(core.bandFor(a).chance===1&&!Quests.locked(s,a)&&!Requests.locked(s,a),'shot blocked '+a.id);
   for(let attempts=0;a.alive&&attempts<5;attempts++){
     const total=s.total,gold=s.wallet.gold;
     core.shoot(a,core.bandFor(a));tick(85);
     if(a.alive){
        assert(a.vitality>0&&a.vitality<a.capacity,'body injury '+a.kind);
        assert(!s.bodies.some(b=>b.uid===a.uid)&&s.total===total&&s.wallet.gold===gold,'rewarded too early '+a.id)
     }
   }
   const body=s.bodies.find(b=>b.uid===a.uid);
   assert(!a.alive&&body?.fall===1,'fallen animal '+a.id);
   return body;
  }
  function visit(q){
   place(Villagers.spot(q),0,11);
   if(s.tracking)key('KeyQ');
   use();
   assert(s.book.contact===Villagers.spot(q)&&s.book.row===q.i,'wrong conversation '+q.name);
   use();
  }
  for(const q of jobs){
   const legend=jobs[q.zone*10+9],next=jobs[(q.zone+1)*10];
   assert(c.permit===q.zone&&(!next||!Requests.available(s,next)),'premature district unlock '+q.id);
   assert(Requests.trust(s,q.zone)===q.i&&Requests.available(s,legend)===(q.i>=5),'legend threshold '+q.id);
   if(q.i<5){
    place(Villagers.spot(legend));
    assert(!Requests.accept(s,legend),'premature legend acceptance');
   }
   // A previous pelt may also have yielded meat. Start each food exchange
   // with an empty meat pocket so the last required portion is tested.
   if(q.type==='food')s.meals.stock.raw=s.meals.stock.roast=0;
   visit(q);
   const ticket=Requests.ongoing(s,q),goals=()=>Requests.objectives(s,q);
   assert(ticket&&!Requests.accept(s,q)&&!Requests.claim(s,q),'initial state '+q.id);
   if(q.type==='food'){
    const harvest=()=>{for(let n=0;n<100;n++)if(s.meals.harvest())return true};
    for(let n=1;n<=q.amount;n++){
     assert(!Requests.ready(s)&&!Requests.claim(s),'insufficient portions '+q.id);
     assert(harvest()&&Requests.progress(s,q).count===n+'/'+q.amount,'portion '+n+' '+q.id)
    }
   }else{
    const a=s.roaming.animal(ticket.target);
    assert(a?.alive&&a.kind===q.kind&&(!q.coat||q.coat===a.coat)&&Requests.locked(s,a),'protected target '+q.id);
    assert(!Requests.capture(s,{id:a.id-1,kind:a.kind}),'unrelated animal');
    const wrong=q.hour==='night'?.45:1.08;
    const at=({day:.4,dawn:.075,dusk:.86,night:1.08,any:.3})[q.hour];
    s.phase=at*s.dayLength;
    const late=ticket.sites.at(-1);
    Requests.inspect(s,s.roaming.near(late.x,late.y,2,a.id,true));
    assert(!late.found,'skipped first clue '+q.id);
    for(const [i,point] of ticket.sites.entries()){
     const b=Requests.near(s,point.x,point.y,2);
     assert(b?.id===a.id&&b.site===i&&!Marsh.wet(b.x,b.y),'wrong trace '+q.id);
     if(!q.hunt&&q.hour!=='any'&&point===late){
      s.phase=wrong*s.dayLength;Requests.inspect(s,b);
      assert(!point.found,'observation outside hours');
      s.phase=at*s.dayLength;
     }
     investigate(b,q.zone);
     assert(point.found,'unread trace '+q.id);
    }
    assert(Requests.confirm(ticket),'incomplete trail '+q.id);
    if(q.hunt){
     if(q.hour!=='any'){
      s.phase=wrong*s.dayLength;
      assert(Requests.locked(s,a),'allowed wrong hour '+q.id);
      s.phase=at*s.dayLength;
     }
     listen(a);
     const body=hunt(a);
     assert(ticket.caught,'capture '+q.id);
     if(q.type==='pelt'){
      assert(!Requests.pelt(s,{uid:'wrong'})&&!Requests.ready(s),'unrelated hide');
      place(body,-14,1);tick(3);
      use();tick(5);
      // On some maps a second predator is already watching the hide.
      // Withdraw beyond its range before returning to the same carcass.
      for(let n=0;n<3&&!s.work&&s.threat?.alive;n++){
        const other=s.threat;
        assert(!ticket.hide&&!Requests.ready(s,q),'rewarded during encounter '+q.id);
        place(Villagers.spot(q),2,12);tick(12);
        assert(!other.pursuit,'did not disengage '+other.id);
        withdrawals++;
        place(body,-14,1);tick(2);use();tick(5)
      }
      assert(s.work?.body===body,'dressing '+q.id+' '+[s.alert,s.threat?.kind,s.near?.uid]);
      for(let i=0;s.work&&i<720;i++){
       const check=s.work.active;
       if(check&&check.pos>=check.center)use();
       tick(1);
      }
      assert(!s.work&&ticket.hide?.uid===a.uid&&ticket.hide.damage===0,'reserved hide');
     }
    }else if(q.type==='watch'){
     listen(a);
     place(a,-74);s.lens={};s.hover=a;
     Requests.watch(s,1.7);s.hover=null;Requests.watch(s,.1);
     s.hover=a;Requests.watch(s,1.95);
     assert(!Requests.ready(s)&&Requests.locked(s,a),'continuous observation');
     Requests.watch(s,.06);s.hover=s.lens=null;Requests.watch(s,.01);
    }else assert((q.type==='sample'&&late.type==='scat'||q.type==='plant'&&late.type==='feed')&&
     Requests.progress(s,q).full,'sample collection '+q.id);
   }
   assert(Requests.ready(s)&&goals().filter(g=>!g.done).length===1,'handoff '+q.id);
   place(s.camp);
   assert(!Requests.claim(s,q),'remote payment '+q.id);
   // This route spans 80 jobs and skips the walks home. Tend wounds
   // with actual supplies at the camp between jobs (seed 423283329).
   if(c.bleed>0||c.health<65){
     const before=c.health,stock=c.supply.bandage;
     assert(before>0,'fallen on the return trip '+q.id);
     if(stock){
       key('KeyH');
       assert(s.meals.action?.type==='bandage','first aid '+q.id);
       tick(83);
       assert(!s.meals.action&&!c.bleed&&c.health>before&&c.supply.bandage===stock-1,'wound care '+q.id);
       dressings++
     }else{
       for(let i=0;i<30&&(c.bleed||c.health<65);i++)tick(60);
       assert(s.home&&!c.bleed&&c.health>=65,'rest at camp '+q.id)
     }
   }
   const gold=s.wallet.gold,wood=c.supply.wood,skill=c.skills[q.kind]||0;
   const rice=s.meals.stock.rice,bandage=c.supply.bandage,vouchers=c.vouchers;
   visit(q);
   assert(s.book.receipt===q&&Requests.complete(s,q)&&goals().every(g=>g.done),'receipt '+q.id);
   assert(!Requests.claim(s,q)&&!Requests.accept(s,q)&&s.wallet.gold===gold+q.gold&&
    c.supply.wood===wood+q.bonus,'single payout '+q.id);
   if(q.type==='food')assert(!Requests.meat(s)&&s.meals.stock.rice===rice+1&&c.supply.bandage===bandage+1,'food exchange');
   else assert(c.skills[q.kind]===skill+(q.hunt?1:2),'skill reward '+q.id);
   if(!q.key)assert(Gear.rank(s,'glass')===1,'binoculars');
   if(q.type==='pelt'||q.legend)assert(c.vouchers===vouchers+1,'voucher '+q.id);
   key('KeyN');
   const row=c.log[0];
   assert(row.id===q.id&&row.survey.signs.length===ticket.sites.length&&
     row.survey.signs.every((p,i)=>p.type===ticket.sites[i].type&&p.x===ticket.sites[i].x&&p.y===ticket.sites[i].y),
     'original field positions '+q.id);
   assert(/^\d\d:\d\d$/.test(row.survey.clock),'delivery time');
   if(q.type==='pelt')assert(row.survey.grade===Pelts.grade(ticket.hide.damage),'saved grade');
   if(q.legend){
    assert(c.permit===Math.min(7,q.zone+1)&&(!next||Requests.available(s,next))&&
      c.cleared.length===q.key+1&&c.log.length===q.key+1,'legend unlock '+q.id);
    if(!q.zone){
     localGold=s.wallet.gold-base;regionalClues=clues;
     assert(localGold===1176&&regionalClues===22,'golden marsh contract totals')
    }
   }
  }
  const totalGold=s.wallet.gold-base,totalClues=clues;
  assert(totalGold===13608&&totalClues===208,'all contract totals');
  // Draw every handed-in run from the history. Reading a report must
  // not regenerate a trail, change story time or issue a second payment.
  const recorded=JSON.stringify(c.log),openedAt=s.now;
  s.book.open();s.book.zone=7;s.book.row=9;use();
  for(let i=0;i<80;i++){
    const q=jobs[79-i];
    assert(s.reports.active&&s.reports.card===q,'report for '+q.id);
    const signs=c.log[i].survey.signs;
    core.render();
    for(let j=1;j<signs.length;j++){
      key('ArrowDown');core.render();
      assert(s.reports.selection===j,'clue selected '+q.name)
    }
    key('ArrowRight')
  }
  assert(s.reports.card===jobs[79],'wrap through reports');
  key('Escape');
  assert(!s.reports.active&&s.book.opened&&!s.paused,'back to book');
  key('Escape');
  assert(!s.book.opened&&!s.paused&&JSON.stringify(c.log)===recorded&&s.now===openedAt&&s.wallet.gold-base===totalGold,'review is read only');
  const daily=[];
  for(const [i,name] of ['별등이','은갈기','달꼬리'].entries()){
   const q=s.quest,a=s.roaming.animal(q.targetId),gold=s.wallet.gold;
   assert(q.name===name&&q.sites.length===i+3&&Quests.locked(s,a),'daily target '+name);
   for(const site of q.sites){
    investigate(site.evidence);
    assert(site.found,'daily clue '+name);
   }
   listen(a);hunt(a);
   assert(q.done&&s.wallet.gold===gold&&!s.fieldDone,'outside camp '+name);
   place(s.camp,0,9);tick(3);
   assert(s.home&&s.fieldDone,'camp '+name);
   key('Enter');
   const reward=[80,140,220][i];
   assert(s.mode===(i===2?'win':'next')&&s.wallet.gold===gold+reward&&s.bonus===300,'settlement '+name);
   assert(s.frontier.cleared.length===jobs.length&&s.frontier.permit===7,'persistent contracts '+name);
   daily.push({name,reward});
   if(i<2){key('Enter');tick(2)}
  }
  const saved=Expedition.read();
  assert(saved?.frontier.settled&&saved.frontier.cleared.length===jobs.length&&saved.frontier.permit===7&&saved.done,'final save');
  assert(calls===67,'calls '+calls);
  return {story:story.q.read,calls,contracts:jobs.length,regionalClues,localGold,withdrawals,dressings,totalClues,totalGold,reports:c.log.length,daily,dailyClues:clues-totalClues};
 });
 console.log('황금 습지 1장 · 전 지역 의뢰',report);
 return report;
};
