// The same tests as the side: and short: variants in styles.css.
const q = (m) => typeof matchMedia === 'function' && matchMedia(m).matches;
/** True when panels sit beside the 3D view instead of below it. */
export const isSide = () => q('(min-width: 1024px), (orientation: landscape) and (max-height: 640px)');
export const isShort = () => q('(orientation: landscape) and (max-height: 500px)');
