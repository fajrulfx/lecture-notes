/* three.js helpers shared by the 3D slides */
window.T3 = (function () {
  function rr(w, h, r, cx = 0, cy = 0, Cls = THREE.Shape) {
    const s = new Cls(), x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false); return s;
  }
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  /* rounded slab in the xy plane, z from 0 to d */
  function slab(w, h, d, r, mat, bev = 0.02, holes = []) {
    const s = rr(w - 2 * bev, h - 2 * bev, Math.max(0.001, r - bev));
    holes.forEach((q) => s.holes.push(rr(q.w + 2 * bev, q.h + 2 * bev, q.r + bev, q.x, q.y, THREE.Path)));
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 20 });
    g.translate(0, 0, bev); return mesh(g, mat);
  }
  const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);
  const cyl = (a, b, h, m, n = 40) => mesh(new THREE.CylinderGeometry(a, b, h, n), m);
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.g = g; return t; }
  const std = (c, r = 0.5, m = 0, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o));
  function env(renderer) {
    const es = new THREE.Scene(), M = (k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide });
    es.add(new THREE.Mesh(new THREE.BoxGeometry(30, 20, 30), new THREE.MeshBasicMaterial({ color: 0xa4a9b0, side: THREE.BackSide })));
    const p = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(k)); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    p(14, 7, 0, 9.8, 3, 3.2); p(5, 12, -14, 2, 5, 2.4); p(4, 12, 14, 1, 6, 1.5); p(12, 3, 0, 5, 14, 1.4);
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(es, 0.03).texture; pm.dispose(); return t;
  }
  function make(host, w, h) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.setSize(w, h, false); r.outputEncoding = THREE.sRGBEncoding;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; host.appendChild(r.domElement);
    const scene = new THREE.Scene(); scene.environment = env(r); return { r, scene };
  }
  function glow(color) { return new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, color + 'cc'); q.addColorStop(1, color + '00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, opacity: 0 }); }
  return { rr, slab, box, cyl, at, tex, std, env, make, glow, mesh };
})();
