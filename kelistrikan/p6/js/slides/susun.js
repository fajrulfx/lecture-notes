/* Slides 19–21 · dari saklar sederhana ke hal kompleks: menjumlah, menyusun, foto */
(function () {
  const K = Kit, C = K.COL, MONO = "'JetBrains Mono',Menlo,monospace";
  const mono = (x, y, t, s, col, cls = '', a = 'middle') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}" fill="${col}" xml:space="preserve" style="font:800 ${s}px ${MONO}">${t}</text>`;

  /* ================= Rantai: keluaran satu transistor = sinyal berikutnya ================= */
  Deck.register('rantai', {
    enter(el, c) {
      if (c.svg) return;
      const X = [430, 900, 1370], Y = 520, R = 290, out = (i) => `M${X[i] + 115} ${Y} H${X[i] + 190} V790 H${X[i + 1]} V625`;
      c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="1680" height="800" rx="26"/>${K.wire(`M230 ${R} H${X[2] - 165}`, C.plus, 18)}${X.map((x) => K.wire(`M${x - 165} ${R} V${Y} H${x - 110}`, C.plus, 18)).join('')}${X.slice(0, 2).map((x) => `<circle cx="${x - 165}" cy="${R}" r="13" fill="#9e1a2b"/>`).join('')}
        ${K.wire('M430 625 V800', C.sig, 13)}${K.wire(out(0), C.sig, 13)}${K.wire(out(1), C.sig, 13)}${K.wire(`M1485 ${Y} H1632`, C.plus, 18)}${K.wire('M1660 540 V720', C.minus, 16)}${K.gnd(1660, 720)}${K.bulb(1660, 398, 1)}
        ${X.map((x, i) => K.tran(x, Y, i + 1, 't' + i)).join('')}<g class="fl"></g><g class="fs"></g>${X.map((x, i) => K.tranTop(x, Y, 'b' + i)).join('')}${K.plus(200, R)}${K.button(430, 850, C.sig, 0.9, 'k0')}`, 'Transistor bisa menyalakan transistor lain');
      const s = c.svg, q = (z) => s.querySelector(z), o = { parent: q('.fl'), gap: 50, r: 9 }, z = { parent: q('.fs'), gap: 44, r: 6.5, kind: 'k-dots' };
      c.f = X.map((x, i) => new K.Flow(s, `M${x - 165} ${R} V${Y} H${i < 2 ? x + 110 : 1640}`, o)); c.sg = [new K.Flow(s, 'M430 780 V560', z), new K.Flow(s, out(0) + ' V560', z), new K.Flow(s, out(1) + ' V560', z)];
      c.t = X.map((x, i) => [q('.t' + i), q('.b' + i)]); c.k = q('.k0'); c.L = q('.k-bulb'); c.on = 0; c.p = [0, 0, 0, 0]; K.click(c.k, () => { c.on ^= 1; K.setBtn(c.k, c.on); });
    },
    leave(el, c) { c.on = 0; c.p = [0, 0, 0, 0]; K.setBtn(c.k, 0); },
    frame(t, dt, el, c) { // slowed down so the chain can be followed
      c.p.forEach((v, i) => { const src = i ? c.p[i - 1] > 0.98 : c.on; c.p[i] = Math.max(0, Math.min(1, v + (src ? dt / 0.6 : -dt / 0.35))); });
      c.t.forEach((g, i) => { const v = K.ease((c.p[i] - 0.45) / 0.5); K.setTran(...g, v); c.f[i].move(dt, 240, v > 0.6 ? 1 : 0); c.sg[i].move(dt, 230, i ? (c.p[i - 1] > 0.95 ? 1 : 0) : c.on); }); K.setBulb(c.L, K.ease(c.p[3] / 0.4));
    },
  });

  /* ================= Transistor bisa menjumlah (half adder) ================= */
  Deck.register('tambah', {
    enter(el, c) {
      if (c.svg) return;
      // standard half adder: XOR gives the 1, AND gives the 2
      const W = { b2: 'M480 740 V410 H598', a2: 'M400 340 V670 H600', a1: 'M320 340 H598', b1: 'M320 740 H600', out: 'M802 375 H1200', an: 'M782 705 H1200' };
      const gate = (cls, x, y, d, t, more = '') => `<g class="gt ${cls}" transform="translate(${x} ${y})">${more}<path class="hl" d="${d}" fill="#fff" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>${K.lbl(-4, 14, t, { s: 40, w: 800 })}</g>`;
      const lamp = (cls, y, n) => `<g class="${cls}" transform="translate(1265 ${y})"><circle r="66" fill="#E5E7EB" stroke="#c3cad3" stroke-width="4"/><text y="24" text-anchor="middle" fill="#9aa2ac" style="font:800 68px Inter">${n}</text></g>`;
      c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="1300" height="800" rx="26"/>
        ${Object.entries(W).map(([k, d]) => `${k === 'a2' ? `<path d="M455 670 H505" stroke="#fff" stroke-width="28"/>` : ''}<path data-w="${k}" d="${d}" fill="none" stroke="#c3cad3" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
        <g class="fl"></g><circle cx="400" cy="340" r="13" fill="#4B5563"/><circle cx="480" cy="740" r="13" fill="#4B5563"/>
        ${gate('g1', 700, 375, 'M-98 -86 H-50 C20 -86 72 -52 102 0 C72 52 20 86 -50 86 H-98 Q-58 0 -98 -86 Z', 'XOR', `<path d="M-124 -86 Q-84 0 -124 86" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>`)}${gate('g2', 700, 705, 'M-98 -86 H-4 A86 86 0 0 1 -4 86 H-98 Z', 'AND')}
        ${K.button(240, 340, C.sig, 0.85, 'k1')}${K.button(240, 740, C.sig, 0.85, 'k2')}${K.lbl(240, 460, 'A', { s: 44, w: 800 })}${K.lbl(240, 860, 'B', { s: 44, w: 800 })}${lamp('l1', 375, 1)}${lamp('l2', 705, 2)}
        <text class="ex" fill="#1f2328" x="1630" y="560" text-anchor="middle" style="font:800 84px Inter;letter-spacing:-.03em" xml:space="preserve"></text>${K.lbl(1630, 660, 'ditulis', { s: 34, w: 500, c: C.soft })}${mono(1630, 750, '', 84, C.sig, 'bn')}`, 'Transistor bisa melakukan penjumlahan');
      const s = c.svg, q = (z) => s.querySelector(z); c.w = {}; Object.keys(W).forEach((k) => { c.w[k] = [q(`[data-w=${k}]`), new K.Flow(s, W[k], { parent: q('.fl'), gap: 44, r: 6.5, kind: 'k-dots' }), 0]; });
      c.k = [q('.k1'), q('.k2')]; c.on = [0, 0]; c.g = ['.g1 .hl', '.g2 .hl'].map(q); c.l = [q('.l1'), q('.l2')]; c.ex = q('.ex'); c.bn = q('.bn');
      c.set = () => {
        const [a, b] = c.on, an = a & b, x = a ^ b, V = { a1: a, a2: a, b1: b, b2: b, an, out: x };
        Object.entries(V).forEach(([k, v]) => { c.w[k][2] = v; c.w[k][0].setAttribute('stroke', v ? C.sig : '#c3cad3'); }); [x, an].forEach((v, i) => c.g[i].setAttribute('fill', v ? '#dbe8fb' : '#fff'));
        [x, an].forEach((v, i) => { const [r, t] = c.l[i].children; r.setAttribute('fill', v ? '#F2A900' : '#E5E7EB'); r.setAttribute('stroke', v ? '#b87a00' : '#c3cad3'); t.setAttribute('fill', v ? '#fff' : '#9aa2ac'); });
        c.ex.innerHTML = `${a} + ${b} = <tspan fill="${C.maroon}">${a + b}</tspan>`; c.bn.textContent = `${an}${x}`; c.k.forEach((n, i) => K.setBtn(n, c.on[i]));
      };
      c.k.forEach((n, i) => K.click(n, () => { c.on[i] ^= 1; c.set(); })); c.set();
    },
    leave(el, c) { c.on = [0, 0]; c.set(); },
    frame(t, dt, el, c) { Object.values(c.w).forEach(([, f, v]) => f.move(dt, 170, v)); },
  });

  /* ================= Zoom-out: 1 transistor → prosesor =================
     One nested drawing; every level is a 1600×760 frame that holds copies of the one before. */
  const S = [0.42, 0.3, 0.11, 0.4], POS = [[-340, 20], [0, 170], [-92, 60], [-370, -130]];
  const BIT = 8, bits = (n) => Array.from({ length: BIT }, (_, i) => (n >> (BIT - 1 - i)) & 1);
  const use = (k, x, y, s) => `<use href="#sz${k}" transform="translate(${x} ${y}) scale(${s})"/>`, ln = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const card = (col = '#fff', st = '#c9d0d9') => `<rect x="-770" y="-370" width="1540" height="740" rx="44" fill="${col}" stroke="${st}" stroke-width="7"/>`;
  // XOR from switches: a parallel pair feeds the output, a series pair pulls it to ground when both are on
  const GX = `${card()}${ln('M-770 -40 H-590 M-590 -200 V120 M-590 -200 H-130 V120 H-590 M-130 -40 H770 M330 -40 V310', '#C22A3E', 19)}${use(0, -360, -200, 0.3)}${use(0, -360, 120, 0.3)}${[70, 220].map((y) => `<use href="#sz0" transform="translate(330 ${y}) rotate(90) scale(.2)"/>`).join('')}${ln('M270 312 H390 M295 336 H365', '#4B5563', 14)}`;
  const LV = [
    `${ln('M-800 0 H800', '#C22A3E', 46)}<rect x="-330" y="-230" width="660" height="460" rx="44" fill="#252a31"/><rect x="-330" y="-62" width="660" height="124" fill="#0d1014"/><rect class="chn" x="-330" y="-62" width="660" height="124" fill="#F2A900"/>${ln('M0 380 V62', C.sig, 46)}`,
    `${card()}${ln('M-770 20 H770', '#C22A3E', 19)}${use(0, -340, 20, S[0])}${use(0, 340, 20, S[0])}${ln('M-340 180 V370 M340 180 V370', C.sig, 19)}`,
    `${card('#f3f6fb')}${ln('M-770 -205 H-231 M-560 -205 V135 H-231 M-770 205 H-231 M-440 205 V-135 H-231 M231 -170 H770 M231 170 H770', '#7ba7e0', 12)}<use href="#szX" transform="translate(0 -170) scale(${S[1]})"/>${use(1, 0, 170, S[1])}${K.lbl(0, -302, 'XOR', { s: 46, w: 800 })}${K.lbl(0, 40, 'AND', { s: 46, w: 800 })}`,
    `${card('#fff')}${Array.from({ length: BIT }, (_, i) => { const x = (i - 3.5) * 184; return ln(`M${x - 40} -40 V18 M${x + 40} -40 V18 M${x} 102 V160`, '#7ba7e0', 7) + (i ? ln(`M${x - 98} 60 H${x - 86}`, '#F2A900', 9) : '') + use(2, x, 60, S[2]) + ['da', 'db', 'dc'].map((k, r) => mono(x, [-186, -92, 254][r], '0', 78, r === 2 ? C.maroon : C.sig, `${k} i${i}`)).join(''); }).join('')}<text class="eq" y="-282" text-anchor="middle" fill="#1f2328" style="font:800 66px Inter"></text>`,
    `${ln(Array.from({ length: 19 }, (_, i) => `M${-720 + i * 80} -400 V400`).join(' ') + Array.from({ length: 8 }, (_, i) => ` M-800 ${-280 + i * 80} H800`).join(''), '#aeb6c0', 26)}<rect x="-770" y="-370" width="1540" height="740" rx="30" fill="#1b2230"/>
      ${use(3, -370, -130, S[3])}${use(3, -370, 200, S[3])}${[[250, -285, 500, 640, 'Memori', '#b48cff'], [-30, -285, 250, 640, 'Control Unit', '#ffd166']].map(([x, y, w, h, t, col]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="4"/><path d="${Array.from({ length: Math.floor((h - 40) / 24) }, (_, i) => `M${x + 24} ${y + 32 + i * 24} H${x + w - 20}`).join(' ')}" stroke="${col}" stroke-width="13" stroke-dasharray="${t === 'Memori' ? '13 9' : '34 9 13 9'}" opacity=".5"/>`).join('')}
      ${[[-370, -310, 'Penjumlah'], [500, -310, 'Memori'], [95, -310, 'Control Unit']].map(([x, y, t]) => K.lbl(x, y, t, { s: 44, w: 750, c: '#fff' })).join('')}`,
  ];
  const HEAD = ['Satu transistor hanya bisa nyala dan mati', 'Dua transistor bisa membuat gerbang logika', 'Beberapa transistor bisa operasi penjumlahan', 'Makin banyak transistor,<br>informasi yang diproses lebih kompleks', 'Tambah memori dan control unit: prosesor'], CNT = ['1 transistor', '2 transistor', '6 transistor', 'ratusan transistor', 'sampai miliaran transistor'];
  // position and scale of every level inside the outermost drawing
  const M = []; M[4] = { x: 0, y: 0, s: 1 }; for (let k = 3; k >= 0; k--) M[k] = { x: M[k + 1].x + POS[k][0] * M[k + 1].s, y: M[k + 1].y + POS[k][1] * M[k + 1].s, s: M[k + 1].s * S[k] };
  const LEV = [0, 1, 2, 2, 3, 4], VIDEO = 3; // step 3 = the real calculator, then the zoom goes on
  /* Subtitle video/kalkulator-potong.mp4: [detik mulai, teks]; tiap baris tampil sampai baris berikutnya */
  const SUB = [
    [0.0, 'Sekarang kita uji apakah rangkaiannya bekerja dengan benar.'],
    [2.3, 'Ada masukan empat bit, ditambah masukan empat bit lagi.'],
    [5.3, 'Kita mulai dari contoh paling sederhana: 1 + 1.'],
    [9.3, 'Hasilnya 2, dalam biner ditulis 10.'],
    [13.1, 'Sekarang kita coba 2 + 2.'],
    [15.7, '2 + 2 = 4, dalam biner ditulis 100.'],
    [23.0, 'Lanjut ke berikutnya: 4 + 4.'],
    [27.0, 'Hasilnya 8, dalam biner ditulis 1000.'],
    [31.3, 'Lalu kita coba 8 + 8.'],
    [34.2, '8 + 8 = 16, dalam biner ditulis 10000.'],
    [41.5, 'Kita juga bisa menambahkan 4 ke masing-masing angka ini.'],
    [45.0, 'Jadi sekarang 12 + 12 = 24.'],
    [48.5, 'Ada lagi yang menarik: kita pasang 15 di sini dan 0 di sebelahnya.'],
    [53.6, 'Sekarang 15 + 0 = 15.'],
    [57.4, 'Tapi kalau kita tambah 1…'],
    [61.1, '…jadinya 15 + 1 = 16.'],
    [65.3, 'Begitu ditambah 1, semua LED ini mati dan yang satu ini menyala.'],
    [69.7, 'Kelihatannya keren, ya.'],
    [71.3, 'Uji berikutnya: nyalakan semua sakelarnya.'],
    [74.7, 'Sekarang 15 + 15 = 30.'],
    [79.3, 'Sebenarnya kalkulator ini bisa menghitung sampai 31,'],
    [81.7, 'asalkan kita beri “carry in” di penjumlah pertama ini.'],
    [86.0, 'Carry in-nya ada di sini.'],
    [88.0, 'Resistor ini kita pasang di lubang carry in, di sebelah sini.'],
    [93.3, 'Sekarang 15 + 15 + 1 = 31.'],
    [98.4, 'Dan semua LED menyala.'],
  ];
  Deck.register('susun', {
    steps: 5,
    enter(el, c) {
      if (!c.svg) {
        c.svg = K.stage(el, `<clipPath id="sz-c"><rect x="120" y="190" width="1680" height="800" rx="26"/></clipPath><rect class="plate-r" x="120" y="190" width="1680" height="800" rx="26"/><defs>${LV.slice(0, 4).map((g, k) => `<g id="sz${k}">${g}</g>`).join('')}<g id="szX">${GX}</g></defs>
          <g clip-path="url(#sz-c)"><g class="cam">${LV[4]}</g></g><g class="pill"><rect x="1100" y="74" width="676" height="62" rx="31" fill="#1f2328"/><text x="1438" y="117" text-anchor="middle" fill="#fff" style="font:700 34px Inter"></text></g>`, HEAD[0]);
        const q = (z) => c.svg.querySelector(z); c.cam = q('.cam'); c.h = el.querySelector('h2'); c.pt = q('.pill text'); c.pr = q('.pill rect'); c.ch = q('#sz0 .chn'); c.eq = q('#sz3 .eq'); c.d = ['da', 'db', 'dc'].map((k) => [...c.svg.querySelectorAll(`#sz3 .${k}`)]);
      }
      if (!c.vd) c.vd = new Clip(el.querySelector('.mount'), { file: 'kalkulator-potong', id: 'OifXyyIbkFk', start: 277.1, end: 378, hold: true, subs: SUB, title: 'Kalkulator dari transistor', credit: 'Global Science Network' });
      c.vd.el.classList.add('hide'); c.vd.load(); c.snap = 1; c.n = c.n || 0; c.z = c.n; c.t = 0; c.last = -1; c.on = -1;
    },
    leave(el, c) { c.vd.drop(); },
    key(k, el, c) { if (!c.vd.el.classList.contains('hide')) c.vd.key(k); },
    step(st, el, c) { const n = LEV[st], v = st === VIDEO; c.vd.el.classList.toggle('hide', !v); if (v) c.vd.ready(); else c.vd.pause(); c.n = n; if (c.snap) c.z = n; c.h.innerHTML = HEAD[n]; c.h.style.cssText = HEAD[n].includes('<br>') ? 'font-size:50px;margin-top:-14px' : ''; c.pt.textContent = CNT[n]; const w = CNT[n].length * 18 + 64; c.pr.setAttribute('width', w); c.pr.setAttribute('x', 1800 - w); c.pt.setAttribute('x', 1800 - w / 2); },
    frame(t, dt, el, c) {
      c.snap = 0; c.t += dt; c.z += Math.max(-dt / 1.7, Math.min(dt / 1.7, c.n - c.z));
      const k = Math.min(3, Math.floor(c.z)), u = K.ease(c.z - k), a = M[k], b = M[k + 1], fit = 0.96, Za = fit / a.s, Zb = fit / b.s, Z = Za * Math.pow(Zb / Za, u), f = (1 / Z - 1 / Za) / (1 / Zb - 1 / Za), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
      c.cam.setAttribute('transform', `translate(960 ${560 + (c.z > 3.5 ? 6 : 0)}) scale(${Z.toFixed(5)}) translate(${(-x).toFixed(5)} ${(-y).toFixed(5)})`);
      const on = Math.floor(c.t / 0.9) % 2; if (on !== c.on) { c.on = on; c.ch.setAttribute('opacity', on ? 1 : 0); }
      const m = Math.floor(c.t / 1.6); if (m !== c.last) { c.last = m; const A = 25 + (m * 37) % 90, B = 17 + (m * 23) % 90; c.eq.textContent = `${A} + ${B} = ${A + B}`; [A, B, A + B].forEach((v, r) => bits(v).forEach((q, i) => { c.d[r][i].textContent = q; c.d[r][i].setAttribute('opacity', q ? 1 : 0.35); })); }
    },
  });

  /* ================= Foto = kumpulan angka (otomatis) ================= */
  const FW = 416, FH = 312, BL = 8, BX = 25, BY = 12; // photo size, block size, magnified corner (in blocks)
  const shade = (x, y) => { // black-and-white landscape, 0..255
    const m2 = 205 - 78 * Math.exp(-Math.pow((x - 300) / 92, 2)) + 7 * Math.sin(x / 17), m1 = 238 - 118 * Math.exp(-Math.pow((x - 105) / 88, 2)) + 9 * Math.sin(x / 13 + 1), d = Math.hypot(x - 240, y - 84);
    if (y > 262) return 34 + 10 * Math.sin(y / 3 + x / 60) + (Math.abs(x - 240) < 34 ? 34 * (1 - Math.abs(x - 240) / 34) : 0);
    if (y > m1) return 24 + (x > 105 ? 14 : 0) + (y - m1) * 0.1; if (y > m2) return 62 + (y - m2) * 0.12;
    if (d < 36) return 172; return 74 + y * 0.18 + Math.max(0, 1 - (d - 36) / 90) * 48; };
  Deck.register('foto', {
    enter(el, c) {
      if (!c.svg) {
        const X = 1080, G = 118, k = 860 / FW;
        c.svg = K.stage(el, `<path d="M${120 + (BX + 5) * BL * k} ${200 + BY * BL * k} L${X} 200 M${120 + (BX + 5) * BL * k} ${200 + (BY + 5) * BL * k} L${X} ${200 + 5 * G}" stroke="#F2A900" stroke-width="5"/>
          <g class="px">${Array.from({ length: 25 }, (_, i) => `<g transform="translate(${X + i % 5 * G} ${200 + (i / 5 | 0) * G})"><rect width="${G + 0.6}" height="${G + 0.6}"/><text x="${G / 2}" y="${G / 2 + 15}" text-anchor="middle" style="font:750 42px Inter"></text></g>`).join('')}</g><rect x="${X}" y="200" width="${5 * G}" height="${5 * G}" fill="none" stroke="#F2A900" stroke-width="7"/>
          <rect x="${120 + BX * BL * k}" y="${200 + BY * BL * k}" width="${5 * BL * k}" height="${5 * BL * k}" fill="none" stroke="#F2A900" stroke-width="7"/>
          ${K.lbl(120, 938, 'Kecerahan', { s: 44, w: 700, a: 'start' })}<rect x="380" y="916" width="600" height="14" rx="7" fill="#E5E7EB"/><rect class="tr" x="380" y="916" width="0" height="14" rx="7" fill="${C.sig}"/><circle class="kn" cx="380" cy="923" r="25" fill="#fff" stroke="${C.sig}" stroke-width="8"/>
          <text class="pl" x="${X + 2.5 * G}" y="948" text-anchor="middle" fill="${C.ink}" style="font:800 62px Inter;letter-spacing:-.02em"></text>`, 'Foto = kumpulan angka');
        const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; cv.style.cssText = 'position:absolute;left:120px;top:200px;width:860px;height:645px;border-radius:14px'; const m = el.querySelector('.mount'); m.insertBefore(cv, m.querySelector('svg.ks'));
        c.g = cv.getContext('2d'); c.im = c.g.createImageData(FW, FH); c.base = Array.from({ length: FW * FH }, (_, i) => shade(i % FW, i / FW | 0));
        c.p = [...c.svg.querySelectorAll('.px>g')]; c.v = c.p.map((_, i) => Math.round(shade((BX + i % 5 + 0.5) * BL, (BY + (i / 5 | 0) + 0.5) * BL)));
        const q = (z) => c.svg.querySelector(z); Object.assign(c, { tr: q('.tr'), kn: q('.kn'), pl: q('.pl') });
        c.draw = (b) => { const D = c.im.data; for (let i = 0; i < c.base.length; i++) { D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = c.base[i] + b; D[i * 4 + 3] = 255; } c.g.putImageData(c.im, 0, 0);
          c.p.forEach((n, i) => { const v = Math.min(255, c.v[i] + b); n.firstChild.setAttribute('fill', `rgb(${v},${v},${v})`); n.lastChild.textContent = v; n.lastChild.setAttribute('fill', v > 125 ? '#111' : '#fff'); });
          c.tr.setAttribute('width', b / 80 * 600); c.kn.setAttribute('cx', 380 + b / 80 * 600); c.pl.innerHTML = b ? `semua angka <tspan fill="${C.sig}">+${b}</tspan>` : 'tiap titik = satu angka'; };
      }
      c.t = 0; c.b = -1;
    },
    frame(t, dt, el, c) { c.t += dt; const T = c.t % 11, b = Math.round(80 * (K.ease((T - 2.5) / 2.5) - K.ease((T - 8.5) / 2))); if (b !== c.b) { c.b = b; c.draw(b); } },
  });
})();
