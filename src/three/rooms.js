// Six crime scenes. The camera stands inside the room; found evidence disappears from it.
import * as THREE from 'three';
import { add, ball, black, box, brass, canvasTex, caps, cyl, group, lathe, mat, phys, ring, rng, slab, steel, tex, tube } from './kit.js';
import { abstract, bench, book, chair, crate, evidence, frame, mug, pendant, piano, plant, roadster, sunflower, table } from './props.js';

function shell(g, { floor, wall, side = wall, h = 5, w = 11, d = 10, ceil = '#1a2326' }) {
  add(g, new THREE.PlaneGeometry(w, d), floor, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  add(g, new THREE.PlaneGeometry(w, h), wall, [0, h / 2, -d / 2]); add(g, new THREE.PlaneGeometry(d, h), side, [-w / 2, h / 2, 0], [0, Math.PI / 2, 0]); add(g, new THREE.PlaneGeometry(d, h), side, [w / 2, h / 2, 0], [0, -Math.PI / 2, 0]);
  if (ceil) add(g, new THREE.PlaneGeometry(w, d), mat(ceil), [0, h, 0], [Math.PI / 2, 0, 0]).castShadow = false;
}
const skirting = (g, m, w = 11, d = 10, h = 0.28) => { add(g, box(w, h, 0.08), m, [0, h / 2, -d / 2 + 0.04]); add(g, box(0.08, h, d), m, [-w / 2 + 0.04, h / 2, 0]); add(g, box(0.08, h, d), m, [w / 2 - 0.04, h / 2, 0]); };
function nightWindow(g, pos, w, h, ry = 0, sky = '#17324a') {
  const k = group(g, pos, ry), t = canvasTex(256, 256, (c) => { c.fillStyle = sky; c.fillRect(0, 0, 256, 256); const r = rng(9); for (let i = 0; i < 14; i++) { const x = i * 19, hh = 40 + r() * 90; c.fillStyle = '#0c1a27'; c.fillRect(x, 256 - hh, 20, hh); c.fillStyle = '#ffd98a'; for (let y = 256 - hh + 8; y < 250; y += 12) for (const o of [4, 11]) if (r() > 0.55) c.fillRect(x + o, y, 4, 5); } c.fillStyle = '#eaf4fb'; c.beginPath(); c.arc(190, 52, 17, 0, 7); c.fill(); });
  add(k, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), [0, 0, 0.02]).castShadow = false; const m = mat('#dfe7ea'); for (const s of [-1, 1]) { add(k, box(w + 0.2, 0.12, 0.14), m, [0, s * h / 2, 0.05]); add(k, box(0.12, h, 0.14), m, [s * w / 2, 0, 0.05]); } add(k, box(0.06, h, 0.08), m, [0, 0, 0.05]); add(k, box(w, 0.06, 0.08), m, [0, 0.2, 0.05]); return k;
}
const say = (o, text) => { o.userData.say = text; return o; };
function shelf(g, pos, ry, cols, w = 2.4, rows = 4) { const k = group(g, pos, ry), m = mat('#3b2b25', { map: tex.wood() }), r = rng(cols.length + w); for (const s of [-1, 1]) add(k, box(0.08, rows * 0.85, 0.5), m, [s * w / 2, rows * 0.425, 0]); add(k, box(w, rows * 0.85, 0.04), m, [0, rows * 0.425, -0.24]); for (let y = 0; y <= rows; y++) { add(k, box(w, 0.06, 0.5), m, [0, y * 0.85, 0]); if (y < rows) for (let x = -w / 2 + 0.12; x < w / 2 - 0.15;) { const t = 0.08 + r() * 0.1, h = 0.45 + r() * 0.25; if (r() > 0.12) add(k, box(t, h, 0.34), mat(cols[Math.floor(r() * cols.length)], { roughness: 0.7 }), [x + t / 2, y * 0.85 + 0.03 + h / 2, 0.02], [0, 0, r() > 0.9 ? 0.12 : 0]); x += t + 0.012; } } return k; }

export const ROOMS = {
  garage: {
    key: ['#ffe2b0', 95, [1.5, 4.6, 1.5]], fill: ['#6f9fc4', '#141a1c', 0.9], accent: [['#ffb15e', 14, [-4, 2.4, -3.5]], ['#7fc0ff', 9, [4.4, 3, 2]]],
    build(g) {
      shell(g, { floor: mat('#7c878b', { roughness: 0.38, bumpMap: tex.grain([8, 8]), bumpScale: 0.3 }), wall: mat('#355058', { bumpMap: tex.grain([6, 3]) }) }); skirting(g, mat('#1a2a2f'));
      for (let i = 0; i < 9; i++) add(g, box(4.4, 0.42, 0.06), mat('#8d9aa0', { metalness: 0.5, roughness: 0.45 }), [1.4, 0.25 + i * 0.44, -4.93]);
      say(roadster(g, [1.1, 0, -1.6], 0.55, 1.12), 'A 1961 roadster. Two seats, one very good reason to steal it.');
      const w = mat('#6b4d38', { map: tex.wood('#6b4d38', '#3d2a1d', [2, 0.4]) }); say(bench(g, [-3.6, 0, -3.9], 2.9, 1.25, 1, w), 'Otto’s workbench. Tidier than you would expect.');
      add(g, box(2.9, 1.5, 0.05), mat('#23343a'), [-3.6, 2.5, -4.94]); for (let i = 0; i < 7; i++) { add(g, cyl(0.035, 0.035, 0.5 + (i % 3) * 0.16), steel(), [-4.7 + i * 0.36, 2.5, -4.86]); add(g, i % 2 ? ring(0.09, 0.03) : box(0.2, 0.13, 0.08), i % 3 ? steel() : mat('#b3202d'), [-4.7 + i * 0.36, 2.8 + (i % 3) * 0.08, -4.86]); }
      say(mug(g, [-2.7, 1.31, -3.7], '#b3202d'), 'Cold coffee with a film of engine oil. Otto says it helps.');
      const t = group(g, [-4.6, 0, -1.6]); for (let i = 0; i < 4; i++) add(t, new THREE.TorusGeometry(0.42, 0.18, 12, 28), black(), [0, 0.18 + i * 0.35, 0], [Math.PI / 2, 0, 0]); say(t, 'Four tyres. None of them flat, none of them guilty.');
      const c = group(g, [4.5, 0, -3.8]); add(c, box(1.1, 2.1, 0.8), mat('#b3202d', { roughness: 0.35, metalness: 0.3 }), [0, 1.05, 0]); for (let i = 0; i < 6; i++) { add(c, box(1, 0.02, 0.02), black(), [0, 0.3 + i * 0.32, 0.41]); add(c, box(0.4, 0.04, 0.05), steel(), [0, 0.42 + i * 0.32, 0.42]); } say(c, 'Locked tool drawers. The label says “Mine”.');
      say(crate(g, [-4.4, 0, 1.3], 1, 0.3), 'Spare parts for a car nobody has built.'); say(crate(g, [4.6, 0, 0.6], 1.1, -0.2), 'Motor oil. Enough for a parade.');
      for (const x of [-2.5, 2.2]) pendant(g, [x, 5, -1.2], 1.1, '#1d4a45'); add(g, cyl(0.5, 0.5, 0.012, 40), mat('#15191b', { roughness: 0.08 }), [2.9, 0.008, 0.9], [0, 0, 0], [1.4, 1, 0.8]);
      nightWindow(g, [-5.44, 2.8, -0.4], 1.8, 1.6, Math.PI / 2); say(frame(g, 1.2, 0.8, abstract(3, ['#e8eef0', '#b3202d', '#1f4fb0', '#0b2529']), [5.42, 2.7, -1.6], -Math.PI / 2, false), 'A poster for the 1961 grand prix. Third place is circled.');
    },
    spots: { hair: [0.55, 1.62, -1.25], hatbox: [-3.1, 0.24, -3.55], ticket: [-1.6, 0.03, -0.4], glass: [3.9, 0.4, 1.5] },
  },
  tearoom: {
    key: ['#fff0d6', 90, [0.5, 4.7, 1]], fill: ['#b9d8e6', '#28424a', 1.3], accent: [['#ffcf8a', 16, [-3.8, 3, -3.4]], ['#ffcf8a', 14, [3.8, 3, -3.4]]],
    build(g) {
      shell(g, { floor: mat('#fff', { map: tex.tiles('#e9f0f1', '#1f4d55', [6, 5.5]), roughness: 0.18 }), wall: mat('#fff', { map: tex.stripes('#8fc9b5', '#7fbaa6', 8, [5, 1]) }), ceil: '#dfe9ea' }); skirting(g, mat('#f2f6f6'), 11, 10, 0.9);
      const top = phys('#f7fafa', { roughness: 0.15, clearcoat: 0.6 }), chairM = mat('#d9e3e4'), seat = mat('#7d2440', { roughness: 0.95 });
      for (const [x, z, i] of [[-2.6, -1.6, 0], [2.5, -1.9, 1], [-0.2, -3.3, 2]]) { say(table(g, [x, 0, z], 0.85, 1.2, top, brass()), ['Crumbs. Somebody ate in a hurry.', 'A reserved sign for the mayor, who never came.', 'The best table, by the cabinet. The cushion is still warm.'][i]); chair(g, [x - 1.15, 0, z + 0.2], 1.4, chairM, seat); chair(g, [x + 1.1, 0, z + 0.35], -1.7, chairM, seat); const c = phys('#fff', { roughness: 0.15, clearcoat: 1 }); for (const k of [-1, 1]) { add(g, lathe([[0, 0], [0.14, 0.01], [0.2, 0.04], [0.1, 0], [0, 0]]), c, [x + k * 0.4, 1.25, z + 0.2]); add(g, lathe([[0, 0], [0.06, 0], [0.11, 0.1], [0.12, 0.16], [0.1, 0.16], [0.05, 0.03]]), c, [x + k * 0.4, 1.27, z + 0.2]); } add(g, lathe([[0, 0], [0.3, 0.02], [0.32, 0.05]]), brass(), [x, 1.25, z - 0.25]); add(g, ball(0.13, 12), mat('#d8a868', { roughness: 1 }), [x - 0.08, 1.34, z - 0.25], [0, 0, 0], [1, 0.7, 1]); add(g, ball(0.12, 12), mat('#e2b87a', { roughness: 1 }), [x + 0.14, 1.33, z - 0.2], [0, 0, 0], [1, 0.7, 1]); }
      const k = group(g, [0, 0, -4.6]); const wood = mat('#244b45', { roughness: 0.4 }); add(k, box(2, 2.6, 0.6), wood, [0, 1.3, 0]); add(k, box(1.7, 1.2, 0.05), phys('#cfe9f0', { transparent: true, opacity: 0.25, roughness: 0.02 }), [-0.6, 1.75, 0.55], [0, -0.9, 0]); add(k, box(1.7, 1.2, 0.3), mat('#0e2523'), [0, 1.75, 0.2]); add(k, cyl(0.4, 0.4, 0.04), brass(), [0, 1.2, 0.35]); say(k, 'The teapot cabinet. Open, empty and very well dusted.');
      const t = group(g, [3.9, 0, 0.5], -0.6); for (const y of [0.45, 1.05]) add(t, slab(1.3, 0.05, 0.8, 0.1), brass(), [0, y, 0]); for (const x of [-0.6, 0.6]) for (const z of [-0.35, 0.35]) { add(t, cyl(0.025, 0.025, 1.3), brass(), [x, 0.65, z]); add(t, ball(0.07), black(), [x, 0.07, z]); } add(t, cyl(0.34, 0.34, 0.24), mat('#f6e3ea'), [-0.2, 1.2, 0]); add(t, cyl(0.23, 0.23, 0.2), mat('#f6e3ea'), [-0.2, 1.42, 0]); for (let i = 0; i < 7; i++) add(t, ball(0.045), mat('#c8104a', { roughness: 0.2 }), [-0.2 + Math.cos(i * 0.9) * 0.17, 1.55, Math.sin(i * 0.9) * 0.17]); say(t, 'The cake trolley. One slice missing, which is the normal amount.');
      say(plant(g, [-4.6, 0, -4], 1.3, 2), 'A palm. It has seen everything and says nothing.'); say(plant(g, [4.6, 0, -4.1], 1.25, 5), 'Another palm. They agree with each other.');
      pendant(g, [-2.6, 5, -1.6], 1.4, '#f2f6f6'); pendant(g, [2.5, 5, -1.9], 1.4, '#f2f6f6');
      say(frame(g, 1.3, 1, abstract(8, ['#cfe3ea', '#1f4d55', '#c8104a', '#f2f6f6']), [-5.42, 2.9, -1.4], Math.PI / 2), 'A modern painting. Colette bought it to match the chairs.'); nightWindow(g, [5.44, 2.7, -1.2], 2.2, 2.2, -Math.PI / 2, '#7fb4d0');
    },
    spots: { button: [3.2, 0.1, 1.15], cloth: [-2.3, 1.3, -1.15], stub: [2.9, 1.27, -1.35], key: [-0.55, 1.33, -3.0] },
  },
  gallery: {
    key: ['#ffffff', 80, [0, 4.7, 1.5]], fill: ['#cfe0ea', '#3a444a', 1.0], accent: [['#fff2d8', 20, [0, 4.2, -3]], ['#9fd0ff', 8, [4.4, 3, 1]]],
    build(g) {
      shell(g, { floor: mat('#fff', { map: tex.wood('#59707a', '#34464e', [3, 3]), roughness: 0.3 }), wall: mat('#d5dfe4', { bumpMap: tex.grain([6, 3]) }), side: mat('#5b2a48'), ceil: '#eef3f5' }); skirting(g, mat('#f6f9fa'));
      say(frame(g, 1.9, 2.4, sunflower(), [0, 2.7, -4.92]), 'The sunflower. The paint is still wet, and the signature is spelled wrong.');
      const cols = [['#e8eef0', '#1f4fb0', '#b3202d', '#0b2529'], ['#123', '#8fc9b5', '#f2f6f6', '#c8104a'], ['#e0aa14', '#17693b', '#fff', '#0b2529'], ['#f6f9fa', '#6b3fa6', '#1f4fb0', '#111']];
      const L = ['“Traffic, Tuesday”. Oil on canvas, then on the artist.', '“My Mother Laughing”. She is not.', '“Field With Opinions”. Lent by a farmer.', '“Two Fish, Arguing”. Visitors take sides.']; [[-3.2, -4.92, 0], [3.2, -4.92, 0], [-5.42, -1.8, Math.PI / 2], [5.42, -1.8, -Math.PI / 2]].forEach(([x, z, r], i) => say(frame(g, 1.5, 1.7, abstract(20 + i, cols[i]), [x, 2.7, z], r, i % 2 === 0), L[i]));
      const b = group(g, [0, 0, -0.9]); add(b, slab(2.6, 0.28, 0.85, 0.12), mat('#23343a', { roughness: 0.5 }), [0, 0.7, 0]); for (const x of [-1, 1]) add(b, box(0.12, 0.6, 0.7), steel(), [x, 0.3, 0]); say(b, 'A bench for looking at paintings, or for resting from them.');
      const st = group(g, [-3.4, 0, -2.6]); add(st, box(0.95, 1.2, 0.95), mat('#f4f7f8'), [0, 0.6, 0]); add(st, tube([[-0.2, 1.2, 0], [0.35, 1.6, 0.2], [-0.3, 2, 0], [0.25, 2.4, -0.1], [0, 2.7, 0]], 0.13, 60), phys('#8b9aa3', { metalness: 1, roughness: 0.15 })); say(st, '“Tuba, Remembered”. Do not touch. People touch.');
      const ch = chair(g, [4.3, 0, -3.3], -0.7, black(), mat('#17693b')); say(ch, 'The guard’s chair. Well used, mostly lying down.');
      const ld = group(g, [1.9, 0, -4.1], -0.2), al = steel(); for (const s of [-1, 1]) { add(ld, cyl(0.04, 0.04, 2.9), al, [s * 0.3, 1.4, 0], [0.16, 0, s * 0.03]); add(ld, cyl(0.03, 0.03, 2.8), al, [s * 0.3, 1.4, 0.9], [-0.16, 0, 0]); } for (let i = 0; i < 7; i++) add(ld, box(0.6, 0.04, 0.12), al, [0, 0.35 + i * 0.38, -0.17 + i * 0.06]); say(ld, 'A ladder with yellow paint on the third step.');
      for (const x of [-0.8, 0.8]) { add(g, cyl(0.04, 0.04, 1), brass(), [x * 1.6, 0.5, -3.6]); add(g, lathe([[0, 0.05], [0.2, 0.03], [0.2, 0]]), brass(), [x * 1.6, 0, -3.6]); } add(g, tube([[-1.28, 0.95, -3.6], [0, 0.65, -3.6], [1.28, 0.95, -3.6]], 0.04), mat('#7d2440'));
    },
    spots: { fringe: [-0.75, 1.5, -4.75], sleeve: [1.55, 0.62, -3.75], pillow: [4.75, 0.17, -2.4], ferry: [0.7, 0.86, -0.75] },
  },
  train: {
    key: ['#ffdca3', 75, [0.4, 3.9, 1.6]], fill: ['#7d95b8', '#1c1a22', 0.8], accent: [['#ffc46b', 12, [-2.7, 2.6, -2.2]], ['#ffc46b', 12, [2.7, 2.6, -2.2]], ['#7fb4ff', 10, [0, 2.4, -3.6]]],
    build(g) {
      const wood = mat('#fff', { map: tex.wood('#5a2f25', '#2f1510', [2, 1]), roughness: 0.3 }), brs = brass(), vel = mat('#1d5a55', { roughness: 0.95 }), w = 7, d = 9, h = 4.2;
      shell(g, { floor: mat('#7d2440', { map: tex.tiles('#7d2440', '#6a1c35', [8, 10]), roughness: 1 }), wall: wood, side: wood, w, d, h, ceil: '#e8e2d2' });
      const win = nightWindow(g, [0, 2.4, -4.46], 2.6, 1.7); g.userData.sway = true; say(win, 'Fields, dark, one lamp. The train is not slowing down.');
      for (const s of [-1, 1]) { const b = group(g, [s * 2.6, 0, -1.9]); add(b, slab(1.5, 0.35, 4, 0.12), vel, [0, 0.75, 0]); add(b, box(1.4, 0.6, 3.9), wood, [0, 0.3, 0]); add(b, slab(0.3, 1.5, 4, 0.1), vel, [s * 0.65, 1.55, 0]); for (let i = -2; i <= 2; i++) for (const y of [1.3, 1.8]) add(b, ball(0.04), brs, [s * 0.48, y, i * 0.75]); add(b, ball(0.42), mat('#e9eef2', { roughness: 1 }), [0, 1.05, -1.5], [0, 0, 0], [1.1, 0.35, 0.75]); add(b, slab(1.35, 0.1, 1.7, 0.08), mat(s > 0 ? '#1f4fb0' : '#b3202d', { roughness: 1 }), [0, 0.98, 0.9]); say(b, s > 0 ? 'This bed has not been slept in. The pillow is only for show.' : 'Slept in, briefly, by somebody who snores.');
        for (const z of [-3.6, -1.9, -0.2]) add(g, tube([[s * 3.45, 3, z], [s * 2.6, 3, z], [s * 2.5, 3.1, z]], 0.03), brs); for (let i = 0; i < 4; i++) add(g, cyl(0.022, 0.022, 3.6), brs, [s * (3.3 - i * 0.24), 3.02, -1.9], [Math.PI / 2, 0, 0]);
        const l = group(g, [s * 3.35, 2.5, -4]); add(l, lathe([[0.1, 0.3], [0.2, 0], [0.22, 0]]), mat('#ffe7b8', { emissive: '#ffcf80', emissiveIntensity: 1.1, side: THREE.DoubleSide })); add(l, cyl(0.03, 0.03, 0.3), brs, [0, -0.1, 0]); }
      const lug = (x, y, z, c, a) => { const k = group(g, [x, y, z], a); add(k, slab(1.1, 0.42, 0.6, 0.08), mat(c, { roughness: 0.55 })); for (const q of [-0.3, 0.3]) add(k, box(0.06, 0.45, 0.63), mat('#2b1a12'), [q, 0, 0]); add(k, ring(0.12, 0.025, Math.PI), brs, [0, 0.02, 0.33]); return k; };
      say(lug(2.95, 3.28, -2.9, '#8a5a3a', 1.5), 'Viktor’s case. It is full of other people’s stamps.'); say(lug(-2.95, 3.28, -1.2, '#23343a', 1.6), 'Greta’s case. It weighs more than Greta.');
      const t = bench(g, [0, 0, -3.7], 1.3, 1.35, 0.85, wood); say(t, 'A folding table that has never once folded.'); mug(g, [-0.4, 1.41, -3.75], '#e9eef2'); book(g, 0.5, 0.12, 0.7, '#17693b', [0.35, 1.42, -3.7], 0.3);
      const s = group(g, [2.75, 0, 1.2], -1.2); add(s, box(0.95, 1.2, 0.8), mat('#2c3d44', { metalness: 0.6, roughness: 0.4 }), [0, 0.6, 0]); add(s, cyl(0.16, 0.16, 0.08), brs, [0, 0.75, 0.42], [Math.PI / 2, 0, 0]); add(s, box(0.05, 1.05, 0.75), mat('#22313a', { metalness: 0.6 }), [-0.75, 0.6, 0.65], [0, 0.7, 0]); say(s, 'The mail safe. Opened with a hairpin and some patience.');
    },
    spots: { felt: [-2.6, 3.13, -3.0], greyhair: [0.1, 1.45, -3.35], punch: [1.4, 0.06, -1.3], music: [-2.3, 1.04, -0.6] },
  },
  lighthouse: {
    key: ['#e6fff0', 70, [0, 4.6, 1]], fill: ['#5f93b8', '#0e1a22', 1.0], accent: [['#5dffa0', 40, [0, 2.6, -2.2]], ['#ffc46b', 9, [-3.6, 2.2, 0.8]]],
    build(g) {
      const w = 11; add(g, cyl(6, 6, 0.1, 48), mat('#fff', { map: tex.wood('#4b5d66', '#2a383f', [3, 3]), roughness: 0.6 }), [0, -0.05, 0]);
      const sky = canvasTex(1024, 256, (c) => { c.fillStyle = '#16384f'; c.fillRect(0, 0, 1024, 256); c.fillStyle = '#2c6076'; c.fillRect(0, 130, 1024, 20); c.fillStyle = '#0b2030'; c.fillRect(0, 150, 1024, 106); const r = rng(2); c.fillStyle = '#e8f4fa'; for (let i = 0; i < 160; i++) c.fillRect(r() * 1024, r() * 120, 1.5, 1.5); for (let i = 0; i < 11; i++) { const x = 250 + i * 52; c.fillStyle = '#07141d'; c.fillRect(x, 148, 34, 9); c.fillRect(x + 11, 138, 11, 11); c.fillStyle = '#ffd98a'; c.fillRect(x + 15, 141, 3, 3); } c.fillStyle = 'rgba(200,240,255,.12)'; for (let i = 0; i < 90; i++) c.fillRect(r() * 1024, 160 + r() * 90, 20 + r() * 40, 1.5); });
      const s = add(g, new THREE.CylinderGeometry(9, 9, 9, 48, 1, true), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide }), [0, 2.6, 0], [0, 2.2, 0]); s.castShadow = s.receiveShadow = false; say(s, 'Eleven ships, one field. The cows are being very polite about it.');
      const m = mat('#e9eff1', { roughness: 0.4 }); add(g, new THREE.CylinderGeometry(5.6, 5.6, 1.1, 48, 1, true), mat('#b3202d', { side: THREE.DoubleSide }), [0, 0.55, 0]); add(g, new THREE.TorusGeometry(5.6, 0.07, 8, 60), m, [0, 1.12, 0], [Math.PI / 2, 0, 0]); add(g, new THREE.TorusGeometry(5.6, 0.12, 8, 60), m, [0, 4.6, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; add(g, cyl(0.06, 0.06, 3.5), m, [Math.cos(a) * 5.6, 2.85, Math.sin(a) * 5.6]); } add(g, new THREE.ConeGeometry(6, 1.6, 40, 1, true), mat('#8c1521', { side: THREE.DoubleSide }), [0, 5.4, 0]).castShadow = false;
      const l = group(g, [0, 0, -2.2]); add(l, cyl(0.9, 1.1, 0.9), black(), [0, 0.45, 0]); add(l, cyl(0.95, 0.95, 0.08), brass(), [0, 0.95, 0]); const gl = phys('#d8fff0', { transparent: true, opacity: 0.28, roughness: 0.03, clearcoat: 1, side: THREE.DoubleSide }); for (let i = 0; i < 7; i++) add(l, new THREE.TorusGeometry(0.86 - Math.abs(i - 3) * 0.1, 0.09, 8, 40), gl, [0, 1.25 + i * 0.3, 0], [Math.PI / 2, 0, 0]).castShadow = false; add(l, ball(0.34), new THREE.MeshBasicMaterial({ color: '#7dffb0' }), [0, 2.1, 0]).castShadow = false; add(l, cyl(0.2, 0.3, 0.7), brass(), [0, 1.4, 0]); add(l, cyl(0.75, 0.6, 0.2), brass(), [0, 3.35, 0]); g.userData.spin = l; say(l, 'The great lamp, shining a cheerful and disastrous green.');
      say(crate(g, [-3.6, 0, -2.2], 0.95, 0.4), 'Old bulbs, all white, all working.'); say(crate(g, [-4, 0, -0.9], 0.75, -0.3), 'Tins of paint. Two colours, as promised.');
      const wd = mat('#6b4d38', { map: tex.wood('#6b4d38', '#3d2a1d', [2, 0.4]) }); say(bench(g, [3.4, 0, -1.9], 1.9, 1.2, 0.95, wd, -0.9), 'The keeper’s desk. The log says “Quiet” three hundred times.'); chair(g, [2.7, 0, -0.5], 2.4, black(), mat('#17693b')); book(g, 0.6, 0.1, 0.8, '#1f4fb0', [3.7, 1.27, -2.1], -0.6);
      const t = group(g, [-2.2, 0, -3.9]); add(t, cyl(0.06, 0.06, 1.5), steel(), [0, 0.75, 0]); add(t, cyl(0.12, 0.17, 1.1), brass(), [0, 1.65, 0], [1.3, 0.3, 0]); say(t, 'The telescope is pointed at the harbour bank, not the sea.');
      const r = group(g, [1.7, 0.1, -4.1]); for (let i = 0; i < 4; i++) add(r, new THREE.TorusGeometry(0.42 - i * 0.03, 0.07, 8, 28), mat('#c9b48a', { roughness: 1 }), [0, i * 0.11, 0], [Math.PI / 2, 0, i]); say(r, 'Rope. It smells of fish and patience.');
    },
    spots: { blonde: [0.55, 1.05, -1.5], cup: [3.0, 1.47, -1.6], receipt: [-1.7, 0.04, -1.0], postcard: [-3.4, 1.0, -1.95] },
  },
  rooftop: {
    key: ['#bcd8ff', 85, [3.5, 6.5, 2.5]], fill: ['#5a7fb0', '#121722', 1.1], accent: [['#ffb45e', 26, [-3.4, 2.4, -3]], ['#ff5a8a', 18, [3.6, 3, -4]]],
    build(g) {
      add(g, new THREE.PlaneGeometry(13, 11), mat('#fff', { map: tex.tiles('#5a6b73', '#52636b', [7, 6]), roughness: 0.35 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
      const city = canvasTex(2048, 512, (c) => { c.fillStyle = '#101f38'; c.fillRect(0, 0, 2048, 512); const r = rng(12); c.fillStyle = '#dcebff'; for (let i = 0; i < 240; i++) c.fillRect(r() * 2048, r() * 260, 1.6, 1.6); c.beginPath(); c.arc(1080, 90, 30, 0, 7); c.fill(); for (const [shade, base, hh] of [['#1b3050', 250, 190], ['#0d1a2d', 330, 170]]) for (let x = 0; x < 2048;) { const w = 40 + r() * 80, h = 60 + r() * hh; c.fillStyle = shade; c.fillRect(x, 512 - base * 0.5 - h, w, 512); for (let y = 512 - base * 0.5 - h + 10; y < 500; y += 15) for (let q = x + 7; q < x + w - 8; q += 13) if (r() > 0.62) { c.fillStyle = ['#ffd98a', '#ffc46b', '#cfe6ff'][Math.floor(r() * 3)]; c.fillRect(q, y, 6, 7); } x += w + 2; } });
      const s = add(g, new THREE.CylinderGeometry(14, 14, 13, 48, 1, true), new THREE.MeshBasicMaterial({ map: city, side: THREE.BackSide }), [0, 3.2, 0], [0, 2.6, 0]); s.castShadow = s.receiveShadow = false; say(s, 'The whole town. Six robberies, one author.');
      const w = mat('#7a3b34', { roughness: 0.95, bumpMap: tex.grain([12, 2]) }); for (const [x, z, r, l] of [[0, -4.8, 0, 12.4], [-6, 0, Math.PI / 2, 10], [6, 0, Math.PI / 2, 10]]) { add(g, box(l, 0.85, 0.3), w, [x, 0.42, z], [0, r, 0]); add(g, box(l + 0.1, 0.1, 0.42), mat('#c9d3d6'), [x, 0.9, z], [0, r, 0]); }
      say(piano(g, [0.3, 0, -1.7], -0.35), 'A concert grand with no keys. It looks surprised.');
      const n = group(g, [3.6, 0, -4.4]); for (const x of [-1.5, 1.5]) add(n, cyl(0.06, 0.06, 2.6), black(), [x, 1.3, 0]); const st = canvasTex(512, 160, (c) => { c.fillStyle = '#1a0f1c'; c.fillRect(0, 0, 512, 160); c.font = '120px Caprasimo'; c.textAlign = 'center'; c.fillStyle = '#ff7aa3'; c.fillText('Regal', 256, 118); }); add(n, box(3.3, 1.05, 0.12), new THREE.MeshBasicMaterial({ map: st }), [0, 2.9, 0]).castShadow = false; say(n, 'The hotel sign. The R flickers when it rains.');
      const h = group(g, [-3.9, 0, -3.3], 0.5); add(h, box(1.9, 2.7, 1.5), mat('#44565e'), [0, 1.35, 0]); add(h, box(1, 2, 0.06), mat('#17693b', { roughness: 0.4 }), [0, 1.05, 0.76]); add(h, ball(0.06), brass(), [0.36, 1, 0.82]); add(h, ball(0.13), new THREE.MeshBasicMaterial({ color: '#ffe0a0' }), [0, 2.35, 0.85]); say(h, 'The lift. A sign says two persons. Nobody mentioned pianos.');
      const t = group(g, [4.7, 0, -1.2]); add(t, cyl(0.85, 0.85, 1.6), mat('#6b4d38', { map: tex.wood('#6b4d38', '#3d2a1d', [3, 1]) }), [0, 1.7, 0]); add(t, new THREE.ConeGeometry(0.98, 0.6, 28), mat('#2c3d44'), [0, 2.8, 0]); for (let i = 0; i < 4; i++) add(t, cyl(0.05, 0.05, 0.95), black(), [Math.cos(i * 1.57 + 0.8) * 0.6, 0.47, Math.sin(i * 1.57 + 0.8) * 0.6]); say(t, 'The water tank. It hums in the key of D.');
      say(plant(g, [-4.7, 0, 0.4], 1.2, 9), 'Colette calls this the roof garden.'); chair(g, [-2.4, 0, 0.5], 0.7, black(), mat('#7d2440')); say(crate(g, [3.2, 0, 0.9], 0.8, 0.5), 'A crate marked “Piano, this way up”. It was not.');
      add(g, tube([[-5.8, 3.2, -4.6], [-2, 2.7, -4.7], [2, 3.3, -4.7]], 0.015), black()); for (let i = 0; i < 9; i++) add(g, ball(0.075, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd98a' : '#ff9ab8' }), [-5.4 + i * 0.82, 3.02 - Math.sin((i / 8) * 3.1) * 0.3, -4.62]).castShadow = false;
    },
    spots: { blackhair: [0.35, 1.5, -1.1], redwool: [2.75, 1.02, -4.55], fork: [-0.38, 0.8, 0.18], paper: [-2.4, 0.9, 0.55] },
  },
};
/** Places the evidence that has not been found yet and returns the pickable groups. */
export function placeEvidence(g, room, items) {
  return items.map(({ id }) => { const e = evidence(id), p = ROOMS[room].spots[id]; e.position.set(...p); e.rotation.y = id.length * 0.7; e.scale.setScalar(0.85); e.userData.evidence = id; g.add(e); return e; });
}
