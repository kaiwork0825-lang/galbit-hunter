// All sounds are synthesized locally. The game calls unlock from a user gesture.
(() => {
  'use strict';

  let ctx, volume, noise, suspendTimer, marshTimer, engine, engineClip;
  let motor, throttle, showers, gale, damp=0;
  let birds, evening, hearth, night = 0, nearFire = 0;
  let outdoors, air, forest, spray, current, lake, pulse;
  let terrainAt = 0, menu = false, habitat = 'marsh', water = 0, bankPan = 0;
  let muted = false, active = null, failed = false;
  const state = () => muted ? 'muted' : failed ? 'failed' : !ctx ? 'idle'
    : ctx.state === 'running' && active ? 'playing' : 'blocked';
  const random = (a, b) => a + Math.random() * (b - a);

  function channel(pan, bus = volume) {
    if (!pan || !ctx.createStereoPanner) return bus;
    const node = ctx.createStereoPanner();
    node.pan.value = Math.max(-1, Math.min(1, pan));
    node.connect(bus);
    return node;
  }

  function envelope(out, at, duration, peak, attack) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    gain.connect(out);
    return gain;
  }

  function tone(out, at, duration, from, to, peak, type = 'sine', attack = 0.004) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + duration * 0.55);
    osc.connect(envelope(out, at, duration, peak, attack));
    osc.start(at);
    osc.stop(at + duration);
  }

  function rustle(out, at, duration, from, to, peak, attack = 0.008) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration * 0.65);
    filter.Q.value = 0.85;
    source.connect(filter);
    filter.connect(envelope(out, at, duration, peak, attack));
    source.start(at, random(0, noise.duration - duration), duration);
  }

  function chime(out, at, freq, peak, duration = 0.58) {
    tone(out, at, duration, freq * 1.005, freq, peak, 'triangle', 0.006);
    tone(out, at, duration * 0.45, freq * 2, freq * 2, peak * 0.25);
    tone(out, at + 0.145, duration, freq, freq, peak * 0.14);
  }

  // Slow independent gain changes across the stereo field keep the reeds moving.
  function breeze(pan, hz, level, speed, bus = outdoors, swing = 0.54) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gust = ctx.createOscillator();
    const depth = ctx.createGain();
    const gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = 0.8;
    gain.gain.value = level;
    gust.frequency.value = speed;
    depth.gain.value = level * swing;
    gust.connect(depth);
    depth.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(channel(pan, bus));
    gust.start();
    source.start(0, random(0, noise.duration));
  }

  // One continuous double beat. The quiet tail returns to zero between beats.
  function heartbeat() {
    const rate = 12000;
    const sample = ctx.createBuffer(1, Math.round(rate * 1.09), rate);
    const data = sample.getChannelData(0);
    for (const [start, length, pitch, level] of [[0, .19, 86, .082], [.245, .14, 96, .049]]) {
      for (let i = 0; i < length * rate; i++) {
        const t = i / rate, u = t / length;
        const phase = 2 * Math.PI * pitch * t * (1 - .3 * u);
        const env = Math.min(1, t / .016) * (1 - u) ** 3;
        data[Math.round(start * rate) + i] = level * env * (Math.sin(phase) + .2 * Math.sin(2 * phase));
      }
    }
    pulse = ctx.createGain();
    pulse.gain.value = 0;
    pulse.connect(volume);
    const beat = ctx.createBufferSource();
    beat.buffer = sample;
    beat.loop = true;
    beat.connect(pulse);
    beat.start();
  }

  // Keep one bank of filtered noise sources alive, independent of the
  // lifetime of visible chunks. Each water layer pans as a stereo pair.
  function rainBed(bus,pan){
    const hz=24000,seconds=pan>0?5.53:6.21;
    const clip=ctx.createBuffer(1,Math.floor(hz*seconds),hz),v=clip.getChannelData(0);
    // Many small transients with different decays; the two banks loop independently.
    for(let i=0;i<960;i++){
      const at=Math.floor(random(0,v.length-1024)),dur=random(.009,.041);
      const height=random(.012,.057),pitch=random(680,4700);
      for(let j=0;j<dur*hz;j++){
        const k=j/(dur*hz),env=height*(1-k)**4;
        v[at+j]+=env*(.73*random(-1,1)+.27*Math.sin(6.283*pitch*j/hz*(1-.18*k)));
      }
    }
    const loop=ctx.createBufferSource();
    loop.buffer=clip;loop.loop=true;loop.connect(channel(pan,bus));loop.start();
  }

  function landscape() {
    outdoors = ctx.createGain();
    air = ctx.createBiquadFilter();
    air.type = 'lowpass';
    air.frequency.value = Math.min(15500, ctx.sampleRate * .48);
    air.Q.value = -3;
    outdoors.connect(air);
    air.connect(volume);
    function layer(directional) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      const pan = directional && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      bus.connect(pan || outdoors);
      if (pan) pan.connect(outdoors);
      return {bus, pan};
    }
    forest = layer(false);
    spray = layer(true);
    current = layer(true);
    lake = layer(true);
    breeze(-.62, 890, .032, .084, forest.bus, .83);
    breeze(.73, 2650, .015, .142, forest.bus, .81);
    breeze(-.39, 195, .134, .061, spray.bus, .13);
    breeze(.37, 790, .081, .094, spray.bus, .18);
    breeze(-.04, 2410, .034, .17, spray.bus, .19);
    breeze(-.36, 520, .053, .42, current.bus, .38);
    breeze(.31, 1650, .029, .71, current.bus, .47);
    breeze(-.48, 430, .054, .205, lake.bus, .94);
    breeze(.52, 1190, .018, .217, lake.bus, .93);
    showers=layer(false);gale=layer(false);
    rainBed(showers.bus,-.77);rainBed(showers.bus,.77);
    breeze(-.61,1840,.086,.113,showers.bus,.16);
    breeze(.43,4900,.051,.191,showers.bus,.23);
    breeze(.21,725,.062,.263,showers.bus,.26);
    breeze(-.65,213,.19,.212,gale.bus,.63);
    breeze(.6,450,.084,.153,gale.bus,.35);
    breeze(.27,1187,.044,.642,gale.bus,.49);
    rollingEngine();
    heartbeat();
  }

  const previous = new WeakMap();
  function ease(param, target, seconds) {
    if (previous.get(param) === target) return;
    previous.set(param, target);
    param.setTargetAtTime(target, ctx.currentTime, seconds);
  }
  const unit = n => Math.max(0, Math.min(1, n));
  function fade(layer, level, pan) {
    ease(layer.bus.gain, Math.round(level * 100) / 100, .31);
    if (layer.pan && level > 0) ease(layer.pan.pan, Math.round(pan * 100) / 100, .21);
  }

  // Small local sounds fade into the same outdoor bus as the forest.
  // The audio clock caps scheduling even if the player stands still.
  let memory=-1,memoryAt=0;
  function landmark(s){
    if(!window.Discoveries||s.tutorial||s.arriving||s.threat||s.meals?.cook)return;
    const h=s.hero,p=Discoveries.list[Districts.index(h.x,h.y)];
    if(!p||!Districts.open(s,p.id))return;
    const dx=p.x-h.x,d=Math.hypot(dx,p.y-h.y),t=ctx.currentTime;
    const reach=[123,118,126,165,129,211,85,148][p.id];
    if(d>reach||p.id===6&&s.sun.night>.52)return;
    if(memory!==p.id){memory=p.id;memoryAt=t+.17}
    if(t<memoryAt)return;
    memoryAt=t+[6.1,3.8,5.7,1.82,4.5,8.7,2.3,5.5][p.id]*random(.91,1.2);
    const out=channel(.75*dx/Math.hypot(d,31),outdoors),v=unit((reach-d)/(reach*.75));
    switch(p.id){
      case 0: // A short squeak from the brass pivot above the reeds.
        rustle(out,t,.73,1640,670,.049*v,.12);
        tone(out,t,.48,705,936,.011*v,'triangle',.096);
        tone(out,t+.23,.52,936,724,.012*v,'sine',.08);
        break;
      case 1:
        rustle(out,t,.97,815,278,.105*v,.09);
        tone(out,t+.13,.53,209,118,.043*v,'triangle',.07);
        rustle(out,t+.43,1.04,2140,482,.068*v,.18);
        break;
      case 2:
        [0,.164,.255].forEach((off,i)=>{
          tone(out,t+off,.22,487-74*i,164,.043*v,'triangle');
          rustle(out,t+off,.24,2264,415,.052*v);
        });
        break;
      case 3:
        for(let i=0;i<3;i++){
          const a=t+i*.55;
          tone(out,a,.27,123,74,.052*v,'triangle',.017);
          rustle(out,a+.04,.81,1530,408,.119*v,.091);
        }
        break;
      case 4:
        for(let i=0;i<3;i++){
          const f=random(495,796);
          tone(out,t+i*.183,.214,f,f*1.75,.019*v);
        }
        rustle(out,t+.16,1.1,1403,492,.058*v,.18);
        break;
      case 5:
        for(const [f,harmonic] of [[441,1],[445,.41],[1063,.33],[1716,.21],[2429,.125]]){
          tone(out,t,4.25,f,f*.999,.047*harmonic*v,'sine',.009);
          tone(out,t+.28,3.58,f,f*.996,.014*harmonic*v,'sine',.086);
        }
        break;
      case 6:
        for(let i=0;i<3;i++){
          const f=random(167,203);
          tone(out,t+i*.25,1.37,f,f*1.29,.009*v,'sawtooth',.41);
        }
        break;
      case 7:
        rustle(out,t,1.52,1443,646,.062*v,.26);
        for(const [i,f] of [533,437,361].entries())tone(out,t+.28+.15*i,.34,f,f*.81,.027*v,'triangle');
        break;
    }
  }

  function setEnvironment(s) {
    if (!ctx || !active || !s.hero) return;
    menu = s.tale?.modal || s.paused || s.shop || s.atlas?.opened || s.book?.opened || s.journey.panel || s.meals?.pack || s.meals?.wheel || (s.mode !== 'play' && s.mode !== 'ready');
    const car = s.journey.car;
    const rev = Math.round(unit(car.speed / 155)*28)/28;
    ease(motor.playbackRate, 1 + rev * 1.05, .18);
    ease(throttle.gain, !menu && car.driving && !car.ride ? .56 + rev * .4 : 0, .11);
    const focus = menu ? 0 : Math.round(unit(s.focus || 0) * 40) / 40;
    // Only the outdoor sounds recede. Footfalls, menus and action cues stay clear.
    const hush=s.tale?.cat?.hush||0;
    ease(outdoors.gain, menu ? .32 : s.meals?.cook ? .46 : (1-focus*.66)*(1-hush*.78), hush?.51:.17);
    ease(air.frequency, Math.min(ctx.sampleRate * .48, 15500 * .072 ** focus), .095);
    ease(pulse.gain, focus * focus, .075);
    if (menu || ctx.currentTime < terrainAt || !window.Terrain) return;
    terrainAt = ctx.currentTime + .12;
    landmark(s);
    const weather=s.weather;
    fade(showers,weather.rain);
    fade(gale,weather.wind+.25*weather.snow);
    const wet=Math.round(unit(weather.rain+weather.snow)*20)/20;
    if(wet!==damp){damp=wet;mixSky()}
    const {x, y} = s.hero;
    habitat = Terrain.region(x, y);
    const trees = habitat === 'pine' || habitat === 'maple';
    fade(forest, trees ? 1 : habitat === 'falls' ? .45 : 0);

    let wash = 0, pan = 0;
    for (const f of Terrain.falls) {
      const dx = f.x - x, dy = f.y + f.h * .7 - y;
      const distance = Math.hypot(dx, dy);
      const strength = unit((355 - distance) / 285);
      if (strength <= wash) continue;
      wash = strength;
      pan = .8 * dx / Math.hypot(distance, 94);
    }
    fade(spray, wash * wash * (3 - 2 * wash), pan);
    // Probe either side of the listener. Two equally near banks sound centered.
    const d = Terrain.shore(x, y);
    bankPan = .68 * Math.tanh((Terrain.shore(x - 21, y) - Terrain.shore(x + 21, y)) / 32);
    water = unit(1 - Math.max(0, d) / 88) ** 1.4 * (1 - .77 * wash);
    const still = habitat === 'lake' || habitat === 'marsh';
    fade(lake, still ? water * (habitat === 'marsh' ? .43 : 1) : 0, bankPan);
    fade(current, still ? 0 : water, bankPan);
  }

  // Independently looping insect and ember patterns avoid scheduling sound nodes per frame.
  function ambienceLoop(bus, pan, seconds, embers) {
    const rate = 24000;
    const samples = ctx.createBuffer(1, Math.round(seconds * rate), rate);
    const data = samples.getChannelData(0);
    const pitch = random(2370, 3250);
    for (let t = random(0.08, 0.38); t < seconds - 0.5; t += embers ? random(0.08, 0.7) : random(0.7, 1.82)) {
      const count = embers ? 1 : Math.floor(random(3, 6));
      const peak = embers ? random(0.018, 0.065) : random(0.002, 0.006);
      const f = pitch * random(0.97, 1.03);
      for (let j = 0; j < count; j++) {
        const start = Math.floor((t + j * 0.076) * rate);
        const length = Math.floor(rate * (embers ? random(0.008, 0.042) : 0.051));
        let filtered = 0;
        for (let i = 0; i < length; i++) {
          const x = i / length;
          if (embers) {
            filtered = 0.68 * filtered + 0.32 * random(-1, 1);
            data[start+i] += peak * filtered * (1 - x) ** 4;
          } else {
            const phase = 2 * Math.PI * f * i / rate * (0.98 + 0.022 * x);
            data[start+i] += peak * Math.sin(phase) * Math.sin(x * Math.PI) ** 2;
          }
        }
      }
    }
    const loop = ctx.createBufferSource();
    loop.buffer = samples;
    loop.loop = true;
    loop.connect(channel(pan, bus));
    loop.start();
  }

  function setNight(darkness, warmth = 0) {
    const nextNight = Math.round(Math.max(0, Math.min(1, darkness)) * 100) / 100;
    const nextFire = Math.round(Math.max(0, Math.min(1, warmth)) * 100) / 100;
    if (nextNight === night && nextFire === nearFire) return;
    night = nextNight;
    nearFire = nextFire;
    if (!ctx || !evening || !active) return;
    mixSky();
  }

  function mixSky() {
    const at = ctx.currentTime;
    birds.gain.setTargetAtTime((1-night)*(1-.88*damp), at, 0.35);
    evening.gain.setTargetAtTime(night, at, 0.35);
    hearth.gain.setTargetAtTime(nearFire, at, 0.15);
  }

  function afterDark() {
    const out = channel(random(-0.83, 0.83), evening);
    const now = ctx.currentTime;
    if (Math.random() < 0.42) {
      const pitch = random(337, 390);
      [0, 0.35, 0.93].forEach((offset, i) => {
        const f = pitch * [1.06, 1, 0.84][i], at = now + offset;
        const duration = [0.32, 0.56, 0.94][i];
        tone(out, at, duration, f, f * 0.92, 0.032, 'sine', 0.09);
        tone(out, at + 0.018, duration * 0.8, f * 2, f * 1.84, 0.005, 'sine', 0.06);
        tone(out, at + 0.24, duration + 0.28, f, f * 0.94, 0.006, 'sine', 0.15);
      });
    } else {
      rustle(out, now, 1.4, 470, 135, 0.087, 0.38);
      rustle(out, now + 0.32, 0.68, 1800, 690, 0.032, 0.11);
    }
  }

  function marsh() {
    if (!active) return;
    if (menu) {
      marshTimer = setTimeout(marsh, 2500);
      return;
    }
    if (night > 0.12 && Math.random() < night) {
      afterDark();
      marshTimer = setTimeout(marsh, random(3700, 7200));
      return;
    }
    const forestCall = habitat === 'pine' || habitat === 'maple';
    const ripple = habitat !== 'marsh' && water > .3 && Math.random() < .54;
    const out = channel(ripple ? bankPan : random(-0.9, 0.9), birds);
    const now = ctx.currentTime;
    const choice = Math.random();
    if (forestCall && !ripple && choice > .61) {
      // A low, distant two-note dove call between the higher birds.
      const f = random(410, 490);
      tone(out, now, .55, f, f * 1.09, .014, 'sine', .13);
      tone(out, now + .37, .86, f * .97, f * .79, .019, 'sine', .12);
      rustle(out, now + .69, 1.36, 2200, 920, .026, .29);
    } else if (!ripple && choice < .44) {
      const f = random(1650, 2460);
      const n = Math.floor(random(2, 5));
      for (let i = 0; i < n; i++) {
        const t = now + i * 0.175;
        const pitch = f * random(0.94, 1.07);
        const level = random(0.014, 0.029);
        tone(out, t, 0.16, pitch, pitch * (i === n - 1 ? 0.8 : 1.24), level, 'sine', 0.038);
        tone(out, t + 0.009, 0.115, pitch * 2, pitch * 2.35, level * 0.13, 'sine', 0.02);
      }
    } else if (ripple || (habitat === 'marsh' && choice < .85)) {
      rustle(out, now, 0.72, 1300, 640, 0.05, 0.12);
      for (let i = 0; i < 5; i++) {
        const f = random(320, 840);
        tone(out, now + random(0, 0.48), 0.077, f, f * 1.7, random(0.008, 0.024));
      }
    } else if (habitat !== 'marsh') {
      rustle(out, now, 1.45, 1450, 680, .036, .36);
      rustle(out, now + .43, .83, 2650, 1330, .014, .19);
    } else {
      const notes = Math.random() < 0.5 ? [294, 440, 659] : [554, 440, 330];
      notes.forEach((f, i) => chime(out, now + i * 0.47, f, 0.023, 1.75));
    }
    marshTimer = setTimeout(marsh, habitat === 'marsh' ? random(2900, 6700) : random(4800, 9100));
  }

  function sync() {
    if (!ctx || ctx.state === 'closed') return;
    const audible = !muted && !document.hidden;
    if (audible && ctx.state !== 'running') {
      const current = ctx;
      current.resume().catch(() => { if (ctx === current && current.state !== 'running') failed = true });
    }
    if (audible === active) return;
    active = audible;
    clearTimeout(marshTimer);
    clearTimeout(suspendTimer);
    volume.gain.setTargetAtTime(active ? 0.94 : 0, ctx.currentTime, 0.012);
    if (active) {
      mixSky();
      marshTimer = setTimeout(marsh, random(1500, 3800));
    } else {
      suspendTimer = setTimeout(() => {
        if (!active && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 100);
    }
  }

  function unlock() {
    if (muted || document.hidden) return;
    if (ctx?.state === 'closed') {
      clearTimeout(marshTimer);
      clearTimeout(suspendTimer);
      ctx = engine = active = null;
      terrainAt = 0;
    }
    failed = false;
    if (!ctx) {
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        ctx = new Context();
        volume = ctx.createGain();
        volume.gain.value = 0;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.knee.value = 6;
        limiter.ratio.value = 10;
        volume.connect(limiter);
        limiter.connect(ctx.destination);
        noise = ctx.createBuffer(1, 6 * 24000, 24000);
        const samples = noise.getChannelData(0);
        let seed = 917;
        for (let i = 0; i < samples.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          samples[i] = seed / 2147483648 - 1;
        }
        landscape();
        breeze(-0.55, 275, 0.084, 0.077);
        breeze(0.65, 760, 0.044, 0.119);
        breeze(-0.16, 2900, 0.014, 0.183);
        birds = ctx.createGain();
        evening = ctx.createGain();
        hearth = ctx.createGain();
        birds.gain.value = 1 - night;
        evening.gain.value = night;
        hearth.gain.value = nearFire;
        for (const bus of [birds, evening, hearth]) bus.connect(outdoors);
        breeze(0.05, 126, 0.108, 0.059, evening);
        ambienceLoop(evening, -0.7, 7.1, false);
        ambienceLoop(evening, 0.56, 9.7, false);
        breeze(0.16, 510, 0.041, 0.75, hearth);
        ambienceLoop(hearth, 0.18, 8.7, true);
        ctx.onstatechange = () => {
          if (ctx?.state !== 'running') return;
          failed = false;
          if (document.hidden || muted) ctx.suspend().catch(() => {});
        };
      } catch (error) {
        failed = true;
        console.warn('게임 소리 초기화 실패', error);
        if (ctx) ctx.close().catch(() => {});
        ctx = null;
        return;
      }
    }
    sync();
  }

  function mute(value) {
    muted = Boolean(value);
    sync();
  }

  // A single short buffer keeps the slowing engine pulses and tire texture in sync.
  // A loop of whole motor cycles avoids clicks on long journeys.
  function rollingEngine() {
    const rate = 24000, clip = ctx.createBuffer(1, rate * 2, rate);
    const data = clip.getChannelData(0);
    let rumble = 0;
    for (let i=0; i<data.length; i++) {
      const t = i/rate, a = Math.PI * 2 * 44 * t + .1*Math.sin(t*Math.PI*13);
      const pulse = .76 + .17*Math.sin(a/4) + .07*Math.cos(a/2);
      rumble += (random(-1,1)-rumble)*.059;
      data[i] = (.077*Math.sin(a) + .048*Math.sin(2*a+.8) + .024*Math.sin(3*a)
        + .014*Math.sin(5*a) + rumble*.085*Math.min(1,t*16,(2-t)*16))*pulse;
    }
    motor = ctx.createBufferSource();
    motor.buffer=clip;motor.loop=true;
    throttle=ctx.createGain();throttle.gain.value=0;
    motor.connect(throttle);throttle.connect(outdoors);motor.start();
  }

  function engineSound() {
    const rate = 24000;
    const buffer = ctx.createBuffer(1, 1.75 * rate, rate);
    const data = buffer.getChannelData(0);
    let phase = 0, gravel = 0, motor = 0, crunch = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, speed = Math.max(0, 1 - (t / 1.55) ** 1.55);
      const fade = Math.min(1, t / 0.2, (1.75 - t) / 0.23);
      phase += 2 * Math.PI * (42 + 38 * speed + 1.3 * Math.sin(17 * t)) / rate;
      const grit = random(-1, 1);
      motor += (grit - motor) * 0.068;
      gravel += (grit - gravel) * 0.44;
      if (Math.random() < 0.004 * speed) crunch = random(0.07, 0.21);
      crunch *= 0.988;
      const rumble = 0.068 * Math.sin(phase) + 0.044 * Math.sin(2 * phase + 0.45) +
        0.024 * Math.sin(3 * phase) + motor * 0.16;
      const pulse = 0.78 + 0.17 * Math.sin(phase / 4) + 0.05 * Math.sin(phase / 2);
      const tread = (gravel - motor) * (0.058 + crunch) * Math.sqrt(speed);
      data[i] = fade * (rumble * pulse + tread);
    }
    return buffer;
  }

  function drive(elapsed = 1.75) {
    if (engine) {
      engine.stop();
      engine = null;
    }
    if (elapsed >= 1.75 || !active || !ctx || ctx.state === 'closed') return;
    engineClip ??= engineSound();
    engine = ctx.createBufferSource();
    engine.buffer = engineClip;
    engine.connect(channel(-.25));
    engine.start(ctx.currentTime, elapsed);
  }

  // Sixteen short beats of an original fireside tune. The game clock
  // advances one beat at a time, so an interruption also stops the melody.
  const melody=[392,494,587,494,659,0,587,440,349,440,523,659,587,494,440,0,784];
  function cookBeat(i){
    if(!active||!ctx||ctx.state!=='running')return;
    const t=ctx.currentTime,out=volume,f=melody[i];
    if(i===16){
      chime(out,t,784,.17,.58);chime(out,t+.02,988,.085,.47);
      tone(out,t,.6,392,392,.11,'triangle');
      return;
    }
    if(f){
      tone(out,t,.36,f*1.007,f,.16,'triangle',.011);
      tone(out,t,.14,f*2,f*2,.043,'sine',.008);
      tone(out,t+.075,.28,f,f,.042,'sine');
    }
    if(i%2===0){
      const bass=[98,147,110,147,87.3,131,147,110][i/2];
      tone(out,t,.37,bass*1.05,bass,.17,'triangle',.012);
      tone(out,t,.19,bass*2,bass*2,.067);
    }else{
      rustle(out,t,.083,2650,860,.12);
      tone(out,t,.05,880,450,.044,'triangle');
    }
    rustle(out,t,.29,4900,1950,.052,.045);
  }

  function play(name, pan = 0, soft = false) {
    if (!active || !ctx || ctx.state === 'closed') return;
    const out = channel(pan);
    const t = ctx.currentTime;
    switch (name) {
      case 'charcoal':
        for(let i=0;i<7;i++)rustle(out,t+i*.144,.108,2900,1100,.056,.027);
        break;
      case 'motor':
        tone(out,t,4.5,59,89,.052,'triangle',.36);rustle(out,t,4.4,650,270,.052,1.2);
        for(let i=0;i<22;i++)rustle(out,t+i*.159,.19,330,92,.064,.04);
        break;
      case 'bolt':
        rustle(out,t,.11,3800,900,.12);rustle(out,t+.17,.14,1500,4200,.095);
        tone(out,t+.19,.13,840,420,.045,'triangle');
        break;
      case 'kindle':
        for(let i=0;i<9;i++)rustle(out,t+i*.3,.42,1350,430,.044,.06);
        break;
      case 'memory':
        [293.66,440,587.33,880].forEach((f,i)=>chime(out,t+i*.32,f,.061,2.4));
        break;
      case 'whistleup':case 'whistledown':{
        const reply=name==='whistledown';
        for(let i=0;i<2;i++){
          const f=(reply?[1094,815]:[817,1099])[i],at=t+i*.37;
          tone(out,at,i?.52:.31,f*.95,f,.075,'sine',.066);
          tone(out,at,i?.39:.27,f*1.91,f*2,.008,'sine',.04);
          rustle(out,at,.21,2080,1260,.022,.05);
        }
        break;
      }
      case 'pulse':
        tone(out,t,.18,89,44,.132,'sine',.018);tone(out,t+.16,.18,75,39,.077,'sine',.02);
        break;
      case 'wings':
        for(let i=0;i<6;i++)rustle(out,t+i*.125,.14,1480+i*200,570,.091-i*.01,.026);
        break;
      case 'rustle':
        rustle(out,t,.43,1600,520,.13,.058);rustle(out,t+.23,.49,1900,340,.08,.065);
        break;
      case 'trailStep':
        for(const offset of [0,.17,.61,.79]){
          const level=offset<.3?.125:.09;
          rustle(out,t+offset,.145,580,150,level,.013);
          rustle(out,t+offset+.04,.2,2460,920,level*.58,.035);
        }
        break;
      case 'snuffle':
        for(const offset of [0,.34]){
          rustle(out,t+offset,.27,280,670,.125,.067);
          tone(out,t+offset,.19,115,73,.045,'triangle',.065);
        }
        break;
      case 'hind':
        tone(out,t,.51,239,332,.045,'triangle',.15);
        tone(out,t+.33,.47,331,196,.052,'triangle',.04);
        rustle(out,t,.82,780,460,.098,.18);
        break;
      case 'howl':
        for(const n of [1,2,3]){
          tone(out,t,.42,219*n,374*n,.059/n,'sine',.2);
          tone(out,t+.37,1.27,376*n,261*n,.064/n,'sine',.06);
          tone(out,t+.76,1.37,335*n,219*n,.015/n,'sine',.36);
        }
        rustle(out,t,.86,950,530,.021,.13);
        break;
      case 'growl':case 'snarl':{
        const loud=name==='snarl'?1.7:1;
        for(let j=0;j<9;j++){
          const v=.4+.6*Math.sin((j+1)*.32);
          tone(out,t+j*.075,.23,83+v*17,47,.046*v*loud,'triangle',.038);
          rustle(out,t+j*.075,.24,385+v*168,173,.081*v*loud,.049);
        }
        break;
      }
      case 'wake':case 'snap':
        rustle(out,t,.75,name==='snap'?1430:740,450,.13,.048);
        for(let i=0;i<5;i++)tone(out,t+i*.085,.13,160+i*51,400+i*74,.026,'sine',.026);
        if(name==='snap')tone(out,t,.24,181,45,.16,'triangle');
        break;
      case 'maul':
        tone(out,t,.34,135,23,.27,'triangle');
        rustle(out,t,.29,2150,138,.29);rustle(out,t+.14,.54,425,150,.12,.08);
        break;
      case 'wrap':
        for(let i=0;i<3;i++)rustle(out,t+i*.32,.28,1350,750,.08,.06);
        break;
      case 'wellDone':{
        // A short PC-speaker flourish as the hunter raises the roast.
        [523,659,784,988,1046,1318,1568].forEach((f,i)=>{
          tone(out,t+.17+i*.068,i===6?.35:.107,f,f,i===6?.054:.046,'square');
        });
        chime(out,t+.62,784,.083,.7);
        break;
      }
      case 'scorch':
        rustle(out,t,.53,4800,550,.19);
        [392,330,220].forEach((f,j)=>tone(out,t+.19*j,.45,f,f*.89,.119,'triangle',.026));
        break;
      case 'munch':
        for(let i=0;i<3;i++)rustle(out,t+.158*i,.153,3210,430,.17,.015);
        tone(out,t+.36,.15,155,90,.044);
        break;
      case 'sip':
        rustle(out,t,.17,660,2050,.114,.034);
        tone(out,t,.12,310,590,.081);tone(out,t+.085,.13,528,226,.064);
        break;
      case 'fill':
        for(let i=0;i<3;i++)tone(out,t+.043*i,.096,random(355,574),random(650,950),.036);
        rustle(out,t,.21,1500,660,.107,.028);
        break;
      case 'sizzle':
        rustle(out,t,.38,3770,1990,.115,.087);
        for(let i=0;i<4;i++)rustle(out,t+random(.03,.26),.07,4340,1570,.13,.002);
        break;
      case 'thunder':
        rustle(out,t,3.45,158,48,.21,.24);
        rustle(out,t+.64,3.2,232,67,.145,.12);
        tone(out,t+.21,2.36,74,39,.05,'sine',.18);
        break;
      case 'fire':
        rustle(out, t, .87, 440, 2640, .113, .05);
        for(let i=0;i<9;i++) rustle(out, t+random(.08,1.22), .07, 2400, 800, .119, .003);
        break;
      case 'doorOpen':
        rustle(out, t, 0.085, 2600, 900, 0.19, 0.002);
        tone(out, t, 0.12, 706, 550, 0.065, 'triangle');
        tone(out, t + 0.055, 0.23, 185, 103, 0.13, 'triangle');
        rustle(out, t + 0.053, 0.22, 1190, 290, 0.21);
        tone(out, t + 0.085, 0.29, 372, 517, 0.031, 'triangle', 0.08);
        break;
      case 'doorClose':
        rustle(out, t, 0.13, 490, 780, 0.12, 0.06);
        tone(out, t + 0.052, 0.34, 127, 64, 0.23, 'triangle');
        rustle(out, t + 0.05, 0.28, 680, 130, 0.38, 0.003);
        rustle(out, t + 0.077, 0.135, 3200, 1240, 0.14, 0.002);
        tone(out, t + 0.079, 0.18, 442, 329, 0.05);
        break;
      case 'dusk':
        [659, 494, 440].forEach((f, i) => chime(out, t + i * 0.28, f, 0.093, 1.05));
        break;
      case 'danger':
        rustle(out, t, 1.04, 680, 140, 0.155, 0.15);
        tone(out, t, 1.24, 220, 164, 0.135, 'triangle', 0.085);
        tone(out, t + 0.28, 1.35, 164, 110, 0.145, 'triangle', 0.08);
        chime(out, t + 0.44, 311, 0.088, 1.42);
        break;
      case 'cold':
        rustle(out, t, 0.43, 2240, 660, 0.111, 0.08);
        tone(out, t, 0.29, 137, 71, 0.12, 'sine', 0.015);
        tone(out, t + 0.17, 0.31, 111, 65, 0.085, 'sine', 0.012);
        break;
      case 'home':
        [392, 494, 587, 784].forEach((f, i) => chime(out, t + i * 0.135, f, 0.102, 1.12));
        break;
      case 'step':
        if (soft) {
          rustle(out, t, 0.225, random(410, 720), 250, 0.064, 0.02);
          tone(out, t, 0.14, random(91, 115), 58, 0.026, 'sine', 0.012);
          rustle(out, t + 0.022, 0.27, random(1120, 1630), 630, 0.019, 0.035);
        } else {
          rustle(out, t, 0.12, random(600, 1150), 310, 0.14);
          tone(out, t, 0.086, random(103, 137), 62, 0.063);
        }
        break;
      case 'splash':
        if (soft) {
          rustle(out, t, 0.37, random(500, 700), 1170, 0.069, 0.024);
          rustle(out, t + 0.043, 0.41, random(1210, 1560), 650, 0.038, 0.046);
          for (const offset of [0.02, 0.073, 0.124]) {
            const f = random(210, 450);
            tone(out, t + offset, 0.085, f, f * 1.57, 0.018 - offset * 0.07, 'sine', 0.008);
          }
        } else {
          rustle(out, t, 0.29, 920, 3200, 0.15, 0.021);
          for (let i = 0; i < 4; i++) {
            const f = random(220, 590);
            tone(out, t + i * 0.032, 0.097, f, f * 1.95, 0.038);
          }
        }
        break;
      case 'seal':
        tone(out,t,.17,186,41,.16,'triangle');
        rustle(out,t,.09,1540,233,.115);
        rustle(out,t+.064,.16,3450,630,.052);
        break;
      case 'page':
        rustle(out,t,.21,1420,3500,.13,.035);
        rustle(out,t+.10,.14,2250,755,.088,.023);break;
      case 'identify':
        chime(out,t,554,.075,.48);chime(out,t+.16,831,.055,.72);break;
      case 'report':
        // A short, dry transient and a much softer, diffuse woodland echo.
        rustle(out,t,.12,4400,860,.76,.001);
        rustle(out,t+.003,.41,1190,190,.75,.002);
        tone(out,t+.004,.225,195,48,.31,'triangle',.002);
        tone(out,t+.016,.34,103,46,.25,'sine',.006);
        rustle(out,t+.023,.82,400,105,.43,.018);
        rustle(channel(-.58),t+.145,.82,950,255,.22,.016);
        rustle(channel(.57),t+.254,1.05,550,154,.21,.024);
        rustle(channel(-.2),t+.38,1.35,383,106,.12,.04);
        break;
      case 'impact':
        rustle(out,t,.21,1260,540,.31,.005);
        tone(out,t,.18,168,61,.17,'triangle',.003);
        rustle(out,t+.026,.25,2950,1800,.095,.017);
        break;
      case 'miss':
        rustle(out, t, 0.22, 1100, 330, 0.15);
        tone(out, t, 0.18, 280, 115, 0.076, 'triangle');
        break;
      case 'fall':
        rustle(out, t, 0.25, 1150, 310, 0.28, 0.021);
        tone(out, t + 0.027, 0.25, 112, 47, 0.18);
        rustle(out, t + 0.09, 0.31, 2350, 580, 0.12, 0.03);
        break;
      case 'focus':
        rustle(out, t, 0.55, 340, 1050, 0.19, 0.29);
        rustle(out, t + 0.04, 0.49, 750, 2680, 0.083, 0.26);
        break;
      case 'scrape': {
        const f = random(660, 930);
        rustle(out, t, 0.29, f, f * 2.4, 0.135, 0.082);
        rustle(out, t + 0.08, 0.18, 440, 270, 0.095, 0.02);
        tone(out, t + 0.094, 0.125, f * 0.22, 98, 0.024, 'triangle');
        break;
      }
      case 'check':
        // Two crisp taps leave room for the player's timing response.
        tone(out, t, 0.145, 770, 740, 0.13, 'triangle');
        tone(out, t + 0.105, 0.23, 1150, 1109, 0.16, 'triangle');
        tone(out, t + 0.105, 0.13, 2218, 2218, 0.04);
        break;
      case 'good':
        chime(out, t, 880, 0.135, 0.43);
        break;
      case 'perfect':
        chime(out, t, 880, 0.12, 0.44);
        chime(out, t + 0.067, 1319, 0.12, 0.58);
        break;
      case 'damage':
        rustle(out, t, 0.16, 2100, 695, 0.18);
        tone(out, t, 0.17, 311, 247, 0.14, 'triangle');
        tone(out, t + 0.105, 0.32, 196, 139, 0.13, 'triangle');
        break;
      case 'bag':
        rustle(out, t, 0.26, 450, 1620, 0.21, 0.075);
        rustle(out, t + 0.11, 0.24, 1150, 340, 0.17);
        tone(out, t + 0.115, 0.13, 182, 80, 0.115);
        chime(out, t + 0.185, 587, 0.088, 0.34);
        break;
      case 'sell':
        [988, 1319, 1760].forEach((f, i) => {
          const at = t + i * 0.078;
          chime(out, at, f, 0.105, i === 2 ? 0.72 : 0.35);
          tone(out, at, 0.125, f * 2.63, f * 2.62, 0.023);
        });
        break;
      case 'leaves':
        rustle(out,t,.42,1150,2700,.11,.073);
        rustle(out,t+.27,.39,2600,920,.074,.057);
        break;
      case 'alert':
        rustle(out,t,.20,2600,880,.12,.019);
        rustle(out,t+.10,.22,730,1720,.09,.034);
        tone(out,t+.04,.32,343,291,.033,'sine',.036);
        break;
      case 'scatter':
        for(let i=0;i<5;i++){
          const at=t+.14*i,level=.18-.025*i;
          rustle(out,at,.17,1760,620,level,.009);
          tone(out,at,.11,124,67,level*.52);
        }
        break;
      case 'wings':
        for(let i=0;i<4;i++)rustle(out,t+.22*i,.21,1980,340,.26-i*.045,.054);
        break;
      case 'start':
      case 'win':
      case 'lose': {
        const notes = name === 'start' ? [294, 440, 587]
          : name === 'win' ? [294, 370, 440, 587, 880, 1175]
          : [494, 440, 370, 294];
        const interval = name === 'lose' ? 0.235 : 0.117;
        notes.forEach((f, i) => chime(out, t + i * interval, f, 0.14, i === notes.length - 1 ? 1.4 : 0.77));
        break;
      }
      case 'click':
        tone(out, t, 0.075, 660, 880, 0.125, 'triangle');
        break;
      case 'soundOn':
        chime(out, t + .035, 523, .17, .65);
        chime(out, t + .17, 784, .14, .88);
        break;
      case 'tick':
        tone(out, t, 0.072, 1175, 1030, 0.087, 'triangle');
        break;
    }
  }

  // The first accepted activation varies across touch, keyboard and mouse.
  // Retry a suspended context on the next gesture, including on menu screens.
  function activate(e) {
    if (!document.getElementById('opening').hidden) return;
    if (e.repeat || e.target?.id === 'sound' || muted || state() === 'playing') return;
    unlock();
  }
  for (const event of ['keydown','pointerdown','pointerup','touchend','click']) {
    window.addEventListener(event, activate, {capture:true,passive:true});
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('focus', sync);
  window.MarshAudio = { unlock, mute, play, cookBeat, setNight, setEnvironment, drive, state };
})();
