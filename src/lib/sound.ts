/**
 * Tiny synthesised sound kit (Web Audio, no audio files to download).
 * Off by default; the visitor turns it on with the speaker button and the
 * choice is remembered per browser. Every sound is short and quiet.
 */

export type SoundName = 'clack' | 'cushion' | 'pot' | 'tick' | 'chime' | 'ui' | 'foul';

const KEY = 'hall-sound';
let ctx: AudioContext | null = null;
let enabled = false;
const listeners = new Set<(on: boolean) => void>();
let lastClack = 0;

try {
  enabled = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1';
} catch {
  enabled = false;
}

export const isSoundOn = () => enabled;

export function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* ignore */
  }
  if (on) audio(); // create/resume inside the click that turned it on
  listeners.forEach((l) => l(on));
  if (on) play('ui');
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noise(a: AudioContext, dur: number) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  src.buffer = buf;
  return src;
}

function tone(
  a: AudioContext,
  type: OscillatorType,
  f0: number,
  f1: number,
  dur: number,
  vol: number,
  at = 0
) {
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Play a sound if sound is on. `intensity` (0–1) scales impact sounds. */
export function play(name: SoundName, intensity = 1) {
  if (!enabled) return;
  const a = audio();
  if (!a) return;
  const v = Math.max(0.05, Math.min(1, intensity));
  switch (name) {
    case 'clack': {
      const now = performance.now();
      if (now - lastClack < 28) return; // a pack breaking shouldn't buzz
      lastClack = now;
      const n = noise(a, 0.03);
      const bp = a.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      bp.Q.value = 3;
      const g = a.createGain();
      g.gain.value = 0.35 * v;
      n.connect(bp).connect(g).connect(a.destination);
      n.start();
      tone(a, 'sine', 1900, 1500, 0.05, 0.12 * v);
      break;
    }
    case 'cushion':
      tone(a, 'sine', 170, 90, 0.09, 0.18 * v);
      break;
    case 'pot':
      tone(a, 'sine', 240, 70, 0.22, 0.32);
      tone(a, 'triangle', 520, 300, 0.08, 0.06, 0.04);
      break;
    case 'foul':
      tone(a, 'sawtooth', 220, 110, 0.25, 0.06);
      break;
    case 'tick':
      tone(a, 'triangle', 1300, 900, 0.035, 0.1);
      break;
    case 'ui':
      tone(a, 'sine', 880, 660, 0.06, 0.08);
      break;
    case 'chime':
      tone(a, 'sine', 660, 660, 0.35, 0.12);
      tone(a, 'sine', 990, 990, 0.45, 0.1, 0.11);
      tone(a, 'sine', 1320, 1320, 0.5, 0.06, 0.22);
      break;
  }
}
