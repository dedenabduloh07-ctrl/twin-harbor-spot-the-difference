// audio.js — tiny synthesized sounds, no audio files. A soft pop for
// a find (rising with the combo), a low buzz for a miss, a chime
// arpeggio when a scene is cleared. Everything is created lazily on
// the first user gesture so the browser never blocks it.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.16) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const t0 = audio.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// A find pops higher the longer the combo chain runs.
export function playFind(combo) {
  const base = 520 * Math.pow(1.059, Math.min(combo, 10));
  tone(base, 0, 0.16, 'sine', 0.2);
  tone(base * 1.5, 0.05, 0.2, 'sine', 0.14);
}

export function playMiss() {
  tone(150, 0, 0.22, 'triangle', 0.16);
  tone(118, 0.04, 0.26, 'triangle', 0.13);
}

export function playHint() {
  tone(880, 0, 0.14, 'sine', 0.1);
  tone(1174, 0.09, 0.18, 'sine', 0.09);
}

export function playClear() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.11, 0.34, 'sine', 0.15));
}

export function playTimeUp() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.16, 0.3, 'triangle', 0.14));
}

export function playClick() {
  tone(660, 0, 0.07, 'sine', 0.07);
}
