import {
  getSharedAudioContext,
  isSoundOn,
  registerMusicDucker,
  subscribeSound,
} from './sound';

export type MusicScene =
  | 'home'
  | 'create'
  | 'lobby'
  | 'play'
  | 'result'
  | 'manage';

const STORAGE_KEY = 'batati_music';
const TARGET_GAIN = 0.16;
const DUCK_GAIN = 0.06;
const MIN_GAIN = 0.001;

const SCENE_URLS: Record<MusicScene, string> = {
  home: '/audio/home-oud.mp3',
  create: '/audio/create-oud.mp3',
  lobby: '/audio/lobby-groove.mp3',
  play: '/audio/play-flow.mp3',
  result: '/audio/result-warm.mp3',
  manage: '/audio/manage-calm.mp3',
};

function readInitialMusic(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== '0';
  } catch {
    return true;
  }
}

let musicEnabled = readInitialMusic();
let activeScene: MusicScene | null = null;
let playingScene: MusicScene | null = null;
let stateListenerAttached = false;
let currentSource: AudioBufferSourceNode | null = null;
let currentGain: GainNode | null = null;
let duckTimer: number | null = null;
let playToken = 0;

const bufferCache = new Map<MusicScene, AudioBuffer>();
const pendingFetches = new Map<MusicScene, Promise<AudioBuffer | null>>();
const musicListeners = new Set<() => void>();

export function isMusicOn(): boolean {
  return musicEnabled;
}

export function subscribeMusic(fn: () => void): () => void {
  musicListeners.add(fn);
  return () => musicListeners.delete(fn);
}

export function toggleMusic(): boolean {
  musicEnabled = !musicEnabled;
  try {
    localStorage.setItem(STORAGE_KEY, musicEnabled ? '1' : '0');
  } catch {
    // Ignore storage restrictions
  }
  musicListeners.forEach(fn => fn());
  syncPlayback();
  return musicEnabled;
}

function shouldPlay(): boolean {
  if (!musicEnabled || !isSoundOn() || !activeScene) return false;
  if (typeof document !== 'undefined' && document.hidden) return false;
  return true;
}

function stopCurrent(fadeSec = 0.45): void {
  if (!currentSource || !currentGain) return;
  const src = currentSource;
  const gain = currentGain;
  currentSource = null;
  currentGain = null;
  playingScene = null;

  const ctx = gain.context;
  const now = ctx.currentTime;
  try {
    gain.gain.cancelScheduledValues(now);
    const cur = Math.max(gain.gain.value, MIN_GAIN);
    gain.gain.setValueAtTime(cur, now);
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, now + fadeSec);
    src.stop(now + fadeSec + 0.02);
  } catch {
    try {
      src.disconnect();
      gain.disconnect();
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function loadSceneBuffer(
  scene: MusicScene,
  ctx: AudioContext
): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(scene);
  if (cached) return cached;

  const existing = pendingFetches.get(scene);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const res = await fetch(SCENE_URLS[scene]);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      bufferCache.set(scene, decoded);
      return decoded;
    } catch {
      return null;
    } finally {
      pendingFetches.delete(scene);
    }
  })();

  pendingFetches.set(scene, promise);
  return promise;
}

async function startScene(scene: MusicScene, fadeSec: number): Promise<void> {
  const token = ++playToken;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  if (!stateListenerAttached) {
    stateListenerAttached = true;
    ctx.addEventListener('statechange', () => {
      if (ctx.state === 'running') {
        syncPlayback();
      }
    });
  }

  const bufferPromise = loadSceneBuffer(scene, ctx);
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Autoplay blocked until user gesture; buffer keeps loading in background
    }
  }

  const buf = await bufferPromise;
  if (
    !buf ||
    token !== playToken ||
    !shouldPlay() ||
    activeScene !== scene ||
    ctx.state !== 'running'
  ) {
    return;
  }

  const hadPrevious = Boolean(currentSource);
  if (hadPrevious) {
    stopCurrent(0.9);
  }

  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = buf;
  source.loop = true;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(MIN_GAIN, now);
  gain.gain.exponentialRampToValueAtTime(TARGET_GAIN, now + fadeSec);

  source.connect(gain);
  gain.connect(ctx.destination);

  source.onended = () => {
    try {
      source.disconnect();
      gain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    if (currentSource === source) {
      currentSource = null;
      currentGain = null;
      playingScene = null;
    }
  };

  source.start(now);
  currentSource = source;
  currentGain = gain;
  playingScene = scene;
}

function syncPlayback(): void {
  if (!shouldPlay()) {
    playToken++;
    stopCurrent(0.4);
    return;
  }
  if (!activeScene) return;
  if (playingScene === activeScene && currentSource) return;

  const fadeSec = currentSource ? 0.9 : 1.2;
  void startScene(activeScene, fadeSec);
}

export function setMusicScene(next: MusicScene): void {
  if (activeScene === next) return;
  activeScene = next;
  syncPlayback();
}

registerMusicDucker((durationMs = 550) => {
  if (!currentGain || !shouldPlay()) return;
  const gain = currentGain;
  const ctx = gain.context;
  const now = ctx.currentTime;

  try {
    gain.gain.cancelScheduledValues(now);
    const cur = Math.max(gain.gain.value, MIN_GAIN);
    gain.gain.setValueAtTime(cur, now);
    gain.gain.exponentialRampToValueAtTime(DUCK_GAIN, now + 0.06);

    if (duckTimer !== null) clearTimeout(duckTimer);
    duckTimer = window.setTimeout(() => {
      duckTimer = null;
      if (currentGain !== gain || !shouldPlay()) return;
      const t = gain.context.currentTime;
      try {
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, MIN_GAIN), t);
        gain.gain.exponentialRampToValueAtTime(TARGET_GAIN, t + 0.35);
      } catch {
        // Ignore audio scheduling errors
      }
    }, durationMs);
  } catch {
    // Ignore audio scheduling errors
  }
});

subscribeSound(() => {
  syncPlayback();
});

if (typeof window !== 'undefined') {
  const unlockEvents = ['pointerdown', 'touchstart', 'click', 'keydown'] as const;
  const onUnlock = () => {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      for (const ev of unlockEvents) {
        window.removeEventListener(ev, onUnlock);
      }
      syncPlayback();
      return;
    }
    void ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          for (const ev of unlockEvents) {
            window.removeEventListener(ev, onUnlock);
          }
          syncPlayback();
        }
      })
      .catch(() => {});
  };

  for (const ev of unlockEvents) {
    window.addEventListener(ev, onUnlock, { passive: true });
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    syncPlayback();
  });
}
