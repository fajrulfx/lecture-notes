/* Slide 20 · 3. Gerakan motor lebih stabil — rotating magnetic field.
   Left: three.js induction-motor stator (6 teeth = 3 coil pairs at 12/4/8 o'clock
   and their partners at 6/10/2), each coil coloured by the phase that feeds it and
   glowing with |i|. In the bore: one thin arrow per coil pair (field ∝ its phase
   current, along its own axis) and the thick dark resultant (their vector sum).
   3 fasa → resultant has constant length 1.5 and rotates (12 → 4 → 8), the
   squirrel-cage rotor is dragged along. 1 fasa → only the R pair: field just
   pulses along one axis, the rotor only hums.
   Right: R/S/T sines over one cycle with a moving "now" cursor.
   Controls: 1 fasa | 3 fasa, "Tukar 2 fasa" (S ↔ T on the 4 & 8 o'clock coils →
   reverse). Click the motor or press P to pause. */
(function () {
  const TAU = Math.PI * 2;
  const FE = 0.3;                         // electrical (= field) revolutions per second, slowed down
  const CW = 1080, CH = 900;              // 3D canvas size on the stage
  const PH = ['#D7263D', '#E8A317', '#1F6FD1'];
  const PN = ['R', 'S', 'T'];
  const INK = 0x1f2328;
  // coil axes: 12, 4, 8 o'clock (angle from +x, CCW)
  const AX = [90, -30, -150].map((d) => d * Math.PI / 180);

  // geometry (world units)
  const RO = 2.35, RY = 1.82, RT = 1.27, SH = 0.1, TW = 0.24, SW = 0.44, D = 1.3;
  const RR = 1.17;                        // rotor radius
  const AZ = 0.62;                        // z of the arrows (in front of the rotor)
  const A1 = 0.76;                        // one coil's arrow length at peak current
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>';

  /* ---------------- 3D ---------------- */
  function statorShape() {
    const s = new THREE.Shape();
    s.absarc(0, 0, RO, 0, TAU, false);
    const hole = new THREE.Path();
    const pts = [];
    const P = (th, r, v) => new THREE.Vector2(r * Math.cos(th) - v * Math.sin(th), r * Math.sin(th) + v * Math.cos(th));
    for (let k = 0; k < 6; k++) {
      const th = Math.PI / 2 + k * Math.PI / 3;
      const ry = Math.sqrt(RY * RY - TW * TW);
      pts.push(P(th, ry, -TW), P(th, RT + SH, -TW), P(th, RT + SH + 0.02, -SW), P(th, RT + 0.01, -SW));
      const a = Math.asin(SW / RT);
      for (let i = 1; i < 12; i++) { const q = th - a + (2 * a * i) / 12; pts.push(new THREE.Vector2(RT * Math.cos(q), RT * Math.sin(q))); }
      pts.push(P(th, RT + 0.01, SW), P(th, RT + SH + 0.02, SW), P(th, RT + SH, TW), P(th, ry, TW));
      // yoke arc to the next tooth
      const a0 = th + Math.asin(TW / RY), a1 = th + Math.PI / 3 - Math.asin(TW / RY);
      for (let i = 1; i < 10; i++) { const q = a0 + (a1 - a0) * i / 10; pts.push(new THREE.Vector2(RY * Math.cos(q), RY * Math.sin(q))); }
    }
    hole.setFromPoints(pts.reverse());
    s.holes.push(hole);
    return s;
  }

  function coilGroup(th, mat) {
    // a few turns of conductor wrapped round the tooth (loop in the tangential-z plane)
    const g = new THREE.Group();
    const hw = TW + 0.1, hd = D / 2 + 0.08, cr = 0.1;
    const loop = new THREE.Path();
    loop.moveTo(-hw + cr, -hd);
    loop.lineTo(hw - cr, -hd); loop.quadraticCurveTo(hw, -hd, hw, -hd + cr);
    loop.lineTo(hw, hd - cr); loop.quadraticCurveTo(hw, hd, hw - cr, hd);
    loop.lineTo(-hw + cr, hd); loop.quadraticCurveTo(-hw, hd, -hw, hd - cr);
    loop.lineTo(-hw, -hd + cr); loop.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
    const p2 = loop.getSpacedPoints(80);
    const n = 4;
    for (let j = 0; j < n; j++) {
      const r = RT + SH + 0.1 + j * 0.105;
      const grow = j * 0.012;
      const pts = p2.map((p) => {
        const v = p.x * (1 + grow), z = p.y * (1 + grow * 0.6) - D / 2;
        return new THREE.Vector3(r * Math.cos(th) - v * Math.sin(th), r * Math.sin(th) + v * Math.cos(th), z);
      });
      const curve = new THREE.CatmullRomCurve3(pts, true);
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.055, 10, true), mat);
      g.add(m);
    }
    return g;
  }

  function makeArrow(color, shaftR, headR, headL, opacity) {
    const mat = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.35, transparent: opacity < 1, opacity });
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(shaftR, shaftR, 1, 20), mat);
    const head = new THREE.Mesh(new THREE.ConeGeometry(headR, headL, 28), mat);
    const base = new THREE.Mesh(new THREE.SphereGeometry(shaftR * 1.25, 16, 12), mat);
    g.add(shaft, head, base);
    g.position.z = AZ;
    return {
      g, mat,
      set(angle, len) {
        let a = angle, L = len;
        if (L < 0) { L = -L; a += Math.PI; }
        g.rotation.z = a - Math.PI / 2;
        const k = Math.min(1, L / headL);
        const sl = Math.max(0.0001, L - headL);
        shaft.scale.y = sl; shaft.position.y = sl / 2;
        head.scale.set(k, k, k); head.position.y = sl + headL * k / 2;
        g.visible = L > 0.004;
      },
    };
  }

  function build3D(host) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(CW, CH, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.className = 'mf-3d';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, CW / CH, 0.1, 100);
    camera.position.set(1.5, 1.7, 12.4);
    camera.lookAt(0.12, 0.02, -0.5);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9bfc8, 0.7));
    const sun = new THREE.DirectionalLight(0xffffff, 0.7);
    sun.position.set(4, 6, 8); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffffff, 0.25);
    fill.position.set(-6, -2, 4); scene.add(fill);

    // stator: laminated steel ring with 6 teeth
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa4af, metalness: 0.3, roughness: 0.6 });
    const statGeo = new THREE.ExtrudeGeometry(statorShape(), { depth: D, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 96 });
    const stator = new THREE.Mesh(statGeo, steel);
    stator.position.z = -D; scene.add(stator);
    // lamination lines on the outer surface
    const lamMat = new THREE.LineBasicMaterial({ color: 0x8a939e, transparent: true, opacity: 0.55 });
    for (let i = 1; i < 14; i++) {
      const z = -D + (D * i) / 14;
      const pts = []; for (let a = 0; a <= 96; a++) { const q = (a / 96) * TAU; pts.push(new THREE.Vector3((RO + 0.032) * Math.cos(q), (RO + 0.032) * Math.sin(q), z)); }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lamMat));
    }
    // front face outline (crisper on a projector)
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ShapeGeometry(statorShape(), 96), 20), new THREE.LineBasicMaterial({ color: 0x7d8691 }));
    edge.position.z = 0.035; scene.add(edge);

    // teeth k = 0..5 at 90°+60°k → 12, 10, 8, 6, 4, 2 o'clock; pairs 12↔6, 4↔10, 8↔2
    const coils = [];
    const toothAngle = (k) => Math.PI / 2 + k * Math.PI / 3;
    const pairOf = [[0, 3], [4, 1], [2, 5]];   // [main, partner] for 12, 4, 8 o'clock
    pairOf.forEach(([a, b], k) => {
      const mat = new THREE.MeshStandardMaterial({ color: PH[k], emissive: PH[k], emissiveIntensity: 0, metalness: 0.25, roughness: 0.45 });
      const matB = new THREE.MeshStandardMaterial({ color: PH[k], emissive: PH[k], emissiveIntensity: 0, metalness: 0.25, roughness: 0.45, transparent: true, opacity: 0.55 });
      scene.add(coilGroup(toothAngle(a), mat));
      scene.add(coilGroup(toothAngle(b), matB));
      coils.push({ mat, matB, col: new THREE.Color(PH[k]) });
    });

    // rotor: squirrel cage (steel core, aluminium end ring with fan fins, shaft with key)
    const rotor = new THREE.Group(); scene.add(rotor);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, D * 0.96, 96), new THREE.MeshStandardMaterial({ color: 0x8f98a3, metalness: 0.4, roughness: 0.5 }));
    core.rotation.x = Math.PI / 2; core.position.z = -D / 2; rotor.add(core);
    const face = new THREE.Mesh(new THREE.CircleGeometry(RR - 0.005, 96), new THREE.MeshStandardMaterial({ color: 0xe9ecef, metalness: 0.1, roughness: 0.7 }));
    face.position.z = 0.002; rotor.add(face);
    const alu = new THREE.MeshStandardMaterial({ color: 0xc4cad1, metalness: 0.55, roughness: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RR - 0.13, 0.09, 14, 96), alu);
    ring.position.z = 0.04; rotor.add(ring);
    const bars = new THREE.MeshStandardMaterial({ color: 0xb2b9c1, metalness: 0.5, roughness: 0.4 });
    for (let i = 0; i < 28; i++) {
      const q = (i / 28) * TAU;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 10), bars);
      b.rotation.x = Math.PI / 2; b.position.set((RR - 0.13) * Math.cos(q), (RR - 0.13) * Math.sin(q), 0.1); rotor.add(b);
    }
    const finMat = new THREE.MeshStandardMaterial({ color: 0xaab2bb, metalness: 0.4, roughness: 0.5 });
    for (let i = 0; i < 6; i++) {
      const q = (i / 6) * TAU;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.1), finMat);
      fin.position.set(0.82 * Math.cos(q), 0.82 * Math.sin(q), 0.06); fin.rotation.z = q; rotor.add(fin);
    }
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0x6b737c, metalness: 0.8, roughness: 0.3 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 40), shaftMat);
    shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.15; rotor.add(shaft);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 40), finMat);
    hub.rotation.x = Math.PI / 2; hub.position.z = 0.06; rotor.add(hub);

    // arrows
    const phArr = PH.map((c) => makeArrow(c, 0.06, 0.14, 0.22, 1));
    phArr.forEach((a) => scene.add(a.g));
    const res = makeArrow(INK, 0.1, 0.23, 0.34, 1);
    res.mat.emissiveIntensity = 0.15;
    scene.add(res.g);
    // ghost circle: path of the resultant's tip (3 fasa)
    const cpts = []; for (let a = 0; a <= 160; a++) { const q = (a / 160) * TAU; cpts.push(new THREE.Vector3(1.5 * A1 * Math.cos(q), 1.5 * A1 * Math.sin(q), AZ)); }
    const ghost = new THREE.Line(new THREE.BufferGeometry().setFromPoints(cpts), new THREE.LineDashedMaterial({ color: INK, dashSize: 0.07, gapSize: 0.07, transparent: true, opacity: 0.45 }));
    ghost.computeLineDistances(); scene.add(ghost);
    // 1 fasa: the axis the field is stuck on
    const lpts = [new THREE.Vector3(0, -1.5 * A1 - 0.25, AZ), new THREE.Vector3(0, 1.5 * A1 + 0.25, AZ)];
    const axisLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lpts), new THREE.LineDashedMaterial({ color: INK, dashSize: 0.07, gapSize: 0.07, transparent: true, opacity: 0.45 }));
    axisLine.computeLineDistances(); scene.add(axisLine);

    return { renderer, scene, camera, coils, rotor, phArr, res, ghost, axisLine, glowMats: [] };
  }

  /* ---------------- state ---------------- */
  const A = { built: false, paused: false, three: true, swap: false, ph: 0, rot: 0, w: 0, hum: 0, colT: [0, 0, 0] };

  function setMode(three) {
    A.three = three;
    A.seg.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(i === (three ? 1 : 0))));
    A.swapBtn.disabled = !three;
  }

  Deck.register('k-motor', {
    enter(el) {
      if (A.built) return; A.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><span class="kg-badge">3</span><h2>Gerakan motor listrik lebih stabil</h2></div>
        <div class="mf-stage"><div class="mf-paused">${ICON_PAUSE}</div></div>
        <div class="mf-graph plate"><canvas class="full"></canvas></div>
        <div class="mf-ctl">
          <div class="seg mf-seg"><button>1 fasa</button><button>3 fasa</button></div>
          <button class="chip mf-swap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>Tukar 2 fasa</button>
        </div>`;
      A.stage = m.querySelector('.mf-stage');
      A.cv = m.querySelector('.mf-graph canvas');
      A.seg = m.querySelector('.mf-seg');
      A.swapBtn = m.querySelector('.mf-swap');
      if (typeof THREE !== 'undefined') {
        A.s3 = build3D(A.stage);
        // R/S/T labels next to the 12/4/8 o'clock coils
        A.lbls = [0, 1, 2].map(() => { const d = document.createElement('div'); d.className = 'mf-lbl'; A.stage.appendChild(d); return d; });
      }
      A.stage.addEventListener('click', (e) => { e.stopPropagation(); A.paused = !A.paused; A.stage.classList.toggle('is-paused', A.paused); });
      A.stage.addEventListener('dblclick', (e) => e.stopPropagation());
      A.seg.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); setMode(i === 1); }));
      A.swapBtn.addEventListener('click', (e) => {
        e.stopPropagation(); A.swapBtn.blur(); if (!A.three) return;
        A.swap = !A.swap; A.swapBtn.setAttribute('aria-pressed', String(A.swap));
      });
      setMode(true);
    },
    leave() {},
    key(k) { if (k === 'p' || k === 'P') A.stage && A.stage.click(); },
    frame(t, dt) {
      if (!A.built) return;
      const h = A.paused ? 0 : dt;
      A.ph += FE * TAU * h;
      const phi = A.ph;
      const cur = [0, 1, 2].map((p) => Math.cos(phi - p * TAU / 3));
      // which phase feeds the 12 / 4 / 8 o'clock coils
      const feed = A.swap ? [0, 2, 1] : [0, 1, 2];
      const on = A.three ? [1, 1, 1] : [1, 0, 0];
      const ic = feed.map((p, k) => cur[p] * on[k]);

      // resultant
      let bx = 0, by = 0;
      ic.forEach((i, k) => { bx += i * Math.cos(AX[k]); by += i * Math.sin(AX[k]); });
      const bAng = Math.atan2(by, bx), bLen = Math.hypot(bx, by);

      // rotor: induction-like drag toward the field speed (3 fasa); 1 fasa → no net torque, only hum
      const ws = A.three ? (A.swap ? 1 : -1) * FE * TAU : 0;
      const n = Math.max(1, Math.ceil(h * 240)), sh = h / n;
      for (let i = 0; i < n; i++) {
        const torque = A.three ? 1.7 * (ws - A.w) - 0.12 * A.w : -0.9 * A.w;
        A.w += torque * sh;
        A.rot += A.w * sh;
      }
      A.hum = A.three ? 0 : 0.018 * Math.sin(2 * phi * 7) * Math.abs(ic[0]);

      if (A.s3) {
        const S = A.s3;
        // coils: colour = phase feeding it (tweened on swap), glow ∝ |i|
        feed.forEach((p, k) => {
          const c = S.coils[k];
          const target = new THREE.Color(PH[p]);
          c.col.lerp(target, 1 - Math.exp(-dt * 10));
          const lit = on[k] ? Math.abs(ic[k]) : 0;
          const base = on[k] ? c.col.clone() : new THREE.Color(0xb7a99a);
          [c.mat, c.matB].forEach((mt) => {
            mt.color.copy(base).multiplyScalar(on[k] ? 0.5 + 0.5 * lit : 1);
            mt.emissive.copy(base);
            mt.emissiveIntensity = on[k] ? 0.3 * lit * lit : 0;
          });
          S.phArr[k].set(AX[k], ic[k] * A1);
          S.phArr[k].mat.color.copy(c.col); S.phArr[k].mat.emissive.copy(c.col);
          S.phArr[k].g.visible = S.phArr[k].g.visible && !!on[k] && A.three;
          if (A.lbls) {
            const d = A.lbls[k];
            const v = new THREE.Vector3(2.72 * Math.cos(AX[k]), 2.72 * Math.sin(AX[k]), 0).project(S.camera);
            d.style.left = ((v.x + 1) / 2 * CW) + 'px'; d.style.top = ((1 - v.y) / 2 * CH) + 'px';
            d.textContent = PN[p];
            d.style.background = '#' + c.col.getHexString();
            d.classList.toggle('off', !on[k]);
          }
        });
        S.res.set(bAng, bLen * A1);
        S.ghost.visible = A.three; S.axisLine.visible = !A.three;
        S.rotor.rotation.z = A.rot + A.hum;
        S.renderer.render(S.scene, S.camera);
      }

      drawGraph(phi, feed);
    },
  });

  /* ---------------- graph ---------------- */
  function drawGraph(phi) {
    const { g, w, h } = Deck.util.canvas(A.cv);
    g.clearRect(0, 0, w, h);
    const L = 86, Rr = w - 44, y0 = 54, y1 = h - 54, cy = (y0 + y1) / 2, amp = (y1 - y0) / 2;
    const X = (u) => L + u * (Rr - L);           // u ∈ [0,1] = one electrical cycle
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#E5E7EB'; g.lineWidth = 2;
    [y0, y1].forEach((y) => { g.beginPath(); g.moveTo(L, y); g.lineTo(Rr, y); g.stroke(); });
    g.strokeStyle = '#9CA3AF'; g.beginPath(); g.moveTo(L, cy); g.lineTo(Rr, cy); g.stroke();
    const u0 = ((phi / TAU) % 1 + 1) % 1;
    const phases = A.three ? [0, 1, 2] : [0];
    // curves
    phases.forEach((p) => {
      g.strokeStyle = PH[p]; g.lineWidth = 5; g.beginPath();
      for (let i = 0; i <= 360; i++) { const u = i / 360, y = cy - Math.cos(u * TAU - p * TAU / 3) * amp; i ? g.lineTo(X(u), y) : g.moveTo(X(u), y); }
      g.stroke();
      g.fillStyle = PH[p]; g.font = '800 28px Inter'; g.textAlign = 'right'; g.textBaseline = 'middle';
    });
    // labels at the left, stacked so they never overlap
    g.font = '800 28px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lab = phases.map((p) => ({ p, y: cy - Math.cos(-p * TAU / 3) * amp }));
    lab.sort((a, b) => a.y - b.y);
    for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 34) lab[i].y = lab[i - 1].y + 34;
    lab.forEach(({ p, y }) => { g.fillStyle = PH[p]; g.fillText(PN[p], L - 40, y); });
    // cursor
    const px = X(u0);
    g.strokeStyle = 'rgba(31,35,40,.35)'; g.lineWidth = 2; g.setLineDash([6, 8]);
    g.beginPath(); g.moveTo(px, y0 - 30); g.lineTo(px, y1 + 30); g.stroke(); g.setLineDash([]);
    phases.forEach((p) => {
      const v = Math.cos(u0 * TAU - p * TAU / 3), py = cy - v * amp;
      g.fillStyle = '#fff'; g.strokeStyle = PH[p]; g.lineWidth = 5;
      g.beginPath(); g.arc(px, py, 11 + 4 * Math.max(0, v), 0, TAU); g.fill(); g.stroke();
    });
  }
})();
