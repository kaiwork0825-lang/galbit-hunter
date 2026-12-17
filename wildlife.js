// Small, foot-anchored wildlife sprites. All coordinates are in game pixels.
(() => {
  'use strict';

  let tones;
  const sizes = { ...Fauna.sizes,fox:[32,18], deer: [30, 34], boar: [24, 16], rabbit: [12, 13], crane: [20, 29] };

  // Compile each hand-drawn layer once, batching horizontal spans by ink.
  function sprite(palette, rows) {
    const layers = new Map();
    rows.forEach((row, y) => {
      for (let i = 0, end; i < row.length; i = end) {
        end = i + 1;
        while (row[end] === row[i]) end++;
        if (row[i] === '.') continue;
        const color = palette[row[i]];
        if (!layers.has(color)) layers.set(color, []);
        layers.get(color).push(i, y, end - i);
      }
    });
    return (ctx, left, top) => {
      for (const [ink, spans] of layers) {
        ctx.fillStyle = tones?.get(ink)||ink;
        for (let i = 0; i < spans.length; i += 3)
          ctx.fillRect(left + spans[i], top + spans[i + 1], spans[i + 2], 1);
      }
    };
  }

  function line(ctx, color, x1, y1, x2, y2, w = 1) {
    ctx.fillStyle = tones?.get(color)||color;
    const n = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= n; i++) {
      ctx.fillRect(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), w, 1);
    }
  }

  const d = {
    k: '#281f23', a: '#52302b', b: '#784133', c: '#9e5032', r: '#bb6539',
    o: '#d98949', t: '#e9a961', m: '#d3a276', s: '#f8d496', w: '#fff1c9',
    u: '#8e6549', h: '#563e31'
  };
  const stag = sprite(d, [
    '...bottttooorrcccrr',
    '..rotttooooorrrrrrro',
    '.rotsoosooosorrsorrr',
    'motosoorosoorrrroorr',
    'ssooorrrrrcrrrcrrrcc',
    'msrorrscrrrrscrrsccb',
    'bcrrcrrcccccccccccbb',
    'bcrcccccbccbcbbcccb.',
    '.bcbbbbmssmssmbcbb..',
    '..bbbaabhhhhhbaab...',
    '...ab..........a....'
  ]);
  const rack = sprite(d, [
    '.....s........',
    '.s...m.....s..',
    '.m...m..s..m..',
    '.mu..h..m..ms.',
    '..ms.m..u..m..',
    's..msu..u.sm..',
    'u...smu.usm...',
    '.mm..sm.uh....',
    '..hmmmmsu.....',
    '.....humm.....',
    '.......hu.....'
  ]);
  const stagHead = sprite(d, [
    '...to.......o',
    '...rmt...ootc',
    '....bmoottob.',
    '.....botooo..',
    '.....rotckrr.',
    '....rotrcbrtk',
    '...rotrccsswk',
    '..cotrcbswm..',
    '.cotrrbms....',
    'rotorccws....',
    'rorrrcsw.....',
    'rrrccbw......',
    'rcccbm.......',
    'cccbb........',
    'bbaa.........'
  ]);
  const grazingStag = sprite(d, [
    'orrbo.....s.....',
    'orroooo...m...s.',
    'rrccrott..u..sm.',
    'rcbbcrrot.msmm..',
    'ccbmcctootms...s',
    'cb.smbrtoomu..sm',
    'b..wsmrrrmsmmmu.',
    '....wsrcrot..mu.',
    '.....wmcrooto.sm',
    '......mckrt.....',
    '......bbrcc.....',
    '.......msro.....',
    '.......mwrr.....',
    '........skk.....'
  ]);
  const grazingDoe = sprite(d, [
    'orrbo........','orroooo......','rrccrott.....','rcbbcrrot....','ccbmcctoot...',
    'cb.smbrtoo...','b..wsmrrro...','....wsrcrot..','.....wmcrooto','......mckrt..',
    '......bbrcc..','.......msro..','.......mwrr..','........skk..'
  ]);
  const tail = sprite(d, [
    'ob..',
    'otb.',
    '.swc',
    '..wm'
  ]);

  // Hoof displacement and lift over one stride. Far legs trail the near pair.
  const step = [[-2, 0], [-2, 1], [-1, 2], [1, 2], [2, 1], [2, 0], [1, 0], [0, 0], [-1, 0]];

  function hoof(ctx, p, x, y, phase, back, far, run, short) {
    const [pace, up] = phase < 0 ? [0, 0] : step[phase % step.length];
    const footX = x + pace * (run && !short ? 2 : 1) + (back ? -1 : 0);
    const footY = -1 - up * (run && !short ? 2 : 1);
    const jointX = Math.round((x + footX) / 2) + (back ? -1 : 1);
    const jointY = Math.round((y + footY) / 2);
    line(ctx, far ? p.a : p.b, x - 1, y, jointX - 1, jointY, 2);
    if (!far) line(ctx, p.c, x, y, jointX, jointY - 1);
    line(ctx, far ? p.k : p.a, jointX, jointY, footX, footY);
    ctx.fillStyle = p.k;
    ctx.fillRect(footX, footY, 2, 1);
  }

  // The buck flags its tail and arrests one step before holding very still.
  const flag = sprite(d, [
    'ow...',
    'osw..',
    '.oww.',
    '.rsw.',
    '..rsw',
    '...ro'
  ]);
  const listeningStag = sprite(d, [
    '....ootto..',
    '...rottocr.',
    '...otckrrro',
    '..rtrcbrrwk',
    '..orccsswwk',
    '.orcbswm...',
    '.rrbms.....',
    'ccbsw......'
  ]);
  const turningStag = sprite(d, [
    '...to.....o',
    '...rmt.ottc',
    '....bottoo.',
    '..rrootorr.',
    '.otrrckrro.',
    'otrccbbcroo',
    'rrccsmmswok',
    'ccbm...wwkk'
  ]);
  const tiltedRack = sprite(d, [
    '........s....',
    '....s...m...s',
    '....m..m...sm',
    '.s..mum...sm.',
    '.m..um...mm.s',
    '..msm..umm.su',
    '...mu.um..sm.',
    '...musummmm..',
    '...mumhhh....',
    '..hmu........'
  ]);
  const neck = [d.o, d.r, d.r, d.c, d.b, d.s];
  function listenDeer(ctx, age, grazing, y, bare) {
    const lift = ease(age, 0, grazing ? .34 : .22);
    const sweep = age > .81 && age < 1.24 ? 1 : 0;
    const x = mix(grazing ? 6 : 4, 3, lift) + sweep;
    const h = mix(grazing ? -10 : -25, -28, lift) + y;
    if (grazing && age < .062) {
      (bare?grazingDoe:grazingStag)(ctx, 3, -15);
      return;
    }
    // A row of warm and pale fur connects the turning jaw to the shoulder.
    for (let i = 0; i < neck.length; i++) {
      line(ctx, neck[i], 1 + i, -18 + y + i, x + Math.round(i * .83), h + 3 + Math.round(i * .5), i === 5 ? 1 : 2);
    }
    if (grazing && lift < .62) {
      if(!bare)tiltedRack(ctx, x + 2, h - 7);
      turningStag(ctx, x, h);
    } else {
      const flick = age < .14 || (age > .39 && age < .54) || (age > 1.54 && age < 1.67);
      if(!bare)rack(ctx, x - 4, h - 8);
      line(ctx, d.b, x + 3, h + 2, x - (flick ? 3 : 1), h + (flick ? 1 : -2), 2);
      line(ctx, d.o, x + 3, h + 1, x - (flick ? 3 : 1), h + (flick ? 0 : -3), 2);
      line(ctx, d.t, x + 3, h, x - (flick ? 3 : 1), h - (flick ? 1 : 4));
      line(ctx, d.m, x + 6, h, x + 9, h - 3, 2);
      line(ctx, d.o, x + 6, h + 1, x + 9, h - 2, 2);
      listeningStag(ctx, x, h);
    }
  }

  function deer(ctx, state, t, age, grazing, bare) {
    const run = state === 'run', moving = run || state === 'walk', alert = state === 'alert';
    const f = Math.floor(t * (run ? 26 : 13));
    const y = moving ? ((f % 9 === 2 || f % 9 === 6) ? -1 : 0) : alert && age > .1 && age < .3 ? -1 : 0;
    const nod = !moving && Math.sin(t * 2.6) > 0.72 ? 1 : 0;
    hoof(ctx, d, -7, -11 + y, moving ? f + 4 : -1, true, true, run);
    hoof(ctx, d, 2, -11 + y, moving ? f + 1 : -1, false, true, run);
    if (alert && age > .08) flag(ctx, -16, y - (age < .58 ? 23 : 22));
    else tail(ctx, -15, y - (Math.sin(t * 4) > 0.78 || run ? 21 : 20));
    stag(ctx, -12, -19 + y);
    if (alert) {
      listenDeer(ctx, age, grazing, y, bare);
    } else if (state === 'graze') {
      (bare?grazingDoe:grazingStag)(ctx, 3, -15 + nod);
    } else {
      if(!bare)rack(ctx, 0, -34 + y + nod);
      stagHead(ctx, 2, -27 + y + nod);
    }
    hoof(ctx, d, -10, -12 + y, moving ? f : -1, true, false, run);
    const arrest = alert && age > .08 && age < .58 ? Math.floor((age - .08) * 12) + 1 : -1;
    hoof(ctx, d, 5, -12 + y, moving ? f + 5 : arrest, false, false, run);
  }

  const b = {
    k: '#241e25', a: '#39282b', b: '#513436', c: '#784b3f', r: '#945b45',
    t: '#b47d58', m: '#c58971', h: '#65413d', w: '#fae3b6', s: '#e7a45e'
  };
  const boarBack = sprite(b, [
    '.........r..r....',
    '.....rtrttrrttrr.',
    '...rtttrrrrcrrrtc',
    '..rtrrrcccchcrrrc',
    '.rrccrhhchbbhcrcc',
    'crccchhhhbbbbchcb',
    'cchhchbhbbabbchhb',
    'hhbhbbhbbababbbba',
    'bbbbhbbbaaaabbaaa',
    '.bbbbaaaaaaaabaa.',
    '..abaaakkkaaaba..',
    '...aa.......aa...'
  ]);
  const boarFace = sprite(b, [
    '....h..c...',
    '.rrcaccb...',
    '.ctbrrtc...',
    'crcbhcrrc..',
    'chabbcrrc..',
    'hbbbbkscrc.',
    'hbbbakbcctm',
    'bbabbbbwcmk',
    'baabbbwwcmk',
    '.aaahmmhhb.',
    '...aaakk...'
  ]);

  const sniff = sprite(b, [
    '...crrrc....',
    '.rrbhcrtc...',
    '.ctbhcrrc...',
    'crcbhcrrccmm',
    'chabbkscccmk',
    'hbbbbabcwcmk',
    'hbbbabbwwmh.',
    'bbaabbwhhb..',
    'baabbbabb...',
    '.aaahaa.....'
  ]);
  function boar(ctx, state, t, age, grazing) {
    const run = state === 'run', moving = run || state === 'walk', alert = state === 'alert';
    const f = Math.floor(t * (run ? 28 : 16));
    const y = (moving && (f % 9 === 2 || f % 9 === 6)) || (alert && age > .08 && age < .24) ? -1 : 0;
    const snuffle = Math.sin(t * 4.2) > 0.65 ? 1 : 0;
    const nod = state === 'graze' ? 2 + snuffle : moving ? 0 : snuffle;
    hoof(ctx, b, -4, -6 + y, moving ? f + 5 : -1, true, true, run, true);
    hoof(ctx, b, 3, -6 + y, moving ? f : -1, false, true, run, true);
    line(ctx, b.b, -9, -10 + y, -11, -12 + y);
    line(ctx, b.a, -12, -12 + y, -12, -10 + y - snuffle);
    boarBack(ctx, -10, -16 + y);
    if (alert) {
      const lift = ease(age, 0, .25);
      const testAir = (age > .36 && age < .52) || (age > 1.13 && age < 1.33);
      const h = mix(grazing ? -12 : -14, -15, lift) + y - (testAir ? 1 : 0);
      if (lift < .44) boarFace(ctx, 1, h);
      else {
        // Ears hinge separately from the snout. Guard hairs rise on the nape.
        const back = age > .28 && age < .42 || age > 1 && age < 1.12;
        for (let i = -4; i < 2; i += 2)
          line(ctx, b.r, i, -15 + y, i - 1, -16 + y - (i === 0 ? 1 : 0));
        line(ctx, b.b, 4, h + 2, back ? 0 : 2, h - (back ? 0 : 3), 3);
        line(ctx, b.t, 4, h + 1, back ? 0 : 2, h - (back ? 1 : 3));
        line(ctx, b.r, 5, h + 1, back ? 1 : 3, h - (back ? 0 : 2));
        line(ctx, b.h, 7, h + 1, 8, h - 2, 2);
        sniff(ctx, 1, h);
      }
    } else boarFace(ctx, 1, -14 + y + nod);
    hoof(ctx, b, -8, -7 + y, moving ? f : -1, true, false, run, true);
    hoof(ctx, b, 6, -6 + y, moving ? f + 4 : -1, false, false, run, true);
  }

  const r = {
    k: '#2c2225', a: '#69504b', b: '#89716b', c: '#af9690', m: '#cf9085',
    g: '#dfc5a8', w: '#f6e6c7', s: '#fff7db', t: '#f2b49f'
  };
  const rabbitBody = sprite(r, [
    '...wwww...',
    '..wswwgwg.',
    '.wsswggwwg',
    'swgwgggwwc',
    'ssggwgcgc.',
    'wgccggcb..',
    '.bbbgcagc.'
  ]);
  const ears = sprite(r, [
    'g..w.',
    'wg.wg',
    'gtgwm',
    '.gmwm',
    '..ggc'
  ]);
  const rabbitHead = sprite(r, [
    '.wwwg.',
    'wswwwg',
    'gggkwg',
    'ggwwst',
    '.cgww.'
  ]);
  const lowEars = sprite(r, [
    'wgg....',
    '.gmtwg.',
    '...gcwg',
    '...gggc'
  ]);

  const uprightRabbit = sprite(r, [
    '.....gwg..',
    '....gwssg.',
    '...wgwssg.',
    '..wsgwwgc.',
    '.wsswggwg.',
    '.wgwggcc..',
    'ssggwgcg..',
    'wgccggcb..',
    '.bbbgcagc.'
  ]);
  function listenRabbit(ctx, age, grazing) {
    const rise = ease(age, 0, .23);
    const x = rise > .56 ? -1 : 0;
    const y = mix(grazing ? -6 : -9, -11, rise) - (age > .16 && age < .29 ? 1 : 0);
    if (rise < .44) rabbitBody(ctx, -6, -7);
    else uprightRabbit(ctx, -6, -9);
    if (rise < .18 && grazing) lowEars(ctx, -4, y - 2);
    else {
      const left = age < .27 || (age > .59 && age < .74) || (age > 1.6 && age < 1.75);
      const right = (age > .35 && age < .51) || (age > 1 && age < 1.18);
      const h = mix(3, 5, rise);
      // Two pale ears turn toward the sound in succession.
      line(ctx, r.g, x + 1, y + 1, x - (left ? 2 : 0), y - h, 2);
      line(ctx, r.m, x + 2, y, x + (left ? -1 : 1), y - h + 1);
      line(ctx, r.w, x + 3, y, x + (right ? 5 : 3), y - h, 2);
      line(ctx, r.t, x + 4, y, x + (right ? 6 : 4), y - h + 1);
    }
    rabbitHead(ctx, x, y);
  }
  function rabbit(ctx, state, t, age, grazing) {
    if (state === 'alert') return listenRabbit(ctx, age, grazing);
    const moving = state === 'run' || state === 'walk';
    const f = Math.floor(t * (state === 'run' ? 24 : 13)) % 8;
    const y = moving ? [0, -1, -2, -3, -3, -2, -1, 0][f] : 0;
    const nod = moving ? 0 : state === 'graze' ? 3 : Math.sin(t * 4.6) > 0.6 ? 1 : 0;
    const lean = state === 'graze' || (moving && y < -1);
    if (moving) {
      line(ctx, r.b, -3, -2 + y, f < 4 ? -7 : -2, -1 + y);
      line(ctx, r.g, 2, -2 + y, f < 4 ? 1 : 5, -1 + y);
    }
    rabbitBody(ctx, -6, -7 + y);
    if (lean || Math.sin(t * 2) > 0.94) lowEars(ctx, -4, -11 + y + nod);
    else ears(ctx, -2, -13 + y + nod);
    rabbitHead(ctx, 0, -9 + y + nod);
  }

  const c = {
    k: '#191b20', a: '#2c272c', b: '#464045', p: '#60535f', d: '#706374',
    g: '#8e8588', s: '#a9a5a4', w: '#d1cdc0', h: '#ede8d0', m: '#a59c78',
    r: '#a32e3b', t: '#d5534b', y: '#f2bb69'
  };
  const craneBody = sprite(c, [
    '.........swwws.',
    '.......swwwwssg',
    '.....gswwsssggg',
    '....gsssgssggdd',
    '...abbgggggdpb.',
    '..akaaabbdbba..',
    '.kkakkakkbb....',
    'akkkaak........',
    'ka.k...........'
  ]);
  const craneHead = sprite(c, [
    '.rt....',
    'wrrb...',
    'wakabbk',
    'dka....',
    'da.....'
  ]);

  const wingUp = sprite(c, [
    'kk.ka....',
    'akkkaa...',
    '.aabbak..',
    '.bgbbaa..',
    '..ggggbb.',
    '...ssggg.',
    '....sssgg',
    '....swwsg',
    '.....wwss',
    '.....swws'
  ]);
  const wingDown = sprite(c, [
    '.....wwws',
    '....swwss',
    '...wwwssg',
    '..swwssgg',
    '.sssgggg.',
    '.ggggdbb.',
    '.bbabaka.',
    'akakkak..',
    'kka.ka...',
    'ka..k....'
  ]);
  const craneFlight = sprite(c, [
    '.....wwwwwss.....',
    '..aaswwwwwwsssssg',
    'akbbgssggsdddbbba',
    'akaaabbbdb.......'
  ]);

  function crane(ctx, state, t, age, grazing) {
    if (state === 'fly') {
      const f = Math.floor(t * 9) % 6;
      const y = -14 + [1, 0, -1, -2, -1, 0][f];
      line(ctx, c.k, -4, y + 2, -16, y + 4);
      line(ctx, c.b, -5, y + 2, -14, y + 5);
      if (f <= 1) wingUp(ctx, -11, y - 8);
      if (f === 3 || f === 4) wingDown(ctx, -11, y + 1);
      craneFlight(ctx, -8, y);
      line(ctx, c.d, 8, y + 1, 11, y);
      line(ctx, c.a, 8, y + 2, 11, y + 1);
      craneHead(ctx, 10, y - 3);
      if (f <= 1) wingUp(ctx, -8, y - 9);
      if (f === 3 || f === 4) wingDown(ctx, -8, y + 1);
      return;
    }
    const moving = state === 'run' || state === 'walk', alert = state === 'alert';
    const f = Math.floor(t * (state === 'run' ? 22 : 11)) % 9;
    const y = (moving && f % 4 === 2) || (alert && age > .24 && age < .59) ? -1 : 0;
    const nod = Math.sin(t * 2.6) > 0.8 ? 1 : 0;
    for (let i = 0; i < 2; i++) {
      const [x, up] = moving ? step[(f + 4 * i) % 9] : i ? [1, 0] : [-1, 0];
      const ink = i ? c.k : c.b;
      line(ctx, ink, i, -12 + y, x, -6 - up);
      line(ctx, ink, x, -6 - up, x + i, -1 - up);
      line(ctx, ink, x + i, -1 - up, x + i + 1, -1 - up);
    }
    if (alert) {
      // The bend in the long neck unfolds after the head has started rising.
      const rise = ease(age, 0, grazing ? .43 : .29);
      const bend = ease(age, .09, grazing ? .47 : .33);
      const bx = mix(grazing ? 8 : 4, 2, bend);
      const by = mix(grazing ? -12 : -21, -23, rise) + y;
      const reach = grazing ? Math.round(4 * Math.sin(Math.PI * rise)) : 0;
      const hx = mix(grazing ? 7 : 3, 3, bend) + reach + (age > .79 && age < 1.38 ? 1 : 0);
      const hy = mix(grazing ? -7 : -29, -32, rise) + y;
      for (let i = 0; i < 2; i++) {
        const ink = i ? c.a : c.d;
        line(ctx, ink, 3 + i, -16 + y, bx + i, by, 2 - i);
        line(ctx, ink, bx + i, by, hx + i, hy + 4, 2 - i);
      }
      craneHead(ctx, hx, hy);
    } else if (state === 'graze') {
      line(ctx, c.p, 3, -15, 8, -12, 2);
      line(ctx, c.p, 8, -12, 8, -6 + nod, 2);
      line(ctx, c.k, 9, -12, 9, -6 + nod);
      craneHead(ctx, 7, -7 + nod);
    } else {
      const lean = moving ? 1 : 0;
      line(ctx, c.d, 3, -16 + y, 3 + lean, -25 + y + nod, 2);
      line(ctx, c.a, 4, -16 + y, 4 + lean, -25 + y + nod);
      craneHead(ctx, 3 + lean, -29 + y + nod);
    }
    craneBody(ctx, -10, -18 + y);
  }

  // Fallen poses use the same palette and body layers as the walking animals.
  // The knees, neck and ears settle at different times, then stay completely still.
  const lowStagHead = sprite(d, [
    '...otb.....o.',
    '...btoottrrc.',
    '....rtoooo...',
    '..cortooor...',
    '.cortckkrot..',
    'crrrccbbcrtok',
    'crccbbmmsswwk',
    'bbbbaahmmww..',
    '.aaa.........'
  ]);
  const lowBoarHead = sprite(b, [
    '..hh...c.....',
    '.ctccrrc.....',
    'crccbbrrc....',
    'cchhccrrrc...',
    'hhbakkbccc...',
    'bbbbabbbccrm.',
    'abbbbbbwwwcmk',
    'aabbbbbwwmmmk',
    '..aaaahhbbba.'
  ]);
  const lowRabbitHead = sprite(r, [
    '..wwww..',
    '.wswwwg.',
    'wwgkkwst',
    'ggggwwg.',
    '.ccggc..'
  ]);
  const flatEars = sprite(r, [
    'ggwwwwgg..',
    '.cggggwww.',
    '...ggmmmtg',
    '.....ccggg'
  ]);
  const lowCraneHead = sprite(c, [
    '.wrtb.....',
    'dsrrab....',
    'paakkabbbk',
    '.aaa......'
  ]);
  const foldedWing = sprite(c, [
    '..........hhwws.',
    '.......wwwwwwwws',
    '.....wwwwwsssssg',
    '...wsswsssssgggd',
    '..sggsggggggdpsg',
    '..baabbbdbbdgwws',
    '.kakkakkbbpgssg.',
    'kkkaakabbpgggd..',
    '......aabbbba...'
  ]);
  const mix = (a, b, t) => Math.round(a + (b - a) * t);
  function ease(t, start, end) {
    const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
    return u * u * (3 - 2 * u);
  }
  function foldedLeg(ctx, p, x, hip, bend, short, far, back) {
    const reach = short ? 5 : 9, dir = back ? -1 : 1;
    const kneeX = x + dir * mix(1, reach * 0.55, Math.sqrt(bend));
    const kneeY = mix(short ? -4 : -6, far ? -3 : -2, bend);
    const footX = x + dir * mix(0, reach, bend);
    const footY = far ? -2 : -1;
    line(ctx, far ? p.a : p.b, x - 1, hip, kneeX - 1, kneeY, 2);
    if (!far) line(ctx, p.c, x, hip, kneeX, kneeY - 1);
    line(ctx, far ? p.k : p.a, kneeX, kneeY, footX, footY);
    line(ctx, p.k, footX, footY, footX + dir, footY);
  }
  function fallenDeer(ctx, t, state, bare) {
    const back = ease(t, .23, .65), front = ease(t, .05, .51);
    const drop = mix(0, 8, (back + front) / 2) - (t > .66 && t < .74 ? 1 : 0);
    const turn = ease(t, .16, .8);
    foldedLeg(ctx, d, -6, -11 + drop, back, false, true, true);
    foldedLeg(ctx, d, 2, -11 + drop, front, false, true, false);
    tail(ctx, -15, -20 + drop + mix(0, 3, back));
    if (back > .85) {
      line(ctx, d.h, -8, -2, 3, -2);
      line(ctx, d.a, -7, -1, 1, -1);
    }
    stag(ctx, -12, -19 + drop);
    if (state === 'graze' && t < .27) {
      (bare?grazingDoe:grazingStag)(ctx, 3, -15 + Math.min(drop, 1));
    } else {
      const grazing = state === 'graze';
      const headX = grazing ? 7 : mix(2, 8, turn);
      const headY = grazing ? -9 : mix(-27, -9, turn) - (t > .8 && t < .87 ? 1 : 0);
      const sx = 4, sy = -15 + drop, ex = headX + 4, ey = headY + 5;
      for (let i = 0; i < 6; i++) {
        line(ctx, [d.o, d.r, d.r, d.c, d.b, d.m][i], sx - 2 + i, sy + i - 2, ex - 2 + i, ey + i - 2, 2);
      }
      if(!bare)rack(ctx, headX - 2 + mix(0, 2, turn), headY - 7);
      if (turn < .25 && !grazing) stagHead(ctx, headX, headY);
      else lowStagHead(ctx, headX, headY);
    }
    foldedLeg(ctx, d, -9, -12 + drop, back, false, false, true);
    foldedLeg(ctx, d, 5, -12 + drop, front, false, false, false);
  }
  function fallenBoar(ctx, t, state) {
    const back = ease(t, .15, .55), front = ease(t, .03, .4);
    const drop = mix(0, 4, (front + back) / 2) - (t > .54 && t < .65 ? 1 : 0);
    const turn = ease(t, .11, .72);
    foldedLeg(ctx, b, -4, -6 + drop, back, true, true, true);
    foldedLeg(ctx, b, 3, -6 + drop, front, true, true, false);
    const tailY = -12 + drop + mix(0, 6, back);
    line(ctx, b.b, -9, -10 + drop, -12, tailY);
    line(ctx, b.a, -12, tailY, -13, tailY + 1);
    boarBack(ctx, -10, -16 + drop);
    if (turn < .19) boarFace(ctx, 1, (state === 'graze' ? -12 : -14) + drop);
    else lowBoarHead(ctx, mix(1, 3, turn), mix(state === 'graze' ? -11 : -12, -9, turn));
    foldedLeg(ctx, b, -8, -7 + drop, back, true, false, true);
    foldedLeg(ctx, b, 6, -7 + drop, front, true, false, false);
  }
  function fallenRabbit(ctx, t, state) {
    const fall = ease(t, .04, .51), fold = ease(t, .12, .75);
    const hop = t > .04 && t < .27 ? -1 : 0;
    const headY = mix(state === 'graze' ? -6 : -9, -5, fall) + hop;
    const headX = mix(0, 1, fall);
    rabbitBody(ctx, -6, -7 + hop);
    line(ctx, r.c, -4, -2 + hop, mix(-4, -9, fall), -1 + hop, 2);
    line(ctx, r.g, -4, -3 + hop, mix(-4, -8, fall), -2 + hop, 2);
    line(ctx, r.b, 0, -1 + hop, mix(1, 5, fall), -1 + hop);
    if (fold > .56) flatEars(ctx, -6, headY - 2);
    else if (fold > .1 || state === 'graze') lowEars(ctx, -4, headY - 2);
    else ears(ctx, -2, headY - 4);
    if (t < .17) rabbitHead(ctx, headX, headY);
    else lowRabbitHead(ctx, headX, headY);
  }
  function fallenCrane(ctx, t, state) {
    const flying = state === 'fly', grazing = state === 'graze';
    const leg = ease(t, .03, .59), fold = ease(t, .19, .86);
    const drop = mix(0, 9, leg);
    const bodyY = flying ? mix(-16, -9, leg) : -18 + drop;
    for (let i = 0; i < 2; i++) {
      const kneeX = mix(flying ? -9 : i, -5 + i, leg);
      const kneeY = mix(flying ? -11 : -6, -2, leg);
      const tipX = mix(flying ? -15 : i, -12 + i * 3, leg);
      const tipY = mix(flying ? -10 : -1, -1 - i, leg);
      const ink = i ? c.k : c.b;
      line(ctx, ink, i, bodyY + 6, kneeX, kneeY);
      line(ctx, ink, kneeX, kneeY, tipX, tipY);
      line(ctx, ink, tipX, tipY, tipX - 2, tipY);
    }
    const headX = mix(flying ? 10 : grazing ? 7 : 3, 9, fold);
    const headY = mix(flying ? -16 : grazing ? -7 : -29, -4, fold);
    const bendX = mix(flying ? 8 : grazing ? 8 : 3, 6, fold);
    const bendY = mix(flying ? -13 : grazing ? -12 : -21, -3, (leg + fold) / 2);
    for (let j = 0; j < 2; j++) {
      const ink = j ? c.a : c.d;
      line(ctx, ink, 3 + j, bodyY + 3, bendX + j, bendY + j, 2);
      line(ctx, ink, bendX + j, bendY + j, headX + j, headY + 2 + j, 2);
    }
    if (fold > .57) lowCraneHead(ctx, headX, headY);
    else craneHead(ctx, headX, headY);
    if (leg < .54) {
      craneBody(ctx, -10, bodyY);
      if (t > .07 || flying) wingUp(ctx, -9, bodyY - 5);
    } else {
      foldedWing(ctx, -10, bodyY);
      if (t < .63) wingDown(ctx, -11, bodyY - 1);
    }
  }
  // Each marked coat is keyed by its palette, including on the fallen pose.
  const furs = {
    star: {deer:['#221c21','#3e292f','#664033','#964730','#b6542c','#e07b36','#ffb14c','#edd99d','#fff2b9','#ffffe0','#a5875e','#67432c']},
    ash: {boar:['#191922','#2a2431','#39323b','#534451','#8f8791','#cbc4b4','#e6e3cb','#524752','#fff3be','#cbc49c']},
    moon: {fox:['#1d1b27','#2e2b38','#474256','#686780','#9598ad','#c6c9c7','#fcf5dc','#e8bb85','#fffede']},
    soot: {rabbit:['#1d1821','#43373e','#423742','#655b59','#b48b7c','#796964','#8a786a','#d6bb99','#dd9988']},
    silk: {crane:['#20161e','#332c31','#5c4d3c','#967051','#bc9555','#d6a757','#e8c883','#fce3a4','#fff3c7','#e29b4f','#9a2323','#db4c24','#fff381']}
  };
  const foxInk={k:'#2a1d25',a:'#4d2c2c',b:'#7b3627',c:'#b84c26',r:'#e76b29',t:'#f49a45',w:'#fff2d0',m:'#e5b477',i:'#fffaeb'};
  const foxCoat=sprite(foxInk,[
    '..............tt.', '..rttttrrrrtttrtr','rrtrrrrrrrrrtrttw','crrrrrccccrrrcwww',
    'ccrrcccccccccwwwm','bcccbccbbbbbmwwma','abcbabmmmwwmwmma.','ab...bbbba...ba..'
  ]);
  const foxHead=sprite(foxInk,[
    'k.....k.....','br...kr.....','crr.brr.....','crtrtrr.....','rrttrrr.....',
    'crrtrkrb....','bccmrrrtc..k','bcmwwmmttckk','mmwwwmwwkk..','wwwmmma.....','mwmma.......'
  ]);
  const brush=sprite(foxInk,[
    '.........rrr.', '......rtrrccr','..wmmtrrrrccc','.wwwwrrrcccb.',
    'iwwmrrccccb..','.wwmbbbba....','..maaa.......'
  ]);
  function fox(ctx,state,t,age,graze,fall=0) {
    const run=state==='run', moving=run||state==='walk',alert=state==='alert';
    const phase=t*(run?16:9),stride=moving?Math.sin(phase):0;
    const sink=ease(fall,.02,.74), low=graze||state==='graze';
    const dip=fall?0:alert?-Math.min(1,age*5)*2:low?4+Math.round(Math.sin(t*4)):0;
    const y=Math.round((run?-2:0)+Math.abs(stride)*(run?2:1)+sink*5);
    function leg(x,offset,back){
      const dx= Math.round((moving?Math.sin(phase+offset)*(run?5:2.5):0)*(1-sink)-sink*(x>0?-4:5));
      const raise= moving&&Math.cos(phase+offset)>0?2:0;
      const knee=Math.round(dx*.52)+(x>0?0:-1);
      line(ctx,back?foxInk.a:foxInk.c,x,-8+y,x+knee,-4+y,2);
      line(ctx,foxInk.a,x+knee,Math.min(-2,-4+y),x+dx,-2-raise,2);
      line(ctx,foxInk.k,x+dx,-1-raise,x+dx+2,-1-raise);
    }
    leg(-6,Math.PI,true);leg(5,0,true);
    const swing=Math.round((run?-2:1)+Math.sin(t*(moving?7:2))*(alert?.4:1.35));
    brush(ctx,-20,-11+Math.round((1-sink)*swing+sink*5));
    foxCoat(ctx,-9,-13+y);
    const headY=Math.round((-17+y+dip)*(1-sink)-9*sink);
    const headX=5+Math.round(sink*3)+(low?1:0);
    if(dip<0)line(ctx,foxInk.r,4,y-11,8,headY+6,3);
    foxHead(ctx,headX,headY);
    if(alert&&age>.25&&age<.51)line(ctx,foxInk.a,headX+5,headY+2,headX+9,headY);
    if(sink>.55)line(ctx,foxInk.a,headX+4,headY+6,headX+6,headY+6);
    leg(-7,0,false);leg(3,Math.PI,false);
    line(ctx,foxInk.w,2,-11+y,4,-9+y,2);
  }
  const palettes={deer:d,boar:b,rabbit:r,crane:c,fox:foxInk};
  const remap={};
  for(const [key,sets] of Object.entries(furs)){
    const [kind]=Object.keys(sets);
    remap[key]=new Map(Object.values(palettes[kind]).map((ink,i)=>[ink,sets[kind][i]]));
  }
  for(const [coat,kind] of Fauna.archive){
    if(!palettes[kind])continue;
    const ramp=Fauna.ramp(kind,coat);
    const inks=Object.values(palettes[kind]);
    remap[coat]=new Map(inks.map((v,i)=>[v,i===0?'#211e26':ramp[Math.min(4,Math.floor((i-1)*5/(kind==='deer'?8:inks.length-1)))]]));
  }
  function marking(ctx,key,y) {
    if(key==='legend0'){
      for(let j=0;j<4;j++)line(ctx,'#ffe6a4',j*3-8,y-16,j*3-7,y-16-j%2);
    }
    if(key==='star'){
      line(ctx,'#fff6c3',-5,y-17,-5,y-13);
      line(ctx,'#fff6c3',-7,y-15,-3,y-15);
      line(ctx,'#fffde3',-9,y-16,-9,y-16);
      line(ctx,'#ffebb3',-2,y-17,-1,y-17);
    }else if(key==='ash'){
      for(const [x,v] of [[-6,14],[-4,15],[-2,16],[0,16],[2,17],[4,16]]){
        line(ctx,'#e3dcca',x,y-v,x+1,y-v,2);
        line(ctx,'#c7b8a1',x,y-v+1,x-1,y-v-2);
      }
    }
  }
  const fallPose = { fox:(ctx,u,initial)=>fox(ctx,'down',0,0,initial==='graze',u), deer: fallenDeer, boar: fallenBoar, rabbit: fallenRabbit, crane: fallenCrane };
  function drawFallen(ctx, kind, x, y, facing, progress, initialState = 'idle', coat, scale=1, bare=false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (facing < 0) ctx.scale(-1, 1);
    tones=remap[coat];
    if(scale!==1)ctx.scale(scale,scale);
    if(coat==='halfear')MoonCat.paint(ctx,initialState,.4,progress);
    else if(fallPose[kind])fallPose[kind](ctx, Math.max(0, Math.min(1, progress)), initialState, bare);
    else ReserveArt.paint(ctx,kind,initialState,.4,coat,progress,bare);
    tones=null;
    if(coat)marking(ctx,coat,Math.round(ease(progress, .12,.62)*(kind==='deer'?8:4)));
    ctx.restore();
  }
  const drawAnimal = { deer, boar, rabbit, crane, fox };
  function draw(ctx, kind, x, y, facing, state, t, phase = 0, warnAge = .5, warnFrom = 'idle', coat, scale=1, bare=false) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (facing < 0) ctx.scale(-1, 1);
    tones=remap[coat];
    if(scale!==1)ctx.scale(scale,scale);
    if(coat==='halfear')MoonCat.paint(ctx,state,t+phase);
    else if(kind==='deer')deer(ctx,state,t+phase,warnAge,warnFrom==='graze',bare);
    else if(drawAnimal[kind])drawAnimal[kind](ctx, state, t + phase, warnAge, warnFrom === 'graze');
    else ReserveArt.paint(ctx,kind,state,t+phase,coat,0,bare);
    tones=null;
    if(coat)marking(ctx,coat,0);
    ctx.restore();
  }
  const bare=a=>!!a.young||a.sex==='암컷'&&['deer','moose','mouflon'].includes(a.kind);
  window.Wildlife = { draw, drawFallen, sizes, bare };
})();
