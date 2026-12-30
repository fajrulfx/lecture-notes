/* Slides 10–12 · drone: masuk ke chipnya, menyeimbangkan diri, lalu pola yang sama dengan remote.
   One 3D scene for two slides. Local axes: x = right, y = up, z = nose (toward the viewer). */
(function () {
  const W = 1920, H = 1080, K = Kit, C = K.COL, { slab, box, cyl, at, tex, std, mesh } = T3;
  const LAY = { prop: 0, top: 0, board: 0.19, batt: -0.02, frame: 0 };
  const INFO = [['Chip', 'sistem otak', [-0.24, 0.06, 0.1], 1, 440], ['Sensor', 'menerima input', [0.6, 0.06, 0.02], 0, 400], ['Transistor', 'mengatur arus ke motor', [0.56, 0.06, 0.74], 0, 760], ['Motor', 'memutar baling-baling', [-2.05, 0.05, 1.6], 1, 800]]; // name, job, place on the board, label on the left?, label y
  const MOT = [[-2.05, 1.6], [2.05, 1.6], [-2.05, -1.6], [2.05, -1.6]];
  let S = null;

  /* smooth "super-ellipsoid" half shell */
  function shell(a, b, c, up, mat, p = 0.62) {
    const g = new THREE.SphereGeometry(1, 72, 28, 0, Math.PI * 2, up ? 0 : Math.PI / 2, Math.PI / 2), q = g.attributes.position, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    for (let i = 0; i < q.count; i++) { const y = q.getY(i), h = Math.sqrt(Math.max(0, 1 - y * y)) || 1e-6, u = q.getX(i) / h, w = q.getZ(i) / h, rh = Math.pow(h, 0.55); q.setXYZ(i, a * f(u, p) * rh, b * f(y, 0.8), c * f(w, p) * rh * (w > 0 ? 1 : 0.96)); }
    g.computeVertexNormals(); return mesh(g, mat);
  }
  /* one twisted, tapered blade along +x */
  function blade(mat) {
    const R = 1.14, n = 26, m = 7, P = [], I = [];
    for (let i = 0; i <= n; i++) { const u = i / n, r = 0.05 + (R - 0.05) * u, ch = 0.07 + 0.2 * Math.sin(Math.pow(u, 0.62) * Math.PI) * (1 - 0.25 * u) + 0.03 * (1 - u), tw = 0.55 * (1 - u) + 0.14, sw = 0.09 * Math.sin(u * 2.4);
      for (let j = 0; j <= m; j++) { const s = j / m - 0.5, cam = 0.02 * (1 - 4 * s * s); P.push(r, s * ch * Math.sin(tw) + cam, s * ch * Math.cos(tw) + sw * 0.6); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat);
  }
  const flat = (o) => { o.rotation.x = -Math.PI / 2; return o; };

  function build() {
    const layer = document.getElementById('drone-layer'), { r, scene } = T3.make(layer, W, H);
    const cam = new THREE.PerspectiveCamera(24, W / H, 0.5, 80); cam.position.set(0, 0, 21);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bac3, 0.22));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85); sun.position.set(-5, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 34 }); scene.add(sun);
    const G = new THREE.Group(), D = new THREE.Group(); G.add(D); scene.add(G);
    const L = {}; Object.keys(LAY).forEach((k) => { L[k] = new THREE.Group(); L[k].userData.k = k; D.add(L[k]); });
    const bodyM = () => std(0x1d2229, 0.36, 0.1, { envMapIntensity: 0.6, side: THREE.DoubleSide }), dark = std(0x0c0e11, 0.5, 0.1, { envMapIntensity: 0.5 }), steel = std(0xc9ced5, 0.26, 0.95, { envMapIntensity: 1.1 }), black = std(0x0d0f12, 0.5, 0.05, { envMapIntensity: 0.45 }), red = std(0x8a0c1c, 0.4, 0.05, { envMapIntensity: 0.5 });

    /* lower half: shell, arms, motors, feet, camera */
    const F = L.frame, lower = shell(0.88, 0.36, 1.42, false, bodyM()); F.add(lower);
    F.add(at(flat(slab(1.5, 2.45, 0.05, 0.4, std(0x12161b, 0.6), 0.015)), 0, -0.16, 0));
    MOT.forEach(([x, z], i) => {
      const sx = Math.sign(x), sz = Math.sign(z), cu = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * 0.55, -0.1, sz * 0.72), new THREE.Vector3(sx * 1.05, -0.04, sz * 0.98), new THREE.Vector3(sx * 1.6, 0.0, sz * 1.36), new THREE.Vector3(x, 0.0, z)]);
      const tg = new THREE.TubeGeometry(cu, 48, 0.15, 20), q = tg.attributes.position; // taper toward the motor
      for (let a = 0; a <= 48; a++) { const c0 = cu.getPointAt(a / 48), k = 1.25 - 0.45 * (a / 48); for (let b = 0; b <= 20; b++) { const n = a * 21 + b; q.setXYZ(n, c0.x + (q.getX(n) - c0.x) * k, c0.y + (q.getY(n) - c0.y) * k * 0.78, c0.z + (q.getZ(n) - c0.z) * k); } } tg.computeVertexNormals(); F.add(mesh(tg, bodyM()));
      F.add(at(cyl(0.3, 0.27, 0.2, bodyM(), 48), x, 0, z), at(cyl(0.27, 0.27, 0.05, dark, 48), x, 0.12, z), at(cyl(0.265, 0.265, 0.2, steel, 48), x, 0.24, z), at(cyl(0.2, 0.265, 0.05, steel, 48), x, 0.365, z), at(cyl(0.05, 0.05, 0.16, steel, 20), x, 0.43, z));
      for (let s = 0; s < 12; s++) { const a = s * Math.PI / 6; F.add(at(box(0.03, 0.13, 0.03, std(0xc87533, 0.35, 0.8)), x + Math.cos(a) * 0.262, 0.23, z + Math.sin(a) * 0.262)); }
      F.add(at(cyl(0.07, 0.05, 0.5, dark, 20), x, -0.32, z), at(mesh(new THREE.SphereGeometry(0.075, 20, 14), dark), x, -0.57, z));
      const lamp = mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: z > 0 ? 0xff1f38 : 0x12c25a })); lamp.castShadow = false; F.add(at(lamp, x * 1.13, 0, z * 1.13));
    });
    const gim = new THREE.Group(), ball = mesh(new THREE.SphereGeometry(0.27, 40, 28), dark); gim.add(ball); [[0.17, 0.17, 0.2, steel, 0.2], [0.14, 0.14, 0.21, black, 0.205]].forEach(([a, b, h, m, z]) => { const o = cyl(a, b, h, m); o.rotation.x = Math.PI / 2; gim.add(at(o, 0, 0, z)); });
    const lens = mesh(new THREE.SphereGeometry(0.15, 32, 18, 0, 7, 0, 0.9), std(0x15203a, 0.04, 0.2, { envMapIntensity: 1.6 })); lens.rotation.x = Math.PI / 2; gim.add(at(lens, 0, 0, 0.215)); [-0.31, 0.31].forEach((x) => gim.add(at(box(0.05, 0.3, 0.16, steel), x, 0.08, -0.02))); F.add(at(gim, 0, -0.28, 1.42));

    /* top shell with a maroon stripe */
    L.top.add(shell(0.88, 0.44, 1.42, true, bodyM())); const st = shell(0.2, 0.452, 1.36, true, red, 0.8); L.top.add(st);

    /* battery */
    const bt = flat(slab(1.05, 1.75, 0.34, 0.14, std(0x14181e, 0.45, 0.05, { envMapIntensity: 0.45 }), 0.05)); bt.position.y = -0.17; L.batt.add(bt);
    const bl = flat(new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.6), new THREE.MeshBasicMaterial({ transparent: true, map: tex(490, 800, (g) => { g.fillStyle = '#F2A900'; g.fillRect(30, 60, 430, 120); g.fillStyle = '#23272e'; g.textAlign = 'center'; g.font = '800 74px Inter'; g.fillText('BATERAI', 245, 146); g.fillStyle = '#dfe3e8'; g.font = '700 58px Inter'; g.fillText('LiPo', 245, 300); [0, 1, 2, 3].forEach((i) => { g.fillStyle = '#43d17a'; g.beginPath(); g.arc(140 + i * 70, 690, 18, 0, 7); g.fill(); }); }) }))); bl.position.y = 0.172; L.batt.add(bl);

    /* board: chip, tilt sensor, 4 driver groups */
    const B = L.board, face = flat(new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.06), std(0xffffff, 0.45, 0.05, { envMapIntensity: 0.35, map: tex(1020, 1545, (g, w, h) => {
      const X = (x) => (x / 1.36 + 0.5) * w, Y = (z) => (0.5 + z / 2.06) * h; const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#1c7549'); q.addColorStop(1, '#125a38'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2f9c67';
      const tr = (p, lw) => { g.lineWidth = lw; g.beginPath(); p.forEach((a, i) => g[i ? 'lineTo' : 'moveTo'](X(a[0]), Y(a[1]))); g.stroke(); };
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { for (let i = 0; i < 4; i++) tr([[a * (0.08 + i * 0.05), b * 0.2], [a * (0.08 + i * 0.05), b * (0.62 - i * 0.05)], [a * 0.42, b * (0.78 - i * 0.05)]], 8); }); for (let i = 0; i < 4; i++) tr([[0.24, -0.09 + i * 0.06], [0.48, -0.09 + i * 0.06]], 8);
      tr([[-0.6, -0.92], [-0.6, 0.92]], 26); tr([[0.6, -0.92], [0.6, 0.92]], 26); g.fillStyle = '#d9b45a'; [[-0.6, -0.95], [0.6, -0.95], [-0.6, 0.95], [0.6, 0.95]].forEach(([x, z]) => { g.beginPath(); g.arc(X(x), Y(z), 26, 0, 7); g.fill(); });
    }) }))); face.position.y = 0.032; face.receiveShadow = true; B.add(at(flat(slab(1.36, 2.06, 0.06, 0.05, std(0x155c3a, 0.6), 0.008)), 0, -0.03, 0), face);
    const chipG = (s, n, legs) => { const g = new THREE.Group(); g.add(flat(slab(s, s, 0.09, 0.02, black, 0.012))); for (let k = 0; k < 4; k++) { const q = new THREE.Group(); for (let i = 0; i < n; i++) q.add(at(box(s / n * 0.45, 0.02, 0.06, steel), (i - (n - 1) / 2) * s / n * 0.95, 0.012, s / 2 + 0.03)); q.rotation.y = k * Math.PI / 2; legs && g.add(q); } return g; };
    B.add(at(chipG(0.46, 10, 1), 0, 0.035, 0), at(chipG(0.17, 4, 1), 0.52, 0.035, 0.0)); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { for (let i = 0; i < 6; i++) B.add(at(box(0.1, 0.05, 0.12, black), a * (0.3 + (i % 3) * 0.13), 0.06, b * (0.72 + (i / 3 | 0) * 0.16)), at(box(0.11, 0.02, 0.15, steel), a * (0.3 + (i % 3) * 0.13), 0.042, b * (0.72 + (i / 3 | 0) * 0.16))); });

    /* propellers + motion blur discs */
    const pm = std(0x14181d, 0.4, 0.05, { envMapIntensity: 0.7, side: THREE.DoubleSide }), blur = tex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(60,68,80,.5)'); q.addColorStop(0.75, 'rgba(60,68,80,.26)'); q.addColorStop(0.94, 'rgba(242,169,0,.55)'); q.addColorStop(1, 'rgba(242,169,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
    const props = MOT.map(([x, z], i) => { const g = new THREE.Group(), s = new THREE.Group(), bm = pm.clone(); [0, Math.PI].forEach((a) => { const b = blade(bm); b.rotation.y = a; s.add(b); const tip = at(box(0.1, 0.018, 0.1, std(0xF2A900, 0.45)), 0, 0, 0); }); s.add(cyl(0.09, 0.1, 0.09, dark, 28), at(mesh(new THREE.SphereGeometry(0.085, 24, 12, 0, 7, 0, 1.57), steel), 0, 0.04, 0));
      const d = flat(new THREE.Mesh(new THREE.CircleGeometry(1.17, 64), new THREE.MeshBasicMaterial({ map: blur, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))); g.add(s, d); L.prop.add(at(g, x, 0.52, z)); s.rotation.y = i * 0.9 + 0.4; return { s, d, bm, dir: i === 0 || i === 3 ? 1 : -1 }; });

    // own materials per layer, so fading one part leaves the others alone
    Object.keys(L).forEach((k) => { if (k === 'prop') return; const mp = new Map(); L[k].traverse((o) => { if (o.isMesh) { if (!mp.has(o.material)) mp.set(o.material, o.material.clone()); o.material = mp.get(o.material); } }); });
    S = { r, scene, cam, G, D, L, props, layer, vw: 0, t: 0, w: [0.55, 0.55], user: { x: 0, y: 0 } }; return S;
  }

  function alpha(l, a) { if (l.userData.a === a) return; l.userData.a = a; l.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (m.userData.o == null) { m.userData.o = m.opacity; m.userData.tr = m.transparent; } const tr = m.userData.tr || a < 0.99; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = m.userData.o * a; o.castShadow = a > 0.6 && o.geometry.type !== 'CircleGeometry'; }); }
  const v3 = window.THREE && new THREE.Vector3();
  const project = (g, x, y, z) => { v3.set(x, y, z); g.localToWorld(v3); v3.project(S.cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };

  /* vw = front view for the balance slide; spin = propeller speed left/right (0..1) */
  function pose(dt, vw, spin) {
    const L = Deck.util.lerp, k = 1 - Math.exp(-dt * 4); S.vw = L(S.vw, vw, k); S.t += dt; const w = S.vw;
    Object.keys(LAY).forEach((n) => { S.L[n].position.y = LAY[n]; });
    const sc = L(1.16, 1.2, w); S.G.scale.setScalar(sc);
    S.G.rotation.set(L(0.5, 0.2, w) + S.user.y, L(-0.55, 0, w) + Math.sin(S.t * 0.4) * 0.12 * (1 - w) + S.user.x, 0);
    S.G.position.set(L(0, 0, w), L(-0.35, 0.35, w), 0);
    if (!S.drag) { S.user.x *= Math.exp(-dt * 0.8); S.user.y *= Math.exp(-dt * 0.8); }
    S.props.forEach((p, i) => { const q = spin[i % 2]; p.s.rotation.y += p.dir * dt * 46 * q; p.d.material.opacity = Math.min(1, q * 1.5) * (0.45 + 0.75 * q) * (S.L.prop.userData.a ?? 1); p.bm.transparent = q > 0.05 || (S.L.prop.userData.a ?? 1) < 0.99; p.bm.opacity = (1 - 0.72 * Math.min(1, q * 2.4)) * (S.L.prop.userData.a ?? 1); });
  }

  /* ---- signals on the board: sensor → chip → transistors → motors (dots in board space) ---- */
  const dotMat = (a, b) => new THREE.SpriteMaterial({ transparent: true, depthTest: false, opacity: 0, map: tex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(0.45, a); q.addColorStop(0.92, b); q.addColorStop(1, b + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }) });
  function signals() {
    const g = new THREE.Group(), P = [], y = 0.1, add = (k, pts, n, size, a, b) => { const cu = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) cu.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i - 1]), new THREE.Vector3(...pts[i]))); const m = dotMat(a, b), d = Array.from({ length: n }, () => { const s = new THREE.Sprite(m); s.scale.setScalar(size); s.renderOrder = 5; g.add(s); return s; }); P.push({ k, cu, m, d, len: cu.getLength() }); };
    for (let i = 0; i < 4; i++) add(0, [[0.46, y, -0.09 + i * 0.06], [0.2, y, -0.09 + i * 0.06]], 2, 0.05, '#7db8ff', '#1F6FD1');
    MOT.forEach(([x, z]) => { const a = Math.sign(x), b = Math.sign(z); for (let i = 0; i < 4; i += 1.5) add(1, [[a * (0.08 + i * 0.05), y, b * 0.24], [a * (0.08 + i * 0.05), y, b * (0.62 - i * 0.05)], [a * 0.42, y, b * (0.78 - i * 0.05)]], 5, 0.055, '#7db8ff', '#1F6FD1'); add(2, [[a * 0.5, y, b * 0.86], [a * 1.05, 0, b * 1.0], [a * 1.6, 0, b * 1.36], [x, 0.05, z]], 9, 0.12, '#F2A900', '#c98500'); });
    S.L.board.add(g); S.sig = { g, P };
  }
  const flow = (t, on) => S.sig.P.forEach((p) => { p.m.opacity = on[p.k]; const n = p.d.length, sp = [0.35, 0.5, 0.75][p.k]; p.d.forEach((d, i) => { p.cu.getPointAt(((t * sp / p.len) + i / n) % 1, d.position); }); });

  /* ================= Drone: langsung ke chipnya, lalu sinyalnya mengalir ================= */
  Deck.register('drone', {
    steps: 2,
    enter(el, c) {
      S || build(); S.sig || signals(); S.sig.g.visible = true; S.layer.classList.add('on'); S.D.position.set(0, 0, 0); S.D.rotation.set(0, 0, 0);
      if (!c.b) {
        c.b = 1; const m = el.querySelector('.mount'); m.innerHTML = `<div class="bar"></div><svg class="dr-s" viewBox="0 0 1920 1080">${INFO.map(() => '<path fill="none" stroke="#aeb6c0" stroke-width="3"/>').join('')}</svg>` + INFO.map(([n, d]) => `<div class="rm-l dr-l">${n}<small>${d}</small></div>`).join('');
        c.l = [...m.querySelectorAll('.dr-l')]; c.p = [...m.querySelectorAll('.dr-s path')]; c.v = new THREE.Vector3();
        let d = null; m.style.cursor = 'grab';
        m.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, u: { ...S.user } }; S.drag = true; });
        window.addEventListener('pointermove', (e) => { if (!d) return; S.user.x = d.u.x + (e.clientX - d.x) * 0.007; S.user.y = Math.max(-0.8, Math.min(0.9, d.u.y + (e.clientY - d.y) * 0.005)); });
        window.addEventListener('pointerup', () => { if (d) { d = null; S.drag = false; } });
      }
      c.n = c.n || 0; c.z = c.w = c.q = 0; S.vw = 0;
    },
    leave() { S.layer.classList.remove('on'); S.drag = false; S.sig.g.visible = false; Object.values(S.L).forEach((l) => alpha(l, 1)); S.cam.position.set(0, 0, 21); S.cam.rotation.set(0, 0, 0); },
    step(n, el, c) { c.n = n; },
    frame(t, dt, el, c) {
      const L = Deck.util.lerp, go = (a, b, up) => a + Math.max(-dt / 1.1, Math.min(dt / up, b - a)); c.z = go(c.z, c.n > 0 ? 1 : 0, 1.8); c.w = go(c.w, c.n > 1 ? 1 : 0, 1.6); c.q = c.n > 1 ? c.q + dt : 0;
      const u = K.ease(c.z), w = K.ease(c.w), v = c.v, on = [0, 1.7, 3.3].map((a) => K.ease((c.q - 0.5 - a) / 0.5));
      S.D.position.y = 0.1 * Math.sin(t * 1.7) * (1 - u); S.D.rotation.z = 0.02 * Math.sin(t * 1.3) * (1 - u); alpha(S.L.top, 1 - K.ease(c.z / 0.6)); alpha(S.L.prop, L(1 - u, 0.55 * on[2], w)); alpha(S.L.frame, 1 - u * L(0.9, 0.62, w)); alpha(S.L.batt, 1 - u);
      const sp = L(0.6, 0.6 * on[2], w); pose(dt, 0, [sp, sp]); S.G.rotation.x = L(S.G.rotation.x, L(0.98, 1.08, w) + S.user.y, u); S.G.rotation.y = L(S.G.rotation.y, L(-0.2, 0, w) + S.user.x, u);
      S.G.updateMatrixWorld(true); S.L.board.getWorldPosition(v); S.cam.position.set(v.x * u, v.y * u, L(21, v.z + L(6.4, 15.6, w), u)); S.cam.updateMatrixWorld(); flow(t, on); S.r.render(S.scene, S.cam);
      const st = [c.z > 0.92, c.z > 0.92, c.z > 0.92, c.w > 0.92 && on[2] > 0.3], act = [on[0], on[0], on[1], on[2]];
      c.l.forEach((n, i) => { const [, , a, left, y] = INFO[i], p = project(S.L.board, ...a), x = left ? L(470, 300, w) : L(1420, 1540, w), Y = L(y, [450, 450, 560, 560][i], w), q = c.p[i], hot = act[i] > 0.5; n.style.left = (left ? 120 : L(1440, 1560, w)) + 'px'; n.style.top = Y - 24 + 'px'; n.classList.toggle('bare', c.w > 0.3); n.classList.toggle('show', st[i]); n.classList.toggle('hot', hot); q.setAttribute('d', `M${p[0]} ${p[1]} L${left ? x + 70 : x - 70} ${Y} H${x}`); q.setAttribute('opacity', st[i] ? 1 : 0); q.setAttribute('stroke', hot ? C.sig : '#aeb6c0'); });
    },
  });

  /* ================= Terus menyeimbangkan diri (otomatis) ================= */
  const LOOP = ['Sensor', 'Chip', 'Transistor', 'Motor'], LX = [390, 770, 1150, 1530], LY = 900;
  Deck.register('seimbang', {
    enter(el, c) {
      S || build(); S.layer.classList.add('on');
      if (!c.svg) {
        c.svg = K.stage(el, `<g class="wnd" fill="none" stroke="#7fb2ff" stroke-width="8" stroke-linecap="round">${Array.from({ length: 10 }, () => '<path opacity="0"/>').join('')}</g>
          <path d="M${LX[0]} ${LY} H${LX[3]} V1020 H${LX[0]} Z" fill="none" stroke="#c9d8ec" stroke-width="10" stroke-linejoin="round"/><g class="fl"></g>
          ${LOOP.map((n, i) => `<g class="nd" transform="translate(${LX[i]} ${LY})"><rect x="-130" y="-46" width="260" height="92" rx="46" fill="#fff" stroke="#c5cbd3" stroke-width="3"/><text y="14" text-anchor="middle" style="font:750 40px Inter">${n}</text></g>`).join('')}`);
        c.f = new K.Flow(c.svg, `M${LX[0]} ${LY} H${LX[3]} V1020 H${LX[0]} V${LY + 2}`, { parent: c.svg.querySelector('.fl'), gap: 60, r: 9, kind: 'k-dots' });
        c.nd = [...c.svg.querySelectorAll('.nd')].map((g) => g.children); c.wd = [...c.svg.querySelectorAll('.wnd path')];
      }
      Object.assign(c, { f0: 0, o: 0, x: 0, vx: 0, u: 0, push: 1, pow: 1, pt: 9, next: 0.9, k: 0, h: 0 }); S.vw = 1; S.user.x = S.user.y = 0; alpha(S.L.top, 0.2);
    },
    leave() { S.layer.classList.remove('on'); S.L.top.userData.a = 0.2; alpha(S.L.top, 1); S.D.position.set(0, 0, 0); S.D.rotation.set(0, 0, 0); },
    frame(t, dt, el, c) {
      if ((c.next -= dt) < 0) { c.k++; c.push = c.x > 0.5 ? -1 : c.x < -0.5 ? 1 : [1, -1, -1, 1, -1][c.k % 5]; c.pow = [1, 0.75, 0.95, 0.65][c.k % 4]; c.pt = 0; c.next = 2.9; }
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (let i = 0; i < n; i++) { // the gust rolls the drone; the controller answers with a left/right thrust difference
        c.pt += h; const w = c.pt < 0.24 ? c.push * c.pow : 0, tgt = Math.max(-0.2, Math.min(0.2, 0.22 * c.x + 0.3 * c.vx)); c.u += (Math.max(-0.42, Math.min(0.42, -(0.85 * (c.f0 - tgt) + 0.3 * c.o))) - c.u) * Math.min(1, h * 26);
        c.o += (c.u * 26 - w * 11 - 0.25 * c.o) * h; c.f0 += c.o * h; c.vx += (w * 5.5 - Math.sin(c.f0) * 3.2 - 0.35 * c.vx) * h; c.x += c.vx * h;
      }
      S.D.position.set(1.7 * Math.tanh(c.x / 1.7), 0.05 * Math.sin(t * 1.8), 0); S.D.rotation.z = c.f0; S.wl = K.toward(S.wl ?? 0.55, 0.55 - c.u, dt, 14); S.wr = K.toward(S.wr ?? 0.55, 0.55 + c.u, dt, 14); pose(dt, 1, [S.wl, S.wr]); S.r.render(S.scene, S.cam);
      c.h = K.toward(c.h, Math.abs(c.f0) > 0.05 || Math.abs(c.u) > 0.05 ? 1 : 0, dt, 5); c.f.move(dt, 200 + 330 * c.h, 1); c.ph = ((c.ph || 0) + dt * (1.6 + 3.4 * c.h)) % 4;
      c.nd.forEach(([r, x], i) => { const on = (c.ph | 0) === i; r.setAttribute('fill', on ? C.sig : '#fff'); r.setAttribute('stroke', on ? C.sig : '#c5cbd3'); x.setAttribute('fill', on ? '#fff' : C.ink); });
      c.wd.forEach((p, i) => { const u = c.pt / 0.75 - i * 0.05, d = c.push, x0 = 960 + d * (-820 + 1300 * u), y = 190 + (i * 137 % 520); p.setAttribute('d', `M${x0} ${y} q${d * 45} -14 ${d * 90} 0 t${d * 90} 0`); p.setAttribute('opacity', u > 0 && u < 1 ? 0.9 * Math.sin(u * Math.PI) : 0); });
    },
  });

  /* ================= Input → sistem elektronik → output ================= */
  // two red seven-segment digits reading 24; unlit segments stay faintly visible, like a real display
  const digits = (cx, cy) => {
    const H = (x, y) => `M${x + 8} ${y} l7 -7 h32 l7 7 l-7 7 h-32 Z`, V = (x, y) => `M${x} ${y + 6} l7 7 v26 l-7 7 l-7 -7 v-26 Z`;
    const S = (x, y) => ({ a: H(x, y), g: H(x, y + 50), d: H(x, y + 100), f: V(x + 3, y - 1), b: V(x + 59, y - 1), e: V(x + 3, y + 49), c: V(x + 59, y + 49) });
    const L = S(cx - 82, cy - 50), R = S(cx + 20, cy - 50), pick = (o, k) => [...k].map((z) => o[z]).join('');
    return `<path d="${pick(L, 'abcdefg') + pick(R, 'abcdefg')}" fill="#3b1519"/><path class="sg" opacity="0" d="${pick(L, 'abged') + pick(R, 'fgbc')}" fill="#ff3b45" style="filter:drop-shadow(0 0 9px rgba(255,59,69,.85))"/>`;
  };
  Deck.register('pola', {
    enter(el, c) {
      c.t0 = null; if (c.svg) return;
      const X = [330, 940, 1590], Y = 480, J = 1330;
      c.svg = K.stage(el, `${K.wire(`M${X[0]} ${Y} H${X[1] - 190}`, C.sig, 18)}${K.wire(`M${J} ${Y} V760 H${X[2]}`, C.plus, 20)}${K.wire(`M${J} ${Y} V290 H${X[2]}`, C.plus, 20)}${K.wire(`M${X[1] + 190} ${Y} H${X[2] - 120}`, C.plus, 20)}<g class="fl"></g>
        <g style="pointer-events:none">${K.button(X[0], Y, C.sig, 2)}</g>
        <g transform="translate(${X[1]} ${Y}) scale(1.25)"><g filter="url(#k-sh)"><rect x="-170" y="-150" width="340" height="300" rx="22" fill="url(#k-pcb)"/></g><path d="M-160 0 H-60 M60 0 H160 M-30 -70 V-120 H-130 M30 -70 V-120 H130 M-30 70 V118 H-130 M30 70 V118 H130" fill="none" stroke="#5fd39a" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>${[[-130, -120], [130, -120], [-130, 118], [130, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#d9b45a"/><circle cx="${x}" cy="${y}" r="5" fill="#0d3b25"/>`).join('')}<circle class="gw" r="170" fill="url(#k-glow-b)" opacity="0"/>${K.chip(0, 0, 138, '', 7)}</g>
        ${K.bulb(X[2], 155, 0.95)}<g filter="url(#k-sh)"><rect x="${X[2] - 135}" y="${Y - 85}" width="270" height="170" rx="20" fill="url(#k-dark)"/><rect x="${X[2] - 115}" y="${Y - 66}" width="230" height="132" rx="10" fill="#1a0a0c"/></g>${digits(X[2], Y)}<g transform="translate(${X[2]} 760) scale(1.05)"><g class="pr"><path d="M0 0 C24 -30 80 -30 104 -8 C80 12 24 16 0 0 Z M0 0 C-24 30 -80 30 -104 8 C-80 -12 -24 -16 0 0 Z" fill="#3a414b"/></g><circle r="17" fill="url(#k-metal)" stroke="#6b737d" stroke-width="2"/></g>
        ${['Input', 'Sistem Elektronik', 'Output'].map((n, i) => K.lbl(X[i], 915, n, { s: 60, w: 800 })).join('')}`);
      const s = c.svg, q = (z) => s.querySelector(z), p = q('.fl');
      c.fi = new K.Flow(s, `M${X[0] + 120} ${Y} H${X[1] - 215}`, { parent: p, gap: 48, r: 10, kind: 'k-dots' });
      c.fo = [`M${X[1] + 215} ${Y} H${X[2] - 135}`, `M${J} ${Y} V760 H${X[2] - 40}`, `M${J} ${Y} V290 H${X[2]}`].map((d) => new K.Flow(s, d, { parent: p, gap: 48, r: 10 }));
      c.bt = q('.k-btn'); c.bl = q('.k-bulb'); c.pr = q('.pr'); c.gw = q('.gw'); c.sg = q('.sg'); c.a = c.b = c.o = c.r = 0;
    },
    // the button presses itself: input first, then the chip, then the output; same order when it lets go
    frame(t, dt, el, c) {
      if (c.t0 === null) c.t0 = t; const u = (t - c.t0) % 5, on = (d) => (u > 0.7 + d && u < 3.7 + d ? 1 : 0);
      if (c.p !== on(0)) K.setBtn(c.bt, !!(c.p = on(0)));
      c.a = K.toward(c.a, on(0), dt, 12); c.b = K.toward(c.b, on(0.35), dt, 10); c.o = K.toward(c.o, on(0.7), dt, 8);
      c.fi.move(dt, 220, c.a); c.fo.forEach((f) => f.move(dt, 200, c.o)); c.gw.setAttribute('opacity', K.f1(c.b * 0.9)); K.setBulb(c.bl, c.o); c.sg.setAttribute('opacity', K.f1(c.o)); c.r = (c.r + c.o * dt * 620) % 360; c.pr.setAttribute('transform', `rotate(${K.f1(c.r)})`);
    },
  });
})();
