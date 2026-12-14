/* Slide 10 · Kipas angin dengan listrik 1 fasa.
   The motor's push follows power p ∝ sin² (pulses twice per cycle).
   Between pushes the blades coast on inertia, so their speed barely changes.
   Toggle "diperlambat" (1 Hz) vs "nyata" (50 Hz). Click the fan to pause. */
(function () {
  const TAU = Math.PI * 2;
  const K = 1, J = 0.066, CD = 0.0089;     // push gain, inertia, air drag (ω²)
  const WINDOW = 2.0;

  function fanSVG() {
    const spokes = Array.from({ length: 24 }, (_, i) => {
      const a = i / 24 * TAU;
      return `<line x1="${300 + 70 * Math.cos(a)}" y1="${300 + 70 * Math.sin(a)}" x2="${300 + 262 * Math.cos(a)}" y2="${300 + 262 * Math.sin(a)}"/>`;
    }).join('');
    const blade = (deg) => `<path transform="rotate(${deg} 300 300)" d="M300 300 C 270 230, 250 120, 300 70 C 360 60, 395 140, 372 210 C 352 262, 322 290, 300 300 Z"/>`;
    return `<svg class="fan" viewBox="0 0 600 900" width="600" height="900">
      <rect x="280" y="560" width="40" height="250" rx="10" fill="#C9CED4"/>
      <ellipse cx="300" cy="830" rx="170" ry="40" fill="#D7DBE0"/>
      <ellipse cx="300" cy="818" rx="170" ry="40" fill="#E9EBEE"/>
      <circle cx="300" cy="300" r="270" fill="#F5F6F8" stroke="#C9CED4" stroke-width="8"/>
      <g class="f-blades" fill="#7FB3E6" fill-opacity=".85" stroke="#4E86C4" stroke-width="3">
        ${blade(0)}${blade(120)}${blade(240)}
      </g>
      <g stroke="#B7BCC3" stroke-width="3" opacity=".9">${spokes}</g>
      <circle cx="300" cy="300" r="262" fill="none" stroke="#B7BCC3" stroke-width="5"/>
      <circle cx="300" cy="300" r="170" fill="none" stroke="#C9CED4" stroke-width="3"/>
      <circle class="f-motor" cx="300" cy="300" r="62" fill="#3a4a63"/>
      <circle cx="300" cy="300" r="62" fill="none" stroke="#E8A317" stroke-width="10" class="f-ring" opacity="0"/>
      <g class="f-push" fill="none" stroke="#E8A317" stroke-width="14" stroke-linecap="round" opacity="0">
        <path d="M 300 205 A 95 95 0 0 1 395 300"/><path d="M395 300 l -22 -16 M395 300 l 16 -22" />
        <path d="M 300 395 A 95 95 0 0 1 205 300"/><path d="M205 300 l 22 16 M205 300 l -16 22" />
      </g>
      <circle cx="300" cy="300" r="20" fill="#E5E7EB"/>
    </svg>`;
  }

  Deck.register('kipas', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><h2>Gerakan Kipas Angin</h2></div>
        <div class="plate" style="position:absolute; left:120px; top:210px; width:1040px; height:640px;">
          <canvas class="full"></canvas>
          <div style="position:absolute; left:34px; top:22px; display:flex; gap:34px;">
            <span class="legend" style="color:#E8A317"><i></i>dorongan motor</span>
          </div>
        </div>
        <div class="kp-fan" data-click style="position:absolute; left:1230px; top:150px; width:600px; height:900px;">${fanSVG()}</div>
        <div style="position:absolute; left:120px; top:888px; display:flex; gap:20px; align-items:center;">
          <div class="seg" role="radiogroup">
            <button data-f="1" aria-checked="true">Diperlambat</button>
            <button data-f="50" aria-checked="false">Kecepatan nyata · 50 Hz</button>
          </div>
        </div>`;
      c.fe = 1; c.ph = 0; c.w = 7.5; c.ang = 0; c.simT = 0; c.hist = []; c.playing = true;
      m.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation(); b.blur();
        c.fe = +b.dataset.f; c.hist = [];
        m.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-checked', x === b));
      }));
      m.querySelector('.kp-fan').addEventListener('click', (e) => { e.stopPropagation(); c.playing = !c.playing; });
      c.cv = m.querySelector('canvas');
      c.q = (s) => m.querySelector(s);
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      let p = 0;
      if (c.playing) {
        const n = Math.max(1, Math.ceil(dt * c.fe * 60)), h = dt / n;
        for (let i = 0; i < n; i++) {
          c.ph += c.fe * h; c.simT += h;
          const v = Math.sin(TAU * c.ph); p = v * v;
          c.w += (K * p - CD * c.w * c.w) / J * h;
          c.hist.push([c.simT, p, c.w]);
        }
        c.ang += c.w * dt;
      } else { const v = Math.sin(TAU * c.ph); p = v * v; }
      while (c.hist.length && c.hist[0][0] < c.simT - WINDOW) c.hist.shift();

      // fan
      c.q('.f-blades').setAttribute('transform', `rotate(${(c.ang * 180 / Math.PI) % 360} 300 300)`);
      const showPush = c.fe < 10;                       // at 50 Hz pushes are too fast to see as separate
      c.q('.f-push').setAttribute('opacity', showPush ? Math.max(0, (p - 0.15) / 0.85).toFixed(2) : 0.55);
      c.q('.f-ring').setAttribute('opacity', showPush ? p.toFixed(2) : 0.5);

      // graph
      const { g, w, h: H } = Deck.util.canvas(c.cv);
      g.clearRect(0, 0, w, H);
      const L = 40, Rr = w - 30;
      const py0 = 100, py1 = H - 60;
      const X = (tt) => Rr - (c.simT - tt) / WINDOW * (Rr - L);
      g.strokeStyle = '#E5E7EB'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(L, py0); g.lineTo(Rr, py0); g.stroke();
      g.strokeStyle = '#9CA3AF';
      g.beginPath(); g.moveTo(L, py1); g.lineTo(Rr, py1); g.stroke();
      if (!c.hist.length) return;
      g.lineJoin = 'round';
      // push (power) — filled pulses
      g.beginPath(); g.moveTo(X(c.hist[0][0]), py1);
      c.hist.forEach(([tt, pp]) => g.lineTo(X(tt), py1 - pp * (py1 - py0)));
      g.lineTo(X(c.hist[c.hist.length - 1][0]), py1); g.closePath();
      g.fillStyle = 'rgba(232,163,23,.28)'; g.fill();
      g.beginPath(); c.hist.forEach(([tt, pp], i) => { const x = X(tt), y = py1 - pp * (py1 - py0); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.strokeStyle = '#E8A317'; g.lineWidth = c.fe > 10 ? 2 : 5; g.stroke();
      g.fillStyle = '#9CA3AF'; g.font = '500 22px Inter'; g.textAlign = 'left';
      g.fillText('0', L + 6, py1 - 10);
    },
  });
})();
