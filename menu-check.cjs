// Headless input and layout checks for the in-game menus. No test state is saved to a player profile.
const assert = require('node:assert/strict');

module.exports = async function ({ page, ev, enter, tick, tap, place, hud, click }) {
  // A system fallback can also fit the panels. Check the embedded faces before sizing.
  const fonts = await ev(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts, f => [f.family, f.weight, f.status]);
  });
  for (const [family, weight] of [['Galmuri11','400'], ['Galmuri11','700'], ['GowunBatang','700']]) {
    assert(fonts.some(([name, w, state]) => name === family && w === weight && state === 'loaded'), family + ' ' + weight);
  }
  for (const id of ['depart','mapnote']) {
    assert.match(await ev(id => getComputedStyle(document.getElementById(id)).fontFamily, id), /^Galmuri11/);
  }
  await enter();
  await tick(3);
  const pressed = id => page.locator('#' + id).getAttribute('aria-pressed');
  const visible = id => page.locator('#' + id).isVisible();
  await tap('Escape');
  assert.equal(await pressed('keysField'), 'true');
  await tap('ArrowRight');
  assert.equal(await pressed('keysHunt'), 'true');
  await click('keysCamp');
  assert.equal(await pressed('keysCamp'), 'true');
  await tap('1');
  assert.equal(await pressed('keysField'), 'true');
  const seed = await ev(() => scene.runSeed);
  await click('restart');
  assert(await visible('confirmRestart'));
  assert(!(await visible('pause')));
  assert.equal(await page.locator('#restart').getAttribute('aria-label'), '취소');
  await click('restart');
  assert(await ev(() => scene.paused && !scene.resetAsked));
  assert.equal(await ev(() => scene.runSeed), seed);
  await tap('Escape');

  await tap('n');
  await tap('Shift+Tab');
  assert.equal(await ev(() => scene.book.tab), 4);
  await tap('Shift+Tab');
  assert.equal(await ev(() => scene.book.tab), 3);
  await tap('Tab');
  assert.equal(await ev(() => scene.book.tab), 4);
  await tap('Tab');
  assert.equal(await ev(() => scene.book.tab), 0);
  await tap('Escape');
  assert(await ev(() => !scene.book.opened));
  await place(265, 221);
  await tap('j');
  await hud(512, 175);
  assert.equal(await ev(() => scene.journey.sub), 'time');
  await tap('ArrowUp');
  assert.equal(await ev(() => scene.journey.choiceIndex), 3);
  await tap('Escape');
  assert(await ev(() => scene.journey.panel === scene.camp && !scene.journey.sub));
  await page.mouse.move(1024, 350);
  await tick(0.2);
  await tap('Enter');
  assert.equal(await ev(() => scene.journey.sub), 'time');
  await hud(750, 101);
  assert(await ev(() => scene.journey.panel && !scene.journey.sub));
  await tap('j');
  assert(await ev(() => !scene.journey.panel));
  console.log('Pause tabs, restart cancellation, notebook and camp navigation passed');

  // An empty food pocket has no silhouette, count, hover target or item details.
  const emptyPocket = (x, y) => ev(([x, y]) => {
    const g = document.getElementById('game').getContext('2d');
    const data = g.getImageData(2 * x - 84, 2 * y - 86, 168, 172).data;
    return new Set(new Uint32Array(data.buffer)).size === 1;
  }, [x, y]);
  await ev(() => Object.assign(scene.meals.stock, { roast: 1, raw: 0, char: 0, water: 0 }));
  await tap('i');
  for (const x of [341, 449]) {
    await hud(x, 223);
    assert(await emptyPocket(x, 223));
    assert.deepEqual(await ev(() => [scene.meals.hot, scene.meals.pack.key]), ['', 'roast']);
  }
  await tap('ArrowRight');
  assert.equal(await ev(() => scene.meals.pack.key), 'rice');
  await tap('ArrowLeft');
  assert.equal(await ev(() => scene.meals.pack.key), 'roast');
  await hud(449, 332);
  assert.equal(await ev(() => scene.meals.pack.key), 'water');
  assert(!(await emptyPocket(449, 332)));
  await tap('ArrowUp');
  assert.equal(await ev(() => scene.meals.pack.key), 'roast');
  await tap('e');
  await tick(1.5);
  await tap('i');
  assert(await emptyPocket(233, 223));
  assert.equal(await ev(() => scene.meals.pack.key), 'rice');
  await tap('i');
  console.log('Blank pockets, skipped selections, empty canteen and last serving passed');

  await ev(() => {
    scene.frontier.profile.canteen = 4;
    scene.meals.hydration = 45;
    scene.meals.stock.water = 1100;
  });
  await tap('i');
  await hud(448, 332);
  await tap('2');
  assert.deepEqual(
    await ev(() => {
      const m = scene.meals;
      return [m.pack.key, m.capacity, m.sipAmount(m.portion)];
    }),
    ['water', 2000, 300]
  );
  await tap('e');
  await tick(1.5);
  assert.equal(await ev(() => scene.meals.stock.water), 800);
  await tap('i');
  await hud(448, 332);
  await tap('3');
  const amount = await ev(() => scene.meals.sipAmount(scene.meals.portion));
  assert(amount >= 250 && amount < 300);
  await tap('e');
  await tick(1.5);
  assert.equal(await ev(() => scene.meals.stock.water), 800 - amount);
  assert(await ev(() => scene.meals.hydration > 99));
  console.log('Canteen preview, selected serving and top-up matched consumption');

  // At world scale these notes share one marker. At closer zoom they are separate.
  await ev(() =>
    scene.atlas.data.notes.push({ x: 120, y: -2020, text: '나무다리' }, { x: 255, y: -1990, text: '바위 그늘' })
  );
  await tap('m');
  await hud(314, 223);
  assert(await ev(() => !scene.atlas.editing));
  await hud(341, 253);
  await hud(700, 370);
  assert(await ev(() => scene.atlas.editing));
  assert.equal(await page.locator('#mapnote').inputValue(), '나무다리');
  const memo = '장마가 끝나면 나무다리 아래의 진흙에서 발자국을 살필 것';
  await page.locator('#mapnote').fill(memo);
  await tap('Enter');
  assert.equal(await ev(() => scene.atlas.data.notes.at(-2).text), memo);
  await tap('Tab');
  await tap('n');
  assert(await ev(() => !scene.atlas.opened && scene.book.opened && scene.book.tab === 2));
  await tap('n');
  await tap('m');
  await hud(412, 480);
  assert(await ev(() => !scene.atlas.opened && scene.book.opened && scene.book.tab === 4));
  await tap('n');
  await tap('n');
  assert(await ev(() => scene.book.opened && scene.book.tab === 0));
  await tap('n');
  await tap('m');
  await tap('Tab');
  await hud(723, 266);
  await tap('n');
  assert.deepEqual(
    await ev(() => [scene.book.tab, scene.book.page, scene.book.index, scene.book.form]),
    [2, 0, 1, 1]
  );
  await tap('n');
  const places = await ev(() => {
    scene.frontier.permit = 7;
    scene.frontier.places = Discoveries.list.map(p => p.id);
    return Discoveries.list.map(({ x, y, id }) => [53 + (x + 3360) * 0.075, 91 + (y + 3780) * 0.075, id]);
  });
  for (const byKey of [false, true])
    for (const [x, y, id] of places) {
      await tap('m');
      await hud(x, y);
      assert.equal(await ev(() => scene.atlas.bookTarget?.id), id, 'landmark ' + id);
      if (byKey) await tap('n');
      else await hud(420, 480);
      assert.deepEqual(await ev(() => [scene.book.tab, scene.book.index, scene.book.page]), [3, 8, id]);
      await tap('n');
    }
  console.log('Cluster zoom, note editing, journal and all eight landmark links passed');

  await place(265, 221);
  await ev(() => {
    const s = scene;
    s.frontier.cleared.push('quest-0');
    s.frontier.permit = 7;
    s.wallet.gold = 10342;
    s.frontier.supply.wood = 107;
    const coats = [
      ['moose', 'pale_moose'],
      ['deer', 'legend0'],
      ['leopard', 'onyx_leopard'],
      ['waterdeer', 'onyx_waterdeer'],
      ['swan', 'pale_swan'],
    ];
    s.wallet.items = coats.map(([kind, coat], i) => ({ kind, coat, damage: [0, 15, 48, 84, 65][i], uid: i + 100 }));
    s.frontier.collection = coats.map(a => a[1]);
  });
  await tick(0.5);
  await tap('b');
  assert(await visible('forwardPage'));
  assert(!(await visible('backPage')));
  const total = await ev(
    () => scene.wallet.gold + scene.wallet.items.reduce((sum, item) => sum + Pelts.price(item), 0)
  );
  assert.match(await page.locator('#sell0').getAttribute('aria-label'), /말코손바닥사슴 가죽 S등급/);
  await click('forwardPage');
  assert(await visible('backPage'));
  assert.match(await page.locator('#sell0').getAttribute('aria-label'), /고니|백조/);
  assert(!(await visible('sell1')));
  await click('sell0');
  assert.equal(await ev(() => scene.page), 0);
  await click('all');
  assert(!(await visible('sell0')));
  assert(!(await visible('all')));
  assert.equal(await ev(() => scene.wallet.gold), total);
  await click('closeShop');
  console.log('Last page, sale total and empty inventory passed');

  // Include long place names and time-of-day restrictions in both sets of controls.
  const pauseCheck = await ev(async () => {
    await document.fonts.ready;
    const s = scene,
      cv = document.createElement('canvas'),
      g = cv.getContext('2d');
    const errors = new Set();
    let rows,
      n = 0,
      job;
    const d = {
      rect() {},
      cut() {},
      icon() {},
      hot() {
        return false;
      },
      button() {},
      plate() {},
      word(v, x, y, z, c, align = 'center') {
        const w = MenuArt.width(g, v, z),
          left = Math.round(x - (align === 'center' ? w / 2 : align === 'right' ? w : 0)),
          right = left + w;
        if (left < 149 || right > 814 || (left < 449 && right > 421)) errors.add('margin ' + [v, y, left, right]);
        for (const a of rows)
          if (Math.abs(y - a.y) < (z + a.z) * 0.45 && right + 4 > a.left && left < a.right + 4)
            errors.add('overlap ' + [v, a.t, Math.round(left - a.right), job?.name]);
        rows.push({ t: v, z, y, left, right });
      },
    };
    s.tale.guide(false);
    const paint = () => {
      rows = [];
      PauseMenu.draw(g, s, d, n++ % 3, 'playing');
    };
    const c = s.frontier,
      ts = s.pointer.touch;
    paint();
    for (job of Contracts.jobs) {
      s.pointer.touch = n % 2 === 0;
      c.active = { id: job.id, sites: [], home: s.hero, watch: 0, fulfilled: false, caught: false };
      paint();
      c.active.sites = [{ found: true }, { found: false }, { found: false }];
      paint();
      c.active.fulfilled = true;
      paint();
    }
    s.pointer.touch = ts;
    c.active = null;
    return { n, errors: [...errors].slice(0, 20) };
  });
  assert.deepEqual(pauseCheck.errors, []);
  console.log(pauseCheck.n, 'pause layouts passed');

  // Measure the top-left tracker on normal, tracking, and ready-to-report
  // frames. Long directions and item labels must stay inside the same card.
  const trackerIssues = await ev(() => {
    const s = scene, c = s.frontier, g = document.createElement('canvas').getContext('2d');
    const errors = new Set(), rows = [];
    const saved = [s.pointer.touch, s.tracking, s.hintTime, c.active];
    const d = {
      cut() {}, rect() {},
      word(text, x, y, size, color, align) {
        const w = MenuArt.width(g, text, size);
        const l = x - (align === 'right' ? w : align === 'left' ? 0 : w / 2);
        if (size < 14 || l < 20 || l + w > 280 || y < 25 || y > 93) errors.add('edge ' + text);
        if (rows.some(a => Math.abs(a.y - y) < (size + a.size) / 2 && l < a.r + 4 && l + w > a.l - 4))
          errors.add('overlap ' + text);
        rows.push({ text, y, l, r:l + w, size });
      }
    };
    for (const touch of [false, true]) for (const q of Contracts.jobs) {
      s.pointer.touch = touch;
      const site = { x: 4300, y: -2940, sign: '발자국', found: false };
      c.active = { id: q.id, sites: [site], home: site };
      for (let step = 0; step < 3; step++) {
        s.hintTime = step === 0 ? 3 : 0;
        s.tracking = step === 1;
        if (step === 1) Object.assign(site, { x: s.hero.x, y: s.hero.y });
        if (step === 2) site.found = c.active.fulfilled = true;
        rows.length = 0;
        s.book.field(g,d);
        const entry = Requests.progress(s,q);
        for (const t of [q.name, entry.name, entry.count])
          if (!rows.some(a => a.text === t)) errors.add('missing ' + q.id + ' ' + t);
      }
    }
    [s.pointer.touch, s.tracking, s.hintTime, c.active] = saved;
    return [...errors];
  });
  assert.deepEqual(trackerIssues, []);
  console.log('All 80 resident trackers on keyboard and touch passed');

  // Use the actual font metrics at 1920x1080. Pages, individual labels
  // and adjacent rows have separate bounds. Exercise every regional job.
  const results = await ev(async () => {
    await document.fonts.ready;
    const s = scene,
      b = s.book,
      c = s.frontier,
      cv = document.createElement('canvas');
    cv.width = 960;
    cv.height = 540;
    const g = cv.getContext('2d');
    const problems = new Set(),
      small = new Set();
    let frames = 0,
      words,
      where;
    const rawFit = MenuArt.fit;
    try {
      MenuArt.fit = (g, v, w, n, floor, face) => {
        const k = rawFit(g, v, w, n, floor, face);
        const width = MenuArt.width(g, v, k, face);
        if (width > w + 0.25)
          problems.add('wide ' + v + ' ' + w + '/' + Math.round(width));
        return k;
      };
      const d = {
        word(value, x, y, n, color, align, shadow, face) {
          const t = String(value),
            w = MenuArt.width(g, t, n, face),
            left = x - (align === 'center' ? w / 2 : align === 'right' ? w : 0),
            right = left + w;
          if (n < 14) small.add(t);
          if (left < 86 || right > 872 || (left < 495 && right > 462) || y - n * 0.5 < 37 || y + n * 0.5 > 491)
            problems.add('edge ' + [where, t, Math.round(left), y, Math.round(right)]);
          for (const a of words)
            if (Math.abs(y - a.y) < (n + a.n) * 0.45 && right > a.left + 1 && left < a.right - 1)
              problems.add('overlap ' + [t, y, a.t, a.y]);
          words.push({ t, left, right, y, n });
        },
        rect() {},
        cut() {},
        icon() {},
      };
      function render(id) {
        frames++;
        where = (s.pointer.touch ? 'touch ' : 'keys ') + id;
        words = [];
        b.render(g, d);
      }
      c.cleared = [];
      b.open();
      c.permit = 7;
      const saved = c.cleared.slice();
      for (const touch of [false, true]) {
        s.pointer.touch = touch;
        for (const q of Contracts.jobs) {
          Object.assign(b, { tab: 0, row: q.i, zone: q.zone, receipt: null, notice: '' });
          c.cleared = saved.slice();
          if (q.legend) for (let i = 0; i < 5; i++) c.cleared.push('quest-' + (q.zone * 10 + i));
          render('q' + q.id);
          c.active = { id: q.id, sites: [], home: s.hero, watch: 0, fulfilled: false, caught: false };
          render('active' + q.id);
          const entry = Requests.progress(s, q);
          if (![entry.label, entry.name, entry.count].every(v => words.some(a => a.t === v && a.left > 515 && a.y > 335)))
            problems.add('missing progress ' + q.id);
          c.active = null;
          c.cleared.push(q.id);
          Object.assign(b, { receipt: q, extra: Gear.reward(q, s), seal: 1 });
          render('receipt' + q.id);
          b.receipt = null;
        }
        for (let i = 0; i < 10; i++) {
          Object.assign(b, { tab: 1, index: i });
          render('gear' + i);
        }
        for (let i = 0; i < 26; i++) {
          Object.assign(b, { tab: 2, index: i % 9, page: Math.floor(i / 9), form: 0 });
          render('journal' + i);
        }
        Object.assign(b, { tab: 3, page: 0 });
        for (let i = 0; i < 9; i++) {
          b.index = i;
          render('guide' + i);
          if (i < 7) {
            const end = words.filter(w => w.left > 515 && w.y > 136 && w.y < 460).at(-1);
            if (end?.y > 425 || words.some(w => w.left > 515 && w.y > 136 && w.y < 450 && (w.y - 161) % 95 > 74))
              problems.add('paragraph ' + [i, end.t, end.y]);
          }
        }
        for (let i = 0; i < 8; i++) {
          b.page = i;
          render('place' + i);
        }
        // Exercise every objective, including the longest hints and the
        // completed album. These fixture changes stay inside the test page.
        const story = s.tale.q;
        const all = Storyline.chapters.flatMap(c => c.steps);
        Object.assign(story, {closed: false, guide: true, read: [], relics: [], memories: [], visits: []});
        Object.assign(b, {tab: 4, page: 0, notice: ''});
        for (const [i,ch] of Storyline.chapters.entries()) {
          b.index = story.chapter = i;
          for (const [j,step] of ch.steps.entries()) {
            story.index = j;
            render('story ' + step.id);
            story.read.push(step.id);
          }
        }
        story.closed = true;
        story.memories = ['prologue',...all.map(a => a.film).filter(Boolean)];
        story.relics = [...all.map(a => a.relic).filter(Boolean), ...Storyline.keepsakes];
        for (let i=0; i<8; i++) {
          b.index = i;
          render('archive '+i);
        }
        b.page=1;
        render('keepsakes');

      }
      return { frames, problems: [...problems].slice(0, 35), small: [...small].slice(0, 4) };
    } finally {
      MenuArt.fit = rawFit;
    }
  });
  assert.deepEqual(results.problems, []);
  assert.deepEqual(results.small, []);
  assert.equal(results.frames, 2 * (293 + 30 + 8 + 1));
  console.log(results.frames, 'notebook layouts passed');
};
