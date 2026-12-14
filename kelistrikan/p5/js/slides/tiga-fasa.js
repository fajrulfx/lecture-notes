/* Slide 15 · Apa itu listrik 3 fasa.
   Left: "Diagram" = three phasors (R, S, T) 120° apart rotating together,
         "Generator" = three.js 3-phase generator: stator with 3 coil pairs at 120°
         (R at 12/6, S at 8/2, T at 4/10 o'clock) and a 2-pole magnet rotor at angle c.th.
         Each coil's value = cos(angle between magnet N and coil axis) = the same sine
         as its wave, so the coil glows when a pole passes in front of it.
   Right: the waves they draw — each value is the arrow tip's height.
   Slow motion; click the plate (or press P) to pause. Tab switch keeps the angle. */
(function () {
  const TAU = Math.PI * 2;
  const COL = { R: '#D7263D', S: '#E8A317', T: '#1F6FD1' };
  const SHIFT = { R: 0, S: TAU / 3, T: 2 * TAU / 3 };
  const KEYS = ['R', 'S', 'T'];
  // generator coil axes: value(key) = sin(th - SHIFT) = cos(th - (90° + SHIFT))
  const AXIS = { R: Math.PI / 2, S: Math.PI / 2 + TAU / 3, T: Math.PI / 2 + 2 * TAU / 3 };
  const GW = 760;                                       // 3D overlay = left 760 px of the plate

  function arrow(g, x0, y0, x1, y1, color, w) {
    const a = Math.atan2(y1 - y0, x1 - x0), hl = w * 4.2;
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * hl * 0.8, y1 - Math.sin(a) * hl * 0.8); g.stroke();
    g.beginPath(); g.moveTo(x1, y1);
    g.lineTo(x1 - hl * Math.cos(a - 0.42), y1 - hl * Math.sin(a - 0.42));
    g.lineTo(x1 - hl * Math.cos(a + 0.42), y1 - hl * Math.sin(a + 0.42)); g.closePath(); g.fill();
  }

  /* ---------------- 3D generator ---------------- */
  const RO = 2.35, RY = 1.82, RT = 1.27, SH = 0.1, TW = 0.24, SW = 0.44, D = 1.3, RR = 1.17;

  function statorShape() {
    const s = new THREE.Shape();
    s.absarc(0, 0, RO, 0, TAU, false);
    const hole = new THREE.Path(), pts = [];
    const P = (th, r, v) => new THREE.Vector2(r * Math.cos(th) - v * Math.sin(th), r * Math.sin(th) + v * Math.cos(th));
    for (let k = 0; k < 6; k++) {
      const th = Math.PI / 2 + k * Math.PI / 3;
      const ry = Math.sqrt(RY * RY - TW * TW);
      pts.push(P(th, ry, -TW), P(th, RT + SH, -TW), P(th, RT + SH + 0.02, -SW), P(th, RT + 0.01, -SW));
      const a = Math.asin(SW / RT);
      for (let i = 1; i < 12; i++) { const q = th - a + (2 * a * i) / 12; pts.push(new THREE.Vector2(RT * Math.cos(q), RT * Math.sin(q))); }
      pts.push(P(th, RT + 0.01, SW), P(th, RT + SH + 0.02, SW), P(th, RT + SH, TW), P(th, ry, TW));
      const a0 = th + Math.asin(TW / RY), a1 = th + Math.PI / 3 - Math.asin(TW / RY);
      for (let i = 1; i < 10; i++) { const q = a0 + (a1 - a0) * i / 10; pts.push(new THREE.Vector2(RY * Math.cos(q), RY * Math.sin(q))); }
    }
    hole.setFromPoints(pts.reverse());
    s.holes.push(hole);
    return s;
  }

  function coilGroup(th, mat) {
    const g = new THREE.Group();
    const hw = TW + 0.1, hd = D / 2 + 0.08, cr = 0.1;
    const loop = new THREE.Path();
    loop.moveTo(-hw + cr, -hd);
    loop.lineTo(hw - cr, -hd); loop.quadraticCurveTo(hw, -hd, hw, -hd + cr);
    loop.lineTo(hw, hd - cr); loop.quadraticCurveTo(hw, hd, hw - cr, hd);
    loop.lineTo(-hw + cr, hd); loop.quadraticCurveTo(-hw, hd, -hw, hd - cr);
    loop.lineTo(-hw, -hd + cr); loop.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
    const p2 = loop.getSpacedPoints(80);
    for (let j = 0; j < 4; j++) {
      const r = RT + SH + 0.1 + j * 0.105, grow = j * 0.012;
      const pts = p2.map((p) => {
        const v = p.x * (1 + grow), z = p.y * (1 + grow * 0.6) - D / 2;
        return new THREE.Vector3(r * Math.cos(th) - v * Math.sin(th), r * Math.sin(th) + v * Math.cos(th), z);
      });
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.055, 10, true), mat));
    }
    return g;
  }

  function halfDisk(r, a0, gap) {
    // half of the magnet face, from angle a0 to a0+π, with a thin gap to the other half
    const s = new THREE.Shape();
    const n = 64, pts = [];
    for (let i = 0; i <= n; i++) { const q = a0 + (Math.PI * i) / n; pts.push(new THREE.Vector2(r * Math.cos(q), r * Math.sin(q))); }
    const off = new THREE.Vector2(Math.cos(a0 + Math.PI / 2), Math.sin(a0 + Math.PI / 2)).multiplyScalar(gap);
    s.setFromPoints(pts.map((p) => p.add(off)));
    return s;
  }

  function build3D(host, w, h) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.className = 'tf-3d';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, w / h, 0.1, 100);
    camera.position.set(1.7, 2.0, 14.2);
    camera.lookAt(0, 0, -0.45);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9bfc8, 0.7));
    const sun = new THREE.DirectionalLight(0xffffff, 0.7); sun.position.set(4, 6, 8); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffffff, 0.25); fill.position.set(-6, -2, 4); scene.add(fill);

    // stator
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa4af, metalness: 0.3, roughness: 0.6 });
    const stator = new THREE.Mesh(new THREE.ExtrudeGeometry(statorShape(), { depth: D, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 96 }), steel);
    stator.position.z = -D; scene.add(stator);
    const lamMat = new THREE.LineBasicMaterial({ color: 0x8a939e, transparent: true, opacity: 0.55 });
    for (let i = 1; i < 14; i++) {
      const z = -D + (D * i) / 14, pts = [];
      for (let a = 0; a <= 96; a++) { const q = (a / 96) * TAU; pts.push(new THREE.Vector3((RO + 0.032) * Math.cos(q), (RO + 0.032) * Math.sin(q), z)); }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lamMat));
    }
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ShapeGeometry(statorShape(), 96), 20), new THREE.LineBasicMaterial({ color: 0x7d8691 }));
    edge.position.z = 0.035; scene.add(edge);

    // coil pairs: main coil on AXIS[key], partner opposite
    const coils = {};
    KEYS.forEach((key) => {
      const mat = new THREE.MeshStandardMaterial({ color: COL[key], emissive: COL[key], emissiveIntensity: 0, metalness: 0.25, roughness: 0.45 });
      const g1 = coilGroup(AXIS[key], mat), g2 = coilGroup(AXIS[key] + Math.PI, mat);
      scene.add(g1, g2);
      coils[key] = { mat, col: new THREE.Color(COL[key]), grp: [g1, g2] };
    });

    // rotor: 2-pole permanent magnet (N half along local +x), shaft through the middle
    const rotor = new THREE.Group(); scene.add(rotor);
    const RM = RR - 0.02, MD = D * 0.96;
    const ext = { depth: MD, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2, curveSegments: 64 };
    const nMat = new THREE.MeshStandardMaterial({ color: 0x9A1C2C, metalness: 0.25, roughness: 0.45 });
    const sMat = new THREE.MeshStandardMaterial({ color: 0x2B4A70, metalness: 0.25, roughness: 0.45 });
    const nHalf = new THREE.Mesh(new THREE.ExtrudeGeometry(halfDisk(RM - 0.03, -Math.PI / 2, 0.025), ext), nMat);
    const sHalf = new THREE.Mesh(new THREE.ExtrudeGeometry(halfDisk(RM - 0.03, Math.PI / 2, 0.025), ext), sMat);
    nHalf.position.z = sHalf.position.z = -MD - 0.01;
    rotor.add(nHalf, sHalf);
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0x6b737c, metalness: 0.8, roughness: 0.3 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0xc4cad1, metalness: 0.55, roughness: 0.35 });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 40), hubMat);
    hub.rotation.x = Math.PI / 2; hub.position.z = 0.05; rotor.add(hub);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 40), shaftMat);
    shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.17; rotor.add(shaft);
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.2), hubMat);
    key.position.set(0.17, 0, 0.24); rotor.add(key);

    return { renderer, scene, camera, coils, rotor };
  }

  /* ---------------- slide ---------------- */
  function setView(c, gen) {
    c.gen = gen;
    c.seg.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(i === (gen ? 1 : 0))));
  }
  function setPhase(c, one) {
    c.one = one;
    c.segP.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(i === (one ? 0 : 1))));
  }
  const fadeOf = (c, key) => (key === 'R' ? 1 : 1 - c.om);   // S, T fade out in 1 fasa

  Deck.register('tiga-fasa', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <p class="tf-def">Listrik 3 fasa adalah gabungan <b>3 tegangan listrik</b> yang memiliki <b>perbedaan fase 120°</b>.</p>
        <div class="plate tf-plate" data-click><canvas class="full"></canvas><div class="tf-gen"></div>
          <div class="tf-ctl">
            <div class="seg tf-seg" role="radiogroup"><button role="radio">Diagram</button><button role="radio">Generator</button></div>
            <div class="seg tf-seg" role="radiogroup"><button role="radio">1 fasa</button><button role="radio">3 fasa</button></div>
          </div></div>`;
      c.cv = m.querySelector('canvas');
      c.genEl = m.querySelector('.tf-gen');
      [c.seg, c.segP] = m.querySelectorAll('.tf-seg');
      c.th = 0.35; c.playing = true; c.mix = 0; c.om = 0;
      m.querySelector('.tf-plate').addEventListener('click', (e) => { e.stopPropagation(); c.playing = !c.playing; });
      const ctl = m.querySelector('.tf-ctl');
      ctl.addEventListener('click', (e) => e.stopPropagation());
      ctl.addEventListener('dblclick', (e) => e.stopPropagation());
      c.seg.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); setView(c, i === 1); }));
      c.segP.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); setPhase(c, i === 0); }));
      setView(c, false); setPhase(c, false);
    },
    key(k, el, c) { if (k === 'p' || k === 'P') c.playing = !c.playing; },
    frame(t, dt, el, c) {
      if (!c.built) return;
      if (c.playing) c.th += dt * TAU * 0.16;            // 0.16 rev/s
      c.mix += ((c.gen ? 1 : 0) - c.mix) * (1 - Math.exp(-dt * 9));
      if (Math.abs(c.mix - (c.gen ? 1 : 0)) < 0.002) c.mix = c.gen ? 1 : 0;
      c.om += ((c.one ? 1 : 0) - c.om) * (1 - Math.exp(-dt * 9));
      if (Math.abs(c.om - (c.one ? 1 : 0)) < 0.002) c.om = c.one ? 1 : 0;
      const mix = c.mix, dia = 1 - mix;
      const { g, w, h } = Deck.util.canvas(c.cv);
      g.clearRect(0, 0, w, h);

      const cx = 380, cy = h / 2 - 30, r = Math.min(270, h * 0.37);
      const X0 = 760, X1 = w - 50;                        // wave area; X0 = "now"
      const cycles = 1.6;
      const k = TAU * cycles / (X1 - X0);                 // phase per pixel
      const val = (key, x) => Math.sin(c.th - SHIFT[key] - k * (x - X0));

      // --- wave axes ---
      g.lineWidth = 2;
      g.strokeStyle = '#9CA3AF'; g.beginPath(); g.moveTo(X0, cy); g.lineTo(X1, cy); g.stroke();
      g.strokeStyle = '#EEF0F3';
      [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(X0, cy - s * r); g.lineTo(X1, cy - s * r); g.stroke(); });
      g.strokeStyle = '#9CA3AF'; g.beginPath(); g.moveTo(X0, cy - r - 30); g.lineTo(X0, cy + r + 30); g.stroke();

      // --- waves ---
      g.lineJoin = 'round'; g.lineCap = 'round';
      KEYS.forEach((key) => {
        const f = fadeOf(c, key); if (f < 0.002) return;
        g.globalAlpha = f;
        g.strokeStyle = COL[key]; g.lineWidth = 6; g.beginPath();
        for (let x = X0; x <= X1; x += 3) { const y = cy - val(key, x) * r; x === X0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke();
      });
      g.globalAlpha = 1;

      const ang = (key) => c.th - SHIFT[key];             // math angle (CCW from +x)

      // --- diagram view (fades out in generator view) ---
      if (dia > 0.002) {
        g.globalAlpha = dia;
        g.lineWidth = 2;
        g.strokeStyle = '#E5E7EB'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        g.strokeStyle = '#D1D5DB';
        g.beginPath(); g.moveTo(cx - r - 30, cy); g.lineTo(cx + r + 30, cy); g.stroke();
        g.beginPath(); g.moveTo(cx, cy - r - 30); g.lineTo(cx, cy + r + 30); g.stroke();
        // 120° arcs between neighbouring arrows
        g.lineWidth = 3;
        [['R', 'S'], ['S', 'T']].forEach(([a, b], i) => {
          const rr = r * (0.36 + i * 0.12);
          g.globalAlpha = dia * (1 - c.om);
          g.strokeStyle = 'rgba(31,35,40,.35)';
          g.beginPath(); g.arc(cx, cy, rr, -ang(a), -ang(b)); g.stroke();
          const mid = (ang(a) + ang(b)) / 2;
          g.fillStyle = '#1f2328'; g.font = '700 30px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('120°', cx + Math.cos(mid) * (rr + 46), cy - Math.sin(mid) * (rr + 46));
        });
        // phasors + projection lines
        KEYS.forEach((key) => {
          const a = ang(key), tx = cx + Math.cos(a) * r, ty = cy - Math.sin(a) * r, f = dia * fadeOf(c, key);
          g.setLineDash([8, 10]); g.strokeStyle = COL[key]; g.globalAlpha = 0.5 * f; g.lineWidth = 2.5;
          g.beginPath(); g.moveTo(tx, ty); g.lineTo(X0, ty); g.stroke();
          g.setLineDash([]); g.globalAlpha = f;
          arrow(g, cx, cy, tx, ty, COL[key], 9);
          g.fillStyle = COL[key]; g.font = '800 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(key, cx + Math.cos(a) * (r + 46), cy - Math.sin(a) * (r + 46));
        });
        g.globalAlpha = dia;
        g.fillStyle = '#1f2328'; g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.fill();
        g.globalAlpha = 1;
      }

      // --- generator view: short output leads into the wave start ---
      if (mix > 0.002) {
        g.setLineDash([8, 10]); g.lineWidth = 2.5;
        KEYS.forEach((key) => {
          g.globalAlpha = 0.5 * mix * fadeOf(c, key);
          const ty = cy - Math.sin(ang(key)) * r;
          g.strokeStyle = COL[key]; g.beginPath(); g.moveTo(X0 - 64, ty); g.lineTo(X0, ty); g.stroke();
        });
        g.setLineDash([]); g.globalAlpha = 1;
      }

      // --- "now" dots at the wave start (both views) ---
      KEYS.forEach((key) => {
        g.globalAlpha = fadeOf(c, key);
        const ty = cy - Math.sin(ang(key)) * r;
        g.fillStyle = '#fff'; g.strokeStyle = COL[key]; g.lineWidth = 5;
        g.beginPath(); g.arc(X0, ty, 12, 0, TAU); g.fill(); g.stroke();
      });
      g.globalAlpha = 1;

      // --- 3D generator overlay ---
      if (mix > 0.002 && !c.s3 && typeof THREE !== 'undefined') {
        c.s3 = build3D(c.genEl, GW, Math.round(h));
        c.lbl = {};
        KEYS.concat(['N', 'S_']).forEach((kk) => {
          const d = document.createElement('div');
          d.className = kk.length === 1 && kk !== 'N' ? 'tf-lbl' : 'tf-pole';
          d.textContent = kk === 'S_' ? 'S' : kk;
          if (COL[kk]) d.style.background = COL[kk];
          c.genEl.appendChild(d); c.lbl[kk] = d;
        });
      }
      c.genEl.style.opacity = mix.toFixed(3);
      c.genEl.style.visibility = mix > 0.002 ? 'visible' : 'hidden';
      if (c.s3 && mix > 0.002) {
        const S = c.s3, H3 = Math.round(h);
        const place = (d, x, y, z) => {
          const v = new THREE.Vector3(x, y, z).project(S.camera);
          d.style.left = ((v.x + 1) / 2 * GW) + 'px'; d.style.top = ((1 - v.y) / 2 * H3) + 'px';
        };
        KEYS.forEach((key) => {
          const lit = Math.abs(Math.sin(ang(key)));
          const cc = S.coils[key];
          cc.mat.color.copy(cc.col).multiplyScalar(0.45 + 0.55 * lit);
          cc.mat.emissive.copy(cc.col);
          cc.mat.emissiveIntensity = 0.38 * lit * lit;
          place(c.lbl[key], 2.78 * Math.cos(AXIS[key]), 2.78 * Math.sin(AXIS[key]), 0);
          const f = fadeOf(c, key);
          cc.grp.forEach((gg) => { gg.visible = f > 0.5; });
          c.lbl[key].style.opacity = f.toFixed(3);
          c.lbl[key].style.transform = `scale(${(0.9 + 0.18 * lit).toFixed(3)})`;
        });
        S.rotor.rotation.z = c.th;                       // magnet N points along c.th (= R phasor)
        place(c.lbl.N, 0.66 * Math.cos(c.th), 0.66 * Math.sin(c.th), 0.04);
        place(c.lbl.S_, -0.66 * Math.cos(c.th), -0.66 * Math.sin(c.th), 0.04);
        S.renderer.render(S.scene, S.camera);
      }
    },
  });
})();
