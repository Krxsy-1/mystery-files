// All sound is synthesised with the Web Audio API, so there are no files to load.
let ctx, fx, music, timer, step = 0, nextAt = 0;
const on = { sfx: true, music: true };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      fx = ctx.createGain();
      music = ctx.createGain();
      fx.gain.value = on.sfx ? 0.5 : 0;
      music.gain.value = 0;
      fx.connect(ctx.destination);
      music.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* the game is fully playable without sound */ }
}
export function setSound(sfx, mus) {
  on.sfx = sfx; on.music = mus;
  if (!ctx) return;
  fx.gain.setTargetAtTime(sfx ? 0.5 : 0, ctx.currentTime, 0.02);
}
export const suspend = () => ctx?.state === 'running' && ctx.suspend();

function tone(freq, { at = 0, len = 0.15, type = 'triangle', vol = 0.3, to, out = fx, t } = {}) {
  const start = t ?? ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (to) o.frequency.exponentialRampToValueAtTime(to, start + len);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + len);
  o.connect(g).connect(out);
  o.start(start); o.stop(start + len + 0.02);
}
let noiseBuf;
function noise({ at = 0, len = 0.1, freq = 2000, q = 0.8, vol = 0.3, to, out = fx, t } = {}) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const start = t ?? ctx.currentTime + at;
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(freq, start);
  if (to) f.frequency.exponentialRampToValueAtTime(to, start + len);
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + len);
  n.connect(f).connect(g).connect(out);
  n.start(start, Math.random() * 0.5, len + 0.02);
}

const SOUNDS = {
  tap: () => { noise({ len: 0.03, freq: 1800, vol: 0.5 }); tone(320, { len: 0.05, vol: 0.15 }); },
  cross: () => { noise({ len: 0.1, freq: 2600, to: 1500, q: 2, vol: 0.7 }); noise({ at: 0.13, len: 0.11, freq: 1700, to: 3000, q: 2, vol: 0.7 }); },
  uncross: () => noise({ len: 0.16, freq: 900, to: 2200, q: 1.2, vol: 0.45 }),
  paper: () => { noise({ len: 0.2, freq: 3200, to: 1100, q: 0.6, vol: 0.45 }); noise({ at: 0.09, len: 0.14, freq: 5000, q: 0.6, vol: 0.25 }); },
  type: () => [0, 0.06, 0.13, 0.18].forEach((at) => noise({ at, len: 0.025, freq: 2400, q: 1.5, vol: 0.6 })),
  stamp: () => { tone(130, { len: 0.2, to: 45, type: 'sine', vol: 0.9 }); noise({ len: 0.07, freq: 500, vol: 0.9 }); },
  solve: () => { SOUNDS.stamp(); [62, 65, 69, 74, 77].forEach((m, i) => tone(hz(m + 7), { at: 0.22 + i * 0.09, len: 0.4, vol: 0.26 })); },
  wrong: () => { tone(hz(58), { len: 0.25, type: 'sawtooth', vol: 0.14 }); tone(hz(52), { at: 0.17, len: 0.45, type: 'sawtooth', vol: 0.16 }); },
  lab: () => [76, 83, 88].forEach((m, i) => tone(hz(m), { at: i * 0.07, len: 0.3, type: 'sine', vol: 0.22 })),
  shutter: () => { noise({ len: 0.03, freq: 3500, vol: 0.7 }); noise({ at: 0.07, len: 0.05, freq: 1800, vol: 0.6 }); tone(hz(81), { at: 0.14, len: 0.35, type: 'sine', vol: 0.2 }); tone(hz(88), { at: 0.22, len: 0.45, type: 'sine', vol: 0.18 }); },
  sting: () => { [50, 56, 62, 68].forEach((m) => tone(hz(m), { len: 0.9, type: 'sawtooth', vol: 0.09 })); tone(80, { len: 0.5, to: 38, type: 'sine', vol: 0.8 }); [74, 77, 81].forEach((m, i) => tone(hz(m), { at: 0.55 + i * 0.09, len: 0.4, vol: 0.2 })); },
  door: () => { noise({ len: 0.09, freq: 260, vol: 0.9 }); tone(70, { len: 0.16, to: 48, type: 'sine', vol: 0.6 }); noise({ at: 0.12, len: 0.6, freq: 420, to: 180, q: 3, vol: 0.18 }); },
  card: () => { noise({ len: 0.12, freq: 700, to: 1500, q: 0.7, vol: 0.5 }); noise({ at: 0.16, len: 0.07, freq: 420, vol: 0.5 }); },
  metal: () => { noise({ len: 0.22, freq: 3600, to: 2400, q: 2, vol: 0.25 }); for (const [f, at] of [[1240, 0], [1873, 0.01], [2710, 0.02]]) tone(f, { at, len: 0.7, type: 'sine', vol: 0.07 }); },
  step: () => [0, 0.27].forEach((at) => { noise({ at, len: 0.07, freq: 240, vol: 0.55 }); noise({ at: at + 0.05, len: 0.03, freq: 1500, vol: 0.16 }); }),
  click: () => { noise({ len: 0.02, freq: 2800, vol: 0.6 }); noise({ at: 0.05, len: 0.02, freq: 1900, vol: 0.4 }); },
  phone: () => [0, 0.5].forEach((at) => { for (let i = 0; i < 7; i++) tone(152, { at: at + i * 0.045, len: 0.045, type: 'square', vol: 0.12 }); }),
  heart: () => [0, 0.24].forEach((at, i) => tone(58, { at, len: 0.2, to: 36, type: 'sine', vol: i ? 0.7 : 0.95 })),
  tick: () => tone(1100, { len: 0.03, type: 'square', vol: 0.06 }),
  ring: () => { for (let i = 0; i < 9; i++) { tone(1180, { at: i * 0.05, len: 0.09, type: 'sine', vol: 0.16 }); tone(1475, { at: i * 0.05 + 0.02, len: 0.09, type: 'sine', vol: 0.12 }); } },
  thunder: () => { const d = 1.2 + Math.random() * 1.4; noise({ at: d, len: 0.95, freq: 90, to: 45, q: 0.5, vol: 1.6 }); noise({ at: d + 0.35, len: 0.95, freq: 70, to: 35, q: 0.4, vol: 1.3 }); noise({ at: d + 0.9, len: 0.95, freq: 55, to: 30, q: 0.4, vol: 0.9 }); },
  over: () => [62, 60, 57, 50].forEach((m, i) => tone(hz(m), { at: i * 0.24, len: 0.6, vol: 0.28 })),
  promote: () => [62, 66, 69, 74, 78, 81].forEach((m, i) => tone(hz(m), { at: 0.75 + i * 0.08, len: 0.5, vol: 0.22 })),
};
export function play(name) {
  if (!on.sfx) return;
  unlock();
  try { if (ctx) SOUNDS[name]?.(); } catch { /* ignore */ }
}
/** Short voice blips while a character talks. Deeper for some, brighter for others. */
export function blip(person, ch) {
  if (!on.sfx || !ctx || !/[a-z]/i.test(ch)) return;
  const base = (person.g === 'f' ? 235 : 128) * (1 + ((person.name.charCodeAt(0) % 7) - 3) * 0.035);
  try { tone(base * (1 + ((ch.charCodeAt(0) % 9) - 4) * 0.022), { len: 0.07, type: 'triangle', vol: 0.2 }); tone(base * 2.6, { len: 0.04, type: 'sine', vol: 0.05 }); } catch { /* ignore */ }
}
let rain;
/** Rain on the window, for the desk. */
export function setRain(yes) {
  if (!ctx) return;
  try {
    if (!rain) {
      const len = ctx.sampleRate * 4, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      let lp = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; lp += (w - lp) * 0.35; d[i] = lp * 0.5 + (Math.random() > 0.9992 ? w * 0.8 : 0); }
      for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[len - 4000 + i] * (1 - k); }
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); rain = ctx.createGain(); n.buffer = b; n.loop = true; n.loopEnd = 4 - 4000 / ctx.sampleRate; f.type = 'lowpass'; f.frequency.value = 5200; rain.gain.value = 0; n.connect(f).connect(rain).connect(fx); n.start();
    }
    rain.gain.setTargetAtTime(yes ? 0.16 : 0, ctx.currentTime, 0.4);
  } catch { /* ignore */ }
}
export function buzz(p) { if (on.sfx) try { navigator.vibrate?.(p); } catch { /* unsupported */ } }

// Sneaking bass line in D minor with a brushed off-beat and an occasional vibraphone.
const BASS = [38, 41, 43, 44, 45, 43, 41, 40, 38, 45, 48, 45, 43, 41, 40, 37, 43, 46, 48, 49, 50, 48, 46, 43, 45, 49, 52, 49, 45, 43, 41, 40];
const VIBES = { 5: 69, 6: 65, 13: 72, 14: 69, 21: 70, 23: 74, 29: 73, 31: 69 };
const BEAT = 60 / 104;
function schedule() {
  if (!ctx || ctx.state !== 'running') { nextAt = 0; return; }
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.35) {
    const i = step % 32;
    tone(hz(BASS[i]), { t: nextAt, len: BEAT * 0.95, vol: 0.55, out: music });
    tone(hz(BASS[i] + 12), { t: nextAt, len: 0.12, vol: 0.12, out: music });
    if (i % 2) noise({ t: nextAt, len: 0.07, freq: 6500, vol: 0.14, out: music });
    noise({ t: nextAt + BEAT * 0.66, len: 0.04, freq: 8000, vol: 0.06, out: music });
    if (i % 8 === 1) [57, 60, 64].forEach((m) => tone(hz(m + (i === 17 ? 5 : i === 25 ? 0 : 0)), { t: nextAt, len: BEAT * 1.6, type: 'sine', vol: 0.055, out: music }));
    if (VIBES[i] && step % 64 > 15) tone(hz(VIBES[i]), { t: nextAt + BEAT * 0.66, len: 1.1, type: 'sine', vol: 0.16, out: music });
    nextAt += BEAT; step++;
  }
}
/** to: 0 is silent, 1 is full */
export function setMusic(to) {
  level = to;
  if (!ctx) return;
  const v = on.music ? to * 0.32 : 0;
  music.gain.setTargetAtTime(v, ctx.currentTime, 0.15);
  if (v && !timer) timer = setInterval(schedule, 100);
  if (!v && timer) { clearInterval(timer); timer = null; }
}
let level = 0, quiet;
/** Cuts the music dead for a moment, so a lie can land. */
export function hush(ms) { if (!ctx) return; clearTimeout(quiet); music.gain.cancelScheduledValues(ctx.currentTime); music.gain.setTargetAtTime(0, ctx.currentTime, 0.03); if (ms) quiet = setTimeout(() => setMusic(level), ms); }
let hum;
/** The low sound of a fridge in an empty kitchen. */
export function setHum(v) {
  if (!ctx) return;
  try {
    if (!hum) { hum = ctx.createGain(); hum.gain.value = 0; hum.connect(fx); for (const [f, g] of [[50, 0.5], [100, 0.28], [151, 0.08]]) { const o = ctx.createOscillator(), k = ctx.createGain(); o.type = f > 60 ? 'triangle' : 'sine'; o.frequency.value = f; k.gain.value = g; o.connect(k).connect(hum); o.start(); } }
    hum.gain.setTargetAtTime(v * 0.3, ctx.currentTime, 0.5);
  } catch { /* ignore */ }
}
export const debug = () => ({ state: ctx?.state, fx: fx?.gain.value, music: music?.gain.value, playing: !!timer });
