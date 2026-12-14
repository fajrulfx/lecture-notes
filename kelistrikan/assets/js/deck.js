/* =========================================================
   Tiny deck engine (no framework, works from file://).

   Slides:   <section class="slide" id="some-id"> … </section>
   Builds:   any element with data-step="1", "2", … appears on the
             n-th forward press inside that slide.
   Modules:  Deck.register('some-id', {
               enter(el, ctx) {}, leave(el, ctx) {}, step(n, el, ctx) {},
               frame(t, dt, el, ctx) {}   // called every frame while active
             });
   Keys:     → ↓ Space PageDown Enter = next · ← ↑ PageUp Backspace = back
             F fullscreen · O overview · Home/End · H help
   The URL hash (#7) keeps the current slide on reload.
   ========================================================= */
(function () {
  const W = 1920, H = 1080;
  const modules = {};
  const Deck = { register(id, mod) { modules[id] = mod; } };
  window.Deck = Deck;

  let slides = [], idx = 0, stepIdx = 0, ctxs = {};
  let deck, rafId = 0, lastT = 0;

  function maxStep(el) {
    let m = 0;
    el.querySelectorAll('[data-step]').forEach(n => { m = Math.max(m, +n.dataset.step || 0); });
    const mod = modules[el.id];
    if (mod && mod.steps) m = Math.max(m, mod.steps);
    return m;
  }

  function applySteps(el, n) {
    el.querySelectorAll('[data-step]').forEach(node => node.classList.toggle('shown', +node.dataset.step <= n));
    const mod = modules[el.id];
    if (mod && mod.step) mod.step(n, el, ctxFor(el));
  }

  function ctxFor(el) { return (ctxs[el.id] ||= { slide: el }); }

  function fit() {
    if (document.body.classList.contains('overview')) return;
    const s = Math.min(window.innerWidth / W, window.innerHeight / H);
    deck.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  function loop(t) {
    const el = slides[idx];
    const mod = el && modules[el.id];
    const dt = lastT ? Math.min((t - lastT) / 1000, 0.1) : 0;
    lastT = t;
    if (mod && mod.frame) mod.frame(t / 1000, dt, el, ctxFor(el));
    rafId = requestAnimationFrame(loop);
  }

  function go(i, step = 0) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const prev = slides[idx];
    if (prev && i !== idx) {
      const m = modules[prev.id];
      if (m && m.leave) m.leave(prev, ctxFor(prev));
      Media.reset(prev);
      prev.classList.remove('active');
    }
    const changed = i !== idx || !slides[i].classList.contains('active');
    idx = i;
    const el = slides[idx];
    el.classList.add('active');
    stepIdx = step === 'last' ? maxStep(el) : step;
    if (changed) {
      const m = modules[el.id];
      if (m && m.enter) m.enter(el, ctxFor(el));
    }
    applySteps(el, stepIdx);
    history.replaceState(null, '', '#' + (idx + 1));
    updateChrome();
  }

  function next() {
    const el = slides[idx];
    if (stepIdx < maxStep(el)) { stepIdx++; applySteps(el, stepIdx); updateChrome(); }
    else if (idx < slides.length - 1) go(idx + 1, 0);
  }
  function back() {
    const el = slides[idx];
    if (stepIdx > 0) { stepIdx--; applySteps(el, stepIdx); updateChrome(); }
    else if (idx > 0) go(idx - 1, 'last');
  }

  function updateChrome() {
    const atEnd = idx === slides.length - 1 && stepIdx >= maxStep(slides[idx]);
    const cue = document.getElementById('cue');
    cue.classList.toggle('end', atEnd);
    // gentle pulse only while there is something left on this slide or the next one
    cue.classList.toggle('pulse', !atEnd);
    document.getElementById('progress').style.width = ((idx + 1) / slides.length * 100) + '%';
    document.getElementById('counter').textContent = `${idx + 1} / ${slides.length}`;
    document.querySelectorAll('.slide .pg').forEach((n) => { n.textContent = slides.indexOf(n.closest('.slide')) + 1; });
  }

  // inside the index page's player the page owns fullscreen; we just ask it
  const embedded = window.parent !== window;
  // Fullscreen API, with the webkit-prefixed variant (iPad Safari). iPhone Safari has none
  // for pages, so there the button is hidden and the deck simply fills the browser window.
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const fsSupported = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function fsEnter() {
    const el = document.documentElement, r = el.requestFullscreen || el.webkitRequestFullscreen;
    try { const p = r && r.call(el); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  function fsExit() {
    const x = document.exitFullscreen || document.webkitExitFullscreen;
    try { const p = x && x.call(document); if (p && p.catch) p.catch(() => {}); return p; } catch (e) {}
  }
  function toggleFullscreen() {
    if (!fsSupported) return;
    if (embedded) { window.parent.postMessage({ deck: 'fs' }, '*'); return; }
    fsEl() ? fsExit() : fsEnter();
  }
  function closeDeck() {
    if (embedded) { window.parent.postMessage({ deck: 'close' }, '*'); return; }
    const go = () => { location.href = document.getElementById('home').href; };
    if (fsEl()) { const p = fsExit(); p && p.then ? p.then(go, go) : go(); } else go();
  }
  window.addEventListener('message', (e) => {
    if (e.source === window.parent && e.data && e.data.deck === 'fs-state') document.body.classList.toggle('is-fs', !!e.data.on);
  });

  function toggleOverview(force) {
    const on = force ?? !document.body.classList.contains('overview');
    document.body.classList.toggle('overview', on);
    if (on) { deck.style.transform = 'none'; slides[idx].scrollIntoView({ block: 'center' }); }
    else fit();
  }

  // hide the cursor + chrome after a few seconds without mouse movement
  let idleTimer;
  function wake() {
    document.body.classList.remove('idle');
    document.body.classList.add('chrome');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { document.body.classList.add('idle'); document.body.classList.remove('chrome'); }, 2500);
  }

  function isTyping(e) { return /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range'; }

  /* ---------- media: video / embeds that only load when played ----------
     <div class="media" data-yt="VIDEO_ID" data-start="12" data-poster="img/x.jpg" data-label="Judul"></div>
     <div class="media" data-mp4="video/file.mp4" data-drive="DRIVE_FILE_ID" data-poster="img/x.jpg"></div>
       – data-mp4 is tried first; if the file is missing it falls back to the Google Drive preview.
     <div class="media" data-embed="https://…" data-poster="…"></div>   (any iframe-able page, e.g. PhET)
     Players are torn down when the slide is left, so nothing keeps playing in the background. */
  const Media = {
    playIcon: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    init(root) {
      root.querySelectorAll('.media').forEach((m) => {
        if (m.dataset.ready) return;
        m.dataset.ready = 1;
        m.setAttribute('data-click', '');
        this.poster(m);
        m.addEventListener('click', (e) => { e.stopPropagation(); if (!m.classList.contains('playing')) this.play(m); });
      });
    },
    poster(m) {
      m.classList.remove('playing');
      const p = m.dataset.poster ? `<img class="m-poster" src="${m.dataset.poster}" alt="">` : '';
      const lbl = m.dataset.label ? `<span class="m-label">${m.dataset.label}</span>` : '';
      m.innerHTML = `${p}<span class="m-play">${this.playIcon}</span>${lbl}`;
    },
    iframe(m, src) {
      m.innerHTML = `<iframe src="${src}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    },
    drive(m) { this.iframe(m, `https://drive.google.com/file/d/${m.dataset.drive}/preview`); },
    play(m) {
      m.classList.add('playing');
      const d = m.dataset;
      if (d.yt) {
        const start = d.start ? `&start=${d.start}` : '';
        this.iframe(m, `https://www.youtube-nocookie.com/embed/${d.yt}?autoplay=1&rel=0&modestbranding=1${start}`);
      } else if (d.mp4) {
        m.innerHTML = `<video src="${d.mp4}" autoplay controls playsinline></video>`;
        m.querySelector('video').addEventListener('error', () => { if (d.drive) this.drive(m); else this.poster(m); });
      } else if (d.drive) this.drive(m);
      else if (d.embed) this.iframe(m, d.embed);
    },
    reset(slide) { slide.querySelectorAll('.media.playing').forEach((m) => this.poster(m)); },
  };
  Deck.media = Media;

  function init() {
    deck = document.getElementById('deck');
    Media.init(deck);
    // ✕ close button (top-left): back to the course index.
    // Opened from the index page (inside its fullscreen player) → ask the page to close us;
    // opened directly → leave fullscreen and go to the index ("../").
    if (!document.body.hasAttribute('data-no-home')) {
      const a = document.createElement('a');
      a.id = 'home'; a.href = document.body.dataset.home || '../'; a.target = '_top';
      a.title = 'Tutup, kembali ke daftar materi'; a.setAttribute('aria-label', 'Tutup');
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg><span>Tutup</span>';
      a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); closeDeck(); });
      document.body.appendChild(a);
    }
    slides = [...deck.querySelectorAll('.slide')];
    slides.forEach((s, i) => { if (!s.id) s.id = 'slide-' + (i + 1); });

    document.addEventListener('keydown', (e) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (document.body.classList.contains('overview')) {
        if (k === 'Escape' || k === 'o' || k === 'O' || k === 'Enter') toggleOverview(false);
        return;
      }
      if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); back(); }
      else if (k === 'Home') go(0);
      else if (k === 'End') go(slides.length - 1, 'last');
      else if (k === 'f' || k === 'F') toggleFullscreen();
      else if (k === 'o' || k === 'O') toggleOverview();
      else if (k === 'h' || k === 'H' || k === '?') document.getElementById('help').classList.toggle('open');
      else if (k === 'Escape') document.getElementById('help').classList.remove('open');
      else {
        // let the active slide handle its own keys (e.g. "1", "2", "r")
        const m = modules[slides[idx].id];
        if (m && m.key) m.key(k, slides[idx], ctxFor(slides[idx]), e);
      }
    });

    document.getElementById('cue').addEventListener('click', (e) => { e.stopPropagation(); next(); });
    document.getElementById('prev').addEventListener('click', (e) => { e.stopPropagation(); back(); });
    document.getElementById('fs').addEventListener('click', (e) => { e.stopPropagation(); e.currentTarget.blur(); toggleFullscreen(); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, () => document.body.classList.toggle('is-fs', !!fsEl())));
    if (!fsSupported) document.body.classList.add('no-fs');
    // double-click on empty slide background also toggles fullscreen
    deck.addEventListener('dblclick', (e) => {
      if (document.body.classList.contains('overview')) return;
      if (e.target.closest('button, input, canvas, svg, a, iframe, video, [data-click]')) return;
      toggleFullscreen();
    });
    document.getElementById('help').addEventListener('click', () => document.getElementById('help').classList.remove('open'));
    deck.addEventListener('click', (e) => {
      if (!document.body.classList.contains('overview')) return;
      const s = e.target.closest('.slide');
      if (s) { toggleOverview(false); go(slides.indexOf(s)); }
    });

    // touch: swipe left / right to change slides (ignored on controls and interactive figures)
    let tx = null, ty = 0;
    deck.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || e.target.closest('input, button, a, canvas, iframe, video, .media, [data-click]')) { tx = null; return; }
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    deck.addEventListener('touchend', (e) => {
      if (tx === null || document.body.classList.contains('overview')) return;
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      tx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : back)();
    }, { passive: true });

    // jump when only the hash changes (e.g. a link targeting an embedded deck)
    window.addEventListener('hashchange', () => {
      const n = parseInt(location.hash.slice(1), 10);
      if (Number.isFinite(n) && n - 1 !== idx) go(n - 1);
    });

    window.addEventListener('resize', fit);
    document.addEventListener('mousemove', wake);
    fit();
    wake();

    const start = parseInt(location.hash.slice(1), 10);
    idx = -1;
    if (/[?&]all\b/.test(location.search)) document.body.classList.add('static');
    // ?all shows every build step (handy for screenshots / printing)
    go(Number.isFinite(start) ? start - 1 : 0, /[?&]all\b/.test(location.search) ? 'last' : 0);
    rafId = requestAnimationFrame(loop);
  }

  /* ---------- small helpers shared by slide modules ---------- */
  Deck.util = {
    TAU: Math.PI * 2,
    // crisp canvas sized to its CSS box on the 1920×1080 stage
    canvas(cv) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      }
      const g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { g, w, h };
    },
    css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); },
    lerp: (a, b, t) => a + (b - a) * t,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
