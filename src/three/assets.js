// Loads and keeps the 3D files. Each file is fetched once, however often a scene asks for it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const files = import.meta.glob('../assets/**/*.{webp,glb,hdr}', { eager: true, query: '?url', import: 'default' });
export const url = (name) => { const u = files[`../assets/${name}`]; if (!u) throw new Error(`Missing file: ${name}`); return u; };
export const has = (name) => `../assets/${name}` in files;
const kept = new Map();
const once = (key, make) => { if (!kept.has(key)) kept.set(key, make().catch((e) => { kept.delete(key); throw e; })); return kept.get(key); };

export const texture = (name, { srgb = false, repeat = true, flipY = true } = {}) => once(name, async () => {
  const t = await new THREE.TextureLoader().loadAsync(url(name));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.flipY = flipY; t.anisotropy = 8; t.userData.shared = true; return t;
});
export const model = (name) => once(name, async () => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); return (await l.loadAsync(url(name))).scene; });
export const hdr = (name) => once(name, async () => { const t = await new HDRLoader().loadAsync(url(name)); t.mapping = THREE.EquirectangularReflectionMapping; t.userData.shared = true; return t; });
