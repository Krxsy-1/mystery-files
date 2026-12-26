// Furniture, desk objects and evidence, all modelled in code.
import * as THREE from 'three';
import { add, ball, black, box, brass, canvasTex, caps, cyl, group, lathe, mat, phys, ring, rng, slab, steel, tex, tube } from './kit.js';

const wrap = (g, text, x, y, w, lh) => { let l = ''; for (const word of text.split(' ')) { if (g.measureText(l + word).width > w && l) { g.fillText(l.trim(), x, y); y += lh; l = ''; } l += word + ' '; } g.fillText(l.trim(), x, y); return y + lh; };
export const paperTex = (w, h, draw, bg = '#eef0ec') => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); const r = rng(w + h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(40,50,50,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 1); } g.fillStyle = '#1a2528'; draw(g, w, h);
});
export function sheet(parent, w, d, map, pos, ry = 0, lift = 0.006) { const m = mat('#fff', { map, roughness: 0.85 }), e = mat('#e3e6e2'); const p = add(parent, box(w, lift * 2, d), [e, e, m, e, e, e], pos, [0, ry, 0]); return p; }

/* ---------- desk ---------- */
export function bankersLamp(parent, pos, ry = 0) {
  const g = group(parent, pos, ry), b = brass();
  add(g, lathe([[0, 0.16], [0.35, 0.15], [0.55, 0.1], [0.72, 0.08], [0.75, 0.03], [0.75, 0]]), b);
  add(g, cyl(0.055, 0.075, 2.2), b, [0, 1.2, 0]); add(g, ball(0.12), b, [0, 0.35, 0]); add(g, ball(0.09), b, [0, 2.36, 0]);
  add(g, tube([[0, 2.1, 0], [0, 2.3, 0.16], [0, 2.28, 0.42]], 0.045), b);
  const glass = phys('#0c6b48', { roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide, emissive: '#0a7a4e', emissiveIntensity: 0.55 });
  const sh = add(g, new THREE.CylinderGeometry(0.5, 0.62, 2, 40, 1, true, -Math.PI / 2, Math.PI), glass, [0, 1.98, 0.34], [0, 0, Math.PI / 2]); sh.rotation.set(-0.15, 0, Math.PI / 2); sh.castShadow = false;
  for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), b, [s * 1.02, 2.2, 0.4], [0, 0, Math.PI / 2]);
  const bulb = add(g, caps(0.09, 1.2), new THREE.MeshBasicMaterial({ color: '#fff1cf' }), [0, 2.1, 0.42], [0, 0, Math.PI / 2]); bulb.castShadow = false;
  add(g, tube([[0.35, 2.0, 0.4], [0.35, 1.6, 0.42]], 0.01), b); add(g, ball(0.035), b, [0.35, 1.58, 0.42]);
  return g;
}
/** ExtrudeGeometry maps in world units, so the textures only need scaling. */
const fibre = (g) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 4, u.getY(i) / 4); return g; };
export function folder(parent, map, card, inner, w = 2.5, d = 3.3, thick = 0.12) {
  const g = group(parent);
  add(g, fibre(slab(w, 0.03, d, 0.06)), card, [0, 0.015, 0]);
  add(g, fibre(slab(0.85, 0.028, 0.5, 0.08)), card, [-w / 2 + 0.55, 0.02, -d / 2 - 0.08]);
  add(g, fibre(slab(w - 0.12, thick * 0.6, d - 0.14, 0.02)), inner, [0.03, 0.03 + thick * 0.3, 0.02]);
  const hinge = group(g, [-w / 2, 0.04 + thick * 0.6, 0]);
  add(hinge, fibre(slab(w, 0.03, d, 0.06)), card, [w / 2, 0.01, 0]);
  const face = add(hinge, new THREE.PlaneGeometry(w - 0.1, d - 0.1), mat('#fff', { map, roughness: 0.92, transparent: true }), [w / 2, 0.036, 0], [-Math.PI / 2, 0, 0]); face.castShadow = false;
  g.userData = { hinge, face }; return g;
}
export function mug(parent, pos, color = '#22333b') { const g = group(parent, pos, 0.7), m = phys(color, { roughness: 0.25, clearcoat: 0.8 }); add(g, lathe([[0, 0.03], [0.3, 0.03], [0.33, 0.06], [0.34, 0.72], [0.37, 0.74], [0.38, 0.7], [0.375, 0.03], [0.3, 0], [0, 0]]), m); add(g, cyl(0.335, 0.335, 0.01), mat('#20100a', { roughness: 0.1 }), [0, 0.62, 0]); add(g, ring(0.2, 0.045, Math.PI), m, [0.36, 0.38, 0], [0, 0, -Math.PI / 2]); return g; }
export function magnifier(parent, pos, ry) { const g = group(parent, pos, ry); add(g, ring(0.52, 0.055), brass(), [0, 0.07, 0], [Math.PI / 2, 0, 0]); add(g, cyl(0.5, 0.5, 0.03, 40), phys('#dff3ff', { transparent: true, opacity: 0.22, roughness: 0.02, clearcoat: 1 }), [0, 0.07, 0]).castShadow = false; add(g, caps(0.075, 0.95), black(), [1.12, 0.08, 0], [0, 0, Math.PI / 2]); add(g, cyl(0.085, 0.085, 0.14), brass(), [0.62, 0.08, 0], [0, 0, Math.PI / 2]); return g; }
export function phone(parent, pos, ry) {
  const g = group(parent, pos, ry), b = black();
  add(g, lathe([[0, 0.62], [0.42, 0.6], [0.56, 0.45], [0.78, 0.18], [0.86, 0.06], [0.86, 0]], 4), b, [0, 0, 0], [0, Math.PI / 4, 0], [1.05, 1, 0.92]);
  const d = group(g, [0, 0.46, 0.42]); d.rotation.x = 0.72; add(d, cyl(0.36, 0.38, 0.06), steel()); add(d, cyl(0.15, 0.15, 0.08), mat('#eef1f2'));
  for (let i = 0; i < 10; i++) { const a = 0.5 + i * 0.5; add(d, cyl(0.05, 0.05, 0.02, 14), mat('#0a0d10'), [Math.cos(a) * 0.26, 0.035, Math.sin(a) * 0.26]); }
  add(g, tube([[-0.8, 0.72, -0.05], [-0.4, 0.92, -0.05], [0.4, 0.92, -0.05], [0.8, 0.72, -0.05]], 0.1), b); for (const s of [-1, 1]) add(g, lathe([[0, 0.16], [0.16, 0.14], [0.24, 0], [0, 0]], 28), b, [s * 0.82, 0.58, -0.05]);
  const pts = []; for (let i = 0; i < 90; i++) { const t = i / 90; pts.push([-0.85 - t * 0.5 + Math.cos(i * 0.9) * 0.06, 0.1 + 0.4 * (1 - t) ** 2 + Math.sin(i * 0.9) * 0.05, -0.05 + t * 1.2]); } add(g, tube(pts, 0.018, 260), b); return g;
}
export function book(parent, w, h, d, color, pos, ry = 0) { const g = group(parent, pos, ry), c = mat(color, { roughness: 0.6 }); add(g, box(w, 0.03, d), c, [0, h - 0.015, 0]); add(g, box(w, 0.03, d), c, [0, 0.015, 0]); add(g, box(0.03, h, d), c, [-w / 2, h / 2, 0]); add(g, box(w - 0.06, h - 0.06, d - 0.08), mat('#e9e6da'), [0, h / 2, 0]); return g; }

/* ---------- vehicles and large props ---------- */
export function roadster(parent, pos, ry = 0, s = 1, color = '#a3142c') {
  const g = group(parent, pos, ry, s), paint = phys(color, { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.25 }), chrome = steel(), dark = mat('#14181a', { roughness: 0.6 });
  const sh = new THREE.Shape(); sh.moveTo(-2.1, 0.42); sh.bezierCurveTo(-2.25, 0.75, -2.05, 1.0, -1.6, 1.02); sh.bezierCurveTo(-1.1, 1.05, -0.75, 1.06, -0.6, 1.04); sh.lineTo(-0.5, 0.82); sh.lineTo(0.42, 0.82); sh.lineTo(0.5, 1.06); sh.bezierCurveTo(1.2, 1.06, 1.9, 0.98, 2.15, 0.8); sh.bezierCurveTo(2.3, 0.65, 2.28, 0.45, 2.15, 0.38); sh.lineTo(1.75, 0.36); sh.absarc(1.35, 0.38, 0.45, 0, Math.PI, false); sh.lineTo(-0.88, 0.32); sh.absarc(-1.33, 0.38, 0.45, 0, Math.PI, false); sh.lineTo(-2.1, 0.42);
  const body = new THREE.ExtrudeGeometry(sh, { depth: 1.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 6, curveSegments: 18 }); body.translate(0, 0, -0.675); add(g, body, paint);
  for (const x of [-1.33, 1.35]) for (const z of [-1, 1]) {
    const w = group(g, [x, 0.38, z * 0.76]); add(w, new THREE.TorusGeometry(0.28, 0.11, 14, 32), dark); add(w, cyl(0.24, 0.24, 0.1), chrome, [0, 0, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 8; i++) add(w, box(0.03, 0.42, 0.03), chrome, [0, 0, z * 0.055], [0, 0, (i * Math.PI) / 8]); add(w, ball(0.06), chrome, [0, 0, z * 0.09]);
    add(g, new THREE.SphereGeometry(0.56, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), paint, [x, 0.44, z * 0.72], [0, 0, 0], [1.15, 0.95, 0.42]);
  }
  add(g, box(0.95, 0.12, 1.1), mat('#caa17a', { roughness: 0.6 }), [-0.05, 0.84, 0]); add(g, slab(0.22, 0.5, 1.1, 0.08), mat('#b98a5f', { roughness: 0.6 }), [-0.45, 1.05, 0], [0, 0, 0.15]);
  add(g, ring(0.19, 0.022), dark, [0.2, 1.16, 0.32], [0, Math.PI / 2 - 0.3, 0]);
  add(g, box(0.03, 0.42, 1.25), phys('#cfe9f5', { transparent: true, opacity: 0.3, roughness: 0.03, clearcoat: 1 }), [0.5, 1.26, 0], [0, 0, 0.35]); add(g, box(0.035, 0.035, 1.3), chrome, [0.43, 1.46, 0]);
  for (const z of [-1, 1]) { add(g, ball(0.16), chrome, [2.12, 0.78, z * 0.52], [0, 0, 0], [0.7, 1, 1]); add(g, ball(0.13), new THREE.MeshStandardMaterial({ color: '#fffbe6', emissive: '#ffe9a8', emissiveIntensity: 1.2 }), [2.18, 0.78, z * 0.52], [0, 0, 0], [0.6, 1, 1]); add(g, ball(0.07), mat('#ff2a2a', { emissive: '#b00010' }), [-2.2, 0.75, z * 0.55]); }
  for (let i = -3; i <= 3; i++) add(g, box(0.05, 0.28, 0.035), chrome, [2.36, 0.6, i * 0.08]);
  add(g, tube([[2.42, 0.4, -0.85], [2.5, 0.4, 0], [2.42, 0.4, 0.85]], 0.05), chrome); add(g, tube([[-2.3, 0.42, -0.85], [-2.38, 0.42, 0], [-2.3, 0.42, 0.85]], 0.05), chrome); return g;
}
export function piano(parent, pos, ry = 0) {
  const g = group(parent, pos, ry), b = phys('#0c0f13', { roughness: 0.12, clearcoat: 1 });
  const s = new THREE.Shape(); s.moveTo(-1.2, 1); s.lineTo(-1.2, -1); s.bezierCurveTo(-1.2, -2.3, -0.2, -2.4, 0, -1.7); s.bezierCurveTo(0.2, -1, 1.2, -1.1, 1.2, 0); s.lineTo(1.2, 1); s.closePath();
  const e = (h) => { const q = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }); q.rotateX(Math.PI / 2); return q; };
  add(g, e(0.34), b, [0, 1.35, 0]); const lid = group(g, [-1.2, 1.4, 0]); lid.rotation.z = 0.75; add(lid, e(0.03), b, [1.2, 0.04, 0]);
  add(g, box(2.3, 0.1, 0.35), b, [0, 1.12, 1.12]); add(g, box(2.1, 0.05, 0.28), mat('#2b2320'), [0, 1.2, 1.12]);
  for (const [x, z] of [[-0.95, 0.75], [0.95, 0.75], [-0.6, -1.5]]) { add(g, cyl(0.1, 0.06, 1.1), b, [x, 0.52, z]); add(g, ball(0.07), brass(), [x, 0.05, z]); }
  add(g, box(1, 0.1, 0.5), mat('#3b1020'), [0, 0.72, 2]); for (const x of [-0.42, 0.42]) for (const z of [-0.18, 0.18]) add(g, cyl(0.035, 0.03, 0.68), b, [x, 0.34, 2 + z]); return g;
}
export function table(parent, pos, r, h, top, legs) { const g = group(parent, pos); add(g, cyl(r, r, 0.08, 44), top, [0, h, 0]); add(g, cyl(0.07, 0.1, h), legs, [0, h / 2, 0]); add(g, lathe([[0, 0.1], [r * 0.3, 0.08], [r * 0.6, 0.03], [r * 0.6, 0]]), legs); return g; }
export function bench(parent, pos, w, h, d, m, ry = 0) { const g = group(parent, pos, ry); add(g, box(w, 0.12, d), m, [0, h, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(0.12, h, 0.12), m, [x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.12)]); return g; }
export function chair(parent, pos, ry, m, seat) { const g = group(parent, pos, ry); add(g, slab(0.75, 0.14, 0.72, 0.12), seat, [0, 0.75, 0]); for (const x of [-1, 1]) { for (const z of [-1, 1]) add(g, cyl(0.035, 0.028, 0.72), m, [x * 0.3, 0.36, z * 0.28]); add(g, cyl(0.035, 0.035, 0.95), m, [x * 0.31, 1.2, -0.32], [-0.1, 0, 0]); } add(g, slab(0.7, 0.07, 0.42, 0.1), seat, [0, 1.42, -0.36], [Math.PI / 2 - 0.1, 0, 0]); return g; }
export function plant(parent, pos, s = 1, seed = 1) { const g = group(parent, pos, 0, s), r = rng(seed), m = mat('#2c6b45', { side: THREE.DoubleSide, roughness: 0.6 }); add(g, lathe([[0, 0.6], [0.36, 0.6], [0.42, 0.66], [0.42, 0.55], [0.28, 0], [0, 0]]), phys('#e8eef0', { roughness: 0.3 })); for (let i = 0; i < 16; i++) { const a = r() * 6.28, l = 0.7 + r() * 0.8, leaf = add(g, ball(0.5, 14), m, [Math.cos(a) * l * 0.42, 0.75 + l * 0.6, Math.sin(a) * l * 0.42], [0, -a, 0.9 - r() * 0.5], [l, 0.03, 0.22]); leaf.castShadow = i % 2 === 0; } return g; }
export function crate(parent, pos, s, ry = 0) { const g = group(parent, pos, ry), w = mat('#8a6a4c', { map: tex.wood('#8a6a4c', '#5b432e', [1, 0.5]), roughness: 0.9 }); add(g, box(s, s, s), w, [0, s / 2, 0]); for (const y of [0.06, s - 0.06]) for (const z of [-1, 1]) { add(g, box(s + 0.04, 0.12, 0.04), w, [0, y, z * s / 2]); add(g, box(0.04, 0.12, s + 0.04), w, [z * s / 2, y, 0]); } return g; }
export function frame(parent, w, h, map, pos, ry = 0, gold = true) { const g = group(parent, pos, ry), m = gold ? brass() : black(); add(g, box(w, h, 0.05), [mat('#222'), mat('#222'), mat('#222'), mat('#222'), mat('#fff', { map, roughness: 0.55 }), mat('#222')]); for (const s of [-1, 1]) { add(g, box(w + 0.24, 0.13, 0.13), m, [0, s * (h / 2 + 0.05), 0.03]); add(g, box(0.13, h + 0.2, 0.13), m, [s * (w / 2 + 0.05), 0, 0.03]); } return g; }
export function teapot(parent, pos, s = 1, color = '#0f7a52') { const g = group(parent, pos, 0.5, s), m = phys(color, { roughness: 0.08, clearcoat: 1, metalness: 0.1 }); add(g, lathe([[0, 0.95], [0.12, 0.94], [0.14, 0.86], [0.3, 0.82], [0.55, 0.66], [0.66, 0.42], [0.56, 0.14], [0.34, 0.05], [0.36, 0], [0, 0]]), m); add(g, ball(0.08), brass(), [0, 1.0, 0]); add(g, tube([[0.55, 0.3, 0], [0.85, 0.42, 0], [0.95, 0.75, 0], [1.1, 0.85, 0]], 0.09), m); add(g, ring(0.26, 0.05, Math.PI * 1.2), m, [-0.68, 0.45, 0], [0, 0, Math.PI * 0.4]); add(g, ring(0.655, 0.02), brass(), [0, 0.42, 0], [Math.PI / 2, 0, 0]); return g; }
export function pendant(parent, pos, drop, color) { const g = group(parent, pos); add(g, cyl(0.015, 0.015, drop), black(), [0, -drop / 2, 0]); const s = add(g, lathe([[0.08, 0], [0.12, -0.12], [0.42, -0.36], [0.44, -0.4]]), mat(color, { side: THREE.DoubleSide, roughness: 0.4 }), [0, -drop, 0]); s.castShadow = false; add(g, ball(0.12), new THREE.MeshBasicMaterial({ color: '#fff3d2' }), [0, -drop - 0.3, 0]).castShadow = false; return g; }
export function sunflower(w = 384, h = 480) { return canvasTex(w, h, (g) => { const r = rng(5); g.fillStyle = '#5c8fa8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['#4d7f9a', '#6fa3b8', '#86b7c4', '#3f6c8a'][Math.floor(r() * 4)]; g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 3); g.fillRect(-14, -3, 28, 6); g.restore(); } g.strokeStyle = '#2f6b3c'; g.lineWidth = 13; g.beginPath(); g.moveTo(w * 0.5, h); g.quadraticCurveTo(w * 0.42, h * 0.7, w * 0.5, h * 0.45); g.stroke(); for (const [x, y, a] of [[0.36, 0.76, -0.5], [0.62, 0.82, 0.5]]) { g.fillStyle = '#397d45'; g.save(); g.translate(w * x, h * y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 62, 24, 0, 0, 7); g.fill(); g.restore(); } for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + k * 0.12; g.fillStyle = ['#d99a12', '#f0bc22', '#ffd94a'][k]; g.save(); g.translate(w * 0.5, h * 0.38); g.rotate(a); g.beginPath(); g.ellipse(92 - k * 14, 0, 50 - k * 6, 13, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#3b2415'; g.beginPath(); g.arc(w * 0.5, h * 0.38, 58, 0, 7); g.fill(); for (let i = 0; i < 260; i++) { const a = i * 2.4, d = Math.sqrt(i) * 3.5; g.fillStyle = r() > 0.5 ? '#6b4524' : '#22130a'; g.beginPath(); g.arc(w * 0.5 + Math.cos(a) * d, h * 0.38 + Math.sin(a) * d, 3, 0, 7); g.fill(); } }); }
export function abstract(seed, cols) { return canvasTex(256, 256, (g, w, h) => { const r = rng(seed); g.fillStyle = cols[0]; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = cols[1 + Math.floor(r() * (cols.length - 1))]; g.globalAlpha = 0.85; if (r() > 0.5) { g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 50, 0, 7); g.fill(); } else g.fillRect(r() * w, r() * h, 20 + r() * 90, 8 + r() * 60); } }); }

/* ---------- evidence ---------- */
const doc = (w, h, title, lines, bg) => paperTex(w, h, (g) => { g.textAlign = 'center'; g.font = `400 ${w * 0.1}px Gloock, serif`; let y = wrap(g, title, w / 2, h * 0.2, w * 0.86, w * 0.105); g.font = `600 ${w * 0.062}px "Asap Condensed", sans-serif`; for (const l of lines) y = wrap(g, l, w / 2, y + w * 0.03, w * 0.82, w * 0.075); }, bg);
const flat = (w, h, t) => (p) => { const m = mat('#fff', { map: t(), roughness: 0.8, side: THREE.DoubleSide }); add(p, box(w, 0.012, h), [mat('#ddd'), mat('#ddd'), m, m, mat('#ddd'), mat('#ddd')]); };
const strand = (c) => (p) => { for (const k of [0, 1]) add(p, tube([[-0.5, 0.02, 0.1 * k], [-0.2, 0.1, -0.12], [0.1, 0.03, 0.12], [0.35, 0.12, -0.05], [0.55, 0.03, 0.1]], 0.016, 40), mat(c, { roughness: 0.35 })); };
const woolStrip = (a, b) => (p) => { const m = mat('#fff', { map: tex.stripes(a, b, 5), bumpMap: tex.knit(), bumpScale: 2, roughness: 1 }); add(p, slab(0.6, 0.06, 0.34, 0.04), m); for (let i = 0; i < 8; i++) add(p, tube([[0.3, 0, -0.15 + i * 0.043], [0.42, 0.02, -0.16 + i * 0.045], [0.52, -0.02, -0.15 + i * 0.045]], 0.012, 8), mat(i % 2 ? a : b)); };
export const EVIDENCE = {
  hair: strand('#120d12'), blackhair: strand('#120d12'), greyhair: strand('#c2c8cd'), blonde: strand('#e8c35c'), sleeve: strand('#f0b820'),
  redwool: woolStrip('#b3202d', '#8c1521'), fringe: woolStrip('#f1f2f4', '#6b3fa6'),
  hatbox: (p) => { const m = mat('#7d2440', { map: tex.stripes('#7d2440', '#5f1830', 14, [1, 1]) }); add(p, cyl(0.42, 0.42, 0.42, 36), m, [0, 0, 0], [0, 0, 0], [1, 1, 0.88]); add(p, cyl(0.45, 0.45, 0.12, 36), mat('#5f1830'), [0.02, 0.22, 0], [0, 0, 0.12], [1, 1, 0.88]); add(p, tube([[-0.3, 0.27, 0], [0, 0.42, 0], [0.3, 0.33, 0]], 0.02), mat('#eee')); },
  ticket: flat(0.62, 0.36, () => canvasTex(384, 224, (g) => { g.fillStyle = '#f2f4ee'; g.fillRect(0, 0, 384, 224); g.fillStyle = '#1a2528'; g.textAlign = 'center'; g.font = '40px Gloock'; g.fillText('Motor museum', 192, 70); g.font = '700 58px "Asap Condensed"'; g.fillStyle = '#8a1f33'; g.fillText('IN 11:52 PM', 192, 150); g.fillStyle = '#1a2528'; g.font = '600 26px "Asap Condensed"'; g.fillText('Main gate', 192, 196); })),
  glass: (p) => add(p, lathe([[0, -0.38], [0.2, -0.38], [0.2, -0.36], [0.03, -0.33], [0.025, 0], [0.12, 0.12], [0.15, 0.42], [0.135, 0.42], [0.1, 0.14], [0, 0.03]]), phys('#e8fbff', { transparent: true, opacity: 0.5, roughness: 0.02, clearcoat: 1 })),
  button: (p) => { add(p, lathe([[0, 0.03], [0.2, 0.03], [0.24, 0.07], [0.3, 0.07], [0.32, 0.02], [0.3, -0.04], [0, -0.04]]), phys('#c01f30', { roughness: 0.2, clearcoat: 1 })); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(p, cyl(0.03, 0.03, 0.04), mat('#2a0408'), [x * 0.07, 0.02, z * 0.07]); add(p, tube([[-0.07, 0.05, -0.07], [0.1, 0.1, 0.05], [0.35, 0.02, 0.2], [0.5, 0.05, 0.05]], 0.01), mat('#c01f30')); },
  cloth: (p) => { add(p, slab(0.6, 0.03, 0.6, 0.02), mat('#4b7fb3', { roughness: 0.95 })); add(p, slab(0.42, 0.04, 0.5, 0.02), mat('#5c90c4', { roughness: 0.95 }), [0.05, 0.04, 0.03], [0, 0.3, 0.04]); },
  stub: flat(0.66, 0.34, () => canvasTex(384, 200, (g) => { g.fillStyle = '#dfe6f5'; g.fillRect(0, 0, 384, 200); g.fillStyle = '#1a2040'; g.textAlign = 'center'; g.font = '40px Gloock'; g.fillText('City Opera', 192, 66); g.font = '700 40px "Asap Condensed"'; g.fillText('Matinee, ends 2 pm', 192, 126); g.font = '600 26px "Asap Condensed"'; g.fillText('Stalls, row C', 192, 170); })),
  key: (p) => { const b = brass(); add(p, ring(0.17, 0.04), b, [-0.3, 0, 0], [Math.PI / 2, 0, 0]); add(p, cyl(0.035, 0.035, 0.6), b, [0.12, 0, 0], [0, 0, Math.PI / 2]); add(p, box(0.05, 0.03, 0.18), b, [0.36, 0, 0.09]); add(p, box(0.05, 0.03, 0.13), b, [0.26, 0, 0.07]); add(p, ball(0.09, 10), mat('#d8b27a', { roughness: 1 }), [0.38, 0.03, 0.02]); },
  pillow: (p) => add(p, ball(0.5, 30), mat('#dfe8f3', { roughness: 1 }), [0, 0, 0], [0, 0, 0], [1, 0.28, 0.7]),
  ferry: flat(0.62, 0.38, () => canvasTex(384, 236, (g) => { g.fillStyle = '#cfe6ea'; g.fillRect(0, 0, 384, 236); g.fillStyle = '#0b2529'; g.textAlign = 'center'; g.font = '40px Gloock'; g.fillText('North Point ferry', 192, 74); g.font = '700 42px "Asap Condensed"'; g.fillText('Last boat, 9:40 pm', 192, 140); g.font = '600 28px "Asap Condensed"'; g.fillText('Yesterday, one way', 192, 194); })),
  felt: (p) => { add(p, ring(0.4, 0.05), mat('#9aa7ad', { roughness: 1 }), [0, 0, 0], [Math.PI / 2, 0, 0], [1.15, 1, 0.25]); add(p, cyl(0.62, 0.62, 0.015, 40), mat('#59666c', { roughness: 1 }), [0, -0.02, 0]); add(p, ring(0.25, 0.02), mat('#aab6bb'), [0, 0, 0], [Math.PI / 2, 0, 0]); },
  punch: (p) => { const s = steel(); add(p, tube([[-0.45, 0.12, 0], [0, 0.09, 0], [0.32, 0.05, 0]], 0.04), s); add(p, tube([[-0.45, -0.12, 0], [0, -0.07, 0], [0.32, -0.04, 0]], 0.04), s); add(p, cyl(0.09, 0.09, 0.14), s, [0.05, 0, 0], [Math.PI / 2, 0, 0]); add(p, box(0.16, 0.2, 0.1), s, [0.36, 0, 0]); },
  music: flat(0.5, 0.68, () => paperTex(300, 408, (g) => { g.textAlign = 'center'; g.font = '34px Gloock'; g.fillText('Nocturne', 150, 48); g.strokeStyle = '#1a2528'; g.lineWidth = 1.4; const r = rng(4); for (let s = 0; s < 5; s++) { for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(24, 80 + s * 64 + l * 8); g.lineTo(276, 80 + s * 64 + l * 8); g.stroke(); } for (let n = 0; n < 9; n++) { const x = 44 + n * 26, y = 78 + s * 64 + Math.floor(r() * 9) * 4; g.beginPath(); g.ellipse(x, y, 5.5, 4, -0.4, 0, 7); g.fill(); g.fillRect(x + 4, y - 24, 1.6, 24); } } g.strokeStyle = '#8a1f33'; g.lineWidth = 3; g.beginPath(); g.ellipse(190, 224, 46, 26, 0.1, 0, 7); g.stroke(); })),
  cup: (p) => { const c = phys('#f4f7f8', { roughness: 0.15, clearcoat: 1 }); add(p, lathe([[0, -0.2], [0.18, -0.2], [0.3, 0.0], [0.33, 0.2], [0.3, 0.2], [0.27, 0.02], [0, -0.15]]), c); add(p, cyl(0.3, 0.3, 0.01), mat('#5a321c', { roughness: 0.4 }), [0, 0.13, 0]); add(p, ring(0.12, 0.03, Math.PI * 1.3), c, [0.36, 0.02, 0], [0, 0, -Math.PI * 0.65]); add(p, lathe([[0, -0.2], [0.45, -0.17], [0.47, -0.14], [0.3, -0.2]]), c); },
  receipt: flat(0.4, 0.66, () => doc(256, 420, 'Boat fuel', ['3:10 this morning', 'Twelve litres', 'Signed, Otto', 'Paid double'])),
  postcard: flat(0.7, 0.46, () => doc(420, 276, 'The Regal Hotel', ['See you on the island tonight. Colette'], '#d9ecf2')),
  fork: (p) => { const s = steel(); add(p, tube([[0.45, 0, -0.08], [0, 0, -0.08], [-0.08, 0, 0], [0, 0, 0.08], [0.45, 0, 0.08]], 0.03, 40), s); add(p, cyl(0.03, 0.03, 0.4), s, [-0.28, 0, 0], [0, 0, Math.PI / 2]); add(p, ball(0.05), s, [-0.5, 0, 0]); },
  paper: flat(0.62, 0.84, () => paperTex(380, 515, (g, w) => { g.textAlign = 'center'; g.font = '36px Gloock'; g.fillText('The Evening Lantern', w / 2, 48); g.fillRect(20, 62, w - 40, 3); g.font = '46px Gloock'; wrap(g, 'Silver keys stolen from rooftop', w / 2, 116, w - 50, 48); g.font = '700 24px "Asap Condensed"'; g.fillText('By Ada Okafor', w / 2, 260); g.globalAlpha = 0.35; for (let i = 0; i < 12; i++) { g.fillRect(26, 290 + i * 17, 155, 6); g.fillRect(200, 290 + i * 17, 155, 6); } g.globalAlpha = 1; })),
};
export function evidence(id) { const g = new THREE.Group(); EVIDENCE[id](g); return g; }

/* ---------- rewards that appear on the desk ---------- */
export const TROPHIES = {
  roadster: (p) => roadster(p, [0, 0, 0], 0.5, 0.36),
  teapot: (p) => teapot(p, [0, 0, 0], 0.62),
  sunflower: (p) => { const f = frame(p, 0.62, 0.78, sunflower(), [0, 0.5, 0], 0.25); f.rotation.x = -0.14; },
  train: (p) => { const g = group(p, [0, 0, 0], 0.4, 0.4), b = brass(), d = black(); add(g, cyl(0.42, 0.42, 1.7), d, [0.35, 0.95, 0], [0, 0, Math.PI / 2]); add(g, box(0.8, 1.2, 0.95), d, [-0.85, 1.05, 0]); add(g, box(2.7, 0.18, 0.95), mat('#8c1521'), [0, 0.45, 0]); add(g, cyl(0.14, 0.1, 0.5), b, [0.9, 1.55, 0]); add(g, ball(0.2), b, [0.25, 1.4, 0]); add(g, cyl(0.43, 0.43, 0.06), b, [1.2, 0.95, 0], [0, 0, Math.PI / 2]); for (const x of [-0.9, -0.1, 0.7]) for (const z of [-0.5, 0.5]) add(g, cyl(0.3, 0.3, 0.08), b, [x, 0.3, z], [Math.PI / 2, 0, 0]); },
  lighthouse: (p) => { add(p, cyl(0.22, 0.34, 1.1), mat('#fff', { map: tex.lh ??= canvasTex(64, 128, (g) => { g.fillStyle = '#eef3f5'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#b3202d'; g.fillRect(0, 20, 64, 26); g.fillRect(0, 76, 64, 26); }) }), [0, 0.55, 0]); add(p, cyl(0.3, 0.3, 0.05), black(), [0, 1.12, 0]); add(p, cyl(0.15, 0.15, 0.25), new THREE.MeshBasicMaterial({ color: '#8dffb0' }), [0, 1.27, 0]); add(p, new THREE.ConeGeometry(0.22, 0.2, 24), mat('#b3202d'), [0, 1.49, 0]); },
  magpie: (p) => { const d = phys('#10151f', { roughness: 0.25, clearcoat: 1 }), w = phys('#f2f5f7', { roughness: 0.3 }); add(p, cyl(0.34, 0.4, 0.14), brass(), [0, 0.07, 0]); add(p, ball(0.3), d, [0, 0.52, 0], [0, 0, 0.5], [1.35, 0.9, 0.85]); add(p, ball(0.26), w, [0.08, 0.45, 0], [0, 0, 0.5], [1.15, 0.85, 0.95]); add(p, ball(0.18), d, [0.34, 0.86, 0]); add(p, new THREE.ConeGeometry(0.05, 0.24, 14), mat('#22272c'), [0.58, 0.85, 0], [0, 0, -Math.PI / 2]); add(p, box(0.8, 0.05, 0.14), d, [-0.62, 0.28, 0], [0, 0, 0.5]); for (const z of [-1, 1]) add(p, ball(0.024), w, [0.43, 0.91, z * 0.13]); },
  star: (p) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + Math.PI / 2, r = i % 2 ? 0.16 : 0.36; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } add(p, new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.03, bevelThickness: 0.03 }), brass(), [0, 0.68, 0]); add(p, cyl(0.24, 0.3, 0.2), black(), [0, 0.1, 0]); add(p, cyl(0.04, 0.04, 0.2), brass(), [0, 0.28, 0]); },
  cup: (p) => { const b = brass(); add(p, lathe([[0, 0.45], [0.12, 0.47], [0.34, 0.7], [0.38, 1.05], [0.34, 1.05], [0.3, 0.72], [0.05, 0.5]]), b); add(p, cyl(0.04, 0.09, 0.3), b, [0, 0.33, 0]); add(p, cyl(0.24, 0.3, 0.2), black(), [0, 0.1, 0]); for (const s of [-1, 1]) add(p, ring(0.15, 0.03, Math.PI), b, [s * 0.36, 0.85, 0], [0, 0, -s * Math.PI / 2]); },
};
