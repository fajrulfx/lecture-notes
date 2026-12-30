/* Transistor mengolah informasi: AND, OR */
(function () {
  const K = Kit, C = K.COL;

  /* ---------- truth table ---------- */
  const table = (x, y, heads, fn) => { const w = [110, 110, 120], X = [0, 110, 220]; return `<g class="tt" transform="translate(${x} ${y})"><rect width="340" height="400" rx="22" fill="#fff" stroke="#E5E7EB" stroke-width="2"/>${heads.map((h, i) => K.lbl(X[i] + w[i] / 2, 54, h, { s: 27, w: 700, c: C.soft })).join('')}<path d="M16 78 H324 M220 20 V384" stroke="#E5E7EB" stroke-width="2"/>${[0, 1, 2, 3].map((r) => { const a = r >> 1, b = r & 1, o = fn(a, b); return `<g class="row" data-r="${r}" transform="translate(0 ${84 + r * 76})"><rect x="10" y="2" width="320" height="70" rx="14" fill="${C.sig}" opacity="0"/>${[a, b, o].map((q, i) => `<text x="${X[i] + w[i] / 2}" y="51" text-anchor="middle" fill="${q ? (i === 2 ? C.ok : C.sig) : '#9aa2ac'}" style="font:800 42px 'JetBrains Mono',Menlo,monospace">${q}</text>`).join('')}</g>`; }).join('')}</g>`; };
  const setTable = (svg, r) => svg.querySelectorAll('.tt .row').forEach((g) => { const on = +g.dataset.r === r; g.firstChild.setAttribute('opacity', on ? 0.14 : 0); });
  const plus = (x, y) => `<g transform="translate(${x} ${y})" filter="url(#k-sh)"><rect x="-50" y="-50" width="100" height="100" rx="18" fill="url(#k-dark)"/><text y="20" text-anchor="middle" fill="#fff" style="font:750 60px Inter">+</text></g>`;
  const gnd = (x, y) => `<path transform="translate(${x} ${y})" d="M0 0 V26 M-38 26 H38 M-24 42 H24 M-10 58 H10" stroke="#4B5563" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  K.plus = plus; K.gnd = gnd;
  const legs = (x, y) => K.lbl(x - 104, y - 34, 'C', { s: 32, w: 700, c: C.soft }) + K.lbl(x + 104, y - 34, 'E', { s: 32, w: 700, c: C.soft }) + K.lbl(x + 34, y + 142, 'B', { s: 32, w: 700, c: C.soft });
  /* Gambar / Simbol: shows c.views[0] (box drawing) or c.views[1] (circuit symbol) */
  const views = (el, c, pos = 'right:500px; top:92px') => { const d = document.createElement('div'); d.className = 'ctl'; d.style.cssText = pos; c.show = (v) => { c.m = v; c.seg.set(v); c.views.forEach((w, i) => { w.g.style.display = i === v ? '' : 'none'; }); }; c.seg = K.seg([[0, 'Gambar'], [1, 'Simbol']], c.show); d.appendChild(c.seg); el.querySelector('.mount').appendChild(d); c.show(0); };
  K.legs = legs; K.views = views; // also used by the transistor slide (komponen.js)

  /* ================= AND ================= */
  Deck.register('dan', {
    enter(el, c) {
      if (c.svg) return;
      const Y = 460, A = 480, B = 850;
      c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="1300" height="800" rx="26"/>
        ${K.wire(`M200 ${Y} H365`, C.plus, 20)}${K.wire(`M595 ${Y} H735`, C.plus, 20)}${K.wire(`M965 ${Y} H1204`, C.plus, 20)}${K.wire(`M${A} 565 V720`, C.sig, 13)}${K.wire(`M${B} 565 V720`, C.sig, 13)}
        <g class="v0">${K.tran(A, Y, '', 'ta')}${K.tran(B, Y, '', 'tb')}<g class="fl"></g><g class="fs"></g>${K.tranTop(A, Y, 'ba')}${K.tranTop(B, Y, 'bb')}</g>
        <g class="v1">${K.sym(A, Y, 'sa')}${K.sym(B, Y, 'sb')}${legs(A, Y)}${legs(B, Y)}<g class="fl"></g><g class="fs"></g></g>${plus(210, Y)}
        ${K.wire(`M1240 ${Y + 30} V730`, C.minus, 16)}${gnd(1240, 730)}${K.bulb(1240, Y - 118, 1)}
        ${K.button(A, 780, C.sig, 0.85, 'k1')}${K.button(B, 780, C.sig, 0.85, 'k2')}${K.lbl(A, 920, 'A', { s: 48, w: 800 })}${K.lbl(B, 920, 'B', { s: 48, w: 800 })}
        ${table(1460, 390, ['A', 'B', 'Lampu'], (a, b) => a & b)}`, 'Dua transistor seri = <span style="color:#1F6FD1">AND</span>');
      const s = c.svg, q = (z) => s.querySelector(z), I = (x) => `H${x - 66} L${x - 20} ${Y + 50}`, O = (x) => `M${x - 20} ${Y + 50} H${x + 20} L${x + 66} ${Y}`; // I, O: into and out of a symbol
      c.views = [[`M250 ${Y} H${A - 24}`, `M${A} ${Y} H${B - 24}`, `M${B} ${Y} H1212`, 490], [`M250 ${Y} ${I(A)}`, `${O(A)} ${I(B)}`, `${O(B)} H1212`, Y + 58]].map((p, i) => ({ g: q('.v' + i), f: p.slice(0, 3).map((d) => new K.Flow(s, d, { parent: q(`.v${i} .fl`), gap: 52, r: 10 })), s: [A, B].map((x) => new K.Flow(s, `M${x} 710 V${p[3]}`, { parent: q(`.v${i} .fs`), gap: 44, r: 6.5, kind: 'k-dots' })) }));
      c.y = [q('.sa'), q('.sb')]; views(el, c);
      c.t = [[q('.ta'), q('.ba')], [q('.tb'), q('.bb')]]; c.k = [q('.k1'), q('.k2')]; c.on = [0, 0]; c.v = [0, 0]; c.o = 0; c.L = q('.k-bulb');
      c.k.forEach((b, i) => K.click(b, () => { c.on[i] ^= 1; K.setBtn(b, c.on[i]); }));
    },
    leave(el, c) { c.on = [0, 0]; c.k.forEach((b) => K.setBtn(b, 0)); },
    frame(t, dt, el, c) {
      c.on.forEach((o, i) => { c.v[i] = K.toward(c.v[i], o, dt, 12); K.setTran(...c.t[i], c.v[i]); K.setSym(c.y[i], c.v[i]); c.views[c.m].s[i].move(dt, 140, o); });
      const all = c.on[0] && c.on[1]; c.views[c.m].f.forEach((f, i) => f.move(dt, all ? 260 : 0, all ? 1 : i === 0 || (i === 1 && c.on[0]) ? 0.55 : 0)); c.o = K.toward(c.o, all ? 1 : 0, dt, 6); K.setBulb(c.L, c.o); setTable(c.svg, c.on[0] * 2 + c.on[1]);
    },
  });

  /* ================= OR ================= */
  Deck.register('atau', {
    enter(el, c) {
      if (c.svg) return;
      const X = 660, YA = 340, YB = 720, M = 530;
      c.svg = K.stage(el, `<rect class="plate-r" x="120" y="190" width="1300" height="800" rx="26"/>
        ${K.wire(`M200 ${M} H290 V${YA} H545`, C.plus, 20)}${K.wire(`M290 ${M} V${YB} H545`, C.plus, 20)}${K.wire(`M775 ${YA} H930 V${M} H1090`, C.plus, 20)}${K.wire(`M775 ${YB} H930 V${M}`, C.plus, 20)}
        <circle cx="290" cy="${M}" r="15" fill="#9e1a2b"/><circle cx="930" cy="${M}" r="15" fill="#9e1a2b"/>${K.wire(`M450 ${M} H${X} V445`, C.sig, 13)}${K.wire(`M450 900 H${X} V825`, C.sig, 13)}
        <g class="v0">${K.tran(X, YA, '', 'ta')}${K.tran(X, YB, '', 'tb')}<g class="fl"></g><g class="fs"></g>${K.tranTop(X, YA, 'ba')}${K.tranTop(X, YB, 'bb')}</g>
        <g class="v1">${K.sym(X, YA, 'sa')}${K.sym(X, YB, 'sb')}${legs(X, YA)}${legs(X, YB)}<g class="fl"></g><g class="fs"></g></g>${plus(210, M)}
        ${K.button(440, M, C.sig, 0.78, 'k1')}${K.button(440, 900, C.sig, 0.78, 'k2')}${K.lbl(342, 552, 'A', { s: 44, w: 800 })}${K.lbl(342, 916, 'B', { s: 44, w: 800 })}
        ${K.wire(`M1200 640 V740`, C.minus, 16)}${gnd(1200, 740)}
        <g class="bel" transform="translate(1200 ${M})"><g class="wv" fill="none" stroke="#F2A900" stroke-width="9" stroke-linecap="round" opacity="0"><path d="M-136 -66 A150 150 0 0 0 -136 66"/><path d="M136 -66 A150 150 0 0 1 136 66"/><path d="M-168 -86 A190 190 0 0 0 -168 86" opacity=".5"/><path d="M168 -86 A190 190 0 0 1 168 86" opacity=".5"/></g><rect x="-108" y="-112" width="216" height="224" rx="34" fill="url(#k-body)" stroke="#aeb6c0" stroke-width="3" filter="url(#k-sh)"/><g class="lon"><path d="M-62 40 C-46 20 -50 -10 -44 -30 C-36 -58 -18 -66 0 -66 C18 -66 36 -58 44 -30 C50 -10 46 20 62 40 Z" fill="#F2A900" stroke="#b87a00" stroke-width="4" stroke-linejoin="round"/><circle cy="52" r="13" fill="#b87a00"/><circle cy="-70" r="8" fill="#b87a00"/></g></g>
        ${table(1460, 390, ['A', 'B', 'Bel'], (a, b) => a | b)}`, 'Dua transistor paralel = <span style="color:#1F6FD1">OR</span>');
      const s = c.svg, q = (z) => s.querySelector(z), thru = (y) => `H${X - 66} L${X - 20} ${y + 50} H${X + 20} L${X + 66} ${y} `; // the current's way through a symbol
      c.views = [0, 1].map((i) => ({ g: q('.v' + i),
        f: [YA, YB].map((y, j) => new K.Flow(s, `M250 ${M} H290 V${y} ${i ? thru(y) : ''}H930 V${M} H1090`, { parent: q(`.v${i} .fl`), gap: 52, r: 10, phase: 26 * j })),
        s: [[M, YA], [900, YB]].map(([b, y]) => new K.Flow(s, `M510 ${b} H${X} V${y + (i ? 58 : 30)}`, { parent: q(`.v${i} .fs`), gap: 44, r: 6.5, kind: 'k-dots' })) }));
      c.y = [q('.sa'), q('.sb')]; views(el, c);
      c.t = [[q('.ta'), q('.ba')], [q('.tb'), q('.bb')]]; c.k = [q('.k1'), q('.k2')]; c.on = [0, 0]; c.v = [0, 0]; c.b = q('.lon'); c.w = q('.wv'); c.o = 0; c.k.forEach((b, i) => K.click(b, () => { c.on[i] ^= 1; K.setBtn(b, c.on[i]); }));
    },
    leave(el, c) { c.on = [0, 0]; c.k.forEach((b) => K.setBtn(b, 0)); },
    frame(t, dt, el, c) {
      c.on.forEach((o, i) => { c.v[i] = K.toward(c.v[i], o, dt, 12); K.setTran(...c.t[i], c.v[i]); K.setSym(c.y[i], c.v[i]); c.views[c.m].s[i].move(dt, 140, o); c.views[c.m].f[i].move(dt, 260, o); });
      c.o = K.toward(c.o, c.on[0] || c.on[1] ? 1 : 0, dt, 8); c.b.setAttribute('transform', `rotate(${K.f1(15 * c.o * Math.sin(t * 26))} 0 -70)`); c.w.setAttribute('opacity', c.o * (0.6 + 0.4 * Math.sin(t * 13))); setTable(c.svg, c.on[0] * 2 + c.on[1]);
    },
  });
})();
