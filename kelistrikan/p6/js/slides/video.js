/* Video clips inside the deck. Uses video/<file>.mp4 (or .webm, .m4v, .mov) when it is
   there, so it runs offline; otherwise it streams the same clip from YouTube. A clip starts by itself, muted, at the part that
   matters and loops there. The iframe never takes the keyboard, so → keeps working.
   Click or P = pause / play, M = sound on / off. The bar jumps anywhere in the whole video;
   after a jump the clip no longer loops back to its part until the slide is opened again.
   hold: true = waits, paused at its start, for a manual play and stops at its end; play again restarts the part.
   subs: [[second, text], …] = subtitles, timed from the start of the part; subMid: true puts them in the middle, otherwise right. YouTube needs internet and http:// (localhost). */
(function () {
  const ICON = { play: 'M7 4.5v15l12.5-7.5z', pause: 'M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z', on: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM14.5 8.6a5 5 0 0 1 0 6.8M17 6a8.6 8.6 0 0 1 0 12', off: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM15 9.5l5 5M20 9.5l-5 5' };
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const ORG = 'https://www.youtube-nocookie.com';
  // Website copy (index.html sets window.WEB_VIDEO): always YouTube, no subtitles, and the bar only covers start–end.
  const WEB = !!window.WEB_VIDEO;
  class Clip {
    constructor(parent, o) {
      this.o = o; this.want = false; this.ok = false; this.mute = true; this.t = 0;
      const d = (this.el = document.createElement('div')); d.className = 'vid'; d.dataset.click = '';
      d.innerHTML = `<div class="vid-f"></div><div class="vid-c"><span></span></div>${o.title ? `<div class="vid-t">${o.title}</div>` : ''}<div class="vid-u${o.subMid ? ' mid' : ''}"></div><div class="vid-s">Video: ${o.credit}, YouTube</div>
        <div class="vid-b"><button class="pp" aria-label="Putar atau jeda"><svg viewBox="0 0 24 24"><path fill="currentColor"/></svg></button><span class="tm">0:00</span><input type="range" min="0" max="1000" step="0.1" value="0" aria-label="Posisi video"><span class="du">0:00</span><button class="so" aria-label="Suara"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></button></div>`;
      if (WEB) { o.subs = null; const i = d.querySelector('input'); i.max = o.end; i.min = o.start; }
      parent.appendChild(d); this.cover = d.querySelector('.vid-c'); this.msg = d.querySelector('.vid-c span');
      const q = (z) => d.querySelector(z), bar = q('.vid-b'), r = (this.r = q('input')); this.ui = { pp: q('.pp path'), so: q('.so path'), sub: q('.vid-u'), tm: q('.tm'), du: q('.du') };
      ['click', 'dblclick'].forEach((n) => bar.addEventListener(n, (e) => e.stopPropagation()));
      q('.pp').addEventListener('click', (e) => { e.currentTarget.blur(); this.toggle(); }); q('.so').addEventListener('click', (e) => { e.currentTarget.blur(); this.sound(); });
      r.addEventListener('input', () => { this.drag = true; this.seek(+r.value); }); r.addEventListener('change', () => { this.drag = false; r.blur(); });
      d.addEventListener('click', (e) => { e.stopPropagation(); this.toggle(); });
      this.on = (e) => { if (e.origin !== ORG || !this.f || e.source !== this.f.contentWindow) return; let m; try { m = JSON.parse(e.data); } catch { return; } this.info(m); };
    }
    load() {
      if (this.f || this.v || this.busy) return; const run = (this.busy = {});
      this.find().then((src) => { if (this.busy !== run) return; this.busy = null; if (src) this.local(src); else { this.tube(); if (this.want) this.play(); } });
    }
    key(k) { k = k.toLowerCase(); if (k === 'm') this.sound(); if (k === 'p') this.toggle(); }
    ready() { this.pause(); this.done = false; this.free = false; this.prev = undefined; this.t = this.o.start; if (this.v) this.v.currentTime = this.a; else this.cmd('seekTo', this.o.start, true); this.draw(); this.load(); }
    atEnd(b) { this.pause(); this.done = true; this.t = b; }
    toggle() { this.want ? this.pause() : this.play(); }
    seek(t) { this.free = true; this.done = false; this.prev = t; this.t = t; if (this.v) this.v.currentTime = t; else this.cmd('seekTo', t, true); this.draw(); }
    draw() {
      const L = WEB ? this.o.start : 0, D = WEB ? this.o.end - L : (this.v ? this.v.duration : this.d) || 0, r = this.r; let t = this.v && !this.drag ? this.v.currentTime : this.t;
      if (WEB) t = Math.min(Math.max(t, L), this.o.end); else if (D && +r.max !== D) r.max = D;
      if (this.o.subs) { const n = t - (this.v ? this.a : this.o.start) + 0.1, s = this.o.subs.filter((x) => x[0] <= n).pop(), x = s ? s[1] : ''; if (x !== this.line) { this.line = x; this.ui.sub.textContent = x; } }
      if (!this.drag) r.value = t; r.style.setProperty('--p', (D ? (t - L) / D * 100 : 0) + '%'); this.ui.tm.textContent = mmss(t - L); this.ui.du.textContent = mmss(D);
      this.ui.pp.setAttribute('d', this.want ? ICON.pause : ICON.play); this.ui.so.setAttribute('d', this.mute ? ICON.off : ICON.on); this.el.classList.toggle('paused', !this.want);
    }
    // The simple localhost server cannot seek inside a file, so over http the file is read whole first.
    async find() {
      if (WEB) return null;
      if (this.src) return this.src;
      for (const x of ['mp4', 'webm', 'm4v', 'mov']) { const u = `video/${this.o.file}.${x}`;
        if (location.protocol === 'file:') { if (await new Promise((r) => { const v = document.createElement('video'); v.onloadedmetadata = () => r(true); v.onerror = () => r(false); v.src = u; })) return (this.src = u); continue; }
        try { const h = await fetch(u, { method: 'HEAD' }); if (h.ok) return (this.src = URL.createObjectURL(await (await fetch(u)).blob())); } catch { /* try the next one */ } }
      return null;
    }
    local(src) {
      const v = (this.v = document.createElement('video')), o = this.o; v.muted = this.mute; v.playsInline = true; v.preload = 'auto';
      let a = o.start, b = o.end; v.onloadedmetadata = () => { if (v.duration < b) { a = this.a = 0; b = Infinity; } v.currentTime = a; v.playbackRate = o.rate || 1; if (this.want) v.play().catch(() => {}); }; // a file that is already cut plays whole
      v.onplaying = () => this.cover.classList.add('off'); v.ontimeupdate = () => { const n = v.currentTime; if (o.hold) { if (this.want && !this.drag && (this.prev ?? a) < b && n >= b) { this.atEnd(b); v.currentTime = b; } this.prev = n; } else if (!this.free && n >= b) v.currentTime = a; this.draw(); };
      v.onseeked = () => { if (o.hold) this.cover.classList.add('off'); this.draw(); }; this.a = a; v.onended = () => { if (o.hold) return this.atEnd(v.duration); v.currentTime = a; v.play().catch(() => {}); };
      v.onerror = () => { if (this.v !== v) return; v.remove(); this.v = null; this.tube(); if (this.want) this.play(); };
      v.src = src; this.el.querySelector('.vid-f').appendChild(v);
    }
    tube() {
      if (this.f) return; const o = this.o, f = (this.f = document.createElement('iframe'));
      f.allow = 'autoplay; encrypted-media'; f.tabIndex = -1; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = `${ORG}/embed/${o.id}?enablejsapi=1&controls=0&disablekb=1&fs=0&rel=0&iv_load_policy=3&playsinline=1&mute=1&start=${Math.floor(o.start)}${WEB ? '&end=' + Math.ceil(o.end) : ''}&origin=${encodeURIComponent(location.origin)}`;
      window.addEventListener('message', this.on); this.el.querySelector('.vid-f').appendChild(f); this.msg.textContent = '';
      this.poll = setInterval(() => this.ok ? clearInterval(this.poll) : f.contentWindow && f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', ORG), 250);
      // YouTube may play an ad first: the clip's own time stands still, so let clicks through to its Skip button until it moves again
      this.mv = Date.now(); this.watch = setInterval(() => { this.ad(this.ok && this.want && Date.now() - this.mv > 1500); }, 400);
      this.late = setTimeout(() => { if (!this.ok) this.fail(); }, 9000);
    }
    ad(on) { if (on === !!this.isAd) return; this.isAd = on; this.el.classList.toggle('ad', on); if (!on && document.activeElement === this.f) { this.f.blur(); window.focus(); } } // give the keyboard back to the deck
    noCC() { this.cmd('unloadModule', 'captions'); this.cmd('setOption', 'captions', 'track', {}); }
    fail() { this.msg.innerHTML = `Video butuh internet<br><small>youtu.be/${this.o.id}</small>`; }
    cmd(func, ...args) { if (this.f && this.f.contentWindow) this.f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), ORG); }
    info(m) {
      if (m.event === 'onError') return this.fail();
      if (!this.ok) { this.ok = true; clearTimeout(this.late); this.cmd('mute'); if (this.want) this.play(); else this.cmd('pauseVideo'); if (this.o.hold) this.cover.classList.add('off'); }
      const i = m.info; if (!i || typeof i !== 'object') return;
      if (typeof i.playerState === 'number') this.st = i.playerState;
      if (i.playerState === 1) { this.cover.classList.add('off'); this.msg.textContent = ''; if (!this.want) this.cmd('pauseVideo'); else if (this.o.rate) this.cmd('setPlaybackRate', this.o.rate); }
      if (i.playerState === 0 && this.want) this.o.hold ? this.atEnd(this.d || this.t) : this.again();
      if (i.duration) this.d = i.duration;
      if (typeof i.currentTime === 'number' && Math.abs(i.currentTime - (this.ct || 0)) > 0.01) { this.ct = i.currentTime; this.mv = Date.now(); if (this.want && (this.cc = (this.cc || 0) + 1) < 25) this.noCC(); }
      if (typeof i.currentTime === 'number') { if (!this.drag) this.t = i.currentTime; this.draw(); const n = i.currentTime, b = this.o.end;
        if (this.o.hold) { if (this.want && !this.drag && (this.prev ?? this.o.start) < b && n >= b) this.atEnd(b); this.prev = n; } else if (!this.free && this.want && b && n >= b) this.again(); }
    }
    again() { const n = Date.now(); if (n - (this.last || 0) < 1500) return; this.last = n; this.cmd('seekTo', this.o.start, true); this.cmd('playVideo'); }
    play() { this.want = true; this.mv = Date.now(); this.cc = 0; if (this.done) { this.done = false; const a = this.v ? this.a : this.o.start; this.prev = this.t = a; if (this.v) this.v.currentTime = a; else this.cmd('seekTo', a, true); } this.draw(); this.load(); if (this.v) return void this.v.play().catch(() => {}); if (!this.f) return; this.cmd('playVideo'); clearInterval(this.push); let n = 0; this.push = setInterval(() => { if (!this.want || this.st === 1 || ++n > 40) return clearInterval(this.push); if (this.st !== 3) this.cmd('playVideo'); }, 500); }
    pause() { this.want = false; this.draw(); if (this.v) this.v.pause(); this.cmd('pauseVideo'); }
    sound() { this.mute = !this.mute; this.cc = 0; if (this.v) this.v.muted = this.mute; this.cmd(this.mute ? 'mute' : 'unMute'); this.draw(); }
    drop() { this.want = false; this.free = false; this.drag = false; this.done = false; this.prev = undefined; this.t = 0; this.busy = null; if (this.v) { const v = this.v; this.v = null; v.pause(); v.removeAttribute('src'); v.remove(); } this.ok = false; this.cc = 0; clearInterval(this.watch); this.ad(false); this.st = -1; this.mute = true; clearInterval(this.push); clearInterval(this.poll); clearTimeout(this.late); window.removeEventListener('message', this.on); if (this.f) this.f.remove(); this.f = null; this.cover.classList.remove('off'); this.msg.textContent = ''; }
  }
  window.Clip = Clip;
  const slide = (id, o) => Deck.register(id, {
    enter(el, c) { if (!c.v) c.v = new Clip(el.querySelector('.mount'), o); o.hold ? c.v.ready() : c.v.play(); },
    leave(el, c) { c.v.drop(); },
    key(k, el, c) { c.v.key(k); },
  });
  slide('zoom-chip', { file: 'zoom-chip', id: 'Fxv3JoS1uY8', start: 53, end: 166, hold: true, rate: 1.5, credit: 'NISE Network' });
  /* Subtitle video/komputer-potong.mp4: [detik mulai, teks]; tiap baris tampil sampai baris berikutnya */
  const SUB = [
    [0, 'Diperkirakan sudah lebih dari 100 miliar manusia pernah hidup,'],
    [4.5, 'dan menurut saya, komputer adalah penemuan manusia yang paling keren.'],
    [8.6, 'Beberapa bulan terakhir saya membangun komputer yang sangat sederhana ini,'],
    [11.6, 'supaya saya bisa menjelaskan dasar-dasar cara kerja komputer.'],
    [16.1, 'Kalau belum menonton video saya yang lain, ini mungkin tampak rumit.'],
    [19.6, 'Tapi kalau dipecah menjadi bagian-bagian kecil, ternyata cukup sederhana.'],
    [23.7, 'Memahami dasar-dasar elektronika ini penting,'],
    [26.7, 'karena setelah ini kami akan membuat neuron buatan'],
    [29.6, 'dan kehidupan nonbiologis,'],
    [31.4, 'sambil menuju kesadaran manusia yang nonbiologis.'],
    [35.4, 'Semua orang sebaiknya tahu cara membuat komputer dari tingkat transistor,'],
    [38.5, 'jadi silakan bagikan video ini.'],
    [39.9, 'Komputer ini ditenagai baterai 5 volt 2 ampere.'],
    [43.5, 'Di multimeter terlihat arusnya hanya sedikit di atas 1 ampere.'],
    [47.4, 'Komputer ini dirakit di atas 32 breadboard ukuran penuh'],
    [50.3, 'dan memakai sekitar 962 transistor NPN.'],
  ];
  slide('komputer', { file: 'komputer-potong', id: '_eo8l7HP-9U', start: 11.3, end: 65.75, hold: true, subs: SUB, subMid: true, title: 'Komputer dari 962 transistor', credit: 'Global Science Network' });
})();
