// Photographs one person in layers: face, clothes, hair, beard, glasses, hats. Each layer only holds what the camera would really see of it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bring, buildPerson } from '../../src/three/person.js';

const COATS = ['red', 'blue', 'green', 'yellow'], HAIR = ['black', 'ginger', 'blonde', 'grey'], NECK = { a: 'none', b: 'tie', c: 'bow', d: 'scarf' }, HAT = { a: 'none', b: 'cap', c: 'fedora', d: 'beanie' };
const W = 240, H = 269, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(2); r.setSize(W, H, false); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.86;
const sc = new THREE.Scene(), p = new THREE.PMREMGenerator(r); sc.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.4;
const key = new THREE.DirectionalLight('#fff1df', 2.1); key.position.set(-3, 3.5, 5); const rim = new THREE.DirectionalLight('#a9d4ff', 2.4); rim.position.set(4, 2, -2.5); sc.add(key, rim);
const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 50); cam.position.set(0, -0.1, 11.2); cam.lookAt(0, -0.42, 0);
const tex = async (f, srgb) => { const a = await fetch('/' + f); if (!a.ok || !a.headers.get('content-type')?.startsWith('image')) return null; const t = await new THREE.TextureLoader().loadAsync('/' + f); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const PARTS = ['skin', 'eye', 'lashes', 'teeth', 'tongue', 'brows', 'hair', 'tache', 'beard', 'hat', 'suit', 'glasses', 'scarf'];

window.shoot = async (who, sex) => {
  const out = {};
  for (const l of 'abcd') {
    const n = who + l, scene = (await new GLTFLoader().loadAsync(`/${n}_raw.glb`)).scene, maps = {};
    for (const k of PARTS) for (const s of ['c', 'n']) { const t = await tex(`${n}_${k}_${s}.webp`, s === 'c'); if (t) maps[`${k}_${s}`] = t; }
    for (let i = 0; i < 4; i++) {
      const m = { ...maps, suit_c: await tex(`${n}_${COATS[i]}_suit_c.webp`, true) }; for (const k of ['hair', 'tache', 'beard', 'brows']) if (maps[k + '_c']) { m[k + '_c'] = await tex(`${n}_${HAIR[i]}_${k}_c.webp`, true); if (!m[k + '_c']) throw new Error(`${n} has no ${HAIR[i]} ${k}`); }
      if (!m.suit_c) throw new Error(`${n} has no ${COATS[i]} coat`);
      bring(n, { scene, maps: m }); const b = buildPerson(n, { name: 'x', mouth: 1, brow: 0 }); b.rotation.y = -0.16; sc.add(b); b.updateMatrixWorld(true);
      // `show` is photographed; `hide` blocks the view without appearing
      const snap = (show, hide = []) => { b.traverse((o) => { const k = o.userData.part?.replace(/^eye.$/, 'eye'); if (!k) return; const on = show.includes(k); o.visible = on || hide.includes(k); o.material.colorWrite = on; o.renderOrder = on ? 1 : 0; }); r.render(sc, cam); return r.domElement.toDataURL('image/png'); };
      if (l === 'a' && !i) { out.face = snap(['skin', 'eye', 'lashes', 'teeth', 'tongue']); out['eyes-glasses'] = snap(['glasses'], ['skin']); }
      if (l === 'b' && !i) out['eyes-sunglasses'] = snap(['glasses'], ['skin']);
      if (l !== 'a' && !i) out[`hat-${HAT[l]}`] = snap(['hat'], ['skin', 'hair']);
      out[`coat-${NECK[l]}-${COATS[i]}`] = snap(['suit', 'scarf'], ['skin']);
      out[`hair-${HAT[l]}-${HAIR[i]}`] = snap(['hair', 'brows'], ['skin', 'suit', 'scarf', 'hat']);
      if (sex === 'm' && l === 'a') out[`face-beard-${HAIR[i]}`] = snap(['beard'], ['skin']);
      if (sex === 'm' && l === 'b') out[`face-moustache-${HAIR[i]}`] = snap(['tache'], ['skin']);
      sc.remove(b);
    }
  }
  return out;
};
