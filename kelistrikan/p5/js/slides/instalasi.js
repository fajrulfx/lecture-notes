/* Slides 23–24 · Perbandingan instalasi listrik 1 fasa dan 3 fasa.
   Front elevation of a house wall: PLN pole + twisted service cable → kWh meter →
   MCB panel → stop kontak (drawn "x-ray" so the L / N / PE terminals show), cables
   run through a PVC duct, earth (PE) comes from a local ground rod (arde).
   Cable colours follow PUIL 2011 / IEC 60446:
     L / R(L1) coklat · S(L2) hitam · T(L3) abu-abu · N biru · PE hijau-kuning.
   #inst-1  1 fasa: L + N only.   L + N connected by default; "Ground (PE)" adds earth.
   #inst-3  3 fasa: R S T N.      R / S / T picks which phase feeds the outlet;
                                  a 3-phase feeder (R S T PE) leaves for the machines. */
(function () {
  const COL = { L: '#D7263D', R: '#D7263D', S: '#E8A317', T: '#1F6FD1', N: '#6B7280', PE: '#3a9d3f' };
  const SR = '#2b2b2b';   // PLN twisted service cable (black)
  const YEL = '#F2C81B';
  const FLOOR = 990, DUCT = 840, DH = 56, DMID = 868;
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const seg = (s, a, b) => clamp01((s - a) / (b - a));
  const f1 = (v) => Math.round(v * 10) / 10;

  /* ---------- colour helpers ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
  const darker = (c) => mix(c, '#000000', 0.45);
  const lighter = (c) => mix(c, '#ffffff', c === SR ? 0.38 : 0.5);

  /* ---------- geometry ---------- */
  // orthogonal-ish polyline with rounded corners
  function route(p, r = 14) {
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1];
      const l1 = Math.hypot(x1 - x0, y1 - y0) || 1, l2 = Math.hypot(x2 - x1, y2 - y1) || 1;
      const rr = Math.min(r, l1 / 2, l2 / 2);
      d += `L${f1(x1 + (x0 - x1) / l1 * rr)} ${f1(y1 + (y0 - y1) / l1 * rr)}Q${f1(x1)} ${f1(y1)} ${f1(x1 + (x2 - x1) / l2 * rr)} ${f1(y1 + (y2 - y1) / l2 * rr)}`;
    }
    const e = p[p.length - 1];
    return d + `L${f1(e[0])} ${f1(e[1])}`;
  }

  /* ---------- defs (ids prefixed per slide) ---------- */
  function defs(p) {
    const lg = (id, stops, x2 = 1, y2 = 0) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    return `<defs>
      ${lg('plate', [[0, '#ffffff'], [1, '#e6e8eb']], 0.35, 1)}
      ${lg('brass', [[0, '#F6E09A'], [0.45, '#D8AE4F'], [1, '#A47A2A']], 1, 1)}
      ${lg('meter', [[0, '#E4E6E1'], [0.5, '#F4F5F1'], [1, '#D3D6CF']])}
      ${lg('mcb', [[0, '#eceef1'], [0.45, '#ffffff'], [1, '#d7dade']])}
      ${lg('rail', [[0, '#eef0f2'], [0.45, '#b9bec5'], [1, '#868c94']], 0, 1)}
      ${lg('box', [[0, '#e9ebee'], [0.5, '#f3f4f6'], [1, '#d5d9de']])}
      ${lg('cu', [[0, '#F4C08E'], [0.45, '#CF8446'], [1, '#8E4F22']], 0, 1)}
      ${lg('pole', [[0, '#9da2a7'], [0.35, '#e6e8ea'], [0.7, '#b3b7bc'], [1, '#80858b']])}
      ${lg('duct', [[0, '#f6f7f8'], [0.5, '#e3e5e8'], [1, '#c3c7cc']], 0, 1)}
      ${lg('rod', [[0, '#8E4F22'], [0.4, '#E2A06A'], [1, '#7a4219']])}
      ${lg('lever', [[0, '#4a5058'], [1, '#24282d']], 0, 1)}
      <radialGradient id="${p}recess" cx=".5" cy=".4" r=".62"><stop offset="0" stop-color="#f5f6f7"/><stop offset=".78" stop-color="#e1e4e7"/><stop offset="1" stop-color="#c3c8ce"/></radialGradient>
      <radialGradient id="${p}screw" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c7ccd2"/><stop offset="1" stop-color="#737b85"/></radialGradient>
      <radialGradient id="${p}hole" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#3a3f45"/><stop offset="1" stop-color="#121417"/></radialGradient>
      <filter id="${p}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1f2328" flood-opacity=".16"/></filter>
      <filter id="${p}glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>`;
  }

  /* ---------- scene furniture ---------- */
  function backdrop(p) {
    let s = '';
    // wall of the house
    s += `<rect x="262" y="184" width="1700" height="${FLOOR - 184}" fill="#F7F5F1"/>`;
    s += `<rect x="262" y="184" width="14" height="${FLOOR - 184}" fill="#E7E2D9"/>`;
    s += `<rect x="248" y="168" width="1700" height="20" rx="3" fill="#DDD7CC"/>`;
    s += `<rect x="262" y="${FLOOR - 28}" width="1700" height="28" fill="#ECE8E0"/>`;
    // soil (cross-section)
    s += `<rect x="-10" y="${FLOOR}" width="1940" height="100" fill="#E9DFCB"/>`;
    s += `<rect x="-10" y="${FLOOR}" width="1940" height="4" fill="#CDBB98"/>`;
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * 1920, y = FLOOR + 14 + rnd() * 70, r = 2 + rnd() * 5;
      s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 1.4)}" ry="${f1(r)}" fill="${rnd() < 0.5 ? '#D9CBAE' : '#DDD2BB'}"/>`;
    }
    return s;
  }

  function twisted(a, b, sag, cols, rad) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const N = Math.max(30, Math.round(L / 3));
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * sag * u * (1 - u)]);
    }
    const n = cols.length, A = rad * (n > 2 ? 1.35 : 0.95), k = 2 * Math.PI / (rad * 9);
    const back = [], front = [];
    let sLen = 0;
    const strands = cols.map(() => []);
    for (let i = 0; i <= N; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(N, i + 1)];
      let tx = p1[0] - p0[0], ty = p1[1] - p0[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      if (i) sLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      cols.forEach((c, j) => {
        const ang = sLen * k + j * 2 * Math.PI / n;
        strands[j].push({ x: pts[i][0] - ty * A * Math.sin(ang), y: pts[i][1] + tx * A * Math.sin(ang), z: Math.cos(ang) });
      });
    }
    strands.forEach((st, j) => {
      let cur = null, side = null;
      st.forEach((q, i) => {
        const sd = q.z >= 0;
        if (sd !== side) { if (cur) cur.pts.push(q); cur = { j, pts: cur ? [cur.pts[cur.pts.length - 1], q] : [q] }; (sd ? front : back).push(cur); side = sd; }
        else cur.pts.push(q);
      });
    });
    const poly = (ps) => 'M' + ps.map((q) => f1(q.x) + ' ' + f1(q.y)).join('L');
    let s = '';
    back.forEach((g) => { const c = cols[g.j]; s += `<path d="${poly(g.pts)}" stroke="${darker(c)}" stroke-width="${2 * rad + 2}"/><path d="${poly(g.pts)}" stroke="${mix(c, '#000', 0.2)}" stroke-width="${2 * rad}"/>`; });
    front.forEach((g) => { const c = cols[g.j]; s += `<path d="${poly(g.pts)}" stroke="${darker(c)}" stroke-width="${2 * rad + 2}"/><path d="${poly(g.pts)}" stroke="${c}" stroke-width="${2 * rad}"/><path d="${poly(g.pts)}" stroke="${lighter(c)}" stroke-width="${f1(rad * 0.6)}" opacity=".7" transform="translate(-0.6 -1.2)"/>`; });
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
  }

  function pole(p, x, top) {
    let s = '';
    s += `<path d="M${x - 9} ${top} L${x + 9} ${top} L${x + 16} ${FLOOR + 40} L${x - 16} ${FLOOR + 40}Z" fill="url(#${p}pole)" stroke="#858a90" stroke-width="1.5"/>`;
    s += `<rect x="${x - 11}" y="${top - 8}" width="22" height="10" rx="3" fill="#8f949a"/>`;
    // LV network clamp + service clamp
    s += `<rect x="${x - 14}" y="${top + 26}" width="28" height="16" rx="4" fill="#6b7178"/>`;
    s += `<rect x="${x + 6}" y="${top + 52}" width="18" height="12" rx="3" fill="#6b7178"/>`;
    return s;
  }

  function bracket(x, y) {
    return `<rect x="${x - 6}" y="${y - 16}" width="12" height="32" rx="3" fill="#8a9097" stroke="#6b7178"/>
      <path d="M${x - 2} ${y - 2} h-18" stroke="#6b7178" stroke-width="5" stroke-linecap="round"/>`;
  }

  /* ---------- components ---------- */
  function screw(x, y, r, cls = '', ang = 0, p) {
    return `<g class="in-scr ${cls}" transform="translate(${x} ${y}) rotate(${ang})"><circle r="${r}" fill="url(#${p}screw)" stroke="#69717b" stroke-width="1.2"/><path d="M${-r * 0.62} 0H${r * 0.62}" stroke="#4b525b" stroke-width="${f1(r * 0.28)}" stroke-linecap="round"/></g>`;
  }

  // prepaid kWh meter; returns terminal y = y + 350
  function meter(p, x, y, w, terms, three) {
    let s = `<g filter="url(#${p}sh)"><rect x="${x}" y="${y}" width="${w}" height="300" rx="16" fill="url(#${p}meter)" stroke="#a9ada6" stroke-width="2"/></g>`;
    s += `<rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="282" rx="11" fill="none" stroke="#ffffff" stroke-width="2" opacity=".7"/>`;
    // LCD
    s += `<rect x="${x + 20}" y="${y + 24}" width="${w - 40}" height="66" rx="7" fill="#2f3833"/>`;
    s += `<rect x="${x + 27}" y="${y + 31}" width="${w - 54}" height="52" rx="3" fill="#BFD3A4"/>`;
    s += `<text class="in-lcd" x="${x + w - 64}" y="${y + 69}" text-anchor="end" font-family="JetBrains Mono, monospace" font-weight="700" font-size="30" fill="#25321f">${three ? '0472.18' : '0128.40'}</text>`;
    s += `<text x="${x + w - 60}" y="${y + 69}" font-family="Inter" font-weight="700" font-size="13" fill="#3c4a34">kWh</text>`;
    // LEDs
    s += `<circle class="in-imp" cx="${x + 32}" cy="${y + 112}" r="5.5" fill="#7a2a2a"/>`;
    s += `<circle cx="${x + 52}" cy="${y + 112}" r="5.5" fill="#43b04a"/>`;
    s += `<rect x="${x + w - 80}" y="${y + 106}" width="56" height="12" rx="6" fill="#d9dcd6"/>`;
    // keypad
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', '↵'];
    const kx = x + (three ? 50 : 26), kw = three ? 48 : 46, kh = 28, gx = (w - 2 * (kx - x) - 3 * kw) / 2;
    keys.forEach((k, i) => {
      const cx = kx + (i % 3) * (kw + gx), cy = y + 134 + Math.floor(i / 3) * (kh + 8);
      s += `<rect x="${f1(cx)}" y="${cy}" width="${kw}" height="${kh}" rx="6" fill="#fbfbfa" stroke="#b9bdb6"/><rect x="${f1(cx)}" y="${cy + kh - 5}" width="${kw}" height="5" rx="2.5" fill="#cfd2cc"/>`;
      s += `<text x="${f1(cx + kw / 2)}" y="${cy + 19}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="14" fill="#4b4f55">${k}</text>`;
    });
    s += `<text x="${x + w / 2}" y="${y + 286}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11" fill="#8a8f88">${three ? '3 × 220/380 V   50 Hz' : '220 V   5(60) A   50 Hz'}</text>`;
    // terminal cover
    s += `<rect x="${x + 6}" y="${y + 298}" width="${w - 12}" height="52" rx="8" fill="#cdd0ca" stroke="#a5a9a2" stroke-width="2"/>`;
    s += `<circle cx="${x + w / 2}" cy="${y + 312}" r="4" fill="#b52a2a"/>`;
    terms.forEach((tx) => { s += `<rect x="${tx - 10}" y="${y + 334}" width="20" height="16" rx="3" fill="#3a3f45"/>`; });
    return s;
  }

  function rod(p, x) {
    return `<rect x="${x - 6}" y="${FLOOR + 6}" width="12" height="100" fill="url(#${p}rod)"/>
      <rect x="${x - 14}" y="${FLOOR + 8}" width="28" height="18" rx="4" fill="url(#${p}brass)" stroke="#8a6420"/>${screw(x + 8, FLOOR + 17, 5, '', 10, p)}`;
  }

  /* ---------- cables ---------- */
  // o: {w, mask, cls, flow (dir 1 / -1), r}
  function cable(pts, k, o = {}) {
    const d = typeof pts === 'string' ? pts : route(pts, o.r || 14);
    const c = COL[k], w = o.w || 11;
    let s = `<g class="in-cab ${o.cls || ''}"${o.mask ? ` mask="url(#${o.mask})"` : ''}${o.id ? ` id="${o.id}"` : ''}>`;
    s += `<path class="in-geo" d="${d}" stroke="rgba(31,35,40,.13)" stroke-width="${w + 2}" transform="translate(2 4)"/>`;
    s += `<path d="${d}" stroke="${darker(c)}" stroke-width="${w + 2.5}"/>`;
    s += `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
    if (k === 'PE') s += `<path d="${d}" stroke="${YEL}" stroke-width="${w}" stroke-dasharray="10 10" stroke-linecap="butt"/>`;
    s += `<path d="${d}" stroke="${lighter(c)}" stroke-width="${f1(w * 0.26)}" transform="translate(-1.3 -1.7)" opacity=".75"/>`;
    if (o.flow) {
      s += `<path class="in-pz" data-dir="${o.flow}" d="${d}" stroke="#FFF3C4" stroke-width="${w + 2}" opacity="0" style="filter:blur(3px)"/>`;
      s += `<path class="in-pz" data-dir="${o.flow}" d="${d}" stroke="#ffffff" stroke-width="${f1(w * 0.3)}" opacity="0"/>`;
    }
    return s + `</g>`;
  }
  const maskDef = (id, pts) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><path class="in-mk" d="${typeof pts === 'string' ? pts : route(pts)}" stroke="#fff" stroke-width="44" fill="none" stroke-linecap="butt"/></mask>`;

  function tag(x, y, t, k, cls = '') {
    const w = 20 + t.length * 11.5 + (k ? 20 : 0);
    let dot = '';
    if (k === 'PE') dot = `<circle cx="${-w / 2 + 16}" cy="0" r="7" fill="${COL.PE}"/><path d="M${-w / 2 + 9} 0a7 7 0 0 0 14 0z" fill="${YEL}"/><circle cx="${-w / 2 + 16}" cy="0" r="7" fill="none" stroke="rgba(0,0,0,.25)"/>`;
    else if (k) dot = `<circle class="in-dot" cx="${-w / 2 + 16}" cy="0" r="7" fill="${COL[k]}" stroke="rgba(0,0,0,.25)"/>`;
    return `<g class="in-tag ${cls}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="10" fill="#fff" stroke="#d1d5db" stroke-width="2"/>${dot}<text x="${k ? 10 : 0}" y="1">${t}</text></g>`;
  }
  const label = (x, y, t, anchor = 'middle', cls = '') => `<text class="in-lbl ${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;

  /* ---------- shared runtime ---------- */
  function setupCommon(m, c) {
    c.svg = m.querySelector('svg');
    c.pulses = [...c.svg.querySelectorAll('.in-pz')].map((el) => {
      const len = el.getTotalLength(), n = Math.max(1, Math.round(len / 160)), per = len / n;
      el.style.strokeDasharray = `22 ${f1(per - 22)}`;
      return { el, per, dir: +el.dataset.dir, g: el.closest('.in-cab') };
    });
    c.masks = {};
    c.svg.querySelectorAll('mask').forEach((mk) => {
      const path = mk.querySelector('.in-mk'), len = path.getTotalLength();
      path.style.strokeDasharray = `${f1(len + 2)} ${f1(len + 50)}`;
      c.masks[mk.id] = { path, len, v: -1 };
    });
    c.flowSpeed = 42;
    m.querySelectorAll('button').forEach((b) => b.addEventListener('dblclick', (e) => e.stopPropagation()));
  }
  function setMask(c, id, v) {
    const mk = c.masks[id]; if (!mk || Math.abs(mk.v - v) < 1e-4) return;
    mk.v = v; mk.path.style.strokeDashoffset = f1((mk.len + 2) * (1 - v));
  }
  function setScrew(el, x, y, ang) { if (el) el.setAttribute('transform', `translate(${x} ${y}) rotate(${f1(ang)})`); }
  function runPulses(c, t, level) {
    for (const q of c.pulses) {
      const lv = level(q.g);
      q.el.style.opacity = lv > 0 ? f1(lv * (q.el.getAttribute('stroke') === '#ffffff' ? 0.32 : 0.12) * 100) / 100 : 0;
      if (lv > 0) q.el.style.strokeDashoffset = f1(-q.dir * ((t * c.flowSpeed) % q.per));
    }
  }

  /* =========================================================
     Shared stop kontak (front view) for slides 23–24
     ========================================================= */
  const HC = [1400, 560], SH = 240;                                 // socket centre, half size of the plate
  const HT = { L: [HC[0] - 180, HC[1] + 200], N: [HC[0] + 180, HC[1] + 200] };   // wire ends (hidden behind the plate)

  function badge(x, y, k) {
    const w = k === 'PE' ? 96 : 78;
    let ico = `<circle cx="${-w / 2 + 22}" cy="0" r="10" fill="${COL[k]}" stroke="rgba(0,0,0,.25)"/>`;
    if (k === 'PE') ico = `<circle cx="${-w / 2 + 22}" cy="0" r="10" fill="${COL.PE}"/><path d="M${-w / 2 + 12} 0a10 10 0 0 0 20 0z" fill="${YEL}"/><circle cx="${-w / 2 + 22}" cy="0" r="10" fill="none" stroke="rgba(0,0,0,.25)"/>`;
    return `<g class="in-badge" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-22" width="${w}" height="44" rx="13" fill="#fff" stroke="#c9ced4" stroke-width="2.5"/>${ico}<text x="${k === 'PE' ? 14 : 12}" y="1">${k}</text></g>`;
  }

  // closed stop kontak, front view: white plate, round recess, two pin holes, earth clips
  function frontSocket(p) {
    const [cx, cy] = HC, h = SH;
    let s = `<g filter="url(#${p}sh)"><rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" rx="46" fill="url(#${p}plate)" stroke="#c4c9cf" stroke-width="2.5"/></g>`;
    s += `<rect x="${cx - h + 16}" y="${cy - h + 16}" width="${2 * h - 32}" height="${2 * h - 32}" rx="34" fill="none" stroke="#ffffff" stroke-width="4" opacity=".95"/>`;
    s += `<rect x="${cx - h + 26}" y="${cy - h + 26}" width="${2 * h - 52}" height="${2 * h - 52}" rx="28" fill="none" stroke="#e3e6ea" stroke-width="2"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="178" fill="#e8ebee" stroke="#c3c8ce" stroke-width="2.5"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="164" fill="url(#${p}recess)" stroke="#aeb4bb" stroke-width="2.5"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="158" fill="none" stroke="rgba(31,35,40,.08)" stroke-width="10"/>`;
    s += `<g class="in-clips">`;
    [-1, 1].forEach((sg) => {
      const y = cy + sg * 150;
      s += `<path d="M${cx - 34} ${y - 12}h68v24h-68z" fill="url(#${p}screw)" stroke="#69717b" stroke-width="1.5"/><path d="M${cx - 26} ${y - sg * 4}h52" stroke="#8d949d" stroke-width="2.5"/>`;
    });
    s += `</g>`;
    [-58, 58].forEach((dx) => { s += `<circle cx="${cx + dx}" cy="${cy}" r="19" fill="#cfd3d8"/><circle cx="${cx + dx}" cy="${cy}" r="15" fill="url(#${p}hole)"/>`; });
    return s;
  }
  // faint dotted helper line: where a wire ends up behind the plate
  function guide(x0, y0, x1, y1, c0, c1, col, cls, op = 0.55) {
    return `<path class="${cls}" d="M${x0} ${y0} C${c0[0]} ${c0[1]} ${c1[0]} ${c1[1]} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 16" opacity="${op}"/>`;
  }
  const guideLN = (k, col, cls, op) => {
    const x0 = HT[k][0], y0 = HC[1] + SH, hx = HC[0] + (k === 'L' ? -58 : 58), hy = HC[1] + 22;
    return guide(x0, y0, hx, hy, [x0, y0 - 110], [hx, hy + 120], col, cls, op);
  };

  /* =========================================================
     Slide 23 · Instalasi listrik 1 fasa
     PLN (L + N) → kWh meter → stop kontak. "Sambungkan" draws L then N into the
     socket; "Ground (PE)" brings the earth wire from the arde to the earth clips.
     ========================================================= */
  function build1() {
    const p = 'i1';
    const POLE = 110, BR = [290, 292];
    const MX = 410, MY = 330, MW1 = 220;
    const T = { Lin: 440, Nin: 482, Nout: 548, Lout: 590 };
    const TY = MY + 350;
    const RODX = 1800, PEY = HC[1];
    const dropL = [[BR[0] + 4, BR[1]], [338, BR[1] + 12], [338, 726], [T.Lin, 726], [T.Lin, TY - 6]];
    const dropN = [[BR[0] + 4, BR[1]], [316, BR[1] + 12], [316, 752], [T.Nin, 752], [T.Nin, TY - 6]];
    const wL = [[T.Lout, TY - 6], [T.Lout, 870], [HT.L[0], 870], HT.L];
    const wN = [[T.Nout, TY - 6], [T.Nout, 905], [HT.N[0], 905], HT.N];
    const wPE = [[RODX, FLOOR + 17], [RODX, PEY], [HC[0] + SH - 30, PEY]];
    let s = `<svg class="in-svg" viewBox="0 0 1920 1080" width="1920" height="1080">${defs(p)}
      <defs>${maskDef(p + 'mL', wL)}${maskDef(p + 'mN', wN)}${maskDef(p + 'mP', wPE)}</defs>`;
    s += backdrop(p);
    s += pole(p, POLE, 214);
    s += twisted([-20, 248], [POLE, 248], 0, [SR, SR, SR, SR], 4.2);
    s += twisted([POLE + 14, 272], [BR[0] - 14, BR[1]], 14, [SR, SR], 4.6);
    s += bracket(BR[0], BR[1]);
    s += meter(p, MX, MY, MW1, [T.Lin, T.Nin, T.Nout, T.Lout], false);
    s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`;
    s += cable(dropL, 'L', { flow: 1, cls: 'fL', w: 14 }) + cable(dropN, 'N', { flow: -1, cls: 'fN', w: 14 });
    s += cable(wL, 'L', { flow: 1, cls: 'fL', w: 15, r: 18, mask: p + 'mL' });
    s += cable(wN, 'N', { flow: -1, cls: 'fN', w: 15, r: 18, mask: p + 'mN' });
    s += cable(wPE, 'PE', { cls: 'fPE', w: 15, r: 18, mask: p + 'mP' });
    s += `</g>`;
    s += rod(p, RODX);
    s += frontSocket(p);
    s += guideLN('L', COL.L, 'in-gL', 0) + guideLN('N', COL.N, 'in-gN', 0);
    const ex = HC[0] + SH, cx = HC[0], cy = HC[1];
    s += `<g class="in-gPE" opacity="0">` +
      guide(ex, PEY, cx + 36, cy - 150, [ex - 90, PEY], [cx + 120, cy - 150], COL.PE, '', 1).replace('stroke-dasharray="2 16"', 'stroke-dasharray="2 16" stroke-dashoffset="0"') +
      guide(ex, PEY, cx + 36, cy + 150, [ex - 90, PEY], [cx + 120, cy + 150], COL.PE, '', 1) + `</g>`;
    s += `<g class="in-tagL" opacity="0">${badge(HT.L[0], 832, 'L')}</g><g class="in-tagN" opacity="0">${badge(HT.N[0], 832, 'N')}</g>`;
    s += `<g class="in-tagPE" opacity="0">${badge(1720, PEY - 44, 'PE')}</g>`;
    s += tag(338, 480, 'L', 'L') + tag(316, 560, 'N', 'N');
    s += label(POLE, 196, 'PLN');
    s += label(MX + MW1 / 2, MY - 20, 'kWh meter');
    s += label(HC[0], 290, 'Stop kontak');
    s += label(RODX - 30, FLOOR + 66, 'Arde', 'end');
    s += `</svg>`;
    return { html: s };
  }

  Deck.register('inst-1', {
    enter(el, c) {
      if (c.built) return;
      c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><h2>Instalasi listrik 1 fasa</h2></div>
        <div class="in-ctl">
          <button class="chip in-bPE" aria-pressed="false"><span class="dot in-gy"></span>Ground (PE)</button>
        </div>${build1().html}`;
      setupCommon(m, c);
      c.conn = true; c.s = 3.2; c.pe = false; c.sp = 0;   // L + N connected by default
      const bP = m.querySelector('.in-bPE');
      bP.addEventListener('click', (e) => { e.stopPropagation(); bP.blur(); c.pe = !c.pe; bP.setAttribute('aria-pressed', c.pe); });
      const q = (sel) => m.querySelector(sel);
      c.el = { gL: q('.in-gL'), gN: q('.in-gN'), gPE: q('.in-gPE'), tL: q('.in-tagL'), tN: q('.in-tagN'), tPE: q('.in-tagPE'), clips: q('.in-clips') };
      c.imp = q('.in-imp'); c.lcd = q('.in-lcd');
      c.kwh = 128.4; c.last = {}; c.flow = 0;
      this.apply(c);
    },
    apply(c) {
      const s = c.s, sp = c.sp, E = c.el, op = (el, v) => el.setAttribute('opacity', f1(v * 100) / 100);
      const lIn = ease(seg(s, 0, 1.0)), lG = ease(seg(s, 0.95, 1.4)), nIn = ease(seg(s, 1.3, 2.3)), nG = ease(seg(s, 2.25, 2.7));
      setMask(c, 'i1mL', lIn); setMask(c, 'i1mN', nIn);
      op(E.gL, 0.55 * lG); op(E.gN, 0.55 * nG); op(E.tL, ease(seg(s, 0.6, 1.0))); op(E.tN, ease(seg(s, 1.9, 2.3)));
      c.flow = ease(seg(s, 2.7, 3.2));
      const pIn = ease(seg(sp, 0, 1.0)), pG = ease(seg(sp, 0.95, 1.4));
      setMask(c, 'i1mP', pIn);
      op(E.gPE, 0.6 * pG); op(E.tPE, ease(seg(sp, 0.6, 1.0)));
      E.clips.classList.toggle('on', pG > 0.6);
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      const ps = c.s, pp = c.sp;
      c.s = c.conn ? Math.min(3.2, c.s + dt) : Math.max(0, c.s - dt * 2);
      c.sp = c.pe ? Math.min(1.4, c.sp + dt) : Math.max(0, c.sp - dt * 2);
      if (ps !== c.s || pp !== c.sp) this.apply(c);
      runPulses(c, t, () => c.flow);
      const on = c.flow > 0.5 && (t * 1.6) % 1 < 0.18;
      if (on !== c.last.imp) { c.imp.setAttribute('fill', on ? '#ff3b3b' : '#7a2a2a'); c.last.imp = on; }
      if (c.flow > 0.5) {
        c.kwh += dt * 0.02;
        const txt = c.kwh.toFixed(2).padStart(7, '0');
        if (txt !== c.last.lcd) { c.lcd.textContent = txt; c.last.lcd = txt; }
      }
    },
  });

  /* =========================================================
     Slide 24 · Instalasi listrik 3 fasa
     PLN (R S T N) → 3-phase kWh meter → R S T N run along the wall.
     R, S, T continue to the machines; ONE phase (picked with R / S / T) + N
     feed the same big stop kontak as slide 23.
     ========================================================= */
  function build3() {
    const p = 'i3';
    const POLE = 100, BR = [286, 292];
    const MX = 410, MY = 330, MW3 = 270;
    const TI = { R: 436, S: 466, T: 496, N: 526 }, TO = { T: 566, S: 596, R: 626, N: 656 };
    const TY = MY + 350;
    const PH3 = ['R', 'S', 'T'];
    const drops = { R: 366, S: 346, T: 326, N: 306 }, lvIn = { R: 712, S: 734, T: 756, N: 778 };
    const LV = { N: 862, R: 894, S: 924, T: 954 };
    const TAPX = HT.L[0];
    let defs2 = '', cab = '', dots = '';
    ['N', 'T', 'S', 'R'].forEach((k) => {
      cab += cable([[BR[0] + 4, BR[1]], [drops[k], BR[1] + 14], [drops[k], lvIn[k]], [TI[k], lvIn[k]], [TI[k], TY - 6]], k, { w: 11, flow: k === 'N' ? -1 : 1, cls: 'f' + k });
    });
    // meter → wall runs: R S T to the machines, N to the stop kontak
    PH3.forEach((k) => { cab += cable([[TO[k], TY - 6], [TO[k], LV[k]], [1960, LV[k]]], k, { w: 13, flow: 1, cls: 'f' + k, r: 18 }); });
    cab += cable([[TO.N, TY - 6], [TO.N, LV.N], [HT.N[0], LV.N], [HT.N[0], HT.N[1]]], 'N', { w: 13, flow: -1, cls: 'fN', r: 18 });
    // L to the stop kontak: one candidate per phase (masked)
    PH3.forEach((k) => {
      const pts = [[TAPX, LV[k]], [TAPX, HT.L[1]]];
      defs2 += maskDef(p + 'mL' + k, pts);
      cab += cable(pts, k, { w: 13, flow: 1, cls: 'oL o' + k, mask: p + 'mL' + k });
      dots += `<g class="in-tap in-tap${k}" opacity="0"><circle cx="${TAPX}" cy="${LV[k]}" r="13" fill="#3b4047" stroke="#1f2328" stroke-width="2"/><circle cx="${TAPX - 3}" cy="${LV[k] - 3}" r="4" fill="#8b929b"/></g>`;
    });

    let s = `<svg class="in-svg" viewBox="0 0 1920 1080" width="1920" height="1080">${defs(p)}
      <defs>${defs2}</defs>`;
    s += backdrop(p);
    s += pole(p, POLE, 214);
    s += twisted([-20, 248], [POLE, 248], 0, [SR, SR, SR, SR], 4.2);
    s += twisted([POLE + 14, 272], [BR[0] - 14, BR[1]], 14, [SR, SR, SR, SR], 4.2);
    s += bracket(BR[0], BR[1]);
    s += meter(p, MX, MY, MW3, [TI.R, TI.S, TI.T, TI.N, TO.T, TO.S, TO.R, TO.N], true);
    s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${cab}</g>`;
    s += dots;
    s += frontSocket(p);
    // helper lines: where L and N end up behind the plate (L → left hole, N → right hole)
    s += guideLN('L', COL.R, 'in-gL', 0.55) + guideLN('N', COL.N, 'in-gN', 0.55);
    s += badge(HT.L[0], 832, 'L').replace('class="in-badge"', 'class="in-badge in-bL"') + badge(HT.N[0], 832, 'N');
    s += tag(drops.R, 430, 'R', 'R') + tag(drops.S, 490, 'S', 'S') + tag(drops.T, 550, 'T', 'T') + tag(drops.N, 610, 'N', 'N');
    s += tag(1872, LV.R, 'R', 'R') + tag(1872, LV.S, 'S', 'S') + tag(1872, LV.T, 'T', 'T');
    s += label(POLE, 196, 'PLN');
    s += label(MX + MW3 / 2, MY - 20, 'kWh meter 3 fasa');
    s += label(HC[0], 290, 'Stop kontak');
    s += label(1760, 1040, 'ke mesin industri / motor  →', 'end', 'in-out');
    s += `</svg>`;
    return { html: s };
  }

  Deck.register('inst-3', {
    enter(el, c) {
      if (c.built) return;
      c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><h2>Instalasi listrik 3 fasa</h2></div>
        <div class="in-ctl"><div class="seg in-seg" role="radiogroup">
          ${['R', 'S', 'T'].map((k) => `<button role="radio" data-k="${k}" aria-checked="${k === 'R'}"><span class="in-sd" style="background:${COL[k]}"></span>${k}</button>`).join('')}
        </div></div>${build3().html}`;
      setupCommon(m, c);
      c.sel = 'R'; c.p = { R: 1, S: 0, T: 0 };
      m.querySelectorAll('.in-seg button').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation(); b.blur(); c.sel = b.dataset.k;
        m.querySelectorAll('.in-seg button').forEach((x) => x.setAttribute('aria-checked', x === b));
      }));
      c.taps = {}; ['R', 'S', 'T'].forEach((k) => { c.taps[k] = m.querySelector('.in-tap' + k); });
      c.bDot = m.querySelector('.in-bL circle');
      c.gL = m.querySelector('.in-gL');
      c.imp = m.querySelector('.in-imp');
      c.last = {}; c.dotK = null; c.lamp = 1;
      this.apply(c);
    },
    apply(c) {
      ['R', 'S', 'T'].forEach((k) => { setMask(c, 'i3mL' + k, ease(c.p[k])); c.taps[k].setAttribute('opacity', f1(Math.min(1, c.p[k] * 4) * 100) / 100); });
      const cur = Math.max(c.p.R, c.p.S, c.p.T);
      c.gL.setAttribute('opacity', f1(0.55 * ease(seg(cur, 0.85, 1)) * 100) / 100);
      const k = ['R', 'S', 'T'].find((q) => c.p[q] > 0) || c.sel;
      if (k !== c.dotK) { c.dotK = k; c.bDot.setAttribute('fill', COL[k]); c.gL.setAttribute('stroke', COL[k]); }
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      let other = 0, chg = false;
      ['R', 'S', 'T'].forEach((k) => { if (k !== c.sel && c.p[k] > 0) { c.p[k] = Math.max(0, c.p[k] - dt * 2.2); chg = true; } if (k !== c.sel) other = Math.max(other, c.p[k]); });
      if (other === 0 && c.p[c.sel] < 1) { c.p[c.sel] = Math.min(1, c.p[c.sel] + dt * 0.9); chg = true; }
      if (chg) this.apply(c);
      const live = c.p[c.sel] >= 1 ? 1 : 0;
      c.lamp += (live - c.lamp) * Math.min(1, dt * 4);
      runPulses(c, t, (g) => {
        if (!g) return 0;
        if (g.classList.contains('oL')) return g.classList.contains('o' + c.sel) ? c.lamp : 0;
        if (g.classList.contains('fN')) return 0.4 + 0.6 * c.lamp;
        return 1;
      });
      const on = (t * 2.4) % 1 < 0.16;
      if (on !== c.last.imp) { c.imp.setAttribute('fill', on ? '#ff3b3b' : '#7a2a2a'); c.last.imp = on; }
    },
  });
})();
