/* Slides 20–23 · mikrokontroler: rule change, inside, Arduino simulation, summary */
(function () {
  const K = Kit, C = K.COL, MONO = "'JetBrains Mono',Menlo,monospace";
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ================= 20 · Ganti aturan ================= */
  const circuit = (r) => { const T = [[[-150, 0], [150, 0]], [[0, -120], [0, 120]]][r], k = 0.86, w = 115 * k;
    const nets = r ? `M-350 0 H-200 V-120 H${-w} M-200 0 V120 H${-w} M${w} -120 H200 V0 H350 M${w} 120 H200 V0` : `M-350 0 H${-150 - w} M${-150 + w} 0 H${150 - w} M${150 + w} 0 H350`;
    return K.wire(nets, C.plus, 14) + T.map(([x, y], i) => K.wire(r ? `M0 ${y + 90} V${y + 112} H-90` : `M${x} 90 V150`, C.sig, 10) + `<g transform="translate(${x} ${y}) scale(${k})">${K.tran(0, 0)}${K.tranTop(0, 0)}</g>` + K.lbl(r ? -112 : x, r ? y + 126 : 200, 'AB'[i], { s: 44, w: 800, c: C.sig })).join(''); };
  Deck.register('ganti', {
    steps: 1,
    enter(el, c) {
      if (!c.svg) {
        c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="826" height="800" rx="26"/><rect class="plate-r" x="974" y="190" width="826" height="800" rx="26"/>
          ${K.lbl(533, 276, 'Transistor', { s: 50, w: 800 })}${K.lbl(1387, 276, 'Mikrokontroler', { s: 50, w: 800 })}<g class="old"></g><g class="new"></g>
          ${K.wire('M1090 560 H1290 M1090 760 H1230 V640 H1290', C.sig, 12)}${K.wire('M1480 600 H1630', C.cur, 14)}${K.button(1080, 560, C.sig, 0.62)}${K.button(1080, 760, C.sig, 0.62)}${K.lbl(1080, 494, 'A', { s: 40, w: 800, c: C.sig })}${K.lbl(1080, 694, 'B', { s: 40, w: 800, c: C.sig })}${K.chip(1387, 600, 200, '', 9)}${K.bulb(1666, 482, 0.86)}
          <rect class="cb" x="1014" y="326" width="560" height="96" rx="18" fill="#0F1B2D"/><text class="cd" x="1294" y="388" text-anchor="middle" xml:space="preserve" style="font:700 42px ${MONO}" fill="#fff"></text>
          <text class="s1" x="533" y="930" text-anchor="middle" style="font:800 46px Inter" fill="${C.maroon}">Rangkaian dibongkar</text><text class="s2" x="1387" y="930" text-anchor="middle" style="font:800 46px Inter" fill="${C.ok}">Programnya saja yang diganti</text>`, ' ');
        const q = (z) => c.svg.querySelector(z); Object.assign(c, { old: q('.old'), nw: q('.new'), cd: q('.cd'), cb: q('.cb'), s1: q('.s1'), s2: q('.s2'), h: el.querySelector('h2') }); c.old.innerHTML = circuit(0); c.nw.innerHTML = circuit(1);
      }
      c.t = 99;
    },
    step(n, el, c) { c.n = n; c.t = c.t > 90 ? 99 : 0; if (c.t === 99) c.t = 98; c.h.innerHTML = `Lampu menyala kalau A <span style="color:${C.sig}">${n ? 'OR' : 'AND'}</span> B`; if (c.t === 98) c.t = 10; },
    frame(t, dt, el, c) {
      c.t += dt; const T = c.t, off = c.n ? K.ease(T / 1.2) : 0, on = c.n ? K.ease((T - 1.6) / 1.4) : 0;
      c.old.setAttribute('transform', `translate(533 ${590 + 170 * off})`); c.old.setAttribute('opacity', 1 - off); c.nw.setAttribute('transform', `translate(533 ${590 - 60 * (1 - on)})`); c.nw.setAttribute('opacity', on);
      const op = c.n && T > 0.8 ? '||' : c.n && T > 0.4 ? '  ' : '&amp;&amp;'; if (op !== c.op) { c.op = op; c.cd.innerHTML = `if (A <tspan fill="#ffd166">${op}</tspan> B) lampu`; }
      c.cb.setAttribute('stroke', '#ffd166'); c.cb.setAttribute('stroke-width', c.n && T < 2.5 ? 7 : 0); [c.s1, c.s2].forEach((g) => g.setAttribute('opacity', c.n ? K.ease((T - 1) / 0.6) : 0));
    },
  });

  /* ================= 21 · Isi mikrokontroler ================= */
  Deck.register('mikro', {
    enter(el, c) {
      if (c.svg) { c.t = 0; return; }
      const blk = (cls, x, y, w, h, t, col) => `<g class="mk ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="4"/>${K.lbl(x + w / 2, y + h / 2 + 15, t, { s: w < 200 ? 38 : 44, w: 800, c: '#fff' })}</g>`;
      const legs = Array.from({ length: 12 }, (_, i) => `<rect x="546" y="${262 + i * 46}" width="42" height="22" rx="3"/><rect x="1332" y="${262 + i * 46}" width="42" height="22" rx="3"/>`).join('');
      c.svg = K.stage(el, `<g transform="translate(0 50)">${K.wire('M330 400 H560', C.sig, 12)}${K.wire('M330 670 H560', C.sig, 12)}${[400, 670].map((y) => K.wire(`M1360 ${y} H1420`, C.sig, 12) + K.wire(`M1512 ${y} H1572`, C.cur, 12)).join('')}
        <g fill="url(#k-metal-v)" stroke="#7f8791">${legs}</g><g filter="url(#k-sh)"><rect x="580" y="220" width="760" height="620" rx="26" fill="url(#k-dark)"/></g>
        <g class="tr" fill="none" stroke="#5a7bb0" stroke-width="7"><path d="M770 655 H840"/><path d="M960 500 V570"/><path d="M1080 655 H1150"/></g>
        ${blk('b1', 612, 330, 158, 410, 'Input', '#58a6ff')}${blk('b2', 790, 330, 340, 170, 'Memori', '#b48cff')}${blk('b3', 840, 570, 240, 170, 'Prosesor', '#ff8a94')}${blk('b4', 1150, 330, 158, 410, 'Output', '#ffd166')}
        <g class="fl"></g>
        <g transform="translate(230 400) scale(.62)">${K.sensor(0, 0)}</g>${K.button(250, 670, '#2E9B47', 0.8)}${K.lbl(230, 510, 'Sensor', { s: 32, w: 700 })}${K.lbl(250, 780, 'Tombol', { s: 32, w: 700 })}
        ${[400, 670].map((y) => `<g transform="translate(1466 ${y})" filter="url(#k-sh)"><rect x="-48" y="-46" width="96" height="92" rx="16" fill="#fff" stroke="#c5cbd3" stroke-width="2.5"/>${K.to92(0, 10, 0.34)}</g>`).join('')}${K.lbl(1466, 546, 'Transistor', { s: 30, w: 700 })}<g class="mt" transform="translate(1670 400) scale(.78)"><circle r="104" fill="url(#k-metal-v)" stroke="#6b737d" stroke-width="3"/><circle r="88" fill="#2b3037"/><g class="rf">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M-6 -12 C-34 -38 -26 -74 6 -80 C28 -74 26 -38 8 -12 Z" fill="#8ec5ff" stroke="#4E86C4" stroke-width="2.5"/>`).join('')}</g><circle r="19" fill="url(#k-metal)"/></g>${K.lbl(1670, 524, 'Motor', { s: 32, w: 700 })}${K.led(1670, 690, 0.85, '#e8b21c')}${K.lbl(1670, 790, 'Lampu', { s: 32, w: 700 })}</g>`, 'Mikrokontroler: komputer kecil dalam satu chip');
      const s = c.svg, p = s.querySelector('.fl'), o = { parent: p, gap: 40, r: 8 };
      c.i = [new K.Flow(s, 'M330 400 H620', { ...o, kind: 'k-dots' }), new K.Flow(s, 'M330 670 H620', { ...o, kind: 'k-dots' })]; c.m = [new K.Flow(s, 'M770 655 H840', { ...o, kind: 'k-dots' }), new K.Flow(s, 'M960 500 V570', { ...o, kind: 'k-dots' })]; c.o = [new K.Flow(s, 'M1080 655 H1150', o), ...[400, 670].flatMap((y) => [new K.Flow(s, `M1300 ${y} H1420`, { ...o, kind: 'k-dots' }), new K.Flow(s, `M1514 ${y} H1580`, o)])];
      c.bk = ['.b1', '.b2', '.b3', '.b4'].map((q) => s.querySelector(q)); c.rf = s.querySelector('.rf'); c.L = s.querySelector('.k-led'); c.B = s.querySelector('.k-btn'); c.a = 0; c.v = 0; c.t = 0;
    },
    frame(t, dt, el, c) {
      c.t += dt; const T = c.t % 6, f = T / 2 | 0, act = [[1, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 1]][f];
      c.bk.forEach((b, i) => b.classList.toggle('on', !!act[i]));
      c.i.forEach((q) => q.move(dt, 170, f === 0 ? 1 : 0)); c.m[0].move(dt, 90, f === 1 ? 1 : 0); c.m[1].move(dt, 90, f === 1 ? 1 : 0); c.o.forEach((q) => q.move(dt, 190, f === 2 ? 1 : 0));
      const on = f === 2 && T > 4.5 ? 1 : 0; c.v = K.toward(c.v, on, dt, 5); c.a += dt * 600 * c.v; c.rf.setAttribute('transform', `rotate(${c.a % 360})`); K.setLed(c.L, c.v); K.setBtn(c.B, f === 0 && T > 0.3);
    },
  });

  /* ================= Jenis-jenis IC, jenis-jenis mikrokontroler: empat foto asli, [foto, nama, keterangan] ================= */
  const photos = (id, title, B) => Deck.register(id, {
    enter(el, c) {
      if (c.svg) return; const W = 405;
      c.svg = K.stage(el, B.map(([f, n, d], i) => { const x = 120 + i * (W + 20), r = `x="${x}" y="290" width="${W}" height="${W}"`; return `<clipPath id="mc-${f}"><rect ${r} rx="26"/></clipPath><image href="img/foto-${f}.jpg?v=${window.V || 1}" ${r} preserveAspectRatio="xMidYMid slice" clip-path="url(#mc-${f})"/><rect ${r} rx="26" fill="none" stroke="#d5dae1" stroke-width="2"/>${K.lbl(x + W / 2, 764, n, { s: 42, w: 800 })}${K.lbl(x + W / 2, 816, d, { s: 32, w: 500, c: C.soft })}`; }).join(''), title);
    },
  });
  photos('jenis-ic', 'Jenis-jenis IC', [['ic-logika', 'Gerbang logika', 'AND, OR, dan lainnya'], ['ic-penguat', 'Op-amp', 'menguatkan sinyal'], ['ic-memori', 'Memori', 'menyimpan data'], ['ic-mcu', 'Mikrokontroler', 'bisa diprogram']]);
  photos('jenis', 'Jenis-jenis mikrokontroler', [['uno', 'Arduino Uno', 'prototype'], ['esp32', 'ESP32', '+ WiFi dan Bluetooth'], ['pico', 'Raspberry Pi Pico', 'kecil dan murah'], ['stm32', 'STM32', 'banyak di alat industri']]);

  /* ================= 22 · Simulasi Arduino ================= */
  const kw = (t, c) => `<b style="color:${c}">${t}</b>`;
  const LINES = [`${kw('int', '#0a7d8c')} A     = 2;`, `${kw('int', '#0a7d8c')} B     = 3;`, `${kw('int', '#0a7d8c')} lampu = 8;`, `${kw('void', '#0a7d8c')} ${kw('setup', '#b5561b')}() {`, `  ${kw('pinMode', '#b5561b')}(lampu, OUTPUT);`, `  ${kw('pinMode', '#b5561b')}(A, INPUT);`, `  ${kw('pinMode', '#b5561b')}(B, INPUT);`, '}', `${kw('void', '#0a7d8c')} ${kw('loop', '#b5561b')}() {`,
    `  ${kw('if', '#A31F34')} (${kw('digitalRead', '#b5561b')}(A) <button class="op tapb"></button>`, `      ${kw('digitalRead', '#b5561b')}(B)) {`, `    ${kw('digitalWrite', '#b5561b')}(lampu, HIGH);`, `  } ${kw('else', '#A31F34')} {`, `    ${kw('digitalWrite', '#b5561b')}(lampu, LOW);`, '  }', '}'];
  const uno = (x, y) => `<g transform="translate(${x} ${y})" filter="url(#k-sh)"><path d="M0 14 Q0 0 14 0 H520 Q534 0 534 14 V60 L548 74 V326 L534 340 V356 Q534 370 520 370 H14 Q0 370 0 356 Z" fill="#0b7f8c"/><path d="M8 18 Q8 8 18 8 H514 Q526 8 526 18 V63 L540 77 V323 L526 337 V352 Q526 362 514 362 H18 Q8 362 8 352 Z" fill="none" stroke="#4fb8c4" stroke-width="2" opacity=".5"/>
    <rect x="440" y="216" width="136" height="104" rx="5" fill="url(#k-metal-v)" stroke="#6b737d" stroke-width="2"/><rect x="456" y="50" width="112" height="82" rx="7" fill="url(#k-dark)"/>
    ${[[40, 12, 6], [240, 12, 8]].map(([a, b, n]) => `<rect x="${a}" y="${b}" width="${n * 24}" height="28" rx="3" fill="#1b1f25"/>${Array.from({ length: n }, (_, i) => `<rect x="${a + 7 + i * 24}" y="${b + 9}" width="10" height="10" fill="#4a515b"/>`).join('')}`).join('')}
    <rect x="28" y="330" width="192" height="28" rx="3" fill="#1b1f25"/><rect x="236" y="330" width="192" height="28" rx="3" fill="#1b1f25"/>${Array.from({ length: 16 }, (_, i) => { const px = 35 + i * 24 + (i > 7 ? 16 : 0); return `<rect x="${px}" y="339" width="10" height="10" fill="#4a515b"/>${i < 14 ? `<text x="${px + 5}" y="320" text-anchor="middle" fill="#d8f3f6" style="font:650 17px Inter">${i}</text>` : ''}`; }).join('')}
    <g fill="url(#k-metal)">${Array.from({ length: 14 }, (_, i) => `<rect x="${58 + i * 25}" y="104" width="10" height="92"/>`).join('')}</g><rect x="46" y="114" width="352" height="72" rx="5" fill="url(#k-dark)"/><text x="222" y="158" text-anchor="middle" fill="#aab2bc" style="font:650 24px Inter">ATmega328P</text>
    <text x="58" y="262" fill="#fff" style="font:800 42px Inter">ARDUINO</text><text x="262" y="262" fill="#d8f3f6" style="font:600 32px Inter">UNO</text><rect x="352" y="240" width="22" height="12" rx="2" fill="#7bffa0"/><text x="382" y="253" fill="#d8f3f6" style="font:600 16px Inter">ON</text></g>`;
  Deck.register('arduino', {
    enter(el, c) {
      if (!c.svg) {
        const bx = 800, by = 200, P = (i) => bx + 40 + i * 24 + (i > 7 ? 16 : 0), py = by + 344;
        c.svg = K.stage(el, `${uno(bx, by)}
          ${K.wire('M860 226 V180 H786 V744 H1296', C.minus, 9)}${K.wire('M884 226 V166 H772 V722 H1296', C.plus, 9)}${[880, 1110].map((x) => K.wire(`M${x - 30} 722 V800`, C.plus, 9) + K.wire(`M${x + 30} 744 V800`, C.minus, 9)).join('')}
          ${K.wire(`M${P(2)} ${py} V660 H880 V790`, C.sig, 11)}${K.wire(`M${P(3)} ${py} V640 H1110 V790`, C.sig, 11)}${K.wire(`M${P(8)} ${py} V610 H1370 V700`, C.sig, 11)}
          <g class="fs"></g>${[2, 3, 8].map((i, k) => `<g class="pin" transform="translate(${[P(2) - 58, P(3) + 62, P(8) + 62][k]} ${by + 402})"><rect x="-46" y="-19" width="92" height="38" rx="10" fill="#6B7280"/><text y="9" text-anchor="middle" fill="#fff" style="font:750 24px Inter">LOW</text></g>`).join('')}
          ${K.button(880, 860, '#2E9B47', 0.88, 'k1')}${K.button(1110, 860, '#2E9B47', 0.88, 'k2')}${K.lbl(880, 988, 'A', { s: 40, w: 800 })}${K.lbl(1110, 988, 'B', { s: 40, w: 800 })}
          ${K.wire('M1450 770 H1640 V700', C.plus, 16)}<g class="fp"></g><g transform="translate(1370 770)" filter="url(#k-sh)"><rect x="-86" y="-66" width="172" height="132" rx="10" fill="#1b4f8f"/><rect x="-58" y="-36" width="92" height="74" rx="5" fill="#2f82e6"/><text x="-12" y="9" text-anchor="middle" fill="#fff" style="font:750 24px Inter">RELAY</text><circle class="rl" cx="60" cy="-38" r="9" fill="#5b2430"/><rect x="48" y="-14" width="30" height="58" rx="3" fill="#2E9B47"/></g>${K.lbl(1370, 880, 'Relay', { s: 32, w: 700 })}
          ${K.bulb(1640, 500, 1.5)}`, '');
        el.querySelector('.mount').insertAdjacentHTML('beforeend', `<div class="ide"><div class="ide-h"><i></i><i></i><i></i></div><pre>${LINES.map((l) => `<div class="cl">${l || ' '}</div>`).join('')}</pre></div>`);
        const s = c.svg, q = (z) => s.querySelector(z), o = { parent: q('.fs'), gap: 40, r: 6.5, kind: 'k-dots' };
        c.f = [new K.Flow(s, `M880 780 V660 H${P(2)} V${py}`, o), new K.Flow(s, `M1110 780 V640 H${P(3)} V${py}`, o), new K.Flow(s, `M${P(8)} ${py} V610 H1370 V704`, o)]; c.fp = new K.Flow(s, 'M1450 770 H1640 V700', { parent: q('.fp'), gap: 44, r: 8 });
        c.k = [q('.k1'), q('.k2')]; c.pin = [...s.querySelectorAll('.pin')]; c.rl = q('.rl'); c.p = q('.k-bulb'); c.cl = [...el.querySelectorAll('.cl')]; c.op = el.querySelector('.op'); c.and = 1; c.on = [0, 0]; c.v = 0;
        c.k.forEach((b, i) => K.click(b, () => { c.on[i] ^= 1; K.setBtn(b, c.on[i]); })); K.click(c.op, () => { c.and ^= 1; c.op.blur(); }); 
      }
      c.on = [0, 0]; c.k.forEach((b) => K.setBtn(b, 0)); c.and = 1; c.t = 0; c.out = 0;
    },
    frame(t, dt, el, c) {
      c.t += dt; const want = c.and ? c.on[0] && c.on[1] : c.on[0] || c.on[1];
      const step = (c.t / 0.42 | 0) % 3, ln = step === 0 ? [9] : step === 1 ? [10] : want ? [11] : [13]; if (step === 2) c.out = want ? 1 : 0; // the pin changes when the write line runs
      c.cl.forEach((d, i) => d.classList.toggle('run', ln.includes(i))); const tx = c.and ? '&&' : '||'; if (c.op.textContent !== tx) c.op.textContent = tx;
      c.v = K.toward(c.v, c.out, dt, 6); K.setBulb(c.p, c.v); c.f[0].move(dt, 150, c.on[0]); c.f[1].move(dt, 150, c.on[1]); c.f[2].move(dt, 150, c.out); c.fp.move(dt, 200, c.out); c.rl.setAttribute('fill', c.out ? '#ff4a5c' : '#5b2430');
      [c.on[0], c.on[1], c.out].forEach((v, i) => { const g = c.pin[i]; g.firstChild.setAttribute('fill', v ? C.sig : '#6B7280'); g.lastChild.textContent = v ? 'HIGH' : 'LOW'; });
    },
  });

  /* ================= 23 · Ringkasan ================= */
  Deck.register('ringkasan', {
    enter(el, c) {
      if (c.svg) return;
      const R = [['Arus diatur', 'ada atau tidak ada', `<rect x="-150" y="-40" width="300" height="80" rx="40" fill="#fbf3ea" stroke="#d9a777" stroke-width="5"/>${[-110, -82, -54, 26, 54, 110].map((x) => `<circle cx="${x}" r="12" fill="url(#k-dot)"/>`).join('')}`],
        ['Jadi informasi', 'ditulis sebagai 1 dan 0', `<text y="34" text-anchor="middle" fill="${C.sig}" style="font:800 96px ${MONO}">1101</text>`],
        ['Transistor mengolah', 'AND, OR', `<g transform="scale(.8)">${K.wire('M-190 0 H190', C.plus, 20)}${K.tran(0, 0)}<g transform="translate(0 -60)">${K.tranTop(0, 0)}</g></g>`],
        ['Mikrokontroler memutuskan', 'sesuai program kita', K.chip(0, 0, 190, '', 9)]];
      c.svg = K.stage(el, R.map(([a, b, g], i) => { const x = 120 + i * 428; return `<g transform="translate(${x} 260)"><rect width="396" height="560" rx="26" fill="#F7F8FA" stroke="#E5E7EB" stroke-width="2"/><g transform="translate(198 200)">${g}</g>${a.split(' ').length > 1 && a.length > 14 ? K.lbl(198, 420, a.split(' ')[0], { s: 40, w: 800 }) + K.lbl(198, 468, a.split(' ').slice(1).join(' '), { s: 40, w: 800 }) : K.lbl(198, 444, a, { s: 40, w: 800 })}${K.lbl(198, 520, b, { s: 30, w: 500, c: C.soft })}</g>`; }).join('') + [0, 1, 2].map((i) => `<g transform="translate(${532 + i * 428} 540)"><circle r="34" fill="${C.maroon}" stroke="#fff" stroke-width="6"/><path d="M-7 -12 L7 0 L-7 12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('') + K.lbl(960, 925, 'Pilih satu alat di rumah: apa masukannya, keputusannya, dan hasilnya?', { s: 46, w: 750, c: C.maroon }), 'Dari arus listrik sampai keputusan');
    },
  });
})();
