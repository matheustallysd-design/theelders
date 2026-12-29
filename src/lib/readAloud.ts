import type { Block } from "./blocks";
import { sanitizeRich } from "./richText";
import { sceneAudio } from "./sceneAudio";

/** Called after a user gesture only: read the saved narrative, never editor controls. */
export function readingParts(blocks: Block[]): string[] {
  return blocks.filter((b) => b.kind === "text" || b.kind === "quote").flatMap((b) => {
    let text = b.content;
    if (b.rich) {
      const el = document.createElement("div");
      el.innerHTML = sanitizeRich(text).replace(/<br\s*\/?>(|\s*)/gi, "\n").replace(/<\/(p|div|li)>/gi, "\n");
      text = el.textContent ?? "";
    }
    // Short utterances avoid browser limits on long chapters.
    return text.split(/\n+/).flatMap((paragraph) => {
      const words = paragraph.trim().split(/\s+/);
      const chunks: string[] = [];
      let chunk = "";
      for (const word of words) {
        if (chunk && chunk.length + word.length > 220) { chunks.push(chunk); chunk = ""; }
        chunk += (chunk ? " " : "") + word;
      }
      if (chunk) chunks.push(chunk);
      return chunks;
    });
  });
}

type ReadingState = { page: string | null; status: "idle" | "playing" | "paused" | "finished" | "error"; index: number; total: number; error: string };
export const initialReading: ReadingState = { page: null, status: "idle", index: 0, total: 0, error: "" };
let state = initialReading;
let parts: string[] = [];
let speed = 1;
let generation = 0;
let utterance: SpeechSynthesisUtterance | null = null;
const listeners = new Set<() => void>();
const set = (patch: Partial<ReadingState>) => { state = { ...state, ...patch }; listeners.forEach((fn) => fn()); };
function cancel() { generation++; window.speechSynthesis.cancel(); utterance = null; }
function speak(index: number) {
  cancel();
  const text = parts[index];
  if (!text) { sceneAudio.setReading(false); set({ status: "finished" }); return; }
  const token = generation;
  utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "pt-BR";
  utterance.rate = speed;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang.toLowerCase() === "pt-br") ?? voices.find((v) => v.lang.toLowerCase().startsWith("pt"));
  if (voice) utterance.voice = voice;
  utterance.onend = () => { if (token === generation) speak(index + 1); };
  utterance.onerror = () => {
    if (token !== generation) return;
    sceneAudio.setReading(false);
    set({ status: "error", error: "A voz não conseguiu iniciar. Tente novamente ou verifique as vozes em português do aparelho." });
  };
  sceneAudio.setReading(true);
  set({ status: "playing", index, error: "" });
  window.speechSynthesis.speak(utterance);
}
export const readAloud = {
  get: () => state,
  subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  start: (page: string, blocks: Block[], rate: number) => {
    parts = readingParts(blocks); speed = rate;
    set({ page, total: parts.length, index: 0, error: "" });
    speak(0);
  },
  pause: () => {
    // Cancel and restart this short passage on resume, reliable on mobile browsers too.
    cancel(); sceneAudio.setReading(false); set({ status: "paused" });
  },
  resume: () => speak(state.index),
  move: (delta: number) => speak(Math.max(0, Math.min(parts.length - 1, state.index + delta))),
  rate: (rate: number) => { speed = rate; if (state.status === "playing") speak(state.index); },
  stop: () => { cancel(); parts = []; sceneAudio.setReading(false); set({ ...initialReading }); },
};