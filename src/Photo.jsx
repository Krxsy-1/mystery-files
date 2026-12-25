import { memo, useEffect, useState } from 'react';
import { photo } from './three/world.js';
import { lookKey } from './three/bust.js';
import Portrait from './Portrait.jsx';

// Mugshots are rendered one per frame so a big line-up never freezes the phone.
const done = new Map(), queue = [];
let busy = false;
const keyOf = (s) => lookKey(s);
function pump() {
  const job = queue.shift();
  if (!job) { busy = false; return; }
  const k = keyOf(job.s);
  if (!done.has(k)) done.set(k, photo(job.s));
  job.cb.forEach((f) => f(done.get(k)));
  requestAnimationFrame(pump);
}
function request(s, cb) {
  const k = keyOf(s), old = queue.find((q) => keyOf(q.s) === k);
  if (old) old.cb.push(cb); else queue.push({ s, cb: [cb] });
  if (!busy) { busy = true; requestAnimationFrame(pump); }
}
export const prewarm = (list) => list.forEach((s) => done.has(keyOf(s)) || request(s, () => {}));

/** A police photo of a suspect. Falls back to a drawing where WebGL is missing. */
function Photo({ s, className = '', fit = 'cover' }) {
  const [url, set] = useState(() => done.get(keyOf(s)));
  useEffect(() => { let on = true; const k = keyOf(s); if (done.has(k)) set(done.get(k)); else request(s, (u) => on && set(u)); return () => { on = false; }; }, [s]);
  if (url === null) return <Portrait s={s} className={className} />;
  return <span className={`block overflow-hidden bg-photo ${className}`}>{url && <img src={url} alt="" width="300" height="336" draggable="false" className={`animate-fade pointer-events-none h-full w-full ${fit === 'cover' ? 'object-cover object-[50%_18%]' : 'object-contain'}`} />}</span>;
}
export default memo(Photo);
