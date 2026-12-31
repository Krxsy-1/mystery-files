import { CHAPTERS, fits } from './src/story.js'; import { CAST, who } from './src/cast.js'; import * as D from './src/chickwizz.js';
let bad = 0; const no = (t) => { bad++; console.log('PROBLEM', t); };
for (const c of CHAPTERS.filter((x) => !x.deep)) {
  const S = c.suspects.map(who), e = c.evidence.filter((x) => x.test).map((x) => x.test), t = c.interviews.map((x) => x.test), left = (a) => S.filter((s) => a.every((x) => fits(s, x))).map((s) => s.id), L = [e, [...e, t[0]], [...e, t[1]], [...e, ...t]].map(left);
  console.log(c.id, c.title, L.map((x) => x.join('/')).join('  |  ')); if (L[3].join() !== c.culprit) no(c.title);
  for (const i of c.interviews) if (!c.suspects.includes(i.who) || i.qa.length !== 3 || !c.evidence.find((x) => x.id === i.proof)?.proof || !i.qa[i.lie]) no(`${c.title} ${i.who}`);
}
if (new Set(CAST.map((s) => [s.coat, s.hair, s.hat, s.eyes, s.neck, s.face].join())).size !== CAST.length) no('two people look the same');

/* ---------- the chickwizz case ---------- */
const { TRUTH: T, SUSPECTS: S } = D, is = (k, v) => S.filter((x) => who(x)[k] === v).sort().join();
// what the script says about people must match how they really look
for (const [k, a, v] of [['redCoat', 'coat', 'red'], ['bowTie', 'neck', 'bow'], ['elder', 'hair', 'grey'], ['clearGlasses', 'eyes', 'glasses']]) if (is(a, v) !== [...T[k]].sort().join()) no(`${k} is ${is(a, v)}`);
const all = S.filter((x) => T.redCoat.includes(x) && T.bowTie.includes(x) && T.elder.includes(x) && T.clearGlasses.includes(x) && !T.awayAt1248.includes(x));
if (all.join() !== D.ANSWER.who) no(`left: ${all}`);
// no single clue may give it away
for (const k of ['redCoat', 'bowTie', 'elder', 'clearGlasses']) if (T[k].length < 3) no(`${k} is too easy`);
if (S.length - T.awayAt1248.length < 3) no('time alone is too easy');
// everything needed can be collected, and every reference exists
const ids = new Set([...D.EVIDENCE, ...D.WORDS].map((x) => x.id)), got = new Set(D.EVIDENCE.filter((e) => e.place).map((e) => e.id));
for (const p of Object.values(D.TALK)) { for (const q of p.qa) if (q[2]) got.add(q[2]); for (const [k, v] of Object.entries(p.shows)) { if (!ids.has(k)) no(`unknown ${k}`); if (v.learn) got.add(v.learn); } }
for (const i of ids) if (!got.has(i)) no(`${i} can never be found`);
for (const d of D.DUEL) { if (!ids.has(d.accept)) no(d.accept); for (const k of Object.keys(d.near)) if (!ids.has(k) || k === d.accept) no(`near ${k}`); }
for (const e of D.EVIDENCE) if (e.place && (D.HINTS[e.id]?.length !== 3 || !D.PLACES.some((p) => p[0] === e.place))) no(`hint or place for ${e.id}`);
for (const s of S) if (s !== D.ANSWER.who && !D.INNOCENT[s]) no(`${s} has no alibi line`);
console.log('2 chickwizz: only', all.join(), 'fits everything'); console.log('bad', bad); process.exit(bad ? 1 : 0);
