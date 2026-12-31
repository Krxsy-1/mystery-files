// A deep case: step up close and open things, question everybody, work out who, why and when, then win the argument.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS } from './story.js';
import { ANSWER, CONFESSION, DENIAL, DUEL, EVIDENCE, FAIL, HINTS, INNOCENT, PEOPLE, PLACES, TALK, WHEN, WHY, WORDS } from './chickwizz.js';
import { who } from './cast.js';
import { stage } from './stage.js';
import { REWARDS } from './storage.js';
import { MAX_BADGES } from './engine.js';
import { buzz, hush, play, setHum } from './audio.js';
import Panel from './Panel.jsx';
import Photo, { prewarm } from './Photo.jsx';
import { Badge, CloseButton, Dialog, Icon, Typed } from './ui.jsx';

const ALL = [...EVIDENCE, ...WORDS], thing = (id) => ALL.find((x) => x.id === id);
const minutes = (t) => { const [, h, m, n] = t.match(/(\d+):(\d+) (am|pm)/); return ((+h % 12) + (n === 'pm' ? 12 : 24)) * 60 + +m; };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHASES = [['scene', 'Search'], ['talk', 'Question'], ['case', 'Case']];

export default function Deep({ st, setSt, solvedBefore, paused, onPause, onDone, onFail, onLeave }) {
  const c = CHAPTERS[st.id - 1], live = useRef(st); live.current = st;
  const patch = useCallback((p) => { live.current = { ...live.current, ...p }; setSt(live.current); }, [setSt]);
  const words = st.words || [], opened = st.opened || [], know = [...st.found, ...words];
  const [note, setNote] = useState(null);
  const say = (text) => setNote({ text, k: Math.random() });
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 3600); return () => clearTimeout(t); }, [note]);
  useEffect(() => { stage()?.warm(c.room); prewarm(PEOPLE.map(who)); }, [c]);
  useEffect(() => { if (st.phase === 'talk') stage()?.prepare(PEOPLE.slice(0, 2)); if (st.phase === 'case') stage()?.prepare([c.culprit]); }, [st.phase, c]);
  useEffect(() => { setHum(st.phase === 'scene' && !paused ? 1 : 0); return () => setHum(0); }, [st.phase, paused]);
  const go = (phase) => { play('tap'); setNote(null); patch({ phase }); };
  const loseBadge = (text) => { const badges = live.current.badges - 1; patch({ badges }); play('wrong'); buzz([80, 60, 80]); if (badges <= 0) { setTimeout(onFail, 900); } say(text); return badges; };
  const learn = (id) => { const e = thing(id), key = WORDS.includes(e) ? 'words' : 'found', had = live.current[key] || []; if (had.includes(id)) return; patch({ [key]: [...had, id] }); play('paper'); say(`${e.name} is in your notes.`); };
  const bar = { st, onPause, onPhase: go, open: st.found.length > 0 };

  if (st.phase === 'letter') return (
    <Dialog label={c.title} onClose={onLeave} wide>
      <div className="flex items-start justify-between gap-3"><h2 className="text-headline">{c.title}</h2><CloseButton onClick={onLeave} /></div>
      <p className="mt-1 text-lg font-semibold">{c.place}</p>
      <div className="mt-4 space-y-3 text-lg leading-snug"><p>Detective,</p>{c.letter.map((t) => <p key={t}>{t}</p>)}<p className="font-display text-xl">Chief Imani Cole</p></div>
      <button type="button" data-go="" onClick={() => { play('tap'); patch({ phase: 'scene' }); }} className="btn btn-ink mt-6 min-h-15 w-full text-xl">Go to the kitchen</button>
    </Dialog>
  );
  if (st.phase === 'scene') return <Search c={c} st={st} patch={patch} live={live} opened={opened} paused={paused} bar={bar} go={go} learn={learn} />;
  if (st.phase === 'talk') return <Talk st={st} patch={patch} live={live} know={know} paused={paused} bar={bar} learn={learn} note={note} go={go} />;
  if (st.phase === 'case') return <Case c={c} st={st} patch={patch} know={know} paused={paused} bar={bar} loseBadge={loseBadge} note={note} go={go} />;
  if (st.phase === 'duel') return <Duel c={c} st={st} patch={patch} know={know} paused={paused} loseBadge={loseBadge} note={note} go={go} onPause={onPause} />;
  if (st.phase === 'twist') return <Twist onNext={() => { play('paper'); patch({ phase: 'paper' }); }} />;
  return <Paper c={c} st={st} solvedBefore={solvedBefore} onDone={onDone} />;
}

function Badges({ n }) { return <div className="order-last flex h-12 shrink-0 items-center gap-0.5 rounded-xl bg-night px-2 max-[359px]:gap-0 max-[359px]:px-1.5" role="img" aria-label={`${n} of ${MAX_BADGES} badges left`}>{Array.from({ length: MAX_BADGES }, (_, i) => <Badge key={i} lost={i >= n} />)}</div>; }
function Bar({ st, onPause, onPhase, open }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center gap-1.5 pt-[calc(0.5rem+var(--st))] pr-[calc(0.5rem+var(--sr))] pl-[calc(0.5rem+var(--sl))] lg:gap-2 lg:px-6 lg:pt-5 short:right-[calc(min(27rem,46vw)+0.5rem+var(--sr))] short:p-2 short:pl-[calc(0.5rem+var(--sl))]">
      <button type="button" onClick={onPause} aria-label="Pause" className="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-xl bg-night transition-colors hover:bg-night-soft"><Icon name="pause" /></button>
      {onPhase ? <nav aria-label="Investigation" className="pointer-events-auto flex min-w-0 flex-1 gap-0.5 rounded-xl bg-night p-0.5 lg:flex-none short:flex-1">
        {PHASES.map(([id, label]) => <button key={id} type="button" disabled={!open && id !== 'scene'} aria-current={st.phase === id ? 'step' : undefined} data-tab={id} onClick={() => st.phase !== id && onPhase(id)} className={`min-h-11 min-w-11 flex-auto rounded-lg px-1 text-base font-bold whitespace-nowrap transition-colors max-[359px]:px-0 max-[359px]:text-[0.9375rem] lg:px-5 lg:text-lg short:px-1 short:text-base ${st.phase === id ? 'bg-folder text-ink' : 'hover:bg-night-soft'} disabled:cursor-not-allowed ${!open && st.phase !== id ? 'text-mist/85' : ''}`}>{label}</button>)}
      </nav> : <span className="flex-1" />}
      <Badges n={st.badges} />
    </header>
  );
}
const Note = ({ note }) => (note ? <p key={note.k} role="status" className="animate-fade mt-2 rounded-lg bg-night px-3 py-2 font-semibold text-white">{note.text}</p> : null);

/* ---------- search ---------- */
function Search({ c, st, patch, live, opened, paused, bar, go, learn }) {
  const [held, setHeld] = useState(null), [spot, setSpot] = useState(null), [line, setLine] = useState(null), [beam, setBeam] = useState(false), [ready, setReady] = useState(false), [intro, setIntro] = useState(!st.seen), [hint, setHint] = useState({});
  const here = EVIDENCE.filter((e) => e.place), left = here.filter((e) => !st.found.includes(e.id)), introRef = useRef(intro);
  const find = useCallback((id) => { if (live.current.found.includes(id)) return; play('shutter'); buzz(20); setLine(null); setHeld(id); stage()?.setBeam?.(false); setBeam(false); stage()?.inspect(id); }, [live]);
  useEffect(() => {
    stage()?.room(c.room, here.filter((e) => !live.current.found.includes(e.id)), {
      opened: live.current.opened, onFind: find, onSay: (t) => { play('tap'); setLine(t || 'Nothing there.'); }, onStep: (s) => { setSpot(s); setLine(null); if (!introRef.current) play('step'); },
      onOpen: (k, m) => { play(m.sound); buzz(12); setLine(m.line); patch({ opened: [...new Set([...(live.current.opened || []), k])] }); },
      onReady: () => { setReady(true); if (introRef.current) { stage().opening(); setTimeout(() => introRef.current && play('door'), still() ? 0 : 1200); } },
    });
    return () => { stage()?.inspect(null); stage()?.setBeam?.(false); };
  }, [c, find]);
  const start = () => { introRef.current = false; setIntro(false); play('tap'); patch({ seen: true, opened: [...new Set([...(live.current.opened || []), 'fridge'])] }); setLine('The nylon says NGOZI. It is empty.'); };
  const bag = () => { stage()?.inspect(null); stage()?.dropEvidence(held); learn(held); setHeld(null); };
  const askHint = () => { const e = left.find((x) => x.place === spot) || left[0], n = Math.min(2, hint[e.id] ?? 0); play('lab'); setLine(HINTS[e.id][n]); setHint({ ...hint, [e.id]: n + 1 }); };
  const done = (p) => here.filter((e) => e.place === p).every((e) => st.found.includes(e.id));
  const item = held && thing(held), flat = !stage() || (ready && !stage().deep);

  if (intro) return (
    <div className="fixed inset-x-0 bottom-0 z-20 bg-black/65 p-5 pb-[calc(1.5rem+var(--sb))] text-white side:p-10">
      <h2 className="animate-title max-w-[12ch] font-display text-[clamp(2.6rem,11vw,6.5rem)] leading-[0.95] text-balance ">{c.title}</h2>
      <button type="button" data-begin="" disabled={!ready && !flat} onClick={start} className="btn btn-paper mt-6 min-h-14 w-full max-w-xs text-xl">{ready || flat ? 'Look around' : 'Opening the door'}</button>
    </div>
  );
  return (<div inert={paused}>
    <Bar {...bar} />
    {!item && !flat && <button type="button" data-torch="" aria-pressed={beam} onClick={() => { play('click'); stage()?.setBeam(!beam); setBeam(!beam); }} className={`fixed top-[calc(4.4rem+var(--st))] left-[calc(0.5rem+var(--sl))] z-10 flex min-h-12 items-center gap-2 rounded-xl px-4 font-bold transition-colors lg:top-24 lg:left-6 ${beam ? 'bg-sheet text-ink' : 'bg-night hover:bg-night-soft'}`}><Icon name="torch" size={20} />{beam ? 'Lights on' : 'Torch'}</button>}
    {!item && spot && <button type="button" data-back="" onClick={() => { stage()?.step(null); }} className="fixed top-[calc(4.4rem+var(--st))] right-[calc(0.5rem+var(--sr))] z-10 flex min-h-12 items-center gap-2 rounded-xl bg-night px-4 font-bold transition-colors hover:bg-night-soft lg:top-24 side:right-[calc(min(27rem,46vw)+3rem+var(--sr))]"><Icon name="back" size={20} />Step back</button>}
    <Panel label="Search" slim={!item}>
      {item ? (<div className="animate-fade">
        <h2 className="text-3xl">{item.name}</h2><p className="mt-1.5 text-lg leading-snug">{item.text}</p>
        <button type="button" data-bag="" onClick={bag} className="btn btn-ink mt-4 w-full">{held === 'cfridge' ? 'Write it down' : 'Bag it'}</button>
      </div>) : (<>
        <div className="flex items-center justify-between gap-3"><h2 className="text-2xl">{left.length ? `${here.length - left.length} of ${here.length} found` : 'Nothing left to find'}</h2>
          {left.length > 0 && <button type="button" data-hint="" onClick={askHint} className="btn btn-paper min-h-11 px-3 text-base"><Icon name="look" size={18} />Hint</button>}</div>
        <p role="status" className="mt-2 min-h-12 text-lg leading-snug">{line || (spot ? 'Touch things. Lids, doors and drawers open.' : 'Tap any part of the kitchen to walk up to it.')}</p>
        {flat ? <div className="mt-2 grid gap-2">{left.map((e, i) => <button key={e.id} type="button" onClick={() => find(e.id)} className="btn btn-paper">Search spot {i + 1}</button>)}</div>
          : <ul className="mt-2 grid grid-cols-3 gap-1.5">{PLACES.map(([id, name]) => <li key={id}><button type="button" data-place={id} aria-pressed={spot === id} onClick={() => stage()?.step(id)} className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg px-1.5 text-base leading-tight font-bold transition-colors ${spot === id ? 'bg-night text-white' : 'bg-folder hover:bg-folder-deep'}`}>{name}{done(id) && <Icon name="check" size={16} />}</button></li>)}</ul>}
        {st.found.length > 0 && <button type="button" data-next-phase="" onClick={() => go('talk')} className={`btn mt-2.5 w-full ${left.length ? 'btn-paper' : 'btn-ink'}`}>Question people</button>}
      </>)}
    </Panel>
  </div>);
}

/** Keeps the newest answer in view on small screens. */
function useSpoken(k) { const ref = useRef(null); useEffect(() => { ref.current?.scrollIntoView({ block: 'start' }); }, [k]); return ref; }

/* ---------- questions ---------- */
function Talk({ st, patch, live, know, paused, bar, learn, note, go }) {
  const [at, setAt] = useState(st.with || 'ngozi'), p = who(at), t = TALK[at], cracked = st.cracked.includes(at), asked = st.asked[at] || [];
  const [say, setSay] = useState({ text: t.hello, k: 0 }), [bag, setBag] = useState(false), [tired, setTired] = useState({}), spoken = useSpoken(say.k);
  const shut = (tired[at] || 0) >= 3, speak = (text, stress = 0) => { setSay((s) => ({ text, k: s.k + 1 })); stage()?.act({ stress }); };
  useEffect(() => { stage()?.interview(p); }, [p]);
  const pick = (id) => { play('tap'); setAt(id); setBag(false); setSay((s) => ({ text: st.cracked.includes(id) ? 'You again.' : TALK[id].hello, k: s.k + 1 })); setTired((x) => ({ ...x, [at]: 0 })); patch({ with: id }); };
  const ask = (i) => { play('tap'); const [, a, gain] = t.qa[i]; if (!asked.includes(i)) patch({ asked: { ...live.current.asked, [at]: [...asked, i] } }); speak(a, at === 'percy' || (at === 'greta' && i === 0) || (at === 'colette' && i === 0) ? 0.35 : 0); if (gain) learn(gain); };
  const show = (id) => {
    setBag(false); const r = t.shows[id], used = st.shown || [];
    if (!r || typeof r === 'string') { if (!r) setTired((x) => ({ ...x, [at]: (x[at] || 0) + 1 })); play('tap'); return speak(r || t.calm, r ? 0.4 : 0); }
    if (r.need && !used.includes(r.need)) { play('tap'); return speak(r.early, 0.45); }
    patch({ shown: [...new Set([...used, id])], ...(r.crack && !cracked ? { cracked: [...st.cracked, at] } : {}) });
    if (r.crack && !cracked) { hush(5200); play('heart'); setTimeout(() => play('heart'), 900); buzz([30, 60, 30]); stage()?.lean?.(1, 2600); setTimeout(() => stage()?.lean?.(0, 1600), 7000); speak(r.text, 0.95); setTimeout(() => learn(r.learn), still() ? 0 : 1600); } else { play('tap'); speak(r.text, 0.6); }
  };
  return (<div inert={paused}>
    <Bar {...bar} />
    <Panel label={`Talking to ${p.name}`}>
      <ul className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1.5">{PEOPLE.map((id) => <li key={id} className="shrink-0"><button type="button" data-person={id} aria-pressed={id === at} onClick={() => id !== at && pick(id)} className={`block w-14 rounded-lg p-0.5 text-center text-base leading-tight font-semibold transition-colors ${id === at ? 'bg-night text-white' : 'hover:bg-folder'}`}><Photo s={who(id)} className="aspect-square w-full rounded-md" /><span className="block truncate px-0.5 pb-0.5">{who(id).name}</span></button></li>)}</ul>
      <div ref={spoken} className="mt-1.5 min-h-[4.4rem] scroll-mt-20 rounded-lg slip px-3.5 py-2.5"><Typed key={say.k} text={shut ? 'I have answered enough. Go and disturb somebody else.' : say.text} voice={p} onDone={() => stage()?.act({ talk: 0 })} onStart={() => stage()?.act({ talk: 1 })} /></div>
      <Note note={note} />
      {shut ? <p className="mt-3 text-lg leading-snug">{p.name} will talk again after you have spoken to somebody else.</p>
        : bag ? (<div className="animate-fade"><p className="mt-3 text-lg font-semibold">Put what in front of {p.name}?</p><Choices ids={know} onPick={show} attr="data-show" /><button type="button" onClick={() => { play('tap'); setBag(false); }} className="btn mt-2 min-h-11 w-full text-base underline underline-offset-4">Go back</button></div>)
          : (<><ul className="mt-2 grid gap-1.5">{t.qa.map(([q], i) => <li key={q}><Ask i={i} q={q} on={asked.includes(i)} onClick={() => ask(i)} /></li>)}{cracked && t.after && <li><Ask i="after" q={t.after[0]} onClick={() => { play('tap'); speak(t.after[1], 0.5); }} /></li>}</ul>
            <button type="button" data-bagopen="" disabled={!know.length} onClick={() => { play('tap'); setBag(true); }} className="btn btn-ink mt-2.5 w-full">Show them something</button></>)}
      {!bag && know.length > 5 && <button type="button" data-tocase="" onClick={() => go('case')} className="btn mt-1.5 min-h-11 w-full text-base underline underline-offset-4">Look at the whole case</button>}
    </Panel>
  </div>);
}
const Ask = ({ i, q, on, onClick }) => <button type="button" data-ask={i} onClick={onClick} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-folder px-3 text-left text-lg leading-tight font-semibold transition-colors hover:bg-folder-deep">{q}{on && <Icon name="check" size={18} />}</button>;
const Choices = ({ ids, onPick, attr }) => <ul className="mt-2 grid grid-cols-2 gap-1.5">{ids.map((id) => <li key={id}><button type="button" {...{ [attr]: id }} onClick={() => onPick(id)} className="btn btn-paper min-h-13 h-full w-full px-2 text-base leading-tight">{thing(id).name}</button></li>)}</ul>;

/* ---------- the case ---------- */
function Case({ c, st, patch, know, paused, bar, loseBadge, note, go }) {
  const [form, setForm] = useState(null), [reply, setReply] = useState(null), [open, setOpen] = useState(null);
  const times = useMemo(() => know.flatMap((id) => (thing(id).times || []).map(([t, x]) => ({ t, x, m: minutes(t) }))).sort((a, b) => a.m - b.m), [know.join()]);
  const flip = (id) => { play(st.marks[id] ? 'uncross' : 'cross'); buzz(12); patch({ marks: { ...st.marks, [id]: st.marks[id] ? undefined : 'x' } }); };
  const accuse = () => {
    setForm(null);
    if (form.who !== ANSWER.who) { play('phone'); setReply({ who: form.who, text: INNOCENT[form.who], wrong: true }); loseBadge('Wrong person. You lose a badge.'); return; }
    if (form.when !== ANSWER.when || form.why !== ANSWER.why) { setReply({ who: 'percy', text: form.when !== ANSWER.when ? 'Ha! Check your time, small detective. You no even know when.' : 'You no even know why. Go and come back.' }); loseBadge('You had the right person, but not the right story.'); return; }
    play('stamp'); buzz(40); patch({ phase: 'duel', round: 0 });
  };
  return (<div inert={paused}>
    <Bar {...bar} />
    <main className="fixed inset-0 z-10 overflow-y-auto bg-night pt-[calc(4.4rem+var(--st))] pb-[calc(6.5rem+var(--sb))] short:pt-16">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[1fr_1.1fr] lg:gap-10 lg:px-8 lg:pt-8">
        <section><h2 className="text-3xl">What happened, by the clock</h2>
          {times.length ? <ol className="paper mt-3 rounded-xl p-3 text-ink">{times.map((x, i) => <li key={x.t + x.x} className="grid grid-cols-[5.4rem_1fr] gap-2 py-1.5 text-lg leading-snug"><b className="tabular-nums">{times[i - 1]?.t === x.t ? '' : x.t}</b><span>{x.x}</span></li>)}</ol> : <p className="mt-2 text-lg text-mist">Times will appear here when you find them.</p>}
        </section>
        <div className="grid content-start gap-6">
          <section><h2 className="text-3xl">Who could it be?</h2><p className="mt-1 text-lg leading-snug text-mist">Cross out anybody you believe. Nobody will tell you if you are wrong.</p>
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">{c.suspects.map((id) => <li key={id}><button type="button" data-mark={id} aria-pressed={!!st.marks[id]} aria-label={`${who(id).name}${st.marks[id] ? ', crossed out' : ''}`} onClick={() => flip(id)} className="relative block w-full overflow-hidden rounded-xl bg-sheet text-ink"><Photo s={who(id)} className={`aspect-[4/5] w-full transition-opacity ${st.marks[id] ? 'opacity-35 grayscale' : ''}`} /><span className="block py-1 text-center text-lg font-bold">{who(id).name}</span></button></li>)}</ul></section>
          <section><h2 className="text-3xl">What you have</h2>
            <ul className="mt-3 grid gap-1.5">{know.map((id) => <li key={id} className="rounded-xl bg-night-soft"><button type="button" aria-expanded={open === id} onClick={() => { play('tap'); setOpen(open === id ? null : id); }} className="flex min-h-12 w-full items-center px-3.5 text-left text-lg font-bold">{thing(id).name}</button>{open === id && <p className="animate-fade px-3.5 pb-3 text-lg leading-snug text-mist">{thing(id).text}</p>}</li>)}</ul></section>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 bg-night-deep px-4 pt-3 pb-[calc(0.75rem+var(--sb))]"><div className="mx-auto max-w-md"><button type="button" data-accuse="" onClick={() => { play('tap'); setForm({}); }} className="btn btn-main w-full text-xl">Make an accusation</button></div></div>
    </main>
    {form && (<Dialog label="Your accusation" onClose={() => setForm(null)} wide>
      <div className="flex items-start justify-between gap-3"><h2 className="text-3xl">Your accusation</h2><CloseButton onClick={() => setForm(null)} /></div>
      <p className="mt-1 text-lg leading-snug">Be ready to prove it. Getting any part wrong costs a badge.</p>
      <h3 className="mt-4 text-xl">Who?</h3><ul className="mt-1.5 grid grid-cols-6 gap-1.5 max-sm:grid-cols-3">{c.suspects.map((id) => <li key={id}><button type="button" data-who={id} aria-pressed={form.who === id} onClick={() => { play('tap'); setForm({ ...form, who: id }); }} className={`block w-full rounded-lg p-1 text-base font-bold ${form.who === id ? 'bg-pencil text-white' : 'bg-folder'}`}><Photo s={who(id)} className="aspect-[4/3] w-full rounded-md" />{who(id).name}</button></li>)}</ul>
      <h3 className="mt-4 text-xl">Why?</h3><Radio list={WHY} value={form.why} attr="data-why" onPick={(why) => setForm({ ...form, why })} />
      <h3 className="mt-4 text-xl">When was it eaten?</h3><Radio list={WHEN} value={form.when} attr="data-when" onPick={(when) => setForm({ ...form, when })} />
      <button type="button" data-confirm="" disabled={!form.who || !form.why || !form.when} onClick={accuse} className="btn btn-main mt-5 w-full text-xl">{form.who ? `Say it to ${who(form.who).name}’s face` : 'Choose all three'}</button>
    </Dialog>)}
    {reply && !paused && (<Dialog label={`${who(reply.who).name} answers`} onClose={() => setReply(null)}>
      <div className="grid grid-cols-[6rem_1fr] gap-4"><Photo s={who(reply.who)} className="aspect-[4/5] w-full rounded-lg" /><p className="self-center text-xl leading-snug">“{reply.text}”</p></div>
      {reply.wrong && <div className="mt-4 rounded-xl bg-night-deep p-3.5 text-white"><p className="font-display text-xl">The Magpie, just now</p><p className="mt-1 text-lg leading-snug">The detective has picked {who(reply.who).name}. We are not saying anything. We are only laughing.</p></div>}
      {note && <p className="mt-3 text-lg font-semibold">{note.text}</p>}
      <button type="button" data-close-reply="" onClick={() => { play('tap'); setReply(null); }} className="btn btn-ink mt-4 w-full">Back to the case</button>
    </Dialog>)}
  </div>);
}
const Radio = ({ list, value, onPick, attr }) => <ul className="mt-1.5 grid grid-cols-2 gap-1.5">{list.map(([id, label]) => <li key={id}><button type="button" {...{ [attr]: id }} aria-pressed={value === id} onClick={() => { play('tap'); onPick(id); }} className={`h-full min-h-12 w-full rounded-lg px-3 py-2 text-left text-lg leading-tight font-semibold transition-colors ${value === id ? 'bg-pencil text-white' : 'bg-folder hover:bg-folder-deep'}`}>{label}</button></li>)}</ul>;

/* ---------- the argument ---------- */
function Duel({ c, st, patch, know, paused, loseBadge, note, go, onPause }) {
  const n = st.round || 0, d = DUEL[n], p = who(c.culprit), [say, setSay] = useState({ text: d ? d.say : '', k: 0 }), [end, setEnd] = useState(!d), [over, setOver] = useState(false), weak = st.badges === 1, spoken = useSpoken(say.k);
  useEffect(() => { stage()?.interview(p); }, [p]);
  useEffect(() => { stage()?.act({ stress: Math.min(1, 0.1 + n * 0.24) }); stage()?.lean?.(n / 5, 1400); }, [n]);
  useEffect(() => { if (!end) return; hush(0); const t = setTimeout(() => { stage()?.lean?.(1, 5000); setSay((s) => ({ text: weak ? DENIAL : CONFESSION, k: s.k + 1 })); setOver(true); play('heart'); }, still() ? 0 : 1800); return () => clearTimeout(t); }, [end]);
  const show = (id) => {
    if (id === d.accept) { play('sting'); buzz([30, 30, 60]); const next = n + 1; patch({ round: next }); if (DUEL[next]) setSay((s) => ({ text: DUEL[next].say, k: s.k + 1 })); else { setSay((s) => ({ text: '', k: s.k + 1 })); setEnd(true); } return; }
    if (d.near[id]) { play('tap'); return setSay((s) => ({ text: d.near[id], k: s.k + 1 })); }
    setSay((s) => ({ text: FAIL, k: s.k + 1 })); loseBadge('That did not touch him. You lose a badge.');
  };
  return (<div inert={paused}>
    <Bar st={st} onPause={onPause} />
    <Panel label="The argument">
      <div className="flex items-end justify-between gap-3"><h2 className="text-3xl">{p.name}</h2><p className="pb-1 text-base font-semibold" aria-label={`He has ${DUEL.length - n} stories left`}><span className="flex gap-1">{DUEL.map((_, i) => <span key={i} className={`h-2.5 w-7 rounded-full transition-colors duration-500 ${i < n ? 'bg-folder' : 'bg-pencil'}`} />)}</span></p></div>
      <div ref={spoken} className="mt-2.5 min-h-[6rem] scroll-mt-14 rounded-lg slip px-3.5 py-2.5"><Typed key={say.k} text={say.text} voice={p} onDone={() => stage()?.act({ talk: 0 })} onStart={() => stage()?.act({ talk: 1 })} /></div>
      <Note note={note} />
      {!end ? (<><p className="mt-3 text-lg font-semibold">What do you put on the table?</p><Choices ids={know} onPick={show} attr="data-prove" />
        <button type="button" data-leave="" onClick={() => go('case')} className="btn mt-2 min-h-11 w-full text-base underline underline-offset-4">I need more proof first</button></>)
        : over && <button type="button" data-end="" onClick={() => { play('phone'); buzz([200, 120, 200]); patch({ phase: 'twist', weak }); }} className="btn btn-ink mt-3 w-full">{weak ? 'Let him go' : 'Take him away'}</button>}
    </Panel>
  </div>);
}

/* ---------- the phone buzzes ---------- */
function Twist({ onNext }) {
  return (<div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-black p-6 text-white">
    <div className="animate-fade w-full max-w-sm">
      <div className="rounded-[2rem] bg-night-deep p-5 ring-1 ring-night-hover">
        <p className="font-display text-2xl">The Magpie</p><p className="text-base text-mist">Posted at 1:15 am</p>
        <div className="mt-3 grid aspect-[4/3] place-items-center rounded-2xl bg-[#dfe6e6]"><svg viewBox="0 0 200 150" className="h-full w-full" role="img" aria-label="An empty nylon bag on a fridge shelf, with NGOZI written on it"><path d="M0 112h200M0 122h200" stroke="#9fb0b3" strokeWidth="3" /><path d="M46 110c-8-30 2-52 22-60 6-14 20-12 24-2 14-8 28-6 34 6 24 4 34 28 26 56z" fill="#f5f8f8" stroke="#b8c5c7" strokeWidth="2" /><path d="M66 58c10 14 6 30 14 48M112 54c-8 16 4 30-4 52M134 70c-10 8-6 22-12 36" fill="none" stroke="#cdd7d8" strokeWidth="2" /><text x="99" y="94" textAnchor="middle" fontSize="21" fill="#8a1f33" transform="rotate(-6 99 94)" style={{ fontFamily: 'var(--font-display)' }}>NGOZI</text></svg></div>
        <p className="mt-3 text-lg leading-snug">Somebody is about to have a bad morning.</p>
      </div>
      <p className="mt-6 text-xl leading-snug">Percy ate at 12:48. He was gone by one.</p><p className="mt-2 font-display text-3xl leading-tight">So who opened that fridge at 1:12?</p>
      <button type="button" data-paper="" onClick={onNext} className="btn btn-paper mt-6 w-full">Put the phone down</button>
    </div>
  </div>);
}
function Paper({ c, st, solvedBefore, onDone }) {
  const v = st.weak ? c.weak : c, reward = REWARDS[c.id - 1];
  return (<Dialog label="The Evening Lantern" wide>
    <article><h2 className="text-center text-3xl sm:text-4xl">The Evening Lantern</h2><p className="mt-1 border-b-2 border-ink pb-2 text-center text-base font-semibold">Morning edition, by Ada Okafor</p>
      <h3 className="mt-3 text-headline leading-none">{v.headline}</h3>
      <div className="mt-3 grid grid-cols-[8rem_1fr] gap-4 sm:grid-cols-[11rem_1fr]"><Photo s={who(c.culprit)} className="aspect-[4/5] w-full grayscale" /><div className="space-y-2 text-lg leading-snug">{v.paper.map((t) => <p key={t}>{t}</p>)}</div></div></article>
    <div className="mt-4 flex items-center gap-3 rounded-xl bg-night p-3 text-white"><span className="flex gap-1" role="img" aria-label={`${st.badges} of 3 badges kept`}>{[0, 1, 2].map((i) => <Badge key={i} lost={i >= st.badges} />)}</span><p className="leading-snug">{st.weak ? 'He did it, but he never said it. Keep two badges to hear him confess.' : solvedBefore ? `You kept ${st.badges} of 3 badges.` : <><b>{reward[1]}</b> is now on your desk.</>}</p></div>
    <button type="button" data-finish="" onClick={() => onDone(st.badges)} className="btn btn-ink mt-4 w-full">Back to the files</button>
  </Dialog>);
}
