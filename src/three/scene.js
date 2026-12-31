// The crime scenes. Each room and its light are made in Blender (tools/scenes.py), so a room costs about as much to draw as a photo.
import * as THREE from 'three';
import { hdr, model, texture } from './assets.js';
import { canvasTex } from './kit.js';

const infos = import.meta.glob('../assets/scenes/*.json', { eager: true, import: 'default' });
const info = (id) => infos[`../assets/scenes/${id}.json`];
// textures the office already brings
const OFFICE = new Set(['walnut', 'floor', 'leather', 'rug', 'paper', 'metal', 'cork']);
const file = (set, k) => `${OFFICE.has(set) ? 'office' : 'scenes'}/${set}_${k}.webp`;
const ready = new Map();

export const sceneReady = (id) => ready.has(id);
export async function loadScene(id) {
  if (ready.has(id)) return ready.get(id);
  const I = info(id), maps = {}, sets = [...new Set(Object.values(I.materials).map((m) => m.set))];
  const [scene, light, env, sky] = await Promise.all([model(`scenes/${id}.glb`), texture(`scenes/${id}_light.webp`, { srgb: true, repeat: false, flipY: false }), hdr(`scenes/${id}_env.hdr`), texture('office/skyline.webp', { srgb: true, repeat: false }),
    ...sets.flatMap((s) => ['c', 'n', 'r'].map(async (k) => { maps[s + k] = await texture(file(s, k), { srgb: k === 'c', flipY: false }); }))]);
  light.channel = 1; ready.set(id, { scene, light, env, sky, maps, I }); return ready.get(id);
}
/** Takes every scene except one off the graphics card. The files stay, so going back is instant. */
export function restScenes(except) {
  for (const [id, d] of ready) { if (id === except) continue; d.light.dispose(); d.scene.traverse((o) => o.geometry?.dispose()); for (const [k, t] of Object.entries(d.maps)) if (!OFFICE.has(k.slice(0, -1))) t.dispose(); }
}

/** A torch in the detective's hand. It shines where the finger or mouse is, worked out on screen, so it costs almost nothing. */
export const torch = { uTorch: { value: new THREE.Vector4(0, 0, 1, 0) }, uDim: { value: 1 } };
const TORCH = `
  vec2 beamAt = ( gl_FragCoord.xy - uTorch.xy ) / uTorch.z; float beamR = length( beamAt ); float beam = smoothstep( 1.0, 0.25, beamR ) * 0.75 + smoothstep( 0.42, 0.0, beamR ) * 0.9; vec3 toEye = normalize( vViewPosition );
  float facing = max( dot( normal, toEye ), 0.0 ), far = dot( vViewPosition, vViewPosition ); vec3 lit = vec3( 1.0, 0.95, 0.84 ) * uTorch.w * beam / ( 1.0 + far * 0.035 );
  reflectedLight.directDiffuse = diffuseColor.rgb * lit * ( 0.25 + 0.75 * facing ) * 1.15; reflectedLight.directSpecular = lit * pow( facing, mix( 60.0, 6.0, roughnessFactor ) ) * mix( 0.12, 0.9, metalnessFactor );
`;
/** The room's light is already in the light map, so live lamps only touch the evidence, and the surroundings only add shine. */
function baked(m, map, range, floor = 0) {
  Object.assign(m, { lightMap: map, lightMapIntensity: range * Math.PI });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, torch); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uTorch; uniform float uDim;');
    const chunk = THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', '').replace(/(#if defined\( USE_ENVMAP \) && defined\( RE_IndirectSpecular \))/, 'float shade = clamp( dot( lightMapIrradiance, vec3( 0.33 ) ) * 1.4, 0.05, 1.0 );\n$1');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + TORCH).replace('#include <lights_fragment_maps>', chunk + `\n${floor ? `irradiance = max( irradiance, vec3( ${floor.toFixed(2)} ) );` : ''} irradiance *= uDim; radiance *= shade * uDim;`);
  };
  m.customProgramCacheKey = () => 'scene' + floor;
  return m;
}
/** Early morning over the compound wall. */
const dawn = () => canvasTex(1024, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h * 0.56); for (const [k, c] of [[0, '#1c2a44'], [0.45, '#3d5473'], [0.75, '#8e8f9d'], [0.92, '#d9a184'], [1, '#eab488']]) s.addColorStop(k, c); g.fillStyle = s; g.fillRect(0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), n = (x, y) => { let v = 0, a = 0.5; for (let o = 0; o < 5; o++) { const f = 2 ** o, X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y), u = X - i, t = Y - j, per = 8 * f, r = (p, q) => { const z = Math.sin(((p % per) + per) % per * 127.1 + q * 311.7 + o * 17) * 43758.5; return z - Math.floor(z); }, e = (k) => k * k * (3 - 2 * k), U = e(u), T = e(t); v += a * ((r(i, j) * (1 - U) + r(i + 1, j) * U) * (1 - T) + (r(i, j + 1) * (1 - U) + r(i + 1, j + 1) * U) * T); a *= 0.5; } return v; };
  for (let y = 0; y < h * 0.56; y++) for (let x = 0; x < w; x++) { const c = Math.max(0, n((x / w) * 8, (y / h) * 26) - 0.46) * 2.1, i = (y * w + x) * 4, low = y / (h * 0.56); d.data[i] += c * (90 + 80 * low); d.data[i + 1] += c * (70 + 20 * low); d.data[i + 2] += c * (80 - 40 * low); }
  g.putImageData(d, 0, 0);
});

export function buildScene(root, id, renderer, scene) {
  const { scene: model3d, light, env, sky, maps, I } = ready.get(id), p = new THREE.PMREMGenerator(renderer), envTarget = p.fromEquirectangular(env); p.dispose();
  scene.environment = envTarget.texture; scene.background = new THREE.Color('#05070a'); scene.userData.film = true; scene.userData.exposure = I.exposure;
  const made = {}, movers = {}; torch.uTorch.value.w = 0; torch.uDim.value = 1;
  // coloured bulbs are held back, or they would burn out to white
  const surface = (n, part) => (made[n + (part ? '*' : '')] ??= I.glow[n]
    ? new THREE.MeshBasicMaterial({ color: new THREE.Color(...I.glow[n].slice(0, 3)).multiplyScalar(Math.min(...I.glow[n].slice(0, 3)) < 0.35 ? 1.1 : I.glow[n][3]) })
    : baked(new THREE.MeshStandardMaterial({ color: new THREE.Color(...I.materials[n].tint), map: maps[I.materials[n].set + 'c'], normalMap: maps[I.materials[n].set + 'n'], roughnessMap: maps[I.materials[n].set + 'r'], metalness: I.materials[n].metal, envMap: envTarget.texture, envMapIntensity: I.materials[n].metal > 0.5 ? 3 : 1.6, normalScale: new THREE.Vector2(1, 1).multiplyScalar(I.materials[n].set === 'metal' ? 0.3 : 1) }), light, I.range, part ? 0.5 : 0));
  // the model is shared between visits: only its materials belong to this one
  model3d.traverse((o) => { if (o.isMesh) { const n = o.userData.surface ??= o.material.name; let part = o; while (part && !I.movers?.[part.name]) part = part.parent; const q = new THREE.Mesh(o.geometry, surface(n, part)); o.updateWorldMatrix(true, false); q.applyMatrix4(o.matrixWorld); q.userData.keep = true; if (!part) return void root.add(q); const at = I.movers[part.name], g = (movers[part.name] ??= new THREE.Group()); g.position.set(...at); g.userData.home = g.position.clone(); g.userData.part = part.name; root.add(g); q.position.sub(g.position); g.add(q); } });
  root.userData.movers = movers;
  for (const { p: at, w, h, r } of I.windows) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sky, color: new THREE.Color(0.2, 0.21, 0.28) })), uv = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, 0.36 + uv.getX(i) * 0.13 * w, 0.3 + uv.getY(i) * 0.22 * h); m.position.set(...at); m.rotation.y = r; root.add(m); }
  if (id === 'compound') { const m = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 24), new THREE.MeshBasicMaterial({ map: dawn(), side: THREE.BackSide, depthWrite: false })); m.rotation.y = 1.2; m.position.y = -3; m.userData.ghost = true; root.add(m); }
  // one soft lamp for the evidence, so small things read clearly
  const l = new THREE.PointLight('#fff1dc', 9, 14, 1.6); l.position.set(0, 4.2, 1.6); scene.add(l); root.userData.lamp = l;
  const size = (b) => b.hi.reduce((a, v, i) => a * (v - b.lo[i] + 0.1), 1), boxes = [...I.say].sort((a, b) => size(a) - size(b));
  root.userData.say = (q) => boxes.find((b) => ['x', 'y', 'z'].every((k, i) => q[k] > b.lo[i] - 0.06 && q[k] < b.hi[i] + 0.06))?.t;
  scene.userData.free = () => envTarget.dispose();
}
/** Only if a scene's files cannot be fetched: four walls, so the case can still be solved. */
export function plainScene(root, id, renderer, scene) {
  scene.background = new THREE.Color('#0b1114'); const m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }), f = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), m('#4d5150')), w = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), m('#33433e')); f.rotation.x = -Math.PI / 2; w.position.set(0, 3, -5); root.add(f, w);
  scene.add(new THREE.HemisphereLight('#cfdbe0', '#20282a', 1.6)); const l = new THREE.PointLight('#ffe2b8', 40, 16, 1.6); l.position.set(0, 4.4, 0); scene.add(l);
}
