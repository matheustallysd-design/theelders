import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Music, Pause, Play, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSlots } from "./Editable";
import { MediaPicker } from "./MediaPicker";
import { useSceneAudio } from "@/hooks/useSceneAudio";
import { mixLevels, safeVolume } from "@/lib/sceneAudio";
import { fadeAudio } from "@/lib/audioFade";

const PREF = "the-elder:music";

/** Música de fundo do site inteiro: o administrador escolhe no Modo edição; todos os leitores ouvem. */
export function SiteMusic() {
  const { editMode, isAdmin } = useAuth();
  const { data } = useSlots();
  const qc = useQueryClient();
  const slot = data?.["site-bgm"];
  const src = slot?.src ?? null;
  const vol0 = Number((slot?.style as { volume?: number } | undefined)?.volume ?? 0.5);
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [vol, setVol] = useState(vol0);
  const [picker, setPicker] = useState(false);
  const scene = useSceneAudio();
  const mix = mixLevels(scene);

  useEffect(() => { setVol(vol0); }, [vol0]);
  useEffect(() => {
    const audio = ref.current;
    if (audio) return fadeAudio(audio, safeVolume(vol) * mix.site);
    return undefined;
  }, [vol, src, mix.site]);

  // Navegadores só liberam som após um toque do leitor: começa no primeiro clique, se ele não desligou.
  useEffect(() => {
    if (!src || localStorage.getItem(PREF) === "off") return;
    const start = () => { ref.current?.play().then(() => setPlaying(true)).catch(() => {}); };
    start();
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, [src]);

  const toggle = () => {
    const a = ref.current; if (!a) return;
    if (playing) { a.pause(); setPlaying(false); localStorage.setItem(PREF, "off"); }
    else { localStorage.setItem(PREF, "on"); a.play().then(() => setPlaying(true)).catch(() => toast.error("Não foi possível tocar a música")); }
  };

  const save = async (url: string | null, volume = vol) => {
    const del = await supabase.from("content_blocks").delete().eq("page", "slot-site-bgm");
    const r = del.error || !url ? del : await supabase.from("content_blocks").insert({ page: "slot-site-bgm", position: 0, kind: "audio", content: "Música do site", src: url, pos: "bgm", style: { volume } as never });
    if (r.error) { toast.error("Não foi possível salvar: " + r.error.message); return; }
    await qc.invalidateQueries({ queryKey: ["slots"] });
    toast.success(url ? "Música salva para todos os leitores" : "Música removida");
  };

  const admin = isAdmin && editMode;
  if (!src && !admin) return null;
  return (
    <div className="site-music" onPointerDown={(e) => e.stopPropagation()}>
      {src && <audio ref={ref} src={src} loop preload="auto" />}
      {src && <button className="sm-btn" onClick={toggle} aria-label={playing ? "Pausar música" : "Tocar música"}>{playing ? <Pause size={16} /> : <Play size={16} />}<Music size={14} /></button>}
      {src && <input type="range" min={0} max={1} step={0.05} value={vol} aria-label="Volume da música" onChange={(e) => setVol(Number(e.target.value))} onMouseUp={() => admin && save(src, vol)} />}
      {admin && <button className="sm-btn" onClick={() => setPicker(true)}><Upload size={14} /> {src ? "Trocar música" : "Música de fundo"}</button>}
      {admin && src && <button className="sm-btn" aria-label="Remover música" onClick={() => confirm("Remover a música de fundo do site?") && save(null)}><Trash2 size={14} /></button>}
      {picker && <MediaPicker type="audio" onClose={() => setPicker(false)} onSelect={(url) => { setPicker(false); save(url); }} />}
    </div>
  );
}
