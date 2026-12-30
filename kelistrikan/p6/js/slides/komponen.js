/* Slides 10–15 · komponen */
(function () {
  const K = Kit, C = K.COL, PCB = '#1f7a4d';
  const sensor = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 70 V128 M-12 70 V128 M12 70 V128 M36 70 V128" stroke="#aab2bc" stroke-width="8"/><rect x="-170" y="-80" width="340" height="158" rx="12" fill="#1c5fa8" stroke="#123f73" stroke-width="3"/>
    ${[-92, 92].map((q) => `<circle cx="${q}" r="66" fill="url(#k-metal)" stroke="#6b737d" stroke-width="2"/><circle cx="${q}" r="50" fill="#2b3037"/><circle cx="${q}" r="50" fill="none" stroke="#8b939d" stroke-width="5"/><path d="M${q - 36} -14 H${q + 36} M${q - 40} 0 H${q + 40} M${q - 36} 14 H${q + 36} M${q - 14} -38 V38 M${q} -40 V40 M${q + 14} -38 V38" stroke="#69717c" stroke-width="2.5"/>`).join('')}<rect x="-16" y="-52" width="32" height="18" rx="7" fill="url(#k-metal)"/></g>`;

  /* ================= 10 ================= */
  Deck.register('komponen', {
    enter(el, c) {
      if (c.svg) return;
      const A = [['Resistor', 'Menahan arus', K.resistor(0, 0, 1.05)], ['Kapasitor', 'Menyimpan muatan sementara', K.cap(0, 34, 0.7)], ['Dioda', 'Mengatur arah arus listrik', K.diode(-62, 0, 0.95) + K.led(140, 34, 0.74)],
        ['Transistor', 'Saklar yang digerakkan listrik', K.to92(0, 4, 0.84)], ['Sensor', 'Merasakan keadaan sekitar', sensor(0, -14, 0.82)], ['Integrated Circuit (IC)', 'Otak, berisi banyak transistor', K.chip(0, 0, 172, '', 9)]];
      c.svg = K.stage(el, A.map(([n, d, a], i) => { const x = 120 + (i % 3) * 567, y = 190 + (i / 3 | 0) * 408; return `<g class="kc" transform="translate(${x} ${y})"><rect class="b" width="546" height="386" rx="26"/><g transform="translate(273 142)">${a}</g><text class="kc-n" x="273" y="302" text-anchor="middle">${n}</text><text class="kc-t" x="273" y="348" text-anchor="middle">${d}</text></g>`; }).join(''), 'Komponen utama dalam elektronika');
    },
  });

  // half circuit (left), half photo of the real part (right); one line under the title says what the part does
  const halves = (files, fungsi) => { const F = [].concat(files), h = (760 - 20 * (F.length - 1)) / F.length; // several photos are stacked
    return `${K.lbl(120, 176, fungsi, { s: 38, w: 500, c: C.soft, a: 'start' })}<rect class="plate-r" x="120" y="230" width="826" height="760" rx="26"/>${F.map((f, i) => { const r = `x="974" y="${230 + i * (h + 20)}" width="826" height="${h}"`; return `<clipPath id="ph-${f}"><rect ${r} rx="26"/></clipPath><image href="img/foto-${f}.jpg?v=${window.V || 1}" ${r} preserveAspectRatio="xMidYMid slice" clip-path="url(#ph-${f})"/><rect ${r} rx="26" fill="none" stroke="#d5dae1" stroke-width="2"/>`; }).join('')}`; };

  /* ================= resistor ================= */
  Deck.register('resistor', {
    enter(el, c) {
      if (c.svg) return;
      const T = 490, B = 920;
      c.svg = K.stage(el, `${halves('resistor', 'Berfungsi untuk menahan arus')}
        ${K.wire(`M230 610 V${T} H330`, C.plus, 18)}${K.wire(`M620 ${T} H742 V470`, C.plus, 18)}${K.wire(`M778 460 V${T} H850 V${B} H230 V830`, C.minus, 18)}
        <g class="fl"></g>${K.battery(230, 720, 0.95)}${K.resistor(475, T, 1.1)}${K.led(760, 416, 1.05)}`, 'Resistor');
      const s = c.svg;
      c.R = 0.35; const sl = Viz.slider({ label: 'Hambatan', min: 0, max: 1, step: 0.01, value: 0.35, format: (v) => ({ 0: 'kecil', 1: 'sedang', 2: 'besar' })[v < 0.34 ? 0 : v < 0.67 ? 1 : 2], onInput: (v) => { c.R = v; } });
      sl.el.classList.add('ctl'); sl.el.style.cssText = 'left:572px; top:670px; transform:translateX(-50%); gap:16px'; sl.input.style.width = '170px'; sl.el.querySelector('.vs-val').style.minWidth = '96px'; el.querySelector('.mount').appendChild(sl.el);
      c.f = new K.Flow(s, `M230 610 V${T} H742 V440 H778 V${T} H850 V${B} H230 V830`, { parent: s.querySelector('.fl'), gap: 58 }); c.L = s.querySelector('.k-led');
    },
    frame(t, dt, el, c) { const i = Math.pow(1 - c.R, 1.6) * 0.94 + 0.06; c.f.move(dt, 30 + 330 * i, 1); K.setLed(c.L, i); },
  });

  /* ================= kapasitor ================= */
  Deck.register('kapasitor', {
    enter(el, c) {
      c.on = 1; c.q = 1; if (c.svg) return;
      const T = 490, B = 930, J = 498, X = 582, Y = 790;
      c.svg = K.stage(el, `${halves('kapasitor', 'Berfungsi untuk menyimpan muatan sementara')}
        ${K.wire(`M230 610 V${T} H326`, C.plus, 18)}${K.wire(`M436 ${T} H560`, C.plus, 18)}${K.wire(`M700 ${T} H742 V470`, C.plus, 18)}${K.wire(`M778 460 V${T} H850 V${B} H230 V830`, C.minus, 18)}
        ${K.wire(`M${J} ${T} V888 H${X - 26} V862`, C.plus, 18)}${K.wire(`M${X + 26} 846 V${B}`, C.minus, 18)}<circle cx="${J}" cy="${T}" r="14" fill="#9e1a2b"/><circle cx="${X + 26}" cy="${B}" r="14" fill="#333a44"/>
        <g class="fl"></g>${K.battery(230, 720, 0.95)}
        ${K.cap(X, Y, 1)}<clipPath id="cpc"><path d="M${X - 62} ${Y - 196} h124 V${Y - 8} A62 14 0 0 1 ${X - 62} ${Y - 8} Z"/></clipPath><rect class="q" clip-path="url(#cpc)" x="${X - 62}" width="124" fill="${C.cur}" opacity=".78"/>
        ${K.resistor(630, T, 0.55)}${K.led(760, 416, 1.05)}
        <g class="s2" data-click transform="translate(381 ${T})"><circle class="tap" r="78" fill="none" stroke="#1F6FD1" stroke-width="5"/><rect x="-80" y="-90" width="160" height="170" fill="transparent"/><path class="sl" d="M-55 0 H55" stroke="#9aa2ac" stroke-width="15" stroke-linecap="round"/><circle cx="-55" r="13" fill="#343a43"/><circle cx="55" r="13" fill="#343a43"/></g>`, 'Kapasitor');
      const s = c.svg, p = s.querySelector('.fl'), F = (d) => new K.Flow(s, d, { parent: p, gap: 58 }); c.y1 = Y + 6; c.H = 202;
      c.fs = F(`M230 610 V${T} H${J}`); c.fc = F(`M${J} ${T} V888 H${X - 26} V862`); c.fl = F(`M${J} ${T} H742 V440 H778 V${T} H850 V${B} H${X + 26}`); c.fr = F(`M${X + 26} ${B} H230 V830`);
      K.click(s.querySelector('.s2'), () => { c.on ^= 1; }); c.L = s.querySelector('.k-led'); c.qr = s.querySelector('.q'); c.sl = s.querySelector('.sl'); c.sl.style.cssText = 'transform-origin:-55px 0; transition:transform .15s';
    },
    // switch closed: the battery fills the capacitor; open: the capacitor alone keeps the LED on for a while
    frame(t, dt, el, c) {
      const q0 = c.q; c.q = c.on ? K.toward(c.q, 1, dt, 2.2) : c.q * Math.exp(-dt * 0.55); const v = Math.max(0, (c.q - 0.06) / 0.94), chg = (c.q - q0) / Math.max(dt, 1e-3);
      c.sl.style.transform = c.on ? '' : 'rotate(-32deg)'; c.fs.move(dt, c.on ? 150 + chg * 120 : 0, c.on ? 1 : 0); c.fr.move(dt, c.on ? 150 + chg * 120 : 0, c.on ? 1 : 0);
      c.fc.move(dt, c.on ? chg * 220 : -190 * v, c.on ? (chg > 0.06 ? 1 : 0) : v > 0.04 ? 1 : 0); c.fl.move(dt, 200 * v, v > 0.04 ? 1 : 0); K.setLed(c.L, v);
      const h = c.H * c.q; c.qr.setAttribute('y', c.y1 - h); c.qr.setAttribute('height', h);
    },
  });

  /* ================= 12 · dioda ================= */
  Deck.register('dioda', {
    enter(el, c) {
      if (c.svg) return;
      const T = 490, B = 920, wires = (a, b) => `${K.wire(`M230 610 V${T} H330`, a, 18)}${K.wire(`M640 ${T} H742 V470`, a, 18)}${K.wire(`M778 460 V${T} H850 V${B} H230 V830`, b, 18)}`;
      c.svg = K.stage(el, `${halves(['dioda', 'led'], 'Berfungsi mengatur arah arus listrik')}${K.lbl(1427, 672, 'Light Emitting Diode', { s: 38, w: 750 })}<path d="M1427 692 V740 M1409 722 L1427 741 L1445 722" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g class="wa">${wires(C.plus, C.minus)}</g><g class="wb" opacity="0">${wires(C.minus, C.plus)}</g>
        <g transform="translate(485 ${T}) scale(.62)"><path d="M-260 0 H260" stroke="#8f97a1" stroke-width="18"/><path d="M-260 -3 H260" stroke="#e3e7eb" stroke-width="5"/>
          <g filter="url(#k-sh)"><rect x="-180" y="-88" width="360" height="176" rx="22" fill="url(#k-dark)"/><rect x="92" y="-88" width="38" height="176" fill="#dfe3e8"/><rect x="-170" y="-32" width="262" height="64" fill="#0d1014"/><rect class="dc" x="-170" y="-32" width="262" height="64" fill="${C.cur}" opacity="0"/></g></g>
        <g class="fl"></g>${K.resistor(540, B, 0.6)}<g transform="translate(485 ${T}) scale(.62)"><g transform="translate(56 0)"><rect class="gate" x="-11" y="-58" width="22" height="116" rx="7" fill="url(#k-metal)" stroke="#5c646e" stroke-width="2"/></g></g>
        <path class="arw" d="M385 ${T + 110} H575 M552 ${T + 90} L577 ${T + 110} L552 ${T + 130}" fill="none" stroke="${C.cur}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        ${K.led(760, 416, 1.05)}<g class="bat" data-click transform="translate(230 720) scale(.93)"><rect x="-100" y="-160" width="200" height="320" fill="transparent"/><g class="bat-r">${K.battery(0, 0, 1.02, '')}<text x="-19" y="-20" text-anchor="middle" fill="#fff" style="font:800 64px Inter">+</text><text x="0" y="98" text-anchor="middle" fill="#fff" style="font:800 64px Inter">−</text></g></g>`, 'Dioda');
      const s = c.svg; const btn = document.createElement('div'); btn.className = 'ctl'; btn.style.cssText = 'left:572px; top:690px; transform:translateX(-50%)'; c.seg = K.seg([[1, 'Arah benar'], [0, 'Dibalik']], (v) => { c.on = v; c.set(); }); btn.appendChild(c.seg); el.querySelector('.mount').appendChild(btn);
      c.f = new K.Flow(s, `M230 610 V${T} H742 V440 H778 V${T} H850 V${B} H230 V830`, { parent: s.querySelector('.fl'), gap: 58 }); c.on = 1; c.v = 0;
      c.set = () => { c.seg.set(c.on); s.querySelector('.bat-r').style.transform = c.on ? '' : 'rotate(180deg)'; s.querySelector('.wa').setAttribute('opacity', c.on ? 1 : 0); s.querySelector('.wb').setAttribute('opacity', c.on ? 0 : 1); s.querySelector('.arw').setAttribute('stroke', c.on ? C.cur : '#c5cbd3'); };
      c.set(); K.click(s.querySelector('.bat'), () => { c.on ^= 1; c.set(); }); c.L = s.querySelector('.k-led'); c.g = s.querySelector('.gate'); c.dc = s.querySelector('.dc');
    },
    frame(t, dt, el, c) { c.v = K.toward(c.v, c.on, dt, 12); c.f.move(dt, 230 * c.v, c.v > 0.5 ? 1 : 0); K.setLed(c.L, c.v); c.g.setAttribute('transform', `translate(0 ${-52 * c.v}) scale(1 ${1 - 0.55 * c.v})`); c.dc.setAttribute('opacity', 0.24 * c.v); },
  });

  /* ================= 13 · penyearah ================= */
  Deck.register('penyearah', {
    enter(el, c) {
      if (c.svg) return;
      const P = { T: [960, 390], R: [1160, 590], B: [960, 790], L: [760, 590] }, mid = (a, b) => [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2];
      const D = [['T', 'R', 45, 'a'], ['L', 'B', 45, 'a'], ['B', 'R', -45, 'b'], ['L', 'T', -45, 'b']];
      const ln = (a, b) => `M${P[a]} L${P[b]}`;
      c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="470" height="800" rx="26"/><rect class="plate-r" x="1330" y="190" width="470" height="800" rx="26"/>
        <g class="br">${K.wire(`M590 300 H960 V390`, '#4B5563', 16)}${K.wire(`M590 880 H960 V790`, '#4B5563', 16)}
        <path d="M690 900 V860" stroke="#fff" stroke-width="30"/>${K.wire('M760 590 H690 V950 H1330', C.minus, 16)}${K.wire('M1160 590 H1330', C.plus, 16)}
        ${D.map(([a, b]) => K.wire(ln(a, b), '#8f97a1', 12)).join('')}<g class="fl"></g>
        ${D.map(([a, b, r, k]) => `<g class="dd ${k}">${K.diode(...mid(a, b), 0.78, r)}</g>`).join('')}${Object.values(P).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#343a43"/>`).join('')}
        <g class="cc">${K.wire('M1205 590 V922 H1255 V900', C.plus, 14)}${K.wire('M1293 888 V950', C.minus, 14)}<circle cx="1205" cy="590" r="12" fill="#9e1a2b"/><circle cx="1293" cy="950" r="12" fill="#333a44"/><g>${K.cap(1274, 846, 0.72)}</g></g></g>
        <g class="di">${K.wire('M590 300 H1330', C.plus, 16)}${K.wire('M590 880 H1330', C.minus, 16)}<g class="fd"></g></g>
        ${K.lbl(355, 256, 'Masuk: AC', { s: 40, w: 750 })}${K.lbl(1565, 256, 'Keluar', { s: 40, w: 750, x: 'class="ot"' })}`, 'Dioda dapat mengubah AC menjadi DC');
      const m = el.querySelector('.mount'), s = c.svg;
      m.insertAdjacentHTML('beforeend', '<canvas class="g1" style="position:absolute;left:140px;top:290px;width:430px;height:670px;z-index:2"></canvas><canvas class="g2" style="position:absolute;left:1350px;top:290px;width:430px;height:670px;z-index:2"></canvas>');
      const d = document.createElement('div'); d.className = 'ctl'; d.style.cssText = 'right:120px; top:66px'; c.seg = K.seg([[0, 'Langsung'], [1, '4 dioda'], [2, '+ Kapasitor']], (v) => { c.m = v; c.set(); }); d.appendChild(c.seg); m.appendChild(d);
      const f = s.querySelector('.fl'), o = { parent: f, gap: 58 };
      c.A = [new K.Flow(s, `M590 300 H960 V390 L1160 590 H1330`, o), new K.Flow(s, `M1330 950 H690 V590 H760 L960 790 V880 H590`, o)]; c.B = [new K.Flow(s, `M590 880 H960 V790 L1160 590 H1330`, o), new K.Flow(s, `M1330 950 H690 V590 H760 L960 390 V300 H590`, o)];
      const o2 = { parent: s.querySelector('.fd'), gap: 58 }; c.Dr = [new K.Flow(s, 'M590 300 H1330', o2), new K.Flow(s, 'M1330 880 H590', o2)];
      c.m = 1; c.h = []; c.t = 0; c.vc = 0; c.g = [m.querySelector('.g1'), m.querySelector('.g2')];
      c.set = () => { c.h = []; c.vc = 0; c.seg.set(c.m); s.querySelector('.br').setAttribute('opacity', c.m ? 1 : 0); s.querySelector('.di').setAttribute('opacity', c.m ? 0 : 1); s.querySelector('.cc').setAttribute('opacity', c.m === 2 ? 1 : 0); s.querySelector('.ot').textContent = ['Keluar: tetap AC', 'Keluar: searah', 'Keluar: DC rata'][c.m]; }; c.set();
    },
    frame(t, dt, el, c) {
      c.t += dt; const v = Math.sin(c.t * 2.4), a = Math.abs(v); c.vc = Math.max(a, c.vc - dt * 0.16); const out = [v, a, c.vc][c.m];
      c.h.push([c.t, v, out]); while (c.h[0][0] < c.t - 5) c.h.shift();
      c.g.forEach((cv, k) => { const { g, w, h } = Deck.util.canvas(cv); g.clearRect(0, 0, w, h); const cy = h / 2, A = 220; g.lineWidth = 2; g.strokeStyle = '#E5E7EB'; [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(0, cy - q * A); g.lineTo(w, cy - q * A); g.stroke(); }); g.strokeStyle = '#9CA3AF'; g.beginPath(); g.moveTo(0, cy); g.lineTo(w, cy); g.stroke();
        g.fillStyle = '#6B7280'; g.font = '700 34px Inter'; g.fillText('+', 4, cy - A - 14); g.fillText('−', 4, cy + A + 40); g.fillText('0', 4, cy - 12);
        const X = (q) => w - 22 - (c.t - q) / 5 * (w - 22), col = k ? C.cur : '#1F6FD1'; g.beginPath(); c.h.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), cy - q[1 + k] * A)); g.strokeStyle = col; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(); const y = cy - c.h[c.h.length - 1][1 + k] * A; g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(w - 22, y, 13, 0, 7); g.fill(); g.stroke(); });
      const on = a > 0.12 ? 1 : 0; c.A.forEach((f) => f.move(dt, 260 * a, c.m && v > 0 ? on : 0)); c.B.forEach((f) => f.move(dt, 260 * a, c.m && v < 0 ? on : 0)); c.Dr.forEach((f) => f.move(dt, 260 * v, on));
      el.querySelectorAll('.dd.a').forEach((n) => n.setAttribute('opacity', v > 0 ? 1 : 0.32)); el.querySelectorAll('.dd.b').forEach((n) => n.setAttribute('opacity', v < 0 ? 1 : 0.32));
    },
  });

  /* ================= 14 · transistor ================= */
  Deck.register('transistor', {
    enter(el, c) {
      if (c.svg) return;
      const Y = 460, X = 860, k = 1.6;
      c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="1680" height="800" rx="26"/>
        ${K.wire(`M260 ${Y} H700`, C.plus, 24)}${K.wire(`M1020 ${Y} H1404`, C.plus, 24)}${K.wire(`M${X} 610 V780`, C.sig, 14)}
        <g transform="translate(${X} ${Y}) scale(${k})">${K.tran(0, 0)}</g><g class="fl"></g><g class="fs"></g><g transform="translate(${X} ${Y}) scale(${k})">${K.tranTop(0, 0)}</g>
        <g transform="translate(240 ${Y})" filter="url(#k-sh)"><rect x="-62" y="-62" width="124" height="124" rx="22" fill="url(#k-dark)"/><text y="24" text-anchor="middle" fill="#fff" style="font:750 72px Inter">+</text></g>
        ${K.wire('M1440 500 V700 H1560', C.minus, 24)}${K.bulb(1440, 332, 1.2)}
        <g transform="translate(1600 700)"><path d="M-40 0 H0 V28 M-40 28 H40 M-26 44 H26 M-12 60 H12" stroke="#4B5563" stroke-width="9" fill="none" stroke-linecap="round"/></g>
        ${K.button(X, 840, C.sig, 1.05)}
        `, 'Transistor');
      const s = c.svg; c.f = new K.Flow(s, `M300 ${Y} H1412`, { parent: s.querySelector('.fl'), gap: 58, r: 12 }); c.s = new K.Flow(s, `M${X} 770 V520`, { parent: s.querySelector('.fs'), gap: 52, r: 7, kind: 'k-dots' });
      c.t = s.querySelector('.k-tran'); c.bl = s.querySelector('.k-blade'); c.b = s.querySelector('.k-bulb'); c.k = s.querySelector('.k-btn'); c.v = 0; c.on = 0; K.click(c.k, () => { c.on ^= 1; K.setBtn(c.k, c.on); });
    },
    leave(el, c) { c.on = 0; K.setBtn(c.k, 0); },
    frame(t, dt, el, c) { c.v = K.toward(c.v, c.on, dt, 11); K.setTran(c.t, c.bl, c.v); c.f.move(dt, 330 * c.v, c.v > 0.4 ? 1 : 0); c.s.move(dt, 150, c.on ? 1 : 0); K.setBulb(c.b, c.v); },
  });

  /* ================= transistor: a switch moved by electricity ================= */
  Deck.register('saklar', {
    steps: 1,
    enter(el, c) {
      if (c.svg) return;
      const Y = 560, x = 120, m = x + 380, L = x + 672;
      c.svg = K.stage(el, `${halves('transistor', 'Berfungsi sebagai saklar yang digerakkan listrik')}${K.wire(`M${x + 110} ${Y} H${x + 270}`, C.plus, 20)}${K.wire(`M${x + 490} ${Y} H${x + 636}`, C.plus, 20)}${K.wire(`M${L} ${Y + 30} V${Y + 150}`, C.minus, 18)}<path transform="translate(${L} ${Y + 150})" d="M0 0 V26 M-38 26 H38 M-24 42 H24 M-10 58 H10" stroke="#4B5563" stroke-width="9" fill="none" stroke-linecap="round"/>
        ${K.bulb(L, Y - 118, 1)}<g transform="translate(${x + 110} ${Y})" filter="url(#k-sh)"><rect x="-50" y="-50" width="100" height="100" rx="18" fill="url(#k-dark)"/><text y="20" text-anchor="middle" fill="#fff" style="font:750 60px Inter">+</text></g>
        ${K.wire(`M${m} ${Y + 100} V770`, C.sig, 14)}<g class="v0">${K.tran(m, Y)}<g class="fb"></g><g class="fs"></g>${K.tranTop(m, Y)}</g><g class="v1">${K.sym(m, Y)}${K.legs(m, Y)}<g class="fb"></g><g class="fs"></g></g>${K.button(m, 810, C.sig, 0.95)}`, 'Transistor');
      const s = c.svg, q = (z) => s.querySelector(z); c.views = ['', `H${m - 66} L${m - 20} ${Y + 50} H${m + 20} L${m + 66} ${Y} `].map((thru, i) => ({ g: q('.v' + i), f: new K.Flow(s, `M${x + 160} ${Y} ${thru}H${x + 640}`, { parent: q(`.v${i} .fb`), gap: 54, r: 10 }), s: new K.Flow(s, `M${m} 745 V${Y + (i ? 58 : 40)}`, { parent: q(`.v${i} .fs`), gap: 46, r: 7, kind: 'k-dots' }) })); c.y = q('.k-sym'); K.views(el, c, 'left:150px; top:260px');
      c.b = q('.k-bulb'); c.t = [q('.k-tran'), q('.k-blade')]; c.k = q('.k-btn'); c.on = 0; c.v = 0; K.click(c.k, () => { c.on ^= 1; });
    },
    step(n, el, c) { c.on = n > 0 ? 1 : 0; },
    frame(t, dt, el, c) { c.v = K.toward(c.v, c.on, dt, 12); K.setBtn(c.k, c.on); K.setTran(...c.t, c.v); K.setSym(c.y, c.v); const w = c.views[c.m]; w.s.move(dt, 150, c.on); w.f.move(dt, 260 * c.v, c.v > 0.6 ? 1 : 0); K.setBulb(c.b, c.v); },
  });

  /* ================= 15 · kuis ================= */
  Deck.register('kuis', {
    steps: 5,
    enter(el, c) {
      if (c.svg) return;
      const Q = [[450, 360, 'Resistor', 'menahan arus', K.resistor(450, 440, 0.95), 0, -10], [450, 760, 'Kapasitor', 'menyimpan muatan', K.cap(450, 820, 0.8), 0, 0], [960, 380, 'Integrated Circuit (IC)', 'otak', K.chip(960, 590, 300, 'U1', 11)], [1470, 360, 'LED', 'dioda yang menyala', K.led(1470, 440, 1.05)], [1470, 760, 'Transistor', 'saklar', K.to92(1470, 760, 0.88)]];
      const pos = [[450, 330], [300, 730], [960, 330], [1610, 370], [1630, 700]], lab = [[450, 545], [450, 938], [960, 870], [1470, 590], [1470, 938]];
      const tr = 'M600 440 H700 V520 H790 M700 560 H790 M450 700 V640 H640 V600 H790 M1130 520 H1220 V440 H1330 M1130 560 H1450 V518 M1130 620 H1240 V700 H1420 M1130 660 H1200 V820 H1430 M860 760 V850 H620 V900 H476 M960 760 V900 H1160 M1040 760 V840 H1300 V930 H1470';
      c.svg = K.stage(el, `<g transform="translate(0 -60)"><g filter="url(#k-sh)"><rect x="180" y="200" width="1560" height="800" rx="34" fill="url(#k-pcb)"/></g><rect x="194" y="214" width="1532" height="772" rx="26" fill="none" stroke="#6fe0a8" stroke-opacity=".35" stroke-width="3"/>
        ${[[232, 250], [1688, 250], [232, 950], [1688, 950]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#d9b45a"/><circle cx="${x}" cy="${y}" r="13" fill="#fff"/>`).join('')}
        <path d="${tr}" fill="none" stroke="#38a06c" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>${tr.match(/M[\d ]+/g).map((q) => { const [x, y] = q.slice(1).trim().split(' '); return `<circle cx="${x}" cy="${y}" r="13" fill="#d9b45a"/><circle cx="${x}" cy="${y}" r="5" fill="#0d3b25"/>`; }).join('')}
        ${Q.map((q, i) => `<g class="kz" data-click><g>${q[4]}</g><g class="num" transform="translate(${pos[i]})"><circle r="38" fill="${C.ink}" stroke="#fff" stroke-width="5"/><text y="14" text-anchor="middle" fill="#fff" style="font:800 40px Inter">${i + 1}</text></g>
          <g class="ans"><rect x="${lab[i][0] - (i === 2 ? 230 : 200)}" y="${lab[i][1] - 58}" width="${i === 2 ? 460 : 400}" height="104" rx="20" fill="#fff" filter="url(#k-sh-s)"/>${K.lbl(lab[i][0], lab[i][1] - 14, q[2], { s: 38, w: 800, c: C.maroon })}${K.lbl(lab[i][0], lab[i][1] + 26, q[3], { s: 28, w: 500, c: C.soft })}</g></g>`).join('')}</g>`);
      c.k = [...c.svg.querySelectorAll('.kz')]; c.k.forEach((g) => K.click(g, () => g.classList.toggle('open')));
    },
    step(n, el, c) { c.k.forEach((g, i) => g.classList.toggle('open', i < n)); },
  });
  Kit.sensor = sensor;
})();
