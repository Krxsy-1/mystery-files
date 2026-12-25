// One shared 3D world for the whole app. Null when WebGL is not available.
import World from './three/world.js';
let world = null;
export const stage = () => world;
export function mountStage(canvas, veil) {
  try { world = new World(canvas, veil); if (location.hash === '#test') window.__where = () => { const e = world.items?.map((x) => world.where(x.userData.evidence)).find((p) => p?.on); return e; }; } catch (e) { console.warn('3D is not available, using the simple version', e.message); world = null; veil.style.opacity = 0; }
  return world;
}
export function unmountStage() { world?.destroy(); world = null; }
