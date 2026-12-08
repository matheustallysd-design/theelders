import { beforeEach, describe, expect, it } from "vitest";
import { activeBgm, mixLevels, readAudioPrefs, safeVolume, sceneAudio } from "@/lib/sceneAudio";

const t = (id: string) => ({ id, src: `/a/${id}.mp3`, label: id, volume: 0.8 });

describe("som das cenas", () => {
  beforeEach(() => sceneAudio._reset());

  it("a trilha ativa é a da última cena em que o leitor entrou, e volta ao sair", () => {
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.enterScene("s2", t("b"));
    expect(activeBgm(sceneAudio.get())?.id).toBe("b");
    sceneAudio.leaveScene("s2");
    expect(activeBgm(sceneAudio.get())?.id).toBe("a");
  });

  it("a música do site some durante a trilha da cena", () => {
    expect(mixLevels(sceneAudio.get()).site).toBe(1);
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.unlock();
    sceneAudio.ready("bgm", true);
    expect(mixLevels(sceneAudio.get()).site).toBe(0);
  });

  it("a dublagem abaixa a trilha enquanto toca", () => {
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.reachVoice(t("v"));
    sceneAudio.unlock();
    sceneAudio.ready("voice", true);
    expect(mixLevels(sceneAudio.get()).bgm).toBe(0.3);
    sceneAudio.endVoice();
    expect(mixLevels(sceneAudio.get()).bgm).toBe(1);
  });

  it("dublagem desligada pelo leitor não toca sozinha", () => {
    sceneAudio.setPref("voice", false);
    sceneAudio.reachVoice(t("v"));
    expect(sceneAudio.get().voice).toBeNull();
  });

  it("trilha desligada pelo leitor não toca", () => {
    sceneAudio.setPref("bgm", false);
    sceneAudio.enterScene("s1", t("a"));
    expect(activeBgm(sceneAudio.get())).toBeNull();
  });

  it("cada dublagem toca sozinha só uma vez", () => {
    sceneAudio.reachVoice(t("v"));
    sceneAudio.endVoice();
    sceneAudio.reachVoice(t("v"));
    expect(sceneAudio.get().voice).toBeNull();
  });
  it("não silencia a música do site antes do gesto do leitor", () => {
    sceneAudio.enterScene("s1", t("a"));
    expect(mixLevels(sceneAudio.get()).site).toBe(1);
  });
  it("mantém a música do site se a trilha falha", () => {
    sceneAudio.unlock();
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.fail("bgm", "Falha");
    expect(mixLevels(sceneAudio.get()).site).toBe(1);
  });
  it("respeita as preferências recuperadas de outra visita", () => {
    expect(readAudioPrefs('{"bgm":false,"voice":false}')).toEqual({ bgm: false, voice: false });
  });
  it("não sobrepõe dublagens consecutivas", () => {
    sceneAudio.reachVoice(t("a"));
    sceneAudio.reachVoice(t("b"));
    expect(sceneAudio.get().voice?.id).toBe("a");
    sceneAudio.endVoice();
    expect(sceneAudio.get().voice?.id).toBe("b");
  });
  it("para a dublagem ao sair da cena e remove falas pendentes", () => {
    sceneAudio.reachVoice({ ...t("v"), page: "s1" });
    sceneAudio.reachVoice({ ...t("next"), page: "s1" });
    sceneAudio.leavePage("s1");
    expect(sceneAudio.get().voice).toBeNull();
    expect(sceneAudio.get().queue).toEqual([]);
  });
  it("não inicia uma fala automática enquanto o leitor pausou", () => {
    sceneAudio.togglePlaying();
    sceneAudio.reachVoice(t("v"));
    expect(sceneAudio.get().voice).toBeNull();
  });
  it("permite tentar novamente depois de um erro sem depender de mudança da cena", () => {
    sceneAudio.unlock();
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.fail("bgm", "Falha");
    const before = sceneAudio.get().attempt;
    sceneAudio.retry();
    expect(sceneAudio.get().attempt).toBe(before + 1);
    expect(sceneAudio.get().error).toBeNull();
    expect(activeBgm(sceneAudio.get())?.id).toBe("a");
  });
  it("sair de uma cena inativa não muda o volume da trilha ativa", () => {
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.enterScene("s2", t("b"));
    sceneAudio.unlock();
    sceneAudio.ready("bgm", true);
    sceneAudio.leavePage("s1");
    expect(activeBgm(sceneAudio.get())?.id).toBe("b");
    expect(mixLevels(sceneAudio.get()).site).toBe(0);
  });
  it("limita o volume ao intervalo permitido pelo navegador", () => {
    expect(safeVolume(3)).toBe(1);
    expect(safeVolume(-2)).toBe(0);
  });
});
