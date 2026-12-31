import { useEffect, useState } from 'react';
import { stage } from './stage.js';
import { CAST, who } from './cast.js';

/** A page for checking one character up close: open the game with #meet-viktor at the end of the link. Not linked from the game. */
const MOODS = [['Calm', { talk: 0, stress: 0 }], ['Talking', { talk: 1, stress: 0 }], ['Caught', { talk: 0, stress: 1 }]];
export default function Meet({ id: first }) {
  const [id, setId] = useState(first), s = who(id), [mood, setMood] = useState(0);
  useEffect(() => { if (s) stage()?.interview(s); }, [s]);
  if (!s) return null;
  const pick = (i) => { setMood(i); stage()?.act(MOODS[i][1]); };
  return (
    <main className="pointer-events-none fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md p-4 pb-[calc(1rem+var(--sb))]">
      <div className="pointer-events-auto flex items-center justify-between gap-3">
        <h1 className="text-4xl [text-shadow:0_2px_0_var(--color-night-deep)]">{s.name}</h1>
        <button type="button" data-next="" onClick={() => { setMood(0); setId(CAST[(CAST.indexOf(s) + 1) % CAST.length].id); }} className="btn btn-paper px-6">Next person</button>
      </div>
      <div className="pointer-events-auto mt-3 grid grid-cols-3 gap-2">{MOODS.map(([l], i) => <button key={l} type="button" aria-pressed={mood === i} onClick={() => pick(i)} className={`btn ${mood === i ? 'btn-main' : 'btn-paper'}`}>{l}</button>)}</div>
    </main>
  );
}
