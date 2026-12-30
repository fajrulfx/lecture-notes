/* Slide 9 · Yang dikirim remote adalah informasi: suhu → bit → AC (kode disederhanakan) */
(function () {
  const K = Kit, C = K.COL, PATH = 'M330 268 C450 190 860 180 1150 340', GO = 1.5, GAP = 0.3, T0 = 0.5, LOOP = 6;
  const at = (i) => T0 + i * GAP;
  Deck.register('kode', {
    enter(el, c) {
      if (!c.svg) {
        const key = (x, t, k) => `<g class="key2" data-click data-k="${k}" transform="translate(${x} 800)"><rect x="-88" y="-62" width="176" height="136" rx="34" fill="#aeb6c0"/><g class="t"><rect x="-88" y="-72" width="176" height="134" rx="34" fill="url(#k-body)" stroke="#c5cbd3" stroke-width="2"/><text y="26" text-anchor="middle" fill="${C.ink}" style="font:800 92px Inter">${t}</text></g></g>`;
        c.svg = K.stage(el, `<path d="${PATH}" fill="none" stroke="#c9d8ec" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/>
          <rect x="296" y="272" width="68" height="40" rx="14" fill="#6b2340"/><circle class="ir" cx="330" cy="276" r="80" fill="url(#k-glow-b)" opacity="0"/>
          <g filter="url(#k-sh)"><rect x="120" y="298" width="420" height="690" rx="60" fill="url(#k-body-h)" stroke="#cdd3da" stroke-width="2"/></g><rect x="160" y="346" width="340" height="290" rx="22" fill="#2b3037"/><rect x="174" y="360" width="312" height="262" rx="12" fill="#bccdb6"/>
          <text class="l-t" x="292" y="546" text-anchor="middle" fill="#1d2a22" style="font:800 158px 'JetBrains Mono',Menlo,monospace"></text><text x="406" y="428" fill="#1d2a22" style="font:700 44px Inter">°C</text>${key(232, '−', 'dn')}${key(428, '+', 'up')}
          <g transform="translate(1170 250)"><g class="air" fill="none" stroke="#8ec5ff" stroke-width="11" stroke-linecap="round">${[90, 215, 340, 465].map((x) => `<path d="M${x} 250 C${x - 34} 290 ${x + 22} 318 ${x - 18} 366"/>`).join('')}</g><rect width="630" height="210" rx="36" fill="url(#k-body)" stroke="#c5cbd3" stroke-width="3" filter="url(#k-sh)"/><path d="M34 150 H596" stroke="#c5cbd3" stroke-width="4"/><path d="M54 168 H576 L552 200 H78 Z" fill="#3a414b"/><rect class="hl" x="404" y="34" width="188" height="92" rx="16" fill="#10243d"/><text class="a-t" x="498" y="105" text-anchor="middle" fill="#7dffa8" style="font:800 68px Inter"></text></g>
          <text class="v" x="900" y="860" text-anchor="middle" fill="${C.ink}" style="font:800 150px Inter;letter-spacing:-.04em"></text><path d="M1080 808 H1210 M1176 772 L1212 808 L1176 844" fill="none" stroke="#9aa2ac" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="bs">${[0, 1, 2, 3, 4].map((i) => `<text x="${1330 + i * 100}" y="860" text-anchor="middle" style="font:800 150px 'JetBrains Mono',Menlo,monospace"></text>`).join('')}</g>
          <g class="fly">${[0, 1, 2, 3, 4].map(() => `<g opacity="0"><circle r="36" stroke="#fff" stroke-width="5"/><text y="17" text-anchor="middle" style="font:800 48px 'JetBrains Mono',Menlo,monospace"></text></g>`).join('')}</g>`, 'Yang dikirim adalah informasi');
        const s = c.svg, q = (z) => s.querySelector(z), p = document.createElementNS(K.NS, 'path'); p.setAttribute('d', PATH); c.len = p.getTotalLength(); c.at = (u) => p.getPointAtLength(u * c.len);
        Object.assign(c, { v: 24, ac: 24, lt: q('.l-t'), vt: q('.v'), acT: q('.a-t'), hl: q('.hl'), ir: q('.ir'), air: q('.air'), bs: [...q('.bs').children], fly: [...q('.fly').children] });
        c.up = () => { c.bits = c.v.toString(2).padStart(5, '0'); c.lt.textContent = c.v; c.vt.textContent = c.v + '°'; c.fly.forEach((g, i) => { const on = c.bits[i] === '1'; g.children[0].setAttribute('fill', on ? C.sig : '#dfe5ec'); g.children[1].setAttribute('fill', on ? '#fff' : '#5b6470'); g.children[1].textContent = c.bits[i]; c.bs[i].textContent = c.bits[i]; }); c.t = 0; };
        s.querySelectorAll('.key2').forEach((g) => K.click(g, () => { c.v = Math.max(16, Math.min(30, c.v + (g.dataset.k === 'up' ? 1 : -1))); c.up(); }));
      }
      c.up(); c.acT.textContent = c.ac + '°';
    },
    frame(t, dt, el, c) {
      c.t += dt; if (c.t > LOOP) c.t = 0; const T = c.t; let ir = 0;
      c.fly.forEach((g, i) => { const u = (T - at(i)) / GO, on = u > 0 && u < 1; g.setAttribute('opacity', on ? Math.min(1, u * 9, (1 - u) * 9) : 0); if (on) { const p = c.at(u); g.setAttribute('transform', `translate(${K.f1(p.x)} ${K.f1(p.y)})`); } if (T > at(i) - 0.05 && T < at(i) + 0.15) ir = c.bits[i] === '1' ? 1 : 0.25; c.bs[i].setAttribute('fill', T > at(i) ? (c.bits[i] === '1' ? C.sig : '#7b8591') : '#d3d9e0'); });
      const end = at(4) + GO; if (T > end && c.ac !== c.v) c.ac = c.v; c.acT.textContent = c.ac + '°'; c.hl.setAttribute('stroke', '#7dffa8'); c.hl.setAttribute('stroke-width', T > end && T < end + 0.7 ? 8 : 0); c.ir.setAttribute('opacity', ir); c.air.setAttribute('transform', `translate(0 ${K.f1(7 * Math.sin(t * 3))})`);
    },
  });
})();
