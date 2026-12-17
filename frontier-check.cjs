// Run with node check.cjs --frontier [--portable]. Test-only fixtures run in
// a fresh offline Chrome profile. No hooks or prepared saves ship with the game.
const assert = require('node:assert/strict');
module.exports = async function ({ page, ev, enter, tick, tap, hold, place, hud, click, reload, right }) {
  // Only this isolated, in-memory profile is reset between cases.
  async function fresh() {
    await ev(() => {
      scene.awaitDeparture = true;
      localStorage.clear();
    });
    await page.reload();
    await enter();
  }
  await enter();
  await tick(3);
  await tap('v');
  assert(await ev(() => !scene.lens));
  await tap('n');
  await tap('s');
  await tap('s');
  await tap('s');
  await tap('e');
  assert(await ev(() => scene.atlas.opened && scene.frontier.pin === 3));
  await tap('m');
  await place(429, 229);
  await tap('e');
  assert(await ev(() => scene.book.opened && scene.book.row === 3));
  await tap('n');
  await tap('e');
  await tap('w');
  await tap('w');
  await tap('w');
  await tap('e');
  assert(await ev(() => scene.frontier.active.id === 'quest-0'));
  await tap('q');
  for (let i = 0; i < 2; i++) {
    const p = await ev(i => scene.frontier.active.sites[i], i);
    await place(p.x + 10, p.y);
    await tap('e');
    await tick(1.25);
    assert(await ev(i => scene.frontier.active.sites[i].found, i));
    if (i === 0) {
      await reload();
      await tap('q');
    }
  }
  await tap('q');
  const a = await ev(() => scene.marks.find(p => Requests.target(scene, p)));
  await place(a.x - 79, a.y + 9);
  const [x, y] = await ev(() => {
    const a = scene.marks.find(p => Requests.target(scene, p));
    return [a.x - scene.cam.x, a.y - a.meta.center - scene.cam.y];
  });
  await page.mouse.move(x * 4, y * 4);
  await right();
  await page.keyboard.down('Shift');
  await tick(1.3);
  assert(await ev(() => !scene.frontier.active.fulfilled));
  assert(await ev(() => Requests.target(scene, scene.hover) && scene.frontier.active.watch > 1));
  await page.mouse.click(x * 4, y * 4);
  await tick(1.5);
  assert(await ev(() => scene.frontier.active.fulfilled && !scene.caught));
  await page.keyboard.up('Shift');
  await right();
  await place(437, 228);
  await tap('e');
  await tap('e');
  await tick(0.6);
  assert(
    await ev(
      () =>
        scene.book.receipt &&
        scene.frontier.cleared.length === 1 &&
        Gear.rank(scene, 'glass') === 1 &&
        sounds.includes('seal')
    )
  );
  await tap('Tab');
  await tap('Tab');
  assert(await ev(() => scene.book.tab === 2));
  for (let page = 0; page < 3; page++) {
    for (let n = 0; n < (page === 2 ? 8 : 9); n++) {
      await tap('e');
      await tap('s');
    }
    await tap('d');
  }
  await tap('n');
  await tap('z');
  await page.mouse.click(960, 540);
  await tick(0.3);
  assert(await ev(() => scene.lens.glass && !scene.lens.shot && !scene.caught));
  await tap('z');
  await reload();
  assert(await ev(() => scene.frontier.cleared[0] === 'quest-0'));
  await place(264, 233);
  await tap('j');
  await tap('3');
  await tap('1');
  assert(await ev(() => scene.shop && !scene.journey.panel));
  await tap('b');
  console.log('Pinning, observation, reward, binoculars, trading and saves passed');

  // Probe every physical objective and all transitions. This is intentionally
  // quicker than the separate --walk test that moves by keyboard.
  await fresh();
  const progress = await ev(() => {
    const s = scene,
      c = s.frontier,
      p = s.hero;
    let gold = s.wallet.gold,
      count = 0, inspected = 0;
    const answers = {};
    function check(v, desc) {
      if (!v) throw Error(count + ' ' + desc);
    }
    for (const q of Contracts.jobs) {
      const person = Villagers.spot(q),
        previous = c.permit;
      const steps = () => Requests.objectives(s, q);
      const pending = () => steps().filter(o => !o.done).map(o => o.text);
      const outline = pending();
      const progress = () => Requests.progress(s, q);
      const needed = q.type === 'food' ? q.amount : 1;
      const item = progress();
      const species = Fauna.species[q.kind].name;
      check(item.delivery === ['pelt', 'sample', 'plant', 'food'].includes(q.type), 'delivery type');
      if (q.type === 'pelt') check(item.name === species + ' 가죽', 'hide name');
      else if (q.type === 'sample') check(item.name === species + ' 배설물', 'sample name');
      else if (q.type === 'plant') check(/풀|이삭/.test(item.name), 'plant name');
      else if (q.type === 'food') check(item.name === '고기', 'food name');
      else check(item.name === Contracts.name(q) && item.label === (q.hunt ? '사냥' : '관찰'), 'target name');
      if (q.type !== 'food') check(item.count === '0/1', 'wrong initial count');
      check(outline.length === (q.type === 'pelt' ? 4 : q.type === 'food' ? 2 : 3), 'missing objective');
      check(outline.at(-1).startsWith(q.who + '에게'), 'wrong recipient');
      if (q.type !== 'food') check(outline.join(' ').includes(Contracts.name(q)), 'wrong species or variant');
      if (q.type === 'watch') check(outline[1].includes('2초 관찰'), 'missing observation time');
      if (q.type === 'sample') check(outline[1].includes('배설물'), 'missing sample');
      if (q.type === 'plant') check(outline[1].includes('채취'), 'missing plant');
      if (q.hunt) check(outline[1].endsWith('사냥'), 'missing hunt');
      function go(b) {
        p.x = b.x;
        p.y = b.y;
      }
      go(person);
      check(previous === q.zone, 'locked district');
      if (q.i < 5) check(!Requests.available(s, Contracts.jobs[q.zone * 10 + 9]), 'early legend');
      if (q.zone < 7) check(!Requests.available(s, Contracts.jobs[q.zone * 10 + 10]), 'early district');
      check(Requests.available(s, q) && Requests.accept(s, q), 'cannot start ' + q.id);
      check(!Requests.accept(s, q), 'double accept');
      const a = c.active;
      const actual = s.marks.find(v => v.id === a.target && v.alive);
      if (q.type === 'food') {
        s.meals.stock.raw = q.amount - 1;
        s.meals.stock.roast = 0;
        check(!Requests.ready(s) && !Requests.claim(s), 'too few portions');
        check(progress().count === (q.amount - 1) + '/' + q.amount && !progress().full, 'partial meat progress');
        check(pending()[0].includes('1점 더'), 'wrong remaining portions');
        s.meals.stock.roast += 2;
        check(progress().count === q.amount + '/' + q.amount, 'too many portions');
        s.meals.stock.roast--;
      } else {
        const sample = q.type === 'plant' || q.type === 'sample';
        if (!sample) check(outline[0].includes(a.sites.length + '곳'), 'wrong number of sites');
        check(actual && Requests.locked(s, actual), 'could fire before clues');
        check(!Requests.capture(s, { id: actual.id - 1, kind: q.kind }), 'wrong animal');
        const tm = { dawn: 0.075, day: 0.4, dusk: 0.865, night: 1.09, any: 0.38 };
        s.phase = tm[q.hour] * s.dayLength;
        for (let i = 0; i < a.sites.length; i++) {
          const spot = a.sites[i];
          go(spot);
          const b = Requests.near(s, p.x, p.y);
          check(b && b.id === a.target && b.site === i, 'site ' + i + ' missing');
          check(!Marsh.wet(b.x, b.y) && Districts.index(b.x, b.y) === q.zone, 'wet or outside');
          // Exercise the same timed route as a stationary player, including
          // the time gate for the final collection or survey site.
          if (!q.hunt && i === a.sites.length - 1 && q.hour !== 'any') {
            const when = s.phase;
            s.phase = (q.hour === 'night' ? .42 : 1.04) * s.dayLength;
            Trails.step(s, .8);
            check(!spot.found && !s.reading, 'investigated outside required time');
            s.phase = when;
          }
          Trails.step(s, .5);
          check(!spot.found && s.reading?.auto && s.reading.b === b, 'wrong auto-inspection');
          Trails.step(s, .1);
          check(spot.found && !s.reading, 'clue not consumed');
          inspected++;
          check(progress().full === (sample && i === a.sites.length - 1), 'early credit for clue');
          if (sample) check(steps()[i].done, 'sample progress');
          else check(steps()[0].done === (i === a.sites.length - 1), 'trail progress');
        }
        check(Requests.confirm(a), 'all clues');
        if (q.hunt) {
          check(!Requests.locked(s, actual), 'still protected');
          if (q.hour !== 'any') {
            const good = s.phase;
            s.phase = (q.hour === 'night' ? 0.42 : 1.04) * s.dayLength;
            check(Requests.locked(s, actual), 'wrong time');
            s.phase = good;
          }
          check(Requests.capture(s, actual), 'catch');
          Gear.mark(s, actual, true);
          actual.alive = false;
          if (q.type === 'pelt') {
            check(!Requests.ready(s), 'skip dressing');
            check(pending()[0] === '무두질', 'premature hide delivery');
            Requests.pelt(s, { uid: 'wrong' });
            check(!Requests.ready(s), 'any leather');
            check(progress().count === '0/1', 'unrelated hide counted');
            check(Requests.pelt(s, { uid: actual.uid, kind: q.kind, damage: 12 }), 'reserve hide');
          }
        } else if (q.type === 'watch') {
          s.hover = actual;
          s.lens = {};
          Requests.watch(s, 1);
          check(!Requests.ready(s), 'early watch');
          check(pending()[0] === outline[1], 'early observation credit');
          s.lens = null;
          Requests.watch(s, 1);
          check(!a.watch, 'did not reset');
          s.lens = {};
          Requests.watch(s, 2.1);
          s.lens = s.hover = null;
        }
        check(Requests.ready(s), 'incomplete ' + q.type);
        go(s.camp);
        check(!Requests.claim(s), 'remote');
      }
      go(person);
      check(progress().full && progress().count === needed + '/' + needed, 'wrong return count');
      check(pending().length === 1 && pending()[0] === outline.at(-1), 'missing final handoff');
      check(Requests.claim(s), 'claim');
      check(progress().full && progress().count === needed + '/' + needed, 'completed count lost');
      check(pending().length === 0, 'unfinished checklist after reward');
      check(!Requests.claim(s) && !Requests.accept(s, q), 'double dip');
      if (q.legend) check(c.permit === Math.min(7, previous + 1), 'no permit');
      gold += q.gold;
      count++;
      answers[q.type] = (answers[q.type] || 0) + 1;
      check(s.wallet.gold === gold, 'gold drift');
    }
    check(
      c.cleared.length === 80 && new Set(c.cleared).size === 80 && c.permit === 7 && c.log.length === 80,
      'summary'
    );
    p.x = 260;
    p.y = 249;
    s.phase = 0.3 * s.dayLength;
    Expedition.save(s);
    return {
      count,
      inspected,
      gold,
      answers,
      wood: c.supply.wood,
      passes: c.permit,
      bonus: c.vouchers,
      records: c.log.length,
      save: localStorage.getItem('goldmarsh.expedition.v1')?.length,
    };
  });
  assert.equal(progress.count, 80);
  assert.equal(progress.answers.legend, 8);
  const nonhunting = ['food', 'sample', 'plant', 'watch'].reduce((sum, k) => sum + progress.answers[k], 0);
  assert.equal(nonhunting, 24);
  await page.reload();
  await tick(0.3);
  assert(await ev(() => scene.resuming && scene.frontier.cleared.length === 80 && scene.frontier.permit === 7));
  console.log('All 80 contracts passed', progress);
  await tap('Enter');
  const census = await ev(() => {
    const s = scene,
      entries = Object.keys(Fauna.species);
    if (entries.length !== 26 || entries.some(k => !s.marks.some(a => a.kind === k)))
      throw Error('species absent from census');
    if (!s.marks.some(a => a.lair) || !s.roaming.traces.some(b => b.den)) throw Error('missing dens');
    return s.marks.length;
  });
  assert(census > 300);

  // Inspect each landmark once, save, and make sure old sites cannot pay twice.
  const baseline = await ev(() => [scene.frontier.supply.wood, scene.frontier.vouchers]);
  for (let i = 0; i < 8; i++) {
    const point = await ev(i => Discoveries.list[i], i);
    await place(point.x - 25, point.y + 7);
    await tap('e');
    assert(await ev(i => scene.book.opened && scene.book.index === 8 && scene.frontier.places.includes(i), i));
    await tap('n');
  }
  await reload();
  await tap('e');
  await tap('n');
  assert.deepEqual(await ev(() => [scene.frontier.supply.wood, scene.frontier.vouchers]), [
    baseline[0] + 8,
    baseline[1] + 2,
  ]);

  await place(261, 237);
  await tap('n');
  await tap('Tab');
  await tap('s');
  await tap('e');
  assert.equal(await ev(() => scene.range), 165);
  await tap('n');
  const capacity = await ev(() => {
    scene.wallet.gold += 20000;
    for (const item of Gear.all) for (let j = 0; j < 4; j++) Gear.fit(scene, item);
    if (Gear.all.some(o => Gear.rank(scene, o.id) !== 4)) throw Error('missing upgrade');
    return [scene.range, scene.meals.capacity];
  });
  assert.deepEqual(capacity, [210, 2000]);
  await reload();
  assert.deepEqual(await ev(() => [scene.range, scene.meals.capacity]), capacity);
  console.log('All habitats, landmarks and 40 equipment upgrades passed');

  await fresh();
  await place(111, -57);
  await tap('j');
  await tap('1');
  await tick(3.1);
  await tap('j');
  await tap('2');
  await page.mouse.move(1140, 696);
  await tick(0.1);
  await tap('3');
  await tick(5.5);
  assert(await ev(() => Fauna.period(scene) === 'dusk'));
  await tap('j');
  await tap('2');
  await tap('4');
  await tick(5.8);
  await tick(3);
  assert(await ev(() => scene.cold));
  await ev(() => {
    scene.frontier.supply.wood += 3;
    scene.frontier.collection = ['legend7', 'legend2'];
    scene.meals.stock.raw = 2;
  });
  await tap('j');
  await tap('3');
  await page.mouse.move(961, 382);
  await tick(0.1);
  for (let i = 2; i <= 5; i++) {
    await tap('1');
    await tick(0.1);
    assert.equal(await ev(() => scene.journey.camps[0].level), i);
  }
  await tap('4');
  await tap('1');
  await tap('1');
  await tap('Escape');
  await tap('2');
  await tap('2');
  assert.equal(await ev(() => scene.meals.stock.raw), 0);
  await tap('3');
  assert.equal(await ev(() => scene.meals.stock.raw), 2);
  await tap('Escape');
  await tap('Escape');
  await tap('4');
  await tick(0.1);
  await tap('1');
  await tick(6.5);
  assert(await ev(() => scene.home && scene.hero.x > 245 && scene.journey.car.x === Arrival.park.x));
  await tap('j');
  await tap('4');
  await tap('1');
  await tick(6.3);
  assert(await ev(() => scene.journey.shelter?.id === 'brook'));
  await tick(3);
  await tap('Escape');
  await page.reload();
  await tick(0.3);
  assert(
    await ev(
      () => scene.resuming && scene.journey.camps[0].level === 5 && scene.journey.camps[0].trophy === 'legend7'
    )
  );
  await tap('Enter');
  await tap('j');
  await tap('2');
  await tap('1');
  await tick(5.7);
  console.log(
    'camp upgrade, storage, trophy, time, round trip and reload',
    await ev(() => [scene.journey.mornings, scene.frontier.camps.brook])
  );

  await fresh();
  await tick(5);
  await ev(() => {
    scene.frontier.permit = 7;
    scene.roaming.settle();
  });
  const setNight = async () => {
    await place(267, 233);
    await tap('j');
    await tap('1');
    await tap('4');
    await tick(5.65);
    assert(await ev(() => Fauna.night(scene)));
  };
  const meet = async (kind, dist = 71, zone = 1) => {
    const pos = await ev(
      ([kind, d, region]) => {
        const s = scene,
          water = kind === 'croc';
        for (const a of s.marks.filter(
          a =>
            a.kind === kind &&
            a.area === region &&
            a.alive &&
            !a.leader &&
            !a.pursuit &&
            !a.retreat &&
            !a.hostileWait
        )) {
          if (water && Marsh.shore(a.x, a.y) > -1) continue;
          for (const angle of [0, 0.12, -0.24, 0.4, -0.5, 0.85, -1.05, 1.15, Math.PI, 3.4, 2.7, 4, -2, -1.5, 1.55]) {
            const dx = Math.cos(angle),
              dy = Math.sin(angle),
              x = a.x - dx * d,
              y = a.y - dy * d;
            if (
              Terrain.reserve(x, y) ||
              Districts.reserve(x, y) ||
              Districts.index(x, y) !== a.area ||
              x < Land.west + 40 ||
              y > 480 ||
              y < Land.north + 90 ||
              x > Land.east - 100 ||
              s.journey.camps.some(b => Math.hypot(b.x - x, b.y - y) < 90)
            )
              continue;
            const h = Marsh.shore(x, y);
            if (water ? h > 12 || h < 0.1 : h < 12) continue;
            let valid = true;
            for (let j = 0; j <= d; j += 2) {
              const u = x + j * dx,
                v = y + j * dy,
                m = Marsh.shore(u, v);
              if (Terrain.reserve(u, v) || Districts.reserve(u, v) || (water ? m > 14 || m < -54 : m < 1)) {
                valid = false;
                break;
              }
            }
            if (valid) {
              a.direct = false;
              a.warning = a.calm = a.debt = 0;
              a.time = 8;
              a.state = 'idle';
              a.goal = null;
              a.activity = 'rest';
              return [x, y, a.x, a.y, a.id, angle];
            }
          }
        }
        return null;
      },
      [kind, dist, zone]
    );
    if (!pos) throw Error('no ideal ' + kind);
    await place(pos[0], pos[1]);
    return pos;
  };
  const waitFor = async (stage, seconds = 6) => {
    for (let j = 0; j < seconds * 5; j++) {
      if (await ev(st => scene.threat?.pursuit?.stage === st, stage)) return true;
      await tick(0.2);
    }
    return false;
  };
  await meet('croc', 61);
  await tick(0.15);
  assert(await waitFor('warn'));
  await tick(0.31);
  assert(await waitFor('rush'));
  await tick(0.03);
  await tick(0.4);
  await tick(0.1);
  await tick(1.5);
  assert(await ev(() => scene.frontier.health < 95));
  await tap('h');
  await tick(0.61);
  await tick(0.76);
  assert(await ev(() => scene.frontier.supply.bandage === 2 && !scene.frontier.bleed));
  await setNight();
  await meet('tiger', 94, 6);
  await tick(0.22);
  assert(await waitFor('warn'));
  await tick(0.1);
  await hold('s', 1.65);
  await tick(0.1);
  assert(await ev(() => !scene.frontier.bleed));

  await fresh();
  await tick(5);
  await ev(() => {
    scene.frontier.permit = 7;
    scene.roaming.settle();
  });
  await place(434, 231);
  await tap('e');
  await tap('e');
  const id = await ev(() => scene.frontier.active?.id);
  assert(id);
  await ev(() => {
    scene.frontier.health = 19;
    scene.wallet.gold = 389;
    scene.meals.persist();
  });
  await reload();
  await meet('croc', 64, 1);
  assert(await waitFor('warn'));
  await tick(2.7);
  await tick(0.35);
  console.log(await ev(() => scene.peril.revive));
  await tick(3.4);
  await tick(0.1);
  console.log(
    await ev(() => [
      scene.home,
      scene.frontier.rescues,
      scene.frontier.active?.id,
      scene.frontier.health,
      scene.wallet.gold,
      scene.marks.length,
    ])
  );
  assert(
    await ev(
      id =>
        scene.frontier.active.id === id && scene.wallet.gold === 389 && scene.home && scene.frontier.rescues === 1,
      id
    )
  );
  await reload();
  await ev(() => {
    scene.warmth = 0;
  });
  await tick(0.6);
  assert(await ev(() => scene.peril.revive.cold));
  await tick(4);
  assert(await ev(() => scene.frontier.rescues === 2));
  console.log('rescue and save passed');

  // Simulate a v1 census from before the new species and per-animal detail.
  await fresh();
  const legacy = await ev(() => {
    const s = scene,
      k = 'goldmarsh.expedition.v1';
    Expedition.save(s);
    const p = JSON.parse(localStorage.getItem(k));
    p.version = 1;
    delete p.frontier;
    delete p.population.populated;
    p.population.residents = p.population.residents.filter(a => a.id < 1000);
    p.population.prints = p.population.prints.filter(b => b[0] < 1000);
    for (const a of p.population.residents)
      for (const key of ['sex', 'area', 'mass', 'uid', 'scale', 'young']) delete a[key];
    s.awaitDeparture = true;
    localStorage.setItem(k, JSON.stringify(p));
    return [s.hero.x, s.hero.y, s.quest.route, p.population.residents.map(a => a.id)];
  });
  await page.reload();
  await tick(0.3);
  assert(await ev(() => scene.resuming && scene.marks.every(a => a.sex && a.mass && a.area === 0)));
  assert.deepEqual(
    await ev(() => [
      scene.hero.x,
      scene.hero.y,
      scene.quest.route,
      scene.marks.filter(a => a.id < 1000).map(a => a.id),
    ]),
    legacy
  );
  await tap('Enter');
  await reload();
  console.log('Previous save and migrated population passed');

  // A pause may interrupt either side of the same fast travel transition.
  await fresh();
  await ev(() => {
    const s = scene;
    s.frontier.permit = 7;
    s.roaming.settle();
    Object.assign(
      s.journey.camps.find(o => o.id === 'summit'),
      { built: true, level: 4 }
    );
  });
  await place(431, 223);
  await tap('e');
  await tap('e');
  assert(await ev(() => scene.frontier.active.id === 'quest-0'));
  await place(260, 233);
  await tap('j');
  await tap('4');
  await tap('1');
  await tick(3.17);
  assert(await ev(() => scene.journey.rest.switched));
  await reload();
  assert(
    await ev(
      () => scene.journey.shelter?.id === 'summit' && scene.roaming.traces.filter(b => b.site != null).length === 2
    )
  );
  await tap('j');
  await tap('4');
  await tap('1');
  await tick(0.8);
  await reload();
  assert(await ev(() => scene.frontier.active?.id === 'quest-0' && scene.journey.shelter?.id === 'summit'));
  await tap('j');
  await tap('4');
  await tap('1');
  await tick(5.7);
  assert(
    await ev(() => scene.home && scene.frontier.active.id === 'quest-0' && scene.journey.car.x === Arrival.park.x)
  );
  console.log('Cross-world journey, interrupted travel and quest preservation passed');
  await fresh();
  const generated = await ev(() => {
    const s = scene,
      seed = s.runSeed,
      r = Ecology.random(273991),
      prior = new Map();
    let routes = 0,
      assignments = 0;
    s.frontier.permit = 7;
    s.roaming.settle();
    for (let n = 0; n < 8; n++) {
      s.runSeed = Math.round(r() * 4294967295);
      for (const q of Contracts.jobs) {
        const a = Requests.plan(s, q);
        if (!a || (q.type !== 'food' && !Fauna.species[q.kind].areas.includes(String(q.zone))))
          throw Error('bad habitat ' + q.id);
        if (a.home) {
          const spot = a.home.x + ',' + a.home.y;
          if (prior.get(a.id) === spot) throw Error('identical goals ' + q.id);
          prior.set(a.id, spot);
        }
        s.frontier.active = a;
        s.roaming.assign(a);
        for (const [i, p] of a.sites.entries()) {
          if (Marsh.wet(p.x, p.y) || Districts.index(p.x, p.y) !== q.zone) throw Error('bad clue ' + q.id);
          const b = s.roaming.near(p.x, p.y, 1, a.target, true);
          if (!b || b.site !== i || b.type !== p.type) throw Error('missing trace ' + q.id);
        }
        s.roaming.release(a);
        s.frontier.active = null;
        assignments++;
      }
    }
    s.runSeed = seed;
    for (const o of Districts.areas) {
      s.frontier.permit = o.id;
      for (let i = 0; i < 150; i++) {
        const src = { x: o.l + 40 + (o.r - o.l - 80) * r(), y: o.t + 60 + (o.b - o.t - 120) * r() };
        if (Terrain.wall(src.x, src.y)) continue;
        let a = src;
        for (let b = Districts.home(s, src, { x: 265, y: 231 }); b; b = b.next) {
          const n = Math.max(1, Math.ceil(Ecology.dist(a, b) / 3));
          for (let k = 0; k <= n; k++) {
            const x = a.x + ((b.x - a.x) * k) / n,
              y = a.y + ((b.y - a.y) * k) / n;
            if (!Districts.allowed(s, x, y) || Terrain.wall(x, y))
              throw Error('blocked return ' + o.name + ' ' + x + ' ' + y);
          }
          a = b;
        }
        routes++;
      }
    }
    return { routes, assignments };
  });
  assert.equal(generated.assignments, 640);
  assert(generated.routes > 1100);
  console.log('Alternate trails and returns passed', generated);
};
