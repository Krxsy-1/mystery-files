// Owns the WebGL canvas: the desk, the crime scenes and the interview room, plus picking and camera moves.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { add, ball, black, box, brass, canvasTex, cyl, dispose, group, lerp, mat, phys, rng, slab, smooth, tex } from './kit.js';
import { TROPHIES, evidence, folder, paperTex, sheet } from './props.js';
import { buildOffice, loadOffice, makeGrade, surface } from './office.js';
import { LOGO } from '../brand/logo.js';
import { ROOMS, placeEvidence } from './rooms.js';
import { buildScene, loadScene, plainScene, restScenes, sceneReady, torch } from './scene.js';
import { makeBust, mugshot } from './bust.js';
import { has, url } from './assets.js';
import { nameOf } from '../look.js';
import { compose } from '../faces.js';
import { REAL, buildPerson, loadPerson, person, rest } from './person.js';


const envFor = (r) => { const p = new THREE.PMREMGenerator(r), t = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); return t; };
export const photo = async (suspect) => { const look = { ...suspect, id: nameOf(suspect) }; if (REAL[look.id] && has(`people/${look.id}_photo.webp`) && location.hash !== '#retake') return url(`people/${look.id}_photo.webp`); try { if (!look.id) { const u = await compose(look).catch((e) => console.warn('Using a drawn suspect', e.message)); if (u) return u; } if (REAL[look.id]) await loadPerson(look.id).catch(() => {}); return mugshot(look, envFor); } catch (e) { console.warn('Could not take a photo, using the drawing', e.message); return null; } };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHELF = { roadster: [3.0, -0.75, 0], teapot: [0.85, -2.7, 0], sunflower: [-3.5, -3.7, 0], train: [-1.5, -0.95, 0], lighthouse: [6.9, -0.7, 0], magpie: [5.6, -2.9, 1.33], star: [-4.7, 0.1, 0], cup: [6.9, 2.7, 0] };

export { loadOffice };
export default class World {
  constructor(canvas, veil, data) {
    this.data = data; this.grade = makeGrade();
    this.veil = veil; this.canvas = canvas; this.tweens = []; this.view = null; this.inset = 0; this.side = 0; this.top = 0; this.look = { yaw: 0, pitch: 0, ty: 0, tp: 0, zoom: 1 }; this.gaze = { x: 0, y: 0 }; this.mood = { talk: 0, stress: 0 }; this.goal = { talk: 0, stress: 0 };
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75); this.env = envFor(r); this.cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60); this.eye = V(0, 5, 9); this.at = V(0, 0.5, 0); this.span = 40;
    this.close = new THREE.Scene(); this.close.environment = this.env; this.close.environmentIntensity = 0.5;
    this.buildDesk(); this.scene = this.table; this.use(this.desk);
    this.onResize = () => this.resize(); addEventListener('resize', this.onResize); this.resize(); this.bind();
    this.clock = performance.now(); this.slow = 0; const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
  }
  destroy() { cancelAnimationFrame(this.raf); removeEventListener('resize', this.onResize); this.r.dispose(); }
  resize() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.fit(); if (this.view === 'files') this.layFolders(true); this.reframe(); }
  /** After a phone is turned round, each view goes back to its own framing. */
  reframe() {
    if (this.view === 'title') this.move(...this.home(), 0);
    if (this.view === 'room' && this.station) return this.step(this.station, 0);
    if (this.view === 'room' && this.wide) { this.wide = this.w < this.h ? 37 : 52; this.span = this.wide * this.look.zoom; this.fit(); }
    if (this.view === 'interview') { this.at.set(0, this.w < this.h ? -0.28 : -0.5, 0); this.span = this.w < this.h ? 25 : 34; this.fit(); }
  }
  setInset(px, side = 0, top = 0) { if (Math.abs(px - this.inset) + Math.abs(side - this.side) + Math.abs(top - this.top) < 2) return; this.inset = px; this.side = side; this.top = top; this.fit(); if (this.view === 'files') this.layFolders(true); }
  fit() { const c = this.cam, free = Math.max(0.3, 1 - (this.inset + this.top) / this.h), asp = (this.w - this.side) / (this.h * free), hs = THREE.MathUtils.degToRad(this.span); let v = asp < 1.25 ? 2 * Math.atan(Math.tan(hs / 2) / asp) : 2 * Math.atan(Math.tan(hs / 2) / 1.25); const full = 2 * Math.atan(Math.tan(v / 2) / free); c.fov = Math.min(100, THREE.MathUtils.radToDeg(full)); c.aspect = this.w / this.h; c.setViewOffset(this.w, this.h, this.side / 2, (this.inset - this.top) / 2, this.w, this.h); c.updateProjectionMatrix(); }
  tween(ms, fn, done) { if (calm()) { fn(1); done?.(); return; } this.tweens.push({ t: 0, ms, fn, done }); }
  move(eye, at, span, ms = 900) { const a = this.eye.clone(), b = this.at.clone(), s = this.span; this.tweens = this.tweens.filter((t) => t.tag !== 'cam'); const f = (k) => { const e = smooth(0, 1, k); this.eye.lerpVectors(a, eye, e); this.at.lerpVectors(b, at, e); this.span = lerp(s, span, e); this.fit(); }; if (!ms || calm()) f(1); else this.tweens.push({ t: 0, ms, fn: f, tag: 'cam' }); }
  swap(fn) { const n = (this.swapId = (this.swapId || 0) + 1); this.veil.style.opacity = 1; setTimeout(() => { if (n !== this.swapId) return; fn(); this.r.shadowMap.needsUpdate = true; requestAnimationFrame(() => requestAnimationFrame(() => { if (n === this.swapId) this.veil.style.opacity = 0; })); }, calm() ? 0 : 260); }
  use(scene) { if (this.scene !== scene) { this.scene.remove(this.cam); if (this.scene !== this.desk && this.scene !== this.table) { dispose(this.scene); this.scene.userData.free?.(); } this.scene = scene; const u = scene.userData; rest(u.who); restScenes(u.room); this.r.toneMapping = u.film && !u.rich && !u.room ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = u.exposure || 1.05; scene.add(this.cam); } this.r.shadowMap.needsUpdate = true; }

  /* ---------- desk ---------- */
  buildDesk() {
    const s = (this.desk = new THREE.Scene()), D = this.data, p = new THREE.PMREMGenerator(this.r); this.officeEnv = p.fromEquirectangular(D.env).texture; p.dispose();
    this.office = buildOffice(s, D, this.officeEnv); s.userData = { film: true, exposure: 1.45 };
    this.card = surface(D.maps, 'card', { color: '#b9cdbd', roughness: 1 }); this.leaf = surface(D.maps, 'paper', { color: '#d9d8d2' }); for (const m of [this.card, this.leaf]) m.userData.shared = true;
    this.props = group(s); this.shelf = group(s);
    const note = paperTex(420, 560, (g) => { g.fillStyle = '#23303a'; g.font = '34px Gloock'; g.fillText('Who is', 40, 74); g.fillText('the Magpie?', 40, 116); g.strokeStyle = '#8a1f33'; g.lineWidth = 4; g.beginPath(); g.ellipse(142, 104, 122, 31, -0.04, 0, 6.9); g.stroke(); g.font = '600 25px "Asap Condensed"'; for (const [i, l] of ['Takes one bright thing.', 'Always leaves a feather.', 'Knows the building.', 'Knows us?'].entries()) g.fillText(l, 40, 196 + i * 46); }, '#d8d8d2'); sheet(this.props, 1.7, 2.3, note, [-2.3, 0.055, 1.0], 0.22);
    this.cover = folder(this.props, this.label({ title: 'The Magpie', n: '' }), this.card, this.leaf); this.cover.position.set(0.95, 0.05, 1.3); this.cover.rotation.y = -0.09; this.cover.scale.setScalar(1.06);
    /* the open tabletop the six story files are dealt on to */
    const t = (this.table = new THREE.Scene()); t.environment = this.officeEnv; t.environmentIntensity = 1.3; t.background = new THREE.Color('#050607'); t.userData = { film: true, exposure: 1.45 };
    const wood = surface(D.maps, 'walnut'), pad = surface(D.maps, 'pad'); const plane = (w, d, u, m, y) => { const g = new THREE.PlaneGeometry(w, d), q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, (q.getX(i) * w) / u, (q.getY(i) * d) / u); const o = add(t, g, m, [0, y, 0.6], [-Math.PI / 2, 0, 0]); o.castShadow = false; }; plane(44, 44, 9, wood, 0); plane(9.8, 12.6, 4.2, pad, 0.02);
    const beam = new THREE.SpotLight('#ffc27c', 620, 40, 0.95, 0.9, 2); beam.position.set(-5.5, 8.5, -4.5); beam.target.position.set(0.3, 0, 0.8); beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); beam.shadow.bias = -0.0005; beam.shadow.normalBias = 0.02; beam.shadow.radius = 5; t.add(beam, beam.target); this.files = group(t);
  }
  label({ title, n, state, stars }) {
    return canvasTex(512, 676, (g, w) => {
      g.clearRect(0, 0, w, 676); g.save(); g.translate(0, 0); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(27, 31, w - 50, 272); g.fillStyle = '#e2e0d8'; g.fillRect(24, 26, w - 50, 272); const n0 = rng(title.length * 7 + 3); for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(60,50,30,${n0() * 0.05})`; g.fillRect(24 + n0() * (w - 50), 26 + n0() * 270, 2 + n0() * 6, 1); } g.restore(); g.fillStyle = '#141718'; g.textAlign = 'left'; g.font = '700 40px "Asap Condensed", sans-serif'; if (n) g.fillText(`Chapter ${n}`, 44, 84);
      let big = n ? 60 : 74; const lines = () => { g.font = `${big}px Gloock, serif`; let k = 1, q = ''; for (const w of title.split(' ')) { if (g.measureText(q + w).width > 420 && q) { k++; q = ''; } q += w + ' '; } return k; }; while (lines() > 2 && big > 40) big -= 2; g.font = `${big}px Gloock, serif`; let y = n ? 180 : 150, l = ''; for (const k of title.split(' ')) { if (g.measureText(l + k).width > 420 && l) { g.fillText(l.trim(), 44, y); y += big + 6; l = ''; } l += k + ' '; } g.fillText(l.trim(), 44, y);
      g.save(); g.translate(256, 540); g.rotate(-0.11); g.textAlign = 'center'; const st = (t, c) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 9; g.font = '66px Gloock, serif'; const m = g.measureText(t).width / 2 + 30; g.strokeRect(-m, -58, m * 2, 86); g.fillText(t, 0, 8); };
      if (state === 'solved') { st('Solved', '#8a1f33'); g.font = '700 40px "Asap Condensed"'; g.fillStyle = '#141718'; g.fillText(`${stars} of 3 badges`, 0, 84); } else if (state === 'locked') st('Sealed', '#1a1f20'); else if (state === 'open') st('Open', '#8a1f33'); g.restore(); if (!n) { g.save(); g.translate(44, 318); g.scale(0.38, 0.38); g.fillStyle = '#141718'; g.fill(new Path2D(LOGO.d), 'evenodd'); g.restore(); }
    });
  }
  setTrophies(list) { const k = list.join(); if (k === this.trophyKey) return; this.trophyKey = k; dispose(this.shelf); this.shelf.clear(); for (const id of list) { const [x, z, y] = SHELF[id], g = group(this.shelf, [x, y, z]); TROPHIES[id](g); } this.r.shadowMap.needsUpdate = true; }
  title() { const from = this.view; this.view = 'title'; const go = () => { this.use(this.desk); this.cover.userData.hinge.rotation.z = 0; this.move(...this.home(), 0); }; from === null ? (go(), this.eye.set(0.2, 2.6, 5.4), this.at.set(0.5, 0.2, 0.8), this.move(...this.home(), 2400), (this.veil.style.opacity = 0)) : this.swap(go); }
  home() { return this.w < this.h ? [V(-0.4, 6.1, 11.2), V(-1.35, 1.5, -2), 44] : [V(-0.6, 5.6, 11.4), V(-1.7, 2.7, -3), 50]; }
  folders(list, onPick) {
    this.view = 'files'; this.list = list; this.onPick = onPick;
    this.swap(() => { this.use(this.table); dispose(this.files); this.files.clear(); this.packs = list.map((c, i) => { const f = folder(this.files, this.label(c), this.card, this.leaf); f.userData.pick = i; if (c.state === 'locked') f.traverse((m) => { if (m.isMesh && m.material !== f.userData.face.material) { m.material = m.material.clone(); m.material.userData = {}; m.material.color.multiplyScalar(0.55); } }); return f; }); this.layFolders(false); });
  }
  layFolders() { const tall = this.w / (this.h - this.inset - this.top) < 1.05, cols = tall ? 2 : 3; this.packs?.forEach((f, i) => { const c = i % cols, r = Math.floor(i / cols), rows = 6 / cols; f.position.set((c - (cols - 1) / 2) * 2.85, 0.05, (r - (rows - 1) / 2) * 3.85 + 0.6); f.rotation.y = [0.03, -0.04, -0.02, 0.05, 0.025, -0.03][i]; }); this.move(tall ? V(0, 14, 1.6) : V(0, 12, 3), V(0, 0, tall ? 0.55 : 0.5), tall ? 25 : 40, 0); const need = tall ? 11.9 : 8.2, asp = this.w / (this.h - this.inset - this.top); if (tall) { this.span = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(3.05, (need / 2) * asp) / 14)); } else this.span = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(4.6 * Math.max(1, 1.25 / asp), (need / 2) * 1.25) / 12.2)); this.fit(); this.r.shadowMap.needsUpdate = true; }
  openFolder(i, done) { const f = this.packs[i], p = f.position; this.move(V(p.x, 5.2, p.z + 1.6), V(p.x, 0, p.z), 34, 650); this.tween(650, (k) => { f.userData.hinge.rotation.z = smooth(0.15, 1, k) * 2.6; this.r.shadowMap.needsUpdate = true; }, done); }

  /* ---------- crime scene ---------- */
  /** Starts fetching a crime scene early, so the door opens at once. */
  warm(id) { loadScene(id).catch(() => {}); }
  room(id, items, on) {
    this.view = 'room'; Object.assign(this, { onFind: on.onFind, onSay: on.onSay, onStep: on.onStep, onOpen: on.onOpen, onReady: on.onReady, opened: new Set(on.opened || []) }); this.station = null; this.beam = false;
    if (sceneReady(id)) return this.enter(id, items);
    const ask = (this.asked = {}); this.veil.style.opacity = 1; on.onWait?.(true);
    loadScene(id).catch((e) => console.warn('Using a plain room', e.message)).then(() => { if (ask !== this.asked) return; on.onWait?.(false); if (this.view === 'room') this.enter(id, items); });
  }
  enter(id, items) {
    this.swap(() => {
      const R = ROOMS[id], s = new THREE.Scene(); s.userData.room = id; this.root = group(s); (sceneReady(id) ? buildScene : plainScene)(this.root, id, this.r, s); R.live?.(this.root); this.items = placeEvidence(this.root, id, items);
      this.tweens = this.tweens.filter((t) => t.tag !== 'cam'); this.use(s); Object.assign(this.look, { yaw: 0, pitch: -0.13, ty: 0, tp: -0.13, zoom: 1 }); this.eye.set(0, 2.45, 4.2); this.span = this.wide = this.w < this.h ? 37 : 52; this.fit();
      this.deep = R.stations && this.root.userData.movers ? R : null; this.glints = []; if (this.deep) this.fitOut(); this.onReady?.();
    });
  }
  /* ---------- stepping up close, for cases with parts that open ---------- */
  fitOut() {
    for (const [k, m] of Object.entries(this.deep.movers)) this.pose(k, this.opened.has(k) ? 1 : 0);
    const star = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,246,220,.75)'); r.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(31, 4, 2, 56); g.fillRect(4, 31, 56, 2); });
    for (const e of this.items) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, transparent: true, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.position.copy(e.position); s.position.y += 0.04; s.userData.ghost = true; s.userData.for = e; this.root.add(s); this.glints.push(s); }
  }
  pose(k, t, from = 'shut') {
    const m = this.deep.movers[k], g = this.root.userData.movers[k]; if (!g) return; g.userData.t = t; for (const e of this.items || []) if (e.userData.behind === k) { const hid = t < 0.02; e.visible = !hid; if (e.userData.shade) e.userData.shade.visible = !hid && k !== 'cold'; if (k === 'drawer') { e.userData.rest ??= e.position.clone(); e.position.copy(e.userData.rest).addScaledVector(V(...m.slide), t - 1); } }
    if (m.slide) { g.position.copy(g.userData.home).addScaledVector(V(...m.slide), t); g.position.y += Math.sin(t * Math.PI) * 0.22; if (k === 'wrap') g.rotation.set(t * 0.9, 0, t * 0.7); return; }
    const a = lerp(m[from], m.open, t); if (m.axis === 'y') g.rotation.set(0, a, 0); else g.quaternion.setFromEuler(new THREE.Euler(0, m.yaw || 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -(m.yaw || 0), 0)));
  }
  open(k, ms = 750, from) { const m = this.deep?.movers[k]; if (!m || this.opened.has(k)) return false; if (m.after && !this.opened.has(m.after)) return this.open(m.after); this.opened.add(k); this.tween(ms, (t) => this.pose(k, smooth(0, 1, t), from)); this.onOpen?.(k, m); return true; }
  /** Walks up to one part of the room, or back to the middle of it. */
  step(id, ms = 800) {
    if (!this.deep) return; const s = id && this.deep.stations[id], eye = s ? V(...s.eye) : V(0, 2.45, 4.2), at = s ? V(...s.look) : null, d = at?.clone().sub(eye), a = this.eye.clone(), wide = s ? (this.w < this.h ? s.span * 0.72 : s.span * 1.05) : this.w < this.h ? 37 : 52, w0 = this.span;
    this.station = id || null; this.base = s ? { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) } : null; Object.assign(this.look, { ty: this.base?.yaw ?? 0, tp: this.base?.pitch ?? -0.13, zoom: 1 }); this.wide = wide;
    this.tweens = this.tweens.filter((t) => t.tag !== 'cam'); const f = (k) => { const e = smooth(0, 1, k); this.eye.lerpVectors(a, eye, e); this.span = lerp(w0, wide, e); this.fit(); }; if (!ms || calm()) { f(1); if (!ms) { this.look.yaw = this.look.ty; this.look.pitch = this.look.tp; } } else this.tweens.push({ t: 0, ms, fn: f, tag: 'cam' }); this.onStep?.(this.station);
  }
  /** The first seconds of a case: the fridge opens by itself in the dark. */
  opening() { if (!this.deep) return; this.step('fridge', 0); this.pose('fridge', 0, 'closed'); torch.uDim.value = 0.05; this.tween(5200, (k) => { torch.uDim.value = 0.05 + 0.95 * smooth(0.18, 0.75, k); this.pose('fridge', smooth(0.15, 0.7, k), 'closed'); }); if (!calm()) { const e = V(...this.deep.stations.fridge.eye), a = e.clone().add(V(0.35, -0.1, 1.5)); this.tween(5200, (k) => { if (this.station === 'fridge') this.eye.lerpVectors(a, e, smooth(0, 1, k)); }); } this.opened.add('fridge'); }
  setBeam(on) { this.beam = on; const t = torch.uDim, a = t.value, b = on ? 0.2 : 1; this.tween(300, (k) => { t.value = lerp(a, b, k); torch.uTorch.value.w = on ? 1.35 * k : 0; }); }
  /** True when a clue is in view here and nothing covers it. */
  bare(e) { return e.userData.at === this.station && (!e.userData.behind || this.opened.has(e.userData.behind)); }
  /** The part that opens at a point on the screen (0 to 1), for tests. */
  hitPart(x, y) { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), this.cam); let o = ray.intersectObject(this.root, true).find((q) => !q.object.userData.ghost)?.object; while (o && !o.userData.part) o = o.parent; return o?.userData.part; }
  pickDeep(x, y, ray) {
    const hits = ray.intersectObject(this.root, true).filter((q) => !q.object.userData.ghost), h = hits[0];
    if (!this.station) { const p = h?.point, s = p && Object.entries(this.deep.stations).find(([, b]) => ['x', 'y', 'z'].every((k, i) => p[k] >= b.lo[i] && p[k] <= b.hi[i])); return s ? this.step(s[0]) : this.onSay(null); }
    let best = null, bd = 64; for (const e of this.items) { if (!this.bare(e)) continue; const p = e.position.clone().project(this.cam), d = Math.hypot(((p.x + 1) / 2) * this.w - x, ((1 - p.y) / 2) * this.h - y); if (p.z < 1 && d < bd) { bd = d; best = e; } }
    let o = h?.object; while (o && !o.userData.part) o = o.parent; const part = o && !this.opened.has(o.userData.part) && this.deep.movers[o.userData.part].at === this.station && o.userData.part;
    if (best && !(part && bd > 22)) return this.onFind(best.userData.evidence); // a finger on a drawer means the drawer, even beside a clue
    if (part) return void this.open(part);
    this.onSay(h ? this.root.userData.say?.(h.point) || null : null);
  }
  dropEvidence(id) { const e = this.items?.find((x) => x.userData.evidence === id); if (!e) return; this.items = this.items.filter((x) => x !== e); e.parent.remove(e); e.userData.shade?.removeFromParent(); this.glints?.filter((g) => g.userData.for === e).forEach((g) => g.removeFromParent()); this.r.shadowMap.needsUpdate = true; }
  inspect(id) { dispose(this.close); this.close.clear(); this.held = null; if (!id) return; const g = group(this.close, [0, 0, -3.1]), e = evidence(id); g.add(e); const b = new THREE.Box3().setFromObject(e), d = b.getSize(V(0, 0, 0)); const free = 1 - (this.inset + this.top) / this.h, hv = 2 * 3.1 * Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2)), room = Math.min(hv * free, (hv * (this.w - this.side)) / this.h); e.scale.setScalar((room * 0.52) / Math.max(d.x, d.y, d.z)); e.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = false; m.renderOrder = 10; } }); const l = new THREE.PointLight('#ffffff', 7, 6); l.position.set(0.8, 1.2, 1.6); const disc = add(g, new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#93a198', transparent: true, opacity: 0.95, depthWrite: false }), [0, 0, -0.9]); disc.castShadow = false; g.add(l); this.held = { e, flat: d.y < 0.08 }; this.tween(350, (k) => g.scale.setScalar(0.4 + 0.6 * smooth(0, 1, k))); }
  hint(id) { const e = this.items?.find((x) => x.userData.evidence === id); if (!e) return; const p = e.position; this.look.ty = THREE.MathUtils.clamp(-Math.atan2(p.x - this.eye.x, this.eye.z - p.z), -1, 1); this.look.tp = THREE.MathUtils.clamp(Math.atan2(p.y - this.eye.y, this.eye.distanceTo(p)), -0.6, 0.25); const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), new THREE.MeshBasicMaterial({ color: '#ffe2ad', transparent: true, depthTest: false, side: THREE.DoubleSide })); r.position.copy(p); r.renderOrder = 20; this.scene.add(r); const t0 = performance.now(); r.onBeforeRender = () => { const k = (performance.now() - t0) / 5000; r.quaternion.copy(this.cam.quaternion); r.scale.setScalar(1 + 0.18 * Math.sin(k * 20)); r.material.opacity = k < 0.8 ? 1 : (1 - k) * 5; }; setTimeout(() => r.parent?.remove(r), 5000); }

  /* ---------- interview ---------- */
  interview(look) {
    this.view = 'interview';
    if (REAL[look.id] && !person(look.id)) { loadPerson(look.id).catch((e) => console.warn('Using the drawn character', e.message)).then(() => { if (this.view === 'interview') this.sit(look); }); return; }
    this.sit(look);
  }
  /** Fetches the realistic people in a chapter early, so nobody waits at the interview. */
  prepare(ids) { for (const id of ids) if (REAL[id]) loadPerson(id).catch(() => {}); }
  sit(look) {
    this.swap(() => {
      const s = new THREE.Scene(); s.background = new THREE.Color('#0a1d23'); s.environment = this.env; s.environmentIntensity = 0.22;
      const wall = mat('#28525a', { roughness: 0.95, bumpMap: tex.grain([6, 6]), bumpScale: 0.6 }); add(s, new THREE.PlaneGeometry(24, 14), wall, [0, 0, -4]); add(s, box(24, 0.2, 0.1), mat('#17343b'), [0, -1.2, -3.95]);
      const m = add(s, box(5.4, 2.2, 0.06), phys('#0a1418', { roughness: 0.04, clearcoat: 1, envMapIntensity: 1.4 }), [2.6, 1.1, -3.93]); m.castShadow = false; for (const y of [-0.05, 2.25]) add(s, box(5.6, 0.12, 0.14), black(), [2.6, y, -3.9]);
      add(s, slab(9, 0.24, 3.4, 0.12), mat('#fff', { map: tex.wood('#4a2f24', '#22130e', [1.4, 0.9]), roughness: 0.35 }), [0, -2.75, 1.7]);
      const rec = group(s, [-1.55, -2.62, 1.6], 0.45, 0.8); add(rec, slab(1.5, 0.34, 1, 0.08), mat('#2c3d44', { roughness: 0.4, metalness: 0.5 }), [0, 0.17, 0]); this.reels = [-0.36, 0.36].map((x) => { const w = group(rec, [x, 0.38, -0.08]); add(w, cyl(0.28, 0.28, 0.05), mat('#dfe7ea')); for (let i = 0; i < 3; i++) add(w, box(0.1, 0.06, 0.2), black(), [Math.cos(i * 2.09) * 0.15, 0.01, Math.sin(i * 2.09) * 0.15], [0, -i * 2.09, 0]); return w; }); const led = add(rec, ball(0.04), new THREE.MeshBasicMaterial({ color: '#ff2450' }), [0.6, 0.36, 0.38]); led.castShadow = false;
      const real = !!person(look.id); if (real) { s.userData = { film: true, rich: true, who: look.id, exposure: 0.92 }; s.background.set('#0c0f10'); wall.color.set('#2b3231'); s.environmentIntensity = 0.2; } this.person = person(look.id) ? buildPerson(look.id, look) : makeBust(look); s.add(this.person);
      const key = new THREE.SpotLight('#ffe3b8', 120, 16, 0.62, 0.65, 1.7); key.position.set(real ? 2.6 : 0.7, real ? 4.2 : 5, real ? 4.6 : 3); key.target.position.set(0, -0.4, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4; s.add(key, key.target); const rim = real ? new THREE.DirectionalLight('#a9bcc8', 1.7) : new THREE.DirectionalLight('#7fd0ff', 2.6); rim.position.set(-4, 2, -3); const soft = new THREE.PointLight('#cfe6f0', real ? 8 : 10, 9); soft.position.set(-2, 0.4, 4); s.add(rim, soft);
      this.use(s); this.eye.set(0, 0.1, 8.4); this.at.set(0, this.w < this.h ? -0.28 : -0.5, 0); this.span = this.w < this.h ? 25 : 34; this.mood = { talk: 0, stress: 0 }; this.goal = { talk: 0, stress: 0 }; this.fit();
    });
  }
  act(g) { Object.assign(this.goal, g); }
  /** The camera leans in on a face. 0 is normal, 1 is close. */
  lean(k, ms = 2600) { if (this.view !== 'interview') return; const tall = this.w < this.h, s0 = this.span, s1 = (tall ? 25 : 34) * (1 - 0.34 * k), y0 = this.at.y, y1 = lerp(tall ? -0.28 : -0.5, -0.05, k); this.tweens = this.tweens.filter((t) => t.tag !== 'cam'); const f = (t) => { const e = smooth(0, 1, t); this.span = lerp(s0, s1, e); this.at.y = lerp(y0, y1, e); this.fit(); }; if (calm()) f(1); else this.tweens.push({ t: 0, ms, fn: f, tag: 'cam' }); }

  /* ---------- input ---------- */
  bind() {
    const c = this.canvas, down = new Map(); let sx = 0, sy = 0, moved = 0, pinch = 0;
    c.addEventListener('pointerdown', (e) => { down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 1) { sx = e.clientX; sy = e.clientY; moved = 0; } c.setPointerCapture?.(e.pointerId); });
    c.addEventListener('pointermove', (e) => { this.gaze.x = (e.clientX / this.w) * 2 - 1; this.gaze.y = 1 - (e.clientY / this.h) * 2; const o = down.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(pinch / d); pinch = d; moved = 99; return; } moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); if (this.view === 'room' && moved > 6 && !this.held) this.turn(dx * 0.0042, dy * 0.0034); else if (this.held && this.held.e) this.held.spin = (this.held.spin || 0) + dx * 0.01; });
    const up = (e) => { if (!down.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved < 9 && !down.size) this.pick(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { if (this.view === 'room') { e.preventDefault(); this.zoom(1 + Math.sign(e.deltaY) * 0.08); } }, { passive: false });
  }
  finish(t, still) { const u = this.grade.m.uniforms; u.time.value = still ? 0 : t % 60; u.size.value.set(this.w * this.dpr, this.h * this.dpr); this.r.autoClear = false; this.r.render(this.grade.scene, this.grade.cam); this.r.autoClear = true; }
  toggleLamp() { this.office.setLamp(!this.office.lamp); this.r.shadowMap.needsUpdate = true; return this.office.lamp; }
  turn(a, b) { const l = this.look; if (this.station) { const s = this.beam ? 0.25 : 0.7; l.ty = THREE.MathUtils.clamp(l.ty + a * s, this.base.yaw - 0.42, this.base.yaw + 0.42); l.tp = THREE.MathUtils.clamp(l.tp + b * s, this.base.pitch - 0.35, this.base.pitch + 0.35); return; } l.ty = THREE.MathUtils.clamp(l.ty + a * l.zoom, -1.1, 1.1); l.tp = THREE.MathUtils.clamp(l.tp + b * l.zoom, -0.7, 0.35); }
  zoom(k) { if (this.view !== 'room') return; this.look.zoom = THREE.MathUtils.clamp(this.look.zoom * k, 0.42, 1.12); this.span = this.wide * this.look.zoom; this.fit(); }
  pick(x, y) {
    if (this.held) return; const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.cam);
    if (this.view === 'title') { const hit = [['lamp', new THREE.Box3(V(-6.8, 0, -3.7), V(-3.8, 3.5, -1))], ['phone', new THREE.Box3(V(-7.4, 0, 0.2), V(-4.8, 1.7, 2.5))], ['folder', new THREE.Box3(V(-0.5, 0, -0.5), V(2.4, 0.35, 3.1))]].map(([k, b]) => [k, ray.ray.intersectBox(b, V(0, 0, 0))]).filter((q) => q[1]).sort((p, q) => p[1].distanceTo(this.eye) - q[1].distanceTo(this.eye))[0]; if (hit) this.onDesk?.(hit[0]); return; }
    if (this.view === 'files' && this.packs) { const h = ray.intersectObjects(this.packs, true)[0]; let o = h?.object; while (o && o.userData.pick === undefined) o = o.parent; if (o) this.onPick(o.userData.pick); }
    if (this.view === 'room' && this.items && this.deep) return this.pickDeep(x, y, ray);
    if (this.view === 'room' && this.items) {
      let best = null, bd = 40; const p = V(0, 0, 0); for (const e of this.items) { p.copy(e.position).project(this.cam); if (p.z > 1) continue; const d = Math.hypot(((p.x + 1) / 2) * this.w - x, ((1 - p.y) / 2) * this.h - y); if (d < bd) { bd = d; best = e; } }
      if (best) return this.onFind(best.userData.evidence); const h = ray.intersectObject(this.root, true).find((q) => !q.object.userData.ghost); this.onSay(h ? this.root.userData.say?.(h.point) || null : null);
    }
  }
  /** Moves the torch with the finger, and lets uncovered clues catch the light now and then. */
  shine(t, still) {
    const u = torch.uTorch.value, px = this.dpr, tx = ((this.gaze.x + 1) / 2) * this.w * px, ty = ((this.gaze.y + 1) / 2) * this.h * px; u.x += (tx - u.x) * (still ? 1 : 0.35); u.y += (ty - u.y) * (still ? 1 : 0.35); u.z = Math.min(this.w, this.h) * px * 0.34;
    const l = this.root.userData.lamp; if (l) { l.position.copy(this.eye).y += this.beam ? 0.1 : 1.2; l.intensity = this.station ? (this.beam ? 5 : 3.2) : 9 * torch.uDim.value; }
    for (const [i, g] of this.glints.entries()) { const e = g.userData.for, on = this.bare(e); if (!on || !e.parent) { g.material.opacity = 0; continue; } const p = e.position.clone().project(this.cam), near = this.beam && Math.hypot(((p.x + 1) / 2) * this.w * px - u.x, ((p.y + 1) / 2) * this.h * px - u.y) < u.z * 0.55; const beat = still ? 0.5 : Math.max(0, Math.sin(t * 1.7 + i * 1.9)) ** 8; g.material.opacity = near ? 0.9 : beat * 0.75; g.scale.setScalar(this.eye.distanceTo(e.position) * (near ? 0.11 : 0.05 + 0.05 * beat)); g.material.rotation = still ? 0 : t * 0.3; }
  }
  /** Where a piece of evidence is on screen, for tests and assistive use. */
  where(id) { const e = this.items?.find((x) => x.userData.evidence === id); if (!e) return null; const p = e.position.clone().project(this.cam); return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h, on: Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1 }; }

  frame() {
    const now = performance.now(), raw = now - this.clock; if (document.hidden) { this.clock = now; return; } const dt = Math.min(60, raw); this.clock = now; const t = now / 1000, still = calm();
    if (raw > 34 && raw < 400) { if (++this.slow > 45 && this.dpr > 0.8) { this.dpr = Math.max(0.8, this.dpr * 0.82); this.slow = 0; this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); } } else this.slow = Math.max(0, this.slow - 1);
    for (const w of [...this.tweens]) { w.t += dt; const k = Math.min(1, w.t / w.ms); w.fn(k); if (k >= 1) { this.tweens = this.tweens.filter((q) => q !== w); w.done?.(); } }
    const c = this.cam; if (this.view === 'room' && this.root) { const l = this.look, e = still ? 1 : 1 - Math.exp(-dt / 90); l.yaw += (l.ty - l.yaw) * e; l.pitch += (l.tp - l.pitch) * e; c.position.copy(this.eye); c.rotation.set(l.pitch, l.yaw, 0, 'YXZ'); if (!still) this.root.userData.tick?.(t); if (this.deep) this.shine(t, still); }
    else { c.position.copy(this.eye); c.lookAt(this.at); }
    if (this.scene === this.desk && this.office.live(t, dt, still)) this.onThunder?.();
    if (this.view === 'interview' && this.person) { const k = 1 - Math.exp(-dt / 140); for (const q of ['talk', 'stress']) this.mood[q] += (this.goal[q] - this.mood[q]) * k; if (!still) { this.person.userData.live(t, { ...this.mood, gx: this.gaze.x * 0.5, gy: this.gaze.y * 0.5 }); for (const r of this.reels) r.rotation.y = -t * 1.4; if ((this.tick = (this.tick || 0) + 1) % 3 === 0) this.r.shadowMap.needsUpdate = true; } else this.person.userData.live(1, this.goal); }
    if (this.held) { const { e, flat } = this.held; e.rotation.set(flat ? 1.12 : 0.35, 0, 0); if (flat) { e.rotation.x = 1.25; e.rotation.z = (still ? 0 : Math.sin(t * 0.9) * 0.16) + (this.held.spin || 0) * 0.4; } else e.rotation.y = (still ? 0.5 : t * 0.6) + (this.held.spin || 0); }
    if (this.drawn !== this.scene) { this.drawn = this.scene; this.r.shadowMap.needsUpdate = true; }
    this.r.render(this.scene, c); if (this.scene.userData.film) this.finish(t, still);
    if (this.held) { const p = c.position.clone(), q = c.quaternion.clone(); c.position.set(0, 0, 0); c.quaternion.identity(); c.updateMatrixWorld(); this.r.autoClear = false; this.r.clearDepth(); this.r.render(this.close, c); this.r.autoClear = true; c.position.copy(p); c.quaternion.copy(q); }
  }
}
