/* =========================================================
   P3 · Rangkaian Seri dan Paralel — circuit drawings + interactive slides.

   Every drawing is built with the small `Draw` helper below and mounted into
   an element with data-draw="name" (see DRAWINGS). Coordinates are in the
   1920 × 1080 slide space, so the SVG (viewBox 0 0 1920 1080) and the HTML
   labels share one coordinate system.

     const d = new Draw();
     d.wire([[x,y],[x,y],…])          grey line wire
     d.node(x, y, r)                  junction dot
     d.bulb(x, y, {state, s, key})    bulb standing on the wire at (x,y);
                                      state: off | dim | bright | gone
     d.battery(x, y, w, h, {label})   dark battery bar with + terminal nub
     d.sw(x, yTop, yBot, {open,key})  vertical switch (pivot at the bottom dot)
     d.cell(...)                      battery cell with light + cap (slides 13–15)
     d.block(x0,y0,x1,y1, w, hw, hl)  block arrow from (x0,y0) to tip (x1,y1)
     d.label(x, y, html, cls)         HTML text centred on (x,y)
     d.mount(el)
   ========================================================= */
(function () {
  const C = {
    wire: '#434343', batt: '#3B4250', light: '#B4B9C1', mid: '#8C929B',
    pipe: '#CFE6F7', blue: '#1F6FB2', res: '#5F5F5F', copper: '#C98B4A',
  };
  const NS = 'viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg"';
  let uid = 0;

  class Draw {
    constructor() { this.L = { back: [], glow: [], wire: [], part: [], top: [] }; this.labels = []; }
    add(layer, s) { this.L[layer].push(s); return this; }

    wire(pts, w = 7, col = C.wire) {
      return this.add('wire', `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="miter"/>`);
    }
    node(x, y, r = 10, col = C.wire) { return this.add('top', `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`); }
    rect(x, y, w, h, fill, layer = 'part') { return this.add(layer, `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`); }

    /* bulb standing on a wire: (x, y) = centre of the contact on the wire */
    bulb(x, y, { state = 'off', s = 1, key = '' } = {}) {
      const cy = y - 101 * s, k = key ? ` data-b="${key}"` : '';
      this.add('glow', `<g class="bglow ${state}"${k}>
        <circle class="g0" cx="${x}" cy="${cy}" r="${66 * s}"/>
        <circle class="g1" cx="${x}" cy="${cy}" r="${122 * s}"/>
        <circle class="g2" cx="${x}" cy="${cy}" r="${85 * s}"/></g>`);
      return this.add('part', `<g class="bulb ${state}"${k}>
        <circle class="hole" cx="${x}" cy="${cy}" r="${48 * s}" stroke-width="${3 * s}"/>
        <g class="globe">
          <circle class="gl" cx="${x}" cy="${cy}" r="${48 * s}" stroke-width="${3.2 * s}"/>
          <path class="fil" d="M${x - 13 * s} ${y - 54 * s} V${y - 90 * s} H${x + 13 * s} V${y - 54 * s}" stroke-width="${3.4 * s}"/>
        </g>
        <rect x="${x - 24 * s}" y="${y - 53 * s}" width="${48 * s}" height="${16 * s}" fill="${C.light}"/>
        <rect x="${x - 21 * s}" y="${y - 37 * s}" width="${42 * s}" height="${16 * s}" fill="${C.mid}"/>
        <rect x="${x - 24 * s}" y="${y - 21 * s}" width="${48 * s}" height="${16 * s}" fill="${C.light}"/>
        <rect x="${x - 13 * s}" y="${y - 6 * s}" width="${26 * s}" height="${12 * s}" rx="${3 * s}" fill="${C.wire}"/>
        ${key ? `<rect class="hit" x="${x - 60 * s}" y="${cy - 60 * s}" width="${120 * s}" height="${170 * s}"/>` : ''}
      </g>`);
    }

    /* battery bar (+ nub on the right). (x,y) = top-left corner */
    battery(x, y, w, h, { label = '', fs = 40 } = {}) {
      const nh = h * 0.35, nw = Math.round(h * 0.2);
      this.rect(x + w - 2, y + (h - nh) / 2, nw + 2, nh, C.light);
      this.add('part', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.2}" fill="${C.batt}"/>`);
      if (label) this.label(x + w / 2, y + h / 2, label, 'p3-blab', `font-size:${fs}px`);
      return this;
    }

    /* vertical switch: two contact dots at yTop / yBot, lever pivots on the bottom dot */
    sw(x, yTop, yBot, { open = true, key = '' } = {}) {
      const k = key ? ` data-sw="${key}"` : '';
      return this.add('part', `<g class="sw${open ? ' open' : ''}"${k}>
        <line class="lever" x1="${x}" y1="${yBot}" x2="${x}" y2="${yTop}" stroke="${C.wire}" stroke-width="7" stroke-linecap="round" style="transform-origin:${x}px ${yBot}px"/>
        <circle cx="${x}" cy="${yTop}" r="10.5" fill="${C.wire}"/><circle cx="${x}" cy="${yBot}" r="10.5" fill="${C.wire}"/>
        ${key ? `<rect class="hit" x="${x - 80}" y="${yTop - 30}" width="130" height="${yBot - yTop + 60}"/>` : ''}
      </g>`);
    }

    /* block arrow from tail (x0,y0) to tip (x1,y1), axis-aligned */
    blockPts(x0, y0, x1, y1, w, hw, hl) {
      const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
      const len = Math.abs(x1 - x0) + Math.abs(y1 - y0);
      const P = (a, b) => [x0 + dx * a - dy * b, y0 + dy * a + dx * b];   // a along, b across
      const pts = [P(0, -w / 2), P(len - hl, -w / 2), P(len - hl, -hw / 2), P(len, 0), P(len - hl, hw / 2), P(len - hl, w / 2), P(0, w / 2)];
      return pts.map((p) => p.map((v) => +v.toFixed(1)).join(',')).join(' ');
    }
    block(x0, y0, x1, y1, w, hw, hl, col = C.blue, layer = 'part') {
      return this.add(layer, `<polygon points="${this.blockPts(x0, y0, x1, y1, w, hw, hl)}" fill="${col}"/>`);
    }

    /* two-plate resistor mark on a pipe (slides 5, 8) */
    res(x, y0, y1, h = 19) { this.rect(x - 21, y0, 42, h, C.res, 'top'); return this.rect(x - 21, y1 - h, 42, h, C.res, 'top'); }

    /* battery cell with a light + cap. dir: 'r' (cap right), 'l' (cap left), 'u' (cap up) */
    cell(x, y, w, h, { dir = 'r', cap = 107, label = '1,5 V', fs = 36, rx = 24 } = {}) {
      const id = 'p3c' + (++uid);
      let cx = x, cy = y, cw = w, ch = h;
      if (dir === 'r') { cx = x + w - cap - 9; cw = cap; }
      else if (dir === 'l') { cx = x + 10; cw = cap; }
      else { cy = y + 10; ch = cap; }
      this.add('part', `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${C.batt}"/>
        <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="${C.light}" clip-path="url(#${id})"/>`);
      const sz = `font-size:${Math.round(fs * 1.15)}px`, f = `font-size:${fs}px`;
      if (dir === 'u') {
        this.label(x + w / 2, cy + ch / 2, '+', 'p3-sign dk', sz);
        this.label(x + w / 2, y + h - 58, '−', 'p3-sign', sz);
        this.label(x + w / 2, (cy + ch + y + h - 58) / 2 - 4, label, 'p3-blab', f);
      } else {
        const m = 74 * h / 143;                       // the − sign sits ~74px from the flat end
        const minus = dir === 'r' ? x + m : x + w - m;
        this.label(cx + cw / 2, y + h / 2 + 2, '+', 'p3-sign dk', sz);
        this.label(minus, y + h / 2 + 2, '−', 'p3-sign', sz);
        this.label(dir === 'r' ? (minus + cx) / 2 + 8 : (cx + cw + minus) / 2 - 2, y + h / 2, label, 'p3-blab', f);
      }
      return this;
    }

    /* zig-zag spring between x0..x1 (horizontal), height h centred on y */
    spring(x0, x1, y, h) {
      const n = 4, step = (x1 - x0) / (n * 2);
      let d = `M${x0} ${y - h / 2}`;
      for (let i = 1; i <= n * 2; i++) d += ` L${(x0 + i * step).toFixed(1)} ${i % 2 ? y + h / 2 : y - h / 2}`;
      return this.add('part', `<path d="${d}" fill="none" stroke="${C.mid}" stroke-width="5"/>`);
    }

    label(x, y, html, cls = '', style = '') {
      this.labels.push(`<div class="p3-lab ${cls}" style="left:${x}px;top:${y}px;${style}">${html}</div>`);
      return this;
    }

    svg() {
      const L = this.L;
      return `<svg class="p3-svg" ${NS}>${L.back.join('')}${L.glow.join('')}${L.wire.join('')}${L.part.join('')}${L.top.join('')}</svg>`;
    }
    mount(el) { el.innerHTML = this.svg() + this.labels.join(''); return el; }
  }
  window.P3Draw = Draw;

  /* ---------------- reusable pieces ---------------- */

  // slides 2, 3, 10: series (left) and parallel (right), geometry taken from the original
  function pair(d, { closed, interactive }) {
    const ky = (k) => (interactive ? k : '');
    // series
    d.wire([[168, 617], [168, 380], [968, 380], [968, 796], [740, 796]]);
    d.wire([[406, 796], [168, 796], [168, 723]]);
    [328, 568, 811].forEach((x, i) => d.bulb(x, 380, { state: closed ? 'dim' : 'off', key: ky('s' + i) }));
    d.battery(406, 742, 324, 106);
    d.sw(168, 617, 723, { open: !closed, key: ky('s') });
    // parallel
    d.wire([[1167, 739], [1167, 225], [1754, 225], [1754, 917], [1620, 917]]);
    d.wire([[1285, 917], [1167, 917], [1167, 846]]);
    d.wire([[1167, 451], [1754, 451]]);
    d.wire([[1167, 678], [1754, 678]]);
    [225, 451, 678].forEach((y, i) => d.bulb(1460, y, { state: closed ? 'bright' : 'off', key: ky('p' + i) }));
    d.battery(1285, 865, 324, 106);
    d.sw(1167, 739, 846, { open: !closed, key: ky('p') });
  }

  const pipeLoop = (d, x0, y0, x1, y1, t) => {
    d.rect(x0, y0, x1 - x0, t, C.pipe, 'back'); d.rect(x0, y1 - t, x1 - x0, t, C.pipe, 'back');
    d.rect(x0, y0, t, y1 - y0, C.pipe, 'back'); d.rect(x1 - t, y0, t, y1 - y0, C.pipe, 'back');
  };
  const vcircle = (d, x, y, html) => { d.add('top', `<circle cx="${x}" cy="${y}" r="58" fill="${C.batt}"/>`); d.label(x, y, html, 'p3-vlab'); };

  /* a band of moving current arrows: clip rect + arrows that slide along one axis.
     arrows: [tail, tip] positions along the axis (as drawn in the original). */
  function band(d, { x, y, w, h, axis, dir, speed, arrows, aw, hw, hl }) {
    const id = 'p3b' + (++uid), c = axis === 'x' ? y + h / 2 : x + w / 2;
    d.add('part', `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
      <g clip-path="url(#${id})" data-band data-axis="${axis}" data-dir="${dir}" data-speed="${speed}" data-a="${axis === 'x' ? x : y}" data-b="${axis === 'x' ? x + w : y + h}">
      ${arrows.map(([t0, t1]) => `<polygon class="mv" data-m="${Math.min(t0, t1)}" data-l="${Math.abs(t1 - t0)}" points="${axis === 'x' ? d.blockPts(t0, c, t1, c, aw, hw, hl) : d.blockPts(c, t0, c, t1, aw, hw, hl)}" fill="${C.blue}"/>`).join('')}
      </g>`);
  }

  /* ---------------- drawings per slide ---------------- */
  const DRAWINGS = {
    'pair-open': (d) => pair(d, { closed: false, interactive: true }),
    'pair-closed': (d) => pair(d, { closed: true, interactive: false }),
    'pair-lab': (d) => pair(d, { closed: true, interactive: true }),

    // 4 · series definition
    'seri-def': (d) => {
      d.wire([[851, 372], [1743, 372], [1743, 835], [1490, 835]]);
      d.wire([[1116, 835], [851, 835], [851, 372]]);
      [1029, 1297, 1568].forEach((x) => d.bulb(x, 372, { state: 'dim', s: 1.13 }));
      d.battery(1116, 776, 362, 118);
      d.node(851, 636, 11.5); d.node(851, 755, 11.5);
    },

    // 5 · series "pipes" (arrows animated)
    'seri-pipa': (d) => {
      [[221, 458, 0.6, 58], [658, 911, 0.2, 63]].forEach(([y0, y1, I, t], k) => {
        pipeLoop(d, 160, y0, 960, y1, t);
        const big = I > 0.3, aw = big ? 22 : 8, hw = big ? 46 : 20, hl = big ? 22 : 12;
        band(d, { x: 208, y: y0, w: 704, h: t, axis: 'x', dir: -1, speed: I, aw, hw, hl,
          arrows: big ? [[428, 348], [787, 707]] : [[348, 268], [520, 440], [680, 600], [867, 787]] });
        band(d, { x: 208, y: y1 - t, w: 752, h: t, axis: 'x', dir: 1, speed: I, aw, hw, hl,
          arrows: [[306, 386], [520, 600], [733, 813]] });
        vcircle(d, 184, k ? 805 : 327, '6V');
      });
      d.res(560, 221, 279); d.label(560, 181, '10 Ω', 'p3-ohm');
      [400, 560, 720].forEach((x) => { d.res(x, 658, 721, 20); d.label(x, 615, '10 Ω', 'p3-ohm'); });
      d.label(560, 494, 'I = 0,6 A', 'p3-ia'); d.label(560, 954, 'I = 0,2 A', 'p3-ia');
    },

    // 6 · series formula circuit
    'seri-rumus': (d) => {
      d.wire([[1012, 388], [1820, 388], [1820, 806], [1590, 806]]);
      d.wire([[1253, 806], [1012, 806], [1012, 388]]);
      [1174, 1416, 1662].forEach((x, i) => { d.bulb(x, 388, { state: 'dim', s: 1.03 }); d.label(x + 2, 440, `R<sub>${i + 1}</sub>`, 'p3-rl', 'font-size:32px'); });
      d.battery(1253, 754, 327, 107);
      d.node(1012, 627, 11); d.node(1012, 735, 11);
    },

    // 7 · parallel definition
    'paralel-def': (d) => {
      d.wire([[1088, 277], [1677, 277], [1677, 973], [1540, 973]]);
      d.wire([[1207, 973], [1088, 973], [1088, 277]]);
      d.wire([[1088, 505], [1677, 505]]); d.wire([[1088, 733], [1677, 733]]);
      [277, 505, 733].forEach((y) => d.bulb(1383, y, { state: 'bright', s: 1.03 }));
      d.battery(1207, 921, 324, 105);
      d.node(1088, 794, 11); d.node(1088, 901, 11);
    },

    // 8 · parallel "pipes" (arrows animated)
    'paralel-pipa': (d) => {
      pipeLoop(d, 560, 226, 1360, 957, 48);
      d.rect(560, 893, 800, 64, C.pipe, 'back');
      [[226, 274], [453, 501], [679, 727]].forEach(([a, b]) => {
        d.rect(560, a, 800, 48, C.pipe, 'back');
        d.res(960, a, b, 16);
        d.label(960, a - 29, '10 Ω', 'p3-ohm', 'font-size:34px');
        d.label(1093, b + 34, '0,6 A', 'p3-ia', 'font-size:36px');
        band(d, { x: 608, y: a, w: 704, h: 48, axis: 'x', dir: -1, speed: 0.6, aw: 14, hw: 30, hl: 20, arrows: [[800, 720], [1200, 1120]] });
      });
      band(d, { x: 560, y: 727, w: 48, h: 166, axis: 'y', dir: 1, speed: 1.8, aw: 22, hw: 46, hl: 26, arrows: [[780, 866]] });
      band(d, { x: 1312, y: 727, w: 48, h: 166, axis: 'y', dir: -1, speed: 1.8, aw: 22, hw: 46, hl: 26, arrows: [[866, 780]] });
      band(d, { x: 560, y: 893, w: 800, h: 64, axis: 'x', dir: 1, speed: 1.8, aw: 22, hw: 46, hl: 26, arrows: [[680, 786], [1106, 1213]] });
      vcircle(d, 960, 925, '6<br>V');
      d.label(1158, 994, '1,8 A', 'p3-ia', 'font-size:40px');
    },

    // 9 · parallel formula circuit
    'paralel-rumus': (d) => {
      d.wire([[1182, 265], [1728, 265], [1728, 910], [1603, 910]]);
      d.wire([[1292, 910], [1182, 910], [1182, 265]]);
      d.wire([[1182, 476], [1728, 476]]); d.wire([[1182, 687], [1728, 687]]);
      [265, 476, 687].forEach((y, i) => {
        d.bulb(1455, y, { state: 'bright', s: 0.94 });
        d.label(1552, y - 87, `R<sub>${i + 1}</sub>`, 'p3-rl', 'font-size:40px');
        d.block(1707, y + 23, 1632, y + 23, 6, 32, 40, C.blue, 'top');
        d.label(1662, y + 64, `I<sub>${i + 1}</sub>`, 'p3-il');
      });
      d.block(1754, 890, 1754, 780, 6, 32, 40, C.blue, 'top');
      d.label(1789, 833, 'I', 'p3-il', 'font-size:40px');
      d.battery(1292, 861, 301, 98);
      d.node(1182, 744, 10); d.node(1182, 843, 10);
    },

    // 13 · two AA cells in a holder → series
    'baterai-seri': (d) => {
      d.add('back', `<rect x="107" y="252" width="906" height="667" rx="110" fill="#F2F2F2" stroke="${C.mid}" stroke-width="4"/>`);
      // top cell (− left, + right)
      d.wire([[128, 418], [197, 418]], 5);
      d.rect(197, 381, 22, 75, C.mid); d.spring(219, 267, 418, 75);
      d.cell(267, 347, 585, 143, { dir: 'r', cap: 107, fs: 36 });
      d.rect(852, 381, 48, 75, C.mid); d.rect(900, 381, 20, 411, C.mid);
      // bottom cell (+ left, − right)
      d.wire([[128, 754], [200, 754]], 5);
      d.rect(200, 717, 43, 75, C.mid); d.rect(243, 728, 26, 53, C.mid);
      d.cell(267, 683, 585, 143, { dir: 'l', cap: 107, fs: 36 });
      d.spring(852, 900, 754, 75);
      // arrow
      d.block(1032, 587, 1117, 587, 31, 62, 32, C.mid);
      // the same two cells drawn in series: − + − +
      d.wire([[1133, 586], [1200, 586]], 5); d.wire([[1835, 586], [1867, 586]], 5);
      d.rect(1490, 561, 28, 51, C.mid); d.rect(1807, 561, 28, 51, C.mid);
      d.cell(1200, 515, 293, 143, { dir: 'r', cap: 80, fs: 30 });
      d.cell(1517, 515, 293, 143, { dir: 'r', cap: 80, fs: 30 });
    },

    // 14 · three cells in parallel
    'baterai-paralel': (d) => {
      d.wire([[230, 288], [1190, 288]]); d.wire([[230, 848], [1190, 848]]);
      [230, 550, 870].forEach((x) => {
        d.wire([[x, 288], [x, 365]]); d.wire([[x, 762], [x, 848]]);
        d.rect(x - 27, 365, 54, 27, C.mid);
        d.cell(x - 80, 390, 160, 372, { dir: 'u', cap: 90, fs: 34, rx: 26 });
        d.node(x, 288, 13); d.node(x, 848, 13);
      });
      d.node(1190, 288, 13); d.node(1190, 848, 13);
    },

    // 15 · electric car battery pack
    'mobil': (d) => {
      d.add('back', `<rect x="107" y="533" width="800" height="165" rx="30" fill="#DDE2E8"/>
        <polygon points="318,400 722,400 755,534 285,534" fill="#DDE2E8"/>
        <polygon points="368,432 481,432 507,539 341,539" fill="#F7F8FA"/>
        <polygon points="559,432 672,432 699,539 533,539" fill="#F7F8FA"/>`);
      d.rect(320, 661, 370, 47, C.batt);
      [373, 427, 480, 533, 587, 640].forEach((x) => d.rect(x - 1.5, 667, 3, 36, C.mid));
      [261, 741].forEach((x) => d.add('part', `<circle cx="${x}" cy="704" r="75" fill="${C.wire}"/><circle cx="${x}" cy="704" r="29" fill="${C.light}"/>`));
      d.add('top', `<path d="M747 660 L1040 240 M747 710 L1040 880" stroke="${C.mid}" stroke-width="2.5" fill="none"/>`);
      d.add('top', `<rect x="1040" y="186" width="800" height="747" rx="125" fill="#F7F8FA" stroke="${C.mid}" stroke-width="3.5"/>`);
      const g = [];
      for (let i = 0; i < 8; i++) {
        const x = +(1141 + i * 85.4).toFixed(1);
        g.push(`<rect x="${x - 8}" y="355" width="16" height="30" fill="${C.copper}"/><rect x="${x - 8}" y="715" width="16" height="85" fill="${C.copper}"/>
          <rect x="${x - 13.5}" y="379" width="27" height="24" fill="${C.mid}"/>
          <rect x="${x - 32}" y="400" width="64" height="320" rx="10" fill="${C.batt}"/><rect x="${x - 32}" y="408" width="64" height="43" fill="${C.light}"/>`);
      }
      d.add('top', `<rect x="1093" y="331" width="690" height="24" fill="${C.copper}"/><rect x="1093" y="795" width="690" height="24" fill="${C.copper}"/>${g.join('')}
        <circle cx="1793" cy="342" r="17" fill="#A31F34"/><circle cx="1793" cy="806" r="17" fill="${C.wire}"/>`);
    },

    // 16 · two 6 V batteries in parallel, three bulbs in series
    'dua-baterai': (d) => {
      d.wire([[489, 852], [489, 363], [1432, 363], [1432, 852], [1170, 852]]);
      d.wire([[768, 852], [489, 852]]);
      d.wire([[489, 634], [768, 634]]); d.wire([[1170, 634], [1432, 634]]);
      [677, 960, 1246].forEach((x, i) => { d.bulb(x, 363, { state: 'dim', s: 1.2 }); d.label(x, 147, `R<sub>${i + 1}</sub> = 10 Ω`, 'p3-rl'); });
      d.battery(768, 572, 384, 125, { label: '6 V', fs: 40 });
      d.battery(768, 790, 383, 124, { label: '6 V', fs: 40 });
      d.node(489, 632, 16); d.node(1432, 634, 16);
    },

    // 18 · R1 in series with (R2 ∥ R3)
    'campuran-1': (d) => {
      d.wire([[427, 880], [427, 372], [1440, 372], [1440, 880], [1110, 880]]);
      d.wire([[771, 880], [427, 880]]);
      d.wire([[906, 372], [906, 626], [1440, 626]]);
      d.bulb(666, 372, { s: 1.02 }); d.bulb(1173, 372, { s: 1.02 }); d.bulb(1173, 626, { s: 1.02 });
      d.label(666, 184, 'R<sub>1</sub> = 10 Ω', 'p3-rl'); d.label(1173, 184, 'R<sub>2</sub> = 10 Ω', 'p3-rl'); d.label(1173, 438, 'R<sub>3</sub> = 10 Ω', 'p3-rl');
      d.battery(771, 827, 325, 106, { label: '6 V', fs: 38 });
      [[906, 372], [1440, 372], [906, 626], [1440, 626]].forEach(([x, y]) => d.node(x, y, 10));
    },

    // 20 · (R1 + R2) ∥ R3 between two terminals
    'campuran-2': (d) => {
      d.wire([[587, 427], [1332, 427], [1332, 799], [587, 799], [587, 427]]);
      d.wire([[373, 613], [587, 613]]); d.wire([[1332, 613], [1546, 613]]);
      d.bulb(826, 425, { s: 1.02 }); d.bulb(1093, 425, { s: 1.02 }); d.bulb(960, 798, { s: 1.02 });
      d.label(826, 238, 'R<sub>1</sub> = 10 Ω', 'p3-rl'); d.label(1093, 238, 'R<sub>2</sub> = 10 Ω', 'p3-rl'); d.label(960, 611, 'R<sub>3</sub> = 10 Ω', 'p3-rl');
      d.node(587, 613, 10); d.node(1332, 613, 10);
      d.add('top', `<circle cx="373" cy="613" r="16" fill="#fff" stroke="${C.wire}" stroke-width="6"/><circle cx="1546" cy="613" r="16" fill="#fff" stroke="${C.wire}" stroke-width="6"/>`);
    },
  };

  // build every drawing up front (so the overview grid shows them too)
  document.querySelectorAll('[data-draw]').forEach((el) => {
    const f = DRAWINGS[el.dataset.draw];
    if (f) { const d = new Draw(); f(d); d.mount(el); }
  });

  /* ---------------- interactive: switches + removable bulbs (slides 2, 10) ----------------
     click a switch → open/close that circuit; click a bulb → take it out / put it back.
     Series: one bulb out → all go dark. Parallel: the others stay lit.  R = reset. */
  function circuitLab(id, closed0) {
    const apply = (el, c) => {
      const serOn = c.sw.s && c.has.slice(0, 3).every(Boolean);
      const set = (key, st) => el.querySelectorAll(`[data-b="${key}"]`).forEach((n) =>
        n.setAttribute('class', n.getAttribute('class').replace(/\b(off|dim|bright|gone)\b/, st)));
      for (let i = 0; i < 3; i++) {
        set('s' + i, !c.has[i] ? 'gone' : serOn ? 'dim' : 'off');
        set('p' + i, !c.has[3 + i] ? 'gone' : c.sw.p ? 'bright' : 'off');
      }
      el.querySelectorAll('[data-sw]').forEach((n) => n.classList.toggle('open', !c.sw[n.dataset.sw]));
    };
    const reset = (el, c) => { c.sw = { s: closed0, p: closed0 }; c.has = [1, 1, 1, 1, 1, 1]; apply(el, c); };
    Deck.register(id, {
      enter(el, c) {
        if (!c.wired) {
          c.wired = true;
          el.querySelector('.p3-svg').addEventListener('click', (e) => {
            const sw = e.target.closest('[data-sw]'), b = e.target.closest('.bulb[data-b]');
            if (sw) c.sw[sw.dataset.sw] = !c.sw[sw.dataset.sw];
            else if (b) { const k = b.dataset.b, i = (k[0] === 's' ? 0 : 3) + +k[1]; c.has[i] = c.has[i] ? 0 : 1; }
            else return;
            apply(el, c);
          });
        }
        reset(el, c);
      },
      key(k, el, c) { if (k === 'r' || k === 'R') reset(el, c); },
    });
  }
  circuitLab('dua-rangkaian', false);
  circuitLab('lepas-lampu', true);

  /* ---------------- moving current arrows (slides 5, 8) ----------------
     speed ∝ current; click the drawing to pause / resume. Still in ?all and reduced-motion. */
  const still = /[?&]all\b/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function flow(id) {
    const mod = {
      enter(el, c) {
        c.off = 0; c.paused = false;
        if (!c.bands) {
          c.bands = [...el.querySelectorAll('[data-band]')].map((g) => ({
            axis: g.dataset.axis, dir: +g.dataset.dir, v: +g.dataset.speed * 110, a: +g.dataset.a, b: +g.dataset.b,
            arrows: [...g.querySelectorAll('.mv')].map((p) => ({ p, m: +p.dataset.m, l: +p.dataset.l })),
          }));
          el.querySelector('.p3-svg').addEventListener('click', () => { c.paused = !c.paused; });
        }
        mod.frame(0, 0, el, c);
      },
      frame(t, dt, el, c) {
        if (!c.bands) return;
        if (!c.paused && !still) c.off += dt;
        c.bands.forEach((bd) => bd.arrows.forEach((ar) => {
          const lo = bd.a - ar.l, P = bd.b - lo;
          const m = lo + ((((ar.m - lo + bd.dir * bd.v * c.off) % P) + P) % P);
          const dv = (m - ar.m).toFixed(1);
          ar.p.setAttribute('transform', bd.axis === 'x' ? `translate(${dv} 0)` : `translate(0 ${dv})`);
        }));
      },
    };
    Deck.register(id, mod);
  }
  flow('seri-pipa');
  flow('paralel-pipa');
})();
