// Synthesised sound only: every effect is built from WebAudio oscillators and
// filtered noise at run time, so the game ships no audio files at all. The
// context is created lazily on the first user gesture; in a headless
// screenshot run it simply never starts, and nothing fails.

let context = null;
let muted = false;

function ensureContext() {
  if (context !== null) return context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

/** Call from any user gesture so later sounds are allowed to play. */
export function unlockAudio() {
  const audio = ensureContext();
  if (audio !== null && audio.state === 'suspended') audio.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone({ frequency, endFrequency = null, duration, type = 'sine', volume = 0.16, when = 0 }) {
  if (muted) return;
  const audio = ensureContext();
  if (audio === null) return;
  const start = audio.currentTime + when;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function noiseBurst({ duration, volume = 0.2, frequency = 1200, when = 0 }) {
  if (muted) return;
  const audio = ensureContext();
  if (audio === null) return;
  const start = audio.currentTime + when;
  const length = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = frequency;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(start);
}

/** The turkey's nervous gobble: two quick descending clucks. */
export function playGobble() {
  tone({ frequency: 420, endFrequency: 240, duration: 0.09, type: 'square', volume: 0.08 });
  tone({ frequency: 380, endFrequency: 200, duration: 0.11, type: 'square', volume: 0.08, when: 0.1 });
}

/** A corn cob picked up: a bright rising blip. */
export function playPickup() {
  tone({ frequency: 660, endFrequency: 990, duration: 0.12, type: 'sine', volume: 0.14 });
}

/** A stumble against a fence or a hard landing. */
export function playThud() {
  noiseBurst({ duration: 0.14, volume: 0.22, frequency: 500 });
  tone({ frequency: 140, endFrequency: 70, duration: 0.14, type: 'sine', volume: 0.18 });
}

/** The farmer spots the turkey: a sharp two-note alarm. */
export function playAlarm() {
  tone({ frequency: 520, duration: 0.14, type: 'triangle', volume: 0.18 });
  tone({ frequency: 780, duration: 0.18, type: 'triangle', volume: 0.18, when: 0.14 });
}

/** A burn on the oven's hot door, or the knife's graze: a sizzle and a yelp. */
export function playHurt() {
  noiseBurst({ duration: 0.22, volume: 0.2, frequency: 3200 });
  tone({ frequency: 900, endFrequency: 300, duration: 0.22, type: 'sawtooth', volume: 0.1 });
}

/** The soft swish of the carving knife swinging past. */
export function playSwish() {
  noiseBurst({ duration: 0.16, volume: 0.07, frequency: 2400 });
}

/** A door opening onto freedom: a short rising arpeggio. */
export function playEscape() {
  [523, 659, 784, 1047].forEach((frequency, index) => {
    tone({ frequency, duration: 0.22, type: 'triangle', volume: 0.15, when: index * 0.11 });
  });
}

/** A menu click. */
export function playClick() {
  tone({ frequency: 880, duration: 0.06, type: 'sine', volume: 0.1 });
}
