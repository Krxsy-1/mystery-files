// A realistic character: model, skin, hair and face made by tools/human.py, brought to life here.
import * as THREE from 'three';
import { has, model, texture } from './assets.js';
import { smooth } from './kit.js';

/** Characters that have a realistic model. Everybody else still uses the drawn bust. */
export const REAL = Object.fromEntries(['otto', 'ada', 'viktor', 'colette', 'hugo', 'ngozi', 'percy', 'ingrid', 'tunde', 'rosa', 'bashir', 'greta'].map((id) => [id, { height: 0.2, scale: 0.98 }]));
const ready = new Map();
const IMAGES = ['skin', 'eye', 'lashes', 'teeth', 'tongue', 'brows', 'hair', 'tache', 'beard', 'hat', 'suit', 'glasses', 'scarf'].flatMap((n) => [`${n}_c`, `${n}_n`]);
export async function loadPerson(id) {
  if (!REAL[id] || ready.has(id)) return ready.get(id);
  const maps = {}, [scene] = await Promise.all([model(`people/${id}.glb`), ...IMAGES.filter((n) => has(`people/${id}_${n}.webp`)).map(async (n) => { maps[n] = await texture(`people/${id}_${n}.webp`, { srgb: n.endsWith('_c'), flipY: false }); })]);
  ready.set(id, { scene, maps }); return ready.get(id);
}
export const person = (id) => ready.get(id);
/** Lets the photo tool (tools/layers) dress a character that is not part of the game. */
export const bring = (id, data) => { REAL[id] = REAL.otto; ready.set(id, data); };
/** Takes everybody except one person off the graphics card. They go back on by themselves if they are met again. */
export function rest(except) { for (const [id, p] of ready) if (id !== except) for (const t of Object.values(p.maps)) t.dispose(); }

// Light bleeds a little past the edge of a shadow on skin, and turns red as it does.
function skinLight(m) {
  m.onBeforeCompile = (s) => {
    const c = THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'vec3 past = vec3( 0.30, 0.10, 0.05 ); vec3 soft = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + past ) / ( 1.0 + past ), 0.0, 1.0 ); reflectedLight.directDiffuse += soft * directLight.color * BRDF_Lambert( material.diffuseColor );');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', c);
  };
  m.customProgramCacheKey = () => 'skin'; return m;
}

export function buildPerson(id, look) {
  const { scene, maps: t } = ready.get(id), { height, scale } = REAL[id], root = new THREE.Group(), body = scene.clone(true), P = {}; root.add(body); body.position.y = height; body.scale.setScalar(scale);
  body.traverse((o) => { if (o.isMesh) { P[o.name || o.parent.name] = o; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.geometry = o.geometry.clone(); if (o.morphTargetInfluences) o.morphTargetInfluences = o.morphTargetInfluences.slice(); } });
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), strands = (map, o) => new THREE.MeshStandardMaterial({ map, roughness: 0.72, envMapIntensity: 0.6, alphaTest: 0.32, alphaToCoverage: true, side: THREE.DoubleSide, ...o });
  const M = {
    skin: skinLight(new THREE.MeshPhysicalMaterial({ map: t.skin_c || null, normalMap: t.skin_n, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.5, vertexColors: true, clearcoat: 0.12, clearcoatRoughness: 0.42, envMapIntensity: 0.8 })),
    eye: new THREE.MeshPhysicalMaterial({ map: t.eye_c || null, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, color: '#d9d4d0' }),
    lashes: strands(t.lashes_c, { alphaTest: 0.02, alphaToCoverage: false, transparent: true, depthWrite: false, opacity: 0.8 }), brows: strands(t.brows_c, { alphaTest: 0.12, alphaToCoverage: false, transparent: true, depthWrite: false }), tache: strands(t.tache_c || null, { alphaTest: 0.1, alphaToCoverage: false, transparent: true, depthWrite: false }),
    hair: strands(t.hair_c || null, { normalMap: t.hair_n || null, vertexColors: true }), teeth: std({ map: t.teeth_c || null, roughness: 0.28 }), tongue: std({ map: t.tongue_c || null, roughness: 0.4 }),
    beard: strands(t.beard_c || null, { normalMap: t.beard_n || null, alphaTest: 0.1, alphaToCoverage: false, transparent: true, depthWrite: true }), scarf: std({ map: t.scarf_c || null, normalMap: t.scarf_n || null, roughness: 0.95 }),
    glasses: new THREE.MeshPhysicalMaterial({ map: t.glasses_c || null, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide }),
    hat: std({ map: t.hat_c || null, normalMap: t.hat_n || null, roughness: 0.95, side: THREE.DoubleSide }), suit: std({ map: t.suit_c || null, normalMap: t.suit_n || null, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.9, side: THREE.DoubleSide }),
  };
  M.eyeL = M.eyeR = M.eye;
  for (const [k, o] of Object.entries(P)) { o.material = M[k]; o.userData.part = k; if (['lashes', 'brows', 'tache', 'beard', 'glasses'].includes(k)) o.castShadow = false; }
  // two bones: the chest stays, the head turns, and the skin of the neck stretches between them
  const still = new THREE.Bone(), neck = new THREE.Bone(), at = new THREE.Vector3(); root.add(still); still.add(neck); neck.position.set(0, -1.15, -0.3); root.updateMatrixWorld(true);
  for (const [k, o] of Object.entries(P)) {
    if (k === 'suit' || k === 'scarf') continue;
    if (k.startsWith('eye')) { const c = new THREE.Group(); root.add(c); new THREE.Box3().setFromObject(o).getCenter(c.position); c.updateMatrixWorld(true); c.attach(o); neck.attach(c); P[k] = c; continue; }
    if (k !== 'skin') { neck.attach(o); continue; }
    const g = o.geometry, n = g.attributes.position.count, idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const w = smooth(-1.32, -0.78, at.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld).y); idx[i * 4 + 1] = 1; wt[i * 4] = 1 - w; wt[i * 4 + 1] = w; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(wt, 4));
    const q = new THREE.SkinnedMesh(g, o.material); q.name = q.userData.part = 'skin'; q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.morphTargetDictionary = o.morphTargetDictionary; q.morphTargetInfluences = o.morphTargetInfluences.slice();
    o.parent.add(q); q.position.copy(o.position); q.quaternion.copy(o.quaternion); q.scale.copy(o.scale); o.parent.remove(o); q.updateMatrixWorld(true); q.bind(new THREE.Skeleton([still, neck])); P.skin = q;
  }

  const faces = Object.values(P).filter((o) => o.morphTargetDictionary), set = (k, v) => { for (const o of faces) { const i = o.morphTargetDictionary[k]; if (i !== undefined) o.morphTargetInfluences[i] = v; } };
  const seed = (look.name?.length || 3) * 1.7, rest = [0, 0.18, 0, 0.1][look.mouth || 0];
  root.userData.live = (time, { talk = 0, stress = 0, gx = 0, gy = 0 } = {}) => {
    const b = (time * (1 + stress * 0.8) + seed) % 3.9, blink = b < 0.17 ? Math.sin((b / 0.17) * Math.PI) : 0, slow = Math.sin(time * 0.31 + seed);
    const dart = stress > 0.5 ? Math.sign(Math.sin(time * 2.3)) * 0.22 * smooth(0.2, 0.6, Math.abs(Math.sin(time * 2.3))) : slow > 0.72 ? 0.16 : 0;
    for (const s of ['eyeL', 'eyeR']) { P[s].rotation.y = gx * 0.32 + dart; P[s].rotation.x = -gy * 0.18; }
    const beat = Math.sin(time * 13.1) * 0.5 + Math.sin(time * 8.3 + 1) * 0.35 + Math.sin(time * 19.7) * 0.15, open = talk * Math.max(0, 0.42 + beat * 0.55);
    set('blinkL', Math.min(1, blink + 0.08)); set('blinkR', Math.min(1, blink + 0.08)); set('jaw', open * 0.42 + stress * 0.03); set('pucker', talk * Math.max(0, Math.sin(time * 5.1)) * 0.35); set('stretch', talk * Math.max(0, -Math.sin(time * 5.1)) * 0.3 + stress * 0.25);
    set('press', (1 - talk) * (0.3 + stress * 0.5)); set('frown', rest + stress * 0.3); set('smile', (1 - stress) * (look.mouth === 0 ? 0.22 : 0.04)); set('browUp', stress * 0.55 + talk * Math.max(0, Math.sin(time * 1.9)) * 0.22); set('browDown', (1 - stress) * [0.1, 0.38, 0][look.brow || 0]); set('wide', stress * 0.4 * (1 - blink)); set('squint', (1 - stress) * 0.16); set('sneer', stress * 0.14);
    neck.rotation.set(-gy * 0.05 + Math.sin(time * 0.9) * 0.012 + talk * Math.sin(time * 4.6) * 0.022 + stress * 0.05, gx * 0.13 + Math.sin(time * 0.43 + seed) * 0.035, slow * 0.022 + stress * Math.sin(time * 21) * 0.004);
    root.position.y = Math.sin(time * 1.4) * 0.008;
  };
  root.userData.live(1); return root;
}
