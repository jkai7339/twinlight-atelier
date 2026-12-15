// audio.js — every sound is synthesised in the browser; no audio files.
// A soft music-box arpeggio under the hunt, a chime for each find that
// climbs with your combo, and a low thud for a misclick.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

function ensureAudio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, when, dur, type, gain, slideTo = null) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, when + dur);
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(gain, when + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(env).connect(master);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

export function unlockAudio() {
  const ac = ensureAudio();
  if (ac && ac.state === 'suspended') ac.resume();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

export function playFind(combo) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  const base = SCALE[Math.min(combo, SCALE.length - 1)];
  tone(base, t, 0.5, 'sine', 0.22);
  tone(base * 1.5, t + 0.07, 0.55, 'sine', 0.16);
  tone(base * 2, t + 0.14, 0.7, 'triangle', 0.12);
}

export function playMiss() {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  tone(196, t, 0.28, 'triangle', 0.2, 130);
  tone(98, t, 0.32, 'sine', 0.16, 73);
}

export function playHint() {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  tone(1567.98, t, 0.8, 'sine', 0.1);
  tone(2093, t + 0.12, 0.9, 'sine', 0.07);
}

export function playWin() {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  [0, 2, 4, 7, 4, 7].forEach((n, i) => {
    tone(SCALE[n], t + i * 0.13, 0.9, 'triangle', 0.18);
    tone(SCALE[n] * 2, t + i * 0.13, 0.7, 'sine', 0.06);
  });
}

export function playLose() {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  [4, 2, 1, 0].forEach((n, i) => tone(SCALE[n] / 2, t + i * 0.22, 0.8, 'triangle', 0.16));
}

export function playClick() {
  if (!ensureAudio()) return;
  tone(880, ctx.currentTime, 0.12, 'sine', 0.08);
}

export function startMusic() {
  if (!ensureAudio() || musicTimer) return;
  const tick = () => {
    if (!muted && ctx) {
      const note = SCALE[PATTERN[step % PATTERN.length]];
      tone(note, ctx.currentTime, 1.6, 'sine', 0.035);
      if (step % 8 === 0) tone(note / 2, ctx.currentTime, 3.2, 'triangle', 0.03);
    }
    step++;
  };
  tick();
  musicTimer = setInterval(tick, 620);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
