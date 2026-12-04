/** Som das cenas: uma trilha por cena e dublagens que tocam ao chegar no trecho. */
export type Track = { id: string; src: string; label: string; volume: number };
export type Prefs = { bgm: boolean; voice: boolean };
export type SceneAudioState = {
  unlocked: boolean;
  prefs: Prefs;
  scenes: { page: string; track: Track }[]; // cenas visíveis, a última é a ativa
  voice: Track | null;
  playing: boolean;
};

const PREF_KEY = "the-elder:scene-audio";

function loadPrefs(): Prefs {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(PREF_KEY) : null;
    const p = raw ? JSON.parse(raw) : {};
    return { bgm: p.bgm !== false, voice: p.voice !== false };
  } catch { return { bgm: true, voice: true }; }
}

let state: SceneAudioState = { unlocked: false, prefs: { bgm: true, voice: true }, scenes: [], voice: null, playing: true };
let prefsLoaded = false;
const subs = new Set<() => void>();
const played = new Set<string>();
const set = (p: Partial<SceneAudioState>) => { state = { ...state, ...p }; subs.forEach((f) => f()); };

export const sceneAudio = {
  get: () => {
    if (!prefsLoaded && typeof window !== "undefined") { prefsLoaded = true; state = { ...state, prefs: loadPrefs() }; }
    return state;
  },
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  unlock: () => { if (!state.unlocked) set({ unlocked: true }); },
  enterScene: (page: string, track: Track) =>
    set({ scenes: [...state.scenes.filter((s) => s.page !== page), { page, track }] }),
  leaveScene: (page: string) => set({ scenes: state.scenes.filter((s) => s.page !== page) }),
  /** Dublagem automática: toca uma vez por visita, se o leitor não desligou. */
  reachVoice: (track: Track) => {
    if (played.has(track.id) || !sceneAudio.get().prefs.voice) return;
    played.add(track.id);
    set({ voice: track, playing: true });
  },
  playVoice: (track: Track) => { played.add(track.id); set({ voice: track, playing: true }); },
  endVoice: () => set({ voice: null }),
  togglePlaying: () => set({ playing: !state.playing }),
  setPref: (k: keyof Prefs, v: boolean) => {
    const prefs = { ...sceneAudio.get().prefs, [k]: v };
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch { /* sem armazenamento */ }
    set({ prefs, ...(k === "voice" && !v ? { voice: null } : {}) });
  },
  /** Só para testes. */
  _reset: (p: Partial<SceneAudioState> = {}) => { played.clear(); state = { unlocked: false, prefs: { bgm: true, voice: true }, scenes: [], voice: null, playing: true, ...p }; prefsLoaded = true; },
};

export function activeBgm(s: SceneAudioState): Track | null {
  return s.prefs.bgm ? s.scenes[s.scenes.length - 1]?.track ?? null : null;
}

/** Volumes relativos: a música do site some com a trilha da cena; voz abaixa as duas. */
export function mixLevels(s: SceneAudioState) {
  const voice = !!s.voice && s.playing;
  const bgm = !!activeBgm(s) && s.playing;
  return { site: bgm ? 0 : voice ? 0.25 : 1, bgm: voice ? 0.3 : 1, voice: 1 };
}
