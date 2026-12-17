// The final landscape carries on under the live play button. Keep the
// still available while sprites load or if a browser can't draw the scene.
(() => {
  'use strict';
  window.showOpening = ({muted, still, onMute, onPlay, report}) => {
    const root = document.getElementById('opening');
    const field = document.getElementById('playfield');
    const film = document.getElementById('film');
    const art = document.getElementById('titleArt');
    const canvas = document.getElementById('titleVista');
    const planes = document.getElementById('titlePlanes');
    const hunter = document.getElementById('hunterSheet');
    const audio = document.getElementById('filmSound');
    const skip = document.getElementById('skipFilm');
    const play = document.getElementById('depart');
    const events = new AbortController();
    const listen = (el, name, fn) => el.addEventListener(name, fn, {signal:events.signal});
    let atTitle = false, timeout, draw, animation, lastFrame, seconds=0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function animate(now) {
      if (!atTitle || root.hidden || document.hidden) return;
      if (lastFrame==null || now-lastFrame>=1000/30-.5) {
        if (lastFrame!=null) seconds+=Math.min(120,now-lastFrame)*(reduced.matches ? .00028 : .001);
        lastFrame=now;
        draw(seconds);
        canvas.hidden=false;
      }
      animation=requestAnimationFrame(animate);
    }
    function resumeTitle() {
      if (!atTitle || root.hidden || document.hidden || animation!=null) return;
      if (!planes.naturalWidth || !hunter.naturalWidth || !window.TitleVista) return;
      draw??=TitleVista(canvas,planes);
      if (!draw) return;
      root.querySelector('h1').hidden=true;
      draw(seconds);
      canvas.hidden=false;
      animation=requestAnimationFrame(animate);
    }
    function stopTitle() {
      if (animation!=null) cancelAnimationFrame(animation);
      animation=lastFrame=null;
    }

    field.inert = true;
    root.hidden = false;
    film.muted = muted;
    function soundLabel() {
      audio.setAttribute('aria-pressed', String(!film.muted));
      audio.querySelector('span').textContent = film.muted ? '소리 켜기' : '소리 끄기';
    }
    function reveal() {
      if (!play.hidden) return;
      const focus = root.querySelector('button:focus-visible');
      audio.hidden = skip.hidden = true;
      play.hidden = false;
      if (focus) play.focus({preventScroll:true});
      report('지금 플레이를 누르거나 Enter로 시작하세요.');
    }
    function title() {
      if (atTitle || root.hidden) return;
      atTitle = true;
      clearTimeout(timeout);
      film.pause();
      film.hidden = true;
      art.hidden = !art.naturalWidth;
      root.querySelector('h1').hidden = !art.hidden;
      reveal();
      resumeTitle();
    }
    function start() {
      if (root.hidden) return;
      events.abort();
      stopTitle();
      canvas.hidden=true;
      draw=null;
      clearTimeout(timeout);
      film.pause();
      film.removeAttribute('src');
      film.load();
      root.hidden = true;
      field.inert = false;
      onPlay();
    }
    // A stalled download, unsupported codec or autoplay block must never
    // leave the player waiting for a media event to enter the game.
    function progress() {
      clearTimeout(timeout);
      if (atTitle || document.hidden) return;
      if (film.currentTime >= 7.54) reveal();
      timeout = setTimeout(title, 7000);
    }
    async function run() {
      if (document.hidden || atTitle || root.hidden) return;
      progress();
      try {
        await film.play();
      } catch (error) {
        if (document.hidden || atTitle || root.hidden || error.name === 'AbortError') return;
        if (film.muted || error.name !== 'NotAllowedError') { title(); return }
        // Autoplay permission applies to this clip only. Keep the actual
        // game preference for the user's click on Play.
        film.muted = true;
        soundLabel();
        run();
      }
    }
    listen(play, 'click', start);
    listen(skip, 'click', title);
    listen(audio, 'click', () => {
      film.muted = !film.muted;
      onMute(film.muted);
      soundLabel();
      if (film.paused) run();
    });
    listen(window, 'keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        title();
      } else if (['Enter', 'NumpadEnter', 'Space'].includes(e.code)) {
        if (e.repeat) { e.preventDefault(); return }
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        start();
      }
    });
    listen(art, 'load', () => {
      if (!atTitle) return;
      art.hidden = false;
      root.querySelector('h1').hidden = true;
    });
    listen(planes, 'load', resumeTitle);
    listen(hunter, 'load', resumeTitle);
    listen(document, 'visibilitychange', () => {
      if (document.hidden) { clearTimeout(timeout); film.pause(); stopTitle() }
      else if (atTitle) resumeTitle();
      else run();
    });
    art.src = art.dataset.src;
    if (still) { title(); return }
    listen(film, 'error', title);
    listen(film, 'ended', title);
    listen(film, 'timeupdate', progress);
    soundLabel();
    film.poster = film.dataset.poster;
    film.src = film.dataset.src;
    report('갈빛 사냥꾼 인트로. Esc로 건너뛰거나 Enter로 바로 시작하세요.');
    run();
  };
})();
