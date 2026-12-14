/* Slides 11–12: CNC end mill cutting under 1-phase vs 3-phase power.
   #cnc-cut    – 1-phase: pulsing torque + cutting load → spindle nearly stalls, rough wall.
   #cnc-stabil – side by side 1 fasa vs 3 fasa (flat power → steady rpm, smooth wall).

   Physics (time slowed ~80×, f_listrik = 0.6 Hz):
     J·dω/dt = T_motor − T_potong − b·ω
     T_motor = K·s(t)·(ω_sync − ω)       s(t) = 2·sin²(ωe·t) (1 fasa)  or  1 (3 fasa)
   ω is normalised (1 ≈ 8 000 rpm). */
(function () {
  const TAU = Math.PI * 2;
  const FE = 0.6;                    // electrical cycles per second (slowed down)
  const J = 0.33, K = 9, B = 0.2, C_LOAD = 1.6, W_SYNC = 1.15;
  const RPM = 8000;                  // displayed rpm at ω = 1
  const REV = 2.2;                   // visual revolutions per second at ω = 1
  const NF = 4;                      // flutes
  const VF = 55;                     // table feed, world units / s
  const R = 80, DEPTH = 90, AE = 60; // tool radius, axial depth, radial depth of cut
  const KY = 0.45, KZ = 0.9;         // projection: depth squash, height
  const BLK_Y = 200, BLK_H = 210;    // workpiece half-width and height
  const Y_WALL = -BLK_Y + AE;        // nominal machined wall
  const YC = Y_WALL - R;             // tool axis
  const XC = Math.sqrt(R * R - (R - AE) ** 2);   // where the tool circle leaves the block
  const EXAG = 4.5, CAP = 26;        // scallop exaggeration (for visibility)
  const HEL = Math.tan(30 * Math.PI / 180) / R;
  const TW = 2 / FE;                 // chart window = 2 electrical cycles
  const NB = 420;                    // chart buckets
  const C = Viz.C;

  const hash = (x) => { const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => Math.round(n / 10) * 10 >= 1000 ? (Math.round(n / 10) * 10).toLocaleString('id-ID') : String(Math.round(n / 10) * 10);

  /* ------------------------------------------------------------------ */
  class Sim {
    constructor(mode) { this.mode = mode; this.reset(); }
    reset() {
      this.t = 0; this.w = 1; this.phi = 0; this.F = 0; this.teeth = 0;
      this.marks = []; this.samples = []; this.chips = []; this.load = true; this.eng = 1;
      this.trace = new Float32Array(NB).fill(NaN); this.lastB = -1;
      this.recent = [];
      this.p = 0;
    }
    shape(t) { return this.mode === 1 ? 2 * Math.sin(TAU * FE * t) ** 2 : 1; }
    step(dt, fx) {
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i++) {
        this.t += h;
        this.eng += ((this.load ? 1 : 0) - this.eng) * Math.min(1, h * 2.6);
        if (Math.abs(this.eng - (this.load ? 1 : 0)) < 1e-3) this.eng = this.load ? 1 : 0;
        const cut = clamp((this.eng - 0.55) / 0.45, 0, 1);   // tool in the material
        const Tm = K * this.shape(this.t) * (W_SYNC - this.w);
        const Tc = C_LOAD * cut * (1 + 0.1 * Math.sin(2.3 * this.t) + 0.08 * Math.sin(5.7 * this.t + 1.3) + 0.05 * Math.sin(11.9 * this.t + 0.4));   // material is never perfectly uniform
        this.w += (Tm - Tc - B * this.w) / J * h;
        if (this.w < 0) this.w = 0;
        this.phi += TAU * REV * this.w * h;
        this.F += VF * cut * cut * h;
        const k = Math.floor(this.phi * NF / TAU);
        if (k > this.teeth) {
          this.teeth = k;
          if (cut > 0.9) {
            this.marks.push({ u: this.F });
            if (fx) this.spawnChips();
          }
        }
      }
      // prune old marks (stay well outside the widest view)
      while (this.marks.length && this.marks[0].u < this.F - 2200) this.marks.shift();
      if (this.eng > 0.9) {
        const last = this.samples[this.samples.length - 1];
        if (!last || this.F - last[0] > 0.8) this.samples.push([this.F, this.w]);
        else if (this.w < last[1]) last[1] = this.w;      // keep the dips
      }
      while (this.samples.length && this.samples[0][0] < this.F - 2200) this.samples.shift();
      // chips
      for (const c of this.chips) {
        c.vz -= 1100 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.va * dt; c.life -= dt;
      }
      this.chips = this.chips.filter((c) => c.life > 0);
      // chart trace + recent rpm range
      const u = (this.t % TW) / TW, b = Math.floor(u * NB);
      if (this.lastB < 0) this.lastB = b;
      let j = this.lastB;
      while (j !== b) { j = (j + 1) % NB; this.trace[j] = this.w; }
      this.trace[b] = this.w; this.lastB = b;
      this.recent.push([this.t, this.w]);
      while (this.recent.length && this.recent[0][0] < this.t - 2.4) this.recent.shift();
      this.p = this.mode === 1 ? Math.sin(TAU * FE * this.t) ** 2 : 1;
    }
    spawnChips() {
      const n = 1 + (Math.random() < 0.6 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        // chips leave where the tooth exits the material (front edge of the block),
        // thrown along the tangent (spindle turns clockwise seen from above)
        const side = Math.random() < 0.75 ? 1 : -1;
        const x = side * (XC - 6 - Math.random() * 14), y = -BLK_Y + Math.random() * 10;
        const rx = x, ry = y - YC;
        const sp = (260 + Math.random() * 300) * (0.3 + 0.8 * this.w);
        const tx = ry / R, ty = -rx / R;
        this.chips.push({
          x, y, z: -DEPTH * (0.2 + Math.random() * 0.6), vx: tx * sp + (Math.random() - 0.5) * 90, vy: ty * sp + (Math.random() - 0.5) * 90,
          vz: 120 + Math.random() * 300 * (0.4 + this.w), a: Math.random() * TAU, va: (Math.random() - 0.5) * 24,
          life: 0.9 + Math.random() * 0.6, col: ['#8E99A6', '#C9A15B', '#6E7FA0', '#B6BCC4', '#A9835A'][Math.floor(Math.random() * 5)],
          s: 8 + Math.random() * 7,
        });
      }
    }
    range() {
      let mn = 9, mx = 0;
      for (const [, w] of this.recent) { mn = Math.min(mn, w); mx = Math.max(mx, w); }
      return this.recent.length ? [mn, mx] : [this.w, this.w];
    }
    prerun(sec) { const h = 1 / 120; for (let s = 0; s < sec; s += h) this.step(h, false); }
  }

  /* ------------------------------------------------------------------ */
  /* Shoulder (side) milling along the front edge of the block.
     The machined wall faces the viewer; what is left on it is the envelope
     of the tooth circles → scallops. Returns y of the wall surface and a
     roughness 0..1 for relative x (u − F). null = not cut (ahead of the tool). */
  // spindle speed that was cutting at workpiece position u
  function wAt(sim, u) {
    const a = sim.samples;
    if (!a.length || u >= sim.F) return sim.w;
    let lo = 0, hi = a.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid][0] > u) hi = mid; else lo = mid + 1; }
    if (lo === 0) return a[0][1];
    if (lo >= a.length) return a[a.length - 1][1];
    const [u0, w0] = a[lo - 1], [u1, w1] = a[lo];
    return w0 + (w1 - w0) * (u1 > u0 ? (u - u0) / (u1 - u0) : 0);
  }
  // slow spindle → big chip per tooth → high force → the tool bends away and tears the wall
  const devOf = (w) => 20 * Math.pow(clamp((0.85 - w) / 0.75, 0, 1), 1.4);
  const roughOf = (w) => clamp((0.72 - w) / 0.5, 0, 1);

  function profileAt(sim, x) {
    if (x >= 0) return x <= XC ? { yw: YC + Math.sqrt(R * R - x * x), rough: 0 } : null;
    const u = sim.F + x, m = sim.marks;
    let lo = 0, hi = m.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (m[mid].u > u) hi = mid; else lo = mid + 1; }
    const a = lo > 0 ? m[lo - 1].u : -1e9;
    const b = lo < m.length ? m[lo].u : sim.F;          // the tool itself is the newest "mark"
    let best = 0;
    for (const c of [a, b]) { const d = u - c; if (Math.abs(d) < R) best = Math.max(best, Math.sqrt(R * R - d * d)); }
    const cusp = (R - best) * EXAG;
    let q = CAP * (1 - Math.exp(-cusp / CAP));             // feed-mark scallops (soft cap)
    const w = wAt(sim, u), rough = roughOf(w);
    const blend = clamp(-x / 40, 0, 1);
    q += devOf(w) * blend;                                  // deflection bump
    q += (hash(Math.floor(u * 0.6)) - 0.3) * rough * 7 * blend;   // torn material
    return { yw: Y_WALL - q, rough: rough * blend };
  }

  /* Draw the machining scene into box. S = world→px scale. */
  function drawScene(g, sim, box, S, o) {
    o = o || {};
    const ox = box.x + box.w * (o.toolX || 0.6), oy = box.y + box.h * (o.surfY || 0.5);
    g.save();
    g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip();
    g.translate(ox, oy); g.scale(S, S);
    const xL = (box.x - ox) / S - 4, xR = (box.x + box.w - ox) / S + 4;
    const Y = (y, z) => -y * KY - z * KZ;

    // ---- precompute the machined wall
    const step = 1.6 / S, cols = [];
    for (let x = xL; x < XC; x += step) { const p = profileAt(sim, x); cols.push([x, p.yw, p.rough]); }
    cols.push([XC, -BLK_Y, 0]);

    // ---- machine table (moves with the work)
    const tt = g.createLinearGradient(0, Y(-BLK_Y, -BLK_H), 0, Y(-BLK_Y - 170, -BLK_H));
    tt.addColorStop(0, '#59626C'); tt.addColorStop(1, '#78818B');
    g.fillStyle = tt; g.fillRect(xL, Y(-BLK_Y + 40, -BLK_H), xR - xL, Y(-BLK_Y - 170, -BLK_H) - Y(-BLK_Y + 40, -BLK_H));
    g.fillStyle = '#3B4249'; g.fillRect(xL, Y(-BLK_Y - 170, -BLK_H), xR - xL, 120);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(xL, Y(-BLK_Y - 170, -BLK_H), xR - xL, 2 / S);
    g.fillStyle = 'rgba(20,24,28,.5)';
    [-BLK_Y - 60, -BLK_Y - 130].forEach((yy) => g.fillRect(xL, Y(yy, -BLK_H) - 6, xR - xL, 11));
    const pitch = 300, first = Math.floor((sim.F + xL) / pitch) * pitch;
    for (let u = first; u < sim.F + xR + pitch; u += pitch) {
      const bx = u - sim.F, by = Y(-BLK_Y - 95, -BLK_H);
      g.fillStyle = '#262B30'; g.beginPath(); g.ellipse(bx, by + 4, 26, 26 * KY, 0, 0, TAU); g.fill();
      g.fillStyle = '#A3ACB6'; g.beginPath(); g.ellipse(bx, by - 2, 19, 19 * KY, 0, 0, TAU); g.fill();
    }

    // ---- block: front face below the step (everywhere)
    const ff = g.createLinearGradient(0, Y(-BLK_Y, 0), 0, Y(-BLK_Y, -BLK_H));
    ff.addColorStop(0, '#B9C1CA'); ff.addColorStop(1, '#858E99');
    g.fillStyle = ff;
    g.fillRect(xL, Y(-BLK_Y, -DEPTH), xR - xL, Y(-BLK_Y, -BLK_H) - Y(-BLK_Y, -DEPTH));
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(xL, Y(-BLK_Y, -BLK_H) - 3 / S, xR - xL, 3 / S);

    // ---- step floor (z = −DEPTH) with the tooth marks
    const floor = new Path2D();
    floor.moveTo(xL, Y(-BLK_Y, -DEPTH));
    for (const [x, yw] of cols) floor.lineTo(x, Y(yw, -DEPTH));
    floor.lineTo(XC, Y(-BLK_Y, -DEPTH)); floor.closePath();
    g.save(); g.clip(floor);
    const fl = g.createLinearGradient(0, Y(Y_WALL, -DEPTH), 0, Y(-BLK_Y, -DEPTH));
    fl.addColorStop(0, '#8E98A3'); fl.addColorStop(0.35, '#D7DCE2'); fl.addColorStop(1, '#EEF1F4');
    g.fillStyle = fl; g.fillRect(xL, Y(Y_WALL + 30, -DEPTH), XC - xL, Y(-BLK_Y, -DEPTH) - Y(Y_WALL + 30, -DEPTH) + 2);
    for (const [x, , r] of cols) if (r > 0.05) { g.fillStyle = `rgba(150,96,60,${(r * 0.3).toFixed(3)})`; g.fillRect(x, Y(Y_WALL + 30, -DEPTH), step + 0.6, 80); }
    const m = sim.marks;
    for (let i = m.length - 1; i >= 0; i--) {
      const cx = m[i].u - sim.F;
      if (cx < xL - R) break;
      if (cx > 0) continue;
      const rough = roughOf(wAt(sim, m[i].u));
      g.strokeStyle = `rgba(50,58,68,${(0.14 + rough * 0.4).toFixed(3)})`;
      g.lineWidth = (1.1 + rough * 2) / S;
      g.beginPath(); g.ellipse(cx, Y(YC, -DEPTH), R, R * KY, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    }
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2 / S;
    g.beginPath(); g.moveTo(xL, Y(-BLK_Y, -DEPTH)); g.lineTo(XC, Y(-BLK_Y, -DEPTH)); g.stroke();

    // ---- the machined wall, column by column (light from the left)
    const wallH = DEPTH * KZ;
    for (let i = 0; i < cols.length - 1; i++) {
      const [x, yw, r] = cols[i];
      const a = cols[Math.max(0, i - 1)][1], b = cols[Math.min(cols.length - 1, i + 1)][1];
      const slope = (b - a) / (2 * step);            // dy/dx: + means wall recedes to the right
      const u = sim.F + x;
      const l = clamp(168 + slope * 150 - r * 30 + (hash(Math.floor(u * 0.8)) - 0.5) * r * 90, 60, 240);
      const y0 = Y(yw, 0);
      const gr = g.createLinearGradient(0, y0, 0, y0 + wallH);
      gr.addColorStop(0, `rgb(${(l + 12) | 0},${(l + 18) | 0},${(l + 26) | 0})`);
      gr.addColorStop(1, `rgb(${(l - 34) | 0},${(l - 28) | 0},${(l - 18) | 0})`);
      g.fillStyle = gr;
      g.fillRect(x, y0, step + 0.7, wallH);
      if (r > 0.05) {     // rubbing → heat discoloration (temper colours: straw → brown → blue)
        const hh = hash(Math.floor(u * 0.08));
        g.fillStyle = hh < 0.4 ? `rgba(176,128,56,${(r * 0.42).toFixed(3)})` : hh < 0.75 ? `rgba(130,78,48,${(r * 0.42).toFixed(3)})` : `rgba(70,84,160,${(r * 0.38).toFixed(3)})`;
        g.fillRect(x, y0, step + 0.7, wallH);
      }
    }
    // wall / floor junction shadow + top edge
    g.strokeStyle = 'rgba(25,30,38,.5)'; g.lineWidth = 3 / S; g.beginPath();
    cols.forEach(([x, yw], i) => { const yy = Y(yw, -DEPTH); i ? g.lineTo(x, yy) : g.moveTo(x, yy); });
    g.stroke();

    // ---- top face (z = 0)
    const topGrad = g.createLinearGradient(0, Y(BLK_Y, 0), 0, Y(-BLK_Y, 0));
    topGrad.addColorStop(0, '#D3D9E0'); topGrad.addColorStop(1, '#E9EDF1');
    const top = new Path2D();
    top.moveTo(xL, Y(BLK_Y, 0));
    top.lineTo(xL, Y(cols[0][1], 0));
    for (const [x, yw] of cols) top.lineTo(x, Y(yw, 0));
    top.lineTo(xR, Y(-BLK_Y, 0)); top.lineTo(xR, Y(BLK_Y, 0)); top.closePath();
    g.fillStyle = topGrad; g.fill(top);
    g.save(); g.clip(top);
    g.strokeStyle = 'rgba(110,122,138,.13)'; g.lineWidth = 1.5 / S;
    for (let i = 0; i < 22; i++) {
      const yy = -BLK_Y + 12 + i * 18, off = (hash(i) * 400 + sim.F) % 400;
      g.setLineDash([60 + hash(i + 3) * 120, 40 + hash(i + 7) * 90]); g.lineDashOffset = off;
      g.beginPath(); g.moveTo(xL, Y(yy, 0)); g.lineTo(xR, Y(yy, 0)); g.stroke();
    }
    g.setLineDash([]); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2 / S;
    g.beginPath(); g.moveTo(xL, Y(BLK_Y, 0)); g.lineTo(xR, Y(BLK_Y, 0)); g.stroke();
    // machined top edge (shows the waviness)
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.4 / S; g.beginPath();
    cols.forEach(([x, yw], i) => { i ? g.lineTo(x, Y(yw, 0)) : g.moveTo(x, Y(yw, 0)); });
    g.stroke();

    // ---- uncut front face ahead of the tool
    if (xR > XC) {
      g.fillStyle = ff; g.fillRect(XC, Y(-BLK_Y, 0), xR - XC, Y(-BLK_Y, -DEPTH) - Y(-BLK_Y, 0) + 1);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2 / S;
      g.beginPath(); g.moveTo(XC, Y(-BLK_Y, 0)); g.lineTo(xR, Y(-BLK_Y, 0)); g.stroke();
    }

    // ---- tool + spindle
    const lift = (1 - sim.eng) * (DEPTH + 40);
    g.save(); g.translate(0, Y(YC, 0)); drawTool(g, sim, lift, S, o); g.restore();

    // ---- chips
    for (const c of sim.chips) {
      const al = clamp(c.life / 0.5, 0, 1);
      g.save(); g.translate(c.x, Y(c.y, c.z)); g.rotate(c.a); g.globalAlpha = al;
      g.strokeStyle = c.col; g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, c.s, 0.3, 3.7); g.stroke();
      g.restore();
    }

    // ---- stall warning
    if (o.badge !== false && sim.eng > 0.9 && sim.w < 0.3) {
      const a = clamp((0.3 - sim.w) / 0.12, 0, 1);
      g.save(); g.globalAlpha = a; g.translate(R + 70, Y(YC, 0) - 40); g.scale(1 / S, 1 / S);
      g.font = '700 28px Inter'; const txt = 'Hampir macet!';
      const tw = g.measureText(txt).width + 48;
      g.fillStyle = C.R; roundRect(g, 0, -28, tw, 56, 28); g.fill();
      g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(txt, 24, 1);
      g.restore();
    }
    g.restore();
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  function visSpan(a0, len) {
    let a = ((a0 + Math.PI) % TAU + TAU) % TAU - Math.PI;
    for (const s of [a, a - TAU, a + TAU]) {
      const lo = Math.max(s, -Math.PI / 2 + 0.02), hi = Math.min(s + len, Math.PI / 2 - 0.02);
      if (hi > lo) return [lo, hi];
    }
    return null;
  }

  function drawTool(g, sim, lift, S, o) {
    const Y = (z) => -(z + lift) * KZ;               // y = 0 (tool axis)
    const zb = -DEPTH, zf = 150, zs = 225, zn = 268, zc = 318, zh = 385;
    const metal = (r, stops) => {
      const gr = g.createLinearGradient(-r, 0, r, 0);
      stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr;
    };
    const steel = [[0, '#59616A'], [0.22, '#C3CAD1'], [0.42, '#F7F9FA'], [0.62, '#B5BDC6'], [0.85, '#737C86'], [1, '#4A5159']];
    function cyl(z0, z1, r0, r1, fill) {
      g.fillStyle = fill; g.beginPath();
      g.moveTo(-r1, Y(z1)); g.lineTo(-r0, Y(z0));
      g.ellipse(0, Y(z0), r0, r0 * KY, 0, Math.PI, 0, true);
      g.lineTo(r1, Y(z1));
      g.ellipse(0, Y(z1), r1, r1 * KY, 0, 0, Math.PI, true);
      g.closePath(); g.fill();
    }
    function cap(z, r, fill) { g.fillStyle = fill; g.beginPath(); g.ellipse(0, Y(z), r, r * KY, 0, 0, TAU); g.fill(); }

    // fluted part
    cyl(zb, zf, R, R, metal(R, steel));
    const rot = -sim.phi;
    const dz = 7;
    for (let k = 0; k < NF; k++) {
      for (let z = zb; z < zf - 0.01; z += dz) {
        const z2 = Math.min(zf, z + dz);
        const a0 = rot + k * TAU / NF + z * HEL, a1 = rot + k * TAU / NF + z2 * HEL;
        const len = 0.95;
        const s0 = visSpan(a0, len), s1 = visSpan(a1, len);
        if (!s0 || !s1) continue;
        const mid = (s0[0] + s0[1]) / 2;
        const l = clamp(70 + Math.sin(mid + 0.6) * 35, 30, 110) | 0;
        g.fillStyle = `rgb(${l},${l + 6},${l + 14})`;
        g.beginPath();
        g.moveTo(R * Math.sin(s0[0]), R * Math.cos(s0[0]) * KY + Y(z));
        g.lineTo(R * Math.sin(s0[1]), R * Math.cos(s0[1]) * KY + Y(z));
        g.lineTo(R * Math.sin(s1[1]), R * Math.cos(s1[1]) * KY + Y(z2));
        g.lineTo(R * Math.sin(s1[0]), R * Math.cos(s1[0]) * KY + Y(z2));
        g.closePath(); g.fill();
        // bright land just behind the cutting edge
        const e0 = visSpan(a0 - 0.12, 0.12), e1 = visSpan(a1 - 0.12, 0.12);
        if (e0 && e1) {
          g.fillStyle = 'rgba(255,255,255,.75)';
          g.beginPath();
          g.moveTo(R * Math.sin(e0[0]), R * Math.cos(e0[0]) * KY + Y(z));
          g.lineTo(R * Math.sin(e0[1]), R * Math.cos(e0[1]) * KY + Y(z));
          g.lineTo(R * Math.sin(e1[1]), R * Math.cos(e1[1]) * KY + Y(z2));
          g.lineTo(R * Math.sin(e1[0]), R * Math.cos(e1[0]) * KY + Y(z2));
          g.closePath(); g.fill();
        }
      }
    }
    // motion blur haze when spinning fast
    const blur = clamp((sim.w - 0.55) / 0.6, 0, 0.55);
    if (blur > 0) { g.globalAlpha = blur; cyl(zb, zf, R, R, metal(R, [[0, '#6A727B'], [0.3, '#B8C0C8'], [0.45, '#E3E7EB'], [0.7, '#99A2AC'], [1, '#555C64']])); g.globalAlpha = 1; }
    // shank
    cyl(zf, zs, R, R, metal(R, steel));
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, Y(zf), R, R * KY, 0, 0, Math.PI); g.lineTo(-R, Y(zf) - 3); g.ellipse(0, Y(zf) - 3, R, R * KY, 0, Math.PI, 0, true); g.fill();
    // collet nut (rotating flats + marker)
    const RN = 122;
    cyl(zs, zn, RN, RN, metal(RN, [[0, '#2C3238'], [0.3, '#7D8792'], [0.45, '#AEB6BF'], [0.7, '#5A626B'], [1, '#262B30']]));
    for (let k = 0; k < 8; k++) {
      const a = rot + k * TAU / 8, ca = Math.cos(a);
      if (ca <= 0.05) continue;
      const x = RN * Math.sin(a), yy = RN * ca * KY;
      g.strokeStyle = `rgba(20,24,28,${(0.25 + 0.4 * ca).toFixed(2)})`; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, yy + Y(zs) - 2); g.lineTo(x, yy + Y(zn) + 2); g.stroke();
    }
    // tool holder cone
    cyl(zn, zc, RN, 150, metal(150, [[0, '#1E2328'], [0.3, '#59626C'], [0.45, '#8E98A3'], [0.7, '#3E454D'], [1, '#191D21']]));
    // rotating maroon marker on the cone
    {
      const a = rot * 1 + 0.4, ca = Math.cos(a);
      if (ca > 0) {
        const zm = (zn + zc) / 2, rr = (RN + 150) / 2;
        g.fillStyle = `rgba(215,38,61,${(0.55 + 0.45 * ca).toFixed(2)})`;
        g.beginPath(); g.ellipse(rr * Math.sin(a), rr * ca * KY + Y(zm), 16 * Math.max(0.25, ca), 22, 0, 0, TAU); g.fill();
      }
    }
    // spindle nose + housing (not rotating)
    cyl(zc, zh, 176, 176, metal(176, [[0, '#2A2F35'], [0.35, '#545C65'], [0.5, '#6A737D'], [0.8, '#3A4047'], [1, '#22262B']]));
    // power glow ring – pulses with the electrical power
    const p = o.glow === false ? 0 : sim.p;
    g.strokeStyle = `rgba(232,163,23,${(0.15 + 0.85 * p).toFixed(3)})`; g.lineWidth = 9;
    g.beginPath(); g.ellipse(0, Y(zc + 12), 178, 178 * KY, 0, 0.05, Math.PI - 0.05); g.stroke();
    // housing body
    const hw = 215, hTop = Y(zh) - 900;
    const hg = g.createLinearGradient(-hw, 0, hw, 0);
    hg.addColorStop(0, '#2B3036'); hg.addColorStop(0.35, '#4B535C'); hg.addColorStop(0.55, '#565F69'); hg.addColorStop(1, '#25292E');
    g.fillStyle = hg; roundRect(g, -hw, hTop, 2 * hw, Y(zh) - hTop + 20, 26); g.fill();
    g.fillStyle = '#1B1F23'; g.beginPath(); g.ellipse(0, Y(zh) + 6, 176, 176 * KY, 0, 0, Math.PI); g.fill();
    cyl(zh - 4, zh + 6, 176, 176, metal(176, [[0, '#33393F'], [0.45, '#7A838D'], [1, '#2A2F35']]));
    g.fillStyle = C.maroon; g.fillRect(-hw, Y(zh) - 120, 2 * hw, 14);
    g.save(); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 30px Inter'; g.textAlign = 'center';
    g.fillText('SPINDLE', 0, Y(zh) - 60); g.restore();
  }

  /* ------------------------------------------------------------------ */
  /* Chart: power (top) + rpm sweep (bottom), shared time axis. */
  function drawChart(g, sim, box, o) {
    o = Object.assign({ yMax: 1.15, title: true }, o);
    const padL = o.padL || 120, padR = 26;
    const x0 = box.x + padL, w = box.w - padL - padR;
    const top = box.y + (o.top || 14), H = box.h - (o.top || 14) - 16;
    const hp = H * 0.52, gap = H * 0.1, hr = H - hp - gap;
    const yP = top, yR = top + hp + gap;
    const u = (sim.t % TW) / TW;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    // labels
    g.font = '600 22px Inter'; g.fillStyle = C.soft; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillText(o.pLabel || 'Daya', box.x + 22, yP + hp * 0.45);
    g.fillText('Putaran', box.x + 22, yR + hr * 0.45);
    // power axes
    const py = (v) => yP + hp - v / o.yMax * hp;
    g.strokeStyle = C.line; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x0, py(0)); g.lineTo(x0 + w, py(0)); g.stroke();
    const N = 300;
    const curve = (fn, color, width, fill) => {
      g.beginPath();
      for (let i = 0; i <= N; i++) { const uu = i / N, v = fn(uu); i ? g.lineTo(x0 + uu * w, py(v)) : g.moveTo(x0, py(v)); }
      if (fill) { g.lineTo(x0 + w, py(0)); g.lineTo(x0, py(0)); g.closePath(); g.fillStyle = fill; g.fill(); }
      else { g.strokeStyle = color; g.lineWidth = width; g.stroke(); }
    };
    const th = (uu) => TAU * FE * TW * uu;
    let pNow;
    if (sim.mode === 1) {
      curve((uu) => Math.sin(th(uu)) ** 2, null, 0, 'rgba(232,163,23,.18)');
      curve((uu) => Math.sin(th(uu)) ** 2, C.power, 4.5);
      g.setLineDash([8, 10]); g.strokeStyle = 'rgba(31,35,40,.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x0, py(0.5)); g.lineTo(x0 + w, py(0.5)); g.stroke(); g.setLineDash([]);
      pNow = Math.sin(th(u)) ** 2;
    } else {
      [C.R, C.S, C.T].forEach((c, k) => {
        g.globalAlpha = 0.5; curve((uu) => Math.sin(th(uu) - k * TAU / 3) ** 2, c, 3); g.globalAlpha = 1;
      });
      curve(() => 1.5, null, 0, 'rgba(232,163,23,.16)');
      curve(() => 1.5, C.power, 5);
      pNow = 1.5;
      g.font = '700 22px Inter'; g.fillStyle = C.ink; g.textAlign = 'right'; g.textBaseline = 'bottom';
      g.fillText('R + S + T', x0 + w - 6, py(1.5) - 8);
    }
    // rpm sweep
    const ry = (wv) => yR + hr - clamp(wv * RPM / 10000, 0, 1) * hr;
    g.strokeStyle = C.line; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x0, ry(0)); g.lineTo(x0 + w, ry(0)); g.stroke();
    g.setLineDash([4, 8]); g.beginPath(); g.moveTo(x0, ry(1)); g.lineTo(x0 + w, ry(1)); g.stroke(); g.setLineDash([]);
    g.font = '500 20px Inter'; g.fillStyle = C.axis; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText('8000', x0 - 10, ry(1)); g.fillText('0', x0 - 10, ry(0));
    const b = Math.floor(u * NB);
    const seg = (from, to, alpha) => {
      g.strokeStyle = `rgba(31,35,40,${alpha})`; g.lineWidth = 4; g.beginPath();
      let pen = false;
      for (let i = from; i <= to; i++) {
        const v = sim.trace[i];
        if (Number.isNaN(v)) { pen = false; continue; }
        const xx = x0 + (i + 0.5) / NB * w;
        pen ? g.lineTo(xx, ry(v)) : g.moveTo(xx, ry(v)); pen = true;
      }
      g.stroke();
    };
    seg(Math.min(NB - 1, b + 10), NB - 1, 0.16);
    seg(0, b, 0.9);
    // now cursor across both rows
    const cx = x0 + u * w;
    g.strokeStyle = 'rgba(31,35,40,.25)'; g.lineWidth = 2; g.setLineDash([6, 8]);
    g.beginPath(); g.moveTo(cx, yP - 4); g.lineTo(cx, yR + hr + 4); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff'; g.strokeStyle = C.power; g.lineWidth = 5;
    g.beginPath(); g.arc(cx, py(pNow), 11, 0, TAU); g.fill(); g.stroke();
    const low = sim.w < 0.45;
    g.strokeStyle = low ? C.R : C.ink;
    g.beginPath(); g.arc(cx, ry(sim.w), 11, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }

  /* ------------------------------------------------------------------ */
  const ICON_SLOW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" width="28" height="28" fill="#fff"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>';

  function el(tag, cls, css, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (css) Object.assign(n.style, css);
    if (html != null) n.innerHTML = html;
    return n;
  }
  const px = (v) => v + 'px';
  function placed(n, x, y, w, h) { Object.assign(n.style, { left: px(x), top: px(y), width: px(w), height: px(h) }); return n; }

  function makePlate(mount, x, y, w, h, onToggle) {
    const plate = placed(el('div', 'plate cn-plate cn-abs'), x, y, w, h);
    plate.setAttribute('data-click', '');
    const cv = el('canvas'); plate.appendChild(cv);
    const pz = el('div', 'cn-paused', null, `<span>${ICON_PAUSE} Jeda — klik untuk lanjut</span>`);
    plate.appendChild(pz);
    plate.addEventListener('click', (e) => { e.stopPropagation(); onToggle(); });
    plate.addEventListener('dblclick', (e) => e.stopPropagation());
    mount.appendChild(plate);
    return { plate, cv };
  }

  /* ================= Slide 11 · #cnc-cut ================= */
  const A = { built: false, sim: null, paused: false };
  function buildA(slide) {
    const mount = slide.querySelector('.mount');
    mount.innerHTML = '';
    mount.appendChild(el('div', 'vhead', null, '<h2>Jika mesin industri menggunakan listrik 1 fasa</h2>'));
    const toggle = () => { A.paused = !A.paused; A.plate.classList.toggle('is-paused', A.paused); };
    const { plate, cv } = makePlate(mount, 80, 180, 1300, 830, toggle);
    A.plate = plate; A.cv = cv;
    const lab = el('div', 'cn-tag', { left: '26px', bottom: '24px' }, '<span style="width:14px;height:14px;border-radius:50%;background:var(--maroon);display:inline-block"></span> Listrik 1 fasa');
    plate.appendChild(lab);

    // rpm gauge
    const gauge = placed(el('div', 'cn-card cn-gauge'), 1410, 180, 430, 246);
    gauge.innerHTML = '<div class="cn-cap">Putaran spindle</div><div class="cn-num">0<small>rpm</small></div><div class="cn-bar"><div class="cn-band"></div><div class="cn-fill"></div></div><div class="cn-state"></div>';
    mount.appendChild(gauge);
    A.gauge = gauge; A.num = gauge.querySelector('.cn-num'); A.band = gauge.querySelector('.cn-band');
    A.fill = gauge.querySelector('.cn-fill'); A.state = gauge.querySelector('.cn-state');

    // chart
    const chart = placed(el('div', 'cn-card'), 1410, 446, 430, 564);
    chart.innerHTML = '<div class="cn-cap">Listrik 1 fasa</div>';
    const ccv = el('canvas'); chart.appendChild(ccv); mount.appendChild(chart);
    A.ccv = ccv;

    A.built = true;
  }

  function updateGauge(sim, numEl, wrap, stateEl, fillEl, bandEl) {
    const rpm = sim.w * RPM;
    numEl.firstChild.nodeValue = fmt(rpm);
    const [mn, mx] = sim.range();
    if (fillEl) fillEl.style.width = clamp(rpm / 10000 * 100, 0, 100) + '%';
    if (bandEl) { bandEl.style.left = clamp(mn * RPM / 100, 0, 100) + '%'; bandEl.style.width = clamp((mx - mn) * RPM / 100, 0, 100) + '%'; }
    const swing = (mx - mn) * RPM;
    wrap.classList.toggle('cn-low', sim.w < 0.45);
    let txt, cls;
    if (sim.eng < 0.9) { txt = `Tanpa beban · naik-turun ${fmt(swing)} rpm`; cls = swing > 1500 ? 'bad' : 'ok'; }
    else if (swing > 2500) { txt = `Naik-turun ${fmt(swing)} rpm!`; cls = 'bad'; }
    else { txt = `Stabil · ±${fmt(swing / 2)} rpm`; cls = 'ok'; }
    stateEl.textContent = ''; stateEl.className = stateEl.className.replace(/\s?(bad|ok)/g, '') + ' ' + cls;
  }

  Deck.register('cnc-cut', {
    enter(slide) {
      if (!A.built) buildA(slide);
      A.sim = new Sim(1); A.sim.prerun(17);
      A.paused = false; A.plate.classList.remove('is-paused');
    },
    frame(t, dt) {
      if (!A.sim) return;
      if (!A.paused) A.sim.step(dt, true);
      const { g, w, h } = Deck.util.canvas(A.cv);
      g.clearRect(0, 0, w, h);
      drawScene(g, A.sim, { x: 0, y: 0, w, h }, 1.25, { toolX: 0.6, surfY: 0.45 });
      const c2 = Deck.util.canvas(A.ccv);
      c2.g.clearRect(0, 0, c2.w, c2.h);
      drawChart(c2.g, A.sim, { x: 0, y: 50, w: c2.w, h: c2.h - 50 }, { yMax: 1.12, padL: 112 });
      updateGauge(A.sim, A.num, A.gauge, A.state, A.fill, A.band);
    },
    key(k) { if (k === 'p' || k === 'P') A.plate.click(); },
  });

  /* ================= Slide 13 · #cnc-stabil  (+ #k-daya, same content with a header) ================= */
  function compareSlide(id, head) {
    const Bs = { built: false, sims: [], paused: false, parts: [] };
    const Y = head ? 175 : 70, PH = head ? 575 : 640, CY = Y + PH + 20, CH = 1020 - CY;
    function buildB(slide) {
      const mount = slide.querySelector('.mount');
      mount.innerHTML = '';
      if (head) mount.appendChild(el('div', 'vhead', null, head));
      const toggle = () => { Bs.paused = !Bs.paused; Bs.parts.forEach((p) => p.plate.classList.toggle('is-paused', Bs.paused)); };
      [[1, 80], [3, 970]].forEach(([mode, x]) => {
        const { plate, cv } = makePlate(mount, x, Y, 870, PH, toggle);
        plate.appendChild(el('div', 'cn-phase' + (mode === 1 ? ' one' : ''), null,
          mode === 1 ? '1 FASA' : '<i style="background:var(--R)"></i><i style="background:var(--S)"></i><i style="background:var(--T)"></i> 3 FASA'));
        const rpm = el('div', 'cn-rpm', null, '<b>0</b><small>rpm</small><div></div>');
        plate.appendChild(rpm);
        const verdict = el('div', 'cn-verdict ' + (mode === 1 ? 'bad' : 'ok'), null, mode === 1 ? 'Permukaan kasar' : 'Permukaan halus');
        plate.appendChild(verdict);
        const chart = placed(el('div', 'cn-card'), x, CY, 870, CH);
        const ccv = el('canvas'); chart.appendChild(ccv); mount.appendChild(chart);
        Bs.parts.push({ mode, plate, cv, ccv, rpm, num: rpm.querySelector('b'), st: rpm.querySelector('div') });
      });
      Bs.built = true;
    }

    Deck.register(id, {
      enter(slide) {
        if (!Bs.built) buildB(slide);
        Bs.sims = [new Sim(1), new Sim(3)];
        Bs.sims.forEach((s) => s.prerun(22));
        Bs.paused = false; Bs.parts.forEach((p) => p.plate.classList.remove('is-paused'));
      },
      frame(t, dt) {
        if (!Bs.sims.length) return;
        Bs.parts.forEach((p, i) => {
          const sim = Bs.sims[i];
          if (!Bs.paused) sim.step(dt, true);
          const { g, w, h } = Deck.util.canvas(p.cv);
          g.clearRect(0, 0, w, h);
          drawScene(g, sim, { x: 0, y: 0, w, h }, 0.74 * PH / 640, { toolX: 0.52, surfY: 0.48 });
          const c2 = Deck.util.canvas(p.ccv);
          c2.g.clearRect(0, 0, c2.w, c2.h);
          drawChart(c2.g, sim, { x: 0, y: 0, w: c2.w, h: c2.h }, { yMax: 1.65, padL: 120, top: 22, pLabel: 'Daya' });
          p.num.textContent = fmt(sim.w * RPM);
          p.rpm.classList.toggle('cn-low', sim.w < 0.45);
          const [mn, mx] = sim.range();
          const sw = (mx - mn) * RPM;
          p.st.textContent = sw > 2500 ? '' : 'stabil';
          p.st.style.color = sw > 2500 ? 'var(--R)' : '#2F8F46';
        });
      },
      key(k) { if ((k === 'p' || k === 'P') && Bs.parts[0]) Bs.parts[0].plate.click(); },
    });
  }
  compareSlide('cnc-stabil', null);
  compareSlide('k-daya', '<span class="kg-badge">1</span><h2>Daya stabil</h2>');
})();
