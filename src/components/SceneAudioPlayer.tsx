import { useEffect, useRef, useState } from "react";
import { Headphones, Music, Pause, Play } from "lucide-react";
import type { Block } from "@/lib/blocks";
import { activeBgm, safeVolume, sceneAudio, type Track } from "@/lib/sceneAudio";
import { useSceneAudio } from "@/hooks/useSceneAudio";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function SceneAudioPlayer({ b, page, editing, automatic, onChange }: {
  b: Block; page: string; editing: boolean; automatic: boolean; onChange: (p: Partial<Block>) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const s = useSceneAudio();
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const isBgm = b.audioMode === "bgm";
  const label = b.label || (isBgm ? "Trilha da cena" : "Dublagem da cena");
  const id = `${page}:${b.id}`;
  const track: Track | null = b.src ? { id, src: b.src, label, volume: safeVolume(b.volume ?? 0.8), page } : null;
  const selected = isBgm ? activeBgm(s) : s.voice;
  const active = selected?.id === id;
  const playing = active && s.playing && (isBgm ? s.bgmReady : s.voiceReady);
  const media = () => document.querySelector<HTMLAudioElement>(isBgm
    ? `audio[data-scene-bgm][data-track="${CSS.escape(id)}"]`
    : `audio[data-scene-voice][data-track="${CSS.escape(id)}"]`);

  useEffect(() => {
    const el = ref.current;
    if (!el || !track || isBgm || editing || !automatic || b.autoplay !== true) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) sceneAudio.reachVoice(track);
    }, { rootMargin: "0px 0px -15% 0px", threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, b.src, b.label, b.volume, b.autoplay, editing, automatic, isBgm]);

  useEffect(() => {
    if (!active) { setTime({ current: 0, duration: 0 }); return; }
    const update = () => {
      const a = media();
      setTime({ current: a?.currentTime ?? 0, duration: a && Number.isFinite(a.duration) ? a.duration : 0 });
    };
    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [active, id, isBgm]);

  const toggle = () => {
    if (!track || s.reading) return;
    sceneAudio.unlock();
    if (active) sceneAudio.togglePlaying();
    else if (isBgm) sceneAudio.playBgm(track);
    else sceneAudio.playVoice(track);
  };
  const format = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;
  return (
    <div ref={ref} className="scene-audio-player" data-audio-label={label}>
      <div className="sap-heading">
        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggle(); }} disabled={!track || s.reading} aria-label={`${playing ? "Pausar" : "Ouvir"} ${label}`} title={`${playing ? "Pausar" : "Ouvir"} ${label}`}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </Button>
        <div className="sap-title">
          <small>{isBgm ? <Music size={12} /> : <Headphones size={12} />}{isBgm ? "TRILHA DA CENA" : "DUBLAGEM"}</small>
          <span>{label}</span>
        </div>
        <small className="sap-time">{format(time.current)} / {format(time.duration)}</small>
      </div>
      <input type="range" min={0} max={time.duration || 1} step={0.1} value={time.current} disabled={!active || !time.duration} aria-label={`Posição de ${label}`} onChange={(e) => {
        const a = media(); if (a) a.currentTime = Number(e.target.value);
        setTime((prev) => ({ ...prev, current: Number(e.target.value) }));
      }} />
      {editing && <div className="sap-settings" onClick={(e) => e.stopPropagation()}>
        <label>Nome<input aria-label={`Nome de ${label}`} value={b.label ?? ""} placeholder={isBgm ? "Trilha da cena" : "Suzune — fala 1"} onChange={(e) => onChange({ label: e.target.value })} /></label>
        <label>Volume<input type="range" min={0} max={1} step={0.05} value={safeVolume(b.volume ?? 0.8)} aria-label={`Volume de ${label}`} onChange={(e) => onChange({ volume: Number(e.target.value) })} /></label>
        {!isBgm && <label className="sap-auto"><Switch checked={b.autoplay === true} onCheckedChange={(autoplay) => onChange({ autoplay })} aria-label="Começar sozinho ao chegar aqui" />Começar sozinho ao chegar aqui</label>}
      </div>}
      {active && s.error && <p role="alert">{s.error}</p>}
    </div>
  );
}
