import { CHAPTERS } from './story.js';
const KEY = 'mystery-files:v1';
const EMPTY = { adult: false, sfx: true, music: true, trained: false, records: [], story: {}, chapter: null, daily: { last: '', streak: 0, best: 0, won: false, score: 0 } };

/** A chapter left half way is only kept if its evidence still exists in the current script. */
export const usable = (c) => (c && (c.found || []).every((id) => CHAPTERS[c.id - 1]?.evidence.some((e) => e.id === id)) ? c : null);
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    return { ...EMPTY, ...d, records: Array.isArray(d.records) ? d.records : [], story: d.story || {}, chapter: usable(d.chapter), daily: { ...EMPTY.daily, ...d.daily } };
  } catch { return { ...EMPTY }; }
}
export function save(d) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: play on without saving */ }
}
/** Returns the new top five and where this run placed (-1 if it did not). */
export function addRecord(records, run) {
  if (run.score <= 0) return { records, place: -1 };
  const list = [...records, run].sort((a, b) => b.score - a.score).slice(0, 5);
  return { records: list, place: list.indexOf(run) };
}
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };
/** The streak still counts if the last solved case was today or yesterday. */
export const liveStreak = (d) => (d.last === dayKey() || d.last === yesterday() ? d.streak : 0);

export const REWARDS = [
  ['roadster', 'Model roadster', 'Solve chapter 1'], ['teapot', 'Empty chickwizz box', 'Solve chapter 2'], ['sunflower', 'Unplugged washing machine', 'Solve chapter 3'], ['train', 'Phone that knows too much', 'Solve chapter 4'],
  ['lighthouse', 'Percy’s jerry can', 'Solve chapter 5'], ['magpie', 'The Magpie', 'Solve chapter 6'], ['star', 'Daily star', 'Solve the daily case 3 days in a row'], ['cup', 'Long service cup', 'Solve 8 cases in one endless run'],
];
export function owned(d) {
  const o = ['roadster', 'teapot', 'sunflower', 'train', 'lighthouse', 'magpie'].filter((_, i) => d.story[i + 1]);
  if (d.daily.best >= 3) o.push('star');
  if (d.records.some((r) => r.solved >= 8)) o.push('cup');
  return o;
}
