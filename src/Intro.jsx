import { useEffect, useRef, useState } from 'react';
import intro from './brand/intro.webp';
import { LOGO } from './brand/logo.js';

export const Logo = ({ className = '' }) => <svg viewBox={`0 0 ${LOGO.w} ${LOGO.h}`} role="img" aria-label="Frame by Kris" className={className}><path d={LOGO.d} fill="currentColor" fillRule="evenodd" /></svg>;

const LENGTH = 4900; // the animation plays once and holds on its last frame

/** The Frame. opening. Plays in full, or until the player taps. onReady fires once, when the game may start loading. */
export default function Intro({ leaving, onReady }) {
  const [calm] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const done = useRef(false), ready = useRef(onReady); ready.current = onReady;
  const [waiting, setWaiting] = useState(false);
  const finish = () => { if (!done.current) { done.current = true; setWaiting(true); ready.current(); } };
  const timer = useRef();
  const start = (ms) => { clearTimeout(timer.current); timer.current = setTimeout(finish, ms); };
  useEffect(() => {
    start(calm ? 1200 : LENGTH + 2500); // safety net if the image never reports that it loaded
    const key = (e) => { if (['Enter', ' ', 'Escape'].includes(e.key)) finish(); };
    addEventListener('keydown', key);
    return () => { clearTimeout(timer.current); removeEventListener('keydown', key); };
  }, []);
  return (
    <main onPointerDown={finish} className={`fixed inset-0 z-50 grid place-items-center bg-brand text-brand-ink transition-opacity duration-400 ${leaving ? 'pointer-events-none opacity-0' : ''}`}>
      <h1 className="sr-only">Frame by Kris presents Mystery Files</h1>
      {calm ? <Logo className="w-[min(72vw,34rem)]" /> : <img src={intro} alt="" width="800" height="338" onLoad={() => start(LENGTH)} className="h-auto w-[min(94vw,46rem)] mix-blend-multiply" />}
      <p role="status" className="absolute inset-x-0 bottom-8 text-center text-base">{waiting ? 'Opening the office' : 'Tap to skip'}</p>
    </main>
  );
}
