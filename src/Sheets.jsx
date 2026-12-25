import { useState } from 'react';
import Photo from './Photo.jsx';
import { WHATS_NEW, rankFor, traits } from './engine.js';
import { Badge, CloseButton, CountUp, Cross, Dialog, Icon, Stamp, Toggle, num } from './ui.jsx';

const Mug = ({ s, className = '', children }) => (
  <div className={`relative overflow-hidden rounded-xl bg-wall ${className}`}><Photo s={s} className="absolute inset-0 h-full w-full" />{children}</div>
);

export function Dossier({ s, job, mark, onClose, onMark, onAccuse }) {
  const locked = mark === 'lab' || mark === 'alibi';
  return (
    <Dialog label={`${s.name}, closer look`} onClose={onClose}>
      <div className="flex items-start justify-between"><h2 className="text-4xl">{s.name}</h2><CloseButton onClick={onClose} /></div>{job && <p className="text-lg">{job}</p>}
      <div className="mt-3 grid grid-cols-[1.1fr_1fr] gap-4">
        <Mug s={s} className="h-52" />
        <ul className="self-center space-y-1 text-lg leading-snug font-semibold">{traits(s).map((t) => <li key={t} className="first-letter:uppercase">{t}</li>)}</ul>
      </div>
      {locked ? <p className="mt-4 font-semibold">{mark === 'lab' ? 'The lab has cleared this suspect.' : 'You already accused them, and they have an alibi.'}</p> : (
        <div className="mt-5 grid gap-3">
          <button type="button" onClick={onAccuse} data-confirm="" className="btn btn-main">Accuse {s.name}</button>
          <button type="button" onClick={onMark} className="btn btn-paper">{mark ? 'Bring back into the line-up' : 'Rule out'}</button>
          <p className="text-center text-base">A wrong accusation costs you a badge.</p>
        </div>
      )}
    </Dialog>
  );
}

export function PauseSheet({ info, quitLabel, quitNote, sfx, music, onSfx, onMusic, onResume, onHelp, onQuit }) {
  const [sure, setSure] = useState(false);
  return (
    <Dialog label="Paused" onClose={onResume}>
      <h2 className="text-4xl">Paused</h2>
      <p className="mt-1 text-lg">{info}</p>
      <div className="mt-4"><Toggle label="Sound effects" on={sfx} onClick={onSfx} /><Toggle label="Music" on={music} onClick={onMusic} /></div>
      <div className="mt-4 grid gap-3">
        <button type="button" onClick={onResume} className="btn btn-ink"><Icon name="play" size={18} />Back to the case</button>
        <button type="button" onClick={onHelp} className="btn btn-paper">How to play</button>
        {sure
          ? <div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => setSure(false)} className="btn btn-paper">Keep playing</button><button type="button" onClick={onQuit} className="btn btn-ink">Yes, leave</button></div>
          : <button type="button" onClick={() => setSure(true)} className="btn btn-paper">{quitLabel}</button>}
        {sure && <p role="status" className="text-center text-base">{quitNote}</p>}
      </div>
    </Dialog>
  );
}

export function ResultSheet({ g, result, onNext }) {
  const c = g.file, s = c.lineup[c.culprit];
  const won = result.kind === 'solved';
  const lie = c.liar && c.statements.find((x) => !x.hits.includes(c.culprit));
  return (
    <Dialog label={won ? 'Case solved' : 'Case went cold'}>
      <h2 className="text-4xl">{won ? `${s.name} did it` : result.kind === 'time' ? 'Out of time' : 'Wrong person again'}</h2>
      <div className="mt-3 grid grid-cols-[8.5rem_1fr] gap-4">
        <Mug s={s} className="h-40">
          <span className={`absolute inset-x-0 bottom-3 text-center ${won ? 'text-pencil' : 'text-night'}`}><Stamp className="text-xl">{won ? 'Guilty' : 'Escaped'}</Stamp></span>
        </Mug>
        <p className="self-center text-lg leading-snug">{won ? `“${c.confession}”` : `It was ${s.name}, who is now several towns away. ${c.daily ? 'There is a new case tomorrow.' : g.badges ? 'You lose a badge.' : 'That was your last badge.'}`}</p>
      </div>
      {lie && <p className="mt-3 text-base leading-snug"><b>The liar:</b> {lie.who.toLowerCase()}, who told you “{lie.pre}{lie.key}{lie.post}”</p>}
      {won && (
        <table className="mt-4 w-full text-lg">
          <tbody>
            {result.lines.map(([k, v], i) => <tr key={k} className="animate-enter" style={{ animationDelay: `${200 + i * 110}ms` }}><td className="py-0.5">{k}</td><td className="text-right font-bold tabular-nums">+{num(v)}</td></tr>)}
            <tr><td className="pt-2 font-bold">Total score</td><td className="pt-1 text-right font-display text-3xl tabular-nums"><CountUp from={g.score - result.total} to={g.score} delay={500} /></td></tr>
          </tbody>
        </table>
      )}
      {result.promoted && (
        <div className="animate-enter mt-4 flex items-center gap-3 rounded-xl bg-night p-3 text-white" style={{ animationDelay: '700ms' }}>
          <Badge /><p className="leading-snug"><b className="text-lg">{result.promoted}</b><br />{result.perks}</p>
        </div>
      )}
      {result.daily && <p className="mt-4 rounded-xl bg-night p-3 text-lg leading-snug font-semibold text-white">{result.daily}</p>}
      <button type="button" onClick={onNext} data-next="" className="btn btn-ink mt-5 w-full">{c.daily ? 'Done for today' : g.badges ? 'Next case' : 'See your final score'}</button>
    </Dialog>
  );
}

export function Briefing({ file, onOpen, onHome, inert }) {
  const news = file.daily ? (file.liar ? WHATS_NEW[10] : 'Everybody gets this same case today. You have one try.') : WHATS_NEW[file.n];
  return (
    <main inert={inert} className="fixed inset-0 z-10 flex flex-col overflow-y-auto bg-night/60">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-end pt-14 sm:justify-center sm:py-14">
        <div key={file.key} className="animate-enter relative ml-0 flex min-h-[78dvh] flex-col rounded-tr-3xl bg-folder p-6 text-ink sm:min-h-[36rem] sm:rounded-b-3xl sm:p-9">
          <span className="absolute -top-11 left-0 flex h-11.5 items-center rounded-t-3xl bg-folder px-6 text-xl font-bold">{file.daily ? 'Daily case' : `Case ${file.n}`}</span>
          <h2 className="text-title leading-[0.98]">{file.title}</h2>
          <p className="mt-4 text-xl leading-snug sm:text-2xl">{file.blurb}</p>
          <div className="mt-6 flex gap-1 overflow-hidden rounded-xl">
            {file.lineup.slice(0, 4).map((s) => <Photo key={s.id} s={s} className="aspect-[4/5] min-w-0 flex-1" />)}
          </div>
          <p className="mt-3 text-lg">{file.lineup.length} suspects, {file.statements.length} statements and {file.time} seconds on the clock.</p>
          {news && <p className="mt-3 rounded-xl bg-night p-3 text-lg leading-snug font-semibold text-white">{news}</p>}
          <div className="mt-auto grid gap-3 pt-6">
            <button type="button" onClick={onOpen} data-start="" className="btn btn-ink min-h-15 text-xl">Bring in the suspects</button>
            {(file.n === 1 || file.daily) && <button type="button" onClick={onHome} className="btn btn-paper">Back to the start</button>}
          </div>
        </div>
      </div>
    </main>
  );
}

const DEMO = { name: 'Otto', g: 'm', coat: 'red', hair: 'ginger', hat: 'fedora', eyes: 'none', neck: 'bow', face: 'moustache', skin: 1, mouth: 0, brow: 0, jaw: 0 };
const DEMO2 = { name: 'Ada', g: 'f', coat: 'blue', hair: 'black', hat: 'none', eyes: 'sunglasses', neck: 'scarf', face: 'none', long: true, skin: 4, mouth: 1, brow: 1, jaw: 2 };

export function HelpSheet({ onClose }) {
  return (
    <Dialog label="How to play" onClose={onClose} wide>
      <div className="flex items-start justify-between"><h2 className="text-4xl">How to play</h2><CloseButton onClick={onClose} /></div>
      <p className="mt-4 rounded-lg slip px-4 py-3 text-lg">The culprit had <mark className="circled">a red coat</mark>.</p>
      <div className="mt-3 grid grid-cols-[6.5rem_6.5rem_1fr] items-center gap-3">
        <Mug s={DEMO} className="h-28" />
        <Mug s={DEMO2} className="h-28"><Cross /></Mug>
        <p className="leading-snug">Ada’s coat is blue, so she is out. Tap a suspect to cross them off, and tap again to bring them back.</p>
      </div>
      <div className="mt-6 grid gap-6 text-lg leading-snug">
        <section><h3 className="text-2xl">Story</h3>
          <p className="mt-2">Search each scene for four pieces of evidence, then interview two witnesses. Each of them tells one lie. Ask questions, pick the answer you doubt and show the evidence that breaks it.</p></section>
        <section><h3 className="text-2xl">Daily and endless cases</h3>
          <p className="mt-2">You start with one statement. Open more when you need them, but every one you leave sealed is worth 100 points. The clock is running.</p>
          <p className="mt-2">The lab clears one innocent suspect. Some cases from number 10 on contain one false statement, and the culprit fits all the others.</p>
          <p className="mt-2">Every four solved cases bring a promotion, a badge and a lab test. A streak without mistakes can double your points.</p></section>
        <section><h3 className="text-2xl">Good to know</h3>
          <p className="mt-2">You have three badges. A wrong accusation, a wrong challenge or running out of time costs one.</p>
          <p className="mt-2">Press and hold a suspect to see them up close. “Next to” means left, right, above or below.</p></section>
      </div>
      <button type="button" onClick={onClose} className="btn btn-ink mt-5 w-full">Got it</button>
    </Dialog>
  );
}

const RecordTable = ({ records, place = -1 }) => (
  <table className="w-full text-lg">
    <thead className="text-left text-base"><tr><th className="pb-1 pl-2 font-semibold">Score</th><th className="pb-1 font-semibold">Rank</th><th className="pr-2 pb-1 text-right font-semibold">Solved</th></tr></thead>
    <tbody>{records.map((r, i) => (
      <tr key={i} className={i === place ? 'bg-sheet font-bold' : ''}><td className="rounded-l-lg py-1.5 pl-2 font-display text-xl tabular-nums">{num(r.score)}</td><td>{r.rank}</td><td className="rounded-r-lg pr-2 text-right tabular-nums">{r.solved}</td></tr>
    ))}</tbody>
  </table>
);

export function RecordsSheet({ records, onClose, onStart }) {
  return (
    <Dialog label="High scores" onClose={onClose}>
      <div className="flex items-start justify-between"><h2 className="text-4xl">High scores</h2><CloseButton onClick={onClose} /></div>
      <div className="mt-4">{records.length ? <RecordTable records={records} /> : <p className="text-lg">This drawer is empty. Close a case and your score gets filed here, on this device.</p>}</div>
      <button type="button" onClick={records.length ? onClose : onStart} className="btn btn-ink mt-6 w-full">{records.length ? 'Done' : 'Open the first case'}</button>
    </Dialog>
  );
}

export function OverScreen({ g, records, place, retired, onAgain, onHome, inert }) {
  const s = g.file.lineup[g.file.culprit];
  const rank = rankFor(g.file.n);
  return (
    <main inert={inert} className="fixed inset-0 z-10 overflow-y-auto bg-night">
      <div className="mx-auto flex min-h-full max-w-lg flex-col sm:py-8">
        <div className="animate-enter grid grid-cols-[1fr_8.5rem] items-end gap-3 px-5 pt-7">
          <div className="self-center pb-4">
            <h1 className="text-headline">{retired ? 'Badge handed in' : 'Off the case'}</h1>
            <p className="mt-2 text-lg leading-snug text-mist">{s.name} is still at large.</p>
          </div>
          <Mug s={s} className="h-40 rounded-b-none" />
        </div>
        <div className="flex flex-1 flex-col rounded-t-3xl bg-folder p-5 text-ink sm:flex-none sm:rounded-3xl sm:p-7">
          <p className="text-lg font-semibold">{place === 0 ? 'A new personal best' : 'Final score'}</p>
          <p className="font-display text-7xl leading-none tabular-nums" data-testid="final"><CountUp to={g.score} ms={900} /></p>
          <p className="mt-3 text-lg leading-snug">You finished as {/^[AEIOU]/.test(rank) ? 'an' : 'a'} {rank.toLowerCase()} with {g.solved} {g.solved === 1 ? 'case' : 'cases'} solved{g.bestStreak > 1 ? ` and a best streak of ${g.bestStreak}` : ''}.</p>
          {records.length > 0 && <div className="mt-5"><RecordTable records={records} place={place} /></div>}
          <div className="mt-auto grid gap-3 pt-6">
            <button type="button" onClick={onAgain} data-again="" className="btn btn-ink min-h-15 text-xl">Start a new run</button>
            <button type="button" onClick={onHome} className="btn btn-paper">Back to the start</button>
          </div>
        </div>
      </div>
    </main>
  );
}

export function DeskSheet({ rewards, have, onClose }) {
  return (
    <Dialog label="Your desk" onClose={onClose}>
      <div className="flex items-start justify-between"><h2 className="text-4xl">Your desk</h2><CloseButton onClick={onClose} /></div>
      <p className="mt-1 text-lg">{have.length} of {rewards.length} keepsakes. Each one appears on your desk.</p>
      <ul className="mt-4 grid gap-1.5">{rewards.map(([id, name, how]) => { const on = have.includes(id); return (
        <li key={id} className={`flex min-h-13 items-center justify-between gap-3 rounded-lg py-1.5 ${on ? 'slip px-3' : ''}`}><span><b className="block text-lg leading-tight">{name}</b><span className="text-base leading-tight">{how}</span></span>{on && <Icon name="check" />}</li>); })}</ul>
      <button type="button" onClick={onClose} className="btn btn-ink mt-5 w-full">Done</button>
    </Dialog>
  );
}
