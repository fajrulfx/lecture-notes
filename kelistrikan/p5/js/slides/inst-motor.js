/* Slide 25 · Menyambungkan 3 fasa ke motor listrik (simplified).
   R, S, T (+ thin PE) from the panel → one 3-pole MCB in a small enclosure →
   4-core cable → TEFC induction motor. Its terminal box is magnified above it:
   three studs (unlabelled) with R, S, T on crimped ring lugs, PE to the earth screw.
   Colours: deck phase colours R red, S yellow, T blue; PE green-yellow.
   Interaction: click the MCB (or the motor, or key S) → current flows along R/S/T
   and the motor spins up / coasts down. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const f1 = (v) => Math.round(v * 10) / 10;

  /* ---------- colour ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
  const COL = { R: '#D7263D', S: '#E8A317', T: '#1F6FD1', PE: '#E2C21B' };
  const PEG = '#2E9B47';

  /* ---------- geometry ---------- */
  const PX = { R: 290, S: 380, T: 470, PE: 612 };            // panel: phase x
  const EN = { x0: 150, x1: 660, y0: 212, y1: 724 };         // enclosure
  const GL = { x: 390, y: 724 };                             // bottom cable gland
  const MO = { cy: 868, r: 108, x0: 920, x1: 1400 };         // motor body (local coords)
  const MX = 130;                                            // motor shifted right by MX
  const TB = { x0: 760, x1: 1480, y0: 200, y1: 620 };        // magnified terminal box
  const COLS = [1035, 1185, 1335], ROW = 410;                // studs U V W
  /* ---------- svg helpers ---------- */
  function wire(d, k, w = 13, o = {}) {
    const c = COL[k];
    let s = `<g class="im-wire${o.cls ? ' ' + o.cls : ''}" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
    s += `<path d="${d}" stroke="${mix(c, '#000000', 0.5)}" stroke-width="${w + 3}"/>`;
    s += `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
    if (k === 'PE') s += `<path d="${d}" stroke="${PEG}" stroke-width="${w}" stroke-dasharray="${f1(w * 1.1)} ${f1(w * 1.1)}" stroke-linecap="butt"/>`;
    s += `<path d="${d}" stroke="#000" stroke-opacity=".18" stroke-width="${f1(w * 0.3)}" transform="translate(${f1(w * 0.28)} ${f1(w * 0.28)})"/>`;
    s += `<path d="${d}" stroke="#ffffff" stroke-opacity="${k === 'T' ? 0.55 : 0.38}" stroke-width="${f1(w * 0.26)}" transform="translate(${f1(-w * 0.24)} ${f1(-w * 0.24)})"/>`;
    if (k !== 'PE' && !o.noFlow) s += `<path class="im-flow" d="${d}" stroke-width="${f1(Math.max(3, w * 0.36))}"/>`;
    return s + '</g>';
  }
  const hexPath = (cx, cy, r, rot = 0) => {
    let s = '';
    for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; s += (i ? 'L' : 'M') + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); }
    return s + 'Z';
  };
  const screw = (cx, cy, r = 9, slot = 0.6) => `<g><circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="#3b4048"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#imScrew)"/>` +
    `<path d="M${f1(cx - r * 0.7 * Math.cos(slot))} ${f1(cy - r * 0.7 * Math.sin(slot))}L${f1(cx + r * 0.7 * Math.cos(slot))} ${f1(cy + r * 0.7 * Math.sin(slot))}" stroke="#555b63" stroke-width="2.4" stroke-linecap="round"/></g>`;

  /* ---------- defs ---------- */
  function defs() {
    return `<defs>
      <linearGradient id="imBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4c5866"/><stop offset=".12" stop-color="#93a2b2"/><stop offset=".3" stop-color="#7d8d9e"/>
        <stop offset=".62" stop-color="#5a6878"/><stop offset=".9" stop-color="#3a4450"/><stop offset="1" stop-color="#2c343d"/></linearGradient>
      <linearGradient id="imShaft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8d949c"/><stop offset=".25" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#b9c0c7"/><stop offset="1" stop-color="#5d646c"/></linearGradient>
      <linearGradient id="imBox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8797a8"/><stop offset="1" stop-color="#55626f"/></linearGradient>
      <linearGradient id="imCast" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b9bab"/><stop offset=".5" stop-color="#6f7f90"/><stop offset="1" stop-color="#4e5a67"/></linearGradient>
      <linearGradient id="imCavity" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b323a"/><stop offset=".25" stop-color="#3d4651"/><stop offset="1" stop-color="#46505b"/></linearGradient>
      <linearGradient id="imBoard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a332e"/><stop offset="1" stop-color="#221d1a"/></linearGradient>
      <linearGradient id="imBrass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f6dc8e"/><stop offset=".35" stop-color="#d9ac45"/><stop offset=".75" stop-color="#b3832a"/><stop offset="1" stop-color="#8a6018"/></linearGradient>
      <radialGradient id="imNut" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fbe7a6"/><stop offset=".5" stop-color="#d2a440"/><stop offset="1" stop-color="#8f661e"/></radialGradient>
      <radialGradient id="imWasher" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f2f4f6"/><stop offset=".6" stop-color="#b7bec6"/><stop offset="1" stop-color="#7d858e"/></radialGradient>
      <radialGradient id="imScrew" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#c4cad1"/><stop offset="1" stop-color="#7f8790"/></radialGradient>
      <radialGradient id="imLug" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f5f2ea"/><stop offset=".6" stop-color="#cfc8b9"/><stop offset="1" stop-color="#9a927f"/></radialGradient>
      <linearGradient id="imEncl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd2cf"/><stop offset=".5" stop-color="#e4e6e2"/><stop offset="1" stop-color="#c3c6c2"/></linearGradient>
      <linearGradient id="imPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eeede8"/><stop offset=".5" stop-color="#e2e1da"/><stop offset="1" stop-color="#d8d7cf"/></linearGradient>
      <linearGradient id="imDev" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6e7e5"/><stop offset=".3" stop-color="#fafaf8"/><stop offset="1" stop-color="#d7d9d6"/></linearGradient>
      <linearGradient id="imDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3f46"/><stop offset=".3" stop-color="#555b63"/><stop offset="1" stop-color="#2d3137"/></linearGradient>
      <linearGradient id="imRail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ecef"/><stop offset=".5" stop-color="#aeb5bc"/><stop offset="1" stop-color="#868e96"/></linearGradient>
      <linearGradient id="imAlu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f6"/><stop offset=".55" stop-color="#d9dde1"/><stop offset="1" stop-color="#c3c8ce"/></linearGradient>
      <linearGradient id="imStation" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd2cf"/><stop offset=".45" stop-color="#e9ebe8"/><stop offset="1" stop-color="#bfc3bf"/></linearGradient>
      <radialGradient id="imGreen" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#7fe08f"/><stop offset=".6" stop-color="#26a344"/><stop offset="1" stop-color="#146b2a"/></radialGradient>
      <radialGradient id="imRed" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ff8f8f"/><stop offset=".6" stop-color="#d62b2b"/><stop offset="1" stop-color="#8a1414"/></radialGradient>
      <radialGradient id="imBezel" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#c2c8ce"/><stop offset="1" stop-color="#7c848c"/></radialGradient>
      <radialGradient id="imShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <filter id="imLift" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity=".45"/></filter>
      <filter id="imSoft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-opacity=".18"/></filter>
      <clipPath id="imGrille">${(() => { let h = ''; for (let y = -72; y <= 72; y += 10) for (let x = -20; x <= 20; x += 9) { if ((x / 26) ** 2 + ((y) / 80) ** 2 < 0.8) h += `<rect x="${1546 + x - 2.6}" y="${MO.cy + y - 3.6}" width="5.2" height="7.2" rx="1.6"/>`; } return h; })()}</clipPath>
      <linearGradient id="imCowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55626f"/><stop offset=".14" stop-color="#a9b6c3"/><stop offset=".32" stop-color="#8b9aa9"/><stop offset=".65" stop-color="#617080"/><stop offset="1" stop-color="#36404b"/></linearGradient>
      <linearGradient id="imCowlFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa8b6"/><stop offset="1" stop-color="#5a6877"/></linearGradient>
    </defs>`;
  }

  const txt = (x, y, s, cls, extra = '') => `<text x="${x}" y="${y}" class="${cls}"${/text-anchor/.test(extra) ? '' : ' text-anchor="middle"'}${extra}>${s}</text>`;
  const tag = (x, y, t) => { const w = 38; return `<g class="im-tag"><rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="7"/>${txt(x, y + 6, t, 'im-tagt')}</g>`; };

  /* ---------- panel with the MCB ---------- */
  function mcb() {
    const x0 = PX.R - 45, x1 = PX.T + 45, y0 = 330, y1 = 620;
    let s = `<g class="im-mcb" data-click="mcb">`;
    s += `<rect x="${x0 - 14}" y="${(y0 + y1) / 2 - 22}" width="${x1 - x0 + 28}" height="44" rx="3" fill="url(#imRail)"/>`;
    s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="9" fill="url(#imDev)" stroke="#a9ada9" stroke-width="2" filter="url(#imSoft)"/>`;
    s += `<rect x="${x0 + 5}" y="${y0 + 76}" width="${x1 - x0 - 10}" height="${y1 - y0 - 152}" rx="6" fill="#fbfbfa" stroke="#c9ccc9"/>`;
    ['R', 'S', 'T'].forEach((k, i) => {
      const x = PX[k];
      if (i) s += `<path d="M${x - 45} ${y0 + 8}V${y1 - 8}" stroke="#c4c7c4" stroke-width="2"/>`;
      s += `<rect x="${x - 20}" y="${y0 + 10}" width="40" height="46" rx="5" fill="#2d3238"/>` + screw(x, y0 + 33, 12.5, 0.7);
      s += `<rect x="${x - 20}" y="${y1 - 56}" width="40" height="46" rx="5" fill="#2d3238"/>` + screw(x, y1 - 33, 12.5, 0.7);
      s += txt(x, y0 + 104, 'C25', 'im-tiny');
      s += `<rect x="${x - 13}" y="${y1 - 112}" width="26" height="12" rx="3" class="im-mcb-win"/>`;
    });
    s += `<rect x="${x0 + 10}" y="${y0 + 118}" width="${x1 - x0 - 20}" height="56" rx="8" fill="#1f2328" opacity=".12"/>`;
    s += `<g class="im-lever">`;
    ['R', 'S', 'T'].forEach((k) => { s += `<rect x="${PX[k] - 22}" y="${y0 + 116}" width="44" height="50" rx="8" fill="#2b3036" stroke="#16191d" stroke-width="1.5"/><rect x="${PX[k] - 17}" y="${y0 + 120}" width="34" height="13" rx="4" fill="#4b525a"/>`; });
    s += `<rect x="${PX.R}" y="${y0 + 135}" width="${PX.T - PX.R}" height="10" rx="4" fill="#15181c"/>`;
    s += `</g></g>`;
    return s;
  }

  function panel() {
    let s = '';
    const { x0, x1, y0, y1 } = EN;
    s += `<rect x="${x0 + 8}" y="${y0 + 12}" width="${x1 - x0}" height="${y1 - y0}" rx="12" fill="#000" opacity=".08"/>`;
    s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12" fill="url(#imEncl)" stroke="#9fa39f" stroke-width="2"/>`;
    s += `<rect x="${x0 + 16}" y="${y0 + 16}" width="${x1 - x0 - 32}" height="${y1 - y0 - 32}" rx="5" fill="#b7bab6"/>`;
    s += `<rect x="${x0 + 22}" y="${y0 + 22}" width="${x1 - x0 - 44}" height="${y1 - y0 - 44}" rx="4" fill="url(#imPlate)" stroke="#c6c5bc"/>`;
    [[x0 + 36, y0 + 36], [x1 - 36, y0 + 36], [x0 + 36, y1 - 36], [x1 - 36, y1 - 36]].forEach(([x, y]) => { s += screw(x, y, 6, 0.8); });
    [y0 + 70, y1 - 110].forEach((y) => { s += `<rect x="${x0 - 8}" y="${y}" width="12" height="44" rx="3" fill="#8f938f"/>`; });
    s += `<rect x="${PX.R - 44}" y="${y0 - 6}" width="${PX.T - PX.R + 88}" height="22" rx="6" fill="#2f3439"/>`;
    s += `<rect x="${PX.PE - 14}" y="${y0 - 6}" width="28" height="22" rx="6" fill="#2f3439"/>`;
    s += `<rect x="${GL.x - 50}" y="${y1 - 14}" width="100" height="26" rx="6" fill="#2f3439"/>`;
    const gx = { R: GL.x - 27, S: GL.x - 9, T: GL.x + 9, PE: GL.x + 27 };
    ['R', 'S', 'T'].forEach((k) => {
      const x = PX[k], g = gx[k];
      s += wire(`M${x} 180V363`, k, 15);
      s += wire(`M${x} 587V640C${x} 672 ${g} 664 ${g} 690V${y1 + 4}`, k, 13);
    });
    s += wire(`M${PX.PE} 180V640C${PX.PE} 690 ${gx.PE} 660 ${gx.PE} 690V${y1 + 4}`, 'PE', 7);
    s += mcb();
    ['R', 'S', 'T'].forEach((k) => { s += tag(PX[k], 272, k); });
    s += tag(PX.PE, 272, 'PE');
    s += txt(PX.T + 66, 482, 'MCB', 'im-lbl', ' text-anchor="start"');
    return s;
  }

  /* ---------- cable & motor ---------- */
  const CABLE = `M${GL.x} ${EN.y1 + 8}V940C${GL.x} 984 ${GL.x + 20} 994 ${GL.x + 70} 994L880 994C922 994 940 980 940 940L940 772C940 740 958 724 994 724L${1086 + MX} 724`;
  function cable() {
    let s = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`;
    s += `<path d="${CABLE}" stroke="#15171a" stroke-width="29"/>`;
    s += `<path d="${CABLE}" stroke="#2c3035" stroke-width="25"/>`;
    s += `<path d="${CABLE}" stroke="#000" stroke-opacity=".25" stroke-width="7" transform="translate(4 4)"/>`;
    s += `<path d="${CABLE}" stroke="#7d848c" stroke-opacity=".7" stroke-width="5" transform="translate(-5 -5)"/>`;
    s += `<path class="im-flow im-flow-cable" d="${CABLE}" stroke-width="6"/>`;
    return s + `</g>`;
  }
  function motor() {
    const { cy, r, x0, x1 } = MO;
    const FX = 1546, FRX = 26, FRY = 80;                 // cowl end face (seen slightly from the right)
    let s = '';
    s += `<ellipse cx="${(x0 + x1) / 2 + 40}" cy="1001" rx="420" ry="20" fill="url(#imShadow)"/>`;
    // feet (cast with the frame)
    [[948, 1060], [1262, 1374]].forEach(([a, b]) => {
      s += `<path d="M${a + 22} ${cy + 60}L${b - 22} ${cy + 60}L${b - 6} 984L${a + 6} 984Z" fill="url(#imCast)" stroke="#3f4954" stroke-width="1.5"/>`;
      s += `<rect x="${a - 8}" y="982" width="${b - a + 16}" height="18" rx="3" fill="#4e5a67" stroke="#36404a"/>`;
      s += `<rect x="${a + 4}" y="986" width="16" height="7" rx="2" fill="#20262c"/><rect x="${b - 20}" y="986" width="16" height="7" rx="2" fill="#20262c"/>`;
    });
    // shaft (drive end) + rotating key
    s += `<rect x="788" y="${cy - 27}" width="90" height="54" fill="url(#imShaft)" stroke="#6a7179" stroke-width="1"/>`;
    s += `<ellipse cx="788" cy="${cy}" rx="7" ry="27" fill="#a3abb3" stroke="#6a7179"/>`;
    s += `<g class="im-key"><rect x="798" y="${cy - 6}" width="58" height="12" rx="2" fill="#d9a441" stroke="#8a6018" stroke-width="1"/></g>`;
    s += `<g class="im-mark"><rect x="788" y="${cy - 3}" width="8" height="6" fill="#A31F34"/></g>`;
    // body: frame core + straight longitudinal fins along the whole length
    s += `<rect x="${x0}" y="${cy - r - 6}" width="${x1 - x0}" height="${2 * r + 12}" rx="6" fill="url(#imBody)" stroke="#2f3943" stroke-width="1.5"/>`;
    for (let d = -84; d <= 84; d += 12) {
      const y = cy - (r + 2) * Math.sin(d * Math.PI / 180), lam = Math.cos(d * Math.PI / 180);
      s += `<path d="M${x0 + 4} ${f1(y)}H${x1 - 4}" stroke="#ffffff" stroke-opacity="${f1((0.08 + 0.26 * lam * (d < 0 ? 0.55 : 1)) * 100) / 100}" stroke-width="${f1(1.5 + 3.5 * lam)}"/>`;
      s += `<path d="M${x0 + 4} ${f1(y + 2.5 + 2.5 * lam)}H${x1 - 4}" stroke="#141a20" stroke-opacity="${f1((0.2 + 0.22 * lam) * 100) / 100}" stroke-width="${f1(1 + 1.8 * lam)}"/>`;
    }
    // drive-end shield (bearing housing)
    const shield = (xa, dir) => {
      const xb = xa + dir * 34, xh = xa + dir * 44;
      return `<path d="M${xa} ${cy - r - 6}L${xb - dir * 8} ${cy - r - 4}Q${xb} ${cy - r + 4} ${xb} ${cy - 76}L${xh} ${cy - 58}V${cy + 58}L${xb} ${cy + 76}Q${xb} ${cy + r - 4} ${xb - dir * 8} ${cy + r + 4}L${xa} ${cy + r + 6}Z" fill="url(#imBody)" stroke="#2f3943" stroke-width="1.5"/>` +
        `<path d="M${xb} ${cy - 76}V${cy + 76}" stroke="#ffffff" stroke-opacity=".12" stroke-width="3"/>`;
    };
    s += shield(x0, -1);
    [cy - 96, cy - 34, cy + 34, cy + 96].forEach((y) => { s += `<path d="${hexPath(x0 - 14, y, 6)}" fill="#8796a5" stroke="#2f3943"/>`; });
    // non-drive-end shield (narrow ring between frame and cowl)
    s += `<rect x="${x1}" y="${cy - r - 6}" width="22" height="${2 * r + 12}" rx="4" fill="url(#imBody)" stroke="#2f3943" stroke-width="1.5"/>`;
    // fan cowl: smooth sheet-metal cylinder, rounded at its end
    const c0 = x1 + 20, ry0 = r + 2;
    s += `<path d="M${c0} ${cy - ry0}H${FX - 34}Q${FX - 4} ${cy - ry0} ${FX} ${cy - FRY + 6}V${cy + FRY - 6}Q${FX - 4} ${cy + ry0} ${FX - 34} ${cy + ry0}H${c0}Z" fill="url(#imCowl)" stroke="#2f3943" stroke-width="1.5"/>`;
    s += `<path d="M${c0 + 16} ${cy - ry0 + 1}V${cy + ry0 - 1}" stroke="#2f3943" stroke-opacity=".35" stroke-width="2"/>`;
    [cy - 60, cy + 60].forEach((y) => { s += screw(c0 + 30, y, 4.5, 0.3); });
    // end face: perforated grille, the fan visible through the holes
    s += `<ellipse cx="${FX}" cy="${cy}" rx="${FRX}" ry="${FRY}" fill="url(#imCowlFace)" stroke="#2f3943" stroke-width="1.5"/>`;
    s += `<g clip-path="url(#imGrille)"><ellipse cx="${FX}" cy="${cy}" rx="${FRX}" ry="${FRY}" fill="#14181c"/><g class="im-fan">`;
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9;
      s += `<path d="M0 0L${f1(92 * Math.cos(a - 0.13))} ${f1(92 * Math.sin(a - 0.13))}A92 92 0 0 1 ${f1(92 * Math.cos(a + 0.17))} ${f1(92 * Math.sin(a + 0.17))}Z" fill="${i === 0 ? '#aeb9c4' : '#56626e'}"/>`;
    }
    s += `<circle r="24" fill="#3c4650"/></g></g>`;
    s += `<ellipse cx="${FX}" cy="${cy}" rx="${FRX}" ry="${FRY}" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="2" transform="translate(-1.5 -1.5)"/>`;
    // lifting eye
    s += `<path d="M1292 ${cy - r - 6}C1292 ${cy - r - 52} 1334 ${cy - r - 52} 1334 ${cy - r - 6}" fill="none" stroke="#5f6d7c" stroke-width="12"/>`;
    s += `<path d="M1292 ${cy - r - 6}C1292 ${cy - r - 52} 1334 ${cy - r - 52} 1334 ${cy - r - 6}" fill="none" stroke="#a7b4c1" stroke-width="3" transform="translate(-2 -3)"/>`;
    // nameplate
    s += `<rect x="1236" y="${cy - 34}" width="118" height="70" rx="4" fill="url(#imAlu)" stroke="#8b939b"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="1246" y="${cy - 24 + i * 11}" width="${i ? 70 + (i % 2) * 22 : 52}" height="4" rx="1" fill="#59616a" opacity=".55"/>`;
    // terminal box on top
    s += `<path d="M1072 ${cy - r}L1080 692H1220L1228 ${cy - r}Z" fill="url(#imBox)" stroke="#2f3943" stroke-width="1.5"/>`;
    s += `<rect x="1074" y="684" width="152" height="16" rx="4" fill="#7f8fa0" stroke="#2f3943" stroke-width="1.5"/>`;
    s += screw(1088, 692, 4.2) + screw(1212, 692, 4.2);
    s += `<rect x="1080" y="714" width="10" height="22" rx="2" fill="#1f2328"/>`;
    s += `<rect class="im-hot" x="1070" y="676" width="160" height="${cy - r + 10 - 676}" rx="8"/>`;
    return s;
  }

  /* ---------- magnified terminal box ---------- */
  function lug(cx, cy, k, from) {
    const fill = mix(COL[k], '#ffffff', k === 'S' ? 0.15 : 0);
    const tongue = from === 'left' ? `<rect x="${cx - 58}" y="${cy - 13}" width="54" height="26" rx="5"/>` : `<rect x="${cx - 13}" y="${cy - 58}" width="26" height="54" rx="5"/>`;
    const sleeve = from === 'left' ? `<rect x="${cx - 78}" y="${cy - 12}" width="26" height="24" rx="5" fill="${fill}"/>` : `<rect x="${cx - 12}" y="${cy - 78}" width="24" height="26" rx="5" fill="${fill}"/>`;
    return `<g fill="url(#imLug)" stroke="#8d8573" stroke-width="1.2">${tongue}<circle cx="${cx}" cy="${cy}" r="31"/></g>${sleeve}`;
  }

  function termBox() {
    const { x0, x1, y0, y1 } = TB, wall = 28;
    let s = `<g class="im-tbox">`;
    s += `<rect x="${x0 + 6}" y="${y0 + 12}" width="${x1 - x0}" height="${y1 - y0}" rx="36" fill="#000" opacity=".12"/>`;
    s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="36" fill="url(#imCast)" stroke="#36404a" stroke-width="2"/>`;
    s += `<rect x="${x0 + 12}" y="${y0 + 12}" width="${x1 - x0 - 24}" height="${y1 - y0 - 24}" rx="26" fill="none" stroke="#3a3f45" stroke-width="5" opacity=".55"/>`;
    s += `<rect x="${x0 + wall}" y="${y0 + wall}" width="${x1 - x0 - 2 * wall}" height="${y1 - y0 - 2 * wall}" rx="16" fill="url(#imCavity)"/>`;
    [[x0 + 32, y0 + 32], [x1 - 32, y0 + 32], [x0 + 32, y1 - 32], [x1 - 32, y1 - 32]].forEach(([x, y]) => {
      s += `<circle cx="${x}" cy="${y}" r="14" fill="#6f7f90" stroke="#3f4954" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="7.5" fill="#1c2126"/>`;
    });
    // terminal board
    s += `<rect x="910" y="330" width="500" height="210" rx="18" fill="url(#imBoard)" stroke="#0f0d0c" stroke-width="2"/>`;
    s += `<rect x="914" y="333" width="492" height="5" rx="2" fill="#fff" opacity=".07"/>`;
    [[932, 352], [1388, 352], [932, 518], [1388, 518]].forEach(([x, y]) => { s += screw(x, y, 6.5, 0.5); });
    COLS.forEach((x) => { s += `<circle cx="${x}" cy="${ROW}" r="37" fill="url(#imWasher)" stroke="#5f666e" stroke-width="1.2"/>`; });
    // gland on the left wall + the incoming cable stub
    const gy = 470;
    s += `<path d="M690 ${gy}H740" stroke="#15171a" stroke-width="62"/><path d="M690 ${gy}H740" stroke="#2c3035" stroke-width="57"/>`;
    s += `<path d="M690 ${gy - 15}H740" stroke="#7d848c" stroke-opacity=".6" stroke-width="6"/>`;
    s += `<path class="im-flow im-flow-cable" d="M690 ${gy}H740" stroke-width="7"/>`;
    s += `<rect x="728" y="${gy - 42}" width="28" height="84" rx="4" fill="#23272b"/><rect x="752" y="${gy - 48}" width="26" height="96" rx="4" fill="#33383e"/>`;
    s += `<rect x="755" y="${gy - 44}" width="5" height="88" rx="2" fill="#fff" opacity=".12"/>`;
    // cores: T outermost / highest, then S, then R straight into U
    const ex = 778;
    const core = {
      T: `M${ex - 4} ${gy - 27}H808Q822 ${gy - 27} 822 ${gy - 41}V286Q822 272 836 272H${COLS[2] - 14}Q${COLS[2]} 272 ${COLS[2]} 286V${ROW - 70}`,
      S: `M${ex - 4} ${gy - 9}H830Q844 ${gy - 9} 844 ${gy - 23}V314Q844 300 858 300H${COLS[1] - 14}Q${COLS[1]} 300 ${COLS[1]} 314V${ROW - 70}`,
      R: `M${ex - 4} ${gy + 9}H852Q866 ${gy + 9} 866 ${gy - 5}V${ROW + 14}Q866 ${ROW} 880 ${ROW}H${COLS[0] - 70}`,
      PE: `M${ex - 4} ${gy + 27}H800Q814 ${gy + 27} 818 ${gy + 46}L826 ${gy + 76}`,
    };
    s += wire(core.PE, 'PE', 8);
    ['R', 'S', 'T'].forEach((k) => { s += wire(core[k], k, 15); });
    s += lug(COLS[0], ROW, 'R', 'left') + lug(COLS[1], ROW, 'S', 'top') + lug(COLS[2], ROW, 'T', 'top');
    // earth screw
    s += `<g fill="url(#imLug)" stroke="#8d8573" stroke-width="1.2"><circle cx="832" cy="${gy + 92}" r="15"/></g>`;
    s += screw(832, gy + 92, 8.5, 0.9);
    s += `<g stroke="#c9d1d9" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M870 ${gy + 78}v10M858 ${gy + 88}h24M862 ${gy + 94}h16M866 ${gy + 100}h8"/></g>`;
    // nuts
    COLS.forEach((x) => {
      s += `<path d="${hexPath(x, ROW, 27, Math.PI / 6)}" fill="url(#imNut)" stroke="#6e4e14" stroke-width="1.5"/>` +
        `<circle cx="${x}" cy="${ROW}" r="20" fill="none" stroke="#fff0bf" stroke-opacity=".5" stroke-width="1.5"/>` +
        `<circle cx="${x}" cy="${ROW}" r="11" fill="url(#imScrew)" stroke="#6b7179"/>` +
        `<path d="M${x - 6} ${ROW - 1}a7 7 0 0 1 11 -5" stroke="#fff" stroke-width="1.8" fill="none" opacity=".8"/>`;
    });
    // core tags
    s += tag(1110, 272, 'T') + tag(1010, 300, 'S') + tag(912, ROW, 'R');
    s += `</g>`;
    // zoom leaders from the motor's terminal box
    s += `<path d="M${1074 + MX} 688L${x0 + 10} ${y1 - 16}M${1226 + MX} 688L${x1 - 10} ${y1 - 16}" stroke="#9aa3ad" stroke-width="2" stroke-dasharray="6 7" fill="none"/>`;
    s += txt(x1 + 24, 668, 'Kotak terminal', 'im-lbl', ' text-anchor="start"');
    return s;
  }

  /* ---------- build ---------- */
  function build() {
    return `<div class="vhead"><h2>Menyambungkan 3 fasa ke motor listrik</h2></div>
      <svg class="im-svg" viewBox="0 0 1920 1080" xmlns="${NS}">
        ${defs()}
        <rect x="80" y="178" width="1760" height="852" rx="26" fill="#F7F7F8"/>
        <path d="M96 1001H1820" stroke="#DADDE1" stroke-width="2"/>
        ${cable()}
        ${panel()}
        <g class="im-motor" data-click="motor" transform="translate(${MX} 0)">${motor()}</g>
        ${termBox()}
      </svg>`;
  }

  /* ---------- state & animation ---------- */
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function setRun(c, on) {
    if (on === c.running) return;
    c.running = on;
    c.ramp = { w0: c.w, t: 0, dur: on ? 2.6 : 4.2 };
    c.svg.classList.toggle('is-run', on);
  }

  Deck.register('inst-motor', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = build();
      c.svg = m.querySelector('.im-svg');
      c.fan = c.svg.querySelector('.im-fan');
      c.key = c.svg.querySelector('.im-key');
      c.mark = c.svg.querySelector('.im-mark');
      c.running = false; c.w = 0; c.ang = 0; c.ramp = null;
      c.fan.setAttribute('transform', `translate(1546 ${MO.cy}) scale(${26 / 92} ${80 / 92})`);
      c.svg.querySelectorAll('[data-click]').forEach((g) => {
        g.addEventListener('dblclick', (e) => e.stopPropagation());
        g.addEventListener('click', (e) => { e.stopPropagation(); setRun(c, !c.running); });
      });
    },
    key(k, el, c) {
      if (c.built && (k === 's' || k === 'S')) setRun(c, !c.running);
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      if (c.ramp) {
        c.ramp.t += dt / c.ramp.dur;
        const u = clamp(c.ramp.t, 0, 1), target = c.running ? 1 : 0;
        const e = c.running ? ease(u) : 1 - Math.pow(1 - u, 2.2);
        c.w = c.ramp.w0 + (target - c.ramp.w0) * e;
        if (u >= 1) { c.w = target; c.ramp = null; }
      }
      if (c.w > 0) {
        c.ang = (c.ang + c.w * 2.4 * 360 * dt) % 360;
        c.fan.setAttribute('transform', `translate(1546 ${MO.cy}) scale(${26 / 92} ${80 / 92}) rotate(${f1(c.ang)})`);
        const th = c.ang * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
        c.key.setAttribute('transform', `translate(0 ${f1(-21 * sn)}) scale(1 ${f1(Math.max(0.15, Math.abs(cs)) * 100) / 100})`);
        c.key.setAttribute('transform-origin', `830 ${MO.cy}`);
        c.key.style.opacity = cs > 0 ? 1 : 0.25;
        c.mark.setAttribute('transform', `translate(0 ${f1(-20 * Math.cos(th + 1.2))})`);
      }
    },
  });
})();
