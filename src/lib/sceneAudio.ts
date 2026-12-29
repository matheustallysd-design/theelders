/** Browser-only actions; the server snapshot is immutable and never reads storage. */
export type Track = { id: string; src: string; label: string; volume: number; page?: string };
export type Prefs = { bgm: boolean; voice: boolean };
export type SceneAudioState = {
  unlocked: boolean;
  attempt: number;
  prefs: Prefs;
  pages: string[];
  scenes: { page: string; track: Track }[];
  voice: Track | null;
  queue: Track[];
  playing: boolean;
  error: string | null;
  bgmReady: boolean;
  voiceReady: boolean;
  reading: boolean;
};
export const initialAudioState: SceneAudioState = {
  unlocked: false, attempt: 0, prefs: { bgm: true, voice: true }, scenes: [], voice: null, pages: [],
  queue: [], playing: true, error: null, bgmReady: false, voiceReady: false, reading: false,
};
export const AUDIO_PREF_KEY = "the-elder:scene-audio";
let state = initialAudioState;
const subs = new Set<() => void>();
const played = new Set<string>();
const set = (p: Partial<SceneAudioState>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
export function readAudioPrefs(raw: string | null): Prefs {
  try {
    const p: unknown = raw ? JSON.parse(raw) : null;
    if (p && typeof p === "object") {
      return { bgm: !("bgm" in p && p.bgm === false), voice: !("voice" in p && p.voice === false) };
    }
  } catch { /* damaged preference: use defaults */ }
  return { bgm: true, voice: true };
}
export function safeVolume(value: number) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.8;
}
export const sceneAudio = {
  get: () => state,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  hydrate: () => {
    try { set({ prefs: readAudioPrefs(localStorage.getItem(AUDIO_PREF_KEY)) }); } catch { /* storage unavailable */ }
  },
  unlock: () => { if (!state.unlocked) set({ unlocked: true, error: null }); },
  retry: () => set({ unlocked: true, playing: true, error: null, attempt: state.attempt + 1 }),
  enterPage: (page: string) => set({ pages: [...state.pages.filter((p) => p !== page), page] }),
  enterScene: (page: string, track: Track) => {
    const prev = activeBgm(state);
    const scenes = [...state.scenes.filter((s) => s.page !== page), { page, track: { ...track, page } }];
    set({ scenes, ...(prev?.id !== track.id ? { bgmReady: false } : {}) });
  },
  leaveScene: (page: string) => {
    const scenes = state.scenes.filter((s) => s.page !== page);
    set({ scenes, ...(state.scenes.at(-1)?.page === page ? { bgmReady: false } : {}) });
  },
  leavePage: (page: string) => {
    const queue = state.queue.filter((t) => t.page !== page);
    const leavingVoice = state.voice?.page === page;
    set({ pages: state.pages.filter((p) => p !== page), scenes: state.scenes.filter((s) => s.page !== page), queue,
      ...(leavingVoice ? { voice: null, voiceReady: false } : {}),
      ...(state.scenes.at(-1)?.page === page ? { bgmReady: false } : {}) });
  },
  reachVoice: (track: Track) => {
    if (state.reading || played.has(track.id) || !state.prefs.voice || !state.playing) return;
    played.add(track.id);
    if (state.voice) set({ queue: [...state.queue, track] });
    else set({ voice: track, voiceReady: false });
  },
  playVoice: (track: Track) => {
    sceneAudio.setPref("voice", true);
    played.add(track.id);
    set({ voice: track, queue: [], voiceReady: false, playing: true, error: null });
  },
  playBgm: (track: Track) => {
    sceneAudio.setPref("bgm", true);
    sceneAudio.enterScene(track.page ?? track.id, track);
    set({ playing: true, error: null });
  },
  endVoice: () => {
    const [voice, ...queue] = state.queue;
    set({ voice: voice ?? null, queue, voiceReady: false });
  },
  stopVoice: () => set({ voice: null, queue: [], voiceReady: false }),
  setReading: (reading: boolean) => set({ reading, ...(reading ? { voice: null, queue: [], voiceReady: false } : {}) }),
  togglePlaying: () => set({ playing: !state.playing, error: null }),
  ready: (kind: "bgm" | "voice", ready: boolean) => set({ ...(kind === "bgm" ? { bgmReady: ready } : { voiceReady: ready }), ...(ready ? { error: null } : {}) }),
  fail: (kind: "bgm" | "voice", message: string) => set({ error: message, ...(kind === "bgm" ? { bgmReady: false } : { voiceReady: false }) }),
  setPref: (k: keyof Prefs, v: boolean) => {
    const prefs = { ...state.prefs, [k]: v };
    try { localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify(prefs)); } catch { /* storage unavailable */ }
    set({ prefs, ...(k === "voice" && !v ? { voice: null, queue: [], voiceReady: false } : {}) });
  },
  _reset: (p: Partial<SceneAudioState> = {}) => { played.clear(); state = { ...initialAudioState, ...p }; },
};
export function activeBgm(s: SceneAudioState): Track | null {
  return s.prefs.bgm ? s.scenes.at(-1)?.track ?? null : null;
}
export function mixLevels(s: SceneAudioState) {
  if (s.reading) return { site: 0, bgm: 0, voice: 0 };
  const voice = !!s.voice && s.playing && s.unlocked && s.voiceReady;
  const bgm = !!activeBgm(s) && s.playing && s.unlocked && s.bgmReady;
  return { site: bgm ? 0 : voice ? 0.25 : 1, bgm: voice ? 0.3 : 1, voice: 1 };
}
