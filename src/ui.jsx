import { useEffect, useRef, useState } from 'react';
import { blip } from './audio.js';

const PATHS = {
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  sound: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />,
  mute: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" />,
  look: <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21" />,
  lab: <path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9" />,
  accuse: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 1v6M12 17v6M1 12h6M17 12h6" />,
  sealed: <path d="M3 6h18v13H3zM3 6l9 7.5L21 6" />,
  check: <path d="M5 12.5 10 17.5 19.5 7" />,
  help: <path d="M9 9a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 2M12 17.5v.1" />,
  home: <path d="M4 11 12 4l8 7v9h-5v-5h-6v5H4z" />,
  torch: <path d="M8 3h8v4l-2 3v11h-4V10L8 7zM8 7h8M12 13v2" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />,
};
export const Icon = ({ name, size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>{PATHS[name]}</svg>
);

export const Badge = ({ lost }) => (
  <svg width="22" height="25" viewBox="0 0 22 25" aria-hidden="true" className={`transition-opacity duration-300 ${lost ? 'opacity-35' : ''}`}>
    <path d="M11 1 14 3.6 20.5 3 20 13C19.6 18.6 15.6 22 11 24 6.4 22 2.4 18.6 2 13L1.5 3 8 3.6Z" fill={lost ? 'none' : 'var(--color-folder)'} stroke="var(--color-folder)" strokeWidth="1.6" strokeLinejoin="round" />
    {!lost && <path d="m11 7 1.5 3.3 3.6.4-2.7 2.4.8 3.5L11 14.8l-3.2 1.8.8-3.5-2.7-2.4 3.6-.4z" fill="var(--color-night)" />}
  </svg>
);

export const Cross = () => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="cross pointer-events-none absolute inset-0 h-full w-full p-1.5" aria-hidden="true" fill="none" stroke="var(--color-pencil)" strokeWidth="7" strokeLinecap="round">
    <path pathLength="1" vectorEffect="none" d="M12 10C34 32 62 60 90 88" /><path pathLength="1" d="M88 12C66 30 34 64 10 90" />
  </svg>
);

export const Stamp = ({ children, tilt = -8, className = '' }) => (
  <span style={{ '--tilt': `${tilt}deg`, transform: `rotate(${tilt}deg)` }} className={`animate-stamp pointer-events-none inline-block rounded-lg border-[3px] border-current bg-sheet px-2 py-0.5 font-display leading-tight whitespace-nowrap ${className}`}>{children}</span>
);

export const num = (n) => Math.round(n).toLocaleString('en-US');

/** Types text out with voice blips. Tap to finish. Screen readers get the whole line at once. */
export function Typed({ text, voice, onStart, onDone }) {
  const [n, setN] = useState(0);
  const skip = useRef(false); const cb = useRef({}); cb.current = { onStart, onDone };
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(text.length); return; }
    cb.current.onStart?.();
    let i = 0;
    const t = setInterval(() => { if (skip.current) { clearInterval(t); return; } i += 1; setN(i); if (i % 3 === 0) blip(voice, text[i] || ''); if (i >= text.length) { clearInterval(t); cb.current.onDone?.(); } }, 26);
    return () => { clearInterval(t); cb.current.onDone?.(); };
  }, [text, voice]);
  return <p className="text-lg leading-snug" onClick={() => { if (n < text.length) { skip.current = true; setN(text.length); cb.current.onDone?.(); } }}><span className="sr-only">{text}</span><span aria-hidden="true">{text.slice(0, n)}<span className="opacity-0">{text.slice(n)}</span></span></p>;
}

export function CountUp({ to, from = 0, delay = 0, ms = 700 }) {
  const [v, set] = useState(from);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { set(to); return; }
    let raf;
    const t0 = performance.now() + delay;
    const run = () => {
      const p = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
      set(from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [to, from, delay, ms]);
  return num(v);
}

/** Bottom sheet on phones, centred card on larger screens. */
export function Dialog({ label, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus();
    return () => before?.isConnected && before.focus?.({ preventScroll: true });
  }, []);
  const trap = (e) => {
    if (e.key !== 'Tab') return;
    const f = [...ref.current.querySelectorAll('button:not(:disabled)')];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return (
    <div className="animate-fade fixed inset-0 z-40 flex items-end justify-center bg-night-deep/80 sm:items-center sm:p-6" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onKeyDown={trap}
        className={`animate-sheet relative flex max-h-[92dvh] w-full flex-col rounded-tr-3xl bg-folder px-2 pt-2 pb-[var(--sb)] text-ink sm:rounded-b-3xl sm:pb-2 ${wide ? 'sm:max-w-xl' : 'sm:max-w-md'}`}>
        <span className="absolute -top-4 left-0 h-5 w-32 rounded-t-xl bg-folder" aria-hidden="true" />
        <div className="paper min-h-0 overflow-y-auto overscroll-contain rounded-t-xl p-4 pb-5 sm:rounded-b-xl sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export const CloseButton = ({ onClick }) => (
  <button type="button" onClick={onClick} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-xl transition-colors hover:bg-note"><Icon name="close" /></button>
);

export const Toggle = ({ label, on, onClick }) => (
  <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex min-h-12 w-full items-center justify-between text-lg font-semibold">
    {label}
    <span className={`relative h-8 w-14 rounded-full transition-colors duration-200 ${on ? 'bg-night' : 'bg-ink-soft'}`}>
      <span className={`absolute top-1 left-1 size-6 rounded-full bg-white transition-transform duration-200 ${on ? 'translate-x-6' : ''}`} />
    </span>
  </button>
);
