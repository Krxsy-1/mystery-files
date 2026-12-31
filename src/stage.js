// One shared 3D world for the whole app. Null when WebGL is not available.
let world = null, loading;
export const stage = () => world;
/** The 3D code and the office arrive in their own files, so the opening can start at once. */
export const engine = () => import('./three/world.js');
export const preloadStage = () => (loading ??= engine().then(async (m) => ({ World: m.default, data: await m.loadOffice() })));
export async function mountStage(canvas, veil) {
  try {
    const { World, data } = await preloadStage(); world = new World(canvas, veil, data);
    if (['#test', '#retake'].includes(location.hash)) { window.__world = world; engine().then((m) => { window.__photo = m.photo; }); world.__hit = (x, y) => world.hitPart(x, y); window.__where = () => world.items?.map((x) => world.where(x.userData.evidence)).find((p) => p?.on); }
  } catch (e) { console.warn('3D is not available, using the simple version', e.message); loading = undefined; world = null; veil.style.opacity = 0; }
  return world;
}
export function unmountStage() { world?.destroy(); world = null; }
