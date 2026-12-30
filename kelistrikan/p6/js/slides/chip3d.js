/* Dari chip sampai satu transistor, in one unbroken camera move: the lid lifts and slides off, the camera
   dives onto the silicon die, the dark block in its middle turns out to be thousands of transistors, and it
   stops at one of them. The transistor field really sits on the die, scaled down by SC. No text. */
(function () {
  const { slab, box, at, tex, std, mesh } = T3, W = 1920, H = 1080, SC = 0.0055, TOP = 0.3026;
  function build(host) {
    const { r, scene } = T3.make(host, W, H); const cam = new THREE.PerspectiveCamera(30, W / H, 0.02, 80);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bac3, 0.2)); const sun = new THREE.DirectionalLight(0xffffff, 0.8); sun.position.set(-5, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun, sun.target);
    const A = new THREE.Group(); scene.add(A); const Rz = (m) => { m.rotation.x = -Math.PI / 2; return m; };
    const pcb = tex(2048, 2048, (g, w) => { g.fillStyle = '#0f4a2e'; g.fillRect(0, 0, w, w); const k = w / 16, P = (u, v, s) => { const a = s * Math.PI / 2, c = Math.cos(a), n = Math.sin(a); return [w / 2 + (u * c - v * n) * k, w / 2 + (u * n + v * c) * k]; }; g.lineJoin = g.lineCap = 'round';
      for (let s = 0; s < 4; s++) for (let i = 0; i < 16; i++) { const u = -1.24 + i * 0.165, f = u * 1.9, L = 3.1 + Math.abs(u) * 0.7 + (i % 3) * 0.7; g.strokeStyle = '#1f7a4d'; g.lineWidth = 9; g.beginPath(); [[u, 1.8], [u, 2.2], [f, 2.2 + Math.abs(f - u)], [f, L + 1.2]].forEach((q, j) => g[j ? 'lineTo' : 'moveTo'](...P(q[0], q[1], s))); g.stroke(); const e = P(f, L + 1.2, s); g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(e[0], e[1], 11, 0, 7); g.fill(); g.fillStyle = '#0a2e1c'; g.beginPath(); g.arc(e[0], e[1], 4.5, 0, 7); g.fill(); g.fillStyle = '#d9b45a'; const a = P(u, 1.78, s), z = k * 0.1, y = k * 0.34; g.fillRect(a[0] - (s % 2 ? y : z) / 2, a[1] - (s % 2 ? z : y) / 2, s % 2 ? y : z, s % 2 ? z : y); } });
    const bd = Rz(new THREE.Mesh(new THREE.PlaneGeometry(16, 16), std(0xffffff, 0.5, 0.05, { map: pcb, envMapIntensity: 0.3 }))); bd.position.y = -0.005; bd.receiveShadow = true; A.add(bd); const far = Rz(new THREE.Mesh(new THREE.PlaneGeometry(90, 90), std(0x0f4a2e, 0.5, 0.05, { envMapIntensity: 0.3 }))); far.position.y = -0.03; A.add(far);
    const blk = std(0x1b1e23, 0.55, 0.05, { envMapIntensity: 0.22 }), steel = std(0xd2d7dc, 0.25, 0.95, { envMapIntensity: 1.1 }), gold = std(0xe0b04a, 0.3, 0.95, { envMapIntensity: 1.1 });
    A.add(at(Rz(slab(2.9, 2.9, 0.18, 0.06, blk, 0.03)), 0, 0.06, 0));
    A.add(at(Rz(slab(2.9, 2.9, 0.14, 0.06, blk, 0.03, [{ x: 0, y: 0, w: 1.9, h: 1.9, r: 0.05 }])), 0, 0.22, 0));
    const lidM = std(0x1b1e23, 0.55, 0.05, { envMapIntensity: 0.22, transparent: true }); const lid = new THREE.Group(); lid.add(Rz(slab(2.9, 2.9, 0.07, 0.06, lidM, 0.03)));
    const txt = Rz(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ transparent: true, map: tex(1024, 1024, (g) => { g.fillStyle = '#aab2bc'; g.textAlign = 'center'; g.font = '750 118px Inter'; g.fillText('MIKRO-', 512, 480); g.fillText('KONTROLER', 512, 610); g.beginPath(); g.arc(96, 928, 38, 0, 7); g.fillStyle = '#3a414b'; g.fill(); }) }))); txt.position.y = 0.073; lid.add(txt); A.add(lid);
    for (let s = 0; s < 4; s++) { const q = new THREE.Group(); for (let i = 0; i < 16; i++) { const u = -1.24 + i * 0.165; q.add(at(box(0.075, 0.03, 0.24, steel), u, 0.2, 1.54), at(box(0.075, 0.2, 0.03, steel), u, 0.105, 1.65), at(box(0.075, 0.028, 0.22, steel), u, 0.015, 1.75)); } q.rotation.y = s * Math.PI / 2; A.add(q); }
    const dieT = tex(3072, 3072, (g, w) => { g.scale(1.5, 1.5); w = 2048; const q = g.createLinearGradient(0, 0, w, w); q.addColorStop(0, '#3c4f86'); q.addColorStop(0.5, '#6a4b8c'); q.addColorStop(1, '#2c6d86'); g.fillStyle = q; g.fillRect(0, 0, w, w); let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      [[90, 90, 900, 655, 0], [1030, 90, 928, 655, 1], [90, 785, 565, 478, 2], [1393, 785, 565, 478, 0], [90, 1303, 1100, 655, 1], [1230, 1303, 728, 655, 2]].forEach(([x, y, a, b, k]) => { g.fillStyle = ['rgba(143,190,255,.24)', 'rgba(255,190,120,.24)', 'rgba(140,240,190,.22)'][k]; g.fillRect(x, y, a, b); g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + rnd() * 0.15})`; const c = 14; g.fillRect(x + (rnd() * a / c | 0) * c, y + (rnd() * b / c | 0) * c, k === 1 ? 10 : 10 + (rnd() * 6 | 0) * c, 10); } g.restore(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; g.strokeRect(x, y, a, b); });
      { const k = 2048 / 1.3 * SC, a = 74 * k + 16, b = 74 * 0.72 * k + 16; g.fillStyle = '#0a1120'; g.fillRect(1024 - a / 2, 1024 - b / 2, a, b); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.strokeRect(1024 - a / 2 - 6, 1024 - b / 2 - 6, a + 12, b + 12); }
      g.fillStyle = '#e8c25e'; for (let i = 0; i < 22; i++) [[60 + i * 90, 16], [60 + i * 90, 1990], [16, 60 + i * 90], [1990, 60 + i * 90]].forEach(([x, y]) => g.fillRect(x, y, 42, 42)); });
    A.add(at(box(1.8, 0.02, 1.8, gold), 0, 0.235, 0)); const die = at(box(1.3, 0.06, 1.3, std(0x4a5266, 0.3, 0.6)), 0, 0.27, 0); A.add(die); const df = Rz(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), std(0xffffff, 0.22, 0.45, { map: dieT, envMapIntensity: 0.9 }))); df.position.y = 0.302; A.add(df);
    for (let s = 0; s < 4; s++) { const q = new THREE.Group(); for (let i = 0; i < 14; i++) { const u = (i - 6.5) / 6.5; q.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(u * 0.56, 0.3, 0.63), new THREE.Vector3(u * 0.7, 0.45, 0.72), new THREE.Vector3(u * 0.84, 0.25, 0.88)), 14, 0.006, 6), gold)); } q.rotation.y = s * Math.PI / 2; A.add(q); }

    /* the field: every block is one switch (body + gate bar), the lit ones are "1" */
    const B = new THREE.Group(); B.visible = false; B.position.set(0, TOP, 0); B.scale.setScalar(SC); scene.add(B); const N = 74, n = N * N;
    const base = Rz(new THREE.Mesh(new THREE.PlaneGeometry(74, 74 * 0.72), std(0x070d18, 0.9, 0, { envMapIntensity: 0.05 }))); B.add(base);
    const bev = (w, d, h) => { const b = 0.022, g = new THREE.ExtrudeGeometry(T3.rr(w - 2 * b, d - 2 * b, 0.02), { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: 2 }); g.translate(0, 0, b - h / 2); g.rotateX(-Math.PI / 2); return g; };
    const im = (g, m) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; B.add(o); return o; };
    const body = im(bev(0.72, 0.34, 0.16), std(0x2a3a55, 0.45, 0.2, { envMapIntensity: 0.16 })), gate = im(bev(0.15, 0.5, 0.26), std(0x9fb0c8, 0.35, 0.5, { envMapIntensity: 0.3 })), chan = im(new THREE.BoxGeometry(0.74, 0.03, 0.17), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const M = new THREE.Matrix4(), HI = (N / 2 | 0) * N + (N / 2 | 0); for (let i = 0; i < n; i++) { const x = (i % N - N / 2) * 1.0, z = ((i / N | 0) - N / 2) * 0.72; body.setMatrixAt(i, M.makeTranslation(x, 0.08, z)); gate.setMatrixAt(i, M.makeTranslation(x, 0.13, z)); chan.setMatrixAt(i, M.makeTranslation(x, 0.165, z)); }
    M.makeScale(0, 0, 0); [body, gate, chan].forEach((o) => { o.setMatrixAt(HI, M); });
    /* the hero transistor in the middle of the field */
    const T = new THREE.Group(); B.add(T); const gm = std(0x9fb0c8, 0.3, 0.5, { envMapIntensity: 0.4, emissive: 0x1f6fd1, emissiveIntensity: 0 }), cm = std(0x0c1320, 0.5, 0, { envMapIntensity: 0.1, emissive: 0xf2a900, emissiveIntensity: 0 }), cu = std(0xc98a3a, 0.28, 0.9, { envMapIntensity: 0.8 });
    T.add(Rz(slab(0.8, 0.4, 0.13, 0.05, std(0x33445f, 0.45, 0.2, { envMapIntensity: 0.25 }), 0.018))); T.add(at(Rz(slab(0.72, 0.16, 0.03, 0.02, cm, 0.006)), 0, 0.125, 0));
    [-0.29, 0.29].forEach((x) => { T.add(at(Rz(slab(0.17, 0.27, 0.07, 0.03, cu, 0.012)), x, 0.13, 0), at(T3.cyl(0.045, 0.045, 0.16, cu, 24), x, 0.27, 0)); }); T.add(at(Rz(slab(0.13, 0.56, 0.12, 0.03, gm, 0.016)), 0, 0.165, 0), at(T3.cyl(0.04, 0.04, 0.14, gm, 24), 0, 0.33, -0.2));
    const dots = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(T3.glow('#F2A900')); s.scale.setScalar(0.11); T.add(s); return s; });
    const col = new Float32Array(n), cc = new THREE.Color(); for (let i = 0; i < n; i++) chan.setColorAt(i, cc.setRGB(0.1, 0.16, 0.28));
    return { gm, cm, dots, hv: 0, r, scene, cam, A, B, lid, lidM, txt, chan, n, N, col, cc, sun, k: 0, d: 0, fog: (scene.fog = new THREE.Fog(0x0b1424, 7, 27)), lit: new Float32Array(n) };
  }
  Deck.register('selam', {
    steps: 1, // one press plays it all: the lid (go 0→1), then the dive (go 1→2)
    enter(el, c) {
      if (!c.S) { const m = el.querySelector('.mount'); m.innerHTML = '<div class="ch3"></div>'; c.S = build(m.querySelector('.ch3')); c.S.txt.visible = false; }
      c.snap = 1; c.n = c.n || 0; c.go = c.n; c.t = 0;
    },
    step(n, el, c) { c.n = n * 2; if (c.snap) c.go = c.n; },
    // go 0→1: the lid comes off; 1→2: the dive. The distance shrinks by the same factor every moment, so no stage is skipped.
    frame(t, dt, el, c) {
      const S = c.S, L = Deck.util.lerp, e = Kit.ease, cl = (x) => Math.max(0, Math.min(1, x)); c.t += dt; c.snap = 0;
      const v = c.go < 1 ? 1 / 2.6 : 1 / 9; c.go += Math.max(-dt * (c.go > 1 ? 0.45 : 0.8), Math.min(dt * v, c.n - c.go));
      const p = cl(c.go), d = cl(c.go - 1), q = d - Math.sin(d * 2 * Math.PI) / (2 * Math.PI) * 0.75, m = e(cl((p - 0.25) / 0.75));
      const up = e(cl(p / 0.5)), off = Math.pow(cl((p - 0.3) / 0.7), 2); S.lid.visible = p < 1; S.lid.position.set(-7.5 * off, 0.362 + 0.5 * up + 0.9 * off, -1.5 * off); S.lid.rotation.set(0.12 * up, 0.5 * off, 0.16 * up + 0.7 * off);
      const D = Math.exp(L(Math.log(L(6.6, 3.7, m)), Math.log(2.3 * SC), q)), u = D / SC; // distance to the target, in chip units and in transistor units
      const h = L(L(L(0.92, 1.02, m), 1.32, e(cl(q / 0.5))), 0.56, e(cl((q - 0.66) / 0.34))), a = L(L(-0.75, -0.45, m), 0.5, q) + 0.05 * Math.sin(c.t * 0.45), ty = L(0.25, TOP + 0.14 * SC, cl(q * 3));
      S.cam.position.set(Math.sin(a) * Math.cos(h) * D, ty + Math.sin(h) * D, Math.cos(a) * Math.cos(h) * D); S.cam.lookAt(0, ty, 0); S.cam.near = D * 0.08; S.cam.far = D * 40; S.cam.updateProjectionMatrix(); S.fog.near = D * 3; S.fog.far = D * 12;
      // the light's shadow box shrinks together with the view
      const k = D / 6.6, sc = S.sun.shadow.camera; S.sun.target.position.set(0, ty, 0); S.sun.target.updateMatrixWorld(); S.sun.position.set(-5 * k, ty + 9 * k, 5 * k); Object.assign(sc, { left: -4 * k, right: 4 * k, top: 4 * k, bottom: -4 * k, near: 0.5 * k, far: 30 * k }); sc.updateProjectionMatrix(); S.sun.shadow.normalBias = 0.02 * k; S.sun.intensity = L(0.8, 0.45, q);
      S.B.visible = p > 0; S.A.visible = u > 8;
      if (S.B.visible) {
        S.B.scale.y = SC * L(0.03, 1, e(cl((1.1 - D) / 0.85))); // the blocks rise as the camera comes in
        c.k = (c.k || 0) + dt; if (c.k > 0.07) { c.k = 0; const g = L(1, 0.3, cl((q - 0.7) / 0.3)); // switches flicker on and off, calmer near the end
          for (let i = 0; i < 260; i++) S.lit[Math.random() * S.n | 0] = 1; for (let i = 0; i < S.n; i++) { const w = (S.lit[i] *= 0.8) * g; S.chan.setColorAt(i, S.cc.setRGB(0.03 + 0.92 * w, 0.07 + 0.55 * w, 0.15 - 0.1 * w)); } S.chan.instanceColor.needsUpdate = true; }
        const on = d < 1 || c.t % 4 < 2.4 ? 1 : 0; S.hv = Kit.toward(S.hv, on, dt, 9); S.gm.emissiveIntensity = 0.9 * S.hv; S.cm.emissiveIntensity = 0.75 * S.hv; // the one transistor: the signal opens it, current passes
        S.dots.forEach((o, i) => { const x = (c.t * 0.4 + i / S.dots.length) % 1; o.position.set(-0.4 + 0.8 * x, 0.185, 0.06 * Math.sin(i * 2.4)); o.material.opacity = S.hv * Math.min(1, x * 8, (1 - x) * 8); });
      }
      S.cam.updateMatrixWorld(); S.r.render(S.scene, S.cam);
    },
  });
})();
