import { useEffect, useRef } from 'react';
import Photo from './Photo.jsx';
import { traits, MAX_BADGES } from './engine.js';
import { Badge, Cross, Icon, Stamp, num } from './ui.jsx';

function Suspect({ s, mark, mode, onTap, onHold, cols }) {
  const timer = useRef();
  const held = useRef(false);
  const start = () => { held.current = false; clearTimeout(timer.current); timer.current = setTimeout(() => { held.current = true; onHold(s.id); }, 450); };
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const out = mark ? { x: 'ruled out', lab: 'cleared by the lab', alibi: 'has an alibi' }[mark] : 'still a suspect';
  return (
    <button type="button" data-suspect={s.id} data-mark={mark || ''}
      aria-label={`${s.name}: ${traits(s).join(', ')}. ${out}`} aria-pressed={!!mark}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
      onClick={() => { if (held.current) { held.current = false; return; } onTap(s.id); }}
      className={`group relative min-w-0 overflow-hidden rounded-xl bg-wall text-ink transition-transform duration-150 active:scale-[0.96] ${mode === 'accuse' ? 'ring-3 ring-pencil' : mode === 'look' ? 'ring-3 ring-folder' : ''}`}>
      <span className={`absolute inset-x-0 top-0 bottom-[22px] transition-[opacity,filter] duration-200 lg:bottom-7 ${mark ? 'opacity-35 grayscale' : ''}`}>
        <Photo s={s} className="h-full w-full" />
      </span>
      <span className={`absolute inset-x-0 bottom-0 grid h-[22px] place-items-center bg-sheet text-base leading-none font-bold lg:h-7 lg:text-lg ${mark ? 'text-ink-soft line-through' : ''}`}>{s.name}</span>
      {mark === 'x' && <Cross />}
      {(mark === 'lab' || mark === 'alibi') && (
        <span className="absolute inset-x-0 top-[34%] text-center text-night"><Stamp tilt={-10} className={cols === 4 ? 'text-sm lg:text-lg' : 'text-sm lg:text-xl'}>{mark === 'lab' ? 'Cleared' : 'Alibi'}</Stamp></span>
      )}
    </button>
  );
}

export default function PlayScreen({ g, time, mode, shake, coach, toast, inert, act, nav }) {
  const { file: c, marks, open, checked } = g;
  const listEnd = useRef(null);
  const sealed = c.statements.length - open, story = c.story;
  const low = !story && time <= 15;
  const big = story || c.lineup.length >= 12; // big line-ups use one-line statements
  const uncrossed = c.lineup.filter((s) => !marks[s.id]).length;

  useEffect(() => {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = listEnd.current;
    el?.scrollTo({ top: open > 1 && !c.liar && !story ? el.scrollHeight : 0, behavior: smooth ? 'smooth' : 'auto' });
  }, [open, c]);

  const mm = Math.floor(Math.ceil(time) / 60), ss = String(Math.ceil(time) % 60).padStart(2, '0');

  return (
    <main inert={inert} className="fixed inset-0 z-10 overflow-hidden bg-night"><div className="mx-auto flex h-full max-w-[90rem] flex-col pt-[var(--st)] pr-[var(--sr)] pl-[var(--sl)] side:pb-2.5 lg:px-6 lg:pb-6 short:grid short:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] short:grid-rows-[auto_auto_auto_minmax(0,1fr)] short:pb-0">
      <header className="flex items-center gap-2 px-2.5 pt-2 pb-1.5 lg:px-0 lg:pt-4 lg:pb-3">
        <button type="button" onClick={act.pause} aria-label="Pause" className="grid size-11 place-items-center rounded-xl bg-night-soft transition-colors hover:bg-night-hover"><Icon name="pause" /></button>
        <div className="min-w-0 flex-1 pl-1">
          <p className="truncate text-base leading-tight text-mist">{story ? 'Name the culprit' : c.daily ? 'Daily case' : `Case ${c.n}`}{story ? '' : `, ${c.title}`}</p>
          <p className="font-display text-2xl leading-none whitespace-nowrap tabular-nums" data-testid="score">{story ? <span className="block truncate text-xl">{c.title}</span> : <>{num(g.score)}<span className="sr-only"> points</span></>}{g.streak > 1 && <span className="ml-2 font-sans text-base font-bold text-folder">streak {g.streak}</span>}</p>
        </div>
        <div className="flex gap-1" role="img" aria-label={`${g.badges} of ${MAX_BADGES} badges left`}>
          {Array.from({ length: MAX_BADGES }, (_, i) => <Badge key={i} lost={i >= g.badges} />)}
        </div>
        {!story && <p role="timer" className={`w-[3.4rem] rounded-lg py-1 text-center text-xl font-bold tabular-nums transition-colors ${low ? 'bg-pencil text-white' : ''}`}>{mm}:{ss}</p>}
      </header>
      {nav}
      {!story && <div className="mx-2.5 mb-2 h-1.5 overflow-hidden rounded-full bg-night-deep lg:mx-0 lg:mb-4 short:mr-0 short:mb-1.5" aria-hidden="true">
        <div className={`h-full origin-left rounded-full transition-transform duration-200 ease-linear ${low ? 'bg-white' : 'bg-folder'}`} style={{ transform: `scaleX(${Math.min(1, time / c.time)})` }} />
      </div>}

      <div className="flex min-h-0 flex-1 flex-col side:grid side:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-6 short:contents">
        <section aria-label="Line-up" className={`grid gap-1.5 px-2.5 pb-2.5 lg:gap-3 lg:p-0 short:col-start-1 short:row-start-4 short:pt-0 short:pr-0 short:pb-[calc(0.5rem+var(--sb))] ${shake ? 'animate-shake' : ''}`}
          style={{ '--cols': c.cols, '--rows': c.rows, '--short-cols': Math.ceil(c.lineup.length / (c.lineup.length <= 8 ? 2 : 3)), '--phone-cap': `${c.rows === 2 ? 168 : c.cols === 3 ? 138 : 104}px`, '--share': `${(c.rows === 4 ? 47 : c.rows === 3 ? (c.cols === 4 ? 41 : 45) : 42) / c.rows}dvh` }}
          data-board="">
          {c.lineup.map((s) => <Suspect key={s.id} s={s} mark={marks[s.id]} mode={mode} cols={c.cols} onTap={act.tap} onHold={act.inspect} />)}
        </section>

        <section aria-label="Case file" className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-3xl bg-folder pb-[var(--sb)] text-ink side:max-h-full side:flex-none side:self-start side:rounded-3xl side:pb-0 short:col-start-2 short:row-span-full short:m-2 short:self-stretch">
          <div ref={listEnd} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-2.5 lg:p-4">
            {c.liar && <p className="px-1 text-base leading-snug font-bold">One of these is a lie. Tap the one you suspect.</p>}
            {c.statements.slice(0, open).map((st, i) => {
              const on = checked[i];
              return (
                <button type="button" key={i} aria-pressed={!!on} data-statement={i} onClick={() => act.check(i)}
                  className={`animate-enter relative block w-full rounded-lg bg-sheet px-3 text-left ${big ? 'flex min-h-11 items-center justify-between gap-2 py-1' : 'py-2'} transition-colors duration-200 lg:px-4 lg:py-3 ${on ? (c.liar ? 'bg-lie!' : 'bg-done!') : ''}`}
                  style={c.liar ? { animationDelay: `${i * 60}ms` } : undefined}>
                  <span className="block text-lg leading-[1.45] lg:text-xl lg:leading-[1.5]">{st.pre}<mark className="circled">{st.key}</mark>{st.post}</span>
                  <span className="flex shrink-0 justify-between text-base text-ink-soft">
                    {!big && <span>{st.who}</span>}
                    {on && <b className={c.liar ? 'text-pencil' : 'text-ink'}>{c.liar ? 'The lie?' : 'Done'}</b>}
                  </span>
                </button>
              );
            })}
          </div>

          {sealed > 0 && (
            <button type="button" onClick={act.open} data-open=""
              className={`mx-2.5 flex min-h-12 items-center gap-2.5 rounded-lg border-2 border-dashed border-night px-3 text-left font-bold transition-colors hover:bg-folder-deep lg:mx-4 ${coach?.on === 'open' ? 'bg-sheet' : ''}`}>
              <Icon name="sealed" /><span className="flex-1 leading-tight">Open the next statement</span>
              <span className="text-right text-base leading-tight font-semibold">{sealed} sealed, worth {sealed * 100}</span>
            </button>
          )}

          {(toast || coach || mode !== 'mark') && (
            <p role="status" key={toast?.id || mode} className="animate-fade mx-2.5 mt-2 rounded-lg bg-night px-3 py-2 text-base leading-snug font-semibold text-white lg:mx-4 lg:text-lg">
              {mode === 'accuse' ? 'Who did it? Tap a suspect.' : mode === 'look' ? 'Tap a suspect for a closer look.' : toast ? toast.text : coach.text}
            </p>
          )}

          <div className={`grid ${story ? 'grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)]'} gap-2 p-2.5 pb-3.5 lg:p-4 short:p-2 short:pb-3`}>
            <button type="button" onClick={act.look} aria-pressed={mode === 'look'} className={`btn px-1 text-base ${mode === 'look' ? 'btn-ink' : 'btn-paper'}`}><Icon name="look" size={20} />Look</button>
            {!story && <button type="button" onClick={act.lab} disabled={!g.labs || uncrossed < 2} aria-label={`Lab test: clears one innocent suspect. ${g.labs} left`} className="btn btn-paper px-1 text-base whitespace-nowrap"><Icon name="lab" size={20} />Lab {g.labs}</button>}
            <button type="button" onClick={act.accuse} data-accuse="" className="btn btn-main px-2"><Icon name={mode === 'accuse' ? 'close' : 'accuse'} size={20} />{mode === 'accuse' ? 'Cancel' : 'Accuse'}</button>
          </div>
        </section>
      </div>

    </div></main>
  );
}
