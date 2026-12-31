import { useCallback, useEffect, useRef, useState } from 'react';
import { CASES } from './cases.js';
import Meet from './Meet.jsx';
import { MAX_BADGES, MAX_LABS, buildCase, rankFor, scoreCase, seeded, shuffle, stillPossible } from './engine.js';
import { REWARDS, addRecord, dayKey, liveStreak, load, owned, save, yesterday } from './storage.js';
import { buzz, play, setMusic, setRain, setSound, suspend, unlock } from './audio.js';
import { CHAPTERS } from './story.js';
import { mountStage, preloadStage, stage, unmountStage } from './stage.js';
import { prewarm } from './Photo.jsx';
import Intro from './Intro.jsx';
import Story, { freshChapter } from './Story.jsx';
import { CloseButton, Dialog, Icon } from './ui.jsx';
import StartScreen from './StartScreen.jsx';
import PlayScreen from './PlayScreen.jsx';
import { Briefing, DeskSheet, Dossier, HelpSheet, OverScreen, PauseSheet, RecordsSheet, ResultSheet } from './Sheets.jsx';

let deck = [];
function newFile(n, training) {
  if (!deck.length) deck = shuffle(CASES);
  const [title, blurb, confession] = deck.pop();
  const c = buildCase(n);
  return { ...c, title, blurb, confession, time: c.time + (training ? 60 : 0), key: Math.random() };
}
/** Today's case: the same suspects and statements for everybody who plays on this date. */
function dailyFile() {
  const day = dayKey(), seed = [...day].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
  const n = [12, 4, 6, 7, 8, 9, 10][new Date().getDay()];
  return seeded(seed, () => { const c = buildCase(n), [title, blurb, confession] = shuffle(CASES)[0]; return { ...c, title, blurb, confession, daily: day, key: day }; });
}
const deal = (g, file) => ({ ...g, file, marks: {}, checked: {}, open: file.liar ? file.statements.length : 1, slip: false });

export default function App() {
  const [data, setData] = useState(load);
  const [screen, setScreen] = useState('boot'); // boot, start, files, story, brief, play, over
  const [sheet, setSheet] = useState(null); // help, records, desk
  const [paused, setPaused] = useState(false);
  const [g, setG] = useState(null);
  const [time, setTime] = useState(0);
  const [mode, setMode] = useState('mark'); // mark, look, accuse
  const [dossier, setDossier] = useState(null);
  const [result, setResult] = useState(null);
  const [ending, setEnding] = useState({ place: -1, retired: false });
  const [toast, setToast] = useState(null);
  const [shake, setShake] = useState(false);
  const [lost, setLost] = useState(false);
  const [young, setYoung] = useState(false);
  const canvas = useRef(null), veil = useRef(null);
  const clock = useRef(0);
  const running = screen === 'play' && !paused && !result && !sheet;

  const update = (patch) => setData((d) => { const n = { ...d, ...patch }; save(n); return n; });

  /* ---------- 3D stage ---------- */
  const [leaving, setLeaving] = useState(false);
  // The desk is built after the logo has finished, so loading never makes the animation stutter.
  const introDone = () => {
    const fonts = Promise.race([Promise.all([document.fonts.load('40px Gloock'), document.fonts.load('700 40px "Asap Condensed"'), document.fonts.load('600 40px "Asap Condensed"')]), new Promise((r) => setTimeout(r, 2500))]);
    // Folder labels are painted with the web fonts, so those come first.
    Promise.all([fonts.catch(() => {}), preloadStage().catch(() => {})]).then(() => requestAnimationFrame(() => setTimeout(async () => {
      if (!canvas.current) return;
      await mountStage(canvas.current, veil.current); setScreen('start'); setLeaving(true);
      setTimeout(() => setIntro(false), 450);
    }, 30)));
  };
  const [intro, setIntro] = useState(true);
  useEffect(() => { preloadStage().catch(() => {}); return unmountStage; }, []);
  const have = owned(data), haveKey = have.join();
  useEffect(() => { if (screen !== 'start' && screen !== 'files') return; stage()?.setTrophies(haveKey ? haveKey.split(',') : []); }, [screen, haveKey]);
  useEffect(() => { if (screen === 'start' && !location.hash.startsWith('#meet-')) stage()?.title(); }, [screen]);
  const nextOpen = Math.min(6, Object.keys(data.story).length + 1);
  const stateOf = (id) => (data.story[id] ? 'solved' : id <= nextOpen ? 'open' : 'locked');
  const pickFile = useRef(null);
  pickFile.current = (i) => {
    const id = i + 1;
    if (stateOf(id) === 'locked') { play('tap'); return say('Sealed. Solve the chapter before it first.'); }
    play('paper');
    const begin = () => { if (data.chapter?.id !== id) update({ chapter: freshChapter(id) }); setPaused(false); setScreen('story'); };
    if (stage()) stage().openFolder(i, begin); else begin();
  };
  useEffect(() => { if (screen === 'files') stage()?.folders(CHAPTERS.map((c) => ({ title: c.title, n: c.id, state: stateOf(c.id), stars: data.story[c.id]?.badges })), (i) => pickFile.current(i)); }, [screen]);
  useEffect(() => { if (screen === 'files') stage()?.setInset(0, 0, innerWidth < innerHeight ? 58 : 0); return () => stage()?.setInset(0, 0, 0); }, [screen]);

  /* ---------- sound ---------- */
  const mix = () => { setSound(data.sfx, data.music); setMusic(paused ? 0.2 : screen === 'play' ? 1 : screen === 'story' ? 0.45 : 0.6); setRain(screen === 'start' || screen === 'files'); };
  useEffect(mix, [data.sfx, data.music, paused, screen]);
  useEffect(() => {
    // Browsers only allow audio after a first tap or key press.
    const wake = () => { unlock(); mix(); };
    addEventListener('pointerdown', wake); addEventListener('keydown', wake);
    return () => { removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); };
  }, [data.sfx, data.music, paused, screen]);
  const soundOn = data.sfx || data.music;
  const toggleAll = () => update({ sfx: !soundOn, music: !soundOn });

  /* ---------- run flow ---------- */
  const say = (text) => setToast({ text, id: Math.random() });
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);

  const startRun = () => {
    play('paper');
    setSheet(null);
    const file = newFile(1, !data.trained); prewarm(file.lineup);
    setG(deal({ score: 0, badges: MAX_BADGES, labs: 2, streak: 0, bestStreak: 0, solved: 0 }, file));
    setScreen('brief');
  };
  const dailyDone = data.daily.last === dayKey();
  const startDaily = () => {
    if (dailyDone) { play('tap'); return say(data.daily.won ? `Solved for ${data.daily.score.toLocaleString('en-US')} points. A new case arrives at midnight.` : 'That one got away. A new case arrives at midnight.'); }
    play('paper'); const file = dailyFile(); prewarm(file.lineup);
    setG(deal({ score: 0, badges: MAX_BADGES, labs: 1, streak: 0, bestStreak: 0, solved: 0 }, file));
    setScreen('brief');
  };
  /** Records today's result and returns the line shown on the result sheet. */
  const closeDaily = (won, score) => {
    const streak = won ? (data.daily.last === yesterday() ? data.daily.streak : 0) + 1 : 0, best = Math.max(data.daily.best, streak);
    update({ daily: { last: g.file.daily, streak, best, won, score } });
    return won ? (streak === 1 ? 'Daily streak started. Come back tomorrow to keep it.' : `Daily streak: ${streak} days.${best === 3 && data.daily.best < 3 ? ' A brass star is now on your desk.' : ''}`) : 'Your daily streak starts again tomorrow.';
  };
  /** Things on the desk that answer to a tap. The same choices are in the menu for keyboards and screen readers. */
  const onDesk = useRef(null);
  onDesk.current = (what) => {
    if (sheet || intro || !data.adult) return;
    if (what === 'lamp') { play('tap'); stage().toggleLamp(); }
    else if (what === 'phone') { play('ring'); setTimeout(startDaily, dailyDone ? 0 : 500); }
    else openStory();
  };
  const openStory = () => { play('paper'); if (ch) { setPaused(false); setScreen('story'); } else setScreen('files'); };
  useEffect(() => { if (screen !== 'start' || !stage()) return; const w = stage(); w.onDesk = (k) => onDesk.current(k); w.onThunder = () => play('thunder'); return () => { w.onDesk = w.onThunder = null; }; }, [screen]);
  const openCase = () => {
    play('paper');
    clock.current = g.file.time;
    setTime(g.file.time);
    setMode('mark'); setDossier(null); setResult(null); setToast(null); setPaused(false);
    setScreen('play');
  };
  const finishRun = (retired) => {
    const run = { score: g.score, solved: g.solved, rank: rankFor(g.file.n), at: Date.now() };
    const { records, place } = addRecord(data.records, run);
    update({ records });
    setEnding({ place, retired });
    setPaused(false); setResult(null); setDossier(null); setToast(null);
    play('over');
    setScreen('over');
  };
  const next = () => {
    if (g.file.daily) { play('tap'); setResult(null); setScreen('start'); return; }
    if (!g.badges) return finishRun(false);
    play('paper');
    const file = newFile(result.kind === 'solved' ? g.file.n + 1 : g.file.n); prewarm(file.lineup);
    setG(deal(g, file));
    setResult(null);
    setScreen('brief');
  };
  const closeCold = (kind, badges) => {
    setG((x) => ({ ...x, badges, streak: 0 }));
    setDossier(null); setMode('mark'); setToast(null);
    setResult({ kind, daily: g.file.daily && closeDaily(false, 0) });
    play('wrong'); buzz([80, 60, 80]);
  };

  /* ---------- clock ---------- */
  const timeUp = useRef(null);
  timeUp.current = () => closeCold('time', g.badges - 1);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const before = clock.current;
      clock.current = Math.max(0, before - Math.min(1, (now - last) / 1000));
      last = now;
      if (Math.ceil(clock.current) !== Math.ceil(before) && clock.current <= 10 && clock.current > 0) play('tick');
      setTime(clock.current);
      if (clock.current <= 0) { clearInterval(t); timeUp.current(); }
    }, 200);
    return () => clearInterval(t);
  }, [running]);

  /* ---------- pause when the player leaves ---------- */
  useEffect(() => {
    const leave = () => { if (document.hidden) { if (running || screen === 'story') setPaused(true); suspend(); } };
    const key = (e) => {
      if (e.key !== 'Escape') return;
      if (sheet) setSheet(null);
      else if (screen === 'files') setScreen('start');
      else if (screen === 'story') { if (data.chapter && !['letter', 'confess', 'paper'].includes(data.chapter.phase)) setPaused((p) => !p); }
      else if (screen !== 'play' || result) return;
      else if (dossier !== null) setDossier(null);
      else if (mode !== 'mark') setMode('mark');
      else setPaused((p) => !p);
    };
    document.addEventListener('visibilitychange', leave); addEventListener('keydown', key);
    return () => { document.removeEventListener('visibilitychange', leave); removeEventListener('keydown', key); };
  }, [running, sheet, screen, result, dossier, mode]);

  /* ---------- moves ---------- */
  const mark = (id) => {
    const m = g.marks[id];
    if (m === 'lab' || m === 'alibi') { play('tap'); return say(`${g.file.lineup[id].name} has already been cleared.`); }
    play(m ? 'uncross' : 'cross'); buzz(12);
    setG({ ...g, marks: { ...g.marks, [id]: m ? undefined : 'x' } });
  };
  const inspect = useCallback((id) => { play('tap'); buzz(15); setMode('mark'); setDossier(id); }, []);

  const accuse = (id) => {
    const { file } = g;
    setDossier(null); setMode('mark');
    if (id !== file.culprit) {
      const badges = g.badges - 1;
      if (!badges) return closeCold('wrong', 0);
      setG({ ...g, badges, streak: 0, slip: true, marks: { ...g.marks, [id]: 'alibi' } });
      play('wrong'); buzz([80, 60, 80]);
      setShake(true); setTimeout(() => setShake(false), 400);
      return say(`${file.lineup[id].name} has an alibi. You lose a badge.`);
    }
    const { lines, total } = scoreCase({ n: file.n, timeLeft: clock.current, sealed: file.statements.length - g.open, liar: file.liar, streak: g.streak });
    // A case with a wrong accusation in it still counts, but it does not build the streak.
    const streak = g.slip ? 0 : g.streak + 1;
    const promoted = !file.daily && file.n % 4 === 0;
    const rank = rankFor(file.n + 1);
    const perks = [g.badges < MAX_BADGES && 'one badge back', g.labs < MAX_LABS && 'a new lab test'].filter(Boolean).join(' and ');
    play('solve'); if (promoted) play('promote'); buzz(40);
    setG({
      ...g, streak, score: g.score + total, solved: g.solved + 1, bestStreak: Math.max(g.bestStreak, streak),
      badges: Math.min(MAX_BADGES, g.badges + (promoted ? 1 : 0)), labs: Math.min(MAX_LABS, g.labs + (promoted ? 1 : 0)),
    });
    if (!data.trained && !file.daily) update({ trained: true });
    setResult({
      kind: 'solved', lines, total, daily: file.daily && closeDaily(true, total),
      promoted: promoted && (rank === rankFor(file.n) ? 'Commended for your service' : `Promoted to ${rank.toLowerCase()}`),
      perks: perks ? `You get ${perks}.` : 'Your badges and lab kit are already full.',
    });
  };

  const act = {
    pause: () => { play('tap'); setPaused(true); },
    inspect,
    tap: (id) => (mode === 'mark' ? mark(id) : inspect(id)),
    check: (i) => { play('tap'); setG({ ...g, checked: g.file.liar ? { [i]: !g.checked[i] } : { ...g.checked, [i]: !g.checked[i] } }); },
    open: () => { play('type'); setG({ ...g, open: Math.min(g.file.statements.length, g.open + 1) }); },
    look: () => { play('tap'); setMode(mode === 'look' ? 'mark' : 'look'); },
    lab: () => {
      const innocent = g.file.lineup.filter((s) => !g.marks[s.id] && s.id !== g.file.culprit);
      if (!g.labs || !innocent.length) return;
      const s = innocent[Math.floor(Math.random() * innocent.length)];
      play('lab');
      setG({ ...g, labs: g.labs - 1, marks: { ...g.marks, [s.id]: 'lab' } });
      say(`The lab has cleared ${s.name}.`);
    },
    accuse: () => {
      play('tap');
      if (mode === 'accuse') return setMode('mark');
      const left = g.file.lineup.filter((s) => !g.marks[s.id]);
      if (left.length === 1) return inspect(left[0].id);
      if (!left.length) return say('Everyone is ruled out. Bring somebody back first.');
      setMode('accuse');
    },
  };

  /* ---------- first-case coaching ---------- */
  let coach = null;
  if (screen === 'play' && !data.trained && g.file.n === 1 && !g.file.daily) {
    const fits = stillPossible(g.file, g.open);
    const wrong = fits.find((id) => g.marks[id] === 'x');
    const todo = g.file.lineup.filter((s) => !fits.includes(s.id) && !g.marks[s.id]).length;
    const left = fits.filter((id) => !g.marks[id]).length;
    if (wrong !== undefined) coach = { text: `${g.file.lineup[wrong].name} still fits the statements. Tap to bring them back.` };
    else if (todo) coach = { text: `Read the statement, then tap everyone who does not match. ${todo} to rule out.` };
    else if (left > 1) coach = { on: 'open', text: `${left} suspects still fit. Open the next statement.` };
    else coach = { text: 'Only one suspect fits. Tap Accuse.' };
  }

  const blocked = paused || !!result || dossier !== null || !!sheet;
  const closeSheet = () => { play('tap'); setSheet(null); };
  const ch = data.chapter;
  const leaveStory = () => { setPaused(false); setScreen('files'); };
  const failChapter = () => { setLost(true); };
  const doneChapter = (badges) => { const best = Math.max(badges, data.story[ch.id]?.badges || 0); update({ story: { ...data.story, [ch.id]: { badges: best } }, chapter: null }); setScreen(ch.id === 6 ? 'start' : 'files'); };
  const pauseProps = { sfx: data.sfx, music: data.music, onSfx: () => update({ sfx: !data.sfx }), onMusic: () => update({ music: !data.music }), onResume: () => { play('tap'); setPaused(false); }, onHelp: () => setSheet('help') };
  return (
    <>
      <canvas ref={canvas} className="fixed inset-0 h-full w-full touch-none" aria-hidden="true" />
      <div ref={veil} className="pointer-events-none fixed inset-0 bg-night-deep transition-opacity duration-250" aria-hidden="true" />

      {intro && <Intro leaving={leaving} onReady={introDone} />}
      {screen === 'start' && !location.hash.startsWith('#meet-') && <StartScreen inert={!!sheet || !data.adult} data={data} streak={liveStreak(data.daily)} dailyDone={dailyDone} soundOn={soundOn} onSound={toggleAll} onDaily={startDaily} onEndless={startRun}
        onStory={openStory} onHelp={() => { play('paper'); setSheet('help'); }} onRecords={() => { play('paper'); setSheet('records'); }} onDesk={() => { play('paper'); setSheet('desk'); }} />}
      {screen === 'start' && !intro && location.hash.startsWith('#meet-') && <Meet id={location.hash.slice(6)} />}
      {screen === 'files' && (
        <main className="pointer-events-none fixed inset-0 z-10">
          <h1 className="sr-only">Story files</h1>
          <button type="button" onClick={() => { play('tap'); setScreen('start'); }} aria-label="Back to the desk" className="pointer-events-auto fixed top-[calc(0.625rem+var(--st))] left-[calc(0.625rem+var(--sl))] grid size-12 place-items-center rounded-xl bg-night transition-colors hover:bg-night-soft lg:top-5 lg:left-6"><Icon name="back" /></button>
          <ol className={stage() ? '' : 'pointer-events-auto mx-auto grid max-w-md gap-3 p-5 pt-20'}>{CHAPTERS.map((c, i) => <li key={c.id}><button type="button" data-file={c.id} onClick={() => pickFile.current(i)} className={stage() ? 'sr-only focus:not-sr-only focus:fixed focus:inset-x-4 focus:bottom-4 focus:rounded-xl focus:bg-night focus:p-4 focus:text-lg focus:font-bold' : 'btn btn-paper w-full'}>Chapter {c.id}, {c.title}, {{ solved: 'solved', open: 'open', locked: 'sealed' }[stateOf(c.id)]}</button></li>)}</ol>
        </main>
      )}
      {screen === 'story' && ch && <Story key={ch.id} st={ch} setSt={(chapter) => update({ chapter })} solvedBefore={!!data.story[ch.id]} paused={paused || !!sheet || lost} onPause={() => { play('tap'); setPaused(true); }} onDone={doneChapter} onFail={failChapter} onLeave={leaveStory} />}
      {screen === 'story' && paused && !lost && sheet !== 'help' && <PauseSheet {...pauseProps} info={`Chapter ${ch.id}, ${CHAPTERS[ch.id - 1].title}. Your progress is saved.`} quitLabel="Leave this chapter" quitNote="You can carry on from here later." onQuit={() => { play('paper'); leaveStory(); }} />}
      {screen === 'story' && lost && (
        <Dialog label="Off the case">
          <h2 className="text-4xl">Off the case</h2>
          <p className="mt-2 text-lg leading-snug">That was your last badge. The Chief has another one in her drawer, {CHAPTERS[ch.id - 1].deep ? 'and your notes are safe. Look at the times again before you accuse anybody.' : 'but you will have to question everybody again. Your evidence is safe.'}</p>
          <button type="button" data-retry="" onClick={() => { play('paper'); setLost(false); update({ chapter: { ...freshChapter(ch.id), ...(CHAPTERS[ch.id - 1].deep ? { ...ch, badges: 3, phase: 'case' } : { phase: 'talk', found: ch.found }) } }); }} className="btn btn-ink mt-5 w-full">Take the badge</button>
          <button type="button" onClick={() => { play('paper'); setLost(false); update({ chapter: null }); setScreen('files'); }} className="btn btn-paper mt-3 w-full">Back to the files</button>
        </Dialog>
      )}

      {screen === 'brief' && <Briefing file={g.file} onOpen={openCase} onHome={() => { play('tap'); setScreen('start'); }} />}
      {screen === 'play' && <PlayScreen key={g.file.key} g={g} time={time} mode={mode} shake={shake} coach={coach} toast={toast} inert={blocked} act={act} />}
      {screen === 'over' && <OverScreen g={g} records={data.records} {...ending} onAgain={startRun} onHome={() => { play('tap'); setScreen('start'); }} />}
      {toast && (screen === 'start' || screen === 'files') && <p role="status" className="animate-fade fixed inset-x-4 top-20 z-30 mx-auto w-fit max-w-sm rounded-xl bg-sheet px-4 py-3 text-center text-lg leading-snug font-bold text-ink">{toast.text}</p>}

      {screen === 'play' && dossier !== null && !paused && !result && (
        <Dossier s={g.file.lineup[dossier]} mark={g.marks[dossier]} onClose={() => { play('tap'); setDossier(null); }} onMark={() => { mark(dossier); setDossier(null); }} onAccuse={() => accuse(dossier)} />
      )}
      {screen === 'play' && result && <ResultSheet g={g} result={result} onNext={next} />}
      {screen === 'play' && paused && !result && sheet !== 'help' && (
        <PauseSheet {...pauseProps} info={g.file.daily ? `Daily case, ${g.file.title}. The clock has stopped.` : `Case ${g.file.n}, ${rankFor(g.file.n).toLowerCase()}, ${g.score.toLocaleString('en-US')} points. The clock has stopped.`}
          quitLabel={g.file.daily ? 'Give up on today' : 'End this run'} quitNote={g.file.daily ? 'This counts as your try for today.' : `Your score of ${g.score.toLocaleString('en-US')} will be saved.`}
          onQuit={() => { if (g.file.daily) { closeDaily(false, 0); setPaused(false); setScreen('start'); } else finishRun(true); }} />
      )}
      {screen === 'start' && !intro && !data.adult && !location.hash.startsWith('#meet-') && (
        <Dialog label="For adults only">
          <h2 className="text-4xl">18 and over only</h2>
          <p className="mt-3 text-lg leading-snug">These stories are for adults. They involve vaping, cheating and leaked private pictures. Nothing explicit is shown, and everybody in them is an adult.</p>
          <button type="button" data-adult="" onClick={() => { play('paper'); update({ adult: true }); }} className="btn btn-ink mt-5 w-full">I am 18 or older</button>
          <button type="button" data-minor="" onClick={() => { play('tap'); setYoung(true); }} className="btn btn-paper mt-3 w-full">I am under 18</button>
          {young && <p role="status" className="mt-3 text-lg leading-snug font-bold">This game is not for you yet. Please close this page.</p>}
        </Dialog>
      )}
      {sheet === 'help' && <HelpSheet onClose={closeSheet} />}
      {sheet === 'records' && <RecordsSheet records={data.records} onClose={closeSheet} onStart={startRun} />}
      {sheet === 'desk' && <DeskSheet rewards={REWARDS} have={have} onClose={closeSheet} />}
    </>
  );
}
