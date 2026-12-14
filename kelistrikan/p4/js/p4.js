/* P4 · Generator dan Listrik AC/DC — slide behaviour.
   - data-wave paths: sine (or |sine|) curves drawn from their attribute
   - #gelombang-ac, #gen-ac-dc : a dot runs along the waveform
   - #kuis-ac-dc : click a card to reveal AC / DC */
(function () {
  const TAU = Math.PI * 2;

  // "x0,x1,cy,amp,cycles[,abs]" → path d
  function wave(spec) {
    const [x0, x1, cy, amp, cyc, abs] = spec.split(',');
    const f = (u) => { const v = Math.sin(TAU * u * +cyc); return abs ? Math.abs(v) : v; };
    const N = 240, pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      pts.push(`${(+x0 + u * (x1 - x0)).toFixed(1)},${(cy - f(u) * amp).toFixed(1)}`);
    }
    return { d: 'M' + pts.join(' L'), at: (u) => [+x0 + u * (x1 - x0), cy - f(u) * amp, f(u)] };
  }

  const waves = new Map();
  document.querySelectorAll('path[data-wave]').forEach((p) => {
    const w = wave(p.dataset.wave);
    p.setAttribute('d', w.d);
    waves.set(p, w);
  });

  /* dots that travel along the curves of a slide */
  function runner(id, period, onTick) {
    Deck.register(id, {
      enter(el, c) {
        c.t = 0;
        c.pairs = [...el.querySelectorAll('path[data-wave]')].map((p, i) => [waves.get(p), el.querySelectorAll('.wdot')[i]]);
        c.pairs.forEach(([, d]) => { d.style.display = ''; });
      },
      frame(t, dt, el, c) {
        if (!c.pairs) return;
        c.t = (c.t + dt / period) % 1;
        c.pairs.forEach(([w, d]) => {
          const [x, y, v] = w.at(c.t);
          d.setAttribute('cx', x); d.setAttribute('cy', y);
          if (onTick) onTick(el, v);
        });
      },
    });
  }

  // slide 25: highlight "arus ke satu arah" / "arus berbalik arah" with the sign of the voltage
  runner('gelombang-ac', 6, (el, v) => {
    el.querySelector('.lbl.up').style.fontWeight = v > 0.05 ? 700 : 400;
    el.querySelector('.lbl.dn').style.fontWeight = v < -0.05 ? 700 : 400;
  });
  runner('gen-ac-dc', 6);

  // slide 31: AC atau DC? — click (or press 1–8) to reveal, R resets
  Deck.register('kuis-ac-dc', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      c.cards = [...el.querySelectorAll('.quiz button')];
      c.cards.forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); reveal(b, !b.classList.contains('open')); }));
    },
    key(k, el, c) {
      if (/^[1-8]$/.test(k)) reveal(c.cards[+k - 1], true);
      else if (k === 'r' || k === 'R') c.cards.forEach((b) => reveal(b, false));
    },
  });
  function reveal(b, on) {
    const a = b.querySelector('.ans');
    b.classList.toggle('open', on);
    a.classList.toggle('ac', on && b.dataset.a === 'ac');
    a.classList.toggle('dc', on && b.dataset.a === 'dc');
    a.textContent = on ? b.dataset.a.toUpperCase() : 'AC / DC ?';
  }
})();
