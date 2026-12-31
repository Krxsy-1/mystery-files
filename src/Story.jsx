import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS } from './story.js';
import { who } from './cast.js';
import { stage } from './stage.js';
import { isShort, isSide } from './layout.js';
import { REWARDS } from './storage.js';
import { MAX_BADGES } from './engine.js';
import { buzz, play } from './audio.js';
import Photo, { prewarm } from './Photo.jsx';
import PlayScreen from './PlayScreen.jsx';
import { Dossier } from './Sheets.jsx';
import { Badge, CloseButton, Dialog, Icon, Stamp, Typed } from './ui.jsx';

export const freshChapter = (id) => ({ id, phase: 'letter', found: [], cracked: [], asked: {}, marks: {}, checked: {}, badges: MAX_BADGES });

/** Panel that floats over the 3D view: along the bottom on phones, on the right on wide screens. */
function Panel({ label, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const measure = () => { const wide = isSide(); stage()?.setInset(wide ? 0 : el.offsetHeight - 16, wide ? innerWidth - el.offsetLeft : 0, isShort() || !wide ? 62 : 0); };
    const ro = new ResizeObserver(measure); ro.observe(el); addEventListener('resize', measure); measure();
    return () => { ro.disconnect(); removeEventListener('resize', measure); stage()?.setInset(0, 0, 0); };
  }, []);
  return <section ref={ref} aria-label={label} className="animate-sheet pointer-events-auto fixed inset-x-0 bottom-0 z-10 mx-auto flex max-h-[62dvh] max-w-2xl flex-col rounded-tr-3xl bg-folder px-2 pt-2 pb-[var(--sb)] text-ink side:right-[calc(1.5rem+var(--sr))] side:bottom-6 side:left-auto side:max-h-[calc(100dvh-7.5rem)] side:w-[min(27rem,46vw)] side:rounded-b-3xl side:pb-2 short:right-[calc(0.5rem+var(--sr))] short:bottom-[calc(0.5rem+var(--sb))] short:max-h-[calc(100dvh-2rem-var(--sb))]"><span className="absolute -top-4 left-0 h-5 w-32 rounded-t-xl bg-folder" aria-hidden="true" /><div className="paper min-h-0 overflow-y-auto overscroll-contain rounded-t-xl px-3 pt-3 pb-4 side:rounded-b-xl lg:p-5">{children}</div></section>;
}

const PHASES = [['scene', 'Scene'], ['talk', 'Witnesses'], ['lineup', 'Line-up']];
function TopBar({ c, st, onPause, onPhase, open }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center gap-1.5 pt-[calc(0.5rem+var(--st))] pr-[calc(0.5rem+var(--sr))] pl-[calc(0.5rem+var(--sl))] lg:gap-2 lg:px-6 lg:pt-5 short:right-[calc(min(27rem,46vw)+0.5rem+var(--sr))] short:p-2 short:pl-[calc(0.5rem+var(--sl))]">
      <button type="button" onClick={onPause} aria-label="Pause" className="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-xl bg-night transition-colors hover:bg-night-soft"><Icon name="pause" /></button>
      <div className="hidden min-w-0 flex-1 px-1 lg:block short:hidden [text-shadow:0_1px_3px_var(--color-night-deep)]"><p className="truncate font-display text-xl leading-tight">{c.title}</p><p className="truncate text-base leading-tight">{c.place}</p></div>
      <div className="order-last flex h-12 shrink-0 items-center gap-0.5 rounded-xl bg-night px-2 max-[359px]:gap-0 max-[359px]:px-1.5" role="img" aria-label={`${st.badges} of ${MAX_BADGES} badges left`}>{Array.from({ length: MAX_BADGES }, (_, i) => <Badge key={i} lost={i >= st.badges} />)}</div>
      <nav aria-label="Investigation" className="pointer-events-auto flex min-w-0 flex-1 gap-0.5 rounded-xl bg-night p-0.5 lg:flex-none short:flex-1">
        {PHASES.map(([id, label]) => <button key={id} type="button" disabled={!open} aria-current={st.phase === id ? 'step' : undefined} onClick={() => onPhase(id)} className={`min-h-11 min-w-11 flex-auto rounded-lg px-1 text-base font-bold whitespace-nowrap transition-colors max-[359px]:px-0 max-[359px]:text-[0.9375rem] lg:px-4 lg:text-lg short:px-1 short:text-base ${st.phase === id ? 'bg-folder text-ink' : 'hover:bg-night-soft'} disabled:cursor-not-allowed ${!open && st.phase !== id ? 'text-mist/85' : ''}`}>{label}</button>)}
      </nav>
    </header>
  );
}

const splitClue = (text) => { const m = text.match(/^(.*?\b(?:has|wears|wear))\s(.*)$/); return { pre: `${m[1]} `, key: m[2], post: '.' }; };

export default function Story({ st, setSt, solvedBefore, paused, onPause, onDone, onFail, onLeave }) {
  const c = CHAPTERS[st.id - 1];
  const cast = useMemo(() => c.suspects.map((id, i) => ({ ...who(id), key: id, id: i })), [c]);
  const [held, setHeld] = useState(null);      // evidence in hand
  const [wait, setWait] = useState(false);     // the scene is still on its way
  const [line, setLine] = useState(null);      // flavour text in the scene
  const [talk, setTalk] = useState(null);      // witness being interviewed
  const [dossier, setDossier] = useState(null);
  const [mode, setMode] = useState('mark');
  const [note, setNote] = useState(null);
  const [shake, setShake] = useState(false);
  const live = useRef(st); live.current = st;
  const all = st.found.length === c.evidence.length;
  const patch = useCallback((p) => { live.current = { ...live.current, ...p }; setSt(live.current); }, [setSt]);
  useEffect(() => prewarm(cast), [cast]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 3200); return () => clearTimeout(t); }, [note]);

  /* ---------- keep the 3D view in step ---------- */
  const find = useCallback((id) => { if (live.current.found.includes(id)) return; play('shutter'); buzz(20); setLine(null); setHeld(id); stage()?.inspect(id); }, []);
  useEffect(() => {
    if (st.phase !== 'scene') return;
    stage()?.room(c.room, c.evidence.filter((e) => !live.current.found.includes(e.id)), { onFind: find, onSay: (t) => { play('tap'); setLine(t || 'Nothing there. Keep looking.'); }, onWait: setWait });
    return () => stage()?.inspect(null);
  }, [st.phase, c, find]);
  useEffect(() => { stage()?.warm(c.room); stage()?.prepare([...c.interviews.map((i) => i.who), c.culprit]); }, [c]);
  useEffect(() => { if (st.phase === 'talk') stage()?.interview(who(talk || c.interviews[0].who)); }, [st.phase, talk, c]);
  useEffect(() => { if (st.phase === 'confess') stage()?.interview(who(c.culprit)); }, [st.phase, c]);

  const bag = () => { play('paper'); stage()?.inspect(null); stage()?.dropEvidence(held); patch({ found: [...st.found, held] }); setHeld(null); };
  const go = (phase) => { play('tap'); setMode('mark'); setDossier(null); setTalk(null); setLine(null); patch({ phase }); };
  const loseBadge = (text) => {
    const badges = live.current.badges - 1; patch({ badges }); play('wrong'); buzz([80, 60, 80]); setShake(true); setTimeout(() => setShake(false), 400);
    if (badges <= 0) onFail(); else setNote(text);
  };

  /* ---------- letter ---------- */
  if (st.phase === 'letter') return (
    <Dialog label={c.title} onClose={onLeave} wide>
      <div className="flex items-start justify-between gap-3"><h2 className="text-headline">{c.title}</h2><CloseButton onClick={onLeave} /></div>
      <p className="mt-1 text-lg font-semibold">{c.place}</p>
      <div className="mt-4 space-y-3 text-lg leading-snug"><p>Detective,</p>{c.letter.map((t) => <p key={t}>{t}</p>)}<p className="font-display text-xl">Chief Imani Cole</p></div>
      <ul className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cast.length}, minmax(0, 1fr))` }}>{cast.map((s) => <li key={s.key} className="min-w-0"><Photo s={s} className="aspect-[4/5] w-full rounded-lg" /><span className="block truncate text-center text-base font-semibold">{s.name}</span></li>)}</ul>
      <button type="button" data-go="" onClick={() => go('scene')} className="btn btn-ink mt-5 min-h-15 w-full text-xl">Go to the scene</button>
    </Dialog>
  );

  /* ---------- confession and newspaper ---------- */
  if (st.phase === 'confess') return (
    <Panel label="Confession">
      <h2 className="text-3xl">{who(c.culprit).name} did it</h2>
      <div className="mt-2 min-h-32"><Typed key="confess" text={c.confession} voice={who(c.culprit)} /></div>
      <button type="button" data-paper="" onClick={() => { play('paper'); patch({ phase: 'paper' }); }} className="btn btn-ink mt-3 w-full">Read the morning paper</button>
    </Panel>
  );
  if (st.phase === 'paper') {
    const reward = REWARDS[c.id - 1];
    return (
      <Dialog label="The Evening Lantern" wide>
        <article >
          <h2 className="text-center text-3xl sm:text-4xl">The Evening Lantern</h2>
          <p className="mt-1 border-b-2 border-ink pb-2 text-center text-base font-semibold">{c.id === 6 ? 'Special edition, no byline' : 'Morning edition, by Ada Okafor'}</p>
          <h3 className="mt-3 text-headline leading-none">{c.headline}</h3>
          <div className="mt-3 grid grid-cols-[8rem_1fr] gap-4 sm:grid-cols-[11rem_1fr]"><Photo s={who(c.culprit)} className="aspect-[4/5] w-full grayscale" /><div className="space-y-2 text-lg leading-snug">{c.paper.map((t) => <p key={t}>{t}</p>)}</div></div>
        </article>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-night p-3 text-white"><span className="flex gap-1" role="img" aria-label={`${st.badges} of 3 badges kept`}>{[0, 1, 2].map((i) => <Badge key={i} lost={i >= st.badges} />)}</span><p className="leading-snug">{solvedBefore ? `You kept ${st.badges} of 3 badges.` : <><b>{reward[1]}</b> is now on your desk.</>}</p></div>
        <button type="button" data-finish="" onClick={() => onDone(st.badges)} className="btn btn-ink mt-4 w-full">{c.id === 6 ? 'Close the last file' : 'Back to the files'}</button>
      </Dialog>
    );
  }

  /* ---------- line-up ---------- */
  if (st.phase === 'lineup') {
    const clues = [...c.evidence.filter((e) => e.clue && st.found.includes(e.id)).map((e) => ({ ...splitClue(e.clue), who: e.name })), ...c.interviews.filter((i) => st.cracked.includes(i.who)).map((i) => ({ ...splitClue(i.clue), who: `${who(i.who).name}’s statement` }))];
    const g = { file: { lineup: cast, statements: clues, cols: 3, rows: 2, n: c.id, title: c.title, story: true }, marks: st.marks, checked: st.checked, open: clues.length, badges: st.badges };
    const mark = (id) => { if (st.marks[id] === 'alibi') return setNote(`${cast[id].name} has an alibi.`); play(st.marks[id] ? 'uncross' : 'cross'); buzz(12); patch({ marks: { ...st.marks, [id]: st.marks[id] ? undefined : 'x' } }); };
    const accuse = (id) => { setDossier(null); setMode('mark'); if (cast[id].key !== c.culprit) { patch({ marks: { ...st.marks, [id]: 'alibi' } }); return loseBadge(`${cast[id].name} has an alibi. You lose a badge.`); } play('solve'); buzz(40); patch({ phase: 'confess' }); };
    const missing = c.interviews.length - st.cracked.length;
    const act = {
      pause: onPause, tap: (id) => { if (mode === 'mark') mark(id); else { setMode('mark'); play('tap'); setDossier(id); } }, inspect: (id) => { play('tap'); setDossier(id); },
      check: (i) => { play('tap'); patch({ checked: { ...st.checked, [i]: !st.checked[i] } }); }, look: () => { play('tap'); setMode(mode === 'look' ? 'mark' : 'look'); },
      accuse: () => { play('tap'); if (mode === 'accuse') return setMode('mark'); const left = cast.filter((s) => !st.marks[s.id]); if (left.length === 1) return setDossier(left[0].id); if (!left.length) return setNote('Everyone is ruled out. Bring somebody back first.'); setMode('accuse'); },
    };
    return (<>
      <PlayScreen g={g} time={0} mode={mode} shake={shake} toast={note && { text: note, id: note }} inert={paused || dossier !== null} act={act}
        nav={<div className="mx-2.5 mb-2 flex gap-1 rounded-xl bg-night-deep p-1 lg:mx-0 short:mr-0 short:mb-1.5 short:p-0.5">{PHASES.map(([id, l]) => <button key={id} type="button" aria-current={id === 'lineup' ? 'step' : undefined} onClick={() => id !== 'lineup' && go(id)} className={`min-h-11 flex-1 rounded-lg text-lg font-bold transition-colors ${id === 'lineup' ? 'bg-folder text-ink' : 'hover:bg-night-soft'}`}>{l}</button>)}</div>}
        coach={missing ? { text: `${missing === 1 ? 'One witness is' : 'Both witnesses are'} still lying to you. Catch ${missing === 1 ? 'them' : 'one'} to narrow this down.` } : null} />
      {dossier !== null && !paused && <Dossier s={cast[dossier]} job={cast[dossier].job} mark={st.marks[dossier]} onClose={() => { play('tap'); setDossier(null); }} onMark={() => { mark(dossier); setDossier(null); }} onAccuse={() => accuse(dossier)} />}
    </>);
  }

  /* ---------- scene ---------- */
  const item = held && c.evidence.find((e) => e.id === held);
  const missing = c.evidence.filter((e) => !st.found.includes(e.id));
  if (st.phase === 'scene') return (<div inert={paused}>
    <TopBar c={c} st={st} onPause={onPause} onPhase={go} open={all && !held} />
    <Panel label="Evidence">
      {item ? (<div className="animate-fade">
        <h2 className="text-3xl">{item.name}</h2><p className="mt-1.5 text-lg leading-snug">{item.text}</p>
        {item.clue && <p className="mt-3 rounded-lg slip px-3 py-2.5 text-lg">{splitClue(item.clue).pre}<mark className="circled">{splitClue(item.clue).key}</mark>.</p>}
        {item.proof && <p className="mt-3 rounded-lg slip px-3 py-2.5 text-lg">Somebody’s story will not survive this. Keep it for the interviews.</p>}
        <button type="button" data-bag="" onClick={bag} className="btn btn-ink mt-4 w-full">Bag it</button>
      </div>) : (<>
        <div className="flex items-center justify-between gap-3"><h2 className="text-2xl">{all ? 'You have everything' : `${st.found.length} of ${c.evidence.length} pieces found`}</h2>
          {!all && <button type="button" data-hint="" onClick={() => { play('lab'); stage()?.hint(missing[0].id); setLine('Look inside the bright ring.'); }} className="btn btn-paper min-h-11 px-3 text-base"><Icon name="look" size={18} />Hint</button>}</div>
        <ul className="mt-3 grid grid-cols-2 gap-1.5">{c.evidence.map((e, i) => { const f = st.found[i] && c.evidence.find((x) => x.id === st.found[i]); return <li key={e.id} className={`flex min-h-11 items-center rounded-lg px-2.5 text-base leading-tight font-semibold ${f ? 'slip' : 'border-2 border-dashed border-ink-soft'}`}>{f ? f.name : ''}</li>; })}</ul>
        {!stage() && !all && <div className="mt-3 grid gap-2">{missing.map((e, i) => <button key={e.id} type="button" onClick={() => find(e.id)} className="btn btn-paper">Search spot {i + 1}</button>)}</div>}
        {all ? <button type="button" data-next-phase="" onClick={() => go('talk')} className="btn btn-ink mt-3 w-full">Talk to the witnesses</button>
          : <p role="status" className="mt-3 min-h-12 text-lg leading-snug">{line || 'Drag to look around, pinch to zoom, and tap anything that seems out of place.'}</p>}
      </>)}
    </Panel>
  </div>);

  /* ---------- witnesses ---------- */
  return (<div inert={paused}>
    <TopBar c={c} st={st} onPause={onPause} onPhase={go} open />
    <Interview key={talk || c.interviews[0].who} c={c} st={st} patch={patch} current={talk || c.interviews[0].who} onPick={(id) => { play('tap'); setTalk(id); }} onWrong={loseBadge} note={note} onLineup={() => go('lineup')} />
  </div>);
}

function Interview({ c, st, patch, current, onPick, onWrong, note, onLineup }) {
  const iv = c.interviews.find((i) => i.who === current), person = who(current), cracked = st.cracked.includes(current), asked = st.asked[current] || [];
  const [say, setSay] = useState({ text: cracked ? iv.crack : iv.hello, i: null, k: 0 });
  const [doubt, setDoubt] = useState(null); // index of the answer being challenged
  const other = c.interviews.find((i) => i.who !== current), both = st.cracked.length === c.interviews.length;
  useEffect(() => { stage()?.act({ stress: cracked ? 0.75 : 0 }); }, [cracked]);
  const ask = (i) => { play('tap'); setDoubt(null); if (!asked.includes(i)) patch({ asked: { ...st.asked, [current]: [...asked, i] } }); setSay({ text: iv.qa[i][1], i, k: say.k + 1 }); stage()?.act({ stress: i === iv.lie ? 0.6 : 0 }); };
  const show = (e) => {
    if (doubt === iv.lie && e.id === iv.proof) { play('sting'); buzz([30, 30, 60]); setDoubt(null); patch({ cracked: [...st.cracked, current] }); setSay({ text: iv.crack, i: null, k: say.k + 1 }); return; }
    setDoubt(null); setSay({ text: 'That proves nothing, detective. Are you feeling all right?', i: null, k: say.k + 1 }); stage()?.act({ stress: 0 }); onWrong('That did not fit the answer. You lose a badge.');
  };
  return (
    <Panel label={`Interview with ${person.name}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0"><h2 className="text-3xl">{person.name}</h2><p className="truncate text-base leading-tight">{person.job}</p></div>
        {cracked ? <span className="text-pencil"><Stamp tilt={-6} className="text-lg">Cracked</Stamp></span> : null}
        <button type="button" data-other="" onClick={() => onPick(other.who)} className="flex min-h-12 items-center gap-2 rounded-xl bg-folder py-1 pr-3 pl-1 font-bold transition-colors hover:bg-folder-deep"><Photo s={who(other.who)} className="h-11 w-9 rounded-lg" />{who(other.who).name}{st.cracked.includes(other.who) && <Icon name="check" size={18} />}</button>
      </div>
      <div className="mt-2.5 min-h-[4.4rem] rounded-lg slip px-3.5 py-2.5"><Typed key={say.k} text={say.text} voice={person} onDone={() => stage()?.act({ talk: 0 })} onStart={() => stage()?.act({ talk: 1 })} /></div>
      {note && <p role="status" className="animate-fade mt-2 rounded-lg bg-night px-3 py-2 font-semibold text-white">{note}</p>}
      {cracked ? (<>
        <p className="mt-2 px-1 text-lg leading-snug font-semibold">New clue: {iv.clue.charAt(0).toLowerCase() + iv.clue.slice(1)}.</p>
        <button type="button" data-lineup="" onClick={both ? onLineup : () => onPick(other.who)} className="btn btn-ink mt-3 w-full">{both ? 'Go to the line-up' : `Talk to ${who(other.who).name}`}</button>
      </>) : doubt !== null ? (<div className="animate-fade">
        <p className="mt-3 text-lg leading-snug font-semibold">Which piece of evidence proves that is a lie?</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">{c.evidence.map((e) => <button key={e.id} type="button" data-show={e.id} onClick={() => show(e)} className="btn btn-paper min-h-13 px-2 text-base">{e.name}</button>)}</div>
        <button type="button" onClick={() => { play('tap'); setDoubt(null); }} className="btn mt-2 min-h-11 w-full text-base underline underline-offset-4">Go back</button>
      </div>) : (<>
        <ul className="mt-2 grid gap-1.5">{iv.qa.map(([q], i) => <li key={q}><button type="button" data-ask={i} onClick={() => ask(i)} aria-pressed={say.i === i} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-lg leading-tight font-semibold transition-colors ${say.i === i ? 'bg-night text-white' : 'bg-folder hover:bg-folder-deep'}`}>{q}{asked.includes(i) && <Icon name="check" size={18} />}</button></li>)}</ul>
        <button type="button" data-challenge="" disabled={say.i === null} onClick={() => { play('tap'); setDoubt(say.i); }} className="btn btn-main mt-2.5 w-full">{say.i === null ? 'Ask a question first' : 'That is a lie'}</button>
        <p className="mt-2 -mb-1.5 text-center text-base leading-snug">Watch the eyes. A wrong challenge costs a badge.</p>
      </>)}
    </Panel>
  );
}
