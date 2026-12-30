/* Slides 2–4 and 6: electronics around us → charge → intelligence → definition */
(function () {
  const K = Kit, C = K.COL, TAU = Math.PI * 2;

  /* ================= 2 · Hidup kita penuh elektronika ================= */
  const wheel = (x, r) => `<circle cx="${x}" cy="88" r="${r}" fill="#23272e"/><circle cx="${x}" cy="88" r="${r * 0.62}" fill="url(#k-metal)"/><circle cx="${x}" cy="88" r="${r * 0.2}" fill="#3a414b"/>`;
  const DEV = [
    ['HP', `<rect x="-72" y="-140" width="144" height="280" rx="24" fill="url(#k-dark)"/><rect x="-63" y="-131" width="126" height="262" rx="17" fill="url(#hd-scr)"/>
      <rect x="-20" y="-122" width="40" height="10" rx="5" fill="#11151a"/><text y="-60" text-anchor="middle" fill="#fff" style="font:700 40px Inter">09.41</text>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${-47 + (i % 3) * 35}" y="${-20 + (i / 3 | 0) * 38}" width="25" height="25" rx="7" fill="${['#fff', '#ffd166', '#7bd88f', '#8ec5ff', '#fff', '#ff9aa8', '#7bd88f', '#fff', '#ffd166'][i]}" opacity=".92"/>`).join('')}<rect x="-24" y="112" width="48" height="6" rx="3" fill="#fff"/>`, [0, 30, 0.62]],
    ['Laptop', `<rect x="-142" y="-112" width="284" height="186" rx="13" fill="url(#k-dark)"/><rect x="-131" y="-101" width="262" height="162" rx="5" fill="#f5f7fa"/>
      <rect x="-131" y="-101" width="262" height="24" fill="#A31F34"/><path d="M-112 30 L-76 -6 L-40 10 L-2 -34 L40 -16 L112 -56" fill="none" stroke="#1F6FD1" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M-114 42 H114" stroke="#cfd5dc" stroke-width="4"/>
      <path d="M-164 74 H164 L176 96 Q176 104 166 104 H-166 Q-176 104 -176 96 Z" fill="url(#k-metal-v)"/><path d="M-30 74 H30 L25 82 H-25 Z" fill="#7f8791"/>`, [0, -18, 0.7]],
    ['AC', `<rect x="-166" y="-92" width="332" height="112" rx="20" fill="url(#k-body)" stroke="#c5cbd3" stroke-width="2.5"/><path d="M-150 -10 H150" stroke="#c5cbd3" stroke-width="3"/><path d="M-140 0 H140 L128 16 H-128 Z" fill="#3a414b"/>
      <text x="124" y="-36" text-anchor="middle" fill="#2E9B47" style="font:800 27px Inter">24°</text><g class="hd-air" fill="none" stroke="#8ec5ff" stroke-width="7" stroke-linecap="round">${[-90, -30, 30, 90].map((x) => `<path d="M${x} 40 C${x - 24} 68 ${x + 14} 86 ${x - 14} 120"/>`).join('')}</g>`, [0, -44, 0.56]],
    ['Rice cooker', `<g class="hd-steam" fill="none" stroke="#c4ccd6" stroke-width="7" stroke-linecap="round"><path d="M-14 -112 q-11 -10 0 -20 q9 -9 0 -18"/><path d="M16 -112 q-11 -10 0 -20 q9 -9 0 -18"/></g>
      <path d="M-116 -30 C-112 -92 -60 -104 0 -104 C60 -104 112 -92 116 -30 Z" fill="url(#k-maroon)"/><path d="M-122 -30 H122 V78 Q122 114 86 114 H-86 Q-122 114 -122 78 Z" fill="url(#k-body-h)"/><rect x="-126" y="-38" width="252" height="15" rx="7" fill="url(#k-metal-v)"/>
      <rect x="-52" y="2" width="104" height="44" rx="8" fill="#22303a"/><text y="35" text-anchor="middle" fill="#a6f3c0" style="font:700 30px Inter">0:25</text><circle cx="-26" cy="76" r="13" fill="#F2A900"/><circle cx="26" cy="76" r="13" fill="#7f8791"/>`, [0, 32, 0.62]],
    ['Motor injeksi', `${wheel(-112, 44)}${wheel(118, 44)}<path d="M118 88 L88 -76" stroke="#6b737d" stroke-width="13" stroke-linecap="round"/><path d="M60 -92 L112 -84" stroke="#23272e" stroke-width="13" stroke-linecap="round"/>
      <path d="M-160 -4 C-140 -34 -86 -38 -40 -26 L-26 34 H34 L72 -66 C88 -74 104 -60 104 -42 L78 44 C72 62 60 68 40 68 H-52 C-60 34 -128 22 -160 -4 Z" fill="url(#k-maroon)"/><path d="M-150 -14 C-126 -48 -60 -52 -30 -40 L-34 -20 C-70 -30 -120 -28 -150 -14 Z" fill="#23272e"/>
      <path d="M96 -58 l20 7 l-7 24 l-15 -5 z" fill="#ffe08a"/><path d="M-160 -4 l-10 -2 l4 16 z" fill="#ff6b78"/><path d="M-60 92 H-170" stroke="url(#k-metal-v)" stroke-width="16" stroke-linecap="round"/><path d="M-60 92 H-170" stroke="#aab2bc" stroke-width="14" stroke-linecap="round"/>`, [-10, 20, 0.5]],
    ['Mesin cuci', `<rect x="-112" y="-134" width="224" height="268" rx="16" fill="url(#k-body-h)" stroke="#c5cbd3" stroke-width="2.5"/><path d="M-112 -84 H112" stroke="#c5cbd3" stroke-width="3"/><circle cx="-78" cy="-109" r="14" fill="url(#k-metal)"/><rect x="8" y="-124" width="86" height="30" rx="6" fill="#22303a"/><text x="51" y="-101" text-anchor="middle" fill="#8ec5ff" style="font:700 23px Inter">40:00</text>
      <circle cy="28" r="84" fill="url(#k-metal)"/><circle cy="28" r="68" fill="#24303c"/><g class="hd-drum" ><circle cy="28" r="60" fill="#3b83c4" opacity=".55"/><path d="M-46 28 A46 46 0 0 1 20 -14 M46 40 A48 48 0 0 1 -18 72" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/></g><path d="M-46 -4 A56 56 0 0 1 -8 -28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>`, [0, 26, 0.62]],
    ['Mesin CNC', `<rect x="-158" y="-100" width="316" height="222" rx="13" fill="url(#k-body)" stroke="#c5cbd3" stroke-width="2.5"/><rect x="-158" y="60" width="316" height="13" fill="#A31F34"/><rect x="-134" y="-78" width="190" height="122" rx="9" fill="#262c34"/><rect x="-126" y="-70" width="174" height="106" rx="5" fill="#3d4a59"/>
      <rect x="-58" y="-70" width="42" height="38" fill="url(#k-metal)"/><path class="hd-tool" d="M-45 -32 H-29 V4 H-45 Z" fill="url(#k-metal)"/><rect x="-92" y="8" width="112" height="28" fill="url(#k-metal-v)"/><rect x="78" y="-78" width="60" height="96" rx="7" fill="#262c34"/><rect x="85" y="-71" width="46" height="35" rx="3" fill="#2f82e6"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${86 + (i % 3) * 16}" y="${-27 + (i / 3 | 0) * 17}" width="11" height="11" rx="2" fill="#8b939d"/>`).join('')}
      <rect x="96" y="-142" width="16" height="42" fill="#8b939d"/><rect x="92" y="-160" width="24" height="16" fill="#e03445"/><rect x="92" y="-144" width="24" height="16" fill="#F2A900"/><rect x="92" y="-128" width="24" height="16" fill="#2E9B47"/>`, [0, 8, 0.62]],
    ['Robot industri', `<rect x="-84" y="98" width="168" height="30" rx="7" fill="#343a43"/><path d="M-52 98 L-38 46 H38 L52 98 Z" fill="#e8790c"/><g class="hd-arm"><path d="M0 44 L-42 -62" stroke="#c96305" stroke-width="54" stroke-linecap="round"/><path d="M0 44 L-42 -62" stroke="#ff9327" stroke-width="42" stroke-linecap="round"/>
      <g class="hd-arm2"><path d="M-42 -62 L76 -92" stroke="#c96305" stroke-width="44" stroke-linecap="round"/><path d="M-42 -62 L76 -92" stroke="#ff9327" stroke-width="33" stroke-linecap="round"/><path d="M76 -92 L104 -36" stroke="#4b5563" stroke-width="25" stroke-linecap="round"/><path d="M91 -32 V0 M119 -40 V-8" stroke="url(#k-metal)" stroke-width="10"/><path d="M91 -32 V0 M120 -42 V-8" stroke="#8b939d" stroke-width="10"/><circle cx="76" cy="-92" r="16" fill="#343a43"/></g><circle cx="-42" cy="-62" r="21" fill="#343a43"/></g><circle cy="46" r="24" fill="#343a43"/>`, [0, 22, 0.58]],
  ];
  const board = (x, y, s) => `<g class="hd-pcb" transform="translate(${x} ${y}) scale(${s})"><circle r="190" fill="url(#k-glow-b)" opacity=".55"/>
    <rect x="-150" y="-105" width="300" height="210" rx="14" fill="url(#k-pcb)" stroke="#5fd39a" stroke-width="3"/>
    <g fill="none" stroke="#6fe0a8" stroke-width="5" opacity=".75"><path d="M-54 -30 H-120 V-78 M-54 -10 H-134 M-54 20 H-112 V74 M54 -30 H96 V-80 M54 0 H134 M54 28 H104 V78 M-20 -54 V-92 M18 54 V92"/></g>
    <g class="hd-pulse" fill="none" stroke="#d9ecff" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 60"><path d="M-54 -30 H-120 V-78 M-54 -10 H-134 M54 -30 H96 V-80 M54 0 H134 M54 28 H104 V78"/></g>
    ${K.chip(0, 0, 104, '', 7)}<rect x="-132" y="50" width="34" height="18" rx="3" fill="#d8c39a"/><rect x="92" y="-96" width="34" height="18" rx="3" fill="#23272e"/><circle cx="118" cy="76" r="15" fill="#24427c" stroke="#d7dee9" stroke-width="3"/></g>`;

  Deck.register('hidup', {
    steps: 1,
    enter(el, c) {
      if (!c.svg) {
        const T = DEV.map(([n, art, b], i) => {
          const x = 120 + (i % 4) * 428, y = 186 + (i / 4 | 0) * 410;
          return `<g class="hd" data-click transform="translate(${x} ${y})"><rect class="hd-bg" width="396" height="384" rx="26"/>
            <g transform="translate(198 170)"><g class="hd-art"><g transform="translate(0 6) scale(.93)">${art}</g></g>${board(...b)}</g><text class="hd-n" x="198" y="354" text-anchor="middle">${n}</text></g>`;
        }).join('');
        c.svg = K.stage(el, `<defs><linearGradient id="hd-scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F6FD1"/><stop offset="1" stop-color="#7a2da8"/></linearGradient></defs><g transform="translate(0 -43)">${T}</g>`);
        c.t = [...c.svg.querySelectorAll('.hd')];
        c.t.forEach((g) => K.click(g, () => g.classList.toggle('x')));
      }
    },
    step(n, el, c) { c.t.forEach((g, i) => { g.style.setProperty('--d', i * 55 + 'ms'); g.classList.toggle('x', n > 0); }); },
  });

  /* ================= 3 · Awalnya hanya aliran muatan ================= */
  Deck.register('muatan', {
    enter(el, c) {
      if (c.svg) return;
      const X = [690, 1130, 1570], T = 250, B = 900, L = 260;
      const names = ['Cahaya', 'Panas', 'Gerak'];
      const load = [
        K.bulb(X[0], 610, 0.95),
        `<g class="ht" transform="translate(${X[1]} 610)"><ellipse class="ht-g" rx="230" ry="150" fill="url(#k-glow-r)" opacity="0"/>
          <path d="M-128 66 C-128 -20 -60 -74 40 -74 H98 C118 -74 128 -62 128 -44 V66 Z" fill="url(#k-body)" stroke="#aeb6c0" stroke-width="3"/><path d="M-60 -24 C-36 -46 -4 -52 34 -52 H74 V-18 H-66 Z" fill="#fff" stroke="#aeb6c0" stroke-width="3"/>
          <path d="M-36 -74 C-30 -122 20 -126 60 -122 C96 -120 116 -106 116 -74" fill="none" stroke="#A31F34" stroke-width="26" stroke-linecap="round"/><rect x="-140" y="62" width="276" height="22" rx="8" fill="url(#k-metal-v)"/><rect class="ht-p" x="-140" y="62" width="276" height="22" rx="8" fill="#ff4a2b" opacity="0"/>
          <g class="ht-w" fill="none" stroke="#ff7a4a" stroke-width="7" stroke-linecap="round" opacity="0"><path d="M-80 104 q-12 14 0 28 q12 14 0 26"/><path d="M0 104 q-12 14 0 28 q12 14 0 26"/><path d="M80 104 q-12 14 0 28 q12 14 0 26"/></g></g>`,
        `<g class="mo" transform="translate(${X[2]} 610)"><rect x="-118" y="86" width="236" height="20" rx="5" fill="#343a43"/><path d="M-70 60 L-88 90 H88 L70 60 Z" fill="#4a515b"/><circle r="104" fill="url(#k-metal-v)" stroke="#6b737d" stroke-width="3"/><circle r="88" fill="#2b3037"/>
          <g class="mo-f">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M-6 -12 C-34 -38 -26 -74 6 -80 C28 -74 26 -38 8 -12 Z" fill="#8ec5ff" stroke="#4E86C4" stroke-width="2.5"/>`).join('')}</g><circle r="19" fill="url(#k-metal)"/></g>`,
      ];
      c.svg = K.stage(el, `
        <rect class="plate-r" x="120" y="190" width="1680" height="800" rx="26"/>
        ${K.wire(`M${L} 470 V${T} H${X[2]} V400`, C.plus, 22)}${K.wire(`M${X[0]} ${T} V400`, C.plus, 22)}${K.wire(`M${X[1]} ${T} V400`, C.plus, 22)}
        ${X.map((x, i) => K.wire(`M${x} 470 V${[540, 500, 510][i]}`, C.plus, 22) + K.wire(`M${x} ${[736, 690, 712][i]} V${B}`, C.minus, 22)).join('')}
        ${K.wire(`M${L} 712 V${B} H${X[2]}`, C.minus, 22)}
        ${X.slice(0, 2).map((x) => `<circle cx="${x}" cy="${T}" r="15" fill="#9e1a2b"/><circle cx="${x}" cy="${B}" r="15" fill="#333a44"/>`).join('')}
        <g class="fl"></g>${K.battery(L, 590, 1.05, '+  −')}
        ${load.join('')}
        ${X.map((x, i) => `<g class="sw" data-click data-i="${i}" transform="translate(${x} 435)"><rect x="-70" y="-62" width="140" height="124" fill="transparent"/><path class="sw-l" d="M0 38 V-38" stroke="url(#k-metal)" stroke-width="16" stroke-linecap="round"/><path class="sw-l" d="M0 38 V-38" stroke="#9aa2ac" stroke-width="15" stroke-linecap="round"/><circle cy="-38" r="13" fill="#343a43"/><circle cy="38" r="13" fill="#343a43"/></g>
          ${K.lbl(x + (i === 1 ? 170 : 160), 840, names[i], { s: 44, w: 750, a: 'start', x: `class="mu-n" data-i="${i}"` }).replace(`x="${x + (i === 1 ? 170 : 160)}"`, `x="${x + 40}"`)}`).join('')}`, 'Awalnya hanya aliran muatan listrik');
      const s = c.svg, q = (z) => s.querySelector(z);
      c.on = [1, 1, 1]; c.v = [0, 0, 0]; c.a = 0;
      const par = q('.fl');
      c.fl = X.map((x, i) => [new K.Flow(s, `M${L} 470 V${T} H${x} V${[540, 500, 510][i]}`, { parent: par, gap: 96, r: 9, phase: i * 32 }), new K.Flow(s, `M${x} ${[736, 690, 712][i]} V${B} H${L} V712`, { parent: par, gap: 96, r: 9, phase: i * 32, end: true })]);
      c.sw = [...s.querySelectorAll('.sw')]; c.n = [...s.querySelectorAll('.mu-n')];
      c.sw.forEach((g, i) => K.click(g, () => { c.on[i] ^= 1; }));
      Object.assign(c, { b: q('.k-bulb'), hg: q('.ht-g'), hp: q('.ht-p'), hw: q('.ht-w'), f: q('.mo-f') });
    },
    frame(t, dt, el, c) {
      c.on.forEach((o, i) => {
        c.v[i] = K.toward(c.v[i], o, dt, [14, 1.6, 2.2][i]);
        c.sw[i].querySelectorAll('.sw-l').forEach((l) => { l.style.transform = `rotate(${o ? 0 : 38}deg)`; });
        c.fl[i].forEach((f) => f.move(dt, o ? 190 : 0, o ? 1 : 0));
        c.n[i].setAttribute('opacity', o ? 1 : 0.3);
      });
      K.setBulb(c.b, c.v[0]);
      c.hg.setAttribute('opacity', c.v[1] * 0.7); c.hp.setAttribute('opacity', c.v[1] * 0.85); c.hw.setAttribute('opacity', c.v[1]); c.hw.setAttribute('transform', `translate(0 ${3 * Math.sin(t * 4)})`);
      c.a = (c.a + dt * 620 * c.v[2]) % 360; c.f.setAttribute('transform', `rotate(${c.a})`);
    },
  });

  /* ================= 4 · Sekarang listrik bisa menghitung → mengontrol → komputer (satu chip yang sama) ================= */
  // the same chip, three jobs: hitung → lengan robot → komputer (AI is only one window of the computer)
  const CAN = ['menghitung', 'mengontrol lengan robot', 'menjalankan komputer'], EXP = '128 × 47', KEYS = [...'789÷456×123−0.=+'];
  const BR = ['#D7263D', '#F2A900', '#2E9B47', '#1F6FD1'], bricks = () => Array.from({ length: 32 }, (_, i) => ({ x: 24 + (i % 8) * 77, y: 40 + (i / 8 | 0) * 38, on: 1 }));
  const calcH = `<div class="cd-d"></div><div class="cd-k">${KEYS.map((k) => `<i data-k="${k}">${k}</i>`).join('')}</div>`;
  const gameH = `<svg x="304" y="42" width="292" height="221" viewBox="0 0 660 500"><rect width="660" height="500" fill="#101826"/>${bricks().map((b, i) => `<rect class="bk" x="${b.x}" y="${b.y}" width="69" height="30" rx="6" fill="${BR[i / 8 | 0]}"/>`).join('')}<rect class="pd" y="446" width="140" height="18" rx="9" fill="#e9edf2"/><circle class="bl" r="13" fill="#fff"/></svg>`;
  /* lengan robot: two links solved from the gripper position, stacking boxes */
  const SH = [540, 306], LK = 240, BOX = 64, FL = 410;
  const boxG = (c) => `<g class="${c}"><rect x="-32" y="-32" width="64" height="64" rx="5" fill="#d9a566" stroke="#b27f42" stroke-width="2.5"/><rect x="-9" y="-32" width="18" height="64" fill="#efcf9f"/><path d="M12 18 h12 M12 10 h12" stroke="#8d6230" stroke-width="3.5"/></g>`;
  const link = (c, w) => `<g class="${c}"><path d="M0 0 H${LK}" stroke="#c96305" stroke-width="${w}" stroke-linecap="round"/><path d="M0 0 H${LK}" stroke="#ff9327" stroke-width="${w - 10}" stroke-linecap="round"/><path d="M34 ${-w / 5} H${LK - 34}" stroke="#ffc07f" stroke-width="6" stroke-linecap="round"/></g>`;
  const joint = (r) => `<circle r="${r}" fill="url(#k-dark)"/><circle r="${r * 0.52}" fill="url(#k-metal)"/>`;
  const armH = `<svg viewBox="0 0 660 500"><rect width="660" height="500" fill="#eef2f7"/><rect y="${FL + 32}" width="660" height="60" fill="#d5dce5"/>
    <rect x="-20" y="${FL}" width="214" height="26" rx="13" fill="#343a43"/><g class="blt">${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 34 - 34}" y="${FL + 4}" width="16" height="4" rx="2" fill="#7f8791"/>`).join('')}</g>${[20, 96, 172].map((x) => `<circle cx="${x}" cy="${FL + 13}" r="8" fill="#aab2bc"/>`).join('')}<path d="M40 ${FL + 26} V${FL + 34} M150 ${FL + 26} V${FL + 34}" stroke="#343a43" stroke-width="12"/>
    <path d="M280 ${FL + 5} H410" stroke="#b27f42" stroke-width="10"/><path d="M292 ${FL + 10} V${FL + 32} M345 ${FL + 10} V${FL + 32} M398 ${FL + 10} V${FL + 32}" stroke="#8d6230" stroke-width="14"/>
    ${[0, 1, 2].map(() => boxG('stk')).join('')}${boxG('nxt')}${boxG('cry')}
    <g fill="none"><rect x="466" y="${FL + 12}" width="148" height="22" rx="5" fill="#343a43"/><path d="M484 ${FL + 12} L508 316 H572 L596 ${FL + 12} Z" fill="#e8790c"/><path d="M500 ${FL + 12} L518 330 H534 L522 ${FL + 12} Z" fill="#ffab57"/>
    <g class="grp"><path d="M0 0 V26" stroke="#4b5563" stroke-width="26" stroke-linecap="round"/><rect x="-40" y="24" width="80" height="15" rx="6" fill="#343a43"/><path class="fgl" d="M0 38 V66" stroke="#8b939d" stroke-width="11" stroke-linecap="round"/><path class="fgr" d="M0 38 V66" stroke="#8b939d" stroke-width="11" stroke-linecap="round"/></g>
    ${link('lk2', 44)}${link('lk1', 56)}<g transform="translate(${SH})">${joint(34)}</g><g class="elb">${joint(27)}</g><g class="wri">${joint(20)}</g></g></svg>`;
  const KY = [[0, 130, 200], [0.6, 130, 296], [0.8, 130, 296], [1.35, 130, 200], [2.15, 345, 110], [2.75, 345, 0], [2.95, 345, 0], [3.45, 345, 110], [4.2, 130, 200]]; // y = 0: top of the stack
  /* komputer: many programs at once, windows open one by one */
  const win = (x, y, w, h, name, body) => `<g class="wn4" opacity="0"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fff" stroke="#0b1220" stroke-opacity=".25" stroke-width="2"/><path d="M${x} ${y + 34} V${y + 12} Q${x} ${y} ${x + 12} ${y} H${x + w - 12} Q${x + w} ${y} ${x + w} ${y + 12} V${y + 34} Z" fill="#e5e9ef"/><text x="${x + 14}" y="${y + 25}" fill="#1F2328" style="font:700 21px Inter">${name}</text>${body}</g>`;
  const ASK = 'Kenapa pabrik pakai 3 fasa?', ANS = 'Karena dayanya lebih stabil.', BAR = [46, 74, 60, 104, 128];
  const pcH = `<svg viewBox="0 0 660 500"><rect width="660" height="500" fill="#eef2f7"/><path d="M280 430 H380 L394 474 H266 Z" fill="url(#k-metal-v)"/><rect x="220" y="470" width="220" height="14" rx="7" fill="#8b939d"/><rect x="14" y="14" width="632" height="424" rx="22" fill="#23272e"/><rect x="28" y="28" width="604" height="396" rx="10" fill="#2b5c94"/>
    ${win(42, 42, 244, 232, 'Tabel', `<path d="M60 248 H268" stroke="#9aa2ac" stroke-width="3"/>${BAR.map((h, i) => `<rect class="br4" x="${66 + i * 41}" width="28" rx="4" fill="${i === 4 ? '#A31F34' : '#7ba7e0'}"/>`).join('')}`)}
    ${win(302, 42, 316, 232, 'Game', gameH.replace('x="304" y="42" width="292" height="221"', 'x="332" y="80" width="256" height="190"'))}
    ${win(42, 288, 576, 124, 'AI', `<text class="q4" x="60" y="354" fill="#A31F34" style="font:700 27px Inter"></text><text class="a4" x="60" y="394" fill="#1F2328" style="font:600 27px Inter"></text>`)}</svg>`;
  Deck.register('cerdas', {
    steps: 2,
    step(n, el, c) { c.n = n; c.restart(); },
    enter(el, c) {
      if (!c.svg) {
        c.svg = K.stage(el, `
          ${K.wire('M330 640 H640', '#30353c', 26)}
          <g class="fl"></g>
          <g transform="translate(230 640)" filter="url(#k-sh)"><rect x="-120" y="-120" width="240" height="240" rx="34" fill="url(#k-body)" stroke="#d3d8de" stroke-width="2"/><circle r="86" fill="#eceff2" stroke="#c5cbd3" stroke-width="3"/><circle r="72" fill="#dfe3e8"/><circle cx="-28" r="11" fill="#23272e"/><circle cx="28" r="11" fill="#23272e"/><rect x="-16" y="-84" width="32" height="15" rx="4" fill="url(#k-metal-v)"/><rect x="-16" y="69" width="32" height="15" rx="4" fill="url(#k-metal-v)"/></g>
          <g transform="translate(230 640)"><circle r="66" fill="url(#k-dark)"/><circle r="50" fill="none" stroke="#5a626d" stroke-width="3" opacity=".7"/><rect x="40" y="-24" width="66" height="48" rx="14" fill="url(#k-dark)"/></g>
          <circle class="cg" cx="800" cy="640" r="330" fill="url(#k-glow-b)" opacity=".3"/>
          <g fill="none" stroke-width="7" stroke-linecap="round"><g stroke="#d9dee5">${[-90, -45, 0, 45, 90].map((d) => `<path d="M960 ${640 + d} H1010 L1050 ${640 + d * 1.9} H1120"/>`).join('')}</g><g class="cp" stroke="#2f82e6" stroke-dasharray="26 150">${[-90, -45, 0, 45, 90].map((d, i) => `<path style="animation-delay:${-i * 0.37}s" d="M960 ${640 + d} H1010 L1050 ${640 + d * 1.9} H1120"/>`).join('')}</g></g>
          <g filter="url(#k-sh)">${K.chip(800, 640, 260, '', 9)}</g><g class="die">${Array.from({ length: 36 }, (_, i) => `<rect x="${722 + (i % 6) * 26.4}" y="${562 + (i / 6 | 0) * 26.4}" width="22" height="22" rx="4" fill="#2f82e6" opacity=".15"/>`).join('')}</g>`, 'Sekarang listrik bisa menghitung');
        el.querySelector('.mount').insertAdjacentHTML('beforeend', `<div class="ai cd cd-calc">${calcH}</div>${[armH, pcH].map((h) => `<div class="ai cd cd-full">${h}</div>`).join('')}<div class="ctl" style="right:120px; top:70px"><button class="ibtn" aria-label="Ulangi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/></svg></button></div>`);
        c.fl = new K.Flow(c.svg, 'M352 640 H672', { parent: c.svg.querySelector('.fl'), gap: 46, r: 9 });
        c.die = [...c.svg.querySelectorAll('.die rect')]; c.cp = c.svg.querySelector('.cp'); c.cg = c.svg.querySelector('.cg');
        const b = el.querySelector('.ibtn'); K.click(b, () => { c.restart(); b.blur(); });
        const q = (z) => el.querySelector(z), qa = (z) => [...el.querySelectorAll(z)];
        c.pn = qa('.cd'); c.dd = q('.cd-d'); c.ks = qa('.cd-k i'); c.bk = qa('.bk'); c.pd = q('.pd'); c.bl = q('.bl'); c.w4 = qa('.wn4'); c.br = qa('.br4'); c.q4 = q('.q4'); c.a4 = q('.a4');
        ['nxt', 'cry', 'grp', 'fgl', 'fgr', 'lk1', 'lk2', 'elb', 'wri', 'blt'].forEach((k) => { c[k] = q('.' + k); }); c.stk = qa('.stk');
        c.restart = () => { c.t = 0; el.querySelector('h2').innerHTML = `Sekarang listrik bisa <span style="color:${K.COL.maroon}">${CAN[c.n]}</span>`; c.pn.forEach((d, i) => d.classList.toggle('on', i === c.n)); c.g = { b: bricks(), x: 330, y: 400, vx: 250, vy: -400, p: 330 }; };
      }
      c.n = c.n || 0; c.restart();
    },
    frame(t, dt, el, c) {
      c.t += dt;
      let busy = false;
      if (c.n === 0) { // calculator
        const seq = [...EXP.replace(/ /g, ''), '='], k = Math.floor((c.t - 0.7) / 0.42), done = c.t > 0.7 + seq.length * 0.42 + 0.35, on = k >= 0 && k < seq.length && (c.t - 0.7) % 0.42 < 0.24 ? seq[k] : '';
        busy = c.t > 0.7 && !done; c.dd.innerHTML = done ? `<small>${EXP}</small>6016` : (seq.slice(0, Math.max(0, Math.min(k + 1, 6))).join('').replace('×', ' × ') || '0'); c.ks.forEach((i) => i.classList.toggle('dn', i.dataset.k === on));
      } else if (c.n === 1) { // robot arm
        busy = true; const T = 4.2, u = c.t % T, cy = c.t / T | 0, k = cy % 3, top = FL - BOX * (k + 1) - 50, i = KY.findIndex((q, j) => u < KY[j + 1][0]), a = KY[i], b = KY[i + 1], e = K.ease((u - a[0]) / (b[0] - a[0])), Y = (q) => q[2] || top, L = Deck.util.lerp;
        const x = L(a[1], b[1], e), y = L(Y(a), Y(b), e), dx = x - SH[0], dy = y - SH[1], d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, LK * LK - d * d / 4)), ex = SH[0] + dx / 2 - dy / d * h, ey = SH[1] + dy / 2 + dx / d * h, deg = (p, q) => Math.atan2(p, q) * 180 / Math.PI, tr = (n, X, Y2, R = 0) => n.setAttribute('transform', `translate(${X.toFixed(1)} ${Y2.toFixed(1)}) rotate(${R.toFixed(2)})`);
        tr(c.lk1, ...SH, deg(ey - SH[1], ex - SH[0])); tr(c.lk2, ex, ey, deg(y - ey, x - ex)); tr(c.elb, ex, ey); tr(c.wri, x, y); tr(c.grp, x, y);
        const held = u > 0.7 && u < 2.85, gp = u < 0.6 || u > 2.95 ? 1 : u < 0.7 ? 1 - (u - 0.6) / 0.1 : u > 2.85 ? (u - 2.85) / 0.1 : 0, fx = 37 + 9 * gp; tr(c.fgl, -fx, 0); tr(c.fgr, fx, 0);
        c.cry.setAttribute('opacity', held ? 1 : 0); tr(c.cry, x, y + 82); const mv = Math.max(0, Math.min(1, (u - 2.7) / 1.3)); tr(c.nxt, u < 0.75 ? 130 : L(-60, 130, mv), FL - 32); c.nxt.setAttribute('opacity', u >= 0.75 && u < 2.7 || u < 0.75 && held ? 0 : 1); tr(c.blt, mv * 190 % 34, 0);
        c.stk.forEach((s, j) => { tr(s, 345, FL - 32 - BOX * j); s.setAttribute('opacity', j < k || (j === k && u >= 2.85) ? 1 : k === 0 && cy ? Math.max(0, 1 - u / 0.4) : 0); });
      } else { // computer: table, game, AI
        const o = c.t - 0.5; c.w4.forEach((n, i) => { const v = K.ease((o - i * 1.3) / 0.35); n.setAttribute('opacity', v); n.setAttribute('transform', `translate(0 ${(18 * (1 - v)).toFixed(1)})`); }); c.br.forEach((n, i) => { const h = Math.max(1, BAR[i] * 1.22 * K.ease((o - 0.3 - i * 0.12) / 0.6)); n.setAttribute('height', h); n.setAttribute('y', 247 - h); });
        const nq = Math.max(0, (o - 3) * 24 | 0); c.q4.textContent = ASK.slice(0, nq); c.a4.textContent = ANS.slice(0, Math.max(0, (o - 5) * 24 | 0));
        busy = true; const g = c.g; g.x += g.vx * dt; g.y += g.vy * dt; if (g.x < 13) { g.x = 13; g.vx = Math.abs(g.vx); } if (g.x > 647) { g.x = 647; g.vx = -Math.abs(g.vx); } if (g.y < 13) { g.y = 13; g.vy = Math.abs(g.vy); }
        const h = g.b.find((b) => b.on && g.x > b.x - 11 && g.x < b.x + 80 && g.y > b.y - 11 && g.y < b.y + 41); if (h) { h.on = 0; g.vy *= -1; }
        g.p += Math.max(-560 * dt, Math.min(560 * dt, g.x + 46 * Math.sin(c.t * 2.1) - g.p)); g.p = Math.max(72, Math.min(588, g.p)); if (g.vy > 0 && g.y > 433) { g.y = 433; g.vy = -Math.abs(g.vy); g.vx = Math.max(-380, Math.min(380, (g.x - g.p) * 5 + g.vx * 0.55)); }
        if (g.b.every((b) => !b.on)) g.b = bricks(); g.b.forEach((b, i) => c.bk[i].setAttribute('opacity', b.on)); c.pd.setAttribute('x', g.p - 70); c.bl.setAttribute('cx', g.x); c.bl.setAttribute('cy', g.y);
      }
      c.p = K.toward(c.p || 0, busy ? 1 : 0.12, dt, 5);
      c.fl.move(dt, 90 + 200 * c.p, 1); c.cp.setAttribute('opacity', c.p); c.cg.setAttribute('opacity', 0.25 + 0.6 * c.p);
      if ((c.k = (c.k || 0) + dt) > 0.07) { c.k = 0; c.die.forEach((r) => r.setAttribute('opacity', Math.random() < 0.15 + 0.5 * c.p ? 0.35 + 0.6 * Math.random() * (0.3 + c.p) : 0.12)); }
    },
  });

  /* ================= 6 · Definisi ================= */
  const WORD = 'HAI', BITS = [...WORD].map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0')).join('');
  Deck.register('definisi', {
    enter(el, c) {
      if (!c.svg) {
        const tube = (y) => `<rect x="330" y="${y - 46}" width="1010" height="92" rx="46" fill="#fbf3ea" stroke="#d9a777" stroke-width="5"/><rect x="352" y="${y - 38}" width="966" height="14" rx="7" fill="#fff" opacity=".9"/>`;
        c.svg = K.stage(el, `
          <rect class="plate-r" x="120" y="330" width="1680" height="300" rx="26"/><rect class="plate-r" x="120" y="660" width="1680" height="330" rx="26"/>
          ${tube(500)}${tube(840)}<g class="fa"></g><g class="fb"></g>
          ${K.lbl(160, 392, 'Listrik', { s: 36, w: 700, a: 'start' })}${K.lbl(160, 724, 'Elektronika', { s: 36, w: 700, a: 'start' })}
          ${K.wire('M200 500 H330', C.plus, 20)}${K.wire('M200 840 H330', C.plus, 20)}${K.wire('M1340 500 H1450 V566 H1480', C.plus, 16)}${K.wire('M1340 840 H1420', C.plus, 16)}
          ${[500, 840].map((y) => `<g transform="translate(206 ${y})"><rect x="-46" y="-46" width="92" height="92" rx="16" fill="url(#k-dark)"/><text y="19" text-anchor="middle" fill="#fff" style="font:750 54px Inter">+</text></g>`).join('')}
          ${K.bulb(1500, 470, 0.62)}${K.lbl(1600, 516, 'Energi', { s: 46, w: 800, a: 'start', c: '#b87a00' })}
          <g transform="translate(1420 762)"><rect width="340" height="156" rx="18" fill="url(#k-dark)"/><rect x="14" y="14" width="312" height="128" rx="9" fill="#10243d"/><text class="wd" x="170" y="108" text-anchor="middle" fill="#8ec5ff" style="font:800 88px Inter;letter-spacing:.12em"></text></g>
          ${K.lbl(1590, 966, 'Informasi', { s: 40, w: 800, c: C.sig })}`);
        el.querySelector('.mount').insertAdjacentHTML('beforeend', '<p class="say">Elektronika adalah cabang ilmu fisika yang mempelajari<br>cara <b>mengatur aliran listrik</b> untuk mengolah <b>informasi</b>.</p>');
        const s = c.svg;
        c.fl = new K.Flow(s, 'M345 500 H1325', { parent: s.querySelector('.fa'), gap: 50, r: 13 });
        c.b = s.querySelector('.k-bulb'); c.wd = s.querySelector('.wd');
        const g = s.querySelector('.fb'); c.bits = [...BITS].map((b) => { const n = document.createElementNS(K.NS, 'g'); n.innerHTML = (b === '1' ? '<circle cx="-21" r="13" fill="url(#k-dots)"/><circle cx="8" r="13" fill="url(#k-dots)"/><circle cx="37" r="13" fill="url(#k-dots)"/>' : '') + `<text x="8" y="94" text-anchor="middle" fill="${b === '1' ? C.sig : '#9aa2ac'}" style="font:750 38px Inter">${b}</text>`; g.appendChild(n); return n; });
      }
      c.x = 0;
    },
    frame(t, dt, el, c) {
      c.fl.move(dt, 170, 1); K.setBulb(c.b, 1);
      c.x += dt * 290; const W = 100, span = 24 * W + 1500; if (c.x > span) c.x = 0;
      let done = 0;
      c.bits.forEach((n, i) => { const x = 380 + c.x - i * W, a = Math.max(0, Math.min(1, (x - 372) / 30, (1300 - x) / 30)); if (x > 1300) done++; n.setAttribute('transform', `translate(${K.f1(x)} 840)`); n.setAttribute('opacity', a); });
      const w = WORD.slice(0, done / 8 | 0); if (c.wd.textContent !== w) c.wd.textContent = w;
    },
  });
})();
