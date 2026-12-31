// The everyday suspects in the daily and endless cases. Ten people were photographed in layers (tools/layers), and each suspect is put together from those.
const sheets = import.meta.glob('./assets/faces/*.webp', { eager: true, query: '?url', import: 'default' });
import layers from './assets/faces/layers.json';

const { w, h, cols, order } = layers, loaded = new Map();
const sheet = (id) => { if (!loaded.has(id)) loaded.set(id, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { loaded.delete(id); no(new Error(`Missing face ${id}`)); }; i.src = sheets[`./assets/faces/${id}.webp`]; })); return loaded.get(id); };
// These names belong to people the story shows as white; everybody else is one of the four Nigerian faces.
const PALE = new Set(['Viktor', 'Hugo', 'Ingrid', 'Greta']);
const sum = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const faceOf = (s) => `${s.g}${PALE.has(s.name) ? 4 : sum(s.name) % 4}`;

let bench;
export async function compose(s) {
  const who = faceOf(s), img = await sheet(who), men = s.g === 'm'; if (!bench) { bench = [document.createElement('canvas'), document.createElement('canvas')]; for (const c of bench) { c.width = w; c.height = h; } }
  const [c, body] = bench, g = c.getContext('2d'), b = body.getContext('2d'), names = men ? order : order.filter((n) => !/^face-/.test(n));
  const lay = (n) => { const i = names.indexOf(n); if (i >= 0) b.drawImage(img, (i % cols) * w, Math.floor(i / cols) * h, w, h, 0, 0, w, h); };
  b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, w, h);
  for (const n of ['face', `coat-${s.neck}-${s.coat}`, `hair-${s.hat}-${s.hair}`]) lay(n);
  if (s.face !== 'none') lay(`face-${s.face}-${s.hair}`); if (s.eyes !== 'none') lay(`eyes-${s.eyes}`);
  if (s.hat !== 'none') { b.save(); b.globalCompositeOperation = 'source-atop'; b.shadowColor = 'rgba(0,0,0,.55)'; b.shadowBlur = 7; b.shadowOffsetY = 6; lay(`hat-${s.hat}`); b.restore(); lay(`hat-${s.hat}`); }
  // the height chart behind them, the same as in the story photos
  g.fillStyle = '#c4d4de'; g.fillRect(0, 0, w, h); g.fillStyle = '#8ba5b4'; for (let y = 24; y < h; y += 48) g.fillRect(0, y, w, 2);
  g.save(); if (sum(s.name + s.g) & 1) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(body, 0, 0); g.restore();
  return c.toDataURL('image/jpeg', 0.88);
}
