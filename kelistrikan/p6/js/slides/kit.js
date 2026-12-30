/* Drawing kit for the P6 deck (SVG, 1920 × 1080 stage).
   Colour code, same on every slide:
     amber  = arus yang membawa tenaga
     blue   = sinyal / informasi
     red    = kabel plus,  dark grey = kabel minus
   Dots move from + to − (arah arus). */
window.Kit = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const COL = { cur: '#F2A900', sig: '#1F6FD1', plus: '#D7263D', minus: '#4B5563', ink: '#1f2328', soft: '#6B7280', maroon: '#A31F34', ok: '#2E9B47' };
  const f1 = (v) => Math.round(v * 10) / 10;
  let uid = 0;
  const id = (p) => p + (++uid);

  /* ---- gradients shared by all drawings (one hidden svg in the page) ---- */
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="k-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b939d"/><stop offset=".3" stop-color="#f1f3f5"/><stop offset=".55" stop-color="#c3c9d0"/><stop offset="1" stop-color="#78808a"/></linearGradient>
    <linearGradient id="k-metal-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset=".5" stop-color="#b9c0c8"/><stop offset="1" stop-color="#7f8791"/></linearGradient>
    <linearGradient id="k-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a515b"/><stop offset=".12" stop-color="#343a43"/><stop offset="1" stop-color="#1b1f25"/></linearGradient>
    <linearGradient id="k-dark-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b1f25"/><stop offset=".3" stop-color="#4a515b"/><stop offset="1" stop-color="#16191e"/></linearGradient>
    <linearGradient id="k-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde2"/></linearGradient>
    <linearGradient id="k-body-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ced5"/><stop offset=".25" stop-color="#ffffff"/><stop offset=".7" stop-color="#e6e9ed"/><stop offset="1" stop-color="#b4bbc4"/></linearGradient>
    <linearGradient id="k-copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c79c"/><stop offset=".45" stop-color="#c87533"/><stop offset="1" stop-color="#7d431a"/></linearGradient>
    <linearGradient id="k-maroon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c5384f"/><stop offset="1" stop-color="#8a1629"/></linearGradient>
    <linearGradient id="k-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fc26b"/><stop offset="1" stop-color="#217a37"/></linearGradient>
    <linearGradient id="k-beige" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e8c9"/><stop offset=".5" stop-color="#e2c795"/><stop offset="1" stop-color="#b08f58"/></linearGradient>
    <linearGradient id="k-pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f7a4d"/><stop offset="1" stop-color="#125536"/></linearGradient>
    <linearGradient id="k-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".5" stop-color="#e3ebf3" stop-opacity=".55"/><stop offset="1" stop-color="#b8c5d3" stop-opacity=".7"/></linearGradient>
    <radialGradient id="k-dot"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#F2A900"/><stop offset="1" stop-color="#c98500"/></radialGradient>
    <radialGradient id="k-dots"><stop offset="0" stop-color="#d9ebff"/><stop offset=".45" stop-color="#2f82e6"/><stop offset="1" stop-color="#1657ab"/></radialGradient>
    <radialGradient id="k-glow"><stop offset="0" stop-color="#ffdf80" stop-opacity=".95"/><stop offset=".4" stop-color="#ffc83d" stop-opacity=".45"/><stop offset="1" stop-color="#ffb300" stop-opacity="0"/></radialGradient>
    <radialGradient id="k-glow-r"><stop offset="0" stop-color="#ff8a94" stop-opacity=".95"/><stop offset=".4" stop-color="#ff4a5c" stop-opacity=".4"/><stop offset="1" stop-color="#ff2b40" stop-opacity="0"/></radialGradient>
    <radialGradient id="k-glow-b"><stop offset="0" stop-color="#9ccbff" stop-opacity=".95"/><stop offset=".4" stop-color="#4a9bff" stop-opacity=".4"/><stop offset="1" stop-color="#1f6fd1" stop-opacity="0"/></radialGradient>
    <filter id="k-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#0f172a" flood-opacity=".2"/></filter>
    <filter id="k-sh-s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0f172a" flood-opacity=".25"/></filter>
    <filter id="k-blur"><feGaussianBlur stdDeviation="14"/></filter>
  </defs></svg>`;
  document.body.insertAdjacentHTML('beforeend', defs);

  /* a full-stage svg inside a slide's mount */
  function stage(el, inner, head) {
    const m = el.querySelector('.mount');
    m.innerHTML = `<div class="bar"></div>${head ? `<div class="vhead"><h2>${head}</h2></div>` : ''}
      <svg class="ks" viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="${NS}">${inner}</svg>`;
    return m.querySelector('svg.ks');
  }
  const darken = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  /* insulated wire */
  const wire = (d, color, w = 14, cls = '') => `<g class="k-wire ${cls}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" stroke="${darken(color, 0.68)}" stroke-width="${w}"/><path d="${d}" stroke="${color}" stroke-width="${w - 4}"/>
    <path d="${d}" stroke="#fff" stroke-opacity=".28" stroke-width="${f1(w * 0.18)}" transform="translate(0 ${f1(-w * 0.16)})"/></g>`;

  /* dots that travel along a path. flow.move(dt, speed px/s, alpha) */
  class Flow {
    constructor(svg, d, o = {}) {
      o = Object.assign({ gap: 62, r: 8.5, kind: 'k-dot', before: null }, o);
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
      this.len = p.getTotalLength();
      this.N = Math.max(2, Math.ceil(this.len / 4));
      this.pts = Array.from({ length: this.N + 1 }, (_, i) => { const q = p.getPointAtLength(this.len * i / this.N); return [q.x, q.y]; });
      const n = Math.max(1, Math.ceil(this.len / o.gap));
      this.n = n; this.gap = o.gap; this.a = -1;
      // phase in px; end:true counts it from the end of the path (for wires that merge)
      this.off = (((o.phase || 0) + (o.end ? this.len : 0)) % o.gap + o.gap) % o.gap;
      this.g = document.createElementNS(NS, 'g'); this.g.setAttribute('pointer-events', 'none');
      this.dots = Array.from({ length: n }, () => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', o.r); c.setAttribute('fill', `url(#${o.kind})`); this.g.appendChild(c); return c; });
      (o.parent || svg).insertBefore(this.g, o.before);
      this.move(0, 0, 0);
    }
    at(u) { const x = Math.max(0, Math.min(1, u)) * this.N, i = Math.min(this.N - 1, x | 0), t = x - i, a = this.pts[i], b = this.pts[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    move(dt, speed, alpha = 1) {
      this.off = ((this.off + dt * speed) % this.gap + this.gap) % this.gap;
      this.dots.forEach((c, i) => { const s = this.off + i * this.gap; if (s > this.len) { c.setAttribute('opacity', 0); return; } const q = this.at(s / this.len); c.setAttribute('cx', f1(q[0])); c.setAttribute('cy', f1(q[1])); c.setAttribute('opacity', f1(Math.max(0, Math.min(1, s / 14, (this.len - s) / 14)))); });
      if (alpha !== this.a) { this.a = alpha; this.g.setAttribute('opacity', alpha); }
    }
  }

  /* bulb: centre of the glass at (x,y). Parts: .k-glow .k-lit .k-fil */
  const bulb = (x, y, s = 1, cls = '') => `<g class="k-bulb ${cls}" transform="translate(${x} ${y}) scale(${s})">
    <circle class="k-glow" r="190" fill="url(#k-glow)" opacity="0"/>
    <path d="M-34 74 C-34 44 -76 34 -76 -16 A76 76 0 0 1 76 -16 C76 34 34 44 34 74 Z" fill="url(#k-glass)" stroke="#8b98a8" stroke-width="4"/>
    <path class="k-lit" d="M-34 74 C-34 44 -76 34 -76 -16 A76 76 0 0 1 76 -16 C76 34 34 44 34 74 Z" fill="#ffd04a" opacity="0"/>
    <path d="M-12 74 V18 M12 74 V18" stroke="#7b8490" stroke-width="4" fill="none"/>
    <path class="k-fil" d="M-12 18 L-26 -10 L-13 -28 L0 -8 L13 -28 L26 -10 L12 18" fill="none" stroke="#7b8490" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M-50 -34 C-44 -58 -26 -70 -8 -74" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/>
    <rect x="-35" y="72" width="70" height="50" rx="7" fill="url(#k-metal)"/><path d="M-36 84 H36 M-36 97 H36 M-36 110 H36" stroke="#646c76" stroke-width="4" opacity=".55"/>
    <path d="M-22 122 H22 L13 136 H-13 Z" fill="#30353c"/></g>`;
  function setBulb(g, v) {
    g.querySelector('.k-glow').setAttribute('opacity', f1(v * 10) / 10);
    g.querySelector('.k-lit').setAttribute('opacity', Math.round(v * 80) / 100);
    g.querySelector('.k-fil').setAttribute('stroke', v > 0.08 ? '#ff8a00' : '#7b8490');
  }

  /* 5 mm LED seen from the front, base at (x,y), pointing up */
  const led = (x, y, s = 1, color = '#e03445', cls = '') => `<g class="k-led ${cls}" transform="translate(${x} ${y}) scale(${s})">
    <circle class="k-glow" cy="-60" r="170" fill="url(#k-glow${color === '#2f82e6' ? '-b' : color === '#e8b21c' ? '' : '-r'})" opacity="0"/>
    <path d="M-18 0 V78 M18 0 V58" stroke="url(#k-metal)" stroke-width="9" fill="none"/><path d="M-18 0 V78 M18 0 V58" stroke="#8f97a1" stroke-width="8" fill="none"/>
    <path d="M-44 -4 V-66 A44 44 0 0 1 44 -66 V-4 Z" fill="${color}" fill-opacity=".55" stroke="${darken(color, 0.7)}" stroke-width="3.5"/>
    <path class="k-lit" d="M-44 -4 V-66 A44 44 0 0 1 44 -66 V-4 Z" fill="${color}" opacity="0"/>
    <path d="M18 0 V-34 L2 -48 L26 -52 Z" fill="${darken(color, 0.55)}" opacity=".7"/><path d="M-18 0 V-46" stroke="${darken(color, 0.55)}" stroke-width="8" opacity=".7"/>
    <path d="M-29 -26 V-66 A29 29 0 0 1 -12 -92" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    <rect x="-52" y="-10" width="104" height="17" rx="6" fill="${darken(color, 0.82)}"/></g>`;
  function setLed(g, v) { g.querySelector('.k-glow').setAttribute('opacity', Math.round(v * 100) / 100); g.querySelector('.k-lit').setAttribute('opacity', Math.round(v * 95) / 100); }

  /* axial resistor centred on (x,y), horizontal */
  const resistor = (x, y, s = 1, bands = ['#8B4513', '#1b1b1b', '#D7263D', '#c9a227']) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-150 0 H150" stroke="#8f97a1" stroke-width="10"/><path d="M-150 -2 H150" stroke="#e3e7eb" stroke-width="3"/>
    <path d="M-88 -26 C-88 -40 -58 -40 -50 -30 H50 C58 -40 88 -40 88 -26 V26 C88 40 58 40 50 30 H-50 C-58 40 -88 40 -88 26 Z" fill="url(#k-beige)" stroke="#8f7445" stroke-width="2.5"/>
    ${bands.map((b, i) => `<rect x="${[-72, -38, -8, 58][i]}" y="${[-35, -29, -29, -35][i]}" width="15" height="${[70, 58, 58, 70][i]}" fill="${b}"/>`).join('')}
    <path d="M-80 -20 C-60 -30 60 -22 80 -20" fill="none" stroke="#fff" stroke-width="6" opacity=".45" stroke-linecap="round"/></g>`;

  /* electrolytic capacitor, standing; (x,y) = bottom centre */
  const cap = (x, y, s = 1) => `<g class="k-cap" transform="translate(${x} ${y}) scale(${s})">
    <path d="M-26 0 V80 M26 0 V60" stroke="#8f97a1" stroke-width="9"/>
    <path d="M-62 -196 V-8 A62 14 0 0 0 62 -8 V-196 Z" fill="#24427c"/><path d="M-62 -196 V-8 A62 14 0 0 0 62 -8 V-196 Z" fill="url(#k-capsh)"/>
    <path d="M30 -186 V-1 A62 14 0 0 0 56 -7 V-190 Z" fill="#d7dee9" opacity=".92"/><path d="M36 -140 h14 M36 -90 h14 M36 -40 h14" stroke="#24427c" stroke-width="7"/>
    <ellipse cx="0" cy="-196" rx="62" ry="15" fill="url(#k-metal)" stroke="#6b737d" stroke-width="2"/><path d="M-32 -196 H32 M0 -205 V-187" stroke="#6b737d" stroke-width="3"/></g>`;
  document.querySelector('#k-metal').parentNode.insertAdjacentHTML('beforeend', '<linearGradient id="k-capsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".28" stop-color="#fff" stop-opacity=".32"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>');

  /* glass/black diode, horizontal, conducts left → right */
  const diode = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-130 0 H130" stroke="#8f97a1" stroke-width="10"/><path d="M-130 -2 H130" stroke="#e3e7eb" stroke-width="3"/>
    <rect x="-66" y="-33" width="132" height="66" rx="9" fill="url(#k-dark)"/><rect x="34" y="-33" width="16" height="66" fill="#dfe3e8"/>
    <rect x="-58" y="-26" width="86" height="8" rx="4" fill="#fff" opacity=".16"/></g>`;

  /* TO-92 transistor, (x,y) = bottom centre of the body */
  const to92 = (x, y, s = 1, txt = '') => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-34 0 L-44 40 V120 M0 0 V120 M34 0 L44 40 V120" fill="none" stroke="#8f97a1" stroke-width="10" stroke-linejoin="round"/>
    <path d="M-62 0 V-104 Q-62 -118 -48 -118 H48 Q62 -118 62 -104 V0 Z" fill="url(#k-dark)"/>
    <path d="M-62 -100 Q-62 -118 -48 -118 H48 Q62 -118 62 -100 L50 -108 H-50 Z" fill="#5a626d"/>
    <text x="0" y="-52" text-anchor="middle" style="font:600 22px Inter" fill="#aab2bc">${txt}</text></g>`;

  /* black chip with legs on 4 sides, centred */
  const chip = (x, y, w, txt = '', legs = 8, legL = 0.11) => {
    const L = w * legL, h = w / 2; let s = '';
    for (let i = 0; i < legs; i++) { const p = -h + w * (i + 0.5) / legs, t = w / legs * 0.44;
      s += `<rect x="${f1(p - t / 2)}" y="${f1(-h - L)}" width="${f1(t)}" height="${f1(L + 4)}"/><rect x="${f1(p - t / 2)}" y="${f1(h - 4)}" width="${f1(t)}" height="${f1(L + 4)}"/><rect x="${f1(-h - L)}" y="${f1(p - t / 2)}" width="${f1(L + 4)}" height="${f1(t)}"/><rect x="${f1(h - 4)}" y="${f1(p - t / 2)}" width="${f1(L + 4)}" height="${f1(t)}"/>`; }
    return `<g transform="translate(${x} ${y})"><g fill="#c3c9d0" stroke="#7f8791" stroke-width="1">${s}</g>
      <rect x="${-h}" y="${-h}" width="${w}" height="${w}" rx="${f1(w * 0.05)}" fill="url(#k-dark)"/><rect x="${f1(-h + w * 0.045)}" y="${f1(-h + w * 0.045)}" width="${f1(w * 0.91)}" height="${f1(w * 0.91)}" rx="${f1(w * 0.035)}" fill="none" stroke="#5a626d" stroke-width="1.5" opacity=".6"/>
      <circle cx="${f1(-h + w * 0.14)}" cy="${f1(-h + w * 0.14)}" r="${f1(w * 0.035)}" fill="#0f1216" stroke="#5a626d" stroke-width="1"/>
      <text text-anchor="middle" y="${f1(w * 0.04)}" style="font:650 ${f1(w * 0.115)}px Inter" fill="#aab2bc">${txt}</text></g>`; };

  /* battery box, vertical, + on top. (x,y) = centre */
  const battery = (x, y, s = 1, txt = '9 V') => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#k-sh)">
    <rect x="-34" y="-142" width="26" height="24" rx="5" fill="url(#k-metal)"/><rect x="8" y="-142" width="26" height="24" rx="5" fill="url(#k-metal)"/>
    <rect x="-70" y="-122" width="140" height="244" rx="14" fill="url(#k-dark-h)"/><path d="M-70 -108 Q-70 -122 -56 -122 H56 Q70 -122 70 -108 V-50 H-70 Z" fill="url(#k-copper)"/>
    <text x="0" y="40" text-anchor="middle" fill="#fff" style="font:800 46px Inter">${txt}</text></g>`;

  /* round machine button (front view); .k-cap moves when pressed */
  const button = (x, y, color, s = 1, cls = '') => `<g class="k-btn ${cls}" data-click transform="translate(${x} ${y}) scale(${s})">
    <circle r="92" fill="transparent"/><circle cy="7" r="78" fill="#0f172a" opacity=".16"/><circle r="76" fill="url(#k-metal-v)" stroke="#6b737d" stroke-width="2"/><circle r="61" fill="#23272e"/>
    <g class="k-bcap"><circle r="55" cy="0" fill="${darken(color, 0.62)}"/><circle class="k-bface" r="54" cy="-7" fill="${color}"/><ellipse cy="-28" rx="32" ry="15" fill="#fff" opacity=".28"/></g></g>`;
  function setBtn(g, on) { g.querySelector('.k-bcap').style.transform = on ? 'translateY(7px) scale(.93)' : ''; g.classList.toggle('on', on); }

  /* The transistor as we teach it: a dark body with a current channel and a
     blade that the signal lifts. Channel runs left → right through (x,y);
     the signal comes in from below. set with setTran(g, 0..1) */
  const TR = { w: 230, h: 210 };
  const tran = (x, y, lbl = '', cls = '') => `<g class="k-tran ${cls}" transform="translate(${x} ${y})">
    <rect x="-115" y="-105" width="230" height="210" rx="26" fill="url(#k-dark)" filter="url(#k-sh)"/>
    <rect x="-115" y="-27" width="230" height="54" fill="#0d1014"/><rect x="-115" y="-27" width="230" height="54" fill="${COL.cur}" class="k-chan" opacity="0"/>
    <rect x="-14" y="27" width="28" height="78" fill="#0d1014"/><rect class="k-gch" x="-14" y="27" width="28" height="78" fill="${COL.sig}" opacity="0"/>
    <text x="-88" y="-60" fill="#aab2bc" style="font:750 30px Inter">${lbl}</text></g>`;
  const tranTop = (x, y, cls = '') => `<g class="k-blade ${cls}" transform="translate(${x} ${y})" pointer-events="none"><g class="k-bl"><rect x="-16" y="-36" width="32" height="72" rx="6" fill="url(#k-metal)" stroke="#5c646e" stroke-width="2"/><path d="M-7 -20 V20 M7 -20 V20" stroke="#7d858f" stroke-width="2.5"/></g></g>`;
  function setTran(g, blade, v) {
    g.querySelector('.k-chan').setAttribute('opacity', Math.round(v * 24) / 100);
    g.querySelector('.k-gch').setAttribute('opacity', Math.round(v * 90) / 100);
    blade.querySelector('.k-bl').setAttribute('transform', `translate(0 ${f1(-62 * v)})`);
  }

  /* the same transistor as its circuit symbol (NPN): C on the left, E on the right, B from below; same outer size as tran */
  const sym = (x, y, cls = '') => `<g class="k-sym ${cls}" transform="translate(${x} ${y})"><circle cy="8" r="96" fill="#fff" stroke="${COL.ink}" stroke-width="7"/><circle class="k-son" cy="8" r="92" fill="${COL.cur}" opacity="0"/>
    <g fill="none" stroke="${COL.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M-112 0 H-66 L-24 46"/><path d="M24 46 L66 0 H112"/><path d="M0 50 V105"/><path d="M-50 50 H50" stroke-width="15"/></g><path d="M60 7 L51 34 L33 17 Z" fill="${COL.ink}" stroke="${COL.ink}" stroke-width="4" stroke-linejoin="round"/></g>`;
  const setSym = (g, v) => g.querySelector('.k-son').setAttribute('opacity', Math.round(v * 22) / 100);

  const lbl = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" fill="${o.c || COL.ink}" style="font:${o.w || 650} ${o.s || 30}px Inter;letter-spacing:-.01em" ${o.x || ''}>${t}</text>`;
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const toward = (a, b, dt, k = 10) => a + (b - a) * (1 - Math.exp(-dt * k));
  /* click helper that never bubbles to the deck */
  const click = (n, fn) => n.addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
  const seg = (items, fn, cls = '') => { const d = document.createElement('div'); d.className = 'seg ' + cls;
    items.forEach(([v, t]) => { const b = document.createElement('button'); b.innerHTML = t; b.dataset.v = v; click(b, () => { fn(v); b.blur(); }); d.appendChild(b); });
    d.set = (v) => [...d.children].forEach((b) => b.setAttribute('aria-checked', b.dataset.v === String(v))); return d; };

  return { NS, COL, f1, id, stage, wire, Flow, bulb, setBulb, led, setLed, resistor, cap, diode, to92, chip, battery, button, setBtn, tran, tranTop, setTran, sym, setSym, TR, lbl, ease, toward, click, seg, darken };
})();
