/** One key per appearance, so a face is only photographed once. */
/** Story characters are numbered inside a line-up, where their name moves to "key". Invented suspects have no name here. */
export const nameOf = (s) => s.key || (typeof s.id === 'string' ? s.id : '');
export const lookKey = (s) => [nameOf(s), s.g, s.coat, s.hair, s.hat, s.eyes, s.neck, s.face, +!!s.long, s.skin, s.mouth, s.brow, s.jaw].join('');
