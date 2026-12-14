/* Slide 10 · Lampu dengan listrik AC.
   Left: the voltage over the last second (red).
   Right: a small three.js scene — bulb in a ceramic socket on a board, fed by a
   2-wire cable (L + N). Beads inside the wires slide back and forth with the
   voltage, the filament glows with power ∝ v² smoothed by its heat inertia.
   Slider: frequency 0.5 – 50 Hz. */
(function () {
  const TAU = Math.PI * 2;
  const TAU_FIL = 0.025;       // filament thermal time constant (s)
  const WINDOW = 1.0;          // seconds of voltage history shown
  const glow = (T) => (1 - Math.exp(-3 * T)) / (1 - Math.exp(-3));
  const toF = (s) => 0.5 * Math.pow(100, s);
  const toS = (f) => Math.log(f / 0.5) / Math.log(100);
  const CW = 1100, CH = 900;    // 3D canvas size on the 1920×1080 stage

  function build3D(host) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(CW, CH, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'lp-3d';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, CW / CH, 0.1, 100);
    camera.position.set(3.0, 1.9, 6.6);
    camera.lookAt(-0.55, -0.05, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c8, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.75);
    sun.position.set(3, 6, 4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
    scene.add(sun);
    const bulbLight = new THREE.PointLight(0xffb347, 0, 6, 2);
    bulbLight.position.set(0, 0.75, 0);
    scene.add(bulbLight);

    // board
    const wood = new THREE.MeshStandardMaterial({ color: 0xc89b6d, roughness: 0.75 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.6), wood);
    board.position.set(-0.5, -1.0, 0); board.receiveShadow = true; scene.add(board);

    // ceramic socket
    const ceramic = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.35 });
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.55, 48), ceramic);
    sock.position.y = -0.66; sock.castShadow = true; scene.add(sock);
    const sockTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.12, 48), ceramic);
    sockTop.position.y = -0.33; scene.add(sockTop);

    // screw base
    const brass = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, metalness: 0.9, roughness: 0.3 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.32, 40), brass);
    base.position.y = -0.12; scene.add(base);
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 8, 40), brass);
      r.rotation.x = Math.PI / 2; r.position.y = -0.24 + i * 0.075; scene.add(r);
    }

    // glass (lathe profile)
    const prof = [new THREE.Vector2(0.17, 0.02), new THREE.Vector2(0.18, 0.15), new THREE.Vector2(0.24, 0.28)];
    for (let a = -50; a <= 90; a += 5) { const r = a * Math.PI / 180; prof.push(new THREE.Vector2(Math.max(0.001, 0.52 * Math.cos(r)), 0.78 + 0.52 * Math.sin(r))); }
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xdfe7f0, transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.1, emissive: 0xffc35a, emissiveIntensity: 0, depthWrite: false });
    const glassGeo = new THREE.LatheGeometry(prof, 64);
    // inner (back) faces drawn darker → the glass reads as a shape even on a white slide
    const glassBack = new THREE.Mesh(glassGeo, new THREE.MeshStandardMaterial({ color: 0xa9b4c2, transparent: true, opacity: 0.45, side: THREE.BackSide, depthWrite: false }));
    scene.add(glassBack);
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.castShadow = false; scene.add(glass);
    // thin silhouette rim
    const rim = new THREE.Mesh(glassGeo, new THREE.MeshBasicMaterial({ color: 0x8c97a6, side: THREE.BackSide, transparent: true, opacity: 0.5 }));
    rim.scale.setScalar(1.02); rim.position.y = -0.012; scene.add(rim);

    // filament + supports
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x8b929b, metalness: 0.7, roughness: 0.4 });
    [-0.07, 0.07].forEach((x) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 8), wireMat);
      s.position.set(x, 0.42, 0); scene.add(s);
    });
    const fpts = [];
    for (let i = 0; i <= 60; i++) { const u = i / 60; fpts.push(new THREE.Vector3(-0.07 + 0.14 * u, 0.72 + 0.03 * Math.sin(u * TAU * 4), 0.02 * Math.cos(u * TAU * 4))); }
    const filMat = new THREE.MeshStandardMaterial({ color: 0x555555, emissive: 0xffa040, emissiveIntensity: 0 });
    const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fpts), 80, 0.012, 6), filMat);
    scene.add(fil);

    // soft halo sprite
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, 'rgba(255,220,120,1)'); grd.addColorStop(0.35, 'rgba(255,190,70,.45)'); grd.addColorStop(1, 'rgba(255,170,40,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, opacity: 0 }));
    halo.position.set(0, 0.72, 0); halo.scale.set(2.4, 2.4, 1); scene.add(halo);

    // 2-wire cable: from the socket, along the board, off to the left
    const mkCurve = (dz) => new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, -0.72, dz), new THREE.Vector3(-0.7, -0.86, dz * 1.4),
      new THREE.Vector3(-1.2, -0.9, dz * 2 + 0.15), new THREE.Vector3(-1.75, -0.9, dz * 2 + 0.35), new THREE.Vector3(-2.3, -0.72, dz * 2 + 0.4), new THREE.Vector3(-5.5, -0.55, dz * 2 + 0.3),
    ]);
    const cables = [
      { curve: mkCurve(-0.06), color: 0xd7263d, beadCol: 0xffe2a0 },   // L (fasa)
      { curve: mkCurve(0.06), color: 0x5b8fd6, beadCol: 0xffe2a0 },    // N (netral)
    ].map((c) => {
      const tube = new THREE.Mesh(new THREE.TubeGeometry(c.curve, 120, 0.045, 12), new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.45, transparent: true, opacity: 0.55 }));
      tube.castShadow = true; scene.add(tube);
      const core = new THREE.Mesh(new THREE.TubeGeometry(c.curve, 120, 0.016, 8), new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 0.8, roughness: 0.35 }));
      scene.add(core);
      const beads = [];
      for (let i = 0; i < 14; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: c.beadCol }));
        b.userData.u = i / 14; scene.add(b); beads.push(b);
      }
      return { curve: c.curve, beads };
    });

    return { renderer, scene, camera, bulbLight, glassMat, filMat, halo, cables };
  }

  Deck.register('lampu', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><h2>Lampu dengan listrik AC</h2></div>
        <div class="plate" style="position:absolute; left:120px; top:210px; width:980px; height:640px; z-index:2;">
          <canvas class="full"></canvas>
          <div style="position:absolute; left:34px; top:22px;"><span class="legend" style="color:#D7263D"><i></i>tegangan</span></div>
        </div>
        <div class="lp-stage" style="position:absolute; left:${1920 - CW - 20}px; top:150px; width:${CW}px; height:${CH}px; z-index:1;"></div>
        <div class="lp-ctl" style="position:absolute; left:120px; top:888px; display:flex; gap:20px; align-items:center; z-index:2;"></div>`;
      c.cv = m.querySelector('canvas');
      c.f = 1; c.ph = 0; c.T = 0; c.b = 0; c.simT = 0; c.q = 0;
      c.hist = [];
      if (typeof THREE !== 'undefined') c.s3 = build3D(m.querySelector('.lp-stage'));
      const ctl = m.querySelector('.lp-ctl');
      c.sl = Viz.slider({
        label: 'Frekuensi', min: 0, max: 1, step: 0.001, value: toS(1),
        format: () => `${c.f < 10 ? c.f.toFixed(1).replace('.', ',') : Math.round(c.f)} <small>Hz</small>`,
        onInput: (s) => { c.f = toF(s); },
      });
      ctl.appendChild(c.sl.el);
      const pre = document.createElement('div'); pre.className = 'seg';
      [[1, '1 Hz'], [5, '5 Hz'], [50, '50 Hz · PLN']].forEach(([f, lbl]) => {
        const b = document.createElement('button'); b.textContent = lbl;
        b.addEventListener('click', (e) => { e.stopPropagation(); c.sl.set(toS(f)); b.blur(); });
        pre.appendChild(b);
      });
      ctl.appendChild(pre);
      c.pre = pre;
      c.sl.set(toS(1));
    },
    frame(t, dt, el, c) {
      if (!c.built) return;
      // --- simulate with sub-steps ---
      const f = c.f;
      const n = Math.max(1, Math.ceil(dt * f * 60));
      const h = dt / n;
      let acc = 0, v = 0;
      for (let i = 0; i < n; i++) {
        c.ph += f * h; c.simT += h;
        v = Math.sin(TAU * c.ph);
        c.T += (v * v - c.T) * (1 - Math.exp(-h / TAU_FIL));
        acc += c.T;
        c.q += v * h;                                      // charge moved (for the beads)
        c.hist.push([c.simT, v]);
      }
      c.b = glow(acc / n);
      while (c.hist.length && c.hist[0][0] < c.simT - WINDOW) c.hist.shift();
      [...c.pre.children].forEach((b, i) => b.setAttribute('aria-checked', Math.abs(c.f - [1, 5, 50][i]) < 0.05 * [1, 5, 50][i]));

      // --- 3D bulb ---
      if (c.s3) {
        const S = c.s3, B = c.b;
        S.bulbLight.intensity = B * 2.2;
        S.glassMat.emissiveIntensity = B * 0.9;
        S.glassMat.opacity = 0.28 + B * 0.45;
        S.filMat.emissiveIntensity = B * 4;
        S.halo.material.opacity = B * 0.8;
        // beads drift with the current: L and N move in opposite directions (a loop)
        const amp = 0.12 / Math.max(1, f * 0.6);           // displacement per cycle shrinks at high f
        const shift = c.q * 2 * Math.PI * Math.min(f, 6) * amp;
        S.cables.forEach((cb, k) => {
          cb.beads.forEach((bd) => {
            let u = (bd.userData.u + (k ? -shift : shift)) % 1; if (u < 0) u += 1;
            bd.position.copy(cb.curve.getPointAt(u));
            bd.material.color.setRGB(1, 0.85 + 0.15 * B, 0.55 + 0.3 * B);
            bd.visible = u > 0.04;
          });
        });
        S.renderer.render(S.scene, S.camera);
      }

      // --- voltage graph ---
      const { g, w, h: H } = Deck.util.canvas(c.cv);
      g.clearRect(0, 0, w, H);
      const L = 120, Rr = w - 40;
      const vy0 = 90, vy1 = H - 60, vcy = (vy0 + vy1) / 2, va = (vy1 - vy0) / 2;
      const X = (time) => Rr - (c.simT - time) / WINDOW * (Rr - L);
      g.lineWidth = 2; g.strokeStyle = '#E5E7EB';
      [vy0, vy1].forEach((y) => { g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); });
      g.strokeStyle = '#9CA3AF'; g.beginPath(); g.moveTo(L, vcy); g.lineTo(Rr, vcy); g.stroke();
      g.fillStyle = '#6B7280'; g.font = '500 24px Inter'; g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText('+311 V', L - 16, vy0); g.fillText('0', L - 16, vcy); g.fillText('−311 V', L - 16, vy1);
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath(); c.hist.forEach(([tt, vv], i) => { const x = X(tt), y = vcy - vv * va; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.strokeStyle = '#D7263D'; g.lineWidth = f > 20 ? 3 : 6; g.stroke();
      const last = c.hist[c.hist.length - 1];
      g.fillStyle = '#fff'; g.strokeStyle = '#D7263D'; g.lineWidth = 5;
      g.beginPath(); g.arc(Rr, vcy - last[1] * va, 12, 0, TAU); g.fill(); g.stroke();
    },
  });
})();
