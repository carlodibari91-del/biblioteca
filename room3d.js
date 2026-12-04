'use strict';
/* Soggiorno 3D: misure in metri, parete TV a z = 0, stanza 4 x 3,6 m.
   Room3D(stage, zones, opts) -> { select(zoneId, bookId), view(name), destroy() }
   zones: [{ id, label, books: [{ id, title, pages }] }]  */
window.Room3D = function (stage, zoneData, opts) {
  const T = window.THREE;
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  const cv = document.createElement('canvas');
  stage.innerHTML = '';
  stage.appendChild(cv);
  const pinsEl = document.createElement('div');
  stage.appendChild(pinsEl);
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene();
  scene.background = new T.Color('#2a2530');
  const cam = new T.PerspectiveCamera(60, 1, 0.05, 50);
  const ctr = new T.OrbitControls(cam, cv);
  ctr.enableDamping = true; ctr.minDistance = 0.45; ctr.maxDistance = 4.2; ctr.maxPolarAngle = Math.PI * 0.54; ctr.screenSpacePanning = true;
  scene.add(new T.HemisphereLight('#ffffff', '#7a7068', 0.85));
  const sun = new T.DirectionalLight('#fff3e2', 0.65); sun.position.set(1.6, 2.6, 3.2); scene.add(sun);

  const mats = {};
  const M = (c) => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  const G = new T.BoxGeometry(1, 1, 1);
  function box(x0, x1, y0, y1, z0, z1, c, p = scene) {
    const m = new T.Mesh(G, M(c)); m.scale.set(x1 - x0, y1 - y0, z1 - z0);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); p.add(m); return m;
  }
  const cyl = (rt, rb, h, x, y, z, c, seg = 20) => { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), M(c)); m.position.set(x, y, z); scene.add(m); return m; };

  /* stanza */
  const W = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.95, side: T.BackSide });
  const room = new T.Mesh(new T.BoxGeometry(4, 2.8, 3.6), [W('#c4b9cf'), W('#c4b9cf'), W('#f4f1ec'), W('#cfc6ba'), W('#c4b9cf'), W('#b9aec7')]);
  room.position.set(0, 1.4, 1.8); scene.add(room);
  box(-2, 2, 0, 0.07, 0, 0.015, '#a8835a'); box(1.985, 2, 0, 0.07, 0, 3.6, '#a8835a');
  const BLK = '#1f1c21', WHT = '#f1efe9';
  /* mobile basso nero a sinistra */
  box(-1.58, -0.93, 0, 0.02, 0, 0.4, BLK); box(-1.58, -0.93, 0.36, 0.38, 0, 0.4, BLK); box(-1.58, -0.93, 0, 0.38, 0, 0.02, BLK);
  box(-1.58, -1.56, 0, 0.38, 0, 0.4, BLK); box(-0.95, -0.93, 0, 0.38, 0, 0.4, BLK); box(-1.265, -1.245, 0, 0.38, 0, 0.4, BLK);
  box(-1.55, -1.19, 0.38, 0.5, 0.08, 0.34, '#5f95b4'); box(-1.51, -1.23, 0.5, 0.53, 0.12, 0.3, '#e9e6df');
  /* base TV, subwoofer, TV */
  box(-0.93, 0.87, 0.03, 0.41, 0, 0.42, WHT); box(-0.93, 0.87, 0.41, 0.44, 0, 0.42, BLK);
  [-0.33, 0.27].forEach((x) => box(x - 0.004, x + 0.004, 0.05, 0.4, 0.42, 0.425, '#cfcac2'));
  box(0.87, 1.02, 0, 0.43, 0.04, 0.4, BLK); box(0.9, 0.99, 0.12, 0.31, 0.4, 0.402, '#2c2a2e');
  box(-0.92, 0.2, 0.55, 1.2, 0.1, 0.15, '#0c0c0e'); box(-0.9, 0.18, 0.57, 1.18, 0.15, 0.152, '#1d2430'); box(-0.72, -0.02, 0.44, 0.51, 0.2, 0.3, '#111');
  /* mensole */
  box(-1.07, 0.03, 1.62, 1.72, 0, 0.26, BLK); box(-0.76, 0.24, 1.27, 1.36, 0, 0.26, BLK);
  box(-0.42, -0.03, 1.72, 1.98, 0.03, 0.06, '#d9c59b'); box(-0.4, -0.05, 1.74, 1.96, 0.06, 0.065, '#3d5a80');
  box(-1.02, -0.94, 1.72, 1.82, 0.08, 0.16, '#7fb069');
  cyl(0.09, 0.08, 0.09, -0.55, 1.405, 0.13, '#c9a46b', 24);
  box(-0.08, 0.06, 1.36, 1.5, 0.05, 0.08, '#d9c59b'); box(0.08, 0.22, 1.36, 1.47, 0.06, 0.09, '#222');
  /* colonna e pensile */
  box(0.2, 0.3, 0.81, 1.99, 0, 0.4, BLK); box(0.3, 1.38, 0.81, 1.99, 0, 0.4, WHT);
  box(0.838, 0.842, 0.82, 1.98, 0.4, 0.405, '#cfcac2'); box(0.31, 1.37, 1.398, 1.402, 0.4, 0.405, '#cfcac2');
  box(-1.55, -1.15, 1.2, 1.7, 0.005, 0.03, '#141414'); box(-1.51, -1.19, 1.24, 1.66, 0.03, 0.032, '#e8e4dc');
  /* parete destra: pianta e lampada, balcone, termosifone, Poäng */
  cyl(0.17, 0.17, 0.03, 1.72, 0.465, 0.35, '#a07850', 28);
  [0, 2.094, 4.189].forEach((a) => { const l = cyl(0.015, 0.012, 0.47, 1.72 + Math.cos(a) * 0.11, 0.23, 0.35 + Math.sin(a) * 0.11, '#a07850', 8); l.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); });
  cyl(0.12, 0.1, 0.22, 1.72, 0.59, 0.35, '#f3f1ec', 24);
  for (let i = 0; i < 7; i++) { const l = box(-0.012, 0.012, 0, 0.5 + rnd() * 0.25, -0.004, 0.004, '#4f7a3a'); l.position.set(1.72 + (rnd() - 0.5) * 0.12, 0.91, 0.35 + (rnd() - 0.5) * 0.12); l.rotation.z = (rnd() - 0.5) * 0.6; }
  cyl(0.016, 0.02, 1.25, 1.86, 0.625, 0.12, '#c8a77a', 10); cyl(0.13, 0.19, 0.28, 1.86, 1.32, 0.12, '#f6f1e6', 28);
  box(1.965, 2, 0, 2.25, 0.62, 1.58, WHT); box(1.96, 1.975, 0.06, 2.19, 0.68, 1.08, '#a9c8dd'); box(1.96, 1.975, 0.06, 2.19, 1.12, 1.52, '#a9c8dd');
  box(1.92, 1.99, 0.15, 0.72, 1.8, 2.5, '#eeeeea'); for (let z = 1.83; z < 2.5; z += 0.06) box(1.9, 1.92, 0.17, 0.7, z, z + 0.03, '#e2e2dd');
  box(1.76, 2, 0.84, 0.88, 1.75, 2.6, BLK);
  {
    const g = new T.Group(); g.position.set(1.5, 0, 3.05); g.rotation.y = Math.atan2(-2.05, -0.93); scene.add(g);
    [-0.3, 0.3].forEach((x) => { box(x - 0.02, x + 0.02, 0, 0.04, -0.42, 0.38, '#d6b58a', g); const a = box(x - 0.02, x + 0.02, 0, 0.04, -0.3, 0.3, '#d6b58a', g); a.position.y = 0.35; });
    const seat = box(-0.29, 0.29, 0, 0.1, -0.3, 0.25, '#5b5f63', g); seat.position.y = 0.36; seat.rotation.x = -0.15;
    const back = box(-0.29, 0.29, 0, 0.62, 0, 0.1, '#5b5f63', g); back.position.set(0, 0.42, -0.33); back.rotation.x = -0.32;
  }
  /* lato opposto: FRIHETEN, LACK, GLADOM */
  const SOF = '#4a4d52';
  box(-1.75, 0.55, 0, 0.42, 2.72, 3.58, SOF); box(-1.75, 0.55, 0.42, 0.85, 3.38, 3.58, '#43464b');
  box(-1.75, -1.0, 0, 0.42, 2.07, 2.72, SOF);
  box(-1.9, -1.75, 0, 0.62, 2.07, 3.58, '#43464b'); box(0.55, 0.7, 0, 0.62, 2.72, 3.58, '#43464b');
  [-1.35, -0.75, -0.15].forEach((x) => { const c = box(x - 0.29, x + 0.29, 0.42, 0.6, 3.2, 3.4, '#585b61'); c.rotation.x = -0.2; });
  box(-1, -0.1, 0.4, 0.45, 1.85, 2.4, '#3a2e28'); box(-1, -0.1, 0.13, 0.16, 1.87, 2.38, '#3a2e28');
  [[-0.98, 1.87], [-0.17, 1.87], [-0.98, 2.33], [-0.17, 2.33]].forEach(([x, z]) => box(x, x + 0.05, 0, 0.4, z, z + 0.05, '#3a2e28'));
  cyl(0.225, 0.225, 0.04, 0.92, 0.53, 3.25, '#4f5e52', 32); cyl(0.01, 0.01, 0.51, 0.92, 0.255, 3.25, '#4f5e52', 8); cyl(0.17, 0.17, 0.01, 0.92, 0.02, 3.25, '#4f5e52', 24);

  /* zone libri: posizione, file di libri (runs), pile orizzontali, riquadro di selezione */
  const GEO = {
    vsx: { pos: [-1.555, 0.025, 0.2], rot: 0, runs: [[0, 0.285]], h: 0.27, kind: 'comic', area: [-1.56, -1.265, 0.02, 0.36, 0.03, 0.39] },
    vdx: { pos: [-1.24, 0.025, 0.2], rot: 0, runs: [[0, 0.285]], h: 0.27, kind: 'comic', area: [-1.245, -0.95, 0.02, 0.36, 0.03, 0.39] },
    smb: { pos: [-1.165, 0.38, 0.2], rot: 0, runs: [[0, 0.21]], h: 0.23, kind: 'mix', area: [-1.17, -0.94, 0.38, 0.62, 0.08, 0.34] },
    base: { pos: [0.22, 0.44, 0.24], rot: 0, runs: [[0, 0.33], [0.64, 0.79]], h: 0.23, kind: 'mix', area: [0.21, 1.02, 0.44, 0.68, 0.12, 0.38] },
    alta: { pos: [-0.74, 1.72, 0.13], rot: 0, runs: [[0, 0.3]], stack: -0.19, h: 0.22, kind: 'dark', area: [-0.94, -0.43, 1.72, 1.95, 0.03, 0.23] },
    bassa: { pos: [-0.7, 1.36, 0.13], rot: 0, runs: [[0.08, 0.5]], h: 0.2, kind: 'mix', area: [-0.76, 0.24, 1.36, 1.56, 0.02, 0.25] },
    pens: { pos: [0.32, 1.99, 0.2], rot: 0, runs: [[0, 0.9]], h: 0.2, kind: 'rainbow', area: [0.31, 1.23, 1.99, 2.2, 0.1, 0.3] },
    rad: { pos: [1.88, 0.88, 1.8], rot: -Math.PI / 2, runs: [[0, 0.7]], h: 0.22, kind: 'mix', area: [1.78, 1.98, 0.88, 1.11, 1.79, 2.51] }
  };
  const PAL = { comic: ['#e7c33f', '#1d1d1d', '#e7c33f', '#f0ede6', '#e7c33f'], mix: ['#2f4858', '#e9e3d5', '#7a2e3a', '#3c6e71', '#d9a441', '#f4f1ea', '#5b4b8a', '#c0503d'], dark: ['#2b2d42', '#3d405b', '#4a4e69', '#1b263b', '#6b705c', '#8d6a3f'], rainbow: ['#f2c230', '#f08a24', '#e94f37', '#d7263d', '#3aa5d8', '#2e86ab', '#7bc96f', '#9b5de5'] };
  const spines = [], hits = [], zones = [];
  zoneData.forEach((zd) => {
    const geo = GEO[zd.id]; if (!geo) return;
    const z = Object.assign({}, zd, geo, { spines: [] });
    const g = new T.Group(); g.position.set(...geo.pos); g.rotation.y = geo.rot; scene.add(g);
    const list = zd.books.slice();
    const pal = PAL[geo.kind];
    const mk = (b, sx, sy, sz, x, y) => {
      const m = new T.Mesh(G, new T.MeshStandardMaterial({ color: pal[hash(b.title) % pal.length], roughness: 0.7 }));
      m.scale.set(sx, sy, sz); m.position.set(x, y, 0); g.add(m);
      m.userData = { z, book: b }; z.spines.push(m); spines.push(m);
    };
    let stacked = [];
    if (geo.stack !== undefined && list.length > 4) stacked = list.splice(0, Math.min(8, Math.floor(list.length / 3)));
    let yy = 0;
    stacked.forEach((b) => { const t = 0.022 + (hash(b.id) % 14) / 1000, len = 0.155 + (hash(b.title) % 25) / 1000; mk(b, len, t - 0.002, 0.14, geo.stack + len / 2, yy + t / 2); yy += t; });
    const widths = list.map((b) => geo.kind === 'comic' ? 0.014 : Math.min(0.06, Math.max(0.016, b.pages ? 0.008 + b.pages * 0.00006 : 0.03)));
    const cap = geo.runs.reduce((s, [a, c]) => s + (c - a), 0);
    const tot = widths.reduce((s, w) => s + w, 0);
    const f = tot > cap ? cap / tot : 1;
    let ri = 0, x = geo.runs[0][0];
    list.forEach((b, i) => {
      const w = Math.max(0.005, widths[i] * f);
      while (ri < geo.runs.length - 1 && x + w > geo.runs[ri][1] + 0.001) { ri++; x = geo.runs[ri][0]; }
      const h = geo.kind === 'comic' ? geo.h * 0.94 : geo.h * (0.78 + (hash(b.title) % 22) / 100);
      mk(b, w * 0.94, h, geo.kind === 'comic' ? 0.17 : 0.14, x + w / 2, h / 2);
      x += w;
    });
    const a = geo.area;
    const bb = new T.Box3(new T.Vector3(a[0], a[2], a[4]), new T.Vector3(a[1], a[3], a[5]));
    z.bb = bb;
    const hb = new T.Mesh(G, new T.MeshBasicMaterial({ visible: false }));
    const sz = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3());
    hb.scale.copy(sz); hb.position.copy(c); hb.userData = { z }; scene.add(hb); hits.push(hb);
    z.outline = new T.Box3Helper(bb, 0xff2d6b); z.outline.visible = false; scene.add(z.outline);
    if (!zd.books.length) { const ghost = new T.Mesh(G, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12 })); ghost.scale.copy(sz); ghost.position.copy(c); scene.add(ghost); }
    z.center = c; z.width = Math.max(sz.x, sz.z); z.normal = new T.Vector3(Math.sin(geo.rot), 0, Math.cos(geo.rot));
    const p = document.createElement('button'); p.type = 'button'; p.className = 'pin'; p.textContent = String(zd.books.length);
    p.setAttribute('aria-label', zd.label + ', ' + zd.books.length + ' libri');
    p.onclick = () => { select(z.id); opts.onSelect && opts.onSelect(z.id, null); };
    pinsEl.appendChild(p); z.pin = p;
    zones.push(z);
  });

  /* camera */
  let tween = null, sel = null;
  const VIEWS = { tv: [[0, 1.3, 2.6], [0, 1.05, 0.3]], sofa: [[-0.6, 1.05, 3.05], [0, 1.0, 0.2]], room: [[-1.65, 2.5, 3.45], [0.4, 0.6, 1.2]], rad: [[0.1, 1.4, 1.6], [1.85, 0.9, 2.1]] };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fly(p, t) { tween = { t0: performance.now(), p0: cam.position.clone(), q0: ctr.target.clone(), p1: p, q1: t }; }
  function view(v) { const d = VIEWS[v] || VIEWS.tv; fly(new T.Vector3(...d[0]), new T.Vector3(...d[1])); }
  cam.position.set(...VIEWS.tv[0]); ctr.target.set(...VIEWS.tv[1]);
  function select(id, bookId) {
    sel = zones.find((z) => z.id === id) || null;
    zones.forEach((z) => { z.outline.visible = z === sel; z.pin.classList.toggle('on', z === sel); });
    spines.forEach((m) => { const on = !!bookId && m.userData.book.id === bookId; m.material.emissive.set(on ? '#ff2d6b' : '#000000'); m.material.emissiveIntensity = on ? 0.9 : 0; });
    if (!sel) return;
    const d = Math.min(1.7, Math.max(0.75, sel.width * 1.3));
    fly(sel.center.clone().add(sel.normal.clone().multiplyScalar(d)).add(new T.Vector3(0, 0.12, 0)), sel.center.clone());
  }

  /* tocco */
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  let down = null;
  cv.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = cv.getBoundingClientRect();
    v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(v2, cam);
    const s = ray.intersectObjects(spines)[0];
    if (s) { const u = s.object.userData; select(u.z.id, u.book.id); opts.onSelect && opts.onSelect(u.z.id, u.book.id); return; }
    const h = ray.intersectObjects(hits)[0];
    if (h) { select(h.object.userData.z.id); opts.onSelect && opts.onSelect(h.object.userData.z.id, null); }
  });

  /* ciclo */
  const tmp = new T.Vector3();
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 500 ? 68 : 55; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(size); ro.observe(stage);
  let raf = 0;
  function loop(t) {
    if (tween) {
      const k = Math.min(1, (t - tween.t0) / (reduce ? 1 : 700)), e = 1 - Math.pow(1 - k, 3);
      cam.position.lerpVectors(tween.p0, tween.p1, e); ctr.target.lerpVectors(tween.q0, tween.q1, e);
      if (k >= 1) tween = null;
    }
    ctr.update(); renderer.render(scene, cam);
    const w = stage.clientWidth, h = stage.clientHeight;
    zones.forEach((z) => {
      tmp.set(z.center.x, z.bb.max.y + 0.04, z.center.z).project(cam);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05 && cam.position.distanceTo(z.center) > 0.35;
      z.pin.hidden = !vis;
      if (vis) { z.pin.style.left = ((tmp.x + 1) / 2 * w) + 'px'; z.pin.style.top = ((1 - tmp.y) / 2 * h) + 'px'; }
    });
    raf = requestAnimationFrame(loop);
  }
  size(); raf = requestAnimationFrame(loop);

  return {
    select, view,
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); ctr.dispose(); renderer.dispose(); stage.innerHTML = ''; }
  };
};
