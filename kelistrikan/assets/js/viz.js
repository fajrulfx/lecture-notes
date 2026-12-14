/* Shared drawing helpers for the 2D slides (canvas).
   Viz.scope(g, box, opts) draws a 1-phase voltage trace in the deck style.
   Viz.slider(...) builds a styled range control. */
window.Viz = (function () {
  const TAU = Math.PI * 2;
  const C = {
    ink: '#1f2328', soft: '#6B7280', line: '#E5E7EB', axis: '#9CA3AF',
    maroon: '#A31F34', R: '#D7263D', S: '#E8A317', T: '#1F6FD1', N: '#6B7280',
    power: '#E8A317', volt: '#D7263D',
  };

  /* box = {x, y, w, h}. opts:
     cycles      – how many cycles fit in the window
     phase(u)    – function returning value in [-1,1] for u in [0,1] (default sine)
     cursorU     – where to draw the "now" dot (0..1), null for none
     labels      – true draws ±311 V / 0 V
     color, width
     fill        – fill under curve with this rgba
     scrollFrom  – if set, draw only up to cursor (trace being written) */
  function scope(g, box, o) {
    o = Object.assign({ labels: true, color: C.volt, width: 5, cursorU: null }, o);
    const { x, y, w, h } = box;
    const cy = y + h / 2, amp = h * 0.42;
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = C.line; g.lineWidth = 2;
    [-1, 1].forEach((v) => { g.beginPath(); g.moveTo(x, cy - v * amp); g.lineTo(x + w, cy - v * amp); g.stroke(); });
    g.strokeStyle = C.axis; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + w, cy); g.stroke();
    if (o.labels) {
      g.fillStyle = C.soft; g.font = '500 22px Inter'; g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText('+311 V', x - 14, cy - amp); g.fillText('0 V', x - 14, cy); g.fillText('−311 V', x - 14, cy + amp);
    }
    const f = o.fn || ((u) => Math.sin(TAU * u * (o.cycles || 2)));
    const end = o.traceTo != null ? o.traceTo : 1;
    const N = 500;
    if (o.fill) {
      g.fillStyle = o.fill; g.beginPath(); g.moveTo(x, cy);
      for (let i = 0; i <= N * end; i++) { const u = i / N; g.lineTo(x + u * w, cy - f(u) * amp); }
      g.lineTo(x + end * w, cy); g.closePath(); g.fill();
    }
    g.strokeStyle = o.color; g.lineWidth = o.width; g.beginPath();
    for (let i = 0; i <= N * end; i++) { const u = i / N; const py = cy - f(u) * amp; i ? g.lineTo(x + u * w, py) : g.moveTo(x, py); }
    g.stroke();
    if (o.cursorU != null) {
      const u = o.cursorU, px = x + u * w, py = cy - f(u) * amp;
      g.strokeStyle = 'rgba(31,35,40,.25)'; g.lineWidth = 2; g.setLineDash([6, 8]);
      g.beginPath(); g.moveTo(px, y); g.lineTo(px, y + h); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#fff'; g.strokeStyle = o.color; g.lineWidth = 5;
      g.beginPath(); g.arc(px, py, 12, 0, TAU); g.fill(); g.stroke();
    }
    g.restore();
    return { cy, amp };
  }

  /* Build a slider: returns {el, input, set(v)} — label + range + value readout */
  function slider({ label, min, max, step, value, format, onInput }) {
    const el = document.createElement('label');
    el.className = 'vslider';
    el.innerHTML = `<span class="vs-name">${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><span class="vs-val"></span>`;
    const input = el.querySelector('input'), out = el.querySelector('.vs-val');
    const upd = () => {
      const v = +input.value;
      input.style.setProperty('--fill', ((v - min) / (max - min) * 100) + '%');
      onInput && onInput(v);
      out.innerHTML = format ? format(v) : v;
    };
    input.addEventListener('input', upd);
    ['pointerdown', 'click'].forEach((ev) => input.addEventListener(ev, (e) => e.stopPropagation()));
    // drop focus after dragging so the arrow keys / clicker keep changing slides
    input.addEventListener('change', () => input.blur());
    upd();
    return { el, input, set(v) { input.value = v; upd(); } };
  }

  return { TAU, C, scope, slider };
})();
