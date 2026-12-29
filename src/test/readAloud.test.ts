import { beforeEach, describe, expect, it, vi } from "vitest";
import { mk } from "@/lib/blocks";
import { readingParts, readAloud } from "@/lib/readAloud";
import { sceneAudio, mixLevels } from "@/lib/sceneAudio";

let spoken: SpeechSynthesisUtterance[];
beforeEach(() => {
  spoken = [];
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: (u: SpeechSynthesisUtterance) => spoken.push(u) });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  readAloud.stop(); sceneAudio._reset();
});
describe("leitura acessível", () => {
  it("lê texto e falas na ordem sem ler botões, imagens ou controles", () => {
    expect(readingParts([mk({ kind: "text", content: "Primeiro." }), mk({ kind: "image", content: "Não ler" }), mk({ kind: "quote", content: "Uma fala." }), mk({ kind: "button", content: "Não ler" })])).toEqual(["Primeiro.", "Uma fala."]);
  });
  it("lê formatação salva como palavras e mantém as quebras", () => {
    expect(readingParts([mk({ kind: "text", rich: true, content: "<b>Olá</b> &amp; mundo.<br>Continua.<script>não ler</script>" })])).toEqual(["Olá & mundo.", "Continua."]);
  });
  it("não trunca trechos longos", () => {
    const text = Array(100).fill("história").join(" ");
    const parts = readingParts([mk({ kind: "text", content: text })]);
    expect(parts.length).toBeGreaterThan(1); expect(parts.join(" ")).toBe(text);
  });
  it("silencia músicas, remove dublagem e impede voz automática durante a leitura", () => {
    sceneAudio.reachVoice({ id: "v", src: "/v", label: "v", volume: 1 });
    readAloud.start("s1", [mk({ kind: "text", content: "Olá." })], 1);
    expect(mixLevels(sceneAudio.get())).toEqual({ site: 0, bgm: 0, voice: 0 });
    sceneAudio.reachVoice({ id: "v2", src: "/v2", label: "v2", volume: 1 });
    expect(sceneAudio.get().voice).toBeNull();
    readAloud.stop(); expect(mixLevels(sceneAudio.get()).site).toBe(1);
  });
  it("pausa, retoma o trecho e termina sem continuar falando", () => {
    readAloud.start("s1", [mk({ kind: "text", content: "Um.\nDois." })], 1);
    readAloud.pause(); expect(readAloud.get().status).toBe("paused");
    readAloud.resume(); expect(spoken.at(-1)?.text).toBe("Um.");
    spoken.at(-1)?.onend?.({} as SpeechSynthesisEvent);
    expect(spoken.at(-1)?.text).toBe("Dois.");
    spoken.at(-1)?.onend?.({} as SpeechSynthesisEvent);
    expect(readAloud.get().status).toBe("finished"); expect(sceneAudio.get().reading).toBe(false);
  });
  it("ignora o fim de uma fala cancelada ao trocar de cena", () => {
    readAloud.start("s1", [mk({ kind: "text", content: "Um." })], 1);
    const old = spoken.at(-1);
    readAloud.start("s2", [mk({ kind: "text", content: "Dois." })], 1);
    old?.onend?.({} as SpeechSynthesisEvent);
    expect(readAloud.get().page).toBe("s2"); expect(readAloud.get().status).toBe("playing");
  });
});