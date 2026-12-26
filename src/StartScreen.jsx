import { useEffect, useRef } from 'react';
import { stage } from './stage.js';
import { Icon } from './ui.jsx';
import { isSide } from './layout.js';
import { CHAPTERS } from './story.js';

export default function StartScreen({ data, streak, dailyDone, soundOn, onSound, onStory, onDaily, onEndless, onHelp, onRecords, onDesk, inert }) {
  const solved = Object.keys(data.story).length, running = data.chapter && CHAPTERS[data.chapter.id - 1];
  const menu = useRef(null);
  useEffect(() => { const fit = () => stage()?.setInset(0, isSide() ? (menu.current?.offsetWidth || 0) * 0.8 : 0, 0); fit(); addEventListener('resize', fit); return () => { removeEventListener('resize', fit); stage()?.setInset(0, 0, 0); }; }, []);
  return (
    <main inert={inert} className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between overflow-hidden">
      <header className="flex items-start justify-between pt-[calc(1rem+var(--st))] pr-[calc(1rem+var(--sr))] pl-[calc(1rem+var(--sl))] short:mr-[calc(48vw+var(--sr))] short:pr-2 lg:px-8 lg:pt-8">
        <div className="animate-enter [text-shadow:0_3px_0_var(--color-night-deep)]">
          <h1 className="text-cover leading-[0.86] tracking-tight short:text-[clamp(3rem,10.5vw,5.5rem)]">Mystery<br />Files</h1>
        </div>
        <button type="button" onClick={onSound} aria-label={soundOn ? 'Mute all sound' : 'Turn sound on'} className="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-xl bg-night transition-colors hover:bg-night-soft"><Icon name={soundOn ? 'sound' : 'mute'} /></button>
      </header>
      <section ref={menu} aria-label="Menu" className="animate-sheet pointer-events-auto relative w-full rounded-tr-3xl bg-folder px-2 pt-2 text-ink pb-[var(--sb)] sm:mx-auto sm:mb-8 sm:max-w-lg sm:rounded-b-3xl sm:pb-2 lg:mr-8 lg:ml-auto short:absolute short:right-[calc(0.5rem+var(--sr))] short:bottom-[calc(0.5rem+var(--sb))] short:m-0 short:w-[46vw]"><span className="absolute -top-4 left-0 h-5 w-32 rounded-t-xl bg-folder" aria-hidden="true" /><div className="paper rounded-t-xl p-3 pb-4 sm:rounded-b-xl sm:p-4">
        <button type="button" data-story="" onClick={onStory} className="btn btn-main w-full flex-col gap-0.5! py-2.5!"><span className="text-xl">{running ? 'Continue the story' : solved === 6 ? 'Story files' : solved ? 'Next chapter' : 'Start the story'}</span><span className="text-base font-semibold">{running ? running.title : solved === 6 ? 'All six chapters solved' : `${solved} of 6 chapters solved`}</span></button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" data-daily="" onClick={onDaily} className="btn btn-paper flex-col gap-0.5! py-2.5!"><span>Daily case</span><span className="text-base font-semibold">{dailyDone ? 'Done, back tomorrow' : streak ? `Streak of ${streak}` : 'New every day'}</span></button>
          <button type="button" data-endless="" onClick={onEndless} className="btn btn-paper flex-col gap-0.5! py-2.5!"><span>Endless cases</span><span className="text-base font-semibold">{data.records[0] ? `Best ${data.records[0].score.toLocaleString('en-US')}` : 'Against the clock'}</span></button>
        </div>
        <nav aria-label="More" className="mt-2 grid grid-cols-3 max-[359px]:-mx-2">{[['How to play', onHelp], ['High scores', onRecords], ['Your desk', onDesk]].map(([l, f]) => <button key={l} type="button" onClick={f} className="min-h-12 rounded-lg text-lg font-bold underline short:text-base decoration-night/40 decoration-2 underline-offset-4 transition-colors hover:bg-note">{l}</button>)}</nav>
      </div></section>
    </main>
  );
}
