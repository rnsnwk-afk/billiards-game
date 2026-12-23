// Звуки собираются на лету: ни одного файла. Громкость запоминается.
import { load, store } from './kit.js';

let ctx, out, hiss, muted = load('sound-off', false);
function wake() {
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    ctx = new Audio();
    const press = ctx.createDynamicsCompressor();
    out = ctx.createGain();
    out.gain.value = muted ? 0 : 0.5;
    out.connect(press).connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// браузер разрешает звук только после касания
for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, { passive: true });

function shape(at, long, loud) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, loud), at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + long);
  g.connect(out);
  return g;
}

/** Нота: from и to — высота в герцах, long — длина в секундах. */
export function tone(from, to = from, long = 0.15, { type = 'sine', loud = 0.3, wait = 0 } = {}) {
  if (muted || !ctx || ctx.state !== 'running') return;
  const at = ctx.currentTime + wait, o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + long);
  o.connect(shape(at, long, loud));
  o.start(at);
  o.stop(at + long + 0.02);
}
/** Шум: удары, взрывы, шорохи. */
export function noise(long = 0.2, from = 2000, to = from, { loud = 0.3, wait = 0, type = 'lowpass', q = 0.8 } = {}) {
  if (muted || !ctx || ctx.state !== 'running') return;
  const at = ctx.currentTime + wait, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = hiss;
  s.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + long);
  s.connect(f).connect(shape(at, long, loud));
  s.start(at, Math.random() * 0.5);
  s.stop(at + long + 0.02);
}
export const chord = (list, gap = 0.08, long = 0.3, options = {}) => list.forEach((f, i) => tone(f, f, long, { ...options, wait: (options.wait || 0) + i * gap }));

/** Долгий звук, например мотор: set(высота, громкость), stop(). */
export function drone(type = 'sawtooth') {
  let o, f, g;
  return {
    set(pitch, loud) {
      if (!ctx || ctx.state !== 'running') return;
      if (!o) {
        o = ctx.createOscillator();
        f = ctx.createBiquadFilter();
        g = ctx.createGain();
        o.type = type;
        f.type = 'lowpass';
        g.gain.value = 0;
        o.connect(f).connect(g).connect(out);
        o.start();
      }
      o.frequency.setTargetAtTime(pitch, ctx.currentTime, 0.04);
      f.frequency.setTargetAtTime(pitch * 5, ctx.currentTime, 0.04);
      g.gain.setTargetAtTime(loud, ctx.currentTime, 0.06);
    },
    stop() { if (g) g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); },
  };
}
export const isMuted = () => muted;
export function mute(v) { muted = v; store('sound-off', v); if (out) out.gain.setTargetAtTime(v ? 0 : 0.5, ctx.currentTime, 0.02); }
