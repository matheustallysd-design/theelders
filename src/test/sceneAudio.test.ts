import { beforeEach, describe, expect, it } from "vitest";
import { activeBgm, mixLevels, sceneAudio } from "@/lib/sceneAudio";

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
    expect(mixLevels(sceneAudio.get()).site).toBe(0);
  });

  it("a dublagem abaixa a trilha enquanto toca", () => {
    sceneAudio.enterScene("s1", t("a"));
    sceneAudio.reachVoice(t("v"));
    expect(mixLevels(sceneAudio.get()).bgm).toBeLessThan(1);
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
});
