const STORAGE_KEY = 'baynatna_sound';

type AudioCtxCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
const listeners = new Set<() => void>();
let musicDucker: ((durationMs?: number) => void) | null = null;

export function registerMusicDucker(fn: (durationMs?: number) => void): void {
  musicDucker = fn;
}

function readInitial(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

let enabled = readInitial();

function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore vibration errors on unsupported browsers
  }
}

export function isSoundOn(): boolean {
  return enabled;
}

export function subscribeSound(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function toggleSound(): boolean {
  enabled = !enabled;
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage restrictions
  }
  listeners.forEach(fn => fn());
  return enabled;
}

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor: AudioCtxCtor | undefined =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: AudioCtxCtor }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

export function getSharedAudioContext(): AudioContext | null {
  return getCtx();
}

function scheduleTone(
  c: AudioContext,
  start: number,
  freq: number,
  dur: number,
  type: OscillatorType = 'sine',
  vol = 0.16,
  slideTo?: number,
  lowpassFreq?: number
): void {
  const osc = c.createOscillator();
  const gain = c.createGain();
  const safeVol = Math.min(Math.max(vol, 0.01), 0.35);

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + dur);
  }

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(safeVol, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

  if (lowpassFreq) {
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpassFreq, start);
    filter.Q.setValueAtTime(1, start);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.onended = () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  } else {
    osc.connect(gain);
    gain.connect(c.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  osc.start(start);
  osc.stop(start + dur + 0.015);
}

function playNoiseClick(
  c: AudioContext,
  now: number,
  frequency = 1900,
  Q = 2.2,
  dur = 0.036,
  vol = 0.16
): void {
  const frameCount = Math.max(1, Math.floor(c.sampleRate * dur));
  const buffer = c.createBuffer(1, frameCount, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = c.createBufferSource();
  source.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(frequency, now);
  filter.Q.setValueAtTime(Q, now);

  const gain = c.createGain();
  gain.gain.setValueAtTime(Math.min(vol, 0.3), now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
  source.start(now);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export const sfx = {
  /** Soft tactile click using bandpass-filtered noise per ui-sound-design rules. */
  tap(): void {
    vibrate(8);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      playNoiseClick(c, now, 1850, 2.2, 0.036, 0.16);
    } catch {
      // Ignore audio errors on restricted browsers
    }
  },

  /** Warm bubble pop for avatar selection and picking options. */
  pop(): void {
    vibrate(10);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      scheduleTone(c, now, 1350, 0.055, 'sine', 0.16, 360);
    } catch {
      // Ignore audio errors
    }
  },

  /** Rising/falling sweep conveying binary switch state. */
  toggle(isOn: boolean): void {
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      scheduleTone(c, now, isOn ? 480 : 680, 0.11, 'sine', 0.15, isOn ? 720 : 460);
    } catch {
      // Ignore audio errors
    }
  },

  /** Question swap whoosh-chime. */
  swap(): void {
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      scheduleTone(c, now, 392, 0.08, 'triangle', 0.14);
      scheduleTone(c, now + 0.055, 587.33, 0.12, 'sine', 0.15);
    } catch {
      // Ignore audio errors
    }
  },

  /** Ascending major third chime that rises slightly along a correct streak. */
  correct(streak = 1): void {
    vibrate([12, 24, 16]);
    musicDucker?.(550);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      const idx = Math.min(Math.max(streak - 1, 0), PENTATONIC.length - 1);
      const base = PENTATONIC[idx];
      scheduleTone(c, now, base, 0.15, 'triangle', 0.17);
      scheduleTone(c, now + 0.07, base * 1.25, 0.24, 'sine', 0.19);
    } catch {
      // Ignore audio errors
    }
  },

  /** Warm lowpass-filtered descending cue for wrong answers (cozy, never harsh). */
  wrong(): void {
    vibrate(35);
    musicDucker?.(550);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      scheduleTone(c, now, 330, 0.14, 'triangle', 0.16, 265, 1100);
      scheduleTone(c, now + 0.095, 247, 0.22, 'triangle', 0.15, 200, 950);
    } catch {
      // Ignore audio errors
    }
  },

  /** Crisp countdown tick for the final 5 seconds. */
  tick(urgent = false): void {
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      playNoiseClick(c, now, urgent ? 3200 : 2200, 5, 0.024, urgent ? 0.16 : 0.1);
      scheduleTone(c, now, urgent ? 920 : 700, 0.035, 'sine', urgent ? 0.11 : 0.065);
    } catch {
      // Ignore audio errors
    }
  },

  /** Soft descending tone when timer runs out. */
  timeout(): void {
    musicDucker?.(550);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      scheduleTone(c, now, 310, 0.24, 'triangle', 0.16, 210, 950);
    } catch {
      // Ignore audio errors
    }
  },

  /** Bright two-note ping for clipboard copy & share confirmation. */
  copy(): void {
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      scheduleTone(c, now, 880, 0.085, 'sine', 0.13);
      scheduleTone(c, now + 0.05, 1318.5, 0.14, 'sine', 0.13);
    } catch {
      // Ignore audio errors
    }
  },

  /** Warm 4-note major arpeggio when publishing a new challenge. */
  publish(): void {
    vibrate([15, 30, 20]);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        scheduleTone(c, now + i * 0.065, f, 0.22, i === 3 ? 'sine' : 'triangle', 0.17);
      });
    } catch {
      // Ignore audio errors
    }
  },

  /** Score-tiered celebration fanfare on results screen. */
  fanfare(score: number): void {
    vibrate([15, 30, 15, 30, 25]);
    musicDucker?.(700);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      if (score >= 80) {
        [523.25, 659.25, 783.99, 880, 1046.5].forEach((f, i) => {
          scheduleTone(c, now + i * 0.075, f, 0.28, i >= 3 ? 'sine' : 'triangle', 0.18);
        });
      } else if (score >= 50) {
        [523.25, 659.25, 783.99].forEach((f, i) => {
          scheduleTone(c, now + i * 0.085, f, 0.26, 'triangle', 0.16);
        });
      } else {
        scheduleTone(c, now, 440, 0.16, 'triangle', 0.15);
        scheduleTone(c, now + 0.12, 392, 0.16, 'triangle', 0.14);
        scheduleTone(c, now + 0.24, 523.25, 0.28, 'sine', 0.16);
      }
    } catch {
      // Ignore audio errors
    }
  },

  /** Punchy Iftar cannon boom with warm golden chime. */
  cannon(): void {
    vibrate([45, 30, 85]);
    musicDucker?.(750);
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;

      const subOsc = c.createOscillator();
      const subGain = c.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(115, now);
      subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.55);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      subOsc.connect(subGain);
      subGain.connect(c.destination);
      subOsc.onended = () => {
        subOsc.disconnect();
        subGain.disconnect();
      };
      subOsc.start(now);
      subOsc.stop(now + 0.57);

      const dur = 0.45;
      const frameCount = Math.max(1, Math.floor(c.sampleRate * dur));
      const buffer = c.createBuffer(1, frameCount, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frameCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = c.createBufferSource();
      noise.buffer = buffer;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(650, now);
      lp.frequency.exponentialRampToValueAtTime(90, now + dur);
      const nGain = c.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.exponentialRampToValueAtTime(0.28, now + 0.012);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(c.destination);
      noise.onended = () => {
        noise.disconnect();
        lp.disconnect();
        nGain.disconnect();
      };
      noise.start(now);

      [523.25, 659.25, 783.99].forEach((f, i) => {
        scheduleTone(
          c,
          now + 0.32 + i * 0.075,
          f,
          0.28,
          i === 2 ? 'sine' : 'triangle',
          0.14
        );
      });
    } catch {
      // Ignore audio errors
    }
  },
};
