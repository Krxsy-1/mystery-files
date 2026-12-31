import { useEffect, useRef } from 'react';
import { stage } from './stage.js';
import { isShort, isSide } from './layout.js';

/** Panel that floats over the 3D view: along the bottom on phones, on the right on wide screens. */
export default function Panel({ label, children, slim }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const measure = () => { const wide = isSide(); stage()?.setInset(wide ? 0 : el.offsetHeight - 16, wide ? innerWidth - el.offsetLeft : 0, isShort() || !wide ? 62 : 0); };
    const ro = new ResizeObserver(measure); ro.observe(el); addEventListener('resize', measure); measure();
    return () => { ro.disconnect(); removeEventListener('resize', measure); stage()?.setInset(0, 0, 0); };
  }, []);
  return <section ref={ref} aria-label={label} className={`animate-sheet pointer-events-auto fixed inset-x-0 bottom-0 z-10 mx-auto flex ${slim ? 'max-h-[46dvh]' : 'max-h-[62dvh]'} max-w-2xl flex-col rounded-tr-3xl bg-folder px-2 pt-2 pb-[var(--sb)] text-ink side:right-[calc(1.5rem+var(--sr))] side:bottom-6 side:left-auto side:max-h-[calc(100dvh-7.5rem)] side:w-[min(27rem,46vw)] side:rounded-b-3xl side:pb-2 short:right-[calc(0.5rem+var(--sr))] short:bottom-[calc(0.5rem+var(--sb))] short:max-h-[calc(100dvh-2rem-var(--sb))]`}><span className="absolute -top-4 left-0 h-5 w-32 rounded-t-xl bg-folder" aria-hidden="true" /><div className="paper min-h-0 overflow-y-auto overscroll-contain rounded-t-xl px-3 pt-3 pb-4 side:rounded-b-xl lg:p-5">{children}</div></section>;
}
