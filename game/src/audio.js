// audio.js — tiny WebAudio chimes made in code: pickup, delivery,
// shell, cart horn and skiff splash. No audio files, no network.
// One job: turn game events into sound after the first user gesture.

let ctx = null;
export function wakeAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfxPickup = () => { tone(660, 0.12); tone(880, 0.16, 'sine', 0.12, 0.09); };
export const sfxDeliver = () => {
  tone(523, 0.16); tone(659, 0.16, 'sine', 0.12, 0.12);
  tone(784, 0.22, 'sine', 0.13, 0.24); tone(1046, 0.34, 'sine', 0.12, 0.38);
};
export const sfxShell = () => tone(1320, 0.14, 'triangle', 0.1, 0, 1760);
export const sfxHorn = () => { tone(220, 0.32, 'sawtooth', 0.05); tone(277, 0.32, 'sawtooth', 0.04); };
export const sfxSplash = () => tone(420, 0.3, 'sine', 0.09, 0, 140);
export const sfxBeacon = () => {
  tone(392, 0.4, 'triangle', 0.12); tone(587, 0.5, 'triangle', 0.12, 0.16);
  tone(784, 0.8, 'triangle', 0.13, 0.34);
};
