/* P2 · Hukum Ohm — the three interactive slides.
   #pipa-air      (9)  water-pipe analogy: pump strength (V) and pipe narrowing (R) drive the flow arrows.
   #ohm-rangkaian (10) battery + bulb: V and R sliders compute I = V / R live, the bulb glows with I.
   #bahaya-arus   (20) danger table: pick V and body resistance, the matching row is highlighted.
   Everything is built once at load, so the overview (O) and ?all screenshots show the same slide. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const num = (v, d = 2) => v.toLocaleString('id-ID', { maximumFractionDigits: d });
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const isStatic = () => document.body.classList.contains('static');
  const touch = (slide) => slide.classList.add('touched');

  /* ================= 9 · air dalam pipa ================= */
  (function pipe() {
    const el = document.getElementById('pipa-air');
    if (!el) return;
    const st = { V: 6, R: 3, off: 0, offN: 0, ang: 0 };
    const CY = 453, TOP = 368, BOT = 538, X0 = 373, XA = 880, XB = 1200, X1 = 1812;
    const q = (s) => el.querySelector(s);

    // wide arrow (tip at x = 0): shaft 98 px + head 48 px, as in the original
    const wide = (g, tips) => tips.map(() => {
      const a = svgEl('g', {});
      a.appendChild(svgEl('path', { d: `M-146 ${CY} H-46`, stroke: '#2F7DC0', 'stroke-width': 6 }));
      a.appendChild(svgEl('path', { d: `M-48 ${CY - 16} L0 ${CY} L-48 ${CY + 16} Z`, fill: '#2F7DC0' }));
      g.appendChild(a); return a;
    });
    const thin = (g, tips) => tips.map(() => {
      const a = svgEl('g', {});
      a.appendChild(svgEl('path', { d: `M-160 ${CY} H-22`, stroke: '#2F7DC0', 'stroke-width': 3 }));
      a.appendChild(svgEl('path', { d: `M-25 ${CY - 7} L0 ${CY} L-25 ${CY + 7} Z`, fill: '#2F7DC0' }));
      g.appendChild(a); return a;
    });
    const sets = [
      { base: 573, gap: 213, x0: 376, x1: 877, len: 146, arrows: wide(q('.pp-arrows-a'), [0, 1, 2, 3]) },
      { base: 1453, gap: 240, x0: 1203, x1: 1812, len: 146, arrows: wide(q('.pp-arrows-b'), [0, 1, 2, 3]) },
      { base: 1120, gap: 320, x0: 883, x1: 1197, len: 160, arrows: thin(q('.pp-arrows-n'), [0, 1]) },
    ];

    function shape() {
      const h = 85 / (1 + (st.R - 1) * 0.8);          // half height of the narrow part (R = 3 → 33 px, as drawn)
      q('.pp-wall-top').setAttribute('d', `M${X0} ${TOP} H${XA} V${CY - h} H${XB} V${TOP} H${X1}`);
      q('.pp-wall-bot').setAttribute('d', `M${X0} ${BOT} H${XA} V${CY + h} H${XB} V${BOT} H${X1}`);
      q('.pp-water').setAttribute('d', `M${X0} ${TOP} H${XA} V${CY - h} H${XB} V${TOP} H${X1} V${BOT} H${XB} V${CY + h} H${XA} V${BOT} H${X0} Z`);
      const pi = q('.pp-i'); if (pi) pi.textContent = num(st.V / st.R) + ' A';
    }
    function place() {
      sets.forEach((s) => {
        const o = ((st.off % s.gap) + s.gap) % s.gap;
        s.arrows.forEach((a, k) => {
          const tip = s.base + (k - 1) * s.gap + o;
          // fade in as the tail enters the section, fade out as the tip leaves it (offset 0 = the original drawing)
          const fade = Math.min(1, (tip - s.len - s.x0 + 40) / 40, (s.x1 - tip + 40) / 40);
          a.setAttribute('transform', `translate(${tip} 0)`);
          a.setAttribute('opacity', Math.max(0, fade));
        });
      });
      q('.pp-pump').setAttribute('transform', `rotate(${st.ang} 256 453)`);
    }

    const ctl = q('.pp-ctl');
    const sV = Viz.slider({ label: 'Pompa (V)', min: 1, max: 12, step: 1, value: st.V, format: (v) => v + ' V', onInput: (v) => { st.V = v; shape(); } });
    const sR = Viz.slider({ label: 'Penyempitan (R)', min: 1, max: 10, step: 0.5, value: st.R, format: (v) => num(v, 1) + ' Ω', onInput: (v) => { st.R = v; shape(); } });
    sV.el.classList.add('v'); sR.el.classList.add('r');
    const out = document.createElement('div'); out.className = 'readout'; out.innerHTML = 'Arus (I) = <b class="pp-i"></b>';
    ctl.append(sV.el, sR.el, out);
    shape(); place();

    Deck.register('pipa-air', {
      frame(t, dt) {
        if (isStatic()) return;
        st.off += dt * 45 * (st.V / st.R);              // flow speed ∝ I = V / R
        st.ang += dt * 40 * st.V;                       // pump spins with V
        place();
      },
    });
  })();

  /* ================= 10 · baterai 6 V + lampu 3 Ω ================= */
  (function circuit() {
    const el = document.getElementById('ohm-rangkaian');
    if (!el) return;
    const st = { V: 6, R: 3, s: 0 };
    const all = (s) => el.querySelectorAll(s);
    const glow = el.querySelector('.ck-glow'), bulb = el.querySelector('.ck-bulb'), dotsG = el.querySelector('.ck-dots');

    // loop of the wire, clockwise from the battery's + terminal
    const L = 213, R = 853, T = 373, B = 907;
    const segs = [[L, 515, L, T], [L, T, R, T], [R, T, R, B], [R, B, L, B], [L, B, L, 720]];
    const lens = segs.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
    const total = lens.reduce((a, b) => a + b, 0);
    const N = 16;
    const dots = Array.from({ length: N }, () => { const c = svgEl('circle', { r: 7 }); dotsG.appendChild(c); return c; });
    function at(s) {
      s = ((s % total) + total) % total;
      for (let i = 0; i < segs.length; i++) {
        if (s <= lens[i]) { const [a, b, c, d] = segs[i], u = s / lens[i]; return [a + (c - a) * u, b + (d - b) * u]; }
        s -= lens[i];
      }
      return [L, 515];
    }
    function placeDots() {
      dots.forEach((c, k) => {
        const [x, y] = at(st.s + k * total / N);
        const hidden = (x === R && y > 415 && y < 705);  // behind the bulb
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('opacity', hidden ? 0 : 0.75);
      });
    }
    function update() {
      const I = st.V / st.R;
      all('.ck-v').forEach((n) => { n.textContent = num(st.V, 1); });
      all('.ck-r').forEach((n) => { n.textContent = num(st.R, 1); });
      all('.ck-i').forEach((n) => { n.textContent = num(I); });
      const k = Math.min(1, I / 2);                    // 2 A looks like the original
      glow.setAttribute('r', Math.min(150, 63 + 22 * I));
      glow.setAttribute('opacity', Math.min(1, 0.15 + 0.425 * I));
      bulb.setAttribute('fill', `rgb(${Math.round(225 + 27 * k)},${Math.round(222 + 5 * k)},${Math.round(205 - 67 * k)})`);
    }

    const ctl = el.querySelector('.ck-ctl');
    const sV = Viz.slider({ label: 'Tegangan (V)', min: 1, max: 12, step: 0.5, value: st.V, format: (v) => num(v, 1) + ' V', onInput: (v) => { st.V = v; update(); } });
    const sR = Viz.slider({ label: 'Hambatan (R)', min: 1, max: 12, step: 0.5, value: st.R, format: (v) => num(v, 1) + ' Ω', onInput: (v) => { st.R = v; update(); } });
    sV.el.classList.add('v'); sR.el.classList.add('r');
    [sV, sR].forEach((s) => s.input.addEventListener('input', () => touch(el)));
    ctl.append(sV.el, sR.el);
    update(); placeDots();

    Deck.register('ohm-rangkaian', {
      frame(t, dt) {
        if (isStatic() || !el.classList.contains('touched')) return;
        st.s += dt * 70 * (st.V / st.R);               // drift speed ∝ I
        placeDots();
      },
    });
  })();

  /* ================= 20 · tabel bahaya arus ================= */
  (function danger() {
    const el = document.getElementById('bahaya-arus');
    if (!el) return;
    const st = { V: 220, R: 20000 };
    const rows = [...el.querySelectorAll('.dtab .k')].map((k) => [k, k.nextElementSibling]);
    const limits = [1, 5, 20, 50, 100, Infinity];          // mA, upper bound of each row
    const LO = 2, HI = 6.1;                                // slider works on log10(R): 100 Ω … 1,26 MΩ
    const nice = (r) => { const p = Math.pow(10, Math.floor(Math.log10(r)) - 1); return Math.round(r / p) * p; };

    const ctl = el.querySelector('.ba-ctl');
    let slider = null;
    const mkSet = (items, onPick) => {
      const box = document.createElement('div'); box.className = 'chipset';
      items.forEach(([label, val]) => {
        const b = document.createElement('button'); b.textContent = label; b.dataset.v = val;
        b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); onPick(+val); });
        box.appendChild(b);
      });
      return box;
    };
    const vSet = mkSet([['220 V', 220], ['12 V', 12]], (v) => { st.V = v; touch(el); update(); });
    const rSet = mkSet([['kering', 20000], ['basah', 1000], ['sandal', 1001000]], (r) => { st.R = r; slider.set((Math.log10(r) - LO) / (HI - LO) * 100); touch(el); update(); });
    slider = Viz.slider({ label: 'Hambatan tubuh', min: 0, max: 100, step: 0.5, value: (Math.log10(st.R) - LO) / (HI - LO) * 100,
      format: () => num(st.R, 0) + ' Ω',
      onInput: (t) => { if (slider) { st.R = nice(Math.pow(10, LO + (HI - LO) * t / 100)); update(); } } });
    slider.el.classList.add('r');
    slider.input.addEventListener('input', () => { touch(el); update(); });
    const out = document.createElement('div'); out.className = 'readout';
    ctl.append(vSet, rSet, slider.el, out);

    function update() {
      const mA = st.V / st.R * 1000;
      const d = mA < 1 ? 2 : mA < 10 ? 1 : 0;
      out.innerHTML = `I = ${st.V} V ÷ ${num(st.R, 0)} Ω = <b>${num(mA, d)} mA</b>`;
      slider.el.querySelector('.vs-val').textContent = num(st.R, 0) + ' Ω';
      vSet.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.v === st.V));
      rSet.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.v === st.R));
      const hit = limits.findIndex((lim) => mA < lim);
      rows.forEach((r, i) => r.forEach((c) => c.classList.toggle('hit', el.classList.contains('touched') && i === hit)));
    }
    update();
  })();
})();
