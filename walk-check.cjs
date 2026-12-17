// A reproducible in-engine walk without teleporting or granting objectives.
// The test knows the coordinates, but sends only keyboard and pointer input.
const assert = require('node:assert/strict');
module.exports = async ({ enter, ev, tick, page, tap, right, reload }) => {
  await enter();
  const walk = async (to, { slow = false, tol = 9, run = false } = {}) => {
    const res = await ev(
      params => {
        const p = scene.hero,
          [x, y, slow, run, tol] = params;
        const send = (code, down) =>
          window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true }));
        const pressed = new Set(),
          apply = set => {
            for (const k of pressed)
              if (!set.includes(k)) {
                send(k, false);
                pressed.delete(k);
              }
            for (const k of set)
              if (!pressed.has(k)) {
                send(k, true);
                pressed.add(k);
              }
          };
        const start = scene.phase;
        const points = [{ x, y }];
        let done = false,
          stuck = 0;
        for (let i = 0; i < 1200; i++) {
          const curr = points[0],
            a = curr.x - p.x,
            b = curr.y - p.y,
            dx = Math.abs(a),
            dy = Math.abs(b),
            d = Math.hypot(a, b);
          if (d < tol) {
            points.shift();
            if (!points.length) {
              done = true;
              break;
            }
            continue;
          }
          const m = [];
          if (dx / d > 0.36) m.push(a > 0 ? 'KeyD' : 'KeyA');
          if (dy / d > 0.36) m.push(b > 0 ? 'KeyS' : 'KeyW');
          if (slow) m.push('KeyC');
          if (run && d > 32) m.push('ShiftLeft');
          apply(m);
          const prev = { x: p.x, y: p.y };
          elapse(0.1);
          if (Ecology.dist(p, prev) < 0.15) stuck++;
          else stuck = 0;
          if (stuck > 3) {
            const route = Land.route(p, curr);
            if (!route.next || points.length > 3) break;
            points.unshift(route);
            stuck = 0;
          }
        }
        apply([]);
        elapse(0.1);
        return {
          done,
          sec: Math.round((scene.phase - start) * 10) / 10,
          from: [Math.round(p.x), Math.round(p.y)],
          to: [Math.round(x), Math.round(y)],
          why: scene.alert,
        };
      },
      [to.x, to.y, slow, run, tol]
    );
    if (!res.done) throw Error('walk failed ' + JSON.stringify(res));
    return res.sec;
  };
  const npc = async key => ev(key => Villagers.spot(Contracts.jobs[key]), key);
  const see = async k => {
    const pos = await ev(() => {
      const a = scene.marks.find(p => Requests.target(scene, p));
      return [a.x - scene.cam.x, a.y - a.flight - a.meta.center * (a.scale || 1) - scene.cam.y];
    });
    if (pos[0] < 0 || pos[0] > 480 || pos[1] < 0 || pos[1] > 270) return;
    await page.mouse.move(pos[0] * 4, pos[1] * 4);
    await tick(0.1);
    await right();
    await page.keyboard.down('Shift');
    await tick(1.36);
    const r = await ev(() => [
      Requests.target(scene, scene.hover),
      scene.hover?.kind,
      scene.band?.chance,
      scene.frontier.active?.watch,
      scene.hover?.state,
    ]);
    if (!r[0] || r[2] !== 1) {
      await page.keyboard.up('Shift');
      await right();
      return false;
    }
    await tick(0.15);
    if (!k) await tick(1.6);
    else await page.mouse.click(pos[0] * 4, pos[1] * 4);
    await page.keyboard.up('Shift');
    await tick(1.95);
    if (await ev(() => !!scene.lens)) await right();
    return true;
  };
  const handle = async k => {
    const q = await ev(k => Contracts.jobs[k], k),
      who = await npc(k),
      steps = [];
    const depart = await ev(() => scene.phase);
    steps.push(await walk(who, { run: true, tol: 13 }));
    await tap('e');
    assert(await ev(() => scene.book.opened));
    for (let i = 0; i < 10; i++) {
      if (await ev(k => scene.book.row === k, k)) break;
      await tap('s');
    }
    await tap('e');
    assert.equal(await ev(() => scene.frontier.active?.id), q.id);
    await tick(1.9);
    await tap('q');
    const signs = await ev(() => scene.frontier.active.sites);
    for (let i = 0; i < signs.length; i++) {
      steps.push(await walk(signs[i], { slow: i === signs.length - 1, run: false, tol: 16 }));
      await tick(0.65);
      await tap('e');
      await tick(1.2);
      assert(await ev(i => scene.frontier.active.sites[i].found, i));
    }
    if (await ev(() => scene.tracking)) await tap('q');
    if (q.type === 'watch' || q.hunt) {
      let complete = false;
      for (let attempt = 0; attempt < 7; attempt++) {
        const [a, p] = await ev(() => [scene.marks.find(v => Requests.target(scene, v)), scene.hero]);
        const dx = p.x - a.x,
          dy = p.y - a.y,
          d = Math.hypot(dx, dy) || 1;
        if (d > 108 || d < 43)
          steps.push(await walk({ x: a.x + (dx * 96) / d, y: a.y + (dy * 96) / d }, { slow: true, tol: 11 }));
        await tick(1.1);
        if (await see(k)) {
          complete = await ev(() => scene.frontier.active.fulfilled || scene.frontier.active.caught);
          if (complete) break;
        }
      }
      assert(complete, 'observation or shot failed ' + k);
    }
    if (q.type === 'pelt') {
      const body = await ev(() =>
        scene.bodies.find(o => o.uid === Frontier.identity(scene, scene.frontier.active.target))
      );
      assert(body);
      steps.push(await walk({ x: body.x - 14, y: body.y + 1 }, { tol: 6 }));
      await tap('e');
      for (let i = 0; i < 14 && !(await ev(() => !!scene.work)); i++) await tick(0.1);
      assert(await ev(() => !!scene.work));
      await tick(11.75);
      assert(await ev(() => !!scene.frontier.active.hide));
    }
    assert(await ev(() => Requests.ready(scene)));
    steps.push(await walk(who, { run: true, tol: 12 }));
    await tap('e');
    assert.equal(await ev(() => scene.book.row), k);
    await tap('e');
    await tick(1.2);
    assert(await ev(k => scene.frontier.cleared.includes('quest-' + k), k));
    console.log(
      'journey',
      q.name,
      steps,
      Math.round((await ev(() => scene.phase)) - depart),
      's',
      await ev(() => [scene.wallet.gold, scene.frontier.supply.wood, scene.frontier.permit])
    );
    await tap('n');
    await tick(0.8);
  };
  await handle(0);
  await reload();
  await handle(2);
  await handle(3);
  await handle(4);
  await handle(7);
  await walk({ x: 265, y: 221 }, { run: true, tol: 13 });
  await tap('j');
  await tap('1');
  await tap('3');
  await tick(6.4);
  assert(await ev(() => Fauna.period(scene) === 'dusk'));
  await handle(9);
  await tap('m');
  await tick(0.2);
  await tap('m');
  await reload();
  assert(await ev(() => scene.frontier.permit === 1));
};
