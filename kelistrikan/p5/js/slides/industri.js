/* Slide 4 · Mesin industri butuh listrik 3 fasa.
   A 3-wire bus (R, S, T) runs across the top and drops into four machines.
   Click a machine to stop / start it. */
(function () {
  const R = '#D7263D', S = '#E8A317', T = '#1F6FD1';
  const BUS = [{ y: 236, c: R, k: 'R' }, { y: 262, c: S, k: 'S' }, { y: 288, c: T, k: 'T' }];
  const GROUND = 912;

  // metal shading presets
  const body = '#E7E9EC', bodyD = '#CDD1D7', dark = '#2B2F36', steel = '#AEB4BC', steelD = '#7E858F';

  const machines = [
    { id: 'cnc', x: 330, name: 'Mesin CNC', top: 470 },
    { id: 'bubut', x: 750, name: 'Mesin bubut', top: 610 },
    { id: 'kompresor', x: 1170, name: 'Kompresor', top: 660 },
    { id: 'motor', x: 1590, name: 'Motor industri', top: 640 },
  ];

  function cnc(x) {
    const L = x - 170, W = 340;
    return `
      <rect x="${L}" y="${GROUND - 40}" width="${W}" height="40" rx="6" fill="${dark}"/>
      <rect x="${L}" y="470" width="${W}" height="${GROUND - 40 - 470}" rx="10" fill="${body}" stroke="${bodyD}" stroke-width="3"/>
      <rect x="${L}" y="470" width="${W}" height="54" rx="10" fill="${dark}"/>
      <rect x="${L}" y="514" width="${W}" height="10" fill="#A31F34"/>
      <rect x="${L + 24}" y="548" width="216" height="270" rx="8" fill="#1d2228"/>
      <rect x="${L + 24}" y="548" width="216" height="270" rx="8" fill="url(#glass)"/>
      <g class="spindle">
        <rect x="${L + 112}" y="552" width="40" height="92" fill="${steel}"/>
        <rect x="${L + 104}" y="640" width="56" height="26" rx="4" fill="${steelD}"/>
        <g class="tool"><rect x="${L + 124}" y="666" width="16" height="64" fill="#d7dbe0"/>
          <path class="flute" d="M${L + 124} 676 l16 10 M${L + 124} 694 l16 10 M${L + 124} 712 l16 10" stroke="#8b929b" stroke-width="3"/></g>
      </g>
      <rect x="${L + 60}" y="736" width="150" height="30" rx="3" fill="#9aa1aa"/>
      <rect x="${L + 92}" y="716" width="90" height="22" fill="#c9ced4"/>
      <rect x="${L + 258}" y="560" width="64" height="200" rx="8" fill="${dark}"/>
      <rect x="${L + 266}" y="572" width="48" height="60" rx="4" fill="#3fa9d6" opacity=".85"/>
      <circle cx="${L + 290}" cy="660" r="9" fill="#3FA34D"/><circle cx="${L + 290}" cy="690" r="9" fill="#E8A317"/>
      <circle cx="${L + 290}" cy="728" r="14" fill="#D7263D" stroke="#fff" stroke-width="3"/>`;
  }

  function bubut(x) {
    const L = x - 200;
    return `
      <rect x="${L + 20}" y="800" width="40" height="${GROUND - 800}" fill="${dark}"/>
      <rect x="${L + 340}" y="800" width="40" height="${GROUND - 800}" fill="${dark}"/>
      <rect x="${L}" y="${GROUND - 14}" width="400" height="14" rx="4" fill="${dark}"/>
      <rect x="${L}" y="760" width="400" height="44" rx="6" fill="${body}" stroke="${bodyD}" stroke-width="3"/>
      <rect x="${L}" y="${610}" width="110" height="152" rx="8" fill="${body}" stroke="${bodyD}" stroke-width="3"/>
      <rect x="${L}" y="${610}" width="110" height="22" rx="8" fill="#A31F34"/>
      <circle cx="${L + 40}" cy="690" r="10" fill="${steelD}"/><circle cx="${L + 76}" cy="690" r="10" fill="${steelD}"/>
      <g class="chuck">
        <rect x="${L + 110}" y="650" width="34" height="96" rx="6" fill="${steel}" stroke="${steelD}" stroke-width="3"/>
        <rect class="jaw j1" x="${L + 144}" y="672" width="14" height="14" fill="${steelD}"/>
        <rect class="jaw j2" x="${L + 144}" y="708" width="14" height="14" fill="${steelD}"/>
      </g>
      <rect x="${L + 144}" y="688" width="200" height="20" fill="#c9ced4"/>
      <g class="rodmarks"></g>
      <rect x="${L + 330}" y="676" width="56" height="86" rx="6" fill="${body}" stroke="${bodyD}" stroke-width="3"/>
      <path d="M${L + 330} 698 l-22 0 l-8 -0" stroke="${steelD}" stroke-width="10"/>
      <g class="carriage">
        <rect x="${L + 200}" y="722" width="90" height="38" rx="4" fill="${steel}"/>
        <rect x="${L + 226}" y="708" width="20" height="16" fill="${dark}"/>
        <path d="M${L + 236} 708 l0 -6" stroke="${dark}" stroke-width="6"/>
      </g>`;
  }

  function kompresor(x) {
    const L = x - 170;
    return `
      <circle cx="${L + 50}" cy="${GROUND - 18}" r="18" fill="${dark}"/><circle cx="${L + 290}" cy="${GROUND - 18}" r="18" fill="${dark}"/>
      <rect x="${L}" y="770" width="340" height="120" rx="60" fill="#A31F34"/>
      <rect x="${L}" y="770" width="340" height="40" rx="20" fill="#fff" opacity=".12"/>
      <rect x="${L + 30}" y="742" width="120" height="30" fill="${dark}"/>
      <rect x="${L + 40}" y="676" width="104" height="68" rx="10" fill="${steel}"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${L + 50 + i * 16}" y="680" width="6" height="60" fill="${steelD}"/>`).join('')}
      <rect x="${L + 170}" y="690" width="100" height="80" rx="6" fill="${bodyD}"/>
      <rect x="${L + 180}" y="660" width="80" height="34" rx="4" fill="${steel}"/>
      ${[0, 1, 2].map((i) => `<rect x="${L + 178}" y="${666 + i * 9}" width="84" height="4" fill="${steelD}"/>`).join('')}
      <g transform="translate(${L + 300} 740)">
        <circle r="30" fill="#fff" stroke="${dark}" stroke-width="5"/>
        <path d="M-20 12 A24 24 0 1 1 20 12" fill="none" stroke="#E5E7EB" stroke-width="5"/>
        <line class="needle" x1="0" y1="0" x2="0" y2="-22" stroke="#D7263D" stroke-width="4" stroke-linecap="round"/>
        <circle r="4" fill="${dark}"/>
      </g>`;
  }

  function motor(x) {
    const L = x - 170;
    return `
      <rect x="${L + 30}" y="${GROUND - 36}" width="70" height="36" fill="${dark}"/><rect x="${L + 200}" y="${GROUND - 36}" width="70" height="36" fill="${dark}"/>
      <rect x="${L + 10}" y="${GROUND - 10}" width="280" height="10" fill="${dark}"/>
      <path d="M${L} 700 q-30 0 -30 30 v100 q0 30 30 30 z" fill="${steelD}"/>
      <rect x="${L}" y="690" width="240" height="180" rx="16" fill="#3a4a63"/>
      ${Array.from({ length: 11 }, (_, i) => `<rect x="${L + 14 + i * 20}" y="690" width="8" height="180" fill="#2c3a50"/>`).join('')}
      <rect x="${L}" y="690" width="240" height="40" rx="16" fill="#fff" opacity=".08"/>
      <rect x="${L + 70}" y="640" width="100" height="54" rx="6" fill="#2c3a50"/>
      <rect x="${L + 96}" y="790" width="60" height="34" rx="3" fill="#d9dde2"/>
      <text x="${L + 126}" y="813" font-size="16" font-weight="700" text-anchor="middle" fill="#2c3a50">3~</text>
      <rect x="${L + 240}" y="758" width="70" height="44" fill="${steel}"/>
      <rect class="key" x="${L + 252}" y="758" width="40" height="8" fill="${steelD}"/>`;
  }

  const draw = { cnc, bubut, kompresor, motor };

  function build(m) {
    // the three coloured drops from the bus down to the machine
    const drops = BUS.map((b, i) => {
      const dx = m.x - 20 + i * 20;
      return `<path d="M${dx} ${b.y} V${m.top - 6}" stroke="${b.c}" stroke-width="6" fill="none"/>
              <path class="flow drop" d="M${dx} ${b.y} V${m.top - 6}"/>
              <circle cx="${dx}" cy="${b.y}" r="8" fill="${b.c}"/>`;
    }).join('');
    return `<g class="mach" data-m="${m.id}">
      <rect x="${m.x - 230}" y="320" width="460" height="${GROUND - 300}" fill="transparent"/>
      ${drops}
      <g class="art">${draw[m.id](m.x)}</g>
      <text x="${m.x}" y="${GROUND + 70}" class="mname" text-anchor="middle">${m.name}</text>
    </g>`;
  }

  Deck.register('industri', {
    enter(el, c) {
      if (c.built) return;
      c.built = true;
      const mount = el.querySelector('.mount');
      mount.innerHTML = `
        <div class="bar"></div>
        <div class="vhead"><h2>Mesin industri butuh listrik 3 fasa</h2></div>
        <svg class="industri-svg" viewBox="0 0 1920 1080" width="1920" height="1080">
          <defs>
            <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#9fd3ff" stop-opacity=".22"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".04"/><stop offset="1" stop-color="#9fd3ff" stop-opacity=".16"/>
            </linearGradient>
          </defs>
          <line x1="90" y1="${GROUND}" x2="1830" y2="${GROUND}" stroke="#E5E7EB" stroke-width="3"/>
          ${BUS.map((b) => `
            <path d="M110 ${b.y} H1810" stroke="${b.c}" stroke-width="8" stroke-linecap="round"/>
            <path class="flow bus" d="M110 ${b.y} H1810"/>
            <text x="86" y="${b.y + 9}" text-anchor="end" class="buslbl" fill="${b.c}">${b.k}</text>`).join('')}
          ${machines.map(build).join('')}
        </svg>`;
      c.on = { cnc: true, bubut: true, kompresor: true, motor: true };
      c.ang = 0;
      mount.querySelectorAll('.mach').forEach((g) => {
        g.style.cursor = 'pointer';
        g.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = g.dataset.m; c.on[id] = !c.on[id];
          g.classList.toggle('off', !c.on[id]);
        });
      });
      c.q = (s) => mount.querySelector(s);
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      // flow along the bus and drops
      const off = -(t * 150) % 260;
      el.querySelectorAll('.bus').forEach((p) => { p.style.strokeDashoffset = off; });
      el.querySelectorAll('.mach').forEach((g) => {
        const on = c.on[g.dataset.m];
        g.querySelectorAll('.drop').forEach((p) => { p.style.strokeDashoffset = off; p.style.opacity = on ? '' : 0; });
      });
      c.ang += dt * 14;
      const a = c.ang;
      // CNC: fluted tool spinning (flutes slide up)
      if (c.on.cnc) c.q('[data-m="cnc"] .flute').setAttribute('transform', `translate(0 ${(a * 18) % 18})`);
      // lathe: chuck jaws orbit (seen side-on they move up / down)
      if (c.on.bubut) {
        const L = 750 - 200;
        c.q('[data-m="bubut"] .j1').setAttribute('y', 690 - 18 * Math.cos(a));
        c.q('[data-m="bubut"] .j2').setAttribute('y', 690 + 18 * Math.cos(a) - 0);
        c.q('[data-m="bubut"] .carriage').setAttribute('transform', `translate(${-40 * ((t * 0.15) % 1)} 0)`);
      }
      if (c.on.kompresor) c.q('[data-m="kompresor"] .needle').setAttribute('transform', `rotate(${-60 + 120 * (0.5 + 0.5 * Math.sin(t * 0.8))})`);
      if (c.on.motor) c.q('[data-m="motor"] .key').setAttribute('transform', `translate(0 ${18 + 18 * Math.sin(a)})`);
    },
  });
})();
