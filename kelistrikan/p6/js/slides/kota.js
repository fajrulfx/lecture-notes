/* Slide 5: "Elektronika" over a dark 3D circuit board, chips like a city at night, signals running along the traces */
(function () {
  const { rr, std, tex } = T3, W = 1920, H = 1080, G = 0.2;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  // [x, z, width, depth, height, glowing die?]
  const CH = [[0, -3.4, 4.2, 4.2, 0.42, 1], [-7.4, -1.6, 3, 3, 0.34, 0], [7.2, -2.2, 3.2, 3.2, 0.34, 1], [-3.8, 3.2, 2.2, 2.2, 0.28, 0], [4.6, 3.4, 2.6, 1.6, 0.28, 0], [-11, -8, 4, 3.2, 0.36, 1], [-3.6, -10, 3, 3, 0.34, 0], [4.4, -10.4, 3.6, 2.6, 0.34, 0], [11.4, -9, 3.4, 3.4, 0.36, 0], [-9.4, 5, 2.2, 1.4, 0.26, 0], [10.4, 3.6, 2, 2, 0.26, 0], [0, -17, 5, 3.4, 0.4, 1], [-9.6, -16, 3, 3, 0.34, 0], [10, -17, 3.6, 3, 0.34, 1], [-17, -13, 3.4, 3.4, 0.34, 0], [17.4, -14, 3.4, 3.4, 0.34, 0]];

  function build(host) {
    const { r, scene } = T3.make(host, W, H), cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 80), BG = 0x040a16;
    scene.background = new THREE.Color(BG); scene.fog = new THREE.Fog(BG, 13, 34);
    scene.add(new THREE.HemisphereLight(0x9cc4ff, 0x0a1020, 0.12));
    const key = new THREE.DirectionalLight(0xbfd8ff, 0.7); key.position.set(-8, 9, -9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, far: 40 }); scene.add(key);
    const M4 = new THREE.Matrix4(), ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), std(0x030b18, 0.55, 0.2, { envMapIntensity: 0.05 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const flat = (w, d, h, rad, b) => { const g = new THREE.ExtrudeGeometry(rr(w - 2 * b, d - 2 * b, rad), { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return g; };
    const inst = (g, m, list, sh = true) => { const o = new THREE.InstancedMesh(g, m, list.length); list.forEach((q, i) => { M4.makeRotationY(q[2] || 0); M4.setPosition(q[0], q[3] || 0, q[1]); o.setMatrixAt(i, M4); }); o.castShadow = o.receiveShadow = sh; o.frustumCulled = false; scene.add(o); return o; };

    /* chips */
    const used = new Set(), ck = (i, j) => i + ',' + j, body = std(0x05070b, 0.4, 0.25, { envMapIntensity: 0.16 }), pins = [], dies = [], starts = [];
    const die = tex(512, 512, (g, w) => { g.fillStyle = '#06122a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const a = Math.random(), s = 6 + Math.random() * 46; g.fillStyle = `hsla(${a < 0.78 ? 205 + Math.random() * 25 : 38},90%,${45 + Math.random() * 25}%,${0.12 + Math.random() * 0.5})`; g.fillRect((Math.random() * w / 8 | 0) * 8, (Math.random() * w / 8 | 0) * 8, s, 3 + Math.random() * 9); } g.strokeStyle = '#06122a'; g.lineWidth = 9; g.beginPath(); [[0, 200, 512, 200], [210, 0, 210, 200], [320, 200, 320, 512], [0, 360, 320, 360]].forEach((l) => { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); }); g.stroke(); });
    CH.forEach(([x, z, w, d, h, lit]) => {
      const m = new THREE.Mesh(flat(w, d, h, 0.08, 0.045), body); m.position.set(x, 0.05, z); m.castShadow = m.receiveShadow = true; scene.add(m);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), std(0x39424f, 0.6)); dot.rotation.x = -Math.PI / 2; dot.position.set(x - w / 2 + 0.28, h + 0.056, z - d / 2 + 0.28); scene.add(dot);
      if (lit) {
        const rim = new THREE.Mesh(flat(w * 0.64, d * 0.64, 0.05, 0.04, 0.015), std(0x6d5527, 0.3, 0.9, { envMapIntensity: 0.6 })); rim.position.set(x, h + 0.04, z); scene.add(rim);
        const dm = new THREE.MeshBasicMaterial({ map: die }), p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.56, d * 0.56), dm); p.rotation.x = -Math.PI / 2; p.position.set(x, h + 0.094, z); scene.add(p);
        const gl = new THREE.Sprite(T3.glow('#2f82e6')); gl.scale.set(w * 2, w * 1.1, 1); gl.position.set(x, h + 0.5, z); gl.material.blending = THREE.AdditiveBlending; gl.material.fog = true; scene.add(gl);
        const L = new THREE.PointLight(0x3d8dff, 1.6, 7, 2); L.position.set(x, h + 1.1, z); scene.add(L); dies.push({ dm, gl, L, f: rnd() * 6 });
      }
      for (let i = Math.floor((x - w / 2 - 0.3) / G); i <= Math.ceil((x + w / 2 + 0.3) / G); i++) for (let j = Math.floor((z - d / 2 - 0.3) / G); j <= Math.ceil((z + d / 2 + 0.3) / G); j++) used.add(ck(i, j));
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => { // pins and the start of each trace
        const half = (dx ? d : w) / 2 - 0.2, off = (dx ? w : d) / 2, a = [rnd() * 6 + 2 | 0, rnd() < 0.5 ? 1 : -1, rnd() * 9 + 3 | 0, rnd() * 26 + 8 | 0], c0 = dx ? z : x;
        for (let q = Math.ceil((c0 - half) / G); q <= Math.floor((c0 + half) / G); q++) { const c = q * G; pins.push(dx ? [x + dx * (off + 0.1), c, 0, 0.02] : [c, z + dz * (off + 0.1), Math.PI / 2, 0.02]); const e = Math.round(((dx ? x : z) + (dx || dz) * (off + 0.34)) / G) + (dx || dz); starts.push(dx ? [e, q, dx, dz, a] : [q, e, dx, dz, a]); }
      });
    });
    inst(flat(0.3, 0.1, 0.09, 0.02, 0.015), std(0x8f9bab, 0.28, 0.95, { envMapIntensity: 0.32 }), pins);

    /* traces: grid routed, one bend out and one bend back, stopping before they touch anything */
    const paths = [], vias = [], pos = [];
    starts.forEach(([i, j, dx, dz, [l1, s, l2, l3]]) => {
      const p = [[i, j]], go = (n, ux, uz) => { for (let k = 0; k < n; k++) { const a = i + ux, b = j + uz; if (used.has(ck(a, b)) || (ux && uz && used.has(ck(a, j)) && used.has(ck(i, b)))) return false; i = a; j = b; used.add(ck(i, j)); } p.push([i, j]); return true; };
      if (used.has(ck(i, j))) return; used.add(ck(i, j)); const o = [i, j]; const all = go(l1, dx, dz) && go(l2, dx || s, dz || s) && go(l3, dx, dz); if (!all) p.push([i, j]); if (Math.hypot(i - o[0], j - o[1]) < 3) return;
      const q = p.map(([a, b]) => [a * G, b * G]).filter((v, k, A) => !k || Math.hypot(v[0] - A[k - 1][0], v[1] - A[k - 1][1]) > 0.01); q[0] = [q[0][0] - dx * 0.34, q[0][1] - dz * 0.34]; const S = [0]; for (let k = 1; k < q.length; k++) S.push(S[k - 1] + Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1])); paths.push({ q, S, L: S[S.length - 1] }); vias.push([...q[q.length - 1], 0, 0.012]);
      for (let k = 1; k < q.length; k++) { const [a, b] = [q[k - 1], q[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 0.034, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = -uz * w, nz = ux * w, A = [a[0] - ux * w * 0.4, a[1] - uz * w * 0.4], B = [b[0] + ux * w * 0.4, b[1] + uz * w * 0.4], y = 0.012; pos.push(A[0] + nx, y, A[1] + nz, B[0] + nx, y, B[1] + nz, B[0] - nx, y, B[1] - nz, A[0] + nx, y, A[1] + nz, B[0] - nx, y, B[1] - nz, A[0] - nx, y, A[1] - nz); }
    });
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); scene.add(new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: 0x0a2a56, side: THREE.DoubleSide })));
    const ring = new THREE.RingGeometry(0.035, 0.085, 18); ring.rotateX(-Math.PI / 2); inst(ring, new THREE.MeshBasicMaterial({ color: 0x7a5312 }), vias, false);

    /* small parts in the empty places */
    const free = (x, z) => { for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) if (used.has(ck(Math.round(x / G) + a, Math.round(z / G) + b))) return false; for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) used.add(ck(Math.round(x / G) + a, Math.round(z / G) + b)); return true; };
    const sm = []; for (let k = 0; k < 2600 && sm.length < 110; k++) { const x = rnd() * 38 - 19, z = rnd() * 27 - 20; if (free(x, z)) sm.push([x, z, 0, 0]); }
    inst(flat(0.34, 0.36, 0.22, 0.03, 0.02), std(0x2a1a0c, 0.5, 0.1, { envMapIntensity: 0.2 }), sm); inst(flat(0.6, 0.35, 0.2, 0.03, 0.02), std(0x8f9bab, 0.3, 0.95, { envMapIntensity: 0.28 }), sm);

    /* signals: a bright head and a fading tail */
    const N = 460, TL = 20, long = paths.filter((p) => p.L > 1.6), geo = new THREE.BufferGeometry(), pp = new Float32Array(N * TL * 3), pc = new Float32Array(N * TL * 3); geo.setAttribute('position', new THREE.BufferAttribute(pp, 3)); geo.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    const pm = new THREE.PointsMaterial({ size: 0.36, map: T3.glow('#ffffff').map, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), pt = new THREE.Points(geo, pm); pt.frustumCulled = false; scene.add(pt);
    const sig = Array.from({ length: N }, () => ({ p: long[rnd() * long.length | 0], s: rnd() * 6 - 2, v: 2 + rnd() * 2.6, back: rnd() < 0.5, col: rnd() < 0.72 ? [0.1, 0.45, 1] : [1, 0.42, 0.03] }));
    return { r, scene, cam, dies, sig, long, pp, pc, geo, TL };
  }

  Deck.register('elektronika', {
    enter(el, c) { if (!c.S) c.S = build(el.querySelector('.kt')); c.t = 0; },
    frame(t, dt, el, c) {
      const S = c.S, { sig, pp, pc, TL } = S; c.t += dt; const q = c.t, a = 0.06 + 0.012 * Math.sin(q * 0.2); // the camera stays put, only the signals move
      S.cam.position.set(Math.sin(a) * 12.6, 5.4 + 0.04 * Math.sin(q * 0.27), Math.cos(a) * 12.6 - 1.5); S.cam.lookAt(0, 0, -3.6);
      S.dies.forEach((d) => { const v = 0.8 + 0.2 * Math.sin(q * 1.7 + d.f); d.dm.color.setScalar(v); d.gl.material.opacity = 0.42 * v; d.L.intensity = 1.6 * v; });
      sig.forEach((g, i) => {
        g.s += g.v * dt; if (g.s > g.p.L + 1.3) { g.p = S.long[Math.random() * S.long.length | 0]; g.s = -Math.random() * 1.5; g.back = Math.random() < 0.5; }
        for (let k = 0; k < TL; k++) { const s0 = g.s - k * 0.06, o = (i * TL + k) * 3, on = s0 > 0 && s0 < g.p.L, f = on ? Math.pow(1 - k / TL, 1.8) * (k ? 0.75 : 1.2) : 0; let s = Math.max(0, Math.min(g.p.L, s0)); if (g.back) s = g.p.L - s; let j = 1; while (j < g.p.S.length - 1 && g.p.S[j] < s) j++; const A = g.p.q[j - 1], B = g.p.q[j], w = (s - g.p.S[j - 1]) / (g.p.S[j] - g.p.S[j - 1]); pp[o] = A[0] + (B[0] - A[0]) * w; pp[o + 1] = 0.05; pp[o + 2] = A[1] + (B[1] - A[1]) * w; pc[o] = g.col[0] * f; pc[o + 1] = g.col[1] * f; pc[o + 2] = g.col[2] * f; }
      });
      S.geo.attributes.position.needsUpdate = S.geo.attributes.color.needsUpdate = true; S.r.render(S.scene, S.cam);
    },
  });
})();
