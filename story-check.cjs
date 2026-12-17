// Play the chapters in order, with real DOM input in a fresh offline profile.
// Skip long trips between field sites, but walk the entire pursuit in chapter 7.
// The staged broadside at the end makes the hit/miss checks repeatable.
const assert = require('node:assert/strict');

module.exports = async function ({ page, ev, tick, tap, place, hud, click, reload, right }) {
  const keys = async str => { for (const k of str.split(' ')) await tap(k); };
  const current = () => ev(() => scene.tale.current.id);
  // Sample one rendered frame so a measurement-only font change cannot pass.
  const typeCheck = async (journal, control) => {
    const faces = await ev(async labels => {
      await document.fonts.ready;
      const g = document.getElementById('game').getContext('2d'), draw = g.fillText;
      const found = {};
      g.fillText = function (text, ...args) {
        for (const label of labels) {
          if (String(text).includes(label)) found[label] = this.font.split(',')[0];
        }
        return draw.call(this, text, ...args);
      };
      try { elapse(.1); } finally { delete g.fillText; }
      return found;
    }, [journal, control]);
    assert.match(faces[journal], /GowunBatang$/, journal);
    assert.match(faces[control], /Galmuri11$/, control);
  };
  const to = async (dx = 14, dy = 14) => {
    const a = await ev(() => scene.tale.mark());
    assert(a, 'Missing story site');
    await place(a.x + dx, a.y + dy);
  };
  async function chapterStep(id) {
    assert.equal(await current(), id);
    await to();
    await tap('e');
    for (let j = 0; j < 10; j++) {
      const [name, node, question, summary, film] = await ev(() => {
        const t = scene.tale, m = t.modal;
        return [t.current.id, m?.node?.id, m?.asking ? 1 + m.test[2] : null, m?.summary, m?.film];
      });
      if (summary) { await tap('e'); return; }
      if (name !== id || film || (!node && id === 'lair')) return;
      assert.equal(node, id, 'Unavailable location ' + id);
      await tap(question ? String(question) : 'e');
    }
    assert.fail('Unfinished conversation ' + id);
  }
  const sequence = async steps => { for (const id of steps.split(' ')) await chapterStep(id); };
  await tick(.2);
  await tap('Enter');
  assert(await ev(() => scene.tale.modal?.film === 'prologue' && !scene.arriving && !scene.tutorial));
  await tick(3);
  assert(await ev(() => !scene.intro && !scene.phase && !sounds.includes('doorOpen')));
  await typeCheck('커피가 식겠어', '건너뛰기');
  await reload();
  assert(await ev(() => scene.tale.modal?.film === 'prologue' && scene.tale.q.pending === 'prologue'));
  await tick(34.6);
  assert(await ev(() => scene.arriving && !scene.tutorial && scene.tale.films.includes('prologue')));
  await tick(2.3);
  assert(await ev(() => sounds.filter(n=>n==='doorOpen').length===1));
  const intro = await ev(() => scene.intro);
  await page.reload(); await tick(.1);
  assert(await ev(time => scene.paused && scene.resuming && scene.arriving && scene.intro===time, intro));
  await tap('Enter'); await tick(3.6);
  assert(await ev(() => scene.tutorial?.first && !scene.tutorial.buddy && !scene.arriving && !scene.tale.modal));
  await typeCheck('도윤이 하던 말', '붉은 발자국');
  await page.reload(); await tick(.1); await tap('Enter'); await tick(.8);
  assert(await ev(() => scene.tutorial?.first && !scene.arriving && !scene.tale.modal && !sounds.includes('doorOpen')));
  await click('skipLesson');
  assert(await ev(() => scene.tale.guided && !scene.arriving && !scene.tutorial));
  assert.deepEqual(await ev(() => scene.tale.films), ['prologue']);
  // Send both keys before a new frame has a chance to register its buttons.
  await tap('l');
  await page.keyboard.press('ArrowRight'); await tap('Enter');
  assert(await ev(() => scene.tale.modal?.replay && scene.tale.modal.film === 'prologue'));
  await tap('Escape');
  assert(await ev(() => !scene.arriving && !scene.tutorial && !scene.tale.modal));
  await page.keyboard.press('l'); await tap('e');
  assert(await ev(() => scene.atlas.opened && !scene.tale.modal && scene.tale.guided));
  await tap('m');
  console.log('Prologue, interrupted save, solo return and rapid notebook commands passed');

  await to();
  await keys('n e');
  assert(await ev(() => scene.frontier.active?.id === 'quest-2' && !scene.tale.guided));
  const assignment = await ev(() => scene.frontier.active.sites.map(a => [a.x,a.y,a.found]));
  await tap('l');
  await typeCheck('몇 달 만에', '지도에서 보기');
  await tap('e');
  assert(await ev(() => scene.atlas.opened && scene.tale.guided));
  await tap('m');
  await chapterStep('reed');
  await reload();
  assert.equal(await current(), 'meal');
  const portions = () => ev(() => scene.meals.stock.raw + scene.meals.stock.roast);
  const meal = await portions();
  await chapterStep('meal');
  assert.equal(await portions(), Math.max(0,meal-1));
  await chapterStep('pages');
  const zone = await ev(() => scene.tale.lead());
  assert(zone.search && zone.radius>=90);
  await place(zone.x+6,zone.y+6);
  await tick(.2);
  assert(await ev(() => !scene.tracking && scene.tale.search.progress>0));
  assert(!await ev(() => scene.tale.q.traces.includes('first')));
  await tick(.89);await reload();
  assert(await ev(() => scene.tale.q.traces.includes('first') && !scene.tale.lead().search));
  await to();
  await keys('q e 1');
  assert(await ev(() => scene.tale.modal.wrong && scene.frontier.permit === 0));
  await typeCheck('수첩과 같은', '세 발가락과 둥근 발');
  await keys('2 e e');
  assert(await ev(() => scene.tale.modal.summary && scene.frontier.permit === 1));
  await tap('e');
  await reload();
  await sequence('boat bank reedbed burr mill pack den name ledge water');
  assert(await ev(() => scene.frontier.profile.canteen && scene.frontier.profile.glass));
  console.log('Resident contract, dialogue, food, evidence, retry and permits passed');

  for (const [id, film] of [['watch','falls'], ['north','lakeA'], ['south','lakeB']]) {
    if (id === 'north') await chapterStep('lake');
    await chapterStep(id);
    assert.equal(await ev(() => scene.tale.modal?.film), film);
    const phase = await ev(() => scene.phase);
    await tap('e'); await tick(4.2);
    assert.equal(await ev(() => scene.tale.modal?.step), 1);
    await tap('e'); await tick(4.9);
    assert.equal(await ev(() => scene.tale.modal?.step), 2);
    assert.equal(await ev(() => scene.phase), phase);
    if (id !== 'watch') {
      const side = id === 'north' ? 0 : 1;
      assert.equal(await ev(() => scene.tale.modal.moon), await ev(() => scene.tale.q.lake) === side);
    }
    await tap('e');
    if (id === 'watch') await tap('e');
  }
  await to();
  await keys('e e');
  const side = await ev(() => scene.tale.q.lake);
  await tap(String(2-side));
  assert(await ev(() => scene.tale.modal.wrong));
  await keys(String(1+side)+' e e e');
  await reload();
  assert(await ev(() => scene.frontier.profile.scope && scene.frontier.profile.coat));
  console.log('Waterfall and two distinct animals passed');

  await sequence('hut drift cabin');
  await tap('5');
  assert(await ev(() => scene.tale.modal.lock > 0));
  const range = await ev(() => scene.range);
  for (const i of [1,2,3,4,5]) {
    await tap(String(i));
    await tick(i === 3 ? 4 : 1.9);
    assert(await ev(i => scene.tale.modal?.detail && scene.tale.modal.index === i-1, i));
    if (i === 5) await typeCheck('내가 가만히', '기억 떠올리기');
    await tap('e');
    if (i === 2) {
      await tap('Escape'); await reload();
      assert.deepEqual(await ev(() => scene.tale.q.room), [0,1]);
      await tap('e');
    }
  }
  await tick(2);
  await typeCheck('한 호흡만 더', '기억 접기');
  await tick(7); await tap('e');
  await reload();
  assert.equal(await ev(() => scene.range), range+45);
  await keys('l ArrowRight r');
  assert.equal(await ev(() => scene.range), range);
  await keys('r l');
  assert(await ev(() => scene.tale.special));
  console.log('Cabin lock, five objects, memory and rifle switch passed');

  async function walkToSite() {
    let pressed=[];
    for (let i=0; i<180; i++) {
      const [dx,dy] = await ev(() => {
        const a = scene.tale.mark();
        return [a.x-scene.hero.x, a.y-scene.hero.y];
      });
      if (Math.hypot(dx,dy) <= 16) break;
      const next=[];
      if (Math.abs(dx)>8) next.push(dx<0?'a':'d');
      if (Math.abs(dy)>8) next.push(dy<0?'w':'s');
      for (const key of pressed) if (!next.includes(key)) await page.keyboard.up(key);
      for (const key of next) if (!pressed.includes(key)) await page.keyboard.down(key);
      pressed=next;
      await tick(.3);
    }
    for (const key of pressed) await page.keyboard.up(key);
    await tick(.3);
    assert(await ev(() => !!scene.tale.near()), 'Pursuit site must be accessible');
  }
  await sequence('ridge post');
  await tap('q');
  await walkToSite();
  await keys('e e e');
  assert.equal(await current(), 'echo');
  const overlap=await ev(() => scene.tale.q.overlap);
  assert(await ev(() => scene.tale.q.boots.some(p => p.over && p.x===scene.tale.q.overlap.x && p.y===scene.tale.q.overlap.y)));
  await reload();
  assert.deepEqual(await ev(() => scene.tale.q.overlap), overlap);
  await walkToSite();
  await keys('e 2 e e e');
  assert.equal(await current(), 'marsh');
  console.log('Walk, physical overprint and retrace across reload passed');

  await chapterStep('marsh');
  const area=await ev(() => scene.tale.cat.map());
  assert.equal(area.length, 5);
  assert(await ev(() => !!scene.tale.cat.blocked(scene.tale.cat.actor)));
  const target = area.find(p => p.name === '먹이터');
  await tap('m');
  await hud(53+(target.x+3360)*.075,91+(target.y+3780)*.075);
  assert.equal(await ev(() => scene.tale.q.pin), target.id);
  await tap('m');
  await reload();
  assert.equal(await ev(() => scene.tale.mark().id), target.id);
  await chapterStep('lair');
  assert(await ev(() => scene.tale.q.pin==null));
  await sequence('lair lair');
  await reload();
  assert.equal(await current(), 'hunt');
  assert(await ev(() => scene.tale.cat.map().filter(a => a.seen).length===3 && !scene.tale.cat.blocked(scene.tale.cat.actor)));
  assert.equal(await ev(() => scene.marks.filter(a => a.storyAnimal).length), 1);
  await place(3418,352);
  await page.keyboard.down('c');await tick(2.3);
  assert.match(await ev(() => scene.tale.cat.detail()), /잠복/);
  await page.keyboard.up('c');

  async function shoot(offset, outcome) {
    await ev(() => {
      const a=scene.tale.cat.actor;
      Object.assign(a,{x:3538,y:333,spot:4,state:'idle',wait:46,mode:'patrol',face:-1,alert:0,vx:0,vy:0});
      scene.hero.cool=0;scene.peril.grace=3;
    });
    await place(3408,360);
    await page.keyboard.down('c');await tick(2.14);
    const [x,y] = await ev(() => {
      const a=scene.tale.cat.actor;
      return [(a.x-scene.cam.x)*4,(a.y-scene.cam.y-13)*4];
    });
    await page.mouse.move(x,y);await right();
    await page.keyboard.down('Shift');await tick(1.38);
    const k=await ev(() => {
      const l=scene.lens,a=scene.tale.cat.actor;
      return Math.min(l.limit,l.fov/Math.hypot(a.x-scene.hero.x,a.y-scene.hero.y))*a.scale;
    });
    const aim=x+offset*k*4/.67;
    await page.mouse.move(aim,y);await tick(.15);
    await page.mouse.click(aim,y);
    await page.keyboard.up('Shift');await page.keyboard.up('c');await tick(.55);
    assert.equal(await ev(() => scene.lens?.shot?.outcome), outcome);
    await tick(2.4);
  }
  await shoot(19, '빗나감');
  assert(!await ev(() => scene.tale.cat.actor.injured));
  await shoot(10, '스침  ·  핏자국');
  await tick(2.6);await reload();
  assert(await ev(() => scene.tale.cat.actor.injured && scene.tale.q.marks.some(m=>m.blood)));
  await shoot(-7, '마지막 한 발');
  await reload();
  assert.equal(await current(), 'farewell');
  assert(await ev(() => scene.tale.q.fallen?.fall===1 && !scene.marks.some(a=>a.storyAnimal)));
  console.log('Five habitats, listening, miss, wound, blood trail and last shot passed');
  await to(-25,9);
  await tap('e');
  assert.equal(await ev(() => scene.tale.modal?.film), 'ending');
  await tick(47.5);
  assert(await ev(() => scene.home && scene.tale.q.closed && !scene.tale.q.fallen && !scene.tale.guided));
  await reload();
  const snapshot=() => ev(() => {
    const c=scene.frontier,t=scene.tale;
    return [t.q.read.length, t.q.memories.length,t.q.relics.length,c.permit,c.active?.id,scene.total,
      c.vouchers,c.supply.wood,c.supply.bandage,scene.hero.x,scene.hero.y];
  });
  const complete=await snapshot();
  assert.deepEqual(complete.slice(0,6),[await ev(() => Storyline.chapters.flatMap(a=>a.steps).length),6,13,7,'quest-2',1]);
  assert.deepEqual(await ev(() => scene.frontier.active.sites.map(a => [a.x,a.y,a.found])), assignment);
  await keys('l ArrowRight');
  await keys('ArrowUp e');
  assert(await ev(() => scene.tale.modal?.film==='ending' && scene.tale.modal.replay));
  await tap('Escape');
  assert.deepEqual(await snapshot(),complete);
  assert(await ev(() => scene.tale.q.closed && scene.home && Frontier.canTrade(scene)));
  console.log('Last page, credits, free exploration, resident job and replay passed',complete);
};
