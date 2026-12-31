// Where the evidence lies in each scene, and the few things that carry words. The rooms themselves come from tools/scenes.py.
import * as THREE from 'three';
import { add, canvasTex, group } from './kit.js';
import { evidence, fridgeLog } from './props.js';

const F = '"Asap Condensed", sans-serif';
/** A flat picture that gives its own light, such as a screen, or one that takes none, such as print on a board. */
const picture = (g, w, h, px, draw, pos, rot = [0, 0, 0], glow = 1) => { const m = add(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(px, Math.round((px * h) / w), draw), color: new THREE.Color(glow, glow, glow), transparent: true }), pos, rot); m.castShadow = false; return m; };

export const ROOMS = {
  parlour: {
    live: (g) => picture(g, 2.39, 1.34, 512, (c, w, h) => { c.fillStyle = '#0d1a52'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9eeff'; c.textAlign = 'center'; c.font = '54px Gloock'; c.fillText('No signal', w / 2, h / 2 + 16); }, [5.3, 2.55, -1.1], [0, -Math.PI / 2, 0], 1.3),
    spots: { hair: [1.38, 0.96, -2.3], captag: [-0.2, 0.05, -0.5], suya: [-1.08, 0.8, -1.72], charger: [4.72, 1.14, -7.55] },
  },
  kitchen: {
    live: (g) => { const m = add(g, new THREE.PlaneGeometry(0.72, 0.25), new THREE.MeshBasicMaterial({ map: fridgeLog(), color: new THREE.Color(1.3, 1.3, 1.3) }), [-3.512, 4.212, -3.452], [0, 0.12, 0]); m.castShadow = false; picture(g, 0.4, 0.13, 256, (c, w, h) => { c.fillStyle = '#7a1a2a'; c.font = '64px Gloock'; c.textAlign = 'center'; c.fillText('NGOZI', w / 2, h - 18); }, [-3.27, 2.57, -3.72], [-0.7, 0.12, 0.06], 0.5); return picture(g, 0.5, 0.27, 256, (c, w, h) => { c.fillStyle = '#eef0ec'; c.textAlign = 'center'; c.font = `700 40px ${F}`; c.fillText('STAFF ONLY', w / 2, 62); c.font = `600 30px ${F}`; c.fillText('Even you, Percy', w / 2, 104); }, [4.98, 3.05, -4.94], [0, 0, 0], 0.45); },
    // spot: x, y, z, how far it is turned, its size, then what must be open first
    spots: { cbutton: [1.93, 1.41, -0.42, 0.5, 0.2, 'wrap'], cfridge: [-3.5, 4.2, -3.4, 0, 0.3], ccloth: [1.25, 1.68, -3.88, 0.6, 0.42, 'potlid'], cset: [2.8, 1.02, -5.72, 0.35, 0.5, 'cold'], cglass: [3.2, 1.01, -5.62, 0, 0.62, 'cold'], ckey: [-0.62, 1.555, -1.02, -0.5, 0.42], cnote: [-0.28, 1.16, -0.62, 0.25, 0.62, 'drawer'], cgate: [4.42, 1.56, -0.62, -1.25, 0.72] },
    // where the detective can step up to: the eye, what it looks at, how wide it sees, and the part of the room that brings you there
    stations: {
      fridge: { eye: [-2.85, 3.3, -0.55], look: [-3.45, 3.42, -4.1], span: 47, lo: [-4.7, 0, -5], hi: [-0.95, 4.7, -3.3] }, bin: { eye: [1.75, 3.35, 1.0], look: [1.82, 1.45, -0.42], span: 34, lo: [1.05, 0, -1.1], hi: [2.5, 2.2, 0.4] },
      stove: { eye: [1.2, 3.55, -2.1], look: [1.15, 1.75, -3.85], span: 46, lo: [-0.95, 0, -5], hi: [1.75, 5, -3.4] }, cold: { eye: [3.35, 2.6, -1.9], look: [3.45, 1.6, -5.2], span: 40, lo: [2.5, 0, -8], hi: [4.95, 4.1, -4.5] },
      pass: { eye: [-0.35, 3.1, 0.75], look: [-0.45, 1.3, -1.0], span: 46, lo: [-2.8, 0, -2.2], hi: [0.7, 2.4, -0.4] }, wash: { eye: [3.2, 2.85, -1.0], look: [4.55, 1.55, -0.95], span: 46, lo: [4.0, 0, -3], hi: [5.6, 4, 1.2] },
    },
    // parts that open: turn is about the hinge, slide is a move. `shut` is how they are found.
    movers: {
      fridge: { at: 'fridge', axis: 'y', shut: -2.3, open: 0, closed: -2.72, sound: 'door', line: 'A light that should not still be on. The nylon says NGOZI. It is empty.' },
      boxlid: { at: 'bin', axis: 'x', yaw: 0.35, shut: 0, open: -2.0, sound: 'card', line: 'Bones and greasy paper. Even the soft ones are gone.' }, wrap: { at: 'bin', after: 'boxlid', slide: [-0.95, 0.1, 0.35], sound: 'paper', line: 'There is something small under the paper.' },
      potlid: { at: 'stove', slide: [-0.92, -0.16, 0], sound: 'metal', line: 'That is not stew.' }, cold: { at: 'cold', axis: 'y', shut: 0, open: 1.42, sound: 'door', line: 'A chair and a blanket. Somebody was living in here.' }, drawer: { at: 'pass', slide: [0.04, 0, 0.64], sound: 'metal', line: 'Forks, a knife and an envelope that does not belong here.' },
    },
  },
  laundry: {
    spots: { gingerhair: [-4.42, 1.4, -3.9], hatring: [1.32, 1.59, -3.86], gatebook: [-2.95, 1.45, -0.4], complaint: [2.6, 0.03, -1.3] },
  },
  hostel: {
    live: (g) => { const k = group(g, [-0.1, 1.37, -4.15], 0.12); picture(k, 0.65, 0.42, 420, (c, w, h) => { c.fillStyle = '#0f1c24'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f5a45'; c.fillRect(0, 0, w, 52); c.fillStyle = '#eef3f0'; c.font = `700 28px ${F}`; c.fillText('46 screenshots sent', 18, 36); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#2a3d48' : '#24584a'; c.fillRect(18 + (i % 5) * 80, 72 + Math.floor(i / 5) * 96, 70, 86); } }, [0, 0.276, -0.288], [-0.25, 0, 0], 1.5); },
    spots: { greyhair: [-0.06, 1.44, -4.05], comb: [-0.74, 1.39, -3.75], lastseen: [4.05, 1.32, -1.0], chatlog: [-2.65, 0.03, -1.9] },
  },
  compound: {
    spots: { blonde: [-0.75, 0.02, -2.75], hose: [-0.2, 0.02, -1.6], fuelnote: [-1.3, 0.03, -0.7], candle: [-5.2, 1.62, -2.1] },
  },
  lab: {
    live: (g) => {
      picture(g, 0.95, 0.56, 640, (c, w, h) => { c.fillStyle = '#0e1620'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8edf2'; c.font = '52px Gloock'; c.fillText('The Magpie', 34, 76); c.font = `600 30px ${F}`; c.fillStyle = '#9db0c2'; c.fillText('Logged in as admin', 36, 118); c.fillStyle = '#20303f'; c.fillRect(34, 146, 572, 128); c.fillStyle = '#e8edf2'; c.fillText('This post has been taken down.', 58, 218); c.fillStyle = '#8a1f33'; c.fillRect(34, 300, 200, 50); c.fillStyle = '#f2f5f7'; c.fillText('New post', 80, 335); }, [-0.1, 1.89, -4.533], [0, 0, 0], 1.4);
      picture(g, 2.7, 1.15, 760, (c, w) => { c.textAlign = 'center'; c.fillStyle = '#17325c'; c.font = '58px Gloock'; c.fillText('Lab rules', w / 2, 72); c.font = `600 42px ${F}`; for (const [i, l] of ['No food', 'No noise', 'No social media'].entries()) c.fillText(l, w / 2, 136 + i * 56); }, [-2, 3.45, -4.896], [0, 0, 0], 0.4);
    },
    spots: { blackhair: [0.02, 1.43, -4.08], redwool: [3.55, 1.84, -4.62], flash: [-2.62, 1.39, -0.85], notif: [4.35, 1.4, -3.42] },
  },
};
// small things are shown a little larger, so they can be spotted on a phone
const BIGGER = { hair: 0.75, gingerhair: 0.85, greyhair: 0.62, blackhair: 0.62, hatring: 0.8, candle: 0.85, comb: 0.66, flash: 0.66, charger: 0.75, redwool: 0.66 };
const shade = () => canvasTex(64, 64, (c) => { const s = c.createRadialGradient(32, 32, 2, 32, 32, 32); s.addColorStop(0, 'rgba(0,0,0,.62)'); s.addColorStop(0.55, 'rgba(0,0,0,.3)'); s.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(0, 0, 64, 64); });
export function placeEvidence(g, room, items) {
  return items.map(({ id }) => {
    const deep = ROOMS[room].stations, spot = ROOMS[room].spots[id]; if (!spot) return null; const e = evidence(id), [x, y, z, ...turn] = deep ? spot.slice(0, 3) : spot; e.position.set(x, y, z); e.scale.setScalar(BIGGER[id] || 0.58); if (turn.length) e.rotation.set(...turn); else e.rotation.y = 0.35 - (id.length % 3) * 0.3; e.userData.evidence = id; if (deep) { e.rotation.y = spot[3]; e.scale.setScalar(spot[4]); e.userData.behind = spot[5]; e.userData.at = Object.keys(deep).find((k) => ['x', 'y', 'z'].every((a, i) => e.position[a] >= deep[k].lo[i] - 0.3 && e.position[a] <= deep[k].hi[i] + 0.3)); if (id === 'cfridge') e.visible = false; } g.add(e);
    // a soft shadow where it touches down
    if (!turn.length) { const b = new THREE.Box3().setFromObject(e), s = b.getSize(new THREE.Vector3()), m = add(g, new THREE.PlaneGeometry(s.x * 1.35 + 0.05, s.z * 1.35 + 0.05), new THREE.MeshBasicMaterial({ map: shade(), transparent: true, depthWrite: false }), [(b.min.x + b.max.x) / 2, Math.min(y, b.min.y) - 0.004, (b.min.z + b.max.z) / 2], [-Math.PI / 2, 0, 0]); m.castShadow = false; m.renderOrder = -1; m.userData.ghost = true; e.userData.shade = m; }
    return e;
  }).filter(Boolean);
}
