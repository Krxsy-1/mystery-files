// Builds a suspect as a 3D bust from the same traits the puzzle uses.
import * as THREE from 'three';
import { add, ball, caps, cyl, group, lathe, lerp, mat, phys, ring, smooth, tex, tube } from './kit.js';

const SKIN = ['#f1c7ac', '#dba27c', '#b97a50', '#935b38', '#6f422a', '#4d2d1e'];
const HAIR = { black: '#17131a', ginger: '#b5480f', blonde: '#dcb550', grey: '#a9afb6' };
const COAT = { red: '#b3202d', blue: '#1f4fb0', green: '#17693b', yellow: '#e0aa14' };
const PURPLE = '#6b3fa6';
const gauss = (x, y, cx, cy, r) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));

/** Point on the head for a unit direction. off pushes it outwards (hair, beard). */
function headPoint(p, look, out) {
  const { x, y, z } = p;
  const jaw = [0.3, 0.2, 0.36][look.jaw || 0];
  const w = 0.84 * (y < 0 ? 1 - jaw * (-y) ** 1.7 : 1 - 0.06 * y * y);
  let nx = x * w, ny = y * (y < 0 ? 1.2 : 1.12), nz = z * (z > 0 ? 0.9 : 0.98);
  if (z > 0) {
    const ax = Math.abs(x);
    nz += 0.13 * smooth(0.55, 0.95, -y) * z;               // chin
    nz -= 0.1 * gauss(ax, y, 0.36, 0.1, 0.24) * z;         // eye sockets
    nz += 0.05 * gauss(ax, y, 0.45, -0.22, 0.25) * z;      // cheeks
    nz += 0.05 * gauss(ax, y, 0.25, 0.32, 0.22) * z;       // brow ridge
    nz += 0.05 * gauss(x, y, 0, -0.45, 0.24) * z;          // mouth
  }
  return out.set(nx, ny, nz);
}
function shell(look, offset, seg = 56) {
  const g = new THREE.SphereGeometry(1, seg, 44), a = g.attributes.position, p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).normalize(); headPoint(p, look, q); q.addScaledVector(p, offset(p)); a.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals(); return g;
}
const hairline = (z, long) => (z > 0.35 ? lerp(0.2, 0.56, smooth(0.35, 0.95, z)) : z > 0 ? lerp(-0.02, 0.2, z / 0.35) : lerp(-0.02, long ? -0.9 : -0.55, smooth(0, 0.7, -z)));

/* coat surface, so lapels and ties can lie on it */
const PROFILE = [[0.5, -1.12], [0.62, -1.24], [0.95, -1.4], [1.42, -1.58], [1.74, -1.86], [1.9, -2.3], [1.96, -2.9], [1.98, -3.6]];
const DEPTH = 0.62;
function radius(y) { for (let i = 1; i < PROFILE.length; i++) if (y >= PROFILE[i][1]) { const [a, b] = [PROFILE[i - 1], PROFILE[i]]; return lerp(a[0], b[0], (a[1] - y) / (a[1] - b[1])); } return 1.98; }
const surf = (x, y) => DEPTH * Math.sqrt(Math.max(0.01, radius(y) ** 2 - x * x)) + 0.1;
function panel(y0, y1, left, right, off, rows = 16, cols = 8) {
  const g = new THREE.PlaneGeometry(1, 1, cols, rows), a = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < a.count; i++) {
    const v = 1 - uv.getY(i), y = lerp(y0, y1, v), x = lerp(left(v), right(v), uv.getX(i));
    const edge = Math.min(1, Math.min(uv.getX(i), 1 - uv.getX(i)) * 5);
    a.setXYZ(i, x, y, surf(x, y) + off * (0.35 + 0.65 * edge));
  }
  g.computeVertexNormals(); return g;
}

export function makeBust(look) {
  const root = new THREE.Group(), head = group(root, [0, 0.1, 0]);
  const skin = phys(SKIN[look.skin], { roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9b80') });
  const hairC = HAIR[look.hair];
  const hair = mat(hairC, { roughness: 0.55, bumpMap: tex.strands(), bumpScale: 2.2 });
  const hairV = mat(hairC, { roughness: 0.55, bumpMap: tex.strandsV(), bumpScale: 2.2 });
  const f = look.g === 'f', hat = look.hat !== 'none';

  const tuck = (p) => (hat ? -0.17 * smooth(look.hat === 'fedora' ? 0.42 : 0.3, look.hat === 'fedora' ? 0.62 : 0.48, p.y) : 0); // the skull slims down under a hat
  add(head, shell(look, tuck), skin);
  for (const s of [-1, 1]) { const e = add(head, ball(0.17, 18), skin, [s * 0.83, -0.02, -0.04], [0, s * 0.35, s * -0.12], [0.42, 1.15, 0.8]); add(e, ring(0.1, 0.03), skin, [s * 0.1, 0, 0.03], [0, Math.PI / 2, 0]); }
  add(head, caps(f ? 0.075 : 0.09, 0.26), skin, [0, -0.02, 0.88], [-0.32, 0, 0]);
  add(head, ball(f ? 0.115 : 0.14, 20), skin, [0, -0.2, 0.98], [0, 0, 0], [1.15, 0.85, 0.9]);
  for (const s of [-1, 1]) add(head, ball(0.075, 14), skin, [s * 0.11, -0.22, 0.92]);
  add(root, cyl(0.4, 0.47, 0.95), skin, [0, -1.08, -0.06]);

  /* eyes */
  const eyes = [], lids = [], brows = [];
  const white = phys('#f7f5f1', { roughness: 0.12, clearcoat: 1 });
  const iris = phys(look.skin > 2 ? '#3a2214' : ['#3f6d8c', '#4d6b3c', '#5a3b20'][look.mouth % 3], { roughness: 0.15, clearcoat: 1 });
  for (const s of [-1, 1]) {
    const eye = group(head, [s * 0.315, 0.1, 0.7]);
    add(eye, ball(0.145, 24), white); const ir = add(eye, ball(0.08, 20), iris, [0, 0, 0.112], [0, 0, 0], [1, 1, 0.55]);
    add(ir, ball(0.042, 14), mat('#050505', { roughness: 0.1 }), [0, 0, 0.05]); add(ir, ball(0.013, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), [0.03, 0.035, 0.085]);
    eyes.push(eye);
    const lid = add(head, new THREE.SphereGeometry(0.16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, [s * 0.315, 0.1, 0.69]); lid.rotation.x = -0.42; lids.push(lid);
    const low = add(head, new THREE.SphereGeometry(0.155, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, [s * 0.315, 0.1, 0.69]); low.rotation.x = Math.PI + 0.5;
    if (f) add(lid, new THREE.TorusGeometry(0.162, 0.012, 6, 24, Math.PI), mat('#120d10'), [0, 0, 0], [Math.PI / 2, 0, 0]);
    const tilt = [0.04, -0.16, 0.2][look.brow || 0];
    const b = add(head, tube([[-0.17, -0.01, 0.0], [-0.02, 0.05, 0.035], [0.17, -0.01, -0.07]].map(([x, y, z]) => [s * x, y, z]), f ? 0.026 : 0.042, 12), mat(look.hair === 'blonde' ? '#a8812f' : hairC, { roughness: 0.9 }), [s * 0.32, 0.36, 0.86], [0, 0, s * -tilt]); brows.push(b);
  }

  /* mouth */
  const bend = [0.05, 0, -0.05, 0.03][look.mouth || 0];
  const lip = phys(new THREE.Color(SKIN[look.skin]).lerp(new THREE.Color(f ? '#a3122b' : '#7a2a28'), f ? 0.62 : 0.38), { roughness: 0.4 });
  const mouth = group(head, [0, -0.52, 0.86]);
  const upper = add(mouth, tube([[-0.23, bend, -0.09], [-0.09, 0.012, 0], [0, 0, 0.012], [0.09, 0.012, 0], [0.23, bend, -0.09]], f ? 0.036 : 0.03, 24), lip);
  const lower = add(mouth, tube([[-0.21, bend, -0.09], [-0.08, -0.045, 0], [0.08, -0.045, 0], [0.21, bend, -0.09]], f ? 0.042 : 0.034, 24), lip);
  const gap = add(mouth, ball(0.15, 18), mat('#2a0b0e', { roughness: 0.9 }), [0, -0.02, -0.055], [0, 0, 0], [1, 0.05, 0.35]);

  /* hair */
  const lift = hat ? 0.035 : f ? 0.12 : 0.1;
  add(head, shell(look, (p) => {
    const part = look.long ? 0.1 * smooth(0.25, 0.0, Math.abs(p.x + 0.25)) * smooth(0.3, 0.8, p.z) : 0;
    return lerp(-0.1, lift + 0.03 * Math.sin(p.x * 9 + p.z * 5) * (hat ? 0 : 1), smooth(-0.05, 0.1, p.y - hairline(p.z, look.long) - part)) + tuck(p);
  }), hair);
  if (look.long) {
    const g = new THREE.SphereGeometry(1, 40, 30), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      const w = y > 0 ? 0.92 : 0.98 + 0.12 * -y;
      a.setXYZ(i, x * w * (1 + 0.025 * Math.sin(x * 22)), y > 0 ? y * 0.75 : y * 1.95, z * 0.5 - 0.42 + (y < 0 ? 0.13 * -y : 0));
    }
    g.computeVertexNormals(); add(head, g, hair);
    for (const s of [-1, 1]) add(head, tube([[s * 0.62, 0.72, 0.42], [s * 0.86, 0.3, 0.3], [s * 0.93, -0.3, 0.16], [s * 0.9, -0.95, 0.22], [s * 0.74, -1.62, 0.46]], 0.19, 26), hairV);
  }
  if (look.face === 'beard') add(head, shell(look, (p) => {
    const inMouth = gauss(p.x, p.y, 0, -0.42, 0.17), front = smooth(-0.15, 0.2, p.z);
    const top = lerp(-0.26, 0.06, smooth(0.42, 0.85, Math.abs(p.x)));
    return lerp(-0.12, 0.1 + 0.1 * smooth(0.6, 1, -p.y), smooth(0.02, 0.16, top - p.y) * front * (1 - Math.min(1, inMouth * 1.5)));
  }), hair);
  if (look.face !== 'none') for (const s of [-1, 1]) add(head, tube([[0, 0, 0.03], [s * 0.13, -0.01, 0.02], [s * 0.26, -0.07, -0.06], [s * 0.36, look.face === 'moustache' ? 0.0 : -0.15, -0.15]], look.face === 'moustache' ? 0.068 : 0.055, 16), hair, [0, -0.365, 0.95]);

  /* eyewear */
  if (look.eyes !== 'none') {
    const dark = look.eyes === 'sunglasses', rim = dark ? phys('#0b0d10', { roughness: 0.2, clearcoat: 1 }) : phys('#1b1512', { roughness: 0.3, clearcoat: 0.8 });
    const g = group(head, [0, 0.08, 0.95]);
    for (const s of [-1, 1]) {
      add(g, ring(0.235, dark ? 0.035 : 0.026), rim, [s * 0.32, 0, 0], [0, s * 0.16, 0], [1.08, 0.92, 1]);
      add(g, cyl(0.225, 0.225, 0.02, 32), dark ? phys('#06080b', { roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 }) : phys('#ffffff', { transparent: true, opacity: 0.13, roughness: 0.03, clearcoat: 1 }), [s * 0.32, 0, 0], [Math.PI / 2, 0, s * -0.16], [1.08, 1, 0.92]);
      add(g, tube([[s * 0.56, 0.03, -0.05], [s * 0.82, 0.05, -0.35], [s * 0.88, 0.02, -0.98]], 0.022, 12), rim);
    }
    add(g, tube([[-0.1, 0.05, 0.02], [0, 0.09, 0.05], [0.1, 0.05, 0.02]], 0.024, 8), rim);
  }

  /* hats */
  if (look.hat === 'fedora') {
    const felt = mat('#33374a', { roughness: 0.95, bumpMap: tex.grain([5, 5]), bumpScale: 0.6 }), g = group(head, [0, 0.52, -0.05]); g.rotation.x = -0.07;
    const c = lathe([[0, 0.92], [0.35, 0.95], [0.62, 0.88], [0.76, 0.7], [0.86, 0.3], [0.93, 0]]), a = c.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (y > 0.5) a.setY(i, y - 0.24 * Math.exp(-(x * x) / 0.045) * smooth(-0.9, 0.2, z + 0.3)); if (z > 0.2 && y > 0.35) a.setX(i, x * (1 - 0.2 * smooth(0.2, 0.7, z))); }
    c.computeVertexNormals(); add(g, c, felt, [0, 0, 0], [0, 0, 0], [1, 1, 1.1]);
    const b = lathe([[0.86, 0.02], [1.15, -0.02], [1.45, 0.06], [1.47, 0.09], [1.44, 0.1], [1.15, 0.03], [0.86, 0.06]], 60), q = b.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + 0.1 * (q.getX(i) / 1.4) ** 2 - 0.09 * smooth(0.5, 1.4, q.getZ(i)));
    b.computeVertexNormals(); add(g, b, felt, [0, 0, 0], [0, 0, 0], [1, 1, 1.08]);
    add(g, cyl(0.9, 0.935, 0.2, 48), mat('#0d0f16', { roughness: 0.4 }), [0, 0.13, 0], [0, 0, 0], [1, 1, 1.1]);
  }
  if (look.hat === 'beanie') {
    const g = group(head, [0, 0.38, -0.06]);
    add(g, lathe([[0, 1.06], [0.3, 1.02], [0.62, 0.84], [0.86, 0.48], [0.93, 0.1]]), mat('#fff', { map: knitStripe(), bumpMap: tex.knit(), bumpScale: 4, roughness: 1 }), [0, 0, 0], [0, 0, 0], [1, 1, 1.07]);
    add(g, lathe([[0.9, 0.3], [0.99, 0.27], [1.01, 0.12], [0.99, -0.03], [0.9, -0.06]]), mat(PURPLE, { bumpMap: tex.knit(), bumpScale: 6, roughness: 1 }), [0, 0, 0], [0, 0, 0], [1, 1, 1.07]);
    const pom = new THREE.IcosahedronGeometry(0.24, 4), a = pom.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 + 0.12 * Math.sin(a.getX(i) * 60) * Math.cos(a.getY(i) * 55); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } pom.computeVertexNormals();
    add(g, pom, mat(PURPLE, { roughness: 1 }), [0, 1.18, 0]);
  }
  if (look.hat === 'cap') {
    const g = group(head, [0, 0.36, -0.05]), cloth = mat('#5f6b74', { roughness: 0.9, bumpMap: tex.grain([8, 6]), bumpScale: 0.5 }), wh = mat('#eef1f2', { roughness: 0.9 });
    add(g, new THREE.SphereGeometry(0.93, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), cloth, [0, 0.02, 0], [0, 0, 0], [1, 0.95, 1.08]);
    add(g, new THREE.SphereGeometry(0.94, 24, 20, Math.PI * 0.28, Math.PI * 0.44, 0.12, Math.PI / 2 - 0.12), wh, [0, 0.02, 0], [0, 0, 0], [1, 0.95, 1.08]);
    const visor = mat('#2c353b', { roughness: 0.75, side: THREE.DoubleSide }), v = new THREE.PlaneGeometry(1, 1, 28, 6), q = v.attributes.position, uv = v.attributes.uv;
    for (let i = 0; i < q.count; i++) { const th = (uv.getX(i) - 0.5) * 2.5, k = uv.getY(i), rr = 0.9 + k * 0.62 * Math.cos(th * 0.62) ** 0.8; q.setXYZ(i, Math.sin(th) * rr, 0.05 - 0.3 * k - 0.16 * Math.sin(th) ** 2, Math.cos(th) * rr * 1.08); }
    v.computeVertexNormals(); add(g, v, visor); add(g, ring(0.93, 0.028), visor, [0, 0.05, 0], [Math.PI / 2, 0, 0], [1, 1.08, 1]);
    add(g, ball(0.06, 12), mat('#2c353b'), [0, 0.92, 0]);
  }

  /* clothes */
  const cloth = mat(COAT[look.coat], { roughness: 0.88, bumpMap: tex.grain([14, 14]), bumpScale: 0.9 });
  const shade = mat(new THREE.Color(COAT[look.coat]).multiplyScalar(0.72), { roughness: 0.85, bumpMap: tex.grain([10, 10]), bumpScale: 0.9 });
  add(root, lathe(PROFILE.slice().reverse(), 64), cloth, [0, 0, -0.02], [0, 0, 0], [1, 1, DEPTH]).material.side = THREE.DoubleSide;
  for (const s of [-1, 1]) add(root, caps(0.42, 1.6), cloth, [s * 1.62, -2.95, 0], [0, 0, s * 0.1], [1, 1, 1.15]);
  const shirt = mat('#f3f5f6', { roughness: 0.8, side: THREE.DoubleSide });
  add(root, panel(-1.2, -3.3, (v) => -0.52 * (1 - v), (v) => 0.52 * (1 - v), 0.03), shirt);
  for (const s of [-1, 1]) {
    const L = (v) => s * 0.5 * (1 - v), R = (v) => s * (0.5 * (1 - v) + 0.12 + 0.4 * Math.sin(Math.min(1, v * 1.7) * Math.PI) ** 0.8);
    const m = add(root, panel(-1.22, -3.3, s > 0 ? L : R, s > 0 ? R : L, 0.1), shade); m.material.side = THREE.DoubleSide;
    add(root, tube([[0, -1.24, 0.52], [s * 0.3, -1.12, 0.42], [s * 0.5, -1.05, 0.05], [s * 0.3, -1.03, -0.45]], 0.085, 20), look.neck === 'scarf' ? shade : shirt);
  }
  if (look.coat === 'blue') for (const y of [-2.5, -2.95]) for (const s of [-1, 1]) add(root, ball(0.075, 14), mat('#d9b25a', { metalness: 1, roughness: 0.3 }), [s * 0.78, y, surf(0.78, y) + 0.02], [0, 0, 0], [1, 1, 0.5]);
  const silk = phys('#11151c', { roughness: 0.42, sheen: 0.5 });
  if (look.neck === 'tie') { add(root, ball(0.13, 16), silk, [0, -1.3, 0.62], [0, 0, 0], [1, 1, 0.75]); add(root, panel(-1.36, -3.2, (v) => -(0.075 + 0.16 * v), (v) => 0.075 + 0.16 * v, 0.14), silk).material.side = THREE.DoubleSide; }
  if (look.neck === 'bow') { add(root, ball(0.1, 14), silk, [0, -1.3, 0.72]); for (const s of [-1, 1]) add(root, new THREE.ConeGeometry(0.21, 0.42, 20), silk, [s * 0.22, -1.3, 0.68], [0, 0, s * Math.PI / 2], [1, 1, 0.5]); }
  if (look.neck === 'scarf') {
    const wool = mat('#fff', { map: tex.stripes('#f1f2f4', PURPLE, 10, [2, 1]), roughness: 1, bumpMap: tex.knit(), bumpScale: 2.5 });
    add(root, ring(0.56, 0.2), wool, [0, -1.12, 0.02], [Math.PI / 2 + 0.12, 0, 0], [1.05, 0.92, 1]); add(root, ring(0.64, 0.19), wool, [0, -1.33, 0.05], [Math.PI / 2 + 0.2, 0, 0.3], [1.05, 0.9, 1]);
    const tail = mat('#fff', { map: knitStripe(), roughness: 1, bumpMap: tex.knit(), bumpScale: 2, side: THREE.DoubleSide });
    add(root, panel(-1.4, -3.1, () => 0.14, (v) => 0.62 + 0.05 * v, 0.24), tail);
  }

  /* live behaviour for interrogations */
  const seed = look.name ? look.name.length * 1.7 : 1;
  root.userData.live = (t, { talk = 0, stress = 0, gx = 0, gy = 0 } = {}) => {
    const blinkT = (t * (1 + stress) + seed) % 3.7, blink = blinkT < 0.16 ? Math.sin((blinkT / 0.16) * Math.PI) : 0;
    lids.forEach((l) => { l.rotation.x = -0.42 - stress * 0.25 + blink * 0.95; });
    const dart = stress > 0.5 ? Math.sin(t * 5) * 0.3 : Math.sin(t * 0.6 + seed) > 0.6 ? 0.2 : 0;
    eyes.forEach((e) => { e.rotation.y = gx * 0.35 + dart; e.rotation.x = -gy * 0.2; });
    head.rotation.y = gx * 0.18 + Math.sin(t * 0.5 + seed) * 0.05; head.rotation.x = -gy * 0.06 + Math.sin(t * 0.9) * 0.018 + talk * Math.sin(t * 6) * 0.02; head.rotation.z = Math.sin(t * 0.37 + seed) * 0.025 + stress * Math.sin(t * 23) * 0.006;
    const o = talk * (0.5 + 0.5 * Math.sin(t * 17)) * (0.6 + 0.4 * Math.sin(t * 7.3)) + stress * 0.18;
    gap.scale.y = 0.05 + o * 0.5; lower.position.y = -o * 0.09; upper.position.y = o * 0.02;
    brows.forEach((b, i) => { b.position.y = 0.36 + stress * 0.09 + talk * Math.sin(t * 3) * 0.012; b.rotation.z = (i ? 1 : -1) * -[0.04, -0.16, 0.2][look.brow || 0] + (i ? -1 : 1) * stress * 0.28; });
    root.position.y = Math.sin(t * 1.5) * 0.012;
  };
  return root;
}
function band(horizontal) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f1f2f4'; g.fillRect(0, 0, 128, 128); g.fillStyle = PURPLE; if (horizontal) for (const y of [14, 50, 86]) g.fillRect(0, y, 128, 15); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let ks; const knitStripe = () => (ks ??= band(true));

/** Takes mugshots: renders busts on a small off-screen canvas and returns image URLs. */
let studio;
const shots = new Map();
export const lookKey = (s) => [s.g, s.coat, s.hair, s.hat, s.eyes, s.neck, s.face, +!!s.long, s.skin, s.mouth, s.brow, s.jaw].join('');
export function dispose(o) { o.traverse((m) => { m.geometry?.dispose(); }); }
export function mugshot(look, env) {
  const k = lookKey(look);
  if (shots.has(k)) return shots.get(k);
  if (!studio) {
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(300, 336, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.86;
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#b9cbd6'); sc.environment = env(r); sc.environmentIntensity = 0.4;
    const key = new THREE.DirectionalLight('#fff1df', 2.1); key.position.set(-3, 3.5, 5); const rim = new THREE.DirectionalLight('#a9d4ff', 2.4); rim.position.set(4, 2, -2.5); sc.add(key, rim);
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c4d4de'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#8ba5b4'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 44 + 10, 64, 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); wall.position.z = -3; sc.add(wall);
    const cam = new THREE.PerspectiveCamera(24, 300 / 336, 0.1, 50); cam.position.set(0, -0.1, 11.2); cam.lookAt(0, -0.42, 0);
    studio = { r, sc, cam };
  }
  const b = makeBust(look); b.rotation.y = -0.16; studio.sc.add(b); studio.r.render(studio.sc, studio.cam);
  const url = studio.r.domElement.toDataURL('image/jpeg', 0.88); studio.sc.remove(b); dispose(b);
  shots.set(k, url); if (shots.size > 120) shots.delete(shots.keys().next().value);
  return url;
}
