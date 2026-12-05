import { useEffect, useRef } from "react";
import { Mic, MicOff, Music, Pause, Play, SkipForward, VolumeX } from "lucide-react";
import { activeBgm, mixLevels, safeVolume, sceneAudio } from "@/lib/sceneAudio";
import { useSceneAudio } from "@/hooks/useSceneAudio";
import { fadeAudio } from "@/lib/audioFade";
import { Button } from "@/components/ui/button";

export function SceneAudioBar() {
  const s = useSceneAudio();
  const bgm = activeBgm(s);
  const mix = mixLevels(s);
  const first = useRef<HTMLAudioElement>(null);
  const second = useRef<HTMLAudioElement>(null);
  const voiceRef = useRef<HTMLAudioElement>(null);
  const current = useRef<HTMLAudioElement | null>(null);
  const cancels = useRef<(() => void)[]>([]);

  useEffect(() => {
    sceneAudio.hydrate();
    const unlock = () => sceneAudio.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      cancels.current.forEach((cancel) => cancel());
    };
  }, []);

  useEffect(() => {
    cancels.current.forEach((cancel) => cancel());
    cancels.current = [];
    const a = first.current, b = second.current;
    if (!a || !b) return;
    let cancelled = false;
    if (!bgm || !s.playing || !s.unlocked) {
      for (const audio of [a, b]) cancels.current.push(fadeAudio(audio, 0, 1200, () => audio.pause()));
      return () => { cancels.current.forEach((cancel) => cancel()); };
    }
    const previous = current.current;
    const next = previous?.dataset["track"] === bgm.id ? previous : previous === a ? b : a;
    const volume = safeVolume(bgm.volume) * mix.bgm;
    if (next !== previous) {
      next.pause();
      next.src = bgm.src;
      next.dataset["track"] = bgm.id;
      next.volume = 0;
      current.current = next;
    }
    next.play().then(() => {
      if (cancelled) return;
      if (!sceneAudio.get().bgmReady) sceneAudio.ready("bgm", true);
      cancels.current.push(fadeAudio(next, volume));
      if (previous && previous !== next) cancels.current.push(fadeAudio(previous, 0, 1200, () => previous.pause()));
    }).catch(() => {
      if (!cancelled) sceneAudio.fail("bgm", "Não foi possível tocar a trilha. Toque em tentar novamente.");
    });
    return () => { cancelled = true; cancels.current.forEach((cancel) => cancel()); };
  }, [bgm?.id, bgm?.src, bgm?.volume, mix.bgm, s.playing, s.unlocked]);

  useEffect(() => {
    const a = voiceRef.current;
    if (!a) return;
    let cancelled = false;
    if (!s.voice) { a.pause(); a.removeAttribute("data-track"); return; }
    if (a.dataset["track"] !== s.voice.id) {
      a.pause(); a.dataset["track"] = s.voice.id; a.src = s.voice.src;
    }
    a.volume = safeVolume(s.voice.volume);
    if (s.playing && s.unlocked) a.play().then(() => {
      if (!cancelled) sceneAudio.ready("voice", true);
    }).catch(() => {
      if (!cancelled) sceneAudio.fail("voice", "Não foi possível tocar a dublagem. Toque em tentar novamente.");
    }); else a.pause();
    return () => { cancelled = true; };
  }, [s.voice?.id, s.voice?.src, s.voice?.volume, s.playing, s.unlocked]);

  const available = s.pages.length > 0 || s.scenes.length > 0 || !!s.voice;
  const retry = () => {
    sceneAudio.unlock();
    if (!s.playing) sceneAudio.togglePlaying();
    else { sceneAudio.togglePlaying(); queueMicrotask(() => sceneAudio.togglePlaying()); }
  };
  return (
    <>
      <audio ref={first} data-scene-bgm="first" loop preload="auto" onError={() => sceneAudio.fail("bgm", "A trilha não carregou. Tente novamente.")} />
      <audio ref={second} data-scene-bgm="second" loop preload="auto" onError={() => sceneAudio.fail("bgm", "A trilha não carregou. Tente novamente.")} />
      <audio ref={voiceRef} data-scene-voice preload="auto" onEnded={() => sceneAudio.endVoice()} onError={() => sceneAudio.fail("voice", "A dublagem não carregou. Tente novamente.")} />
      {available && (
        <div className="scene-audio-bar" role="region" aria-label="Som da cena">
          {!s.unlocked || s.error ? (
            <Button variant="ghost" size="sm" className="sab-btn sab-unlock" onClick={retry}><Play size={14} />{s.error ? "Tentar novamente" : "Toque para ativar o som"}</Button>
          ) : (
            <>
              <Button variant="ghost" size="icon" className="sab-btn" onClick={() => sceneAudio.togglePlaying()} aria-label={s.playing ? "Pausar som da cena" : "Tocar som da cena"} title={s.playing ? "Pausar som da cena" : "Tocar som da cena"}>
                {s.playing ? <Pause size={14} /> : <Play size={14} />}
              </Button>
              <span className="sab-now" title={s.voice?.label ?? bgm?.label ?? "Som desligado"}>
                {s.voice ? <Mic size={12} /> : <Music size={12} />}
                <span>{s.voice?.label ?? bgm?.label ?? "Som desligado"}</span>
              </span>
              {s.voice && <Button variant="ghost" size="icon" className="sab-btn" onClick={() => sceneAudio.endVoice()} aria-label="Pular fala" title="Pular fala"><SkipForward size={14} /></Button>}
            </>
          )}
          <Button variant="ghost" size="icon" className="sab-btn" onClick={() => sceneAudio.setPref("voice", !s.prefs.voice)} aria-pressed={s.prefs.voice} aria-label={s.prefs.voice ? "Desligar dublagem" : "Ligar dublagem"} title={s.prefs.voice ? "Desligar dublagem" : "Ligar dublagem"}>
            {s.prefs.voice ? <Mic size={14} /> : <MicOff size={14} />}
          </Button>
          <Button variant="ghost" size="icon" className="sab-btn" onClick={() => sceneAudio.setPref("bgm", !s.prefs.bgm)} aria-pressed={s.prefs.bgm} aria-label={s.prefs.bgm ? "Desligar trilha" : "Ligar trilha"} title={s.prefs.bgm ? "Desligar trilha" : "Ligar trilha"}>
            {s.prefs.bgm ? <Music size={14} /> : <VolumeX size={14} />}
          </Button>
          {s.error && <span className="sab-error" role="alert">{s.error}</span>}
        </div>
      )}
    </>
  );
}
