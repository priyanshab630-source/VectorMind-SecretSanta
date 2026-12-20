/**
 * A short Christmas chime, synthesised with the Web Audio API.
 * No audio file, no network request - works offline and on every browser.
 */

let context = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!context || context.state === 'closed') context = new Ctor();
  return context;
}

/** Jingle Bells opening, as [frequency, startBeat, lengthBeats]. */
const MELODY = [
  [659.25, 0, 0.5], [659.25, 0.5, 0.5], [659.25, 1, 1],
  [659.25, 2, 0.5], [659.25, 2.5, 0.5], [659.25, 3, 1],
  [659.25, 4, 0.5], [783.99, 4.5, 0.5], [523.25, 5, 0.75], [587.33, 5.75, 0.25],
  [659.25, 6, 1.6],
];

const BEAT = 0.34;

export function isSoundSupported() {
  return Boolean(typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext));
}

/**
 * Play the chime. Returns a stop() function, or null when audio is unavailable.
 */
export function playChristmasChime({ volume = 0.16 } = {}) {
  const audio = getContext();
  if (!audio) return null;

  if (audio.state === 'suspended') {
    audio.resume().catch(() => {});
  }

  const master = audio.createGain();
  master.gain.value = volume;
  master.connect(audio.destination);

  const started = audio.currentTime + 0.02;
  const oscillators = [];

  MELODY.forEach(([frequency, beat, length]) => {
    const start = started + beat * BEAT;
    const duration = Math.max(0.18, length * BEAT);

    // Bell body
    const tone = audio.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = frequency;

    // Sparkle an octave up
    const shimmer = audio.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = frequency * 2;

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.9, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    const shimmerGain = audio.createGain();
    shimmerGain.gain.setValueAtTime(0.0001, start);
    shimmerGain.gain.exponentialRampToValueAtTime(0.25, start + 0.012);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.6);

    tone.connect(gain).connect(master);
    shimmer.connect(shimmerGain).connect(master);

    tone.start(start);
    tone.stop(start + duration + 0.05);
    shimmer.start(start);
    shimmer.stop(start + duration + 0.05);

    oscillators.push(tone, shimmer);
  });

  let stopped = false;
  return function stop() {
    if (stopped) return;
    stopped = true;
    const now = audio.currentTime;
    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    } catch {
      /* already closed */
    }
    oscillators.forEach((oscillator) => {
      try {
        oscillator.stop(now + 0.1);
      } catch {
        /* already stopped */
      }
    });
  };
}
