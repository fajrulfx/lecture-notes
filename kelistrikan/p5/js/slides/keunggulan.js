/* Slides 17–19 · Keunggulan listrik 3 fasa.
   17 #keunggulan : the three advantages.
   (18 #k-daya lives in cnc-cut.js — same content as #13.)
   20 #k-arus     : calculation for the 15 kW soal (#k-soal) + cable illustration. */
(function () {
  const TAU = Math.PI * 2;
  const COL = { R: '#D7263D', S: '#E8A317', T: '#1F6FD1', N: '#8A9099' };

  /* ================= 17 · list ================= */
  const ICONS = [
    // flat line over pulses
    `<svg viewBox="0 0 120 80"><path d="M6 70 C 20 70 20 18 34 18 C 48 18 48 70 62 70 C 76 70 76 18 90 18 C 104 18 104 70 114 70" fill="none" stroke="#D1D5DB" stroke-width="6" stroke-linecap="round"/><path d="M6 32 H114" stroke="#A31F34" stroke-width="8" stroke-linecap="round"/></svg>`,
    // one thick wire vs three thin wires
    `<svg viewBox="0 0 120 80"><circle cx="30" cy="40" r="24" fill="#C87533"/><circle cx="30" cy="40" r="24" fill="none" stroke="#8A5226" stroke-width="3"/><circle cx="82" cy="22" r="11" fill="${COL.R}"/><circle cx="104" cy="40" r="11" fill="${COL.S}"/><circle cx="82" cy="58" r="11" fill="${COL.T}"/></svg>`,
    // rotating arrow around a rotor
    `<svg viewBox="0 0 120 80"><circle cx="60" cy="40" r="20" fill="#3a4a63"/><path d="M60 6 A 34 34 0 1 1 26 40" fill="none" stroke="#A31F34" stroke-width="7" stroke-linecap="round"/><path d="M26 40 l-10 -12 M26 40 l12 -9" stroke="#A31F34" stroke-width="7" stroke-linecap="round"/></svg>`,
  ];
  const ITEMS = ['Daya stabil', 'Arus listrik per kabel lebih kecil', 'Gerakan motor listrik lebih stabil'];

  Deck.register('keunggulan', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      el.querySelector('.mount').innerHTML = `<div class="bar"></div>
        <div class="kg-wrap">
          <h2 class="kg-title">Keunggulan listrik 3 fasa</h2>
          <ol class="kg-list">
            ${ITEMS.map((t, i) => `<li><span class="kg-num">${i + 1}</span><span class="kg-ico">${ICONS[i]}</span><span class="kg-txt">${t}</span></li>`).join('')}
          </ol>
        </div>`;
    },
  });

  /* ================= 20 · perhitungan arus (soal di #k-soal) ================= */
  const V = 220, P = 15000;
  const I1 = P / V, I3 = P / 3 / V;
  const fr = (n, d) => `<span class="ka-fr"><span>${n}</span><span>${d}</span></span>`;

  function shade(hex, k) {           // k<0 darker, k>0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  // one insulated cable, stripped at the right end, copper strands on the end face
  function cable(g, x0, x1, y, d, col, I, flow) {
    const strip = d * 0.9, xs = x1 - strip, r = d / 2, rc = r * 0.66;
    // shadow
    g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse((x0 + xs) / 2, y + r + 14, (xs - x0) / 2, 7, 0, 0, TAU); g.fill();
    // sheath
    let gr = g.createLinearGradient(0, y - r, 0, y + r);
    gr.addColorStop(0, shade(col, -0.25)); gr.addColorStop(0.22, shade(col, 0.35)); gr.addColorStop(0.45, col);
    gr.addColorStop(1, shade(col, -0.45));
    g.fillStyle = gr; g.fillRect(x0, y - r, xs - x0, d);
    // current pulses travelling along the sheath (speed ∝ current)
    g.save(); g.beginPath(); g.rect(x0, y - r, xs - x0, d); g.clip();
    const sp = 150, off = (flow * I * 7) % sp;
    for (let x = x0 - sp + off; x < xs + sp; x += sp) {
      const rg = g.createRadialGradient(x, y, 0, x, y, d * 0.55);
      rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, d * 0.55, r, 0, 0, TAU); g.fill();
    }
    g.restore();
    // copper core
    gr = g.createLinearGradient(0, y - rc, 0, y + rc);
    gr.addColorStop(0, '#8A4B1F'); gr.addColorStop(0.25, '#F3B37A'); gr.addColorStop(0.5, '#C9783A'); gr.addColorStop(1, '#6E3A16');
    g.fillStyle = gr; g.fillRect(xs, y - rc, strip, rc * 2);
    // sheath cut face
    g.fillStyle = shade(col, -0.35); g.beginPath(); g.ellipse(xs, y, r * 0.26, r, 0, 0, TAU); g.fill();
    g.fillStyle = '#B5652C'; g.beginPath(); g.ellipse(xs, y, rc * 0.26, rc, 0, 0, TAU); g.fill();
    // copper end face with strands
    g.fillStyle = '#7A4119'; g.beginPath(); g.ellipse(x1, y, rc * 0.3, rc, 0, 0, TAU); g.fill();
    const sr = Math.max(2.2, rc / 4.2);
    g.save(); g.beginPath(); g.ellipse(x1, y, rc * 0.3, rc * 0.96, 0, 0, TAU); g.clip();
    for (let yy = -rc; yy <= rc; yy += sr * 1.75) {
      for (let k = -1; k <= 1; k++) {
        const xx = x1 + k * sr * 0.5 + ((Math.round(yy / (sr * 1.75)) & 1) ? sr * 0.25 : 0);
        g.fillStyle = '#E59A5C'; g.beginPath(); g.ellipse(xx, y + yy, sr * 0.3, sr * 0.8, 0, 0, TAU); g.fill();
      }
    }
    g.restore();
    // amp tag on the cable
    const txt = `${Math.round(I)} A`;
    g.font = '800 30px Inter'; const tw = g.measureText(txt).width + 30, th = 46;
    const tx = x0 + (xs - x0) * 0.42 - tw / 2;
    g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.roundRect(tx, y - th / 2, tw, th, th / 2); g.fill();
    g.fillStyle = '#1f2328'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, tx + tw / 2, y + 1);
  }

  Deck.register('k-arus', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      const n = (v) => v.toLocaleString('id-ID');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><span class="kg-badge">2</span><h2>Arus listrik per kabel lebih kecil</h2></div>
        <div class="plate ka-card" style="left:80px;">
          <span class="kd-chip one">1 fasa</span>
          <div class="ka-calc">
            <div class="ka-row"><i>I</i><s>=</s>${fr('<i>P</i>', '<i>V</i>')}<s>=</s>${fr(`${n(P)} W`, `${V} V`)}<s>≈</s><b>${Math.round(I1)} A</b></div>
          </div>
          <canvas class="ka-cv"></canvas>
        </div>
        <div class="plate ka-card" style="left:980px;">
          <span class="kd-chip"><i style="background:${COL.R}"></i><i style="background:${COL.S}"></i><i style="background:${COL.T}"></i>3 fasa</span>
          <div class="ka-calc">
            <div class="ka-row"><i>P</i><sub>fasa</sub><s>=</s>${fr(`${n(P)} W`, '3')}<s>=</s><span>${n(P / 3)} W</span></div>
            <div class="ka-row"><i>I</i><s>=</s>${fr(`${n(P / 3)} W`, `${V} V`)}<s>≈</s><b>${Math.round(I3)} A</b><small>per kabel</small></div>
          </div>
          <canvas class="ka-cv"></canvas>
        </div>`;
      c.cvs = [...m.querySelectorAll('.ka-cv')];
      c.flow = 0;
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      c.flow += dt;
      const dia = (I) => 12 * Math.sqrt(I);              // copper area ∝ current
      const sets = [
        [{ c: COL.R, I: I1 }, { c: COL.N, I: I1 }],
        [{ c: COL.R, I: I3 }, { c: COL.S, I: I3 }, { c: COL.T, I: I3 }],
      ];
      c.cvs.forEach((cv, k) => {
        const { g, w, h } = Deck.util.canvas(cv);
        g.clearRect(0, 0, w, h);
        const ws = sets[k], gap = k ? 104 : 150, yc = h / 2;
        ws.forEach((wr, i) => cable(g, -10, w - 90, yc + (i - (ws.length - 1) / 2) * gap, dia(wr.I), wr.c, wr.I, c.flow));
      });
    },
  });
})();
