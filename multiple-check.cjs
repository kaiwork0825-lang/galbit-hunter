// Exercise simultaneous contracts with the actual book, decisions, route
// selection, target identities, and browser save in an isolated profile.
const assert=require('node:assert/strict');
module.exports=async({ev,enter,tap,hud,tick,place,reload})=>{
  await enter();await tick(2);
  const visit=async key=>{
    const p=await ev(k=>Villagers.spot(Contracts.jobs[k]),key);
    await place(p.x-16,p.y+9);
  };
  const ids=()=>ev(()=>Requests.tickets(scene).map(a=>Requests.job(scene,a).key));
  const book=()=>ev(()=>[scene.book.opened,scene.book.acceptedOnly,scene.book.zone*10+scene.book.row]);
  const add=async key=>{
    await visit(key);await tap('e');
    assert(await ev(()=>!!scene.book.contact));
    if((await book())[2]!==key){
      await tap('Tab');
      const start=(await book())[2];
      assert.equal(Math.floor(start/10),Math.floor(key/10));
      for(let i=0;i<(key-start+10)%10;i++)await tap('ArrowDown');
    }
    assert.equal((await book())[2],key);
    await tap('e');await tick(.6);
    assert(!await ev(()=>scene.book.opened));
  };
  // The first speaker also offers a story scene. Pick his resident job
  // on the map as a player would to switch away from the chapter.
  await tap('n');await tap('e');await tap('m');
  await add(0);
  assert(await ev(()=>{
    const old=structuredClone(scene.frontier);
    delete old.otherJobs;
    const c=Frontier.create(old);
    return c.active.id==='quest-0'&&c.otherJobs.length===0&&
      !Requests.accept(scene,Contracts.jobs[0])&&!Requests.accept(scene,Contracts.jobs[9]);
  }));
  await add(1);await add(2);
  assert.deepEqual(await ids(),[0,1,2]);
  // Find a new job on the map without losing track of the first.
  await visit(0);
  await tap('n');assert.deepEqual(await book(),[true,true,0]);
  await tap('q');await tap('s');await tap('s');await tap('s');await tap('s');
  assert.deepEqual(await book(),[true,false,4]);
  await tap('e');
  assert(await ev(()=>scene.atlas.opened&&Requests.pin(scene)?.key===4&&Requests.job(scene).key===0));
  await tap('n');assert.deepEqual(await book(),[true,false,4]);
  await tap('n');await add(4);
  assert.deepEqual(await ids(),[0,1,2,4]);
  assert(await ev(()=>!Requests.pin(scene)));
  // Looking at a job doesn't change the field tracker. T explicitly does.
  await tap('n');await tap('ArrowUp');assert.deepEqual(await book(),[true,true,4]);
  await tap('n');assert.equal((await ids())[0],0);
  await tap('n');await tap('ArrowUp');await tap('t');
  assert.deepEqual(await ids(),[4,0,1,2]);
  assert(await ev(()=>!scene.book.opened&&Requests.next(scene)===scene.frontier.active.sites[0]&&
    Requests.progress(scene,Requests.job(scene)).name==='멧돼지 가죽'));
  await tap('q');
  for(const k of [4,0]){
    const p=await ev(k=>Requests.ongoing(scene,Contracts.jobs[k]).sites[0],k);
    await place(p.x+4,p.y);await tap('e');await tick(1.4);
    assert(await ev(k=>Requests.ongoing(scene,Contracts.jobs[k]).sites[0].found,k),'Missing clue '+k);
  }
  await tap('q');await tick(.3);
  await reload();
  assert.deepEqual(await ids(),[4,0,1,2]);
  assert.deepEqual(await ev(()=>Requests.tickets(scene).map(a=>a.sites.filter(v=>v.found).length)),[1,1,0,0]);
  // Mouse path from field tracker to the second row and its primary action.
  await hud(60,55);assert.deepEqual(await book(),[true,true,4]);
  await hud(187,204);assert.deepEqual(await book(),[true,true,1]);
  await hud(733,464);assert.deepEqual(await ids(),[1,4,0,2]);
  assert(await ev(()=>!scene.book.opened&&scene.track==null&&!scene.trace));
  console.log('Multiple residents, map pin, independent clues, reload and tracker controls passed');
  // Accept another job from a resident who already has an open contract.
  await add(3);
  assert.deepEqual(await ids(),[1,4,0,2,3]);
  await ev(()=>{scene.meals.stock.raw=2;scene.meals.stock.roast=0;scene.meals.persist()});
  await tap('n');await tap('s');await tap('e');assert.equal((await ids())[0],2);
  await visit(1);await tap('e');assert.equal((await book())[2],1);
  await tap('e');
  assert(await ev(()=>scene.book.receipt?.key===1&&Requests.job(scene).key===2&&
    Requests.complete(scene,Contracts.jobs[1])&&!Requests.meat(scene)&&!Requests.claim(scene,Contracts.jobs[1])));
  await tap('n');await tap('n');
  assert.deepEqual(await book(),[true,true,2]);
  await tap('s');await hud(555,461);await hud(555,461);
  assert.deepEqual(await ids(),[2,4,0]);
  assert.deepEqual(await book(),[true,true,2]);
  await hud(555,461);await hud(555,461);
  assert.deepEqual(await ids(),[4,0]);assert.deepEqual(await book(),[true,true,4]);
  await tap('n');await tick(.4);await reload();
  assert.deepEqual(await ids(),[4,0]);
  console.log('Simultaneous jobs for one resident, untracked turn-in and fallback tracking passed');
  // Populate every accessible regular contract besides the one already
  // paid out. These synthetic placements are confined to this test profile.
  const stress=await ev(()=>{
    const s=scene,c=s.frontier,{x,y}=s.hero;
    c.permit=7;s.roaming.settle();
    const available=Contracts.jobs.filter(q=>!q.legend&&!Requests.complete(s,q));
    const failed=[],missing=[];
    for(const q of available){
      const p=Villagers.spot(q);Object.assign(s.hero,{x:p.x,y:p.y});
      if(!Requests.ongoing(s,q)&&!Requests.accept(s,q))failed.push(q.key);
    }
    Object.assign(s.hero,{x,y});
    const tickets=Requests.tickets(s);
    for(const a of tickets){
      if(!a.home)continue;
      if(s.marks.filter(v=>v.id===a.target&&v.alive).length!==1)missing.push(a.id+' target');
      for(const [i,site] of a.sites.entries()){
        const v=s.roaming.near(site.x,site.y,1,a.target,true);
        if(v?.site!==i||Requests.owner(s,v)!==a)missing.push(a.id+' clue '+i);
      }
    }
    Expedition.save(s);
    return {failed,missing,accepted:tickets.length,distinct:new Set(tickets.map(a=>a.target)).size,
      bytes:localStorage.getItem('goldmarsh.expedition.v1').length,saveError:s.saveError};
  });
  assert.deepEqual(stress.failed,[]);assert.deepEqual(stress.missing,[]);
  assert.equal(stress.accepted,71);assert.equal(stress.distinct,71);
  assert(!stress.saveError);
  await reload();assert.equal((await ids()).length,71);
  await tap('n');await tap('ArrowRight');assert.deepEqual(await book(),[true,true,12]);
  await tap('ArrowLeft');await tap('ArrowLeft');assert.deepEqual(await book(),[true,true,78]);
  await tap('t');assert.equal((await ids())[0],78);
  await tap('n');assert.deepEqual(await book(),[true,true,78]);
  await ev(()=>{scene.pointer.touch=true;elapse(.1)});
  await hud(422,109);assert.deepEqual(await book(),[true,true,0]);
  await hud(165,204);assert.deepEqual(await book(),[true,true,2]);
  await hud(735,461);assert.equal((await ids())[0],2);
  await ev(()=>{scene.pointer.touch=false});
  console.log('71 simultaneous contracts, all clues, save, cross-region pages and pointer controls',stress.bytes);
  // Detect accidental credit for the selected quest when handling an
  // unselected animal, and sharing of a single hide or food portion.
  await ev(()=>{
    const s=scene,jobs=Contracts.jobs,check=(cond,msg)=>{if(!cond)throw Error(msg)};
    const to=q=>{const p=Villagers.spot(q);Object.assign(s.hero,{x:p.x,y:p.y})};
    const fill=q=>{
      const a=Requests.ongoing(s,q);
      s.phase=({dawn:.075,day:.4,dusk:.865,night:1.09,any:.38})[q.hour]*s.dayLength;
      for(const site of a.sites){
        if(!site.found)Requests.inspect(s,s.roaming.near(site.x,site.y,2,a.target,true));
      }
      check(Requests.confirm(a),'blocked '+q.id);
      return s.marks.find(v=>v.id===a.target);
    };
    const [first,second]=jobs.filter(q=>q.type==='watch'&&q.hour==='day'),bird=fill(first),next=fill(second);
    check(Requests.able(s,first)&&Requests.able(s,second),'different watch periods');
    s.lens={};s.hover=bird;Requests.watch(s,1.6);
    s.hover=next;Requests.watch(s,1);s.hover=bird;Requests.watch(s,.7);
    check(!Requests.ready(s,first)&&!Requests.ready(s,second),'shared observation');
    Requests.watch(s,1.5);s.hover=s.lens=null;Requests.watch(s,.1);
    check(Requests.ready(s,first)&&!Requests.ready(s,second)&&!Requests.ready(s),'observation not independent');
    const [a,b]=jobs.filter(q=>q.type==='pelt'),one=fill(a);
    check(!Requests.locked(s,one)&&Requests.capture(s,one),'other hunt');
    one.alive=false;
    const two=fill(b);check(Requests.capture(s,two),'other hide');two.alive=false;
    check(!Requests.pelt(s,{uid:'bad'})&&!Requests.ready(s,a)&&!Requests.ready(s,b),'unrelated hide');
    check(Requests.pelt(s,{kind:a.kind,uid:one.uid}),'first hide');
    check(Requests.ready(s,a)&&!Requests.ready(s,b)&&!Requests.ready(s),'hide credited twice');
    check(!Requests.pelt(s,{kind:a.kind,uid:one.uid}),'reused hide');
    check(Requests.pelt(s,{kind:b.kind,uid:two.uid}),'second hide');
    const foods=jobs.filter(q=>q.type==='food'&&Requests.ongoing(s,q)).sort((a,b)=>b.amount-a.amount);
    const [large,small]=foods;
    s.meals.stock.raw=large.amount-1;s.meals.stock.roast=1;
    check(Requests.ready(s,large)&&Requests.ready(s,small),'shared food stock');
    to(large);check(Requests.claim(s,large)&&!Requests.meat(s),'food payment');
    to(small);check(!Requests.ready(s,small)&&!Requests.claim(s,small),'food reused');
    to(a);check(Requests.claim(s,a)&&Requests.ready(s,b)&&Requests.job(s).key===2,'untracked hand-in');
    Requests.track(s,first);to(first);
    check(Requests.claim(s,first)&&Requests.job(s).key===2,'tracked hand-in');
    const c=Frontier.create({...s.frontier,otherJobs:[s.frontier.active,...s.frontier.otherJobs]});
    check(c.otherJobs.length===s.frontier.otherJobs.length,'duplicate migrated ticket');
    elapse(.1); // The normal update removes dead animals from the live census.
    Expedition.save(s);
  });
  await reload();assert.equal((await ids()).length,68);
  assert(await ev(()=>Requests.job(scene).key===2&&Requests.tickets(scene).find(t=>t.hide)?.fulfilled));
  console.log('Separate observation timers, two hides, shared food and turn-in persistence passed');
  // Completing the expedition hunt starts a new day. The regional targets
  // include two fallen animals that have not been skinned yet.
  const fallen=await ev(()=>{
    const s=scene;
    const hunted=Requests.tickets(s).filter(a=>Requests.job(s,a).type==='pelt'&&!a.caught).slice(0,2);
    for(const a of hunted){
      for(const site of a.sites)site.found=true;
      const v=s.marks.find(o=>o.id===a.target);
      if(!Requests.capture(s,v))throw Error('capture failed');
      v.alive=false;
      s.bodies.push({uid:v.uid,kind:v.kind,x:v.x,y:v.y,face:v.face,fall:1,span:1,scale:1,altitude:0});
    }
    Requests.track(s,Requests.job(s,hunted[1]));
    s.hero.x=s.camp.x;s.hero.y=s.camp.y;
    s.quest.done=true;s.fieldDone=s.home=true;
    return hunted.map(a=>Frontier.identity(s,a.target));
  });
  assert.equal(fallen.length,2);
  const order=await ids();await tap('Enter');assert(await ev(()=>scene.mode==='next'));
  await tap('Enter');await enter();
  assert.equal(await ev(()=>scene.day),2);assert.deepEqual(await ids(),order);
  assert.deepEqual(await ev(()=>scene.bodies.map(b=>b.uid).sort()),fallen.sort());
  assert(await ev(()=>Requests.next(scene)?.place==='무두질'&&Requests.tickets(scene).every(a=>
    !a.home||a.caught||scene.marks.filter(v=>v.id===a.target&&v.alive).length===1)));
  await reload();
  assert.deepEqual(await ev(()=>scene.bodies.map(b=>b.uid).sort()),fallen);
  console.log('Day change keeps both fallen animals and the correct skinning target');
};
