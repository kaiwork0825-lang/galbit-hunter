// Run in an isolated manual-frame page. Only travel, time of day, aim and
// the food drop are staged. The bundled expedition awards every objective.
module.exports=async function(page){
 const report=await page.evaluate(()=>{
  const core=window.expeditionView,s=core.scene;
  const key=code=>core.key(code),use=()=>key('KeyE');
  const tick=frames=>{for(let i=0;i<frames;i++)core.update(1/60)};
  const place=(o,dx=0,dy=0)=>Object.assign(s.hero,{x:o.x+dx,y:o.y+dy});
  const assert=(v,message)=>{if(!v)throw Error('황금 습지 '+s.runSeed+' · '+message)};
  core.start();
  assert(s.tale.modal?.film==='prologue','missing prologue');
  key('Enter');if(s.tutorial)core.leaveLesson();tick(2);
  assert(s.tale.guided&&s.mode==='play'&&!s.frontier.permit,'new expedition');
  const story=s.tale,first=s.frontier;
  const {wood,bandage}=first.supply;
  for(const id of ['reed','meal','pages','first']){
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
  const c=s.frontier,jobs=Contracts.jobs.filter(q=>q.zone===0),legend=jobs[9];
  const base=s.wallet.gold;
  assert(!c.permit&&jobs.length===10&&!Requests.available(s,legend),'legend starts locked');
  let clues=0;
  function investigate(b){
   assert(b&&Districts.index(b.x,b.y)===0,'missing local evidence');
   place(b);
   assert(Trails.select(s,b),'cannot examine '+b.id);
   Trails.step(s,.5);
   assert(s.reading?.b===b,'inspection time '+b.id);
   Trails.step(s,.11);
   assert(!s.reading&&s.track===b,'trail ownership '+b.id);
   clues++;
  }
  function hunt(a){
   place(a,a.x<0?68:-68);
   assert(core.bandFor(a).chance===1&&!Quests.locked(s,a)&&!Requests.locked(s,a),'shot blocked '+a.id);
   core.shoot(a,core.bandFor(a));tick(85);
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
   assert(!c.permit&&!Requests.available(s,Contracts.jobs[10]),'premature district unlock');
   assert(Requests.available(s,legend)===(q.i>=5),'legend threshold '+q.i);
   if(q.i<5){
    place(Villagers.spot(legend));
    assert(!Requests.accept(s,legend),'premature legend acceptance');
   }
   visit(q);
   const ticket=Requests.ongoing(s,q),goals=()=>Requests.objectives(s,q);
   assert(ticket&&!Requests.accept(s,q)&&!Requests.claim(s,q),'initial state '+q.id);
   if(q.type==='food'){
    const harvest=()=>{for(let n=0;n<100;n++)if(s.meals.harvest())return true};
    assert(harvest()&&!Requests.ready(s)&&!Requests.claim(s),'insufficient portions');
    assert(harvest()&&Requests.progress(s,q).count==='2/2','two portions');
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
     if(q.type==='watch'&&point===late){
      s.phase=wrong*s.dayLength;Requests.inspect(s,b);
      assert(!point.found,'observation outside hours');
      s.phase=at*s.dayLength;
     }
     investigate(b);
     assert(point.found,'unread trace '+q.id);
    }
    assert(Requests.confirm(ticket),'incomplete trail '+q.id);
    if(q.hunt){
     if(q.hour!=='any'){
      s.phase=wrong*s.dayLength;
      assert(Requests.locked(s,a),'allowed wrong hour '+q.id);
      s.phase=at*s.dayLength;
     }
     const body=hunt(a);
     assert(ticket.caught,'capture '+q.id);
     if(q.type==='pelt'){
      assert(!Requests.pelt(s,{uid:'wrong'})&&!Requests.ready(s),'unrelated hide');
      place(body,-14,1);use();tick(5);
      assert(s.work?.body===body,'dressing');
      for(let i=0;s.work&&i<720;i++){
       const check=s.work.active;
       if(check&&check.pos>=check.center)use();
       tick(1);
      }
      assert(!s.work&&ticket.hide?.uid===a.uid&&ticket.hide.damage===0,'reserved hide');
     }
    }else if(q.type==='watch'){
     place(a,-74);s.lens={};s.hover=a;
     Requests.watch(s,1.7);s.hover=null;Requests.watch(s,.1);
     s.hover=a;Requests.watch(s,1.95);
     assert(!Requests.ready(s)&&Requests.locked(s,a),'continuous observation');
     Requests.watch(s,.06);s.hover=s.lens=null;Requests.watch(s,.01);
    }else assert(q.type==='sample'&&late.type==='scat','sample collection');
   }
   assert(Requests.ready(s)&&goals().filter(g=>!g.done).length===1,'handoff '+q.id);
   place(s.camp);
   assert(!Requests.claim(s,q),'remote payment '+q.id);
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
  }
  const localGold=s.wallet.gold-base,regionalClues=clues;
  assert(c.permit===1&&Requests.available(s,Contracts.jobs[10])&&c.cleared.length===10&&c.log.length===10,'legend unlock');
  const daily=[];
  for(const [i,name] of ['별등이','은갈기','달꼬리'].entries()){
   const q=s.quest,a=s.roaming.animal(q.targetId),gold=s.wallet.gold;
   assert(q.name===name&&q.sites.length===i+3&&Quests.locked(s,a),'daily target '+name);
   for(const site of q.sites){
    investigate(site.evidence);
    assert(site.found,'daily clue '+name);
   }
   hunt(a);
   assert(q.done&&s.wallet.gold===gold&&!s.fieldDone,'outside camp '+name);
   place(s.camp,0,9);tick(3);
   assert(s.home&&s.fieldDone,'camp '+name);
   key('Enter');
   const reward=[80,140,220][i];
   assert(s.mode===(i===2?'win':'next')&&s.wallet.gold===gold+reward&&s.bonus===300,'settlement '+name);
   assert(s.frontier.cleared.length===10&&s.frontier.permit===1,'persistent contracts '+name);
   daily.push({name,reward});
   if(i<2){key('Enter');tick(2)}
  }
  const saved=Expedition.read();
  assert(saved?.frontier.settled&&saved.frontier.cleared.length===10&&saved.done,'final save');
  return {story:story.q.read,contracts:jobs.length,regionalClues,localGold,daily,dailyClues:clues-regionalClues};
 });
 console.log('황금 습지 퀘스트',report);
 return report;
};
