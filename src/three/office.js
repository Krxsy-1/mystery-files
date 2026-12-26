// The detective's office. The model and its light are made in Blender (see tools/office.py); only the lamp's beam is live.
import * as THREE from 'three';
import info from '../assets/office/office.json';
import { hdr, model, texture } from './assets.js';

const WINDOW = { x: 1.5, y: 7.6, z: -22.95, w: 21.4, h: 16.4 };
export const LAMP = new THREE.Vector3(-5.3, 2.75, -1.95);

/** Fetches everything the office needs. Safe to call early, while the opening plays. */
export async function loadOffice() {
  const sets = [...new Set(Object.values(info.materials).map((m) => m.set))], maps = {};
  const [scene, env, sky, ...rest] = await Promise.all([
    model('office/office.glb'), hdr('office/env.hdr'), texture('office/skyline.webp', { srgb: true, repeat: false }),
    ...['desk', 'room'].flatMap((p) => ['on', 'off'].map((k) => texture(`office/${p}_${k}.webp`, { srgb: true, repeat: false, flipY: false }))),
    ...sets.flatMap((s) => ['c', 'n', 'r'].map(async (k) => { maps[s + k] = await texture(`office/${s}_${k}.webp`, { srgb: k === 'c', flipY: false }); })),
  ]);
  const [deskOn, deskOff, roomOn, roomOff] = rest;
  return { scene, env, sky, maps, light: { desk: [deskOff, deskOn], room: [roomOff, roomOn] } };
}

/** A photographic material from one of the office texture sets. */
export function surface(maps, name, extra = {}) {
  const { set, tint, metal } = info.materials[name];
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(...tint), map: maps[set + 'c'], normalMap: maps[set + 'n'], roughnessMap: maps[set + 'r'], metalness: metal, ...extra });
}
// Baked light already holds the room's bounce light, so the environment only adds reflections, dimmed in dark corners.
function baked(material, map, range) {
  Object.assign(material, { lightMap: map, lightMapIntensity: range * Math.PI });
  map.channel = 1;
  material.onBeforeCompile = (s) => {
    const chunk = THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= .*;/, '').replace(/(#if defined\( USE_ENVMAP \) && defined\( RE_IndirectSpecular \))/, 'float shade = 1.0;\n#ifdef USE_LIGHTMAP\n shade = clamp( dot( lightMapIrradiance, vec3( 0.33 ) ) * 1.6, 0.04, 1.0 ) * 0.6;\n#endif\n$1');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', chunk + '\nradiance *= shade;');
  };
  material.customProgramCacheKey = () => 'baked';
  return material;
}

/** Rain on the glass: the city seen through fine mist, with drops that sit, gather and run. */
function rainyWindow(sky) {
  const m = new THREE.ShaderMaterial({
    uniforms: { sky: { value: sky }, time: { value: 0 }, flash: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 dir; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); dir = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform sampler2D sky; uniform float time, flash; varying vec2 vUv; varying vec3 dir;
      vec3 h3(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
      // still beads: xy is the bend in the glass, z is how clear the spot is
      vec3 beads(vec2 p, float grow){ vec2 c = floor(p), f = fract(p) - .5; vec3 r = h3(c); vec2 d = f - (r.xy - .5) * .6; float s = mix(.06, .24, r.z * r.z), life = fract(r.x * 7. + time * grow); float a = smoothstep(s, s * .35, length(d)) * smoothstep(0., .08, life) * smoothstep(1., .82, life); return vec3(d / s * a, a); }
      // running drops with the trail they wipe clear
      vec3 runs(vec2 p, float speed){
        vec2 g = vec2(1., .22); vec2 q = p * g; float col = floor(q.x); vec3 k = h3(vec2(col, 7.)); q.y += time * speed * (.55 + k.y) + k.x * 9.; vec2 c = vec2(col, floor(q.y)); vec3 r = h3(c); if (r.z < .45) return vec3(0.);
        vec2 f = vec2(fract(q.x) - .5, fract(q.y)); float t = fract(time * .11 + r.x); float y = .72 - .5 * (t + .06 * sin(t * 31.)); float x = (r.x - .5) * .5 + .05 * sin(p.y * 2.3 + r.y * 6.);
        vec2 d = vec2(f.x - x, (f.y - y) / g.y); float a = smoothstep(.13, .05, length(d * vec2(1., .72))); float trail = smoothstep(.07, .02, abs(f.x - x)) * step(y, f.y) * smoothstep(1., y, f.y); return vec3(d * 7. * a, max(a, trail * .8)); }
      void main(){
        vec2 p = vUv * vec2(${WINDOW.w.toFixed(1)}, ${WINDOW.h.toFixed(1)});
        vec3 a = beads(p * 3.1, .03), b = beads(p * 6.3 + 9., .05), c = runs(p * 1.15, .16), e = runs(p * 1.9 + 31., .22);
        vec2 bend = a.xy * .9 + b.xy * .5 + c.xy + e.xy * .7; float clear = clamp(a.z + b.z * .6 + c.z + e.z, 0., 1.);
        vec2 uv = vec2(.5 + dir.x / -dir.z * .62, .50 + dir.y / -dir.z * .93) - bend * .055;
        vec3 col = texture2D(sky, uv, mix(1.9, .2, clear)).rgb;
        col = mix(col * .30 + vec3(.006,.009,.014), col * .62, clear) * mix(vec3(1.), vec3(1.25,.92,.62), smoothstep(.12, .5, col.r)) + flash * vec3(.55,.65,.8) * (.4 + .6 * vUv.y);
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.w, WINDOW.h), m); g.position.set(WINDOW.x, WINDOW.y, WINDOW.z - .35); return g;
}
const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const r = Math.hypot((i % 128) - 63.5, Math.floor(i / 128) - 63.5) / 64, v = Math.max(0, 1 - r) ** 2.6 * 255; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); };

export function buildOffice(scene, data, envMap) {
  const root = new THREE.Group(), byName = {}; root.add(data.scene); scene.add(root); scene.environment = envMap; scene.background = new THREE.Color('#050607');
  const lit = [];
  data.scene.traverse((o) => {
    if (!o.isMesh) return; const part = o.material.name === 'shade' ? 'shade' : ['desk', 'room'].find((p) => { let q = o; while (q) { if (q.name === p) return true; q = q.parent; } return false; });
    if (part === 'shade') { byName.shade = o; return; }
    const m = baked(surface(data.maps, o.material.name), data.light[part][1], info.light[part]); if (o.material.name === 'coffee') m.roughness = 0.08; o.material = m; lit.push([m, part]); o.receiveShadow = part === 'desk' || o.material.name === 'floor'; o.castShadow = part === 'desk';
  });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#06301c', roughness: 0.09, clearcoat: 1, side: THREE.DoubleSide, emissive: '#0b7a41', emissiveIntensity: 1 });
  // lit from inside: brightest where the glass faces you and near the tube, dark at the rim
  glass.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <project_vertex>', '#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <emissivemap_fragment>', 'float face = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition))); totalEmissiveRadiance *= (.12 + 1.15 * pow(face, 2.2)) * (1. - .75 * pow(abs(vAt.x - (-5.3)) / 1.36, 3.)) * smoothstep(3.35, 2.45, vAt.y) * vec3(1. + .6 * face, 1., 1.);'); }; byName.shade.material = glass; byName.shade.castShadow = false;
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.7, 6, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 6.4, 3.6) })); bulb.rotation.z = Math.PI / 2; bulb.position.copy(LAMP).y -= 0.1; scene.add(bulb);
  const beam = new THREE.SpotLight('#ffbe74', 0, 40, 1.25, 0.65, 2); beam.position.copy(LAMP); beam.target.position.set(-3.7, 0, -0.3); beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); beam.shadow.camera.near = 0.6; beam.shadow.camera.far = 22; beam.shadow.bias = -0.0006; beam.shadow.normalBias = 0.03; beam.shadow.radius = 5; scene.add(beam, beam.target);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ffb870', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.2 })); glow.scale.setScalar(9); glow.position.copy(LAMP).y -= 0.2; scene.add(glow);
  // a soft fill for objects added by the game, which have no baked light of their own
  const pane = rainyWindow(data.sky); scene.add(pane);
  const state = { on: true, level: 1, nextFlash: 14, flash: 0 };
  const apply = () => { const k = state.level; beam.intensity = 430 * k; glass.emissiveIntensity = 0.9 * k; bulb.material.color.setRGB(0.05 + 9 * k, 0.05 + 6.4 * k, 0.04 + 3.6 * k); glow.material.opacity = 0.2 * k; bulb.visible = true; };
  apply();
  return {
    root, extras: [bulb, glow], pane,
    setLamp(on) { state.on = on; state.level = on ? 1 : 0; for (const [m, p] of lit) { const t = data.light[p][on ? 1 : 0]; t.channel = 1; m.lightMap = t; } apply(); },
    get lamp() { return state.on; },
    /** Returns true at the moment lightning strikes, so the sound can follow it. */
    live(t, dt, still) {
      pane.material.uniforms.time.value = still ? 40 : t; if (still) return false; let struck = false;
      state.nextFlash -= dt / 1000; if (state.nextFlash < 0) { state.nextFlash = 22 + Math.random() * 30; state.flash = 1; struck = true; }
      state.flash *= Math.exp(-dt / 170); pane.material.uniforms.flash.value = state.flash * (0.6 + 0.4 * Math.sin(t * 60)); return struck;
    },
  };
}

/** Film finish drawn over the picture: darker corners and fine grain. One extra draw, no extra buffers. */
export function makeGrade() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true, uniforms: { time: { value: 0 }, size: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'varying vec2 v; uniform float time; uniform vec2 size; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } void main(){ vec2 d = (v - .5) * vec2(1.05, .9); float k = 1. - smoothstep(.28, .82, length(d)) * .55; float g = 1. + (h(floor(v * size) + floor(time * 18.) * 17.3) - .5) * .085; gl_FragColor = vec4(vec3(k * g), 1.); }' });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; const s = new THREE.Scene(), c = new THREE.Camera(); s.add(q); return { scene: s, cam: c, m };
}
