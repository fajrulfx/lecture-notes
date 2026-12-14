/* Slide 8 · Rumah pakai 1 fasa, industri pakai 3 fasa.
   Semi-3D (axonometric) street diorama: a PLN pole-mounted transformer feeds the
   low-voltage line R, S, T, N. The house takes one phase + N (2 wires), the
   workshop takes R, S, T + N (4 wires). Light pulses travel inside the solid wires.
   Click the house or the factory to focus on its wires.
   The same scene is registered twice from a config (see VARIANTS at the bottom):
   #rumah-industri   one house (R + N) and the workshop,
   #rumah-industri-2 three houses on R + N, S + N, T + N and the workshop. */
(function () {
  /* ---------- camera ---------- */
  const TH = 17 * Math.PI / 180, PH = 30 * Math.PI / 180;
  const ct = Math.cos(TH), st = Math.sin(TH), cp = Math.cos(PH), sp = Math.sin(PH);
  let S = 1, OX = 0, OY = 0;
  let ID = 'ri';   // svg id prefix, one per variant (both svgs live in the same document)
  const P = (x, y, z) => [OX + S * (x * ct - y * st), OY + S * ((x * st + y * ct) * sp - z * cp)];
  const f1 = (v) => Math.round(v * 10) / 10;
  const pt = (p) => f1(p[0]) + ' ' + f1(p[1]);
  const VIEW = [st * cp, ct * cp, sp];
  const LIGHT = (() => { const l = [-0.55, 0.62, 0.82]; const n = Math.hypot(...l); return l.map((v) => v / n); })();

  /* ---------- colour ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
  // lam in [-1, 1]: -1 deep shade, 1 full light
  function shade(base, lam) {
    const t = (lam + 1) / 2;
    if (t < 0.62) return mix(mix(base, '#1b2130', 0.42), base, t / 0.62);
    return mix(base, '#ffffff', (t - 0.62) / 0.38 * 0.38);
  }
  const W = { R: '#D7263D', S: '#E8A317', T: '#1F6FD1', N: '#8A9099' };
  const PH_Z = { R: 450, S: 410, T: 370, N: 330 };

  /* ---------- solids ---------- */
  function normal(a, b, c) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1; return n.map((q) => q / l);
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // a planar face; colour shaded by its normal. pts are 3D. `both` draws even if facing away.
  function face(pts, base, o = {}) {
    let n = normal(pts[0], pts[1], pts[2]);
    if (dot(n, VIEW) < 0) n = n.map((q) => -q);
    const lam = o.lam != null ? o.lam : dot(n, LIGHT);
    const fill = o.flat ? base : shade(base, lam);
    const stroke = o.stroke === false ? 'none' : (o.stroke || shade(base, lam - 0.55));
    return `<path${o.cls ? ` class="${o.cls}"` : ''} d="M${pts.map((p) => pt(P(...p))).join('L')}Z" fill="${o.fill || fill}" stroke="${stroke}" stroke-width="${o.sw || 1.2}" stroke-linejoin="round"/>`;
  }
  // axis aligned box: x,y,z min corner; only the three visible faces
  function box(x, y, z, w, d, h, base, o = {}) {
    const X = x + w, Y = y + d, Z = z + h;
    return face([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], base, o) +
      face([[X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z]], base, o) +
      face([[x, y, Z], [x, Y, Z], [X, Y, Z], [X, y, Z]], base, o);
  }
  // rectangle painted on a face: plane 'y' (front, at y=c) uses (x,z); plane 'x' (side) uses (y,z)
  function onFace(plane, c, a0, a1, z0, z1, fill, o = {}) {
    const q = plane === 'y'
      ? [[a0, c, z0], [a1, c, z0], [a1, c, z1], [a0, c, z1]]
      : [[c, a1, z0], [c, a0, z0], [c, a0, z1], [c, a1, z1]];
    return `<path${o.cls ? ` class="${o.cls}"` : ''} d="M${q.map((p) => pt(P(...p))).join('L')}Z" fill="${fill}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 1.2}" stroke-linejoin="round"${o.extra || ''}/>`;
  }
  const line3 = (a, b, col, w = 1.4, extra = '') => `<path d="M${pt(P(...a))}L${pt(P(...b))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"${extra}/>`;

  // vertical cylinder (optionally tapered) with a horizontal gradient body and a lit top
  const grads = {};
  let defs = '';
  function grad(base) {
    if (grads[base]) return grads[base];
    const id = ID + 'g' + Object.keys(grads).length; grads[base] = id;
    defs += `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${shade(base, 0.1)}"/><stop offset=".32" stop-color="${shade(base, 0.85)}"/>
      <stop offset=".7" stop-color="${shade(base, -0.15)}"/><stop offset="1" stop-color="${shade(base, -0.6)}"/></linearGradient>`;
    return id;
  }
  function cyl(x, y, z, r, h, base, o = {}) {
    const rt = o.rt != null ? o.rt : r;
    const b = P(x, y, z), t = P(x, y, z + h);
    const rb = r * S, rT = rt * S, eb = rb * sp, eT = rT * sp;
    const body = `<path d="M${f1(t[0] - rT)} ${f1(t[1])}L${f1(b[0] - rb)} ${f1(b[1])}A${f1(rb)} ${f1(eb)} 0 0 0 ${f1(b[0] + rb)} ${f1(b[1])}L${f1(t[0] + rT)} ${f1(t[1])}Z" fill="url(#${grad(base)})" stroke="${shade(base, -0.7)}" stroke-width="1"/>`;
    const top = o.noTop ? '' : `<ellipse cx="${f1(t[0])}" cy="${f1(t[1])}" rx="${f1(rT)}" ry="${f1(eT)}" fill="${shade(base, 0.7)}" stroke="${shade(base, -0.5)}" stroke-width="1"/>`;
    return `<g${o.cls ? ` class="${o.cls}"` : ''}>${body}${top}</g>`;
  }
  // a stack of porcelain sheds (insulator / bushing)
  function insulator(x, y, z, n, r, base) {
    let s = '';
    for (let i = 0; i < n; i++) s += cyl(x, y, z + i * r * 0.9, i % 2 ? r * 0.62 : r, r * 0.7, base);
    return s;
  }

  /* ---------- wires ---------- */
  function catenary(a, b, sag, n = 28) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      pts.push(P(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - 4 * sag * u * (1 - u)));
    }
    return 'M' + pts.map(pt).join('L');
  }
  // a solid conductor + glowing pulses that run inside it (dir 1 = a→b, -1 = b→a)
  function wire(d, k, cls, dir = 1, w = 6.5) {
    const c = W[k];
    return `<g class="ri-wire ${cls}">
      <path d="${d}" stroke="${shade(c, -0.75)}" stroke-width="${w + 3}" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="${mix(c, '#ffffff', 0.45)}" stroke-width="1.6" fill="none" stroke-linecap="round" transform="translate(0 -1.4)" opacity=".8"/>
      <path class="pz" data-dir="${dir}" data-k="${k}" d="${d}" stroke="${mix(c, '#ffffff', 0.35)}" stroke-width="${w + 9}" fill="none" stroke-linecap="round" opacity=".45"/>
      <path class="pz" data-dir="${dir}" data-k="${k}" d="${d}" stroke="#ffffff" stroke-width="${w - 2.6}" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  /* ---------- scene parts ---------- */
  // geometry of one house / the workshop, placed along x (depth and heights are fixed)
  const mkHouse = (x0) => ({ x0, x1: x0 + 370, y0: 150, y1: 400, h: 135, mast: [x0 + 382, 178] });
  const mkFact = (x0) => ({ x0, x1: x0 + 560, y0: 120, y1: 440, h: 160, H: 72, n: 4, mast: [x0 + 574, 150] });
  let V = null;   // the variant being built / animated (set by build() and frame())

  function ground() {
    const { x0, x1, y0, y1 } = V.ISL, th = 30;
    let s = box(x0, y0, -th, x1 - x0, y1 - y0, th, '#EEF0EA', { lam: 0.2 });
    // top re-painted flat & warm, sides shaded
    s += face([[x0, y0, 0], [x0, y1, 0], [x1, y1, 0], [x1, y0, 0]], '#F3F4EF', { flat: true, stroke: '#DADDD4' });
    // grass beds
    s += face([[x0 + 30, 445, 0.5], [x0 + 30, 495, 0.5], [x1 - 30, 495, 0.5], [x1 - 30, 445, 0.5]], '#E4ECD9', { flat: true, stroke: false });
    s += face([[x0 + 30, -60, 0.5], [x0 + 30, -40, 0.5], [x1 - 30, -40, 0.5], [x1 - 30, -60, 0.5]], '#E4ECD9', { flat: true, stroke: false });
    // paved paths to the doors
    V.houses.forEach(({ g }) => {
      const a = g.x0 + 145, b = g.x0 + 205;
      s += face([[a, g.y1, 1], [a, y1, 1], [b, y1, 1], [b, g.y1, 1]], '#E3E5E8', { flat: true, stroke: '#D3D6DA' });
    });
    { const g = V.fact.g, a = g.x0 + 385, b = g.x0 + 535;
      s += face([[a, g.y1, 1], [a, y1, 1], [b, y1, 1], [b, g.y1, 1]], '#DEE1E5', { flat: true, stroke: '#CDD1D6' }); }
    // curb line along the back (pole line)
    s += face([[x0 + 30, -40, 1], [x0 + 30, 40, 1], [x1 - 30, 40, 1], [x1 - 30, -40, 1]], '#E9EBE6', { flat: true, stroke: false });
    return s;
  }

  function pole(x, top, o = {}) {
    let s = '';
    s += box(x - 16, -16, 0, 32, 32, 10, '#BFC4CA');                 // footing collar
    s += cyl(x, 0, 10, 11, top - 10, '#C7CBD0', { rt: 7.5 });         // spun concrete pole
    s += `<circle cx="${f1(P(x, 8, 120)[0])}" cy="${f1(P(x, 8, 120)[1])}" r="${f1(3 * S)}" fill="#6B7280"/>`; // number plate rivet
    if (o.rack !== false) {
      // steel rack with four spool insulators
      s += box(x - 4, 8, 316, 8, 5, 150, '#8E96A1');
      ['R', 'S', 'T', 'N'].forEach((k) => {
        s += box(x - 3, 9, PH_Z[k] - 3, 6, 10, 6, '#7D8590');
        s += cyl(x, 20, PH_Z[k] - 9, 6, 16, '#F2EEE6');
      });
    }
    return s;
  }

  function trafo() {
    let s = '';
    const x = 0;
    // MV line arriving from the left (thin, neutral grey)
    [-60, 0, 60].forEach((y) => {
      s += `<path d="${catenary([-700, y, 660], [x, y, 628], 30)}" stroke="#5B6470" stroke-width="2.6" fill="none"/>`;
    });
    s += pole(x, 612, { rack: false });
    // MV cross-arm + pin insulators
    s += box(x - 6, -74, 598, 12, 148, 10, '#9AA1AA');
    [-60, 0, 60].forEach((y) => { s += insulator(x, y, 608, 3, 7.5, '#8F7E74'); });
    // cut-out arm + fuse cut-outs, jumpers down to the MV bushings
    s += box(x - 5, -64, 520, 10, 128, 8, '#9AA1AA');
    [-50, 0, 50].forEach((y, i) => {
      s += line3([x, y, 628], [x + 10, y + 4, 572], '#3F4651', 2.2);
      s += box(x + 6, y - 4, 528, 9, 9, 46, '#6E5F58');
      s += line3([x + 10, y + 4, 528], [-40 + i * 34, 34, 346], '#3F4651', 2.2);
    });
    // hanger bands
    s += box(x - 12, 8, 278, 24, 9, 9, '#5F6772');
    s += box(x - 12, 8, 196, 24, 9, 9, '#5F6772');
    // tank with cooling fins
    const tx0 = -66, tx1 = 66, ty0 = 16, ty1 = 88, tz0 = 170, tz1 = 300, tb = '#9AA3AE';
    s += box(tx0, ty0, tz0, tx1 - tx0, ty1 - ty0, tz1 - tz0, tb);
    for (let i = 0; i < 11; i++) s += box(tx0 + 7 + i * 11.6, ty1, tz0 + 14, 4.5, 13, tz1 - tz0 - 30, tb);
    for (let i = 0; i < 5; i++) s += box(tx1, ty0 + 8 + i * 13, tz0 + 14, 13, 4.5, tz1 - tz0 - 30, tb);
    s += box(tx0 - 5, ty0 - 5, tz1, tx1 - tx0 + 10, ty1 - ty0 + 10, 8, '#8A939E');            // lid
    s += box(tx0 - 2, ty0 - 2, tz0 - 8, tx1 - tx0 + 4, ty1 - ty0 + 4, 8, '#7F8893');          // base frame
    // MV bushings
    [-40, -6, 28].forEach((dx) => { s += insulator(dx, 34, tz1 + 8, 4, 7, '#8F7E74'); });
    // LV rack on the pole
    s += box(x - 4, 8, 316, 8, 5, 150, '#8E96A1');
    ['R', 'S', 'T', 'N'].forEach((k) => {
      s += box(x - 3, 9, PH_Z[k] - 3, 6, 10, 6, '#7D8590');
      s += cyl(x, 20, PH_Z[k] - 9, 6, 16, '#F2EEE6');
    });
    // LV bushings on the front edge, leads up to the rack
    s += `<g class="ri-lv">`;
    ['R', 'S', 'T', 'N'].forEach((k, i) => {
      const bx = 54 - i * 17, by = 74;
      s += insulator(bx, by, tz1 + 8, 2, 5, '#E9E4DA');
      s += wire(catenary([bx, by, tz1 + 18], [x + 6, 24, PH_Z[k] + 1], 0, 6), k, useCls(V.all.filter((u) => u.ph.includes(k))), k === 'N' ? -1 : 1, 4.5);
    });
    s += `</g>`;
    // PHB-TR panel lower on the pole
    const px0 = -44, px1 = 44, py0 = 18, py1 = 52, pz0 = 40, pz1 = 140, pb = '#B7BEC6';
    s += box(-6, 8, pz1, 12, 10, tz0 - pz1 - 8, '#8E96A1');                 // cable riser
    s += box(px0, py0, pz0, px1 - px0, py1 - py0, pz1 - pz0, pb);
    s += box(px0 - 3, py0 - 3, pz1, px1 - px0 + 6, py1 - py0 + 6, 5, '#A5ADB6');
    s += line3([0, py1, pz0 + 6], [0, py1, pz1 - 6], shade(pb, -0.5), 1.3);
    for (let i = 0; i < 5; i++) s += line3([px0 + 8, py1, pz1 - 16 - i * 7], [px0 + 34, py1, pz1 - 16 - i * 7], shade(pb, -0.45), 1.6);
    const a = P(24, py1, pz1 - 22), b = P(15, py1, pz1 - 40), c = P(33, py1, pz1 - 40);
    s += `<path d="M${pt(a)}L${pt(b)}L${pt(c)}Z" fill="#F2C230" stroke="#3a3a3a" stroke-width="1"/>`;
    s += box(px0 + 8, py1, pz0 + 14, 10, 2, 16, '#3F4651');
    return s;
  }

  function window3(plane, c, a0, a1, z0, z1, o = {}) {
    const fr = '#FBFBF8';
    let s = onFace(plane, c, a0 - 5, a1 + 5, z0 - 5, z1 + 5, fr, { stroke: '#C9C4B8' });
    s += onFace(plane, c, a0, a1, z0, z1, `url(#${ID}Glass)`, { cls: 'ri-glow' });
    const m = (a0 + a1) / 2, zm = (z0 + z1) / 2;
    const L = (p, q) => line3(plane === 'y' ? [p[0], c, p[1]] : [c, p[0], p[1]], plane === 'y' ? [q[0], c, q[1]] : [c, q[0], q[1]], fr, 2.6);
    s += L([m, z0], [m, z1]);
    if (!o.noBar) s += L([a0, zm], [a1, zm]);
    // sill
    if (plane === 'y') s += box(a0 - 8, c, z0 - 9, a1 - a0 + 16, 6, 5, '#E7E2D6');
    else s += box(c, a0 - 8, z0 - 9, 6, a1 - a0 + 16, 5, '#E7E2D6');
    return s;
  }

  function house(HOUSE) {
    const { x0, x1, y0, y1, h } = HOUSE, dx = x0 - 200, wall = '#F4EFE4', roof = '#B5523B';
    let s = '';
    s += box(x0 - 8, y0 - 8, 0, x1 - x0 + 16, y1 - y0 + 16, 10, '#D9D3C6');  // plinth
    s += box(x0, y0, 10, x1 - x0, y1 - y0, h - 10, wall, { stroke: '#D7CFBF' });
    // front: windows, door, porch
    s += window3('y', y1, x0 + 40, x0 + 125, 52, 112);
    s += window3('y', y1, x1 - 120, x1 - 35, 52, 112);
    s += onFace('y', y1, dx + 350, dx + 402, 10, 118, '#EDE6D8', { stroke: '#C9C0AF' });          // door frame
    s += onFace('y', y1, dx + 355, dx + 397, 10, 113, '#8C5A3C', { stroke: '#6E4630' });
    s += onFace('y', y1, dx + 361, dx + 391, 64, 104, '#9C6847', { stroke: '#6E4630' });
    s += onFace('y', y1, dx + 361, dx + 391, 22, 56, '#9C6847', { stroke: '#6E4630' });
    { const k = P(dx + 390, y1, 62); s += `<circle cx="${f1(k[0])}" cy="${f1(k[1])}" r="${f1(2.6 * S)}" fill="#E8C66A"/>`; }
    s += box(dx + 336, y1, 0, 80, 22, 10, '#D2CBBC');                                         // step
    // porch lamp
    { const k = P(dx + 414, y1 + 2, 120); s += `<circle class="ri-glow" cx="${f1(k[0])}" cy="${f1(k[1])}" r="${f1(5 * S)}" fill="#FFD36B"/>`; }
    // side wall: window + kWh meter
    s += window3('x', x1, 215, 300, 55, 108);
    s += box(x1, 334, 62, 7, 36, 46, '#E9EBEE');                                       // kWh meter box
    s += onFace('x', x1 + 7, 340, 364, 84, 100, '#2B3440');                             // meter window
    s += line3([x1 + 7, 344, 92], [x1 + 7, 358, 92], '#7CFF9B', 1.6);
    // roof (gable, ridge along x)
    const o = 18, rz = h + ((y1 - y0) / 2) * Math.tan(PH * 1.0), ym = (y0 + y1) / 2;
    const ez = h - o * Math.tan(PH);
    const A = [x0 - o, y1 + o, ez], B = [x1 + o, y1 + o, ez], C = [x1 + o, ym, rz], D = [x0 - o, ym, rz];
    // gable triangle on the side wall
    s += face([[x1, y1, h], [x1, ym, rz - 2], [x1, y0, h]], wall, { stroke: '#D7CFBF' });
    { // vent in gable
      const c = P(x1, ym, h + 34);
      s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(9 * S * st + 2)}" ry="${f1(11 * S)}" fill="#6B4A3A" opacity=".75"/>`;
    }
    s += face([A, B, C, D], roof, { stroke: shade(roof, -0.7) });
    // roof slab thickness along the eave and the gable edge
    const T = 7;
    s += face([[A[0], A[1], A[2] - T], [B[0], B[1], B[2] - T], B, A], roof, { lam: -0.2 });
    s += face([[B[0], B[1], B[2] - T], [C[0], C[1], C[2] - T], C, B], roof, { lam: -0.65 });
    // tile courses
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      const p = (Q, R) => [Q[0] + (R[0] - Q[0]) * u, Q[1] + (R[1] - Q[1]) * u, Q[2] + (R[2] - Q[2]) * u];
      s += line3(p(A, D), p(B, C), shade(roof, -0.45), 1.4);
    }
    for (let i = 1; i < 18; i++) {
      const x = A[0] + (B[0] - A[0]) * i / 18;
      s += line3([x, A[1], A[2]], [x, D[1], D[2]], shade(roof, -0.2), 0.8, ' opacity=".55"');
    }
    s += box(x0 - o, ym - 5, rz - 1, x1 - x0 + 2 * o, 10, 7, '#9E4431');                // ridge cap
    // service mast (pipa atap) at the back-right corner + conduit to the meter
    const [mx, my] = HOUSE.mast;
    s += cyl(mx, my, 70, 3.5, 245, '#9AA1AA');
    s += line3([mx, my, 75], [x1 + 4, 352, 100], '#8E96A1', 3);
    s += box(mx - 2, my - 2, 286, 4, 14, 4, '#6B7280');
    s += cyl(mx, my + 12, 280, 5, 14, '#F2EEE6');
    s += cyl(mx, my + 12, 258, 5, 14, '#F2EEE6');
    return s;
  }

  function factory(FACT) {
    const { x0, x1, y0, y1, h, H, n } = FACT, dx = x0 - 880, L = (x1 - x0) / n;
    const clad = '#CBD5E0', roofC = '#6E7B8C';
    let s = '';
    s += box(x0 - 8, y0 - 8, 0, x1 - x0 + 16, y1 - y0 + 16, 12, '#C4C9CF');     // slab
    // front facade with sawtooth outline
    const front = [[x0, y1, 12]];
    for (let i = 0; i < n; i++) front.push([x0 + i * L, y1, h], [x0 + (i + 1) * L, y1, h + H]);
    front.push([x1, y1, 12]);
    s += face(front, clad, { stroke: shade(clad, -0.6), both: true });
    // side wall
    s += face([[x1, y1, 12], [x1, y0, 12], [x1, y0, h + H], [x1, y1, h + H]], clad, { stroke: shade(clad, -0.6) });
    // cladding ribs (front + side)
    for (let x = x0 + 14; x < x1 - 4; x += 14) {
      const i = Math.min(n - 1, Math.floor((x - x0) / L)), top = h + H * ((x - x0 - i * L) / L);
      s += line3([x, y1, 14], [x, y1, top - 1], shade(clad, -0.18), 1, ' opacity=".7"');
    }
    for (let y = y0 + 14; y < y1 - 4; y += 14) s += line3([x1, y, 14], [x1, y, h + H - 1], shade(clad, -0.7), 1, ' opacity=".6"');
    // plinth band
    s += onFace('y', y1 + 0.5, x0, x1, 12, 30, shade(clad, -0.35));
    s += onFace('x', x1 + 0.5, y0, y1, 12, 30, shade(clad, -0.9));
    // window band (lit)
    for (let i = 0; i < 5; i++) {
      const a = x0 + 30 + i * 58;
      s += onFace('y', y1, a - 3, a + 47, 87, 133, '#F7F9FB', { stroke: shade(clad, -0.5) });
      s += onFace('y', y1, a, a + 44, 90, 130, `url(#${ID}Glass)`, { cls: 'ri-glow' });
      s += line3([a + 22, y1, 90], [a + 22, y1, 130], '#F7F9FB', 2.2);
    }
    // roller door + man door
    s += onFace('y', y1, dx + 1262, dx + 1418, 12, 142, shade(clad, -0.55), { stroke: shade(clad, -0.8) });
    s += onFace('y', y1, dx + 1270, dx + 1410, 12, 132, '#9AA6B4', { stroke: '#7A8696' });
    for (let z = 20; z < 132; z += 8) s += line3([dx + 1270, y1, z], [dx + 1410, y1, z], '#8592A1', 1.1);
    s += onFace('y', y1, dx + 1205, dx + 1240, 12, 104, '#4F5D6E', { stroke: '#3B4756' });
    // wall lamp over the door
    { const k = P(dx + 1340, y1 + 2, 152); s += `<ellipse class="ri-glow" cx="${f1(k[0])}" cy="${f1(k[1])}" rx="${f1(9 * S)}" ry="${f1(4 * S)}" fill="#FFD36B"/>`; }
    // side wall: exhaust fan housing, panel, conduit
    const fc = FACT.fan = { y: 360, z: 92, r: 34 };
    s += onFace('x', x1 + 0.6, fc.y - 42, fc.y + 42, fc.z - 42, fc.z + 42, '#AEB8C4', { stroke: '#7C8796' });
    s += `<ellipse cx="${f1(P(x1 + 1, fc.y, fc.z)[0])}" cy="${f1(P(x1 + 1, fc.y, fc.z)[1])}" rx="${f1(fc.r * S * st + 1)}" ry="${f1(fc.r * S * cp)}" fill="#2C3542"/>`;
    s += `<path class="ri-fan" fill="#D5DCE4" stroke="#8994A2" stroke-width="1"/>`;
    s += `<ellipse cx="${f1(P(x1 + 3, fc.y, fc.z)[0])}" cy="${f1(P(x1 + 3, fc.y, fc.z)[1])}" rx="${f1(fc.r * S * st + 1)}" ry="${f1(fc.r * S * cp)}" fill="none" stroke="#6E7A89" stroke-width="1.6"/>`;
    s += box(x1, 196, 60, 9, 46, 62, '#B9C1CA');                                            // 3-phase panel
    s += onFace('x', x1 + 9, 204, 238, 70, 112, '#A9B2BC', { stroke: '#8792A0' });
    s += line3([x1 + 9, 214, 102], [x1 + 9, 230, 102], '#3FA34D', 2.4);
    // roof teeth, left to right (back to front)
    for (let i = 0; i < n; i++) {
      const a = x0 + i * L, b = a + L;
      s += face([[a, y1, h], [b, y1, h + H], [b, y0, h + H], [a, y0, h]], roofC, { stroke: shade(roofC, -0.7) });
      for (let k = 1; k < 9; k++) { const u = k / 9; s += line3([a + L * u, y1, h + H * u], [a + L * u, y0, h + H * u], shade(roofC, -0.35), 1, ' opacity=".6"'); }
      // north-light glazing facing +x
      if (i < n - 1) {
        s += face([[b, y1, h], [b, y0, h], [b, y0, h + H], [b, y1, h + H]], '#E8EDF2', { flat: true, fill: '#F4F6F8', stroke: shade(roofC, -0.5) });
        s += face([[b + 0.5, y1 - 6, h + 6], [b + 0.5, y0 + 6, h + 6], [b + 0.5, y0 + 6, h + H - 6], [b + 0.5, y1 - 6, h + H - 6]], '#000000', { flat: true, fill: `url(#${ID}Glass)`, stroke: 'none', cls: 'ri-glow' });
        for (let y = y0 + 40; y < y1 - 10; y += 40) s += line3([b + 0.6, y, h + 6], [b + 0.6, y, h + H - 6], '#F4F6F8', 2);
      } else {
        // top band of the side wall is glazed too
        s += onFace('x', x1 + 0.5, y0 + 6, y1 - 6, h + 6, h + H - 6, `url(#${ID}Glass)`, { cls: 'ri-glow' });
        for (let y = y0 + 40; y < y1 - 10; y += 40) s += line3([x1 + 0.6, y, h + 6], [x1 + 0.6, y, h + H - 6], shade(clad, -0.2), 2);
      }
      // ridge flashing
      s += line3([b, y1, h + H], [b, y0, h + H], shade(roofC, 0.6), 2);
    }
    // turbine ventilators on two teeth
    FACT.vents = [];
    [1, 2].forEach((i) => {
      const a = x0 + i * L, u = 0.62, x = a + L * u, y = (y0 + y1) / 2 - 20, z = h + H * u;
      FACT.vents.push({ x, y, z: z + 14 });
      s += cyl(x, y, z - 4, 7, 18, '#AEB6C0');
      s += `<g class="ri-vent" data-i="${FACT.vents.length - 1}"></g>`;
    });
    // service mast on the side wall + conduit down to the panel
    const [mx, my] = FACT.mast;
    s += cyl(mx, my, 110, 4, 230, '#9AA1AA');
    s += line3([mx, my, 112], [x1 + 4, 214, 122], '#8E96A1', 3.4);
    s += box(mx - 2, my - 2, 332, 4, 16, 4, '#6B7280');
    [326, 304, 282, 260].forEach((z) => { s += cyl(mx, my + 14, z, 5, 13, '#F2EEE6'); });
    return s;
  }

  function chimney() {
    const [x, y] = V.chim;
    let s = cyl(x, y, 0, 22, 400, '#C2C7CD', { rt: 16 });
    s += cyl(x, y, 372, 17, 18, '#7D8590', { rt: 17 });
    s += cyl(x, y, 390, 18.5, 8, '#9AA1AA');
    return s;
  }

  function tree(x, y, r, hgt) {
    let s = cyl(x, y, 0, 5, hgt * 0.5, '#8B6A4E');
    const c = P(x, y, hgt * 0.55 + r * 0.6);
    s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] + r * S * 0.6)}" rx="${f1(r * S * 0.9)}" ry="${f1(r * S * 0.3)}" fill="#000" opacity=".06"/>`;
    s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * S)}" fill="url(#${ID}Leaf)"/>`;
    s += `<circle cx="${f1(c[0] + r * S * 0.42)}" cy="${f1(c[1] - r * S * 0.55)}" r="${f1(r * S * 0.62)}" fill="url(#${ID}Leaf)"/>`;
    s += `<circle cx="${f1(c[0] - r * S * 0.5)}" cy="${f1(c[1] - r * S * 0.35)}" r="${f1(r * S * 0.56)}" fill="url(#${ID}Leaf)"/>`;
    return s;
  }
  function shadowBlob(x0, y0, x1, y1, dz = 0.4) {
    // soft contact shadow, cast toward +x/-y (light from front-left)
    return `<path d="M${[[x0, y0, dz], [x0, y1, dz], [x1 + 40, y1 - 10, dz], [x1 + 40, y0 - 30, dz]].map((p) => pt(P(...p))).join('L')}Z" fill="#1b2130" opacity=".07" filter="url(#${ID}Blur)"/>`;
  }

  /* ---------- assemble ---------- */
  // class list of the consumers that use an element; elements used by everyone get none (never dimmed)
  function useCls(users) {
    if (users.length === V.all.length) return '';
    return (V.mark ? V.mark + ' ' : '') + users.map((u) => u.cls).join(' ');
  }
  // consumers fed through the span POLES[j] → POLES[j+1] on conductor k (dead-end span: those of the last tap pole)
  function spanUsers(j, k) {
    let u = V.all.filter((c) => c.ph.includes(k) && c.pole > j);
    if (!u.length) {
      const m = Math.max(...V.all.map((c) => c.pole));
      u = V.all.filter((c) => c.ph.includes(k) && c.pole === m);
    }
    return u;
  }

  function build(cfg) {
    V = cfg; ID = cfg.ID;
    const { ISL, POLES } = V, F = V.fact;
    // fit: island + transformer top into the stage
    S = 1; OX = 0; OY = 0;
    const pts = [[ISL.x0, ISL.y0, 0], [ISL.x1, ISL.y0, 0], [ISL.x1, ISL.y1, -30], [ISL.x0, ISL.y1, -30], [0, 0, 640]];
    const pr = pts.map((p) => P(...p));
    const minX = Math.min(...pr.map((p) => p[0])), maxX = Math.max(...pr.map((p) => p[0]));
    const minY = Math.min(...pr.map((p) => p[1])), maxY = Math.max(...pr.map((p) => p[1]));
    S = Math.min(1880 / (maxX - minX), 985 / (maxY - minY));
    OX = 960 - S * (minX + maxX) / 2;
    OY = V.cy != null ? V.cy - S * (minY + maxY) / 2 : 70 - S * minY;

    defs = ''; for (const k in grads) delete grads[k];
    grad('#B8C0CA');
    let main = '';
    for (let i = 0; i < POLES.length - 1; i++) {
      ['N', 'T', 'S', 'R'].forEach((k) => {
        const d = catenary([POLES[i], 26, PH_Z[k] + 4], [POLES[i + 1], 26, PH_Z[k] + 4], 20);
        main += wire(d, k, useCls(spanUsers(i, k)), k === 'N' ? -1 : 1);
      });
    }
    // dead-end on the last pole
    const lastX = POLES[POLES.length - 1];
    const tag = ['R', 'S', 'T', 'N'].map((k) => {
      const p = P(lastX + 30, 26, PH_Z[k] + 4);
      return `<text x="${f1(p[0] + 8)}" y="${f1(p[1] + 11)}" class="ri-k" fill="${W[k]}">${k}</text>`;
    }).join('');

    const hd = V.houses.map((h) => h.ph.map((k, i) => wire(catenary([POLES[h.pole], 26, PH_Z[k] + 4], [h.g.mast[0], h.g.mast[1] + 12, [289, 267][i]], 14), k, useCls([h]), k === 'N' ? -1 : 1, 5.5)).join('')).join('');
    const fd = F.ph.map((k, i) => wire(catenary([POLES[F.pole], 26, PH_Z[k] + 4], [F.g.mast[0], F.g.mast[1] + 14, [335, 313, 291, 269][i]], 16), k, useCls([F]), k === 'N' ? -1 : 1, 5.5)).join('');

    const g = ground();
    const shadows = V.all.map(({ g: b }) => shadowBlob(b.x0, b.y0, b.x1, b.y1)).join('') + shadowBlob(-60, 10, 60, 80);
    const poles = POLES.slice(1).map((x) => pole(x, 480)).join('');
    const tr = trafo();
    const picks = V.all.map((u) => `<g class="ri-pick ${useCls([u])}" data-who="${u.who}">${u === F ? factory(u.g) : house(u.g)}</g>`).join('');
    const ch = chimney();
    const trees = (list) => list.map((a) => tree(...a)).join('');
    const back = trees(V.back), front = trees(V.front);   // built before the template so the trunk gradient lands in defs

    const lab = (x, y, name, rest) => {
      const p = P(x, y, 0);
      return `<text x="${f1(p[0])}" y="${f1(p[1] + 92)}" text-anchor="middle" class="ri-lab"><tspan class="ri-name">${name}</tspan><tspan class="ri-sub" dx="6"> · ${rest}</tspan></text>`;
    };
    // "R + N" / "R S T + N" in phase colours
    const phl = (x, y, ks) => {
      const p = P(x, y, 0);
      return `<text x="${f1(p[0])}" y="${f1(p[1] + V.labDy)}" text-anchor="middle" class="ri-lab ri-phl">${ks.map((k, i) => `<tspan fill="${W[k]}">${i ? ' ' : ''}${k}</tspan>`).join('')}<tspan class="ri-pn"> + N</tspan></text>`;
    };
    const labels = V.all.map((u) => {
      const b = u.g, x = (b.x0 + b.x1) / 2;
      return `<g class="${useCls([u])} ri-labg">${u.label ? lab(x, b.y1, ...u.label) : phl(x, b.y1, u.ph.filter((k) => k !== 'N'))}</g>`;
    }).join('');
    const trl = P(-10, 60, 0);

    return `<svg class="ri-svg" viewBox="0 0 1920 1080" width="1920" height="1080" data-focus="">
      <defs>
        <linearGradient id="${ID}Glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4CC"/><stop offset="1" stop-color="#FFC94D"/></linearGradient>
        <radialGradient id="${ID}Leaf" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#A9CC8E"/><stop offset=".7" stop-color="#6FA25A"/><stop offset="1" stop-color="#4F8044"/></radialGradient>
        <radialGradient id="${ID}Smoke" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#C9CED5" stop-opacity=".9"/><stop offset="1" stop-color="#C9CED5" stop-opacity="0"/></radialGradient>
        <filter id="${ID}Blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
        ${defs}
      </defs>
      <g class="ri-ground">${g}${shadows}</g>
      <g class="ri-back">${back}<g class="${useCls([F])}">${ch}</g></g>
      <g class="ri-poles">${poles}${tr}</g>
      <g class="ri-main">${main}</g>
      ${picks}
      <g class="ri-drops">${hd}${fd}</g>
      <g class="ri-front">${front}</g>
      <g class="ri-smoke ${useCls([F])}"></g>
      ${tag}
      <text x="${f1(trl[0])}" y="${f1(trl[1] + 70)}" text-anchor="middle" class="ri-tr">Trafo PLN</text>
      ${labels}
    </svg>`;
  }

  /* ---------- live parts ---------- */
  function fanPath(FACT, t) {
    const { x1 } = FACT, f = FACT.fan, a0 = t * 2.4;
    let d = '';
    for (let b = 0; b < 4; b++) {
      const a = a0 + b * Math.PI / 2;
      const pts = [[6, -5], [f.r - 4, -12], [f.r - 2, 4], [6, 5]].map(([r, w]) => {
        const ca = Math.cos(a), sa = Math.sin(a);
        const u = r * ca - w * sa, v = r * sa + w * ca;
        return P(x1 + 2, f.y + u, f.z + v);
      });
      d += 'M' + pts.map(pt).join('L') + 'Z';
    }
    const c = P(x1 + 2, f.y, f.z);
    d += `M${f1(c[0] - 4)} ${f1(c[1])}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`;
    return d;
  }
  function ventSvg(v, t, gid) {
    const r = 22, hh = 26, ang = t * 1.6;
    const b = P(v.x, v.y, v.z), tp = P(v.x, v.y, v.z + hh);
    const R = r * S, e = R * sp;
    let s = `<path d="M${f1(tp[0] - R)} ${f1(tp[1])}L${f1(b[0] - R)} ${f1(b[1])}A${f1(R)} ${f1(e)} 0 0 0 ${f1(b[0] + R)} ${f1(b[1])}L${f1(tp[0] + R)} ${f1(tp[1])}Z" fill="url(#${gid})" stroke="#7C8796" stroke-width="1"/>`;
    for (let i = 0; i < 16; i++) {
      const a = ang + i * Math.PI * 2 / 16, c = Math.cos(a), sn = Math.sin(a);
      if (sn < 0) continue;                                     // back half hidden
      const x = R * c;
      const col = shade('#9AA4B1', -1 + 0.5 * sn - 0.5 * c);
      s += `<path d="M${f1(b[0] + x)} ${f1(b[1] + e * sn)}Q${f1(b[0] + x + R * 0.35 * sn)} ${f1((b[1] + tp[1]) / 2 + e * sn)} ${f1(tp[0] + x)} ${f1(tp[1] + e * sn)}" stroke="${col}" stroke-width="${f1(1.2 + 1.6 * sn)}" fill="none"/>`;
    }
    // dome cap
    s += `<path d="M${f1(tp[0] - R)} ${f1(tp[1])}A${f1(R)} ${f1(R * 0.75)} 0 0 1 ${f1(tp[0] + R)} ${f1(tp[1])}A${f1(R)} ${f1(e)} 0 0 1 ${f1(tp[0] - R)} ${f1(tp[1])}Z" fill="url(#${gid})" stroke="#7C8796" stroke-width="1"/>`;
    return s;
  }

  /* ---------- variants ---------- */
  function variant(o) {
    const houses = o.houses.map((h) => ({ ...h, g: mkHouse(h.x0) }));
    const fact = { ...o.fact, ph: ['R', 'S', 'T', 'N'], g: mkFact(o.fact.x0) };
    return { ...o, houses, fact, all: [...houses, fact], chim: [o.fact.x0 + 70, 86] };
  }
  const VARIANTS = [
    // slide 8: one house on R + N, the workshop on R S T + N
    variant({
      id: 'rumah-industri', ID: 'ri', mark: '',
      POLES: [0, 680, 1240, 1700],
      ISL: { x0: -160, x1: 1770, y0: -80, y1: 520 },
      houses: [{ x0: 200, who: 'house', cls: 'uh', ph: ['R', 'N'], pole: 1, label: ['Rumah', '1 fasa · 220 V'] }],
      fact: { x0: 880, who: 'fact', cls: 'uf', pole: 2, label: ['Industri', '3 fasa · 380 V'] },
      back: [[725, 300, 50, 130]],
      front: [[-100, 450, 44, 110], [1590, 330, 54, 140], [150, 430, 24, 28], [640, 470, 20, 24], [1500, 480, 24, 28]],
    }),
    // slide 16: PLN spreads the houses over R, S, T; the workshop takes all three
    variant({
      id: 'rumah-industri-2', ID: 'rj', mark: 'uv', labDy: 84, cy: 500,
      POLES: [0, 620, 1060, 1500, 1920, 2380],
      ISL: { x0: -160, x1: 2450, y0: -80, y1: 520 },
      houses: [
        { x0: 160, who: 'h1', cls: 'u1', ph: ['R', 'N'], pole: 1 },
        { x0: 600, who: 'h2', cls: 'u2', ph: ['S', 'N'], pole: 2 },
        { x0: 1040, who: 'h3', cls: 'u3', ph: ['T', 'N'], pole: 3 },
      ],
      fact: { x0: 1560, who: 'f', cls: 'u4', pole: 4 },
      back: [],
      front: [[-100, 450, 44, 110], [2270, 330, 54, 140], [100, 440, 20, 24], [565, 470, 18, 22], [1005, 470, 18, 22], [1460, 478, 20, 24], [2200, 486, 22, 26]],
    }),
  ];

  VARIANTS.forEach((cfg) => Deck.register(cfg.id, {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = build(cfg);
      c.V = cfg; c.cam = [S, OX, OY]; c.vg = grads['#B8C0CA'];
      const svg = m.querySelector('.ri-svg');
      c.pulses = [...svg.querySelectorAll('.pz')].map((p) => {
        const len = p.getTotalLength();
        const n = Math.max(1, Math.round(len / 150)), per = len / n;
        p.style.strokeDasharray = `14 ${f1(per - 14)}`;
        return { p, per, dir: +p.dataset.dir, ph: { R: 0, S: 50, T: 100, N: 20 }[p.dataset.k] };
      });
      c.fan = svg.querySelector('.ri-fan');
      c.vents = [...svg.querySelectorAll('.ri-vent')];
      // smoke puffs
      const sm = svg.querySelector('.ri-smoke');
      c.smoke = [];
      for (let i = 0; i < 7; i++) {
        const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        e.setAttribute('fill', `url(#${cfg.ID}Smoke)`); sm.appendChild(e); c.smoke.push(e);
      }
      c.focus = null;
      const setF = (f) => { c.focus = f; svg.dataset.focus = f || ''; };
      svg.querySelectorAll('.ri-pick').forEach((g) => g.addEventListener('click', (e) => {
        e.stopPropagation();
        setF(c.focus === g.dataset.who ? null : g.dataset.who);
      }));
      svg.addEventListener('click', () => setF(null));
    },
    frame(t, dt, el, c) {
      if (!c.pulses) return;
      V = c.V; [S, OX, OY] = c.cam;
      const F = V.fact.g, CHIM = V.chim;
      for (const q of c.pulses) q.p.style.strokeDashoffset = f1(-q.dir * ((t * 95 + q.ph) % q.per));
      c.fan.setAttribute('d', fanPath(F, t));
      c.vents.forEach((g, i) => { g.innerHTML = ventSvg(F.vents[i], t + i * 0.7, c.vg); });
      c.smoke.forEach((e, i) => {
        const u = ((t * 0.12 + i / c.smoke.length) % 1);
        const p = P(CHIM[0] + u * 110 + Math.sin(u * 6 + i) * 10, CHIM[1] - u * 40, 400 + u * 200);
        e.setAttribute('cx', f1(p[0])); e.setAttribute('cy', f1(p[1]));
        e.setAttribute('r', f1((14 + u * 46) * S));
        e.setAttribute('opacity', f1(Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.85 * 100) / 100);
      });
    },
  }));
})();
