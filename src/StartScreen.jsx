import { useEffect } from 'react';
import { stage } from './stage.js';
import { Icon } from './ui.jsx';
import { CHAPTERS } from './story.js';

export default function StartScreen({ data, streak, dailyDone, soundOn, onSound, onStory, onDaily, onEndless, onHelp, onRecords, onDesk, inert }) {
  const solved = Object.keys(data.story).length, running = data.chapter && CHAPTERS[data.chapter.id - 1];
  useEffect(() => { const fit = () => stage()?.setInset(0, innerWidth >= 1024 ? 420 : 0, 0); fit(); addEventListener('resize', fit); return () => { removeEventListener('resize', fit); stage()?.setInset(0, 0, 0); }; }, []);
  return (
    <main inert={inert} className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between overflow-hidden">
      <header className="flex items-start justify-between p-4 lg:p-8">
        <div className="animate-enter [text-shadow:0_3px_0_var(--color-night-deep)]">
          <h1 className="text-cover leading-[0.86] tracking-tight">Mystery<br />Files</h1>
        </div>
        <button type="button" onClick={onSound} aria-label={soundOn ? 'Mute all sound' : 'Turn sound on'} className="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-xl bg-night transition-colors hover:bg-night-soft"><Icon name={soundOn ? 'sound' : 'mute'} /></button>
      </header>
      <section aria-label="Menu" className="animate-sheet pointer-events-auto relative w-full rounded-tr-3xl bg-folder px-2 pt-2 text-ink sm:mx-auto sm:mb-8 sm:max-w-lg sm:rounded-b-3xl sm:pb-2 lg:mr-8 lg:ml-auto"><span className="absolute -top-4 left-0 h-5 w-32 rounded-t-xl bg-folder" aria-hidden="true" /><div className="paper rounded-t-xl p-3 pb-4 sm:rounded-b-xl sm:p-4">
        <button type="button" data-story="" onClick={onStory} className="btn btn-main w-full flex-col gap-0.5! py-2.5!"><span className="text-xl">{running ? 'Continue the story' : solved === 6 ? 'Story files' : solved ? 'Next chapter' : 'Start the story'}</span><span className="text-base font-semibold">{running ? running.title : solved === 6 ? 'All six chapters solved' : `${solved} of 6 chapters solved`}</span></button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" data-daily="" onClick={onDaily} className="btn btn-paper flex-col gap-0.5! py-2.5!"><span>Daily case</span><span className="text-base font-semibold">{dailyDone ? 'Done, back tomorrow' : streak ? `Streak of ${streak}` : 'New every day'}</span></button>
          <button type="button" data-endless="" onClick={onEndless} className="btn btn-paper flex-col gap-0.5! py-2.5!"><span>Endless cases</span><span className="text-base font-semibold">{data.records[0] ? `Best ${data.records[0].score.toLocaleString('en-US')}` : 'Against the clock'}</span></button>
        </div>
        <nav aria-label="More" className="mt-2 grid grid-cols-3">{[['How to play', onHelp], ['High scores', onRecords], ['Your desk', onDesk]].map(([l, f]) => <button key={l} type="button" onClick={f} className="min-h-12 rounded-lg text-lg font-bold underline decoration-night/40 decoration-2 underline-offset-4 transition-colors hover:bg-note">{l}</button>)}</nav>
      </div></section>
    </main>
  );
}
