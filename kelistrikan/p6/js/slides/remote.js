/* Slides 7–8 · Remote AC in 3D (one scene, two slides).
   Local axes: x = width, y = length (LED at +y), z = out of the front.
   Based on TI's AC-remote reference design (chip behind the LCD, driver
   transistor next to the IR LED). Layout simplified for teaching.
   #remote : 0 = whole (drag to turn, click + / −), step 1 = exploded, click a part.
   #sinyal : the bare board; click the + key (or press →) and follow the signal. */
(function () {
  const W = 1920, H = 1080, { slab, box, cyl, at, tex, std, rr, mesh } = T3;
  const KEYS = [
    { k: 'pwr', x: -0.66, y: 0.42, w: 0.46, h: 0.46, r: 0.23, c: 0xd8433f, t: '⏻' }, { k: 'mode', x: 0.66, y: 0.42, w: 0.46, h: 0.46, r: 0.23, c: 0x6f7883, t: 'MODE' },
    { k: 'up', x: 0, y: 0.18, w: 0.62, h: 0.5, r: 0.16, c: 0xf6f7f8, t: '+' }, { k: 'dn', x: 0, y: -0.46, w: 0.62, h: 0.5, r: 0.16, c: 0xf6f7f8, t: '−' },
    { k: 'fan', x: -0.66, y: -0.46, w: 0.46, h: 0.34, r: 0.12, c: 0xc9ced5, t: 'FAN' }, { k: 'swg', x: 0.66, y: -0.46, w: 0.46, h: 0.34, r: 0.12, c: 0xc9ced5, t: 'SWING' },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'x' + i, x: -0.66 + (i % 3) * 0.66, y: -1.22 - (i / 3 | 0) * 0.56, w: 0.46, h: 0.3, r: 0.11, c: 0xc9ced5, t: ['TIMER', 'SLEEP', 'TURBO', 'ECO', 'LIGHT', 'CLOCK'][i] })),
  ];
  const LAY = { back: [-0.42, -1.8], batt: [-0.2, -1.2], board: [-0.07, 0], pad: [0.02, 1.6], front: [0, 2.8] }; // z when closed, z when only the board is left
  let S = null;

  function drawLCD(g, w, h, temp) {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#c9d8c4'); q.addColorStop(1, '#aebfa8'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = g.strokeStyle = '#1d2a22'; g.lineCap = 'round';
    g.save(); g.translate(92, 92); g.lineWidth = 9; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -46); g.moveTo(-13, -38); g.lineTo(0, -25); g.lineTo(13, -38); g.stroke(); } g.restore();
    g.font = '700 46px Inter'; g.fillText('DINGIN', 160, 108);
    g.font = '800 250px "JetBrains Mono", Menlo, monospace'; g.textAlign = 'center'; g.fillText(temp, w * 0.43, 370); g.font = '700 76px Inter'; g.fillText('°C', w * 0.84, 240); g.textAlign = 'left';
    [22, 40, 58, 76].forEach((b, i) => { g.globalAlpha = i < 3 ? 1 : 0.18; g.fillRect(70 + i * 36, 498 - b, 24, b); }); g.globalAlpha = 1; g.font = '650 40px Inter'; g.fillText('KIPAS', 230, 494);
  }

  function pcbTex() {
    return tex(1000, 2850, (g, w, h) => {
      const X = (x) => (x + 1) * 500, Y = (y) => (2.85 - y) * 500;
      const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#1c7549'); q.addColorStop(1, '#125a38'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.lineJoin = g.lineCap = 'round';
      const tr = (pts, lw = 9, c = '#2f9c67') => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); };
      const via = (x, y) => { g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(X(x), Y(y), 13, 0, 7); g.fill(); g.fillStyle = '#0d3b25'; g.beginPath(); g.arc(X(x), Y(y), 5, 0, 7); g.fill(); };
      // key matrix columns / rows running up to the chip
      KEYS.forEach((k, i) => { const cx = -0.36 + i * 0.065, e = k.x < 0 ? -0.33 : k.x > 0 ? 0.33 : (i % 2 ? 0.37 : -0.37); tr([[k.x, k.y], [e + (i % 3) * 0.02, k.y + 0.05], [e + (i % 3) * 0.02, 0.86], [cx, 1.0], [cx, 1.2]], 7); via(e + (i % 3) * 0.02, k.y + 0.05); });
      for (let i = 0; i < 8; i++) { const y = 1.24 + i * 0.09; tr([[-0.45, y], [-0.62 - i * 0.03, y], [-0.72 - (i % 4) * 0.05, y + (i > 3 ? 0.16 : -0.12)], [-0.72 - (i % 4) * 0.05, y + (i > 3 ? 0.36 : -0.3)]], 6); tr([[0.45, y], [0.62, y], [0.7 + (i % 4) * 0.05, y + (i > 3 ? 0.14 : -0.1)], [0.7 + (i % 4) * 0.05, y + (i > 3 ? 0.3 : -0.26)]], 6); }
      tr([[-0.92, -2.7], [-0.92, 2.1], [-0.75, 2.3]], 22, '#2f9c67'); tr([[0.92, -2.7], [0.92, 2.2], [0.72, 2.42]], 22, '#2f9c67');
      tr([[0.72, 2.42], [0.5, 2.5]], 12); for (let i = 0; i < 6; i++) { via(-0.8 + i * 0.32, -2.15); }
      // gold comb contacts under every key
      KEYS.forEach((k) => { const cw = k.w * 500 * 0.86, ch = k.h * 500 * 0.8, x0 = X(k.x) - cw / 2, y0 = Y(k.y) - ch / 2; g.fillStyle = '#0f4a2e'; g.beginPath(); g.roundRect(x0 - 8, y0 - 8, cw + 16, ch + 16, 18); g.fill(); g.fillStyle = '#e2bd62'; const n = Math.round(cw / 22); g.fillRect(x0, y0, cw, 9); g.fillRect(x0, y0 + ch - 9, cw, 9); for (let i = 0; i < n; i++) { g.fillRect(x0 + i * cw / n + 4, i % 2 ? y0 : y0 + 18, 9, ch - 18); } });
      // LCD pads
      g.fillStyle = '#e2bd62'; for (let i = 0; i < 30; i++) g.fillRect(X(-0.75) + i * 25.5, Y(2.24), 14, 34);
      g.fillStyle = '#e9f3ec'; g.font = '600 34px Inter'; [['U1', -0.6, 1.98], ['Q1', 0.62, 2.62], ['C1', -0.92, 2.66], ['X1', 0.8, 0.9], ['D1', 0.16, 2.62]].forEach(([t, x, y]) => g.fillText(t, X(x), Y(y)));
      g.font = '600 30px Inter'; g.globalAlpha = 0.75; g.fillText('+', X(-0.97), Y(-2.45)); g.fillText('−', X(0.9), Y(-2.45));
    });
  }

  function build() {
    const layer = document.getElementById('remote-layer');
    const { r, scene } = T3.make(layer, W, H);
    const cam = new THREE.PerspectiveCamera(24, W / H, 0.5, 80); cam.position.set(0, 0, 21);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bac3, 0.18));
    const sun = new THREE.DirectionalLight(0xffffff, 0.62); sun.position.set(-5, 9, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 34 }); scene.add(sun);
    const G = new THREE.Group(); scene.add(G);
    const L = {}; Object.keys(LAY).forEach((k) => { L[k] = new THREE.Group(); L[k].userData.k = k; G.add(L[k]); });
    const PL = { envMapIntensity: 0.36 }, MT = { envMapIntensity: 1.1 };

    /* back shell: floor + wall */
    const shell = std(0xd3d7dd, 0.42, 0, PL), shell2 = std(0xc3c8cf, 0.5, 0, PL);
    L.back.add(slab(2.4, 6.3, 0.1, 0.42, shell, 0.045));
    L.back.add(at(slab(2.4, 6.3, 0.4, 0.42, shell, 0.03, [{ x: 0, y: 0, w: 2.14, h: 6.04, r: 0.3 }]), 0, 0, 0.04));
    [-0.27, 0.27].forEach((x) => { L.back.add(at(box(0.05, 2.15, 0.2, shell2), x * 2 + (x > 0 ? 0.02 : -0.02), -1.6, 0.18)); });
    L.back.add(at(box(1.2, 0.06, 0.24, shell2), 0, -0.52, 0.18), at(box(1.2, 0.06, 0.24, shell2), 0, -2.68, 0.18), at(box(2.0, 0.05, 0.16, shell2), 0, 0.9, 0.16));
    [[-0.9, 2.75], [0.9, 2.75], [-0.9, -2.8], [0.9, -2.8]].forEach(([x, y]) => { const p = cyl(0.1, 0.12, 0.34, shell2, 24); p.rotation.x = Math.PI / 2; L.back.add(at(p, x, y, 0.22)); });

    /* 2 × AAA */
    const wrap = (flip) => tex(1024, 512, (g, w, h) => { g.fillStyle = '#23272e'; g.fillRect(0, 0, w, h); g.fillStyle = '#c87533'; g.fillRect(0, flip ? h * 0.72 : 0, w, h * 0.28); g.fillStyle = '#fff'; g.font = '800 88px Inter'; g.textAlign = 'center'; [0.1, 0.35, 0.6, 0.85].forEach((u) => { g.save(); g.translate(w * u, h * (flip ? 0.38 : 0.62)); g.rotate(-Math.PI / 2); g.fillText('AAA', 0, 30); g.restore(); }); });
    [-0.27, 0.27].forEach((x, i) => {
      const b = new THREE.Group(), t = wrap(!!i); b.add(cyl(0.235, 0.235, 1.86, std(0xffffff, 0.38, 0.25, { map: t, envMapIntensity: 0.7 }), 48));
      const st = std(0xd5dadf, 0.25, 0.95, MT), up = i ? -1 : 1; b.add(at(cyl(0.22, 0.22, 0.03, st), 0, 0.94, 0), at(cyl(0.22, 0.22, 0.03, st), 0, -0.94, 0), at(cyl(0.085, 0.085, 0.08, st), 0, 0.98 * up, 0)); L.batt.add(at(b, x, -1.6, 0));
    });

    /* board */
    const B = L.board, steel = std(0xc9ced5, 0.28, 0.95, MT), black = std(0x1d2025, 0.55, 0.05, { envMapIntensity: 0.5 });
    const pcbSide = std(0x155c3a, 0.6), face = new THREE.Mesh(new THREE.ShapeGeometry(rr(2, 5.7, 0.14), 12), std(0xffffff, 0.45, 0.05, { map: pcbTex(), envMapIntensity: 0.35 }));
    { const uv = face.geometry.attributes.uv, ps = face.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 1) / 2, (ps.getY(i) + 2.85) / 5.7); }
    face.receiveShadow = true; face.position.z = 0.003; B.add(at(slab(2, 5.7, 0.07, 0.14, pcbSide, 0.008), 0, 0, -0.07), face);
    const chip = new THREE.Group(); chip.add(at(slab(0.86, 0.86, 0.13, 0.03, black, 0.018), 0, 0, 0.035));
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshBasicMaterial({ transparent: true, map: tex(512, 512, (g) => { g.fillStyle = '#aab2bc'; g.textAlign = 'center'; g.save(); g.translate(256, 256); g.rotate(-Math.PI / 2); g.font = '700 66px Inter'; g.fillText('MIKRO-', 0, -14); g.fillText('KONTROLER', 0, 62); g.restore(); g.beginPath(); g.arc(50, 50, 22, 0, 7); g.fillStyle = '#3a414b'; g.fill(); }) })); lab.position.z = 0.167; chip.add(lab);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) { const p = new THREE.Group(), u = -0.36 + i * 0.0655; p.add(at(box(0.03, 0.06, 0.018, steel), u, 0.455, 0.09), at(box(0.03, 0.018, 0.085, steel), u, 0.487, 0.05), at(box(0.03, 0.06, 0.016, steel), u, 0.52, 0.012)); p.rotation.z = s * Math.PI / 2; chip.add(p); }
    B.add(at(chip, 0, 1.55, 0));
    const smd = (x, y, rot, c) => { const g = new THREE.Group(); g.add(at(box(0.13, 0.085, 0.05, std(c, 0.5)), 0, 0, 0.028), at(box(0.035, 0.09, 0.054, steel), -0.066, 0, 0.028), at(box(0.035, 0.09, 0.054, steel), 0.066, 0, 0.028)); g.rotation.z = rot; B.add(at(g, x, y, 0)); };
    [[-0.72, 1.05, 0, 0xc6a77a], [-0.72, 0.92, 0, 0xc6a77a], [0.72, 2.36, 0.0, 0x1d2025], [0.12, 2.38, 1.57, 0x1d2025], [-0.35, 2.34, 0, 0xc6a77a], [0.5, 1.02, 0, 0x1d2025], [-0.8, 2.05, 1.57, 0x1d2025]].forEach((a) => smd(...a));
    const xt = slab(0.34, 0.15, 0.13, 0.075, steel, 0.02); B.add(at(xt, 0.78, 1.06, 0));
    const ec = new THREE.Group(); ec.add(cyl(0.17, 0.17, 0.5, std(0x24427c, 0.4, 0.1, PL)), at(cyl(0.171, 0.171, 0.06, std(0x1a315d, 0.4), 40), 0, 0.2, 0), at(cyl(0.155, 0.155, 0.01, steel), 0, 0.252, 0)); ec.rotation.z = Math.PI / 2; B.add(at(ec, -0.68, 2.5, 0.18));
    const q = new THREE.Group(); q.add(at(slab(0.24, 0.15, 0.1, 0.02, black, 0.015), 0, 0, 0.03)); [[-0.075, -0.1], [0.075, -0.1], [0, 0.1]].forEach(([x, y]) => q.add(at(box(0.05, 0.08, 0.03, steel), x, y, 0.02))); q.scale.setScalar(1.25); B.add(at(q, 0.42, 2.42, 0));
    const ledM = std(0xb9c6e8, 0.08, 0, { transparent: true, opacity: 0.62, emissive: 0x8a4dff, emissiveIntensity: 0, envMapIntensity: 1.2 }), led = new THREE.Group();
    led.add(at(cyl(0.145, 0.145, 0.26, ledM), 0, 0, 0), at(mesh(new THREE.SphereGeometry(0.145, 32, 16, 0, 7, 0, Math.PI / 2), ledM), 0, 0.13, 0), at(cyl(0.175, 0.175, 0.045, ledM), 0, -0.14, 0), at(box(0.026, 0.4, 0.026, steel), -0.055, -0.32, 0), at(box(0.026, 0.4, 0.026, steel), 0.055, -0.32, 0), at(box(0.09, 0.1, 0.05, steel), 0.03, -0.02, 0)); led.traverse((o) => { o.castShadow = false; }); B.add(at(led, 0, 2.98, 0.12));
    [-0.5, 0.5].forEach((x) => B.add(at(box(0.26, 0.05, 0.2, steel), x, -2.78, -0.12)));

    /* LCD + rubber keypad */
    const lt = tex(720, 540, (g, w, h) => drawLCD(g, w, h, 24)); let temp = 24;
    const lcdM = new THREE.MeshBasicMaterial({ map: lt }); const lcd = new THREE.Group();
    lcd.add(at(slab(1.86, 1.5, 0.12, 0.05, std(0x2b3037, 0.5), 0.015), 0, 0, 0), at(new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.28), lcdM), 0, 0, 0.123), at(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.05, envMapIntensity: 0.6 })), 0, 0, 0.13)); L.pad.add(at(lcd, 0, 1.72, 0.05));
    L.pad.add(at(slab(1.98, 3.3, 0.06, 0.14, std(0xaab2bc, 0.75, 0, PL), 0.02), 0, -0.72, 0));
    const keys = {};
    KEYS.forEach((k) => {
      const g = new THREE.Group(); g.add(at(slab(k.w, k.h, 0.4, k.r, std(k.c, 0.55, 0, PL), 0.035), 0, 0, 0));
      const dark = k.c === 0xf6f7f8 || k.c === 0xc9ced5; const t = tex(256, 256 * k.h / k.w | 0, (c, w, h) => { c.fillStyle = dark ? '#2b3037' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${k.t.length < 2 ? 800 : 750} ${k.t.length < 2 ? 190 : 54}px Inter`; if (k.t === '⏻') { c.lineWidth = 20; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2 + 8, 56, -1.0, Math.PI + 1.0); c.stroke(); c.beginPath(); c.moveTo(w / 2, h / 2 - 70); c.lineTo(w / 2, h / 2 - 8); c.stroke(); } else c.fillText(k.t, w / 2, h / 2 + 4); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(k.w * 0.94, k.h * 0.94), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.position.z = 0.404; g.add(p); g.userData.key = k.k; keys[k.k] = g; L.pad.add(at(g, k.x, k.y, 0));
    });

    /* front shell */
    const holes = [{ x: 0, y: 1.72, w: 1.7, h: 1.3, r: 0.1 }, ...KEYS.map((k) => ({ x: k.x, y: k.y, w: k.w + 0.05, h: k.h + 0.05, r: k.r + 0.025 }))];
    L.front.add(slab(2.4, 6.3, 0.34, 0.42, std(0xe3e6ea, 0.38, 0, PL), 0.055, holes));
    const nose = slab(0.86, 0.16, 0.2, 0.05, std(0x2a1220, 0.15, 0, { envMapIntensity: 1 }), 0.02); L.front.add(at(nose, 0, 3.1, 0.02));
    L.front.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.2), new THREE.MeshBasicMaterial({ transparent: true, map: tex(600, 100, (g) => { g.fillStyle = '#9aa2ac'; g.font = '650 46px Inter'; g.textAlign = 'center'; g.fillText('AIR CONDITIONER', 300, 64); }) })), 0, -2.62, 0.342));

    /* signal route on the board */
    const V = (x, y, z = 0.05) => new THREE.Vector3(x, y, z);
    const curve = (pts) => { const p = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) p.add(new THREE.LineCurve3(pts[i], pts[i + 1])); return p; };
    const paths = [[V(0, 0.18), V(-0.37, 0.18), V(-0.37, 0.86), V(-0.2, 1.0), V(-0.2, 1.1)], [V(0.2, 2.0), V(0.2, 2.2), V(0.33, 2.3)], [V(0.42, 2.55), V(0.3, 2.66), V(0.055, 2.66), V(0.055, 2.8)]].map((pts) => {
      const cu = curve(pts), g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x3d9bff, transparent: true, opacity: 0 });
      for (let i = 0; i < pts.length - 1; i++) { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pts[i], pts[i + 1]), 1, 0.02, 8), m); g.add(t); const s = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), m); s.position.copy(pts[i + 1]); g.add(s); }
      const dots = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(T3.glow('#58aaff')); s.scale.setScalar(0.26); g.add(s); return s; }); B.add(g); return { cu, m, dots, len: cu.getLength() };
    });
    const halo = (c, x, y, z, s) => { const o = new THREE.Sprite(T3.glow(c)); o.material.depthTest = false; o.scale.setScalar(s); o.position.set(x, y, z); B.add(o); return o; };
    const hC = halo('#3d9bff', 0, 1.55, 0.3, 2.3), hQ = halo('#F2A900', 0.42, 2.42, 0.3, 0.9), hL = halo('#a06bff', 0, 3.05, 0.2, 1.9);
    const waves = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 8, 60, 1.1), new THREE.MeshBasicMaterial({ color: 0x9a5cff, transparent: true, opacity: 0, depthWrite: false })); m.rotation.z = Math.PI / 2 - 0.55; const g = new THREE.Group(); g.add(m); g.position.set(0, 3.02, 0.12); B.add(g); return { g, m: m.material, r: m }; });

    S = { r, scene, cam, G, L, keys, ledM, paths, hC, hQ, hL, waves, layer, bd: 0, rx: 0.1, ry: -0.45, rz: 0, px: 0, py: 0, sc: 1, user: { x: 0, y: 0 }, press: {}, temp, t: 0,
      setTemp(v) { this.temp = Math.max(16, Math.min(30, v)); drawLCD(lt.g, 720, 540, this.temp); lt.needsUpdate = true; } };
    document.fonts && document.fonts.ready.then(() => S.setTemp(S.temp));
    return S;
  }

  const ray = window.THREE && new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  function pick(e) {
    const b = S.layer.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, S.cam);
    const h = ray.intersectObjects(Object.values(S.L).filter((l) => l.visible), true).find((x) => x.object.isMesh); if (!h) return {};
    let o = h.object, r = {}; while (o) { if (o.userData.key) r.key = o.userData.key; if (o.userData.k) r.layer = o.userData.k; o = o.parent; } return r;
  }
  const project = (grp, x, y, z) => { v3.set(x, y, z); grp.localToWorld(v3); v3.project(S.cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };

  function fade(l, a) { l.visible = a > 0.02; if (l.userData.a === a) return; l.userData.a = a; l.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (m.userData.o == null) { m.userData.o = m.opacity; m.userData.tr = m.transparent; } m.transparent = m.userData.tr || a < 0.99; m.opacity = m.userData.o * a; o.castShadow = a > 0.6; }); }

  /* shared animation: bd = 0 whole remote, 1 only the board */
  function pose(dt, bd) {
    const k = 1 - Math.exp(-dt * 4.2), L = Deck.util.lerp; S.bd = L(S.bd, bd, k); S.t += dt;
    const b = S.bd;
    Object.keys(LAY).forEach((n) => { S.L[n].position.z = L(...LAY[n], b); if (n !== 'board') fade(S.L[n], Math.max(0, 1 - b * 1.6)); });
    const sway = Math.sin(S.t * 0.5) * 0.14 * (1 - b);
    S.G.rotation.set(L(0.12, -0.62, b) + S.user.y, L(-0.42, 0, b) + sway + S.user.x, L(-0.1, -Math.PI / 2, b), 'XYZ');
    S.G.position.set(L(0, -0.1, b), L(-0.35, -0.75, b), 0); S.G.scale.setScalar(L(1.08, 1.95, b));
    if (!S.drag) { S.user.x *= Math.exp(-dt * 0.9); S.user.y *= Math.exp(-dt * 0.9); }
    Object.entries(S.keys).forEach(([n, g]) => { S.press[n] = Math.max(0, (S.press[n] || 0) - dt * 4); g.position.z = -0.1 * Math.min(1, S.press[n]); });
  }
  const draw = () => S.r.render(S.scene, S.cam);
  function flash(f) { S.ledM.emissiveIntensity = f * 2.4; S.hL.material.opacity = f; }

  /* ================= 7 ================= */
  Deck.register('remote', {
    enter(el, c) {
      S || build(); S.layer.classList.add('on');
      if (!c.b) {
        c.b = 1; const m = el.querySelector('.mount'); m.innerHTML = '<div class="bar"></div>';
        let d = null; m.style.cursor = 'grab';
        m.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, u: { ...S.user }, m: 0 }; S.drag = true; });
        window.addEventListener('pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(dx, dy)); S.user.x = d.u.x + dx * 0.007; S.user.y = Math.max(-0.7, Math.min(0.7, d.u.y + dy * 0.005)); });
        window.addEventListener('pointerup', (e) => { if (!d) return; const mv = d.m; d = null; S.drag = false; if (mv > 5) return; const p = pick(e);
          if (p.key) { S.press[p.key] = 1.4; if (p.key === 'up') S.setTemp(S.temp + 1); if (p.key === 'dn') S.setTemp(S.temp - 1); c.fl = 0.7; } });
      }
    },
    leave() { S.layer.classList.remove('on'); S.drag = false; },
    frame(t, dt, el, c) {
      pose(dt, 0); c.fl = Math.max(0, (c.fl || 0) - dt); flash(c.fl > 0 ? (Math.sin(t * 60) > 0 ? 1 : 0.1) : 0); hush(); draw();
    },
  });
  function hush() { S.paths.forEach((p) => { p.m.opacity = 0; p.dots.forEach((d) => { d.material.opacity = 0; }); }); S.hC.material.opacity = S.hQ.material.opacity = 0; S.waves.forEach((w) => { w.m.opacity = 0; }); }

  /* ================= 8 ================= */
  const TAGS = [['Input', 0, 0.18, 900, 1], ['Mikrokontroler / Chip', 0, 1.55, 360], ['Transistor', 0.42, 2.42, 900, 1], ['LED infrared', 0, 3.05, 280]];
  Deck.register('sinyal', {
    steps: 1,
    enter(el, c) {
      S || build(); S.layer.classList.add('on');
      if (!c.b) {
        c.b = 1; const m = el.querySelector('.mount');
        m.innerHTML = `<div class="bar"></div>${TAGS.map(([a]) => `<div class="sg-l">${a}</div>`).join('')}<div class="sg-k" data-click><i>+</i></div>`;
        c.l = [...m.querySelectorAll('.sg-l')]; c.k = m.querySelector('.sg-k'); Kit.click(c.k, () => { c.t = 0; });
      }
      c.t = 99;
    },
    leave() { S.layer.classList.remove('on'); },
    step(n, el, c) { c.t = n ? 0 : 99; },
    frame(t, dt, el, c) {
      S.user.x *= 0.9; S.user.y *= 0.9; pose(dt, 1); c.t += dt; const T = c.t, B = S.L.board; hush();
      const seg = (a, b) => Math.max(0, Math.min(1, (T - a) / (b - a))), live = T < 9;
      const tw = live && T > 3.0 && T < 7.6, bit = tw && '110100101101001011'[(T - 3.0) / 0.15 % 18 | 0] === '1';
      const run = (p, from, to, sp) => { const on = T > from && T < to; p.m.opacity = on ? 0.95 : 0; p.dots.forEach((d, i) => { const u = ((T - from) * sp / p.len + i / p.dots.length); const x = u % 1; d.material.opacity = on && (u >= i / p.dots.length) ? 1 : 0; d.position.copy(p.cu.getPoint(x)); d.position.z += 0.04; }); };
      if (live) {
        run(S.paths[0], 0.25, 1.9, 0.9); S.hC.material.opacity = 0.75 * seg(1.3, 1.7) * (1 - seg(7.6, 8.2)) * (0.7 + 0.3 * Math.sin(t * 9));
        run(S.paths[1], 2.6, 7.6, 0.6); if (T > 2.6 && T < 7.6 && !bit) S.paths[1].m.opacity = 0.35;
        if (tw) { S.paths[2].m.opacity = bit ? 1 : 0.15; S.paths[2].dots.forEach((d, i) => { d.material.opacity = bit ? 1 : 0; d.position.copy(S.paths[2].cu.getPoint((T * 1.1 + i / 5) % 1)); d.position.z += 0.04; }); S.hQ.material.opacity = bit ? 0.95 : 0.15; }
        S.waves.forEach((w, i) => { const u = ((T - 3.1) * 0.75 - i / 6); const x = u - Math.floor(u); w.m.opacity = T > 3.1 + i * 0.22 && T < 8 ? 0.8 * (1 - x) : 0; w.r.scale.setScalar(0.25 + x * 0.95); });
      }
      flash(bit ? 1 : 0); draw();
      const act = [live && T < 1.9, live && T > 1.3 && T < 7.6, tw, tw];
      c.l.forEach((n, i) => { const g = TAGS[i], p = project(B, g[1], g[2], 0.15); n.style.left = p[0] + 'px'; n.style.top = g[3] + 'px'; n.classList.toggle('below', !!g[4]); n.style.setProperty('--h', Math.max(0, g[4] ? g[3] - p[1] - 24 : p[1] - g[3] - 34) + 'px'); n.classList.toggle('on', act[i]); n.style.opacity = S.bd > 0.9 ? 1 : 0; });
      const kp = project(B, 0, 0.18, 0.1); c.k.style.left = kp[0] + 'px'; c.k.style.top = kp[1] + 'px'; c.k.style.opacity = S.bd > 0.9 ? 1 : 0; c.k.classList.toggle('dn', live && T < 0.4);
    },
  });
})();
