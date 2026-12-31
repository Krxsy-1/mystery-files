// Shared building blocks: seeded noise textures, materials and mesh helpers.
import * as THREE from 'three';

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const memo = {};
// Kept for the whole visit, so dispose() leaves these alone.
const once = (k, f) => { if (!memo[k]) { memo[k] = f(); memo[k].userData.shared = true; } return memo[k]; };
/** Frees everything a finished scene put on the graphics card, except what is shared. */
export function dispose(o) {
  o.traverse((m) => {
    m.geometry?.dispose(); m.skeleton?.dispose(); if (m.isLight) m.dispose();
    for (const k of [m.material].flat()) { if (!k || k.userData.shared) continue; for (const v of Object.values(k)) if (v?.isTexture && !v.userData.shared) v.dispose(); k.dispose(); }
  });
}

export const tex = {
  wood: (base = '#3a2a22', dark = '#1f1512', rep = [1, 1]) => once('wood' + base + rep, () => canvasTex(1024, 1024, (g, w, h) => {
    const r = rng(7); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let p = 0; p < 4; p++) {
      g.save(); g.beginPath(); g.rect(0, p * 256, w, 255); g.clip();
      g.globalAlpha = 0.25 * r(); g.fillStyle = dark; g.fillRect(0, p * 256, w, 256);
      for (let i = 0; i < 150; i++) {
        const y = p * 256 + r() * 256; g.globalAlpha = 0.05 + r() * 0.22; g.strokeStyle = r() > 0.25 ? dark : '#7a5a45'; g.lineWidth = 0.5 + r() * 2.2;
        g.beginPath(); const a = r() * 8, f = 0.003 + r() * 0.004, o = r() * 9;
        for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * f + o) * a); g.stroke();
      }
      g.restore(); g.globalAlpha = 0.7; g.fillStyle = '#0d0908'; g.fillRect(0, p * 256 + 253, w, 3); g.globalAlpha = 1;
    }
  }, { repeat: rep })),
  grain: (rep = [4, 4], amt = 60) => once('grain' + rep + amt, () => canvasTex(256, 256, (g, w, h) => {
    const r = rng(3), d = g.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) { const v = 160 + (r() - 0.5) * amt * 2; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
  }, { srgb: false, repeat: rep })),
  strands: () => once('strands', () => canvasTex(512, 256, (g, w, h) => {
    const r = rng(11); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const x = r() * w, v = Math.floor(60 + r() * 180); g.strokeStyle = `rgb(${v},${v},${v})`; g.globalAlpha = 0.5; g.lineWidth = 0.6 + r() * 1.8; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 14 - 7, h / 3, x + r() * 14 - 7, h / 1.5, x + r() * 10 - 5, h); g.stroke(); }
  }, { srgb: false, repeat: [2, 1] })),
  strandsV: () => once('strandsV', () => { const t = tex.strands().clone(); t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; t.needsUpdate = true; return t; }),
  knit: () => once('knit', () => canvasTex(256, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 8) { const l = g.createLinearGradient(x, 0, x + 8, 0); l.addColorStop(0, '#333'); l.addColorStop(0.5, '#eee'); l.addColorStop(1, '#333'); g.fillStyle = l; g.fillRect(x, 0, 8, h); }
  }, { srgb: false, repeat: [3, 1] })),
  stripes: (a, b, n = 6, rep = [1, 1]) => once('st' + a + b + n + rep, () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let i = 0; i < n; i++) g.fillRect((i * w) / n, 0, w / n / 2.4, h); }, { repeat: rep })),
  tiles: (a, b, rep) => once('ti' + a + b + rep, () => canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }, { repeat: rep })),
};

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
export const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, ...o });
export const brass = () => once('brass', () => mat('#c79a4b', { metalness: 1, roughness: 0.28 }));
export const steel = () => once('steel', () => mat('#aeb9c2', { metalness: 1, roughness: 0.3 }));
export const black = () => once('black', () => phys('#101417', { roughness: 0.35, clearcoat: 0.6 }));

export function add(parent, geo, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], s) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  if (s) Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
  m.castShadow = m.receiveShadow = true;
  parent.add(m); return m;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
export const ball = (r, n = 28) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export const ring = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 12, 40, arc);
export const lathe = (pts, n = 44) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
export const tube = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 8);
export const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18);
export const group = (parent, [x, y, z] = [0, 0, 0], ry = 0, s = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent?.add(g); return g; };
/** Rounded slab, for folders, tables, books and cushions. */
export function slab(w, h, d, r = 0.08) {
  const s = new THREE.Shape(), x = w / 2 - r, y = d / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI);
  const b = Math.min(h * 0.25, 0.03);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + b, 0); return g;
}
