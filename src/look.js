/** One key per appearance, so a face is only photographed once. */
export const lookKey = (s) => [s.id || '', s.g, s.coat, s.hair, s.hat, s.eyes, s.neck, s.face, +!!s.long, s.skin, s.mouth, s.brow, s.jaw].join('');
