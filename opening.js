// The film ends on a clean title plate. The live play button takes the
// place of the lettering in the standalone trailer, even after playback.
(() => {
  'use strict';
  window.showOpening = ({muted, still, onMute, onPlay, report}) => {
    const root = document.getElementById('opening');
    const field = document.getElementById('playfield');
    const film = document.getElementById('film');
    const art = document.getElementById('titleArt');
    const audio = document.getElementById('filmSound');
    const skip = document.getElementById('skipFilm');
    const play = document.getElementById('depart');
    const events = new AbortController();
    const listen = (el, name, fn) => el.addEventListener(name, fn, {signal:events.signal});
    let atTitle = false, timeout;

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
    }
    function start() {
      if (root.hidden) return;
      events.abort();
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
    art.src = art.dataset.src;
    if (still) { title(); return }
    listen(film, 'error', title);
    listen(film, 'ended', title);
    listen(film, 'timeupdate', progress);
    listen(document, 'visibilitychange', () => {
      if (document.hidden) { clearTimeout(timeout); film.pause() }
      else run();
    });
    soundLabel();
    film.poster = film.dataset.poster;
    film.src = film.dataset.src;
    report('갈빛 사냥꾼 인트로. Esc로 건너뛰거나 Enter로 바로 시작하세요.');
    run();
  };
})();
