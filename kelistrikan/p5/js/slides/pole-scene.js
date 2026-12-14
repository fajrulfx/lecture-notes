/* =========================================================
   Tiang listrik 3D — one persistent three.js scene shared by
   #pole-1, #pole-2, #pole-3. Moving between them animates the
   camera / highlight / layout instead of cutting.

   pole-1 : PLN 20 kV line along a road, plain daylight
   pole-2 : environment dimmed, the three conductors glow R/S/T
            with staggered energy pulses; question overlay
   pole-3 : scene slides down into the lower part of the slide,
            clean light background above, title overlay
   ========================================================= */
(function () {
  const W = 1920, H = 1080;
  const IDS = ['pole-1', 'pole-2', 'pole-3'];
  const PHASE_HEX = ['#D7263D', '#E8A317', '#1F6FD1'];

  /* camera + look states. cab = cable colour, env = environment dim, glow = glow/pulses, lay = layout shift */
  const STATES = {
    'pole-1': { pos: [0.4, 1.65, 15.5], tgt: [3.6, 7.3, -3], fov: 42, cab: 0, env: 0, glow: 0, lay: 0, mov: 0 },
    'pole-2': { pos: [0.6, 2.0, 13.5], tgt: [3.9, 7.6, -3], fov: 42, cab: 1, env: 1, glow: 1, lay: 0, mov: 0 },
    // pole-3: same look as pole-2 (full-bleed, glowing cables) with a slow, noticeable camera sway
    'pole-3': { pos: [-0.6, 2.3, 14.5], tgt: [3.9, 7.0, -3], fov: 44, cab: 1, env: 1, glow: 1, lay: 0, mov: 1 },
  };
  const KEYS = ['fov', 'cab', 'env', 'glow', 'lay', 'mov'];

  let S = null;               // built scene bundle
  let layerOn = false;        // is #pole-layer currently shown
  let cur = null, from = null, to = null, animT = 1;
  const DUR = 1.25;

  /* ---------- helpers ---------- */
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  function col(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }       // for lit materials
  function raw(hex) { const c = new THREE.Color(hex); return c; }                  // raw display values (fog / custom shaders)

  /* road centre line: straight near the camera, curving gently right in the distance */
  const roadX = (z) => (z < -20 ? 0.00011 * (z + 20) * (z + 20) : 0);
  const roadDir = (z) => new THREE.Vector3(roadX(z - 1) - roadX(z), 0, -1).normalize();

  /* global uniforms injected into every "environment" material so pole-2 can dim/desaturate it */
  const G = { uDesat: { value: 0 }, uDim: { value: 1 } };
  const ENV_PATCH = 'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(dot(gl_FragColor.rgb, vec3(.299,.587,.114))) * vec3(.70,.84,1.12), uDesat) * uDim;';
  function envify(mat) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uDesat = G.uDesat; sh.uniforms.uDim = G.uDim;
      sh.fragmentShader = 'uniform float uDesat;\nuniform float uDim;\n' +
        sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + ENV_PATCH);
    };
    mat.customProgramCacheKey = () => 'pole-env';
    return mat;
  }
  const std = (hex, o) => envify(new THREE.MeshStandardMaterial(Object.assign({ color: col(hex), roughness: 0.85, metalness: 0 }, o || {})));

  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (repeat) t.repeat.set(repeat[0], repeat[1]);
    return t;
  }
  function speckle(g, w, h, base, amp, n, r) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const R = rng(r || 7);
    for (let i = 0; i < n; i++) {
      const v = (R() - 0.5) * amp;
      g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`;
      g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2);
    }
  }

  /* piecewise-linear arc-length curve through sampled points (for TubeGeometry) */
  class Poly extends THREE.Curve {
    constructor(pts) {
      super(); this.pts = pts; this.cum = [0];
      for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
      this.len = this.cum[this.cum.length - 1];
    }
    getPoint(u, out = new THREE.Vector3()) {
      const s = THREE.MathUtils.clamp(u, 0, 1) * this.len, c = this.cum;
      let lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] < s) lo = m; else hi = m; }
      const f = (s - c[lo]) / Math.max(1e-6, c[hi] - c[lo]);
      return out.copy(this.pts[lo]).lerp(this.pts[hi], f);
    }
    getPointAt(u, out) { return this.getPoint(u, out); }
    getTangent(u, out = new THREE.Vector3()) {
      const a = this.getPoint(Math.max(0, u - 1e-4)), b = this.getPoint(Math.min(1, u + 1e-4));
      return out.copy(b).sub(a).normalize();
    }
    getTangentAt(u, out) { return this.getTangent(u, out); }
  }

  /* =========================================================
     Scene construction
     ========================================================= */
  function build() {
    const layer = document.getElementById('pole-layer');
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(W, H, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;   // everything is static: render shadows once
    renderer.domElement.className = 'pole-canvas';
    layer.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 2500);

    /* ---------- sky + fog ---------- */
    const fogCol = raw('#d6e4ea');
    scene.fog = new THREE.Fog(fogCol.clone(), 70, 820);
    const skyU = {
      uTop: { value: raw('#3f86d4') }, uMid: { value: raw('#8dbde6') }, uHorizon: { value: scene.fog.color },
      uSun: { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() },
      uDesat: G.uDesat, uDim: G.uDim, uLay: { value: 0 }, uPaper: { value: raw('#ffffff') },
    };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 48, 24), new THREE.ShaderMaterial({
      uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; }',
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 uTop, uMid, uHorizon, uSun, uPaper; uniform float uDesat, uDim, uLay;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
        float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
        void main(){
          vec3 d = normalize(vDir); float h = d.y;
          float k = clamp(h, 0., 1.);
          vec3 c = mix(uHorizon, uMid, smoothstep(0., .18, k));
          c = mix(c, uTop, smoothstep(.12, .75, k));
          float s = max(dot(d, uSun), 0.);
          c += vec3(1., .93, .78) * (pow(s, 900.) * 2. + pow(s, 10.) * .16);
          // soft tropical cumulus
          if (h > 0.) {
            vec2 p = d.xz / (h + .08) * .9;
            float n = fbm(p * 1.4 + vec2(3.1, 0.));
            float m = smoothstep(.52, .78, n) * smoothstep(0., .14, h);
            vec3 cloud = mix(vec3(.80,.85,.90), vec3(1.), smoothstep(.55, .9, n));
            c = mix(c, cloud, m * .85);
          }
          if (h < 0.) c = uHorizon;
          float l = dot(c, vec3(.299,.587,.114));
          c = mix(c, vec3(l) * vec3(.70,.84,1.12), uDesat) * uDim;
          c = mix(c, uPaper, uLay);
          gl_FragColor = vec4(c, 1.);
        }`,
    }));
    sky.renderOrder = -1;
    scene.add(sky);

    /* ---------- lights ---------- */
    const hemi = new THREE.HemisphereLight(col('#cfe3f5'), col('#7d8a58'), 0.75);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(col('#fff1d8'), 2.0);
    sun.position.set(-45, 62, 64);
    sun.target.position.set(4, 0, -14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 220 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target);

    const R = rng(20250);

    /* ---------- ground ---------- */
    {
      const g = new THREE.PlaneGeometry(2400, 2400, 160, 160);
      g.rotateX(-Math.PI / 2);
      const pos = g.attributes.position, cols = [];
      const a = col('#7c9a4c'), b = col('#5f8540'), c2 = col('#a3a466');
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        const n = Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2) * 0.5 + Math.sin(z * 0.07 + x * 0.02) * 0.3 + (R() - 0.5) * 0.35;
        const cc = a.clone().lerp(b, THREE.MathUtils.clamp(0.5 + n * 0.6, 0, 1));
        if (n > 0.55) cc.lerp(c2, (n - 0.55) * 1.2);
        cols.push(cc.r, cc.g, cc.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      const grassTex = canvasTex(256, 256, (x, w, h) => speckle(x, w, h, '#ffffff', 0.35, 9000, 3), [600, 600]);
      const ground = new THREE.Mesh(g, std('#ffffff', { vertexColors: true, map: grassTex, roughness: 1 }));
      ground.receiveShadow = true;
      scene.add(ground);
    }

    /* ---------- road (ribbon following the curve) ---------- */
    function ribbon(width, y, z0, z1, step, mat, vRepeat) {
      const pts = [], uvs = [], idx = [];
      let n = 0, len = 0, prev = null;
      for (let z = z0; z >= z1; z -= step, n++) {
        const cx = roadX(z), d = roadDir(z), nx = -d.z, nz = d.x;   // left normal
        const p = new THREE.Vector3(cx, y, z);
        if (prev) len += p.distanceTo(prev); prev = p;
        pts.push(cx + nx * width / 2, y, z + nz * width / 2, cx - nx * width / 2, y, z - nz * width / 2);
        uvs.push(0, len / vRepeat, 1, len / vRepeat);
        if (n > 0) { const k = (n - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals();
      // normals should point up regardless of winding
      const nrm = g.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m);
      return m;
    }
    const roadTex = canvasTex(256, 512, (g, w, h) => {
      speckle(g, w, h, '#76787b', 0.2, 14000, 11);
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(w * 0.18, 0, w * 0.16, h); g.fillRect(w * 0.66, 0, w * 0.16, h); // wheel tracks
      g.fillStyle = '#e9e7df'; g.fillRect(6, 0, 7, h); g.fillRect(w - 13, 0, 7, h);
      g.fillRect(w / 2 - 4, 0, 8, h * 0.4);
    });
    roadTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const shoulderTex = canvasTex(128, 128, (g, w, h) => speckle(g, w, h, '#c9b994', 0.3, 3000, 5));
    ribbon(10.5, 0.01, 140, -900, 3, std('#ffffff', { map: shoulderTex, roughness: 1 }), 6);
    ribbon(7, 0.03, 140, -900, 3, std('#ffffff', { map: roadTex, roughness: 0.92 }), 12);

    /* ---------- poles + conductors ---------- */
    const concreteTex = canvasTex(64, 512, (g, w, h) => {
      speckle(g, w, h, '#a8a79f', 0.25, 4000, 9);
      for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(80,75,65,${0.03 + Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h * 0.3, 1 + Math.random() * 2, h * (0.3 + Math.random() * 0.7)); }
      g.fillStyle = 'rgba(60,55,50,.18)'; g.fillRect(0, h * 0.93, w, h * 0.07);      // dirty foot
    });
    const M = {
      concrete: std('#ffffff', { map: concreteTex, roughness: 0.92 }),
      collar: std('#9c9a93', { roughness: 1 }),
      steel: std('#7f868c', { roughness: 0.42, metalness: 0.75 }),
      porcelain: std('#e9e5da', { roughness: 0.28 }),
      plate: std('#ffffff', {
        map: canvasTex(64, 96, (g, w, h) => {
          g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202f';
          g.beginPath(); g.moveTo(36, 10); g.lineTo(18, 52); g.lineTo(32, 52); g.lineTo(24, 86); g.lineTo(48, 40); g.lineTo(34, 40); g.lineTo(42, 10); g.fill();
        }), roughness: 0.6,
      }),
    };
    const POLE_H = 11.5, ARM_Y = 10.9, ARM_HALF = 1.35;
    const poleGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0, -0.6), new THREE.Vector2(0.215, -0.6), new THREE.Vector2(0.2, 0), new THREE.Vector2(0.118, POLE_H),
      new THREE.Vector2(0.1, POLE_H + 0.03), new THREE.Vector2(0, POLE_H + 0.03)], 20);
    const collarGeo = new THREE.CylinderGeometry(0.34, 0.38, 0.32, 20);
    const armGeo = new THREE.BoxGeometry(ARM_HALF * 2, 0.1, 0.1);
    const braceLen = Math.hypot(0.8, 0.55);
    const braceGeo = new THREE.BoxGeometry(0.05, braceLen, 0.012);
    const insGeo = new THREE.LatheGeometry([
      [0, 0], [0.022, 0], [0.022, 0.07], [0.05, 0.08], [0.125, 0.115], [0.125, 0.13], [0.05, 0.145], [0.046, 0.165],
      [0.102, 0.195], [0.102, 0.207], [0.044, 0.222], [0.04, 0.245], [0.08, 0.265], [0.08, 0.275], [0.036, 0.292],
      [0.042, 0.315], [0.03, 0.34], [0, 0.34]].map((p) => new THREE.Vector2(p[0], p[1])), 18);
    const pinGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8);
    const plateGeo = new THREE.BoxGeometry(0.2, 0.3, 0.01);
    const INS_TOP = 0.35;
    // local phase attachment points (crossarm is along local x; local +z points down the line)
    const attach = [
      new THREE.Vector3(-1.15, ARM_Y + 0.05 + INS_TOP, -0.17),
      new THREE.Vector3(0, POLE_H + 0.18 + INS_TOP, 0),
      new THREE.Vector3(1.15, ARM_Y + 0.05 + INS_TOP, -0.17),
    ];

    const POLE_Z = []; for (let i = 0; i < 17; i++) POLE_Z.push(44 - i * 44);
    const poles = [];
    POLE_Z.forEach((z, i) => {
      const grp = new THREE.Group();
      const d = roadDir(z), nx = -d.z, nz = d.x;   // right-hand normal of road
      const off = 5.6;                             // right side of the road
      grp.position.set(roadX(z) + nx * off, 0, z + nz * off);
      grp.lookAt(grp.position.clone().add(d));
      grp.rotateY(Math.PI);                         // local +z back toward camera, keep x = across road
      grp.rotation.z += (R() - 0.5) * 0.008;       // poles are never perfectly plumb
      const near = i < 5;
      const add = (geo, mat, x, y, zz, rz) => {
        const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); if (rz) m.rotation.z = rz;
        m.castShadow = near; m.receiveShadow = near; grp.add(m); return m;
      };
      add(poleGeo, M.concrete, 0, 0, 0);
      add(collarGeo, M.collar, 0, 0.12, 0);
      add(armGeo, M.steel, 0, ARM_Y, -0.17);
      [-1, 1].forEach((s) => add(braceGeo, M.steel, s * 0.4, ARM_Y - 0.3, -0.14, s * Math.atan2(0.8, 0.55)));
      add(insGeo, M.porcelain, -1.15, ARM_Y + 0.05, -0.17);
      add(insGeo, M.porcelain, 1.15, ARM_Y + 0.05, -0.17);
      add(pinGeo, M.steel, 0, POLE_H + 0.1, 0);
      add(insGeo, M.porcelain, 0, POLE_H + 0.18, 0);
      if (near) add(plateGeo, M.plate, 0, 3.1, 0.2).rotation.y = 0;
      scene.add(grp);
      grp.updateMatrixWorld(true);
      poles.push(attach.map((a) => grp.localToWorld(a.clone())));
    });

    /* conductors: parabolic sag between attachment points */
    const cables = [];
    const coreMat = (k) => new THREE.MeshStandardMaterial({ color: col('#a9adb1'), roughness: 0.35, metalness: 0.85, emissive: col(PHASE_HEX[k]), emissiveIntensity: 0 });
    const glowVS = `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalMatrix*normal; vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`;
    const glowFS = `
      uniform vec3 uColor; uniform float uTime, uGlow, uPhase, uLen, uBoost;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float edge = abs(dot(normalize(vN), normalize(vV)));
        edge = pow(edge, 1.6);
        float s = vUv.x * uLen;
        float w = fract(s / 44. - uTime * .42 + uPhase);
        float pulse = exp(-pow((w - .5) * 9., 2.));
        float fade = 1. - smoothstep(60., 600., length(vV));
        float a = (uGlow * (.42 + 1.7 * pulse) + uBoost * 1.6) * edge * (.35 + .65 * fade);
        gl_FragColor = vec4(mix(uColor, vec3(1.), pulse * .35), min(a, 1.));
      }`;
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i < poles.length - 1; i++) {
        const a = poles[i][k], b = poles[i + 1][k];
        const span = a.distanceTo(b), sag = 0.012 * span + 0.05;
        const N = 28;
        for (let j = i ? 1 : 0; j <= N; j++) {
          const s = j / N; const p = a.clone().lerp(b, s); p.y -= sag * 4 * s * (1 - s); pts.push(p);
        }
      }
      const curve = new Poly(pts);
      const segs = pts.length * 2;
      const core = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.03, 6, false), coreMat(k));
      core.castShadow = true;
      const gu = {
        uColor: { value: raw(PHASE_HEX[k]) }, uTime: { value: 0 }, uGlow: { value: 0 },
        uPhase: { value: k / 3 }, uLen: { value: curve.len }, uBoost: { value: 0 },
      };
      const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.14, 8, false), new THREE.ShaderMaterial({
        uniforms: gu, vertexShader: glowVS, fragmentShader: glowFS,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      glow.renderOrder = 5;
      const lineMat = new THREE.LineBasicMaterial({ color: raw(PHASE_HEX[k]), transparent: true, opacity: 0, fog: false });
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
      line.renderOrder = 4;
      scene.add(core, glow, line);
      cables.push({ core, glow, gu, line, pts, boost: 0 });
    }

    /* ---------- houses ---------- */
    const WALLS = ['#e6d2b0', '#d3dccb', '#efe0c9', '#c9d6dc', '#e5c9b6', '#ece6da', '#d8cdb9'];
    const ROOFS = ['#a64a30', '#93412c', '#b75b37', '#6e6f72', '#8a3b2c'];
    const darkMat = std('#3b3733', { roughness: 0.9 });
    const roofMats = ROOFS.map((h) => std(h, { roughness: 0.8 }));
    const wallMats = WALLS.map((h) => std(h, { roughness: 0.95 }));
    function house(x, z, rotY, w, d, hgt) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), wallMats[Math.floor(R() * wallMats.length)]);
      body.position.y = hgt / 2; g.add(body);
      const rh = 1.1 + R() * 0.5, ov = 0.45;
      const sh = new THREE.Shape(); sh.moveTo(-w / 2 - ov, 0); sh.lineTo(w / 2 + ov, 0); sh.lineTo(0, rh); sh.closePath();
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d + ov * 2, bevelEnabled: false }), roofMats[Math.floor(R() * roofMats.length)]);
      roof.position.set(0, hgt - 0.02, -d / 2 - ov); g.add(roof);
      // door + windows on the road-facing side (+z local)
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.0, 0.06), darkMat); door.position.set(-w * 0.15, 1.0, d / 2); g.add(door);
      [-1, 1].forEach((s) => { if (s < 0 && w < 6) return; const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.06), darkMat); win.position.set(s < 0 ? -w * 0.36 : w * 0.22, 1.65, d / 2); g.add(win); });
      g.children.forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
      g.position.set(x, 0, z); g.rotation.y = rotY;
      scene.add(g);
    }
    const houseSpots = [];
    for (let z = 40; z > -520; z -= 16 + R() * 22) {
      const side = R() < 0.72 ? -1 : 1;               // mostly across the road from the poles
      if (side > 0 && z > -30) continue;
      const dist = side < 0 ? 12 + R() * 8 : 17 + R() * 12;
      const cx = roadX(z) + side * dist;
      const face = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      houseSpots.push([cx, z]);
      house(cx, z, face + (R() - 0.5) * 0.15, 6 + R() * 3, 7 + R() * 3, 3 + R() * 0.6);
    }

    /* ---------- trees: round canopies + coconut palms ---------- */
    const trunkMat = std('#6f5a47', { roughness: 1 });
    const leafMats = ['#4f7d36', '#5d8b3c', '#3f6d31', '#6a9645'].map((h) => std(h, { roughness: 0.95, flatShading: true }));
    const palmTrunkMat = std('#8d7a63', { roughness: 1 });
    const frondMat = std('#4f8031', { roughness: 0.9, side: THREE.DoubleSide, flatShading: true });
    const crownGeo = new THREE.IcosahedronGeometry(1, 1);
    function roundTree(x, z, s) {
      const g = new THREE.Group();
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 2.6 * s, 7), trunkMat); tr.position.y = 1.3 * s; g.add(tr);
      const m = leafMats[Math.floor(R() * leafMats.length)];
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(crownGeo, m);
        c.scale.setScalar(s * (1.5 + R() * 0.8)); c.scale.y *= 0.82;
        c.position.set((R() - 0.5) * 1.8 * s, (3.4 + R() * 1.2) * s, (R() - 0.5) * 1.8 * s);
        c.rotation.set(R() * 3, R() * 3, R() * 3); g.add(c);
      }
      g.children.forEach((c) => { c.castShadow = true; c.receiveShadow = true; });
      g.position.set(x, 0, z); scene.add(g);
    }
    function frondGeo() {
      const N = 10, L = 3.6, pos = [], idx = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, x = u * L, y = 0.9 * u - 1.9 * u * u, w = 0.55 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), 0.7);
        pos.push(x, y, 0, x, y - 0.18 * w, w, x, y - 0.18 * w, -w);
        if (i) { const a = (i - 1) * 3, b = i * 3; idx.push(a, b, a + 1, b, b + 1, a + 1, a, a + 2, b, b, a + 2, b + 2); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    const fGeo = frondGeo();
    function palm(x, z, s) {
      const g = new THREE.Group();
      const hgt = (8 + R() * 4) * s, lean = (R() - 0.5) * 1.6, ang = R() * 6.28;
      const lx = Math.cos(ang) * lean, lz = Math.sin(ang) * lean;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lx * 0.2, hgt * 0.5, lz * 0.2), new THREE.Vector3(lx, hgt, lz));
      const tr = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.17 * s, 7), palmTrunkMat); g.add(tr);
      const n = 9 + Math.floor(R() * 4);
      for (let i = 0; i < n; i++) {
        const f = new THREE.Mesh(fGeo, frondMat);
        f.position.set(lx, hgt, lz); f.rotation.y = (i / n) * Math.PI * 2 + R() * 0.4;
        f.rotation.z = (R() - 0.3) * 0.5; f.scale.setScalar(s * (0.85 + R() * 0.3)); g.add(f);
      }
      g.children.forEach((c) => { c.castShadow = true; });
      g.position.set(x, 0, z); scene.add(g);
    }
    const clear = (x, z) => houseSpots.every(([hx, hz]) => Math.hypot(hx - x, hz - z) > 7);
    for (let z = 60; z > -700; z -= 7 + R() * 10) {
      for (const side of [-1, 1]) {
        if (R() < 0.35) continue;
        const dist = side < 0 ? 18 + R() * 40 : 11 + R() * 45;
        const x = roadX(z) + side * dist;
        if (!clear(x, z)) continue;
        if (side > 0 && dist < 13 && z > -10 && z < 25) continue;   // keep the hero pole clean
        if (R() < 0.4) palm(x, z, 0.9 + R() * 0.3); else roundTree(x, z, 0.9 + R() * 0.7);
      }
    }

    /* ---------- distant hills ---------- */
    {
      const g = new THREE.CylinderGeometry(900, 900, 1, 160, 1, true);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) > 0) {
          const a = Math.atan2(pos.getZ(i), pos.getX(i));
          pos.setY(i, 30 + 26 * Math.sin(a * 3.1) + 14 * Math.sin(a * 7.3 + 1) + 6 * Math.sin(a * 17.0));
        } else pos.setY(i, -2);
      }
      g.computeVertexNormals();
      const hills = new THREE.Mesh(g, envify(new THREE.MeshBasicMaterial({ color: col('#7e9f86'), side: THREE.BackSide })));
      scene.add(hills);
    }

    renderer.shadowMap.needsUpdate = true;
    return { renderer, scene, camera, sky, skyU, cables, fogBase: fogCol.clone(), fogNear: 70, fogFar: 820, lookTgt: new THREE.Vector3(), bare: col('#a9adb1'), phaseLin: PHASE_HEX.map(col) };
  }

  /* =========================================================
     Overlays (text) built into each slide's .mount
     ========================================================= */
  function buildOverlays() {
    const m2 = document.querySelector('#pole-2 .mount');
    if (m2 && !m2.querySelector('.pole-q')) {
      m2.insertAdjacentHTML('beforeend', '<h2 class="pole-q">Kenapa tiang listrik<br>punya <span>3 kabel</span>?</h2>');
      m2.addEventListener('click', onClick);
    }
    const m3 = document.querySelector('#pole-3 .mount');
    if (m3 && !m3.querySelector('.pole-title')) {
      m3.insertAdjacentHTML('beforeend', '<div class="pole-title"><h1>Listrik 3 Fasa</h1><p>3-phase electricity</p></div>');
      m3.addEventListener('click', onClick);
    }
  }

  /* click near a cable → pulse it */
  function onClick(e) {
    if (!S) return;
    const r = S.renderer.domElement.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width * W, my = (e.clientY - r.top) / r.height * H;
    const v = new THREE.Vector3();
    let best = -1, bd = 34;
    S.cables.forEach((c, k) => {
      let px = null, py = null;
      for (let i = 0; i < c.pts.length; i++) {
        v.copy(c.pts[i]).project(S.camera);
        const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, ok = v.z < 1;
        if (ok && px !== null) {
          const dx = x - px, dy = y - py, L2 = dx * dx + dy * dy;
          const t = L2 ? THREE.MathUtils.clamp(((mx - px) * dx + (my - py) * dy) / L2, 0, 1) : 0;
          const d = Math.hypot(mx - (px + t * dx), my - (py + t * dy));
          if (d < bd) { bd = d; best = k; }
        }
        if (ok) { px = x; py = y; } else px = null;
      }
    });
    if (best >= 0) S.cables[best].boost = 1;
  }

  /* =========================================================
     State handling
     ========================================================= */
  function snapshot(st) {
    return { pos: new THREE.Vector3().fromArray(st.pos), tgt: new THREE.Vector3().fromArray(st.tgt), fov: st.fov, cab: st.cab, env: st.env, glow: st.glow, lay: st.lay, mov: st.mov || 0 };
  }
  function copyState(s) { const o = Object.assign({}, s); o.pos = s.pos.clone(); o.tgt = s.tgt.clone(); return o; }

  function enter(el) {
    if (typeof THREE === 'undefined') return;
    if (!S) { S = build(); buildOverlays(); }
    const target = snapshot(STATES[el.id]);
    if (!layerOn || !cur) { cur = copyState(target); from = copyState(target); animT = 1; }
    else { from = copyState(cur); animT = 0; }
    to = target;
    layerOn = true;
    document.getElementById('pole-layer').classList.add('on');
    render(performance.now() / 1000, 0);
  }

  function leave() {
    setTimeout(() => {
      const a = document.querySelector('.slide.active');
      if (!a || !IDS.includes(a.id)) {
        layerOn = false;
        document.getElementById('pole-layer').classList.remove('on');
      }
    }, 0);
  }

  function render(t, dt) {
    if (!S || !cur) return;
    if (animT < 1) {
      animT = Math.min(1, animT + dt / DUR);
      const e = ease(animT);
      cur.pos.copy(from.pos).lerp(to.pos, e);
      cur.tgt.copy(from.tgt).lerp(to.tgt, e);
      KEYS.forEach((k) => { cur[k] = lerp(from[k], to[k], e); });
    }
    const { camera, renderer, scene, cables, skyU } = S;

    // slow drift so the scene feels alive
    const dx = Math.sin(t * 0.11) * 0.55 + Math.sin(t * 0.047) * 0.3 + cur.mov * Math.sin(t * 0.21) * 2.4;
    const dy = Math.sin(t * 0.083 + 1) * 0.22 + cur.mov * Math.sin(t * 0.17 + 0.6) * 0.5;
    camera.position.set(cur.pos.x + dx, cur.pos.y + dy, cur.pos.z + Math.sin(t * 0.06) * 0.4 + cur.mov * Math.sin(t * 0.13) * 2.0);
    S.lookTgt.set(cur.tgt.x + dx * 0.35, cur.tgt.y + Math.sin(t * 0.07) * 0.12, cur.tgt.z);
    camera.lookAt(S.lookTgt);
    camera.fov = cur.fov;
    // layout: push the picture down into the lower part of the slide
    const off = cur.lay * H * 0.38;
    if (off > 0.5) camera.setViewOffset(W, H, 0, -off, W, H); else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    // environment dim + light background
    G.uDesat.value = cur.env * 0.66;
    G.uDim.value = 1 - cur.env * 0.4;
    skyU.uLay.value = cur.lay;
    scene.fog.color.copy(S.fogBase).lerp(skyU.uPaper.value, cur.lay * 0.97);
    scene.fog.near = lerp(S.fogNear, 40, cur.lay);
    scene.fog.far = lerp(S.fogFar, 420, cur.lay);

    // cables
    cables.forEach((c, k) => {
      c.boost = Math.max(0, c.boost - dt * 0.9);
      const m = c.core.material;
      m.color.copy(S.bare).lerp(S.phaseLin[k], cur.cab);
      m.metalness = lerp(0.85, 0.3, cur.cab);
      m.emissiveIntensity = cur.cab * (0.55 + cur.glow * 0.6) + c.boost * 1.5;
      c.gu.uTime.value = t;
      c.gu.uGlow.value = cur.glow;
      c.gu.uBoost.value = c.boost * c.boost;
      c.glow.visible = cur.glow > 0.01 || c.boost > 0.01;
      c.line.material.opacity = cur.cab * 0.55;
      c.line.visible = cur.cab > 0.01;
    });

    renderer.render(scene, camera);
  }

  const mod = {
    enter,
    leave,
    frame(t, dt) { render(t, dt); },
  };
  IDS.forEach((id) => Deck.register(id, mod));
})();
