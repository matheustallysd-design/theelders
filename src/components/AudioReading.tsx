import { useEffect, useState, useSyncExternalStore } from "react";
import { Headphones, Pause, Play, SkipBack, SkipForward, Square } from "lucide-react";
import { Button } from "./ui/button";
import type { Block } from "@/lib/blocks";
import { initialReading, readAloud } from "@/lib/readAloud";

export function AudioReading({ page, blocks, loading }: { page: string; blocks: Block[]; loading: boolean }) {
  const state = useSyncExternalStore(readAloud.subscribe, readAloud.get, () => initialReading);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [rate, setRate] = useState(1);
  const own = state.page === page;
  const active = own && (state.status === "playing" || state.status === "paused");
  useEffect(() => {
    setSupported("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    return () => { if (readAloud.get().page === page) readAloud.stop(); };
  }, [page]);
  const toggle = () => {
    if (own && state.status === "playing") readAloud.pause();
    else if (own && state.status === "paused") readAloud.resume();
    else readAloud.start(page, blocks, rate);
  };
  return (
    <section className="audio-reading" aria-label="Leitura em áudio da cena">
      <h2><Headphones size={20} aria-hidden="true" /> Leitura em áudio</h2>
      <p>Ouça o texto desta cena com a voz do aparelho. Ao continuar após uma pausa, o trecho atual recomeça.</p>
      <div className="audio-reading-controls">
        <Button onClick={toggle} disabled={supported !== true || loading}>
          {own && state.status === "playing" ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {own && state.status === "playing" ? "Pausar leitura" : own && state.status === "paused" ? "Continuar leitura" : "Ouvir esta cena"}
        </Button>
        {active && <>
          <Button variant="outline" onClick={() => readAloud.move(-1)} disabled={state.index === 0} aria-label="Trecho anterior"><SkipBack aria-hidden="true" /></Button>
          <Button variant="outline" onClick={() => readAloud.move(1)} disabled={state.index >= state.total - 1} aria-label="Próximo trecho"><SkipForward aria-hidden="true" /></Button>
          <Button variant="outline" onClick={() => readAloud.stop()}><Square aria-hidden="true" /> Parar leitura</Button>
        </>}
        <label>Velocidade da leitura
          <input type="range" min="0.5" max="1.5" step="0.25" value={rate} aria-valuetext={`${rate} vezes`} onChange={(e) => { const value = Number(e.target.value); setRate(value); if (own) readAloud.rate(value); }} />
          <span>{rate}×</span>
        </label>
      </div>
      <p role="status">{supported === false ? "Este navegador não oferece leitura em voz alta. Use um navegador com vozes em português habilitadas." : loading ? "Carregando o texto salvo…" : own && state.status === "finished" ? "Leitura da cena concluída. Escolha a próxima cena para continuar." : own && state.status === "error" ? state.error : active ? `${state.status === "paused" ? "Leitura pausada" : "Lendo"} — trecho ${state.index + 1} de ${state.total}.` : "A leitura só começa quando você aperta Ouvir esta cena."}</p>
    </section>
  );
}