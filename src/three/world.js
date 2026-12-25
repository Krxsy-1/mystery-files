// Owns the WebGL canvas: the desk, the crime scenes and the interview room, plus picking and camera moves.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { add, ball, black, box, brass, canvasTex, cyl, group, lerp, mat, phys, rng, slab, smooth, tex } from './kit.js';
import { TROPHIES, bankersLamp, book, evidence, folder, magnifier, mug, paperTex, phone, sheet } from './props.js';
import { LOGO } from '../brand/logo.js';
import { ROOMS, placeEvidence } from './rooms.js';
import { dispose, makeBust, mugshot } from './bust.js';

const envFor = (r) => { const p = new THREE.PMREMGenerator(r), t = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); return t; };
export const photo = (look) => { try { return mugshot(look, envFor); } catch { return null; } };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHELF = { roadster: [3.5, -0.9, 0], teapot: [2.0, -2.5, 0], sunflower: [0.75, -3.05, 0], train: [-1.0, -3.0, 0], lighthouse: [4.4, -2.7, 0], magpie: [3.1, -2.75, 0.4], star: [-4.9, -0.6, 0], cup: [-4.6, 0.9, 0] };

export default class World {
  constructor(canvas, veil) {
    this.veil = veil; this.canvas = canvas; this.tweens = []; this.view = null; this.inset = 0; this.side = 0; this.top = 0; this.look = { yaw: 0, pitch: 0, ty: 0, tp: 0, zoom: 1 }; this.gaze = { x: 0, y: 0 }; this.mood = { talk: 0, stress: 0 }; this.goal = { talk: 0, stress: 0 };
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75); this.env = envFor(r); this.cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60); this.eye = V(0, 5, 9); this.at = V(0, 0.5, 0); this.span = 40;
    this.close = new THREE.Scene(); this.close.environment = this.env; this.close.environmentIntensity = 0.5;
    this.buildDesk(); this.scene = this.desk; this.scene.add(this.cam);
    this.onResize = () => this.resize(); addEventListener('resize', this.onResize); this.resize(); this.bind();
    this.clock = performance.now(); this.slow = 0; const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
  }
  destroy() { cancelAnimationFrame(this.raf); removeEventListener('resize', this.onResize); this.r.dispose(); }
  resize() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.fit(); if (this.view === 'files') this.layFolders(true); }
  setInset(px, side = 0, top = 0) { if (Math.abs(px - this.inset) + Math.abs(side - this.side) + Math.abs(top - this.top) < 2) return; this.inset = px; this.side = side; this.top = top; this.fit(); if (this.view === 'files') this.layFolders(true); }
  fit() { const c = this.cam, free = Math.max(0.3, 1 - (this.inset + this.top) / this.h), asp = (this.w - this.side) / (this.h * free), hs = THREE.MathUtils.degToRad(this.span); let v = asp < 1.25 ? 2 * Math.atan(Math.tan(hs / 2) / asp) : 2 * Math.atan(Math.tan(hs / 2) / 1.25); const full = 2 * Math.atan(Math.tan(v / 2) / free); c.fov = Math.min(100, THREE.MathUtils.radToDeg(full)); c.aspect = this.w / this.h; c.setViewOffset(this.w, this.h, this.side / 2, (this.inset - this.top) / 2, this.w, this.h); c.updateProjectionMatrix(); }
  tween(ms, fn, done) { if (calm()) { fn(1); done?.(); return; } this.tweens.push({ t: 0, ms, fn, done }); }
  move(eye, at, span, ms = 900) { const a = this.eye.clone(), b = this.at.clone(), s = this.span; this.tweens = this.tweens.filter((t) => t.tag !== 'cam'); const f = (k) => { const e = smooth(0, 1, k); this.eye.lerpVectors(a, eye, e); this.at.lerpVectors(b, at, e); this.span = lerp(s, span, e); this.fit(); }; if (!ms || calm()) f(1); else this.tweens.push({ t: 0, ms, fn: f, tag: 'cam' }); }
  swap(fn) { const n = (this.swapId = (this.swapId || 0) + 1); this.veil.style.opacity = 1; setTimeout(() => { if (n !== this.swapId) return; fn(); this.r.shadowMap.needsUpdate = true; requestAnimationFrame(() => requestAnimationFrame(() => { if (n === this.swapId) this.veil.style.opacity = 0; })); }, calm() ? 0 : 260); }
  use(scene) { if (this.scene !== scene) { this.scene.remove(this.cam); if (this.scene !== this.desk) dispose(this.scene); this.scene = scene; scene.add(this.cam); } this.r.shadowMap.needsUpdate = true; }

  /* ---------- desk ---------- */
  buildDesk() {
    const s = (this.desk = new THREE.Scene()); s.background = new THREE.Color('#0a1b22'); s.environment = this.env; s.environmentIntensity = 0.32;
    const wood = mat('#fff', { map: tex.wood('#4a2f24', '#22130e', [1.4, 0.9]), roughness: 0.32, bumpMap: tex.wood('#4a2f24', '#22130e', [1.4, 0.9]), bumpScale: 0.4 });
    add(s, slab(15, 0.4, 9.4, 0.25), mat('#1c100c', { roughness: 0.4 }), [0, -0.225, 0]); const top = add(s, new THREE.PlaneGeometry(14.9, 9.3), wood, [0, 0.001, 0], [-Math.PI / 2, 0, 0]); top.castShadow = false;
    add(s, slab(8.6, 0.05, 5.6, 0.2), mat('#123f3a', { roughness: 0.62, bumpMap: tex.grain([12, 8], 90), bumpScale: 1.4 }), [0, 0.02, 1.2]); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(s, slab(0.7, 0.03, 0.7, 0.06), brass(), [x * 4.02, 0.04, 1.2 + z * 2.52]);
    /* wall and rainy window */
    add(s, new THREE.PlaneGeometry(30, 12), mat('#1b3d45', { roughness: 0.95 }), [0, 4, -6.6]); add(s, box(30, 0.16, 0.12), mat('#2a545d'), [0, 1.4, -6.52]);
    const city = canvasTex(1024, 512, (c) => { c.fillStyle = '#16314a'; c.fillRect(0, 0, 1024, 512); const r = rng(21); c.fillStyle = '#d9ecf7'; c.beginPath(); c.arc(760, 110, 34, 0, 7); c.fill(); for (const [col, min, v] of [['#1d3f5b', 160, 190], ['#0e2234', 60, 170]]) for (let x = 0; x < 1024;) { const w = 34 + r() * 60, h = min + r() * v; c.fillStyle = col; c.fillRect(x, 512 - h, w, h); for (let y = 520 - h; y < 505; y += 15) for (let q = x + 6; q < x + w - 7; q += 12) if (r() > 0.66) { c.fillStyle = r() > 0.3 ? '#ffd58a' : '#bfe0ff'; c.fillRect(q, y, 5, 7); } x += w; } });
    add(s, new THREE.PlaneGeometry(10.4, 5.4), new THREE.MeshBasicMaterial({ map: city }), [0, 4.6, -6.5]).castShadow = false; const fr = mat('#dbe6e9', { roughness: 0.5 }); for (const x of [-5.2, -1.75, 1.75, 5.2]) add(s, box(0.16, 5.5, 0.2), fr, [x, 4.6, -6.42]); for (const y of [1.9, 4.6, 7.3]) add(s, box(10.6, 0.16, 0.2), fr, [0, y, -6.42]);
    /* a half-drawn blind gives the title a calm ground */
    add(s, new THREE.PlaneGeometry(10.3, 3.4), new THREE.MeshBasicMaterial({ color: '#174a52' }), [0, 5.62, -6.4]).castShadow = false; add(s, cyl(0.07, 0.07, 10.3), mat('#dbe6e9'), [0, 3.92, -6.36], [0, 0, Math.PI / 2]);
    const pts = new Float32Array(260 * 6), r = rng(4); for (let i = 0; i < 260; i++) { const x = r() * 10 - 5, y = 2 + r() * 5.3; pts.set([x, y, -6.44, x - 0.03, y + 0.28, -6.44], i * 6); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pts, 3)); this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.35 })); s.add(this.rain);
    /* lights */
    const spot = new THREE.SpotLight('#ffd9a0', 210, 30, 0.95, 0.75, 1.8); spot.position.set(-3.6, 5.6, 0.4); spot.target.position.set(0, 0, 1); spot.castShadow = true; spot.shadow.mapSize.set(1536, 1536); spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.02; spot.shadow.radius = 5; s.add(spot, spot.target);
    const moon = new THREE.DirectionalLight('#7fb6e6', 0.9); moon.position.set(3, 6, -5); s.add(moon, new THREE.HemisphereLight('#8fc0dc', '#20130e', 0.5)); const lamp = new THREE.PointLight('#ffcf8a', 16, 9, 1.8); lamp.position.set(-3.7, 1.9, -1.2); s.add(lamp);
    /* objects */
    this.lampModel = bankersLamp(s, [-3.9, 0, -1.9], 0.35); phone(s, [-5.6, 0, 0.9], 0.5); mug(s, [4.9, 0.02, 0.7]);
    for (const [i, c] of ['#17693b', '#7d2440', '#1f4fb0'].entries()) book(s, 2.1 - i * 0.12, 0.26, 1.5, c, [5.4, i * 0.26, -2.5], 0.2 - i * 0.16);
    this.props = group(s); magnifier(this.props, [2.9, 0.05, 2.5], -0.7); const pen = group(this.props, [-2.7, 0.1, 2.9], 0.5); add(pen, cyl(0.055, 0.055, 1.3), mat('#c8104a', { roughness: 0.35 }), [0, 0, 0], [0, 0, Math.PI / 2]); add(pen, new THREE.ConeGeometry(0.055, 0.2, 14), mat('#e7c9a0'), [0.74, 0, 0], [0, 0, -Math.PI / 2]);
    const note = paperTex(420, 560, (g) => { g.font = '34px Caprasimo'; g.fillText('Who is', 40, 70); g.fillText('the Magpie?', 40, 112); g.fillStyle = 'rgba(20,40,48,.45)'; const q = rng(6); for (let i = 0; i < 13; i++) g.fillRect(40, 150 + i * 28, 220 + q() * 120, 5); g.strokeStyle = '#c8104a'; g.lineWidth = 5; g.beginPath(); g.ellipse(146, 98, 126, 32, -0.04, 0, 7); g.stroke(); }); sheet(this.props, 1.7, 2.3, note, [-1.75, 0.055, 1.1], 0.22); 
    this.files = group(s); this.shelf = group(s); this.cover = folder(s, this.label({ title: 'The Magpie', n: '' })); this.cover.position.set(0.75, 0.05, 1.25); this.cover.rotation.y = -0.09; this.cover.scale.setScalar(1.06);
  }
  label({ title, n, state, stars }) {
    return canvasTex(512, 676, (g, w) => {
      g.clearRect(0, 0, w, 676); g.fillStyle = '#0b2529'; g.textAlign = 'left'; g.font = '700 40px "Asap Condensed", sans-serif'; if (n) g.fillText(`Chapter ${n}`, 44, 84);
      g.font = '74px Caprasimo, serif'; let y = n ? 180 : 150, l = ''; for (const k of title.split(' ')) { if (g.measureText(l + k).width > 420 && l) { g.fillText(l.trim(), 44, y); y += 78; l = ''; } l += k + ' '; } g.fillText(l.trim(), 44, y);
      g.save(); g.translate(256, 540); g.rotate(-0.11); g.textAlign = 'center'; const st = (t, c) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 9; g.font = '66px Caprasimo, serif'; const m = g.measureText(t).width / 2 + 30; g.strokeRect(-m, -58, m * 2, 86); g.fillText(t, 0, 8); };
      if (state === 'solved') { st('Solved', '#c8104a'); g.font = '700 40px "Asap Condensed"'; g.fillStyle = '#0b2529'; g.fillText(`${stars} of 3 badges`, 0, 84); } else if (state === 'locked') st('Sealed', '#14403a'); else if (state === 'open') st('Open', '#c8104a'); g.restore(); if (!n) { g.save(); g.translate(44, 318); g.scale(0.38, 0.38); g.fillStyle = '#0b2529'; g.fill(new Path2D(LOGO.d), 'evenodd'); g.restore(); }
    });
  }
  setTrophies(list) { const k = list.join(); if (k === this.trophyKey) return; this.trophyKey = k; dispose(this.shelf); this.shelf.clear(); for (const id of list) { const [x, z, y] = SHELF[id], g = group(this.shelf, [x, y > 0 ? 0 : 0, z]); TROPHIES[id](g); } this.r.shadowMap.needsUpdate = true; }
  deskMode(files) { this.files.visible = files; this.cover.visible = !files; this.props.visible = !files; this.lampModel.visible = !files; this.shelf.visible = !files; this.r.shadowMap.needsUpdate = true; }
  title() { const from = this.view; this.view = 'title'; const go = () => { this.use(this.desk); this.deskMode(false); this.cover.userData.hinge.rotation.z = 0; this.move(...this.home(), 0); }; from === null ? (go(), this.eye.set(0.2, 2.6, 5.4), this.at.set(0.5, 0.2, 0.8), this.move(...this.home(), 2400), (this.veil.style.opacity = 0)) : this.swap(go); }
  home() { return this.w < this.h ? [V(0.2, 5.0, 8.3), V(0.1, 1.05, -0.4), 40] : [V(0.3, 4.6, 8.6), V(0.1, 2.35, -0.6), 46]; }
  folders(list, onPick) {
    this.view = 'files'; this.list = list; this.onPick = onPick;
    this.swap(() => { this.use(this.desk); this.deskMode(true); dispose(this.files); this.files.clear(); this.packs = list.map((c, i) => { const f = folder(this.files, this.label(c)); f.userData.pick = i; if (c.state === 'locked') f.traverse((m) => { if (m.isMesh && !m.material.map) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.5); } }); return f; }); this.layFolders(false); });
  }
  layFolders() { const tall = this.w / (this.h - this.inset - this.top) < 1.05, cols = tall ? 2 : 3; this.packs?.forEach((f, i) => { const c = i % cols, r = Math.floor(i / cols), rows = 6 / cols; f.position.set((c - (cols - 1) / 2) * 2.85, 0.05, (r - (rows - 1) / 2) * 3.85 + 0.6); f.rotation.y = [0.03, -0.04, -0.02, 0.05, 0.025, -0.03][i]; }); this.move(tall ? V(0, 14, 1.6) : V(0, 12, 3), V(0, 0, tall ? 0.55 : 0.5), tall ? 25 : 40, 0); const need = tall ? 11.9 : 8.2, asp = this.w / (this.h - this.inset - this.top); if (tall) { this.span = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(3.05, (need / 2) * asp) / 14)); } else this.span = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(4.6 * Math.max(1, 1.25 / asp), (need / 2) * 1.25) / 12.2)); this.fit(); this.r.shadowMap.needsUpdate = true; }
  openFolder(i, done) { const f = this.packs[i], p = f.position; this.move(V(p.x, 5.2, p.z + 1.6), V(p.x, 0, p.z), 34, 650); this.tween(650, (k) => { f.userData.hinge.rotation.z = smooth(0.15, 1, k) * 2.6; this.r.shadowMap.needsUpdate = true; }, done); }

  /* ---------- crime scene ---------- */
  room(id, items, { onFind, onSay }) {
    this.view = 'room'; Object.assign(this, { onFind, onSay });
    this.swap(() => {
      const R = ROOMS[id], s = new THREE.Scene(); s.background = new THREE.Color('#081319'); s.environment = this.env; s.environmentIntensity = 0.34; this.root = group(s); R.build(this.root); this.items = placeEvidence(this.root, id, items);
      const [kc, ki, kp] = R.key, key = new THREE.SpotLight(kc, ki, 24, 1.15, 0.8, 1.6); key.position.set(...kp); key.target.position.set(0, 0, -2.4); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; key.shadow.radius = 5; s.add(key, key.target);
      s.add(new THREE.HemisphereLight(...R.fill)); for (const [c, i, p] of R.accent) { const l = new THREE.PointLight(c, i, 9, 1.7); l.position.set(...p); s.add(l); }
      this.use(s); Object.assign(this.look, { yaw: 0, pitch: -0.13, ty: 0, tp: -0.13, zoom: 1 }); this.eye.set(0, 2.45, id === 'train' ? 3.7 : 4.2); this.span = this.wide = this.w < this.h ? 37 : 52; this.sway = this.root.userData.sway; this.fit();
    });
  }
  dropEvidence(id) { const e = this.items?.find((x) => x.userData.evidence === id); if (!e) return; this.items = this.items.filter((x) => x !== e); e.parent.remove(e); this.r.shadowMap.needsUpdate = true; }
  inspect(id) { dispose(this.close); this.close.clear(); this.held = null; if (!id) { this.r.toneMappingExposure = 1.05; return; } const g = group(this.close, [0, 0, -3.1]), e = evidence(id); g.add(e); const b = new THREE.Box3().setFromObject(e), d = b.getSize(V(0, 0, 0)); const free = 1 - (this.inset + this.top) / this.h, hv = 2 * 3.1 * Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2)), room = Math.min(hv * free, (hv * (this.w - this.side)) / this.h); e.scale.setScalar((room * 0.52) / Math.max(d.x, d.y, d.z)); e.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = false; m.renderOrder = 10; } }); const l = new THREE.PointLight('#ffffff', 7, 6); l.position.set(0.8, 1.2, 1.6); const disc = add(g, new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#7fafa5', transparent: true, opacity: 0.95, depthWrite: false }), [0, 0, -0.9]); disc.castShadow = false; g.add(l); this.held = { e, flat: d.y < 0.08 }; this.tween(350, (k) => g.scale.setScalar(0.4 + 0.6 * smooth(0, 1, k))); }
  hint(id) { const e = this.items?.find((x) => x.userData.evidence === id); if (!e) return; const p = e.position; this.look.ty = THREE.MathUtils.clamp(-Math.atan2(p.x - this.eye.x, this.eye.z - p.z), -1, 1); this.look.tp = THREE.MathUtils.clamp(Math.atan2(p.y - this.eye.y, this.eye.distanceTo(p)), -0.6, 0.25); const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), new THREE.MeshBasicMaterial({ color: '#ff3d75', transparent: true, depthTest: false, side: THREE.DoubleSide })); r.position.copy(p); r.renderOrder = 20; this.scene.add(r); const t0 = performance.now(); r.onBeforeRender = () => { const k = (performance.now() - t0) / 5000; r.quaternion.copy(this.cam.quaternion); r.scale.setScalar(1 + 0.18 * Math.sin(k * 20)); r.material.opacity = k < 0.8 ? 1 : (1 - k) * 5; }; setTimeout(() => r.parent?.remove(r), 5000); }

  /* ---------- interview ---------- */
  interview(look) {
    this.view = 'interview';
    this.swap(() => {
      const s = new THREE.Scene(); s.background = new THREE.Color('#0a1d23'); s.environment = this.env; s.environmentIntensity = 0.22;
      const wall = mat('#28525a', { roughness: 0.95, bumpMap: tex.grain([6, 6]), bumpScale: 0.6 }); add(s, new THREE.PlaneGeometry(24, 14), wall, [0, 0, -4]); add(s, box(24, 0.2, 0.1), mat('#17343b'), [0, -1.2, -3.95]);
      const m = add(s, box(5.4, 2.2, 0.06), phys('#0a1418', { roughness: 0.04, clearcoat: 1, envMapIntensity: 1.4 }), [2.6, 1.1, -3.93]); m.castShadow = false; for (const y of [-0.05, 2.25]) add(s, box(5.6, 0.12, 0.14), black(), [2.6, y, -3.9]);
      add(s, slab(9, 0.24, 3.4, 0.12), mat('#fff', { map: tex.wood('#4a2f24', '#22130e', [1.4, 0.9]), roughness: 0.35 }), [0, -2.75, 1.7]);
      const rec = group(s, [-1.55, -2.62, 1.6], 0.45, 0.8); add(rec, slab(1.5, 0.34, 1, 0.08), mat('#2c3d44', { roughness: 0.4, metalness: 0.5 }), [0, 0.17, 0]); this.reels = [-0.36, 0.36].map((x) => { const w = group(rec, [x, 0.38, -0.08]); add(w, cyl(0.28, 0.28, 0.05), mat('#dfe7ea')); for (let i = 0; i < 3; i++) add(w, box(0.1, 0.06, 0.2), black(), [Math.cos(i * 2.09) * 0.15, 0.01, Math.sin(i * 2.09) * 0.15], [0, -i * 2.09, 0]); return w; }); const led = add(rec, ball(0.04), new THREE.MeshBasicMaterial({ color: '#ff2450' }), [0.6, 0.36, 0.38]); led.castShadow = false;
      this.person = makeBust(look); s.add(this.person);
      const key = new THREE.SpotLight('#ffe3b8', 120, 16, 0.62, 0.65, 1.7); key.position.set(0.7, 5, 3); key.target.position.set(0, -0.4, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4; s.add(key, key.target); const rim = new THREE.DirectionalLight('#7fd0ff', 2.6); rim.position.set(-4, 2, -3); const soft = new THREE.PointLight('#cfe6f0', 10, 9); soft.position.set(-2, 0.4, 4); s.add(rim, soft);
      this.use(s); this.eye.set(0, 0.1, 8.4); this.at.set(0, this.w < this.h ? -0.28 : -0.5, 0); this.span = this.w < this.h ? 25 : 34; this.mood = { talk: 0, stress: 0 }; this.goal = { talk: 0, stress: 0 }; this.fit();
    });
  }
  act(g) { Object.assign(this.goal, g); }

  /* ---------- input ---------- */
  bind() {
    const c = this.canvas, down = new Map(); let sx = 0, sy = 0, moved = 0, pinch = 0;
    c.addEventListener('pointerdown', (e) => { down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 1) { sx = e.clientX; sy = e.clientY; moved = 0; } c.setPointerCapture?.(e.pointerId); });
    c.addEventListener('pointermove', (e) => { this.gaze.x = (e.clientX / this.w) * 2 - 1; this.gaze.y = 1 - (e.clientY / this.h) * 2; const o = down.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(pinch / d); pinch = d; moved = 99; return; } moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); if (this.view === 'room' && moved > 6 && !this.held) this.turn(dx * 0.0042, dy * 0.0034); else if (this.held && this.held.e) this.held.spin = (this.held.spin || 0) + dx * 0.01; });
    const up = (e) => { if (!down.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved < 9 && !down.size) this.pick(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { if (this.view === 'room') { e.preventDefault(); this.zoom(1 + Math.sign(e.deltaY) * 0.08); } }, { passive: false });
  }
  turn(a, b) { const l = this.look; l.ty = THREE.MathUtils.clamp(l.ty + a * l.zoom, -1.1, 1.1); l.tp = THREE.MathUtils.clamp(l.tp + b * l.zoom, -0.7, 0.35); }
  zoom(k) { if (this.view !== 'room') return; this.look.zoom = THREE.MathUtils.clamp(this.look.zoom * k, 0.42, 1.12); this.span = this.wide * this.look.zoom; this.fit(); }
  pick(x, y) {
    if (this.held) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.cam);
    if (this.view === 'files' && this.packs) { const h = ray.intersectObjects(this.packs, true)[0]; let o = h?.object; while (o && o.userData.pick === undefined) o = o.parent; if (o) this.onPick(o.userData.pick); }
    if (this.view === 'room' && this.items) {
      let best = null, bd = 40; const p = V(0, 0, 0); for (const e of this.items) { p.copy(e.position).project(this.cam); if (p.z > 1) continue; const d = Math.hypot(((p.x + 1) / 2) * this.w - x, ((1 - p.y) / 2) * this.h - y); if (d < bd) { bd = d; best = e; } }
      if (best) return this.onFind(best.userData.evidence); const h = ray.intersectObject(this.root, true)[0]; let o = h?.object; while (o && !o.userData.say) o = o.parent; this.onSay(o ? o.userData.say : null);
    }
  }
  /** Where a piece of evidence is on screen, for tests and assistive use. */
  where(id) { const e = this.items?.find((x) => x.userData.evidence === id); if (!e) return null; const p = e.position.clone().project(this.cam); return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h, on: Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1 }; }

  frame() {
    const now = performance.now(), raw = now - this.clock; if (document.hidden) { this.clock = now; return; } const dt = Math.min(60, raw); this.clock = now; const t = now / 1000, still = calm();
    if (raw > 34 && raw < 400) { if (++this.slow > 45 && this.dpr > 0.8) { this.dpr = Math.max(0.8, this.dpr * 0.82); this.slow = 0; this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); } } else this.slow = Math.max(0, this.slow - 1);
    for (const w of [...this.tweens]) { w.t += dt; const k = Math.min(1, w.t / w.ms); w.fn(k); if (k >= 1) { this.tweens = this.tweens.filter((q) => q !== w); w.done?.(); } }
    const c = this.cam; if (this.view === 'room' && this.root) { const l = this.look, e = still ? 1 : 1 - Math.exp(-dt / 90); l.yaw += (l.ty - l.yaw) * e; l.pitch += (l.tp - l.pitch) * e; c.position.copy(this.eye); if (this.sway && !still) { c.position.x += Math.sin(t * 2.1) * 0.02; c.position.y += Math.sin(t * 5.3) * 0.008; } c.rotation.set(l.pitch, l.yaw, 0, 'YXZ'); if (this.root.userData.spin && !still) this.root.userData.spin.rotation.y = t * 0.4; }
    else { c.position.copy(this.eye); c.lookAt(this.at); }
    if (this.scene === this.desk && this.view === 'title' && !still) { const a = this.rain.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { let y = a.getY(i) - dt * (0.006 + (i % 7) * 0.0007); if (y < 1.9) y = 7.2; a.setY(i, y); a.setY(i + 1, y + 0.28); } a.needsUpdate = true; }
    if (this.view === 'interview' && this.person) { const k = 1 - Math.exp(-dt / 140); for (const q of ['talk', 'stress']) this.mood[q] += (this.goal[q] - this.mood[q]) * k; if (!still) { this.person.userData.live(t, { ...this.mood, gx: this.gaze.x * 0.5, gy: this.gaze.y * 0.5 }); for (const r of this.reels) r.rotation.y = -t * 1.4; if ((this.tick = (this.tick || 0) + 1) % 3 === 0) this.r.shadowMap.needsUpdate = true; } else this.person.userData.live(1, this.goal); }
    if (this.held) { const { e, flat } = this.held; e.rotation.set(flat ? 1.12 : 0.35, 0, 0); if (flat) { e.rotation.x = 1.25; e.rotation.z = (still ? 0 : Math.sin(t * 0.9) * 0.16) + (this.held.spin || 0) * 0.4; } else e.rotation.y = (still ? 0.5 : t * 0.6) + (this.held.spin || 0); }
    if (this.drawn !== this.scene) { this.drawn = this.scene; this.r.shadowMap.needsUpdate = true; }
    this.r.render(this.scene, c);
    if (this.held) { const p = c.position.clone(), q = c.quaternion.clone(); c.position.set(0, 0, 0); c.quaternion.identity(); c.updateMatrixWorld(); this.r.autoClear = false; this.r.clearDepth(); this.r.render(this.close, c); this.r.autoClear = true; c.position.copy(p); c.quaternion.copy(q); }
  }
}
