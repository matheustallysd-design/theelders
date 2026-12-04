import { useEffect, useRef, useSyncExternalStore } from "react";
import { Mic, MicOff, Music, Pause, Play, SkipForward, VolumeX } from "lucide-react";
import { activeBgm, mixLevels, sceneAudio } from "@/lib/sceneAudio";

const SERVER = sceneAudio.get();
export const useSceneAudio = () => useSyncExternalStore(sceneAudio.subscribe, sceneAudio.get, () => SERVER);

/** Aproxima o volume do alvo aos poucos (troca suave entre trilhas). */
function fadeTo(a: HTMLAudioElement, target: number, done?: () => void) {
  const from = a.volume, t0 = performance.now(), dur = 1200;
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    a.volume = Math.max(0, Math.min(1, from + (target - from) * k));
    if (k < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
}

export function SceneAudioBar() {
  const s = useSceneAudio();
  const bgm = activeBgm(s);
  const mix = mixLevels(s);
  const bgmRef = useRef<HTMLAudioElement>(null);
  const voiceRef = useRef<HTMLAudioElement>(null);
  const curBgm = useRef<string | null>(null);

  useEffect(() => {
    const on = () => sceneAudio.unlock();
    window.addEventListener("pointerdown", on);
    window.addEventListener("keydown", on);
    return () => { window.removeEventListener("pointerdown", on); window.removeEventListener("keydown", on); };
  }, []);

  // Trilha da cena: troca com fade quando a cena muda.
  useEffect(() => {
    const a = bgmRef.current; if (!a) return;
    const target = (bgm?.volume ?? 0.8) * mix.bgm;
    if (!bgm || !s.playing || !s.unlocked) {
      fadeTo(a, 0, () => { if (!activeBgm(sceneAudio.get()) || !sceneAudio.get().playing) a.pause(); });
      if (!bgm) curBgm.current = null;
      return;
    }
    if (curBgm.current !== bgm.src) {
      const start = () => { curBgm.current = bgm.src; a.src = bgm.src; a.volume = 0; a.play().catch(() => {}); fadeTo(a, target); };
      if (curBgm.current && !a.paused) fadeTo(a, 0, start); else start();
    } else {
      if (a.paused) a.play().catch(() => {});
      fadeTo(a, target);
    }
  }, [bgm?.src, bgm?.volume, mix.bgm, s.playing, s.unlocked]);

  // Dublagem.
  useEffect(() => {
    const a = voiceRef.current; if (!a) return;
    if (!s.voice) { a.pause(); return; }
    if (a.dataset.id !== s.voice.id) { a.dataset.id = s.voice.id; a.src = s.voice.src; a.currentTime = 0; }
    a.volume = s.voice.volume;
    if (s.playing && s.unlocked) a.play().catch(() => {}); else a.pause();
  }, [s.voice?.id, s.voice?.volume, s.playing, s.unlocked]);

  const active = !!bgm || !!s.voice;
  return (
    <>
      <audio ref={bgmRef} loop preload="auto" />
      <audio ref={voiceRef} preload="auto" onEnded={() => sceneAudio.endVoice()} />
      {active && (
        <div className="scene-audio-bar" role="region" aria-label="Som da cena" onPointerDown={(e) => e.stopPropagation()}>
          {!s.unlocked ? (
            <button className="sab-btn sab-unlock" onClick={() => sceneAudio.unlock()}>
              <Play size={14} /> Toque para ativar o som
            </button>
          ) : (
            <>
              <button className="sab-btn" onClick={() => sceneAudio.togglePlaying()} aria-label={s.playing ? "Pausar som da cena" : "Tocar som da cena"}>
                {s.playing ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <span className="sab-now">
                {s.voice ? <><Mic size={12} /> {s.voice.label}</> : bgm ? <><Music size={12} /> {bgm.label}</> : null}
              </span>
              {s.voice && (
                <button className="sab-btn" onClick={() => sceneAudio.endVoice()} aria-label="Pular fala"><SkipForward size={14} /></button>
              )}
            </>
          )}
          <button className="sab-btn" onClick={() => sceneAudio.setPref("voice", !s.prefs.voice)} aria-label={s.prefs.voice ? "Desligar dublagem" : "Ligar dublagem"} title={s.prefs.voice ? "Desligar dublagem" : "Ligar dublagem"}>
            {s.prefs.voice ? <Mic size={14} /> : <MicOff size={14} />}
          </button>
          <button className="sab-btn" onClick={() => sceneAudio.setPref("bgm", !s.prefs.bgm)} aria-label={s.prefs.bgm ? "Desligar trilha" : "Ligar trilha"} title={s.prefs.bgm ? "Desligar trilha" : "Ligar trilha"}>
            {s.prefs.bgm ? <Music size={14} /> : <VolumeX size={14} />}
          </button>
        </div>
      )}
      {!active && !s.prefs.bgm && null}
    </>
  );
}
