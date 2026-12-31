// Game rules: suspects, statements, case generation, difficulty and scoring.
// Nothing in here touches React, so it can be tested on its own.

export const RANKS = ['Trainee', 'Detective', 'Sergeant', 'Inspector', 'Superintendent', 'Commissioner', 'Living legend'];
export const MAX_BADGES = 3;
export const MAX_LABS = 3;
export const rankFor = (n) => RANKS[Math.min(RANKS.length - 1, Math.floor((n - 1) / 4))];

export function levelFor(n) {
  const base = ['is', 'not'];
  let l;
  if (n <= 2) l = { count: 6, cols: 3, kinds: base, min: 2, max: 4, time: 100 };
  else if (n <= 4) l = { count: 8, cols: 4, kinds: [...base, 'name'], min: 3, max: 4, time: 100 };
  else if (n <= 8) l = { count: 9, cols: 3, kinds: [...base, 'name', 'either', 'pos'], min: 3, max: 5, time: 105 - (n - 5) * 3 };
  else if (n <= 16) l = { count: 12, cols: 4, kinds: [...base, 'name', 'either', 'pos', 'adj'], min: 3, max: 5, time: 115 - (n - 9) * 3 };
  else l = { count: 16, cols: 4, kinds: [...base, 'name', 'either', 'pos', 'adj'], min: 4, max: 6, time: Math.max(70, 120 - (n - 17) * 4) };
  const liar = n >= 10 && n % 3 === 1;
  return { ...l, liar, time: l.time + (liar ? 35 : 0) };
}

export const WHATS_NEW = {
  3: 'Witnesses can now remember things about the culprit’s name.',
  5: 'Witnesses can now remember where the culprit stood, or give you two options.',
  9: 'Twelve suspects now, and witnesses may say who is next to the culprit: left, right, above or below.',
  10: 'One witness here is lying. The culprit fits every statement except that one.',
  17: 'Sixteen suspects from here on, and less time with every case.',
};

/* ---------- small helpers ---------- */
let rand = Math.random;
/** Run fn with a seeded generator, so everybody gets the same daily case. */
export function seeded(seed, fn) {
  let s = seed >>> 0;
  rand = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { rand = Math.random; }
}
const pick = (a) => a[Math.floor(rand() * a.length)];
export const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/* ---------- suspects ---------- */
const NAMES_F = ['Ada', 'Ngozi', 'Zainab', 'Folake', 'Amaka', 'Ingrid', 'Rosa', 'Halima', 'Colette', 'Uju', 'Ebele', 'Simi', 'Temi', 'Greta', 'Bisi', 'Sade', 'Aisha', 'Chioma', 'Esther', 'Kemi'];
const NAMES_M = ['Tunde', 'Emeka', 'Chidi', 'Bashir', 'Otto', 'Hugo', 'Musa', 'Kofi', 'Segun', 'Femi', 'Ikenna', 'Viktor', 'Yusuf', 'Dayo', 'Percy', 'Nnamdi', 'Efe', 'Obi', 'Kunle', 'Wale'];

export const ATTRS = {
  coat: ['red', 'blue', 'green', 'yellow'],
  hair: ['black', 'ginger', 'blonde', 'grey'],
  hat: ['none', 'fedora', 'beanie', 'cap'],
  eyes: ['none', 'glasses', 'sunglasses'],
  neck: ['none', 'tie', 'bow', 'scarf'],
  face: ['none', 'moustache', 'beard'],
};

const PHRASE = {
  coat: { red: 'a red coat', blue: 'a blue coat', green: 'a green coat', yellow: 'a yellow coat' },
  hair: { black: 'black hair', ginger: 'ginger hair', blonde: 'blonde hair', grey: 'grey hair' },
  hat: { none: 'no hat', fedora: 'a fedora', beanie: 'a woolly hat', cap: 'a baseball cap' },
  eyes: { none: 'no glasses of any kind', glasses: 'clear glasses', sunglasses: 'sunglasses' },
  neck: { none: 'nothing around the neck', tie: 'a long tie', bow: 'a bow tie', scarf: 'a scarf' },
  face: { none: 'no beard or moustache', moustache: 'a moustache', beard: 'a beard' },
};
export const traits = (s) => Object.keys(ATTRS).map((k) => PHRASE[k][s[k]]);

export function makeSuspect(name, g) {
  const s = { name, g };
  for (const k in ATTRS) s[k] = pick(ATTRS[k]);
  if (g === 'f') s.face = 'none';
  s.long = g === 'f' ? rand() < 0.8 : rand() < 0.12;
  s.skin = Math.floor(rand() * 6);
  s.mouth = Math.floor(rand() * 4);
  s.brow = Math.floor(rand() * 3);
  s.jaw = Math.floor(rand() * 3);
  return s;
}
const signature = (s) => Object.keys(ATTRS).map((k) => s[k]).join();

export function makeLineup(count) {
  const names = shuffle([...NAMES_F.map((n) => [n, 'f']), ...NAMES_M.map((n) => [n, 'm'])]).slice(0, count);
  const seen = new Set();
  return names.map(([n, g], id) => {
    let s;
    do s = makeSuspect(n, g); while (seen.has(signature(s)));
    seen.add(signature(s));
    return { ...s, id };
  });
}

/* ---------- statements ---------- */
export function neighbours(i, cols, total) {
  const c = i % cols;
  const out = [];
  if (c > 0) out.push(i - 1);
  if (c < cols - 1 && i + 1 < total) out.push(i + 1);
  if (i - cols >= 0) out.push(i - cols);
  if (i + cols < total) out.push(i + cols);
  return out;
}

const SAY = {
  is: [['The culprit had ', '.'], ['I saw them clearly. They had ', '.'], ['Whoever ran past me had ', '.'], ['I only noticed one thing: ', '.']],
  not: [['I would swear they did not have ', '.'], ['One thing is certain, they did not have ', '.'], ['You can forget anyone with ', '.']],
  either: [['It was dark. They had ', ', maybe both.'], ['They had ', '. Could have been both.']],
  pos: [['I recognise them. They are ', '.'], ['Look at the line-up. They are ', '.']],
  adj: [['The culprit is standing ', '.'], ['In your line-up they are ', '.']],
  name: [['I heard somebody shout the name. It has ', '.'], ['I saw a name on the luggage. It has ', '.']],
};

// Shorter wording for the big line-ups, so every statement stays on one line on a phone.
const SAY_SHORT = {
  is: [['They had ', '.'], ['I saw ', '.']],
  not: [['They did not have ', '.'], ['Forget anyone with ', '.']],
  either: [['They had ', ', or both.']],
  pos: [['They are ', '.']],
  adj: [['They are ', '.']],
  name: [['Their name has ', '.']],
};

const WITNESSES = ['Night porter', 'Florist', 'Taxi driver', 'Piano tuner', 'Lighthouse keeper', 'Baker', 'Usher', 'Lift operator', 'Postman', 'Violinist', 'Window cleaner', 'Librarian', 'Dog walker', 'Ticket inspector', 'Chess champion', 'Milkman', 'Tailor', 'Beekeeper', 'Tram conductor', 'Off-duty magician'];

function statementPool(lineup, cols, kinds) {
  const total = lineup.length;
  const rows = total / cols;
  const pool = [];
  const add = (kind, group, key, test) => pool.push({ kind, group, key, hits: lineup.filter(test).map((s) => s.id) });
  const atoms = [];
  for (const k in ATTRS) for (const v of ATTRS[k]) atoms.push({ k, v, p: PHRASE[k][v], t: (s) => s[k] === v });

  for (const a of atoms) {
    if (kinds.includes('is')) add('is', a.k, a.p, a.t);
    if (a.v === 'none') continue;
    if (kinds.includes('not')) add('not', a.k, a.p, (s) => !a.t(s));
    if (kinds.includes('adj'))
      add('adj', 'adj', `next to someone with ${a.p}`, (s) => neighbours(s.id, cols, total).some((j) => a.t(lineup[j])));
    if (kinds.includes('either'))
      for (const b of atoms) if (b.v !== 'none' && b.k > a.k) add('either', a.k + b.k, `${a.p} or ${b.p}`, (s) => a.t(s) || b.t(s));
  }
  if (kinds.includes('name')) {
    for (const ch of 'AEIOR') add('name', 'name', `the letter ${ch} in it`, (s) => s.name.toUpperCase().includes(ch));
    add('name', 'name', 'four letters or fewer', (s) => s.name.length <= 4);
    add('name', 'name', 'five letters or more', (s) => s.name.length >= 5);
  }
  if (kinds.includes('pos')) {
    const row = (s) => Math.floor(s.id / cols);
    const col = (s) => s.id % cols;
    add('pos', 'row', 'in the top row', (s) => row(s) === 0);
    add('pos', 'row', 'in the bottom row', (s) => row(s) === rows - 1);
    add('pos', 'row', 'not in the top row', (s) => row(s) !== 0);
    add('pos', 'row', 'not in the bottom row', (s) => row(s) !== rows - 1);
    add('pos', 'col', 'in the far left column', (s) => col(s) === 0);
    add('pos', 'col', 'in the far right column', (s) => col(s) === cols - 1);
    add('pos', 'corner', 'in one of the four corners', (s) => (row(s) === 0 || row(s) === rows - 1) && (col(s) === 0 || col(s) === cols - 1));
    add('pos', 'corner', 'not in a corner', (s) => !((row(s) === 0 || row(s) === rows - 1) && (col(s) === 0 || col(s) === cols - 1)));
  }
  return pool.filter((c) => c.hits.length > 0 && c.hits.length < total);
}

const dress = (list, short) => {
  const who = shuffle(WITNESSES);
  return list.map((c, i) => {
    const [pre, post] = pick((short ? SAY_SHORT : SAY)[c.kind]);
    return { ...c, pre, post, who: who[i] };
  });
};

/** Suspects who fit the statements that are open (one lie allowed for in liar cases). */
export function stillPossible(c, open) {
  const st = c.statements.slice(0, open);
  return c.lineup
    .filter((s) => {
      const misses = st.filter((x) => !x.hits.includes(s.id)).length;
      if (!c.liar) return misses === 0;
      return open === c.statements.length ? misses === 1 : misses <= 1;
    })
    .map((s) => s.id);
}

function buildHonest(lv) {
  const lineup = makeLineup(lv.count);
  const culprit = Math.floor(rand() * lv.count);
  const pool = statementPool(lineup, lv.cols, lv.kinds).filter((c) => c.hits.includes(culprit));
  let left = lineup.map((s) => s.id);
  const used = [];
  const kindsUsed = {};
  while (left.length > 1 && used.length < lv.max) {
    const options = pool
      .map((c) => ({ c, after: left.filter((i) => c.hits.includes(i)).length }))
      .filter(({ c, after }) => after < left.length && !used.some((u) => u.group === c.group));
    if (!options.length) return null;
    // Prefer statements that cut the field by a third to two thirds, so each one matters.
    const good = options.filter(({ after }) => after / left.length >= 0.3 && after / left.length <= 0.7);
    const from = good.length ? good : options;
    // Pick the kind first, otherwise the many "either" statements would crowd out the rest.
    const kinds = [...new Set(from.map((o) => o.c.kind))];
    const least = Math.min(...kinds.map((k) => kindsUsed[k] || 0));
    const kind = pick(kinds.filter((k) => (kindsUsed[k] || 0) === least));
    const { c } = pick(from.filter((o) => o.c.kind === kind));
    used.push(c);
    kindsUsed[c.kind] = (kindsUsed[c.kind] || 0) + 1;
    left = left.filter((i) => c.hits.includes(i));
  }
  if (left.length !== 1 || used.length < lv.min) return null;
  // One spare statement: a careful detective never needs to open it.
  const spare = pool.filter((c) => !used.some((u) => u.group === c.group));
  if (spare.length) used.push(pick(spare));
  return { lineup, culprit, statements: dress(used, lv.count >= 12), needed: spare.length ? used.length - 1 : used.length };
}

function buildLiar(lv) {
  const lineup = makeLineup(lv.count);
  const culprit = Math.floor(rand() * lv.count);
  const pool = statementPool(lineup, lv.cols, lv.kinds).filter((c) => c.hits.length >= 2 && c.hits.length <= lv.count - 2);
  const byKind = lv.kinds.map((k) => pool.filter((c) => c.kind === k)).filter((a) => a.length);
  const size = lv.count > 12 ? 6 : 5;
  for (let t = 0; t < 400; t++) {
    const list = [];
    for (let i = 0; i < size; i++) list.push(pick(pick(byKind)));
    if (new Set(list.map((c) => c.group)).size < size) continue;
    if (list.filter((c) => !c.hits.includes(culprit)).length !== 1) continue;
    if (lineup.filter((s) => list.filter((c) => !c.hits.includes(s.id)).length === 1).length !== 1) continue;
    return { lineup, culprit, statements: dress(list, true), needed: size };
  }
  return null;
}

export function buildCase(n) {
  const lv = levelFor(n);
  for (;;) {
    const c = lv.liar ? buildLiar(lv) : buildHonest(lv);
    if (c) return { ...c, ...{ n, cols: lv.cols, rows: lv.count / lv.cols, time: lv.time, liar: lv.liar } };
  }
}

/* ---------- scoring ---------- */
export function scoreCase({ n, timeLeft, sealed, liar, streak }) {
  const lines = [
    ['Case solved', 200 + n * 25],
    [`${Math.floor(timeLeft)} seconds left`, Math.floor(timeLeft) * 5],
  ];
  if (sealed) lines.push([`${sealed} sealed statement${sealed > 1 ? 's' : ''}`, sealed * 100]);
  if (liar) lines.push(['Caught the liar', 300]);
  const sum = lines.reduce((a, [, v]) => a + v, 0);
  const steps = Math.min(10, streak);
  const bonus = Math.round((sum * steps) / 10);
  if (bonus) lines.push([`Streak of ${streak + 1}, plus ${steps * 10}%`, bonus]);
  return { lines, total: sum + bonus };
}
