// audio.js — tiny WebAudio bleeps, no assets. The context is created
// on the first user gesture; every sound is a short oscillator phrase.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(streak) {
    const base = 660 + Math.min(streak, 6) * 60;
    tone(base, 0, 0.16, 'sine', 0.14);
    tone(base * 1.335, 0.07, 0.2, 'sine', 0.12);
    tone(base * 2, 0.14, 0.24, 'triangle', 0.08);
  },
  wrong() {
    tone(180, 0, 0.18, 'square', 0.05);
    tone(140, 0.09, 0.22, 'square', 0.05);
  },
  hint() {
    tone(880, 0, 0.14, 'triangle', 0.1);
    tone(1174, 0.1, 0.2, 'triangle', 0.09);
  },
  click() { tone(520, 0, 0.07, 'triangle', 0.07); },
  win() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.12));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.32, 'sine', 0.11));
  },
  tick() { tone(1046, 0, 0.06, 'sine', 0.05); },
};
