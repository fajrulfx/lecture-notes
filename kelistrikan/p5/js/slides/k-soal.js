/* Slide 19 · Soal — mesin industri 15 kW.
   Left: the problem statement (P = 15 kW, V = 220 V, I 1 fasa / 3 fasa = ?).
   Right: three.js CNC machining centre (enclosure with sliding doors + windows,
   spindle head, table with vise and workpiece, control pendant, signal tower,
   "15 kW" nameplate, R/S/T supply cables into its side). Gentle turntable sway;
   click the 3D view to pause / resume. The answer is on the next slide. */
(function () {
  const CW = 1080, CH = 940;               // 3D canvas size on the 1920×1080 stage
  const PH = [0xD7263D, 0xE8A317, 0x1F6FD1];

  /* ---------- helpers ---------- */
  function rrShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  }
  function rrPath(cx, cy, w, h, r) {
    const p = new THREE.Path(), x = cx - w / 2, y = cy - h / 2;
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return p;
  }
  // box with rounded vertical edges + a small bevel on all edges, centred on the origin
  function rbox(w, h, d, r, mat, bev) {
    bev = bev == null ? 0.02 : bev;
    const g = new THREE.ExtrudeGeometry(rrShape(w - 2 * bev, d - 2 * bev, Math.max(0.001, r - bev)), {
      depth: h - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -(h - 2 * bev) / 2, 0);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function box(w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function cyl(rt, rb, h, mat, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 40), mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };

  function canvasTex(w, h, draw) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
    return t;
  }
  function rr2d(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  /* soft studio environment for reflections on metal / glass / paint */
  function makeEnv(renderer) {
    const es = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 30), new THREE.MeshBasicMaterial({ color: 0x8d939b, side: THREE.BackSide }));
    room.position.y = 6; es.add(room);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: 0x5d6168 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.9; es.add(floor);
    const panel = (w, h, x, y, z, ry, rx, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); es.add(m);
    };
    panel(14, 6, 0, 13.9, 0, 0, Math.PI / 2, 3.2);          // big softbox overhead
    panel(6, 8, -14.9, 6, 2, Math.PI / 2, 0, 2.2);          // left strip
    panel(5, 7, 14.9, 5, -4, -Math.PI / 2, 0, 1.4);         // right strip
    panel(10, 4, 0, 5, 14.9, Math.PI, 0, 1.6);              // front
    const pm = new THREE.PMREMGenerator(renderer);
    const rt = pm.fromScene(es, 0.04);
    pm.dispose();
    return rt.texture;
  }

  /* ---------- the machine ---------- */
  function build3D(host) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(CW, CH, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'ks-3d';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = makeEnv(renderer);
    const camera = new THREE.PerspectiveCamera(28, CW / CH, 0.1, 100);
    camera.position.set(0.6, 4.2, 10.9);
    camera.lookAt(0.3, 1.5, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bac2, 0.4));
    const sun = new THREE.DirectionalLight(0xffffff, 1.0);
    sun.position.set(-4.5, 9, 6.5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 25 });
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xe9f0ff, 0.12);
    fill.position.set(7, 2.5, 3); scene.add(fill);

    // ground: shadow catcher (stays put)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShadowMaterial({ opacity: 0.13 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const M = new THREE.Group(); scene.add(M);

    /* materials */
    const paint = new THREE.MeshStandardMaterial({ color: 0xe4e7eb, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.32 });
    const paint2 = new THREE.MeshStandardMaterial({ color: 0xd9dce1, roughness: 0.48, metalness: 0.05, envMapIntensity: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.55, metalness: 0.2, envMapIntensity: 0.6 });
    const dark2 = new THREE.MeshStandardMaterial({ color: 0x3d434c, roughness: 0.5, metalness: 0.25, envMapIntensity: 0.6 });
    const maroon = new THREE.MeshStandardMaterial({ color: 0xA31F34, roughness: 0.38, metalness: 0.1, envMapIntensity: 0.6 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xc3c8cf, roughness: 0.28, metalness: 0.9, envMapIntensity: 1.1 });
    const steelDark = new THREE.MeshStandardMaterial({ color: 0x80868f, roughness: 0.35, metalness: 0.85, envMapIntensity: 1.0 });
    const alu = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.22, metalness: 0.95, envMapIntensity: 1.2 });
    const liner = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.7, metalness: 0.1, envMapIntensity: 0.15 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.8 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x474d56, roughness: 0.45, metalness: 0.3, envMapIntensity: 0.7 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x9fb6c6, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, envMapIntensity: 0.45, depthWrite: false });

    /* contact shadow (soft dark blob under the machine, rotates with it) */
    const blobTex = canvasTex(512, 512, (g, w, h) => {
      g.filter = 'blur(28px)'; g.fillStyle = 'rgba(20,24,30,0.55)';
      rr2d(g, 80, 110, 352, 292, 40); g.fill();
    });
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 4.0), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.004; M.add(blob);

    const W = 3.2, D = 2.2, zf = D / 2;      // enclosure width/depth, front plane
    const Y0 = 0.2, Y1 = 1.0, Y2 = 2.35;      // plinth top, work-zone floor, roof

    // plinth (dark, slightly inset feet)
    M.add(at(rbox(W + 0.1, Y0, D + 0.1, 0.1, dark, 0.03), 0, Y0 / 2, 0));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => M.add(at(cyl(0.11, 0.13, 0.06, steelDark, 24), sx * (W / 2 - 0.15), 0.03, sz * (D / 2 - 0.15))));

    // lower cabinet
    M.add(at(rbox(W, Y1 - Y0, D, 0.08, paint), 0, (Y0 + Y1) / 2, 0));
    // maroon band across the lower front
    M.add(at(box(W - 0.02, 0.09, 0.02, maroon), 0, Y1 - 0.12, zf + 0.005));
    // drawer / service panel seams on the lower front
    const seam = new THREE.MeshStandardMaterial({ color: 0xb8bdc4, roughness: 0.6 });
    M.add(at(box(0.012, 0.5, 0.01, seam), 0.55, 0.52, zf + 0.004));
    M.add(at(box(0.18, 0.035, 0.03, steel), 1.05, 0.55, zf + 0.012));

    // nameplate "15 kW"
    const plateTex = canvasTex(640, 300, (g, w, h) => {
      g.fillStyle = '#c9ced5'; rr2d(g, 0, 0, w, h, 26); g.fill();
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f7f8fa'); gr.addColorStop(0.5, '#e3e6ea'); gr.addColorStop(1, '#f4f5f7');
      g.fillStyle = gr; rr2d(g, 8, 8, w - 16, h - 16, 20); g.fill();
      g.strokeStyle = '#A31F34'; g.lineWidth = 10; rr2d(g, 22, 22, w - 44, h - 44, 14); g.stroke();
      g.fillStyle = '#9aa1aa';
      [[40, 40], [w - 40, 40], [40, h - 40], [w - 40, h - 40]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); });
      g.fillStyle = '#1f2328'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 168px Inter, Arial, sans-serif';
      g.fillText('15 kW', w / 2, h / 2 + 8);
    });
    const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.3, metalness: 0.35, envMapIntensity: 0.6 });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.46), plateMat);
    M.add(at(plate, -0.62, 0.52, zf + 0.013));
    M.add(at(box(1.0, 0.48, 0.012, steelDark), -0.62, 0.52, zf + 0.004));

    // work zone: side walls, back, roof, front frame with two door windows
    const H = Y2 - Y1;
    M.add(at(box(0.08, H, D, paint), -W / 2 + 0.04, Y1 + H / 2, 0));
    M.add(at(box(0.08, H, D, paint), W / 2 - 0.04, Y1 + H / 2, 0));
    M.add(at(box(W, H, 0.08, paint2), 0, Y1 + H / 2, -zf + 0.04));
    M.add(at(rbox(W + 0.04, 0.12, D + 0.04, 0.1, paint), 0, Y2 + 0.06, 0));
    // dark interior lining (back, sides, floor)
    M.add(at(box(W - 0.2, H - 0.04, 0.03, liner), 0, Y1 + H / 2, -zf + 0.1));
    M.add(at(box(0.03, H - 0.04, D - 0.25, liner), -W / 2 + 0.1, Y1 + H / 2, 0));
    M.add(at(box(0.03, H - 0.04, D - 0.25, liner), W / 2 - 0.1, Y1 + H / 2, 0));
    M.add(at(box(W - 0.2, 0.03, D - 0.25, liner), 0, Y1 + 0.02, 0));


    // front doors (one shape, two window cut-outs) — a little proud of the body
    const dW = W / 2 - 0.02, dH = H - 0.08;
    const doorShape = (sx) => {
      const s = rrShape(dW, dH, 0.05);
      s.holes.push(rrPath(sx * 0.04, 0.05, dW - 0.38, dH - 0.36, 0.08));
      return s;
    };
    const doors = [];
    [-1, 1].forEach((sx) => {
      const geo = new THREE.ExtrudeGeometry(doorShape(-sx), { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
      const dm = new THREE.Mesh(geo, doorMat); dm.castShadow = true; dm.receiveShadow = true;
      const g = new THREE.Group(); g.add(dm);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(dW - 0.38, dH - 0.36), glass);
      gl.position.set(-sx * 0.04, 0.05, 0.03); g.add(gl);
      // window gasket
      const gk = new THREE.Mesh(new THREE.ShapeGeometry(Object.assign(rrShape(dW - 0.34, dH - 0.32, 0.1), { holes: [rrPath(0, 0, dW - 0.38, dH - 0.36, 0.08)] })), rubber);
      gk.position.set(-sx * 0.04, 0.05, 0.064); g.add(gk);
      // vertical maroon handle near the centre seam
      const hd = rbox(0.06, 0.62, 0.07, 0.025, maroon, 0.01);
      hd.position.set(-sx * (dW / 2 - 0.1), 0.05, 0.1); g.add(hd);
      g.position.set(sx * (dW / 2 + 0.01), Y1 + H / 2, zf + 0.0);
      M.add(g); doors.push(g);
    });
    // door rail on top + header strip
    M.add(at(box(W - 0.06, 0.07, 0.1, dark2), 0, Y2 - 0.02, zf + 0.04));

    // ---- inside: table, vise, workpiece, spindle head ----
    const table = box(2.1, 0.14, 0.95, steelDark); M.add(at(table, -0.1, Y1 + 0.26, -0.05));
    M.add(at(box(2.3, 0.2, 1.1, dark2), -0.1, Y1 + 0.1, -0.05));               // saddle
    for (let i = -1; i <= 1; i++) M.add(at(box(2.1, 0.012, 0.035, dark), -0.1, Y1 + 0.334, -0.05 + i * 0.27));  // T-slots
    const vise = new THREE.Group();
    vise.add(at(box(0.62, 0.12, 0.34, dark2), 0, 0.06, 0));
    vise.add(at(box(0.1, 0.2, 0.34, steelDark), -0.26, 0.16, 0));
    vise.add(at(box(0.1, 0.2, 0.34, steelDark), 0.18, 0.16, 0));
    vise.add(at(cyl(0.025, 0.025, 0.3, steel, 16), 0.38, 0.1, 0)).children.slice(-1)[0].rotation.z = Math.PI / 2;
    vise.position.set(-0.25, Y1 + 0.34, -0.05); M.add(vise);
    const work = box(0.34, 0.16, 0.26, alu); M.add(at(work, -0.29, Y1 + 0.58, -0.05));

    const headCol = box(0.44, 0.9, 0.36, dark2); M.add(at(headCol, -0.29, Y2 - 0.45, -0.45));
    const head = rbox(0.48, 0.62, 0.52, 0.06, maroon); M.add(at(head, -0.29, Y2 - 0.42, -0.08));
    const nose = cyl(0.13, 0.15, 0.16, steel, 40); M.add(at(nose, -0.29, Y2 - 0.81, -0.08));
    const spindle = new THREE.Group();
    spindle.add(at(cyl(0.07, 0.07, 0.12, steelDark, 32), 0, -0.06, 0));
    spindle.add(at(cyl(0.035, 0.035, 0.24, alu, 6), 0, -0.24, 0));            // hex-ish end mill
    spindle.add(at(cyl(0.035, 0.012, 0.04, alu, 6), 0, -0.38, 0));
    spindle.position.set(-0.29, Y2 - 0.89, -0.08); M.add(spindle);
    // bellows cover behind the table
    M.add(at(box(2.6, 0.5, 0.06, rubber), 0, Y1 + 0.45, -0.85));
    // LED work light strip under the roof
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff });
    M.add(at(box(1.8, 0.03, 0.06, ledMat), 0.2, Y2 - 0.06, 0.6));
    const work_light = new THREE.PointLight(0xf3f7ff, 0.5, 3.5, 2);
    work_light.position.set(0.1, Y2 - 0.2, 0.4); M.add(work_light);

    // ---- spindle column housing on the roof (rear) ----
    M.add(at(rbox(1.3, 0.7, 0.95, 0.08, paint), -0.29, Y2 + 0.47, -0.45));
    M.add(at(rbox(1.34, 0.09, 0.99, 0.08, dark2), -0.29, Y2 + 0.86, -0.45));
    M.add(at(box(1.3, 0.06, 0.012, maroon), -0.29, Y2 + 0.68, 0.03));
    // spindle motor (finned cylinder) on top
    const mot = new THREE.Group();
    mot.add(cyl(0.26, 0.26, 0.42, dark2, 40));
    for (let i = 0; i < 12; i++) { const f = box(0.04, 0.4, 0.06, dark); const a = i / 12 * Math.PI * 2; f.position.set(Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26); f.rotation.y = -a; mot.add(f); }
    mot.add(at(cyl(0.2, 0.26, 0.08, steelDark, 40), 0, 0.25, 0));
    mot.position.set(-0.29, Y2 + 1.12, -0.45); M.add(mot);

    // signal tower (red / amber / green) on the right of the roof
    const tower = new THREE.Group();
    tower.add(at(cyl(0.022, 0.022, 0.3, steel, 12), 0, 0.15, 0));
    const lampCols = [0x2fa14a, 0xe8a317, 0xd7263d];
    const lamps = lampCols.map((c, i) => {
      const lm = new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, transparent: true, opacity: 0.9, emissive: c, emissiveIntensity: i === 0 ? 0.9 : 0.08 });
      tower.add(at(cyl(0.075, 0.075, 0.13, lm, 28), 0, 0.37 + i * 0.14, 0));
      return lm;
    });
    tower.add(at(cyl(0.075, 0.075, 0.03, dark, 28), 0, 0.31, 0));
    tower.add(at(cyl(0.06, 0.075, 0.04, dark, 28), 0, 0.82, 0));
    tower.position.set(1.25, Y2 + 0.12, -0.6); M.add(tower);

    // ---- control pendant (right front, on a swing arm) ----
    const pend = new THREE.Group();
    pend.add(rbox(0.72, 1.06, 0.14, 0.05, dark, 0.02));
    const screenTex = canvasTex(512, 384, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16324a'); gr.addColorStop(1, '#0d1e2e');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#A31F34'; g.fillRect(0, 0, w, 40);
      g.font = '700 26px Inter, Arial'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText('AUTO', 18, 21);
      g.font = '600 40px "SF Mono", Menlo, monospace';
      [['X', '125.400'], ['Y', '-38.250'], ['Z', '12.000']].forEach(([a, v], i) => {
        g.fillStyle = '#7fb4ff'; g.fillText(a, 28, 92 + i * 58); g.fillStyle = '#e8f1ff'; g.fillText(v, 120, 92 + i * 58);
      });
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(24, 262, w - 48, 2);
      g.font = '500 24px "SF Mono", Menlo, monospace'; g.fillStyle = '#9fc3e8';
      ['G01 X125.4 F800', 'G02 Y-38.25 R12', 'M03 S8000'].forEach((s, i) => g.fillText(s, 28, 292 + i * 30));
    });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ map: screenTex }));
    scr.material.toneMapped = false;
    pend.add(at(scr, 0, 0.24, 0.073));
    // keypad
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x9aa1ab, roughness: 0.5 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) pend.add(at(box(0.065, 0.045, 0.02, k === 5 && r === 0 ? maroon : keyMat), -0.22 + k * 0.08, -0.12 - r * 0.07, 0.078));
    // e-stop + feed knob
    pend.add(at(cyl(0.06, 0.06, 0.03, new THREE.MeshStandardMaterial({ color: 0xe8c21a, roughness: 0.5 }), 28), -0.2, -0.43, 0.078)).children.slice(-1)[0].rotation.x = Math.PI / 2;
    pend.add(at(cyl(0.045, 0.05, 0.05, new THREE.MeshStandardMaterial({ color: 0xd7263d, roughness: 0.35 }), 28), -0.2, -0.43, 0.11)).children.slice(-1)[0].rotation.x = Math.PI / 2;
    pend.add(at(cyl(0.05, 0.05, 0.04, steelDark, 28), 0.15, -0.43, 0.085)).children.slice(-1)[0].rotation.x = Math.PI / 2;
    pend.rotation.y = 0.3;
    pend.position.set(W / 2 + 0.36, Y1 + 0.82, zf - 0.05);
    M.add(pend);
    // arm from the side wall
    const arm = box(0.42, 0.08, 0.08, dark2); M.add(at(arm, W / 2 + 0.12, Y1 + 1.14, zf - 0.28)).children.slice(-1)[0].rotation.y = -0.35;
    M.add(at(cyl(0.05, 0.05, 0.16, steelDark, 20), W / 2 + 0.3, Y1 + 1.2, zf - 0.18));

    // ---- electrical box on the right side + R/S/T supply cables ----
    const eb = rbox(0.22, 0.9, 0.9, 0.04, paint2, 0.015); M.add(at(eb, W / 2 + 0.11, 0.85, -0.45));
    M.add(at(box(0.012, 0.8, 0.012, dark2), W / 2 + 0.225, 0.85, -0.45));
    const cables = PH.map((col, i) => {
      const dz = -0.62 + i * 0.17;
      const cv = new THREE.CatmullRomCurve3([
        new THREE.Vector3(W / 2 + 0.2, 0.5, dz),
        new THREE.Vector3(W / 2 + 0.34, 0.42, dz),
        new THREE.Vector3(W / 2 + 0.5, 0.12, dz + 0.02),
        new THREE.Vector3(W / 2 + 0.75, 0.05, dz - 0.05),
        new THREE.Vector3(W / 2 + 1.0, 0.05, dz - 0.4 - i * 0.06),
        new THREE.Vector3(W / 2 + 1.25, 0.05, dz - 1.4 - i * 0.1),
        new THREE.Vector3(W / 2 + 1.3, 0.05, dz - 2.6 - i * 0.1),
      ]);
      const mt = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.05, envMapIntensity: 0.6 });
      const tb = new THREE.Mesh(new THREE.TubeGeometry(cv, 90, 0.045, 14), mt);
      tb.castShadow = true; tb.receiveShadow = true; M.add(tb);
      // cable gland
      const gl = cyl(0.065, 0.065, 0.06, dark, 20); gl.rotation.z = Math.PI / 2; M.add(at(gl, W / 2 + 0.24, 0.5, dz));
      return tb;
    });
    // fade cable ends away: short dark gland on the floor isn't needed; leave as is

    return { renderer, scene, camera, M, spindle, lamps };
  }

  Deck.register('k-soal', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      const m = el.querySelector('.mount');
      m.innerHTML = `<div class="bar"></div>
        <div class="vhead"><span class="kg-badge">2</span><h2>Arus listrik per kabel lebih kecil</h2></div>
        <div class="ks-left">
          <div class="ks-kick">Soal</div>
          <p class="ks-q">Sebuah mesin industri memiliki daya <b>15&nbsp;kW</b>. Dengan tegangan <b>220&nbsp;V</b>, berapa arus listriknya jika menggunakan listrik <b>1&nbsp;fasa</b> dan listrik <b>3&nbsp;fasa</b>?</p>
        </div>
        <div class="ks-stage" style="left:${1920 - CW + 10}px; top:${1080 - CH + 20}px; width:${CW}px; height:${CH}px;"></div>`;
      c.paused = false; c.ang = 0;
      if (typeof THREE !== 'undefined') {
        c.s3 = build3D(m.querySelector('.ks-stage'));
        const st = m.querySelector('.ks-stage');
        st.addEventListener('click', (e) => { e.stopPropagation(); c.paused = !c.paused; });
        st.addEventListener('dblclick', (e) => e.stopPropagation());
      }
    },
    key(k, el, c) { if ((k === 'p' || k === 'P') && c.s3) c.paused = !c.paused; },
    frame(t, dt, el, c) {
      if (!c.s3) return;
      const S = c.s3;
      dt = Math.min(dt, 0.05);
      if (!c.paused) c.ang += dt;
      // gentle turntable sway around a 3/4 view
      S.M.rotation.y = -0.42 + 0.38 * Math.sin(c.ang * 0.32);
      S.spindle.rotation.y += c.paused ? 0 : dt * 25;
      S.renderer.render(S.scene, S.camera);
    },
  });
})();
